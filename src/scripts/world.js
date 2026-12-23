/* Everything with weight. Loose things fall, rest on the line and on edges, push each other and can be thrown. Hung things answer a touch or a scroll. Panels stand firm.
   Units: pixels, seconds. The weight of the line per point is 1. A hit is a hit, not a spring: speed is taken away at once, and each material gives back its own share. */
import {L,P,still,clamp,GAP,near,cross,range,wake,onStep,onSettle,onFrame,onScroll,onMeasure,start,info,splashAt,slow} from './water.js';
const G=2400,DENS=.0036,KNOCK=170,GIVE=80;      // gravity; weight per square pixel; slower than this a hit does not knock; how far the line stretches before a thing goes through
/* back: how much of a hit it gives back. grip: friction. air: how the air holds it. spin: how soon a turn dies. soak: how the line's sway dies under it. hand: how quickly it follows the hand. fly: how it goes home. */
const MAT={steel:{back:.03,grip:.4,air:.2,spin:3,soak:40,hand:20,fly:420},wood:{back:.17,grip:.5,air:.35,spin:2.2,soak:24,hand:38,fly:300},paper:{back:0,grip:.7,air:5,spin:6,soak:40,hand:30,fly:190}};
const bodies=[],tights=[],hung=[],byEl=new WeakMap();let edges=[],moved=0,ready=false,stale=false;
const T=(x,y,a)=>x||y||a?`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${a.toFixed(4)}rad)`:'';

/* ---- setting up ---- */
function tight(e){let t=byEl.get(e);if(!t){t={el:e,x:0,y:0,a:0,vx:0,vy:0,w:0};byEl.set(e,t);tights.push(t)}return t}
function body(e){let b=byEl.get(e);if(!b){b={id:bodies.length,el:e,x:0,y:0,a:0,vx:0,vy:0,w:0,ox:0,oy:0,mode:'home',side:-1,li:0,give:GIVE,seat:null,still:0,sleep:false,nap:0,load:0,mat:MAT[e.dataset.mat]||(e.closest('[data-heap],.big')?MAT.wood:MAT.paper)};byEl.set(e,b);bodies.push(b);e.draggable=false;e.style.transform='';e.addEventListener('dragstart',v=>v.preventDefault())}return b}
/* The middle of an element in the page, without the sway of the window it sits in. */
const mid=(e,d=[0,0])=>{const r=e.getBoundingClientRect(),up=byEl.get(e.closest('[data-tight]'));return [r.left+r.width/2-L.left-d[0]-(up?up.x:0),r.top+r.height/2-L.top-d[1]-(up?up.y:0)]};
/* A demo that is still far down the page has no layout yet. */
const far=e=>e.closest('[data-far]');
/* Where everything belongs, read from the layout. Called again whenever the layout changes. */
function refresh(){
 if(still.matches)return;stale=false;range();
 for(const e of document.querySelectorAll('[data-tight]'))tight(e);for(const e of document.querySelectorAll('[data-loose]'))body(e);
 for(const t of tights){if(far(t.el)){t.shown=false;continue}const r=t.el.getBoundingClientRect();t.shown=r.width>0;t.w0=r.width;t.cy=r.top+r.height/2-L.top-t.y;t.m=clamp(r.width*r.height/60000,.6,5);t.h2=r.height/2}
 hang();
 for(const b of bodies){const e=b.el;if(far(e)){b.shown=false;continue}const w=e.offsetWidth,h=e.offsetHeight;b.shown=w>0&&!e.disabled;if(!b.shown)continue;
  /* at: its place in the layout, where the drawing starts. home: the slot it is seated in, or that same place. */
  const at=mid(e,b.drawn),h0=b.seat?mid(b.seat):at,rest=b.hx===undefined||b.mode==='home'&&b.seat===b.was&&Math.abs(b.x-b.hx)+Math.abs(b.y-b.hy)<.5;
  b.lx=at[0];b.ly=at[1];b.hx=h0[0];b.hy=h0[1];b.was=b.seat;if(rest){b.x=b.hx;b.y=b.hy}
  if(w!==b.wd||h!==b.ht){b.wd=w;b.ht=h;b.m=w*h*DENS*(+e.dataset.weight||1);b.im=1/b.m;b.ii=12/(b.m*(w*w+h*h));const q=b.rad=Math.min(w/2,h/2,Math.max(1,parseFloat(getComputedStyle(e).borderTopLeftRadius)||0)),X=w/2-q,Y=h/2-q,nx=Math.max(1,Math.round(2*X/44)),ny=Math.max(1,Math.round(2*Y/44));b.pts=[];
   for(let i=0;i<=nx;i++)for(const s of [-1,1])b.pts.push([-X+2*X*i/nx,s*h/2]);for(let i=0;i<=ny;i++)for(const s of [-1,1])b.pts.push([s*w/2,-Y+2*Y*i/ny]);for(const u of [-1,1])for(const v of [-1,1])for(const t of [.38,.92,1.19])b.pts.push([u*(X+q*Math.cos(t)),v*(Y+q*Math.sin(t))])}}
 edges=[];for(const e of document.querySelectorAll('[data-edge]')){if(far(e))continue;const r=e.getBoundingClientRect();if(r.width){const t=byEl.get(e.closest('[data-tight]'));edges.push({x0:r.left-L.left+6,x1:r.right-L.left-6,y:r.top-L.top-(t?t.y:0),t})}}
 edges.push({x0:-1e4,x1:1e4,y:L.H})}

/* ---- the laws ---- */
const push=(b,rx,ry,jx,jy)=>{if(b.sleep)return;b.vx+=jx*b.im;b.vy+=jy*b.im;b.w+=(rx*jy-ry*jx)*b.ii};
const up=b=>{if(slow&&b.tame&&b.sleep)return;b.sleep=false;b.still=b.nap=b.load=0},rouse=()=>{for(const b of act)up(b)};
/* The line only moves within 240px of the screen: nothing may lean on it further out. The pile in the opening sleeps and wakes as one, and it only moves while the line under its lowest name does. */
let heap=[],top=0,low=0;
const within=(a,z)=>a>-L.top-130&&z<-L.top+innerHeight+130,live=b=>b.shown&&(b.mode==='free'||b.mode==='held')&&(b.mode==='held'||(b.stay&&!lost(b)?(b.sleep?within(top,b.y):low>-L.top-130&&low<=L.end-110):!b.sleep&&Math.abs(b.y+L.top-innerHeight/2)<innerHeight*2||within(b.y,b.y)));
/* An opening name that has left the bend. */
const lost=b=>Math.abs(b.y-b.hy)>innerHeight*.45||!b.tame&&(b.side!==b.s0||b.x<L.W*(innerWidth<720?.05:.13));
const away=y=>y+L.top<-60||y+L.top>innerHeight+60;
let act=[],hits=[],nh=0,who='';
/* All asleep, and the same things as a moment ago: one that has just come into view still has to press its dent into the line. */
onSettle(()=>{let k='';for(const b of act){if(!b.sleep)return false;k+=b.id+' '}const same=k===who;who=k;return same});
/* One place where two things meet: thing and thing, thing and edge (no B), or thing and line (i). */
/* Held up on both sides of its middle. */
const held=b=>b.l<3&&b.r>-3;
function meet(A,B,x,y,nx,ny,pen,grip,back,i=-1,e=null){const c=hits[nh]||(hits[nh]={});nh++;const ax=x-A.x,ay=y-A.y,bx=B?x-B.x:0,by=B?y-B.y:0,an=ax*ny-ay*nx,at=ax*nx+ay*ny,bn=B?bx*ny-by*nx:0,bt=B?bx*nx+by*ny:0,ia=A.sleep?0:A.im,ib=B?B.sleep?0:B.im:i<0?0:.375,ja=A.sleep?0:A.ii,jb=B&&!B.sleep?B.ii:0;
 c.A=A;c.B=B;c.ax=ax;c.ay=ay;c.bx=bx;c.by=by;c.nx=nx;c.ny=ny;c.pen=pen;c.grip=grip;c.i=i;c.e=e;c.jn=c.jt=0;if(ny<-.25){if(ax<A.l)A.l=ax;if(ax>A.r)A.r=ax}else if(B&&ny>.25){if(bx<B.l)B.l=bx;if(bx>B.r)B.r=bx}c.mn=1/(ia+ib+an*an*ja+bn*bn*jb+1e-9);c.mt=1/(ia+(B?ib:0)+at*at*ja+bt*bt*jb+1e-9);
 const v=speed(c);c.want=v<-KNOCK?-back*v:0;if(v<-KNOCK&&(i<0||A.vx*nx+A.vy*ny<-KNOCK)){A.age=0;if(B)B.age=0} /* the line's own sway is no knock */if(i>=0){/* the line always presses under a pile: what it presses with in the first moment of rest is normal, only clearly more wakes */if(A.sleep){if(A.nap<.3)A.load=Math.max(A.load,-v);else if(-v>190+A.load*1.5)up(A)}}else if(v<-55){/* one that lies there itself wakes nobody by leaning */if(A.sleep&&!(B?.age>.5))up(A);if(B?.sleep&&!(A.age>.5))up(B)}}
/* What a sleeping thing lies on is remembered. When any of it moves, it wakes. */
const lean=b=>{b.under=[];for(let k=0;k<nh;k++){const c=hits[k],o=c.A===b&&c.ny<-.25?c.B:c.B===b&&c.ny>.25?c.A:null;if(o)b.under.push([o,o.x,o.y,o.a])}},gone=([o,x,y,a])=>o.mode==='held'||Math.abs(o.x-x)+Math.abs(o.y-y)>2||Math.abs(o.a-a)>.03;
const speed=c=>{const {A,B}=c;let x=A.vx-A.w*c.ay,y=A.vy+A.w*c.ax;if(B){x-=B.vx-B.w*c.by;y-=B.vy+B.w*c.bx}c.vt=y*c.nx-x*c.ny;return x*c.nx+y*c.ny-(c.i<0?0:A.side*L.V[c.i])};
function solve(c){const {A,B,nx,ny}=c;let j=(c.want-speed(c))*c.mn,o=c.jn;c.jn=Math.max(0,o+j);j=c.jn-o;let t=-c.vt*c.mt;const q=c.jt,m=c.grip*c.jn;c.jt=clamp(q+t,-m,m);t=c.jt-q;const x=nx*j-ny*t,y=ny*j+nx*t;push(A,c.ax,c.ay,x,y);if(B)push(B,c.bx,c.by,-x,-y);else if(c.i>=0){const V=L.V,i=c.i,g=-A.side*j;V[i]+=g*.5;V[i-1]+=g*.25;V[i+1]+=g*.25}}
onStep(h=>{
 if(!ready||!(act=act.filter(live)).length)return;const {X,Y,NX,NY,U,V}=L;nh=0;
 for(const b of act){const m=b.mat;b.lean=(b.near||b.touch)&&!held(b);b.l=1e9;b.r=-1e9;b.touch=0;b.near=0; // lean: held on one side only, so it still has to tip over
  if(!b.sleep){b.vy+=G*h;const q=1-m.air*h;b.vx*=q;b.vy*=q;b.w*=1-(b.mode==='held'?m.spin+3:m.spin)*h;
   if(m===MAT.paper&&b.mode==='free'&&b.vy>120){b.t=(b.t||b.wd)+h;b.vx+=Math.sin(b.t*7)*420*h;b.w+=Math.cos(b.t*7)*5*h}}
  const c=Math.cos(b.a),s=Math.sin(b.a);b.c=c;b.s=s;
  /* In the hand it hangs from the point where it was taken, and its own weight decides how closely it follows. */
  if(b.mode==='held'){const rx=c*b.gx-s*b.gy,ry=s*b.gx+c*b.gy,f=m.hand,q=1-Math.exp(-f*3*h);let ex=(P.cx-L.left-b.x-rx)*f,ey=(P.cy-L.top-b.y-ry)*f;const far=Math.min(1,3000/(Math.hypot(ex,ey)||1));ex=ex*far-(b.vx-b.w*ry);ey=ey*far-(b.vy+b.w*rx);
   const xx=b.im+ry*ry*b.ii,yy=b.im+rx*rx*b.ii,xy=-rx*ry*b.ii,d=xx*yy-xy*xy;push(b,rx,ry,(yy*ex-xy*ey)/d*q,(xx*ey-xy*ex)/d*q)}
  if(b.sleep)continue;
  /* A name nobody has touched stays in the bend, whatever the pile does. In the air, and when it stands steeply, its low weight turns it so that it can be read. */
  if(b.tame&&b.mode==='free'){{const t=Math.atan2(s,c);b.w-=((b.near||b.touch?Math.sign(t)*Math.max(0,Math.abs(t)-.5):t)*80+b.w*(b.lean?1:4))*h}const o=L.W*(innerWidth<720?.05:.13)-b.x+b.wd/2;if(o>0)b.vx+=(o*160-b.vx*25)*h}
  else if(b.stay&&b.mode==='free'&&!b.lean)b.w-=(Math.atan2(s,c)*40+b.w*2)*h}
 for(const b of act){const {c,s,mat:m}=b;
  /* the line */
  b.li=near(b.x,b.y,b.li-30,b.li+30);const i0=b.li,dc=(b.x-X[i0])*NX[i0]+(b.y-Y[i0])*NY[i0],rad=(Math.abs(b.wd*(c*NX[i0]+s*NY[i0]))+Math.abs(b.ht*(-s*NX[i0]+c*NY[i0])))/2,past=rad-b.side*dc; // how far its near face is beyond the resting line
  if(b.tame&&past>rad*1.4){const q=(past-rad*1.4)*b.side,v=b.side*(b.vx*NX[i0]+b.vy*NY[i0]);b.x+=NX[i0]*q;b.y+=NY[i0]*q;if(v<0){b.vx-=b.side*NX[i0]*v;b.vy-=b.side*NY[i0]*v}} // squeezed, but never through
  if(b.skip>0)b.skip-=h; // just gone through: the line closes behind it
  else if(past>-60){let n=0,deepest=0,sum=0,sx=0,sy=0;
   if(!b.firm&&!b.tame&&past>b.give&&past<b.give+rad*2&&(b.give>0||past>24||-b.side*(b.vx*NX[i0]+b.vy*NY[i0])>60)){const dir=-b.side,v=Math.abs(b.vx*NX[i0]+b.vy*NY[i0]);b.side=dir;b.skip=.3;up(b);cross(i0,dir,clamp(v*1.6,b.stay?500:1500,1900));b.el.dispatchEvent(new CustomEvent('through',{detail:dir}))}
   else for(const p of b.pts){const px=b.x+c*p[0]-s*p[1],py=b.y+s*p[0]+c*p[1],i=near(px,py,i0-28,i0+28),dx=px-X[i],dy=py-Y[i];if(Math.abs(dy*NX[i]-dx*NY[i])>GAP*2)continue;const d=dx*NX[i]+dy*NY[i],pen=-b.side*(d-U[i]);if(pen<=-.4||pen>140)continue;n++;{const g=Math.max(.01,-b.side*d);deepest=Math.max(deepest,g);sum+=g;sx+=g*(px-b.x);sy+=g*(py-b.y)}meet(b,null,px,py,b.side*NX[i],b.side*NY[i],pen,m.grip,m.back*.5,i)}
   if(n&&!b.sleep){/* the line gets harder the deeper it is pushed, there where it is pushed, and soaks up the sway */const a=(b.firm||b.tame?380:240)*Math.max(0,deepest)*h,v=b.side*(b.vx*NX[i0]+b.vy*NY[i0]),q=-v*Math.min(.9,m.soak*h),j=b.side*a/b.im;b.vx+=b.side*NX[i0]*q;b.vy+=b.side*NY[i0]*q;push(b,sx/sum,sy/sum,NX[i0]*j,NY[i0]*j)}
   if(n&&!b.on&&b.mode!=='held'){b.on=true;b.el.dispatchEvent(new CustomEvent('rest'))}if(!n)b.on=false;b.touch=n}
  if(!b.touch&&!b.firm&&!b.tame&&Math.abs(dc)>rad+3)b.side=dc>0?1:-1;
  /* edges hold only what comes from above */
  if(b.mode!=='held')for(const e of edges){if(b.y>e.y||b.y<e.y-b.wd-b.ht)continue;for(const p of b.pts){const px=b.x+c*p[0]-s*p[1],py=b.y+s*p[0]+c*p[1];if(py<e.y-.4||px<e.x0||px>e.x1)continue;b.near=1;meet(b,null,px,py,0,-1,py-e.y,m.grip,m.back,-1,e)}}
  const hw=(Math.abs(b.wd*c)+Math.abs(b.ht*s))/2;if(b.x<hw){b.x=hw;b.vx=Math.abs(b.vx)*m.back}if(b.x>L.W-hw){b.x=L.W-hw;b.vx=-Math.abs(b.vx)*m.back}}
 for(let i=0;i<act.length;i++)for(let j=i+1;j<act.length;j++){const A=act[i],B=act[j],R=(A.wd+B.wd+A.ht+B.ht)/2;if(A.sleep&&B.sleep||Math.abs(A.x-B.x)>R||Math.abs(A.y-B.y)>R||A.side!==B.side&&!A.firm)continue;touch(A,B)}
 for(let k=0;k<7;k++)for(let i=0;i<nh;i++)solve(hits[k&1?nh-1-i:i]);
 /* what still overlaps is moved apart, without giving it speed */
 for(let k=0;k<nh;k++){const {A,B,nx,ny,pen,i,e,jn}=hits[k];if(e?.t)e.t.vy+=Math.min(jn/(e.t.m*400),30);if(i>=0){const q=-A.side*Math.max(0,pen)*.3;U[i]+=q;U[i-1]+=q*.5;U[i+1]+=q*.5;continue}
  const q=clamp(pen-.4,0,12)*.12,a=A.sleep?0:A.im,b=B&&!B.sleep?B.im:0;if(!(a+b))continue;A.x+=nx*q*a/(a+b);A.y+=ny*q*a/(a+b);if(B){B.x-=nx*q*b/(a+b);B.y-=ny*q*b/(a+b)}}
 for(const b of act){if(b.sleep){if(b.under?.some(gone))up(b);b.nap+=h;b.vx=b.vy=b.w=0;continue}
  /* Soon after its last real knock, a thing that leans on something comes to rest. */
  b.up=b.near||b.touch?0:(b.up||0)+h;if(b.mode==='free'&&b.up<.1){b.age=(b.age||0)+h;b.tip=held(b)?0:(b.tip||0)+h;if(b.age<.8)b.nag=0;const nag=b.stay&&b.tip>.2&&b.nag<3;if(nag){b.nag+=h;b.w+=(b.l>0&&b.l<1e8?-1:b.r<0&&b.r>-1e8?1:0)*Math.min(60,(b.tip-.2)*90)*h} /* pinched between two others with one end in the air: it presses down until it lies */const k=1-(b.tip<.05?clamp((b.age-.4)*(b.age<1.2?45:150),0,220):nag?25:clamp((b.age-1.5)*4,0,8))*h;b.vx*=k;b.vy*=k;b.w*=k;/* at rest: a quarter of a second in the same place, less strictly the longer it lies there */const lax=1+clamp((b.age-1.5)*2,0,5);if(Math.abs(b.x-b.px)+Math.abs(b.y-b.py)<.6*lax&&Math.abs(b.a-b.pa)<.006*lax)b.still+=h;else{b.still=0;b.px=b.x;b.py=b.y;b.pa=b.a}if(b.still>.25&&(b.tip<.05||b.tip>1.6||b.nag>=3)){b.sleep=true;lean(b)}}else{b.age=b.still=0}
  const v=Math.hypot(b.vx,b.vy),top=b.mode==='held'?3200:1900;if(v>top){b.vx*=top/v;b.vy*=top/v}b.w=clamp(b.w,-16,16); // nothing is ever hit harder than a hand can throw
  b.x+=b.vx*h;b.y+=b.vy*h;b.a+=b.w*h}});
/* Two boxes meet along the axis on which they overlap least, at every point where one is inside the other. */
const reach=(b,x,y)=>Math.abs((b.wd/2-b.rad)*(b.c*x+b.s*y))+Math.abs((b.ht/2-b.rad)*(b.c*y-b.s*x))+b.rad;
/* How far a point is outside a rounded box. Below zero: inside. */
const gap=(b,x,y)=>{const u=Math.abs(b.c*x+b.s*y)-b.wd/2+b.rad,v=Math.abs(b.c*y-b.s*x)-b.ht/2+b.rad;return Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(Math.max(u,v),0)-b.rad};
function touch(A,B){const dx=A.x-B.x,dy=A.y-B.y;let nx=0,ny=0,deep=1e9;
 for(let k=0;k<4;k++){const Q=k<2?A:B,x=k&1?-Q.s:Q.c,y=k&1?Q.c:Q.s,d=dx*x+dy*y,o=reach(A,x,y)+reach(B,x,y)-Math.abs(d);if(o<=-.5)return;if(o<deep-.01){const s=d<0?-1:1;deep=o;nx=x*s;ny=y*s}}
 /* side by side they slip: a neighbour holds nothing up */const grip=Math.min(A.mat.grip,B.mat.grip)*.6*clamp(Math.abs(ny)*4-2.8,0,1),back=Math.max(A.mat.back,B.mat.back)*.6;let n=0,least=1,lx=0,ly=0;
 for(let k=0;k<2;k++){const Q=k?B:A,O=k?A:B;for(const p of Q.pts){const x=Q.x+Q.c*p[0]-Q.s*p[1],y=Q.y+Q.s*p[0]+Q.c*p[1],g=gap(O,x-O.x,y-O.y);if(g<.5){n++;meet(A,B,x,y,nx,ny,Math.min(-g,deep),grip,back)}else if(g<least){least=g;lx=x;ly=y}}}
 if(!n){if(least===1)return;meet(A,B,lx,ly,nx,ny,Math.min(deep,0),grip,back)}A.near=B.near=1}

/* ---- hung things: signs, badges, cards. Each answers in its own way, and only by a little ---- */
/* tilt: how far it may turn (radians). lag: how far it may trail behind the page. stiff, calm: how it comes back. at: where its nail is. text: something to read, so only a hand moves it, not the page. */
const HANG=[['.part,.demo h3,.train h3',{tilt:.012,lag:2.5,stiff:150,calm:19,at:'0 0'}],['.stores a,.get a,.reach a,.reach button',{tilt:.05,lag:2,stiff:210,calm:13,at:'50% -40%'}],['.rows li,.fig',{tilt:.006,lag:5,stiff:90,calm:16,at:'0 50%',text:true}]];
const showing=new IntersectionObserver(q=>{for(const e of q){const t=byEl.get(e.target);t.shown=e.isIntersecting;if(!t.shown&&t.lit){t.y=t.a=t.vy=t.w=0;t.lit=false;t.el.style.transform=t.el.style.willChange=''}}});
function hang(){for(const [q,k] of HANG)for(const e of document.querySelectorAll(q)){let t=byEl.get(e);if(!t){if(e.closest('[data-tight]'))continue;t={el:e,k,y:0,a:0,vy:0,w:0,shown:false};byEl.set(e,t);hung.push(t);e.style.transformOrigin=k.at;showing.observe(e)}const r=e.getBoundingClientRect();t.x0=r.left-L.left;t.x1=r.right-L.left;t.y0=r.top-L.top-t.y;t.y1=r.bottom-L.top-t.y;t.o=t.x0+(k.at[0]==='5'?r.width/2:0)}}

/* On a slow device a name follows the hand, slides on and stops. Nothing else is worked out. to: on its way back to where it lay. */
function slide(b,dt){const q=Math.exp(-7*dt);if(b.hand){b.x=P.cx-L.left-b.gx;b.y=P.cy-L.top-b.gy;b.vx=b.vy=0}
 else if(b.to){const [x,y,a]=b.to,k=1-Math.exp(-12*dt);b.x+=(x-b.x)*k;b.y+=(y-b.y)*k;b.a+=(a-b.a)*k;if(Math.abs(x-b.x)+Math.abs(y-b.y)<.5){b.x=x;b.y=y;b.a=a;b.to=null;b.mode='free';b.tame=b.sleep=true;return true}}
 else if(b.sleep)return false;
 else{b.x=clamp(b.x+b.vx*dt,b.wd/2,L.W-b.wd/2);b.y=clamp(b.y+b.vy*dt,-L.top+64+b.ht/2,-L.top+innerHeight-b.ht/2);b.vx*=q;b.vy*=q;if(Math.abs(b.vx)+Math.abs(b.vy)<12){b.vx=b.vy=0;b.sleep=true}}
 if(!b.to)b.a*=q;return true}

/* ---- once a frame ---- */
onFrame((dt,_,ahead=0)=>{
 if(!ready)return false;if(stale)refresh();let busy=false;const n=Math.ceil(dt/.008),h=dt/n,y0=-L.top-200,y1=-L.top+innerHeight+200;
 /* Panels give a pixel or two and stand still again at once, so a quick thumb never misses. */
 for(const t of tights){if(!t.shown||t.cy<y0-t.h2||t.cy>y1+t.h2){if(t.lit){t.x=t.y=t.a=t.vx=t.vy=t.w=0;t.lit=false;t.el.style.transform=''}continue}if(!t.lit&&!t.held&&!t.vx&&!t.vy&&!t.w)continue;
  for(let k=0;k<n;k++){t.vx+=(-900*t.x-56*t.vx+(t.held?t.px*900:0))*h;t.vy+=(-900*t.y-56*t.vy+(t.held?t.py*900:0))*h;t.w+=(-900*t.a-56*t.w+(t.held?t.pa*900:0))*h;t.x+=t.vx*h;t.y+=t.vy*h;t.a+=t.w*h}
  if(!t.held){t.y=clamp(t.y,-3,3);t.x=clamp(t.x,-3,3)}
  if(t.held||Math.abs(t.x)+Math.abs(t.y)+Math.abs(t.a)*300>.06||Math.abs(t.vx)+Math.abs(t.vy)>2){busy=true;t.lit=true;t.el.style.transform=T(t.x,t.y,t.a)}else if(t.lit){t.x=t.y=t.a=t.vx=t.vy=t.w=0;t.lit=false;t.el.style.transform=''}}
 /* A hand that brushes past a hung thing turns it, more the further from its nail. */
 const hx=P.x,hy=P.y,hvy=P.on&&!P.busy?clamp((hy-(P.wy??hy))/Math.max(dt,.008),-1500,1500):0;P.wy=P.on?hy:undefined;
 for(const t of hung){if(!t.shown)continue;const k=t.k;if(hvy&&hx>t.x0&&hx<t.x1&&hy>t.y0&&hy<t.y1)t.w+=clamp((hx-t.o)/(t.x1-t.x0),-1,1)*hvy*k.tilt*dt*2.2;if(!t.lit&&!t.w&&!t.vy)continue;
  for(let q=0;q<n;q++){t.vy+=(-k.stiff*t.y-k.calm*1.5*t.vy)*h;t.w+=(-k.stiff*t.a-k.calm*t.w)*h;t.y+=t.vy*h;t.a+=t.w*h}t.y=clamp(t.y,-k.lag,k.lag);t.a=clamp(t.a,-k.tilt,k.tilt);
  if(Math.abs(t.y)+Math.abs(t.a)*200>.05||Math.abs(t.vy)+Math.abs(t.w)*200>1.5){busy=true;if(!t.lit){t.lit=true;t.el.style.willChange='transform'}t.el.style.transform=T(0,t.y,t.a)}else{t.y=t.a=t.vy=t.w=0;t.lit=false;t.el.style.transform=t.el.style.willChange=''}}
 P.frozen=false;top=1e9;low=-1e9;let astir=false;for(const b of heap)if(b.mode==='free'&&!lost(b)){top=Math.min(top,b.y);low=Math.max(low,b.y);astir||=!b.sleep}
 L.pile=astir?[top,low]:null;if(astir&&low>L.end-110)range();
 act=bodies.filter(live);moved=0;for(const b of act)b.li=near(b.x,b.y);
 for(const b of bodies){if(!b.shown)continue;
  if(b.mode==='home'){for(let k=0;k<n;k++){
    if(b.land){b.vy+=G*h;b.y+=b.vy*h;b.a*=1-7*h;if(b.y>b.hy){b.y=b.hy;if(b.vy>240)b.vy*=-b.mat.back;else{b.vy=0;b.land=false}}}
    else{const q=b.mat.fly,z=2*Math.sqrt(q);b.vx+=(-q*(b.x-b.hx)-z*b.vx)*h;b.vy+=(-q*(b.y-b.hy)-z*b.vy)*h;b.w+=(-q*b.a-z*b.w)*h;b.x+=b.vx*h;b.y+=b.vy*h;b.a+=b.w*h}}
   if(!b.land&&Math.abs(b.x-b.hx)+Math.abs(b.y-b.hy)+Math.abs(b.a)*50<.12&&Math.abs(b.vx)+Math.abs(b.vy)<3){b.x=b.hx;b.y=b.hy;b.a=b.vx=b.vy=b.w=0}else busy=true}
  else if(b.mode==='slide'){if(slide(b,dt)){busy=true;P.frozen=true}moved++}
  else{if(b.stay&&b.mode==='free'&&b.s0){
    /* Settled in the bend again: it belongs there. Fallen out of sight: it goes back while nobody is looking, so names never follow a reader down the page. */
    if(!lost(b)){if(!b.tame&&b.sleep)b.tame=true}else if(away(b.y)&&away(b.hy)){b.x=b.hx;b.y=b.hy;b.a=b.vx=b.vy=b.w=0;b.side=b.s0;b.tame=true}}
   if(b.mode==='free'&&!b.own&&(!b.stay||lost(b)))moved++}
  const out=b.mode!=='home';if(out!==b.out)b.el.classList.toggle('loose',b.out=out);const k=out&&!b.sleep?ahead:0,dx=b.x-b.lx+b.vx*k,dy=b.y-b.ly+b.vy*k;b.drawn=[dx,dy];const go=b.mode==='held'||b.hand||(out?!b.sleep:!!(b.vx||b.vy||b.w||b.land));if(go!==b.go)b.el.style.willChange=(b.go=go)?'transform':'';const s=T(dx,dy,b.a+b.w*k);if(s!==b.last)b.el.style.transform=b.last=s}
 for(const b of act)if(!b.sleep)busy=true;
 mess(moved>0);return busy});
/* A page that starts or stops carries the single things on it along, like a tray. Panels and text stay as they are. */
onScroll(a=>{if(!ready||Math.abs(a)<40)return;
 const k=clamp(a,-1500,1500);
 for(const t of hung)if(t.shown&&!t.k.text){t.vy-=k*.012*t.k.lag;t.w+=k*t.k.tilt*.006*(t.x0%2<1?1:-1)}
 for(const b of bodies)if(b.shown){if(b.mode==='home'){if(!b.land&&!b.own&&b.el.dataset.snug===undefined&&b.y+L.top>-80&&b.y+L.top<innerHeight+80){b.vy-=k*.06;b.w+=k*.0007*(b.wd%2<1?1:-1)}}else if(b.mode==='free'&&Math.abs(k)>120&&live(b)){up(b);if(!b.sleep)b.age=Math.min(b.age||0,.5);if(a<0)b.vy=Math.min(b.vy,Math.max(b.vy+k*.22,b.stay?-260:-500));b.w=clamp(b.w+k*.0007,-2,2)}}});

/* ---- hands ---- */
let grab=null,pile=()=>{};
addEventListener('pointerdown',e=>{if(e.button||still.matches||!ready)return;const el=e.target.closest?.('[data-loose]'),b=el&&byEl.get(el);
 if(b&&b.shown){P.busy=true;P.cx=e.clientX;P.cy=e.clientY;P.on=true;grab={b,x:e.clientX,y:e.clientY,id:e.pointerId,far:false};return}
 const g=e.pointerType==='mouse'&&e.target.closest?.('[data-tight=grab]');if(g){const t=byEl.get(g);grab={t,x:e.clientX,y:e.clientY,id:e.pointerId};t.held=true;t.px=t.py=t.pa=0;P.busy=true;e.preventDefault();g.classList.add('held')}});
addEventListener('pointermove',e=>{if(!grab||e.pointerId!==grab.id)return;const dx=e.clientX-grab.x,dy=e.clientY-grab.y,b=grab.b;
 if(grab.t){const q=Math.hypot(dx,dy)||1,k=4.4*Math.tanh(q/160)/q;grab.t.px=dx*k;grab.t.py=dy*k;const r=grab.t.el.getBoundingClientRect();grab.t.pa=clamp(((e.clientX-r.left)/r.width-.5)*dy*.00004,-.006,.006);wake();return}
 P.cx=e.clientX;P.cy=e.clientY;(grab.way||(grab.way=[])).push([e.timeStamp,e.clientX,e.clientY]);
 if(!grab.far&&Math.hypot(dx,dy)>6){grab.far=true;if(slow&&b.stay){if(b.mode==='free')b.lay=[b.x,b.y,b.a];b.gx=grab.x-L.left-b.x;b.gy=grab.y-L.top-b.y;b.mode='slide';b.hand=true;b.to=null;b.sleep=b.tame=false;b.vx=b.vy=b.w=0;b.el.classList.add('held');try{b.el.setPointerCapture(e.pointerId)}catch{}wake();return}const c=Math.cos(b.a),s=Math.sin(b.a),rx=grab.x-L.left-b.x,ry=grab.y-L.top-b.y;b.gx=c*rx+s*ry;b.gy=-s*rx+c*ry;if(b.mode==='home'){const i=near(b.x,b.y);b.side=(b.x-L.X[i])*L.NX[i]+(b.y-L.Y[i])*L.NY[i]>0?1:-1}b.mode='held';rouse();up(b);b.land=b.tame=false;b.seat=null;b.el.classList.add('held');b.el.dispatchEvent(new CustomEvent('lift'));try{b.el.setPointerCapture(e.pointerId)}catch{}}
 wake()},{passive:true});
const drop=e=>{if(!grab||e.pointerId!==grab.id)return;const {b,t,far,way:grabbed=[]}=grab;grab=null;P.busy=false;P.side=0;P.mute=.3;if(e.pointerType==='touch')P.on=false;
 if(t){t.held=false;t.el.classList.remove('held');wake();return}
 if(!far)return;b.el.classList.remove('held');const slid=b.hand;b.hand=false;if(!slid)b.mode='free';b.quietClick=true;setTimeout(()=>b.quietClick=false,250);
 /* It leaves with the speed the hand had in the last tenth of a second, never more. */
 const way=grabbed.filter(q=>e.timeStamp-q[0]<100);if(slid){const q=way[0],t=q?Math.max(16,e.timeStamp-q[0])/1000:1,c=v=>clamp(v/t,-1900,1900);b.vx=q?c(e.clientX-q[1]):0;b.vy=q?c(e.clientY-q[2]):0;wake();return}const q=way[0],t0=q?Math.max(16,e.timeStamp-q[0]):1,hand=way.length>1?Math.hypot(e.clientX-q[1],e.clientY-q[2])/t0*1000:0,v0=Math.hypot(b.vx,b.vy),v=Math.min(v0,1900,hand);b.vx*=v/(v0||1);b.vy*=v/(v0||1);b.w=clamp(b.w*v/(v0||1),-12,12);
 const ev=new CustomEvent('drop',{detail:{x:b.x+L.left,y:b.y+L.top,v},cancelable:true});if(b.el.dispatchEvent(ev)&&!b.stay&&v<700&&Math.hypot(b.x-b.hx,b.y-b.hy)<70)b.mode='home';rouse();up(b);wake()};
for(const n of ['pointerup','pointercancel'])addEventListener(n,drop);
/* A throw is not a click. */
addEventListener('click',e=>{const b=byEl.get(e.target.closest?.('[data-loose]'));if(b?.quietClick){e.preventDefault();e.stopImmediatePropagation()}},true);

/* ---- tidy up ---- */
const tidy=document.querySelector('[data-tidy]')||document.createElement('button');
/* It has one place, in the header. It is quiet while everything is in place and lights up when something is not. */
let out=false;
const mess=on=>{if(on===out)return;out=on;tidy.classList.toggle('on',on);tidy.setAttribute('aria-disabled',String(!on))};
const home=b=>{b.mode='home';b.sleep=b.hand=false;b.to=null;b.land=false;if(Math.abs(b.y-b.hy)>innerHeight){b.x=b.hx;b.y=b.hy;b.a=0;b.vx=b.vy=b.w=0}b.a=Math.atan2(Math.sin(b.a),Math.cos(b.a))};
tidy.onclick=()=>{if(!out)return;for(const b of bodies)if(b.mode==='slide'){b.to=b.lay;b.sleep=false}if(bodies.some(b=>b.stay&&b.mode==='free'&&lost(b)))pile();for(const b of bodies)if(b.shown&&b.mode!=='home'&&!b.stay&&!b.own)home(b);mess(false);wake()};

/* ---- for the demos ---- */
const world=window.World={info,refresh,splashAt,
 /* Seat a loose thing in a slot (or send it home with no slot). The layout is read once, in the next frame, however many are seated. */
 seat(el,slot){const b=byEl.get(el);if(!b)return;b.seat=slot||null;home(b);stale=true;wake()},
 /* Let a thing go, with a push. firm: the skin will hold it. through: it goes through at the first touch. An opening name starts in the bend, also when the line there is out of view. */
 free(el,vx=0,vy=0,o={}){refresh();const b=byEl.get(el);if(!b||!b.shown)return;const i=near(b.x,b.y);b.side=!b.tame&&(b.x-L.X[i])*L.NX[i]+(b.y-L.Y[i])*L.NY[i]>0?1:-1;b.mode='free';b.land=false;b.vx+=vx;b.vy+=vy;b.w+=o.w||0;rouse();up(b);wake()},
 set(el,o){const b=byEl.get(el)||body(el);Object.assign(b,o);up(b);wake()},
 kick(el,vy,w=0){const t=byEl.get(el);if(t){t.vy+=vy*1.6;t.w+=w;wake()}},
 reset(el,slot){const b=byEl.get(el);if(b){b.seat=slot||null;b.mode='home';b.land=false;b.x=b.hx;b.y=b.hy;b.a=b.vx=b.vy=b.w=0;b.li=0;b.touch=0;up(b);wake()}},
 where(el){const b=byEl.get(el);return b&&{x:b.x+L.left,y:b.y+L.top,a:b.a,mode:b.mode,vy:b.vy,touch:b.touch}}};

/* ---- begin ---- */
start();if(!L.N)window.World=undefined; // no line, nothing to rest on: the demos then show their results at once
if(!still.matches){refresh();ready=true;document.fonts?.ready.then(refresh);document.fonts?.addEventListener('loadingdone',refresh);let w0=L.W;onMeasure(()=>{refresh();if(L.W!==w0){w0=L.W;pile()}});
 heap=[...document.querySelectorAll('[data-heap] [data-loose]')].map(e=>byEl.get(e));for(const b of heap)b.stay=b.tame=true;
 /* The names in the opening let go one after another and settle in the bend of the line. */
 let fell=false;pile=()=>{if(!fell){for(const b of heap)if(b.mode==='free')home(b);return}for(const b of heap){home(b);b.x=b.hx;b.y=b.hy;b.a=0;b.tame=true}fall()};
 const fall=()=>{fell=true;const mid0=L.W*(innerWidth<720?.5:.43);heap.forEach((b,i)=>setTimeout(()=>{if(b.mode==='home')world.free(b.el,(mid0-b.x)*1.4,0,{w:(i%2?-.35:.3)});b.s0=b.side},50+55*(heap.length-1-i)))};
 new IntersectionObserver((q,o)=>{if(q[0].isIntersecting){o.disconnect();fall()}},{threshold:.4}).observe(document.querySelector('[data-heap]'));
 /* Once, if nobody has touched them, the first two names give a small hop, as if something under the pile moved. */
 let asked=false;const ask=()=>{const r=heap[0].el.getBoundingClientRect();if(asked||r.top<0||r.bottom>innerHeight)return;asked=true;heap.slice(0,2).forEach((b,i)=>setTimeout(()=>{if(!slow&&b.tame&&b.mode==='free'){b.vy=-430;b.w=i?-1.6:1.6;b.age=0;rouse();up(b);wake()}},i*170))};
 addEventListener('pointerdown',e=>{if(e.target.closest?.('[data-heap]'))asked=true});
 const tick=setInterval(()=>{if(asked)clearInterval(tick);else if(fell&&!document.hidden)ask()},3200);
 /* A project's logo drops into its place the first time its section is seen. */
 const seen=new IntersectionObserver((q,o)=>{for(const e of q)if(e.isIntersecting){o.unobserve(e.target);const b=byEl.get(e.target);b.el.style.opacity='';if(b.mode==='home'){b.y=b.hy-150;b.a=-.5;b.vy=0;b.land=true;wake()}}},{rootMargin:'0px 0px -22% 0px'});
 for(const e of document.querySelectorAll('.big [data-loose]'))if(e.getBoundingClientRect().top>innerHeight){e.style.opacity=0;seen.observe(e)}
 dispatchEvent(new Event('world'))}
