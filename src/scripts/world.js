/* Everything with weight. Loose things fall, rest on the line and on card edges, and can be thrown. Tight things hang on springs.
   Units: pixels, seconds. The weight of the line per point is 1. */
import {L,P,still,clamp,GAP,near,cross,range,wake,onStep,onFrame,onScroll,onMeasure,start,info,splashAt} from './water.js';
const G=2400,DENS=.0036,                 // gravity; weight per square pixel
 LINE=5700,SOLID=12000,BODY=11000,KNOCK=140,       // stiffness of a touch on the line, on an edge, between two things
 GIVE=80;                                // how far the skin stretches before a thing goes through
const bodies=[],tights=[],byEl=new WeakMap();let edges=[],moved=0,quiet=0,ready=false;
const T=(x,y,a)=>x||y||a?`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${a.toFixed(4)}rad)`:'';

/* ---- setting up ---- */
function tight(e){let t=byEl.get(e);if(!t){t={el:e,x:0,y:0,a:0,vx:0,vy:0,w:0,on:false,quick:!!e.querySelector('button,input')};byEl.set(e,t);tights.push(t)}return t}
function body(e){let b=byEl.get(e);if(!b){b={el:e,x:0,y:0,a:0,vx:0,vy:0,w:0,ox:0,oy:0,mode:'home',side:-1,li:0,give:GIVE,seat:null,nc:2,nl:2};byEl.set(e,b);bodies.push(b);e.draggable=false;e.style.transform='';e.addEventListener('dragstart',v=>v.preventDefault())}return b}
/* The middle of an element in the page, without the sway of the window it sits in. */
const mid=(e,d=[0,0])=>{const r=e.getBoundingClientRect(),up=byEl.get(e.closest('[data-tight]'));return [r.left+r.width/2-L.left-d[0]-(up?up.x:0),r.top+r.height/2-L.top-d[1]-(up?up.y:0)]};
/* A demo that is still far down the page has no layout yet. */
const far=e=>e.closest('[data-far]');
/* Where everything belongs, read from the layout. Called again whenever the layout changes. */
function refresh(){
 if(still.matches)return;range();
 for(const e of document.querySelectorAll('[data-tight]'))tight(e);for(const e of document.querySelectorAll('[data-loose]'))body(e);
 for(const t of tights){if(far(t.el)){t.shown=false;continue}const r=t.el.getBoundingClientRect();t.shown=r.width>0;t.w0=r.width;t.cy=r.top+r.height/2-L.top-t.y;t.m=clamp(r.width*r.height/60000,.6,5)}
 for(const b of bodies){const e=b.el;if(far(e)){b.shown=false;continue}const w=e.offsetWidth,h=e.offsetHeight;b.shown=w>0&&!e.disabled;if(!b.shown)continue;
  /* at: its place in the layout, where the drawing starts. home: the slot it is seated in, or that same place. */
  const at=mid(e,b.drawn),h0=b.seat?mid(b.seat):at,rest=b.hx===undefined||b.mode==='home'&&b.seat===b.was&&Math.abs(b.x-b.hx)+Math.abs(b.y-b.hy)<.5;
  b.lx=at[0];b.ly=at[1];b.hx=h0[0];b.hy=h0[1];b.was=b.seat;if(rest){b.x=b.hx;b.y=b.hy}
  if(w!==b.wd||h!==b.ht){b.wd=w;b.ht=h;b.m=w*h*DENS*(+e.dataset.weight||1);b.im=1/b.m;b.ii=12/(b.m*(w*w+h*h));const c=Math.min(w,h)*.08,X=w/2-c,Y=h/2-c,nx=Math.max(1,Math.round(w/38)),ny=Math.max(1,Math.round(h/38));b.pts=[];
   for(let i=0;i<=nx;i++)for(const s of [-1,1])b.pts.push([-X+2*X*i/nx,s*h/2]);for(let i=0;i<=ny;i++)for(const s of [-1,1])b.pts.push([s*w/2,-Y+2*Y*i/ny])}}
 edges=[];for(const e of document.querySelectorAll('[data-edge]')){if(far(e))continue;const r=e.getBoundingClientRect();if(r.width){const t=byEl.get(e.closest('[data-tight]'));edges.push({x0:r.left-L.left+6,x1:r.right-L.left-6,y:r.top-L.top-(t?t.y:0),t})}}
 edges.push({x0:-1e4,x1:1e4,y:L.H})}

/* ---- the laws ---- */
const push=(b,rx,ry,jx,jy)=>{b.vx+=jx*b.im;b.vy+=jy*b.im;b.w+=(rx*jy-ry*jx)*b.ii};
/* The line only moves within 240px of the screen: nothing may lean on it further out. The pile in the opening sleeps and wakes as one. */
let heap=[],top=0,low=0;
const within=(a,z)=>a>-L.top-130&&z<-L.top+innerHeight+130,live=b=>b.shown&&b.mode!=='home'&&(b.mode==='held'||(b.stay&&!lost(b)?within(top,low):within(b.y,b.y)));
/* An opening name that has left the bend. */
const lost=b=>Math.abs(b.y-b.hy)>innerHeight*.45||!b.tame&&(b.side!==b.s0||b.x<L.W*(innerWidth<720?.05:.13));
const away=y=>y+L.top<-60||y+L.top>innerHeight+60;
let act=[];
onStep(h=>{
 if(!ready)return;const {X,Y,NX,NY,U,V}=L;
 for(const b of act){
  b.vy+=G*h;b.vx*=1-.5*h;b.vy*=1-.3*h;b.w*=1-(b.mode==='held'?9:b.firm?4:1.6)*h;
  const c=Math.cos(b.a),s=Math.sin(b.a);b.c=c;b.s=s;
  if(b.mode==='held'){const rx=c*b.gx-s*b.gy,ry=s*b.gx+c*b.gy,k=b.firm?700:950,z=b.firm?30:52,lim=b.firm?64000:1e6;let fx=k*(P.cx-L.left-b.x-rx)-z*(b.vx-b.w*ry),fy=k*(P.cy-L.top-b.y-ry)-z*(b.vy+b.w*rx)-G;const q=Math.hypot(fx,fy);if(q>lim){fx*=lim/q;fy*=lim/q}
   b.vx+=fx*h;b.vy+=fy*h;b.w+=(rx*fy-ry*fx)*b.m*b.ii*h*.5}
  /* Some time after its last real knock, a thing that leans on something comes to rest. A new knock frees it. */
  if(b.mode==='free'){b.age=b.near||b.touch?(b.age||0)+h:0;b.near=0;const k=Math.max(.1,1-clamp((b.age-1.5)*160,0,400)*h);b.vx*=k;b.vy*=k;b.w*=k}
  /* A name nobody has touched yet stays in the bend, whatever the pile does. Its weight sits low, so it rights itself and can be read. */
  if(b.tame&&b.mode==='free'){b.w-=(Math.atan2(s,c)*90+b.w*3)*h;const o=L.W*(innerWidth<720?.05:.13)-b.x+b.wd/2;if(o>0){b.vx+=(o*160-b.vx*12)*h}}
  /* One that was picked up rights itself more gently. */
  else if(b.stay&&b.mode==='free')b.w-=(Math.atan2(s,c)*45+b.w)*h;
  /* the line */
  b.li=near(b.x,b.y);const i0=b.li,dc=(b.x-X[i0])*NX[i0]+(b.y-Y[i0])*NY[i0],rad=(Math.abs(b.wd*(c*NX[i0]+s*NY[i0]))+Math.abs(b.ht*(-s*NX[i0]+c*NY[i0])))/2;
  const past=rad-b.side*dc; // how far its near face is beyond the resting skin
  if(b.tame&&past>rad*1.4){const q=(past-rad*1.4)*b.side,v=b.side*(b.vx*NX[i0]+b.vy*NY[i0]);b.x+=NX[i0]*q;b.y+=NY[i0]*q;if(v<0){b.vx-=b.side*NX[i0]*v;b.vy-=b.side*NY[i0]*v}} // squeezed, but never through
  if(past<=-60||b.skip>0)b.touch=0;
  if(b.skip>0)b.skip-=h; // just gone through: the line closes behind it
  else if(past>-60){let n=0;const K=Math.min(9e4,b.m*LINE/b.nl),C=Math.min(120,b.m*38/b.nl); // more would shake the light points of the line
  
   if(!b.firm&&!b.tame&&past>b.give&&past<b.give+rad*2&&(b.give>0||past>24||-b.side*(b.vx*NX[i0]+b.vy*NY[i0])>60)){const dir=-b.side,v=Math.abs(b.vx*NX[i0]+b.vy*NY[i0]);b.side=dir;b.skip=.3;cross(i0,dir,clamp(v*1.6,b.stay?500:1500,1900));b.el.dispatchEvent(new CustomEvent('through',{detail:dir}))}
   else for(const p of b.pts){const rx=c*p[0]-s*p[1],ry=s*p[0]+c*p[1],px=b.x+rx,py=b.y+ry,i=near(px,py,i0-28,i0+28),dx=px-X[i],dy=py-Y[i];if(Math.abs(dy*NX[i]-dx*NY[i])>GAP*2)continue;const d=dx*NX[i]+dy*NY[i],pen=-b.side*(d-U[i]);if(pen<=0||pen>140)continue;n++;
    const nx=b.side*NX[i],ny=b.side*NY[i],vx=b.vx-b.w*ry,vy=b.vy+b.w*rx,vn=vx*nx+vy*ny-b.side*V[i],f=Math.max(0,K*pen-C*vn);
    const vt=-vx*NY[i]+vy*NX[i],ft=clamp(-vt*b.m*45/b.nl,-.62*f,.62*f),deep=Math.max(0,-b.side*d),x=b.firm||b.tame?900:360;
    const e=Math.max(0,f+b.m*(x*deep-(deep?9:4)*vn)/b.nl)*h;push(b,rx,ry,nx*e-NY[i]*ft*h,ny*e+NX[i]*ft*h);
    if(vn<-KNOCK)b.age=0;const g=-b.side*f*h;V[i]+=g*.5;V[i-1]+=g*.25;V[i+1]+=g*.25}
   b.nl=Math.max(2,n);if(n&&!b.on&&b.mode!=='held'){b.on=true;b.el.dispatchEvent(new CustomEvent('rest'))}if(!n)b.on=false;b.touch=n}
  if(!b.touch&&!b.firm&&!b.tame&&Math.abs(dc)>rad+3)b.side=dc>0?1:-1;
  /* edges hold only what comes from above */
  if(b.mode!=='held')for(const e of edges){if(b.y>e.y||b.y<e.y-400)continue;const K=b.m*SOLID/b.nc,C=b.m*62/b.nc;let n=0;for(const p of b.pts){const rx=c*p[0]-s*p[1],ry=s*p[0]+c*p[1],pen=b.y+ry-e.y,px=b.x+rx;if(pen<=0||px<e.x0||px>e.x1)continue;n++;const vy=b.vy+b.w*rx,vx=b.vx-b.w*ry,f=Math.max(0,K*pen-C*vy);push(b,rx,ry,clamp(-vx*b.m*16/b.nc,-.55*f,.55*f)*h,-f*h);if(e.t)e.t.vy+=f*h/(e.t.m*150)}if(n){b.nc=Math.max(2,n);if(b.own){b.vy=Math.max(b.vy,-240);b.vx*=1-10*h;b.w*=1-14*h}}}
  const hw=b.wd/2*.8;if(b.x<hw){b.x=hw;b.vx=Math.abs(b.vx)*.4}if(b.x>L.W-hw){b.x=L.W-hw;b.vx=-Math.abs(b.vx)*.4}}
 /* each other */
 for(let i=0;i<act.length;i++)for(let j=i+1;j<act.length;j++){const A=act[i],B=act[j],R=(A.wd+B.wd+A.ht+B.ht)/2;if(Math.abs(A.x-B.x)>R||Math.abs(A.y-B.y)>R||A.side!==B.side&&!A.firm)continue;touch(A,B,h)}
 for(const b of act){b.x+=b.vx*h;b.y+=b.vy*h;b.a+=b.w*h}});
/* Two boxes: push them apart along the axis on which they overlap least, at every point where they meet. */
const reach=(b,x,y)=>Math.abs(b.wd*(b.c*x+b.s*y))/2+Math.abs(b.ht*(b.c*y-b.s*x))/2;
function touch(A,B,h){const dx=A.x-B.x,dy=A.y-B.y;let nx=0,ny=0,deep=1e9;
 for(const [x,y] of [[A.c,A.s],[-A.s,A.c],[B.c,B.s],[-B.s,B.c]]){const d=dx*x+dy*y,o=reach(A,x,y)+reach(B,x,y)-Math.abs(d);if(o<=0)return;if(o<deep-.01){const s=d<0?-1:1;deep=o;nx=x*s;ny=y*s}}
 const rA=reach(A,nx,ny),rB=reach(B,nx,ny),wA=reach(A,-ny,nx)+1,wB=reach(B,-ny,nx)+1,hit=[];
 for(const [Q,O,r,w,g] of [[A,B,rB,wB,1],[B,A,rA,wA,-1]])for(const p of Q.pts){const x=Q.x+Q.c*p[0]-Q.s*p[1],y=Q.y+Q.s*p[0]+Q.c*p[1],ox=x-O.x,oy=y-O.y,pen=r-g*(ox*nx+oy*ny);if(pen>0&&pen<deep+1&&Math.abs(oy*nx-ox*ny)<w)hit.push([x,y,pen])}
 if(!hit.length)hit.push([(A.x+B.x)/2,(A.y+B.y)/2,deep]);
 A.near=B.near=1;
 const m=1/(A.im+B.im),k=Math.min(1.4,3/hit.length);
 for(const [x,y,pen] of hit){const ax=x-A.x,ay=y-A.y,bx=x-B.x,by=y-B.y,vx=A.vx-A.w*ay-B.vx+B.w*by,vy=A.vy+A.w*ax-B.vy-B.w*bx,vn=vx*nx+vy*ny,f=Math.max(0,m*BODY*.7*Math.min(pen,18)-m*34*vn)*k,t=clamp((vx*ny-vy*nx)*m*9*k,-.45*f,.45*f),jx=(nx*f-ny*t)*h,jy=(ny*f+nx*t)*h;if(vn<-KNOCK)A.age=B.age=0;push(A,ax,ay,jx,jy);push(B,bx,by,-jx,-jy)}}

/* ---- once a frame ---- */
onFrame(dt=>{
 if(!ready)return false;let busy=false;const n=Math.ceil(dt/.008),h=dt/n,y0=-L.top-200,y1=-L.top+innerHeight+200;
 for(const t of tights){if(!t.shown||t.cy<y0-t.el.offsetHeight/2||t.cy>y1+t.el.offsetHeight/2){if(t.lit){t.x=t.y=t.a=t.vx=t.vy=t.w=0;t.lit=false;t.el.style.transform=''}continue}
  /* A frame with buttons in it stands still again within half a second, so a quick thumb never misses. */
  for(let k=0;k<n;k++){const u=t.quick,q=u?2.2:1/Math.sqrt(t.m),z=u?30:11;t.vx+=(-190*q*t.x-z*t.vx+(t.held?t.px*900:0))*h;t.vy+=(-190*q*t.y-z*t.vy+(t.held?t.py*900:0))*h;t.w+=(-210*q*t.a-(u?z:10)*t.w+(t.held?t.pa*900:0))*h;t.x+=t.vx*h;t.y+=t.vy*h;t.a+=t.w*h}
  t.y=clamp(t.y,-22,22);t.x=clamp(t.x,-22,22);
  const go=t.held||Math.abs(t.x)+Math.abs(t.y)+Math.abs(t.a)*300>.06||Math.abs(t.vx)+Math.abs(t.vy)>2;if(go){busy=true;t.lit=true;t.el.style.transform=T(t.x,t.y,t.a)}else if(t.lit){t.x=t.y=t.a=t.vx=t.vy=t.w=0;t.lit=false;t.el.style.transform=''}}
 top=1e9;low=-1e9;for(const b of heap)if(b.mode==='free'&&!lost(b)){top=Math.min(top,b.y);low=Math.max(low,b.y)}
 act=bodies.filter(live);moved=0;let slow=true;
 for(const b of bodies){if(!b.shown)continue;
  if(b.mode==='home'){for(let k=0;k<n;k++){
    if(b.land){b.vy+=G*h;b.y+=b.vy*h;b.a*=1-7*h;if(b.y>b.hy){b.y=b.hy;if(b.vy>240)b.vy*=-.36;else{b.vy=0;b.land=false;b.a=0}}}
    else{b.vx+=(-260*(b.x-b.hx)-18*b.vx)*h;b.vy+=(-260*(b.y-b.hy)-18*b.vy)*h;b.w+=(-260*b.a-18*b.w)*h;b.x+=b.vx*h;b.y+=b.vy*h;b.a+=b.w*h}}
   if(!b.land&&Math.abs(b.x-b.hx)+Math.abs(b.y-b.hy)+Math.abs(b.a)*50<.12&&Math.abs(b.vx)+Math.abs(b.vy)<3){b.x=b.hx;b.y=b.hy;b.a=b.vx=b.vy=b.w=0}else busy=true}
  else{if(b.stay&&b.mode==='free'&&b.s0){
    /* Settled in the bend again: it belongs there. Fallen out of sight: it goes back while nobody is looking, so names never follow a reader down the page. */
    if(!lost(b)){if(!b.tame&&b.touch&&b.age>1&&Math.abs(b.vx)+Math.abs(b.vy)<60)b.tame=true}else if(away(b.y)&&away(b.hy)){b.x=b.hx;b.y=b.hy;b.a=b.vx=b.vy=b.w=0;b.side=b.s0;b.tame=true}}
   if(b.mode==='free'&&!b.own&&(!b.stay||lost(b)))moved++;if(b.mode==='held'||act.includes(b)&&(Math.abs(b.vx)+Math.abs(b.vy)>9||Math.abs(b.w)>.12))slow=false}
  const out=b.mode!=='home';if(out!==b.out)b.el.classList.toggle('loose',b.out=out);const dx=b.x-b.lx,dy=b.y-b.ly;b.drawn=[dx,dy];const s=T(dx,dy,b.a);if(s!==b.last)b.el.style.transform=b.last=s}
 quiet=slow?quiet+dt:0;if(quiet>.45)for(const b of act)b.vx=b.vy=b.w=0;else if(act.length)busy=true;
 rest=slow;if(!moved||!slow&&document.activeElement!==tidy)tidy.hidden=true;else if(tidy.hidden&&!spotting)spot();return busy});
/* A page that starts or stops carries everything on it along, like a tray. */
onScroll(a=>{if(!ready||Math.abs(a)<60)return;const k=clamp(a,-1500,1500);for(const t of tights)if(t.shown){t.vy-=k*.07/t.m**.4;t.w+=k*.00016*(t.w0>400?1:1.8)}
 for(const b of bodies)if(b.shown&&(b.mode==='home'||live(b))){if(b.mode==='home'){if(!b.land&&b.el.dataset.snug===undefined){b.vy-=k*.09;b.w+=k*.0012*(b.wd%2<1?1:-1)}}else if(b.mode==='free'){if(a<0)b.vy=Math.min(b.vy,Math.max(b.vy+k*.3,b.stay?-380:-650));b.w=clamp(b.w+k*.0011,-2.5,2.5)}}quiet=0});

/* ---- hands ---- */
let grab=null,pile=()=>{};
addEventListener('pointerdown',e=>{if(e.button||still.matches||!ready)return;const el=e.target.closest?.('[data-loose]'),b=el&&byEl.get(el);
 if(b&&b.shown){P.busy=true;P.cx=e.clientX;P.cy=e.clientY;P.on=true;grab={b,x:e.clientX,y:e.clientY,id:e.pointerId,far:false};return}
 const g=e.pointerType==='mouse'&&e.target.closest?.('[data-tight=grab]');if(g){const t=byEl.get(g);grab={t,x:e.clientX,y:e.clientY,id:e.pointerId};t.held=true;t.px=t.py=t.pa=0;P.busy=true;e.preventDefault();g.classList.add('held')}});
addEventListener('pointermove',e=>{if(!grab||e.pointerId!==grab.id)return;const dx=e.clientX-grab.x,dy=e.clientY-grab.y,b=grab.b;
 if(grab.t){const q=Math.hypot(dx,dy)||1,k=4.4*Math.tanh(q/160)/q;grab.t.px=dx*k;grab.t.py=dy*k;const r=grab.t.el.getBoundingClientRect();grab.t.pa=clamp(((e.clientX-r.left)/r.width-.5)*dy*.00004,-.006,.006);wake();return}
 P.cx=e.clientX;P.cy=e.clientY;
 if(!grab.far&&Math.hypot(dx,dy)>6){grab.far=true;const c=Math.cos(b.a),s=Math.sin(b.a),rx=grab.x-L.left-b.x,ry=grab.y-L.top-b.y;b.gx=c*rx+s*ry;b.gy=-s*rx+c*ry;if(b.mode==='home'){const i=near(b.x,b.y);b.side=(b.x-L.X[i])*L.NX[i]+(b.y-L.Y[i])*L.NY[i]>0?1:-1}b.mode='held';b.land=b.tame=false;b.seat=null;b.el.classList.add('held');b.el.dispatchEvent(new CustomEvent('lift'));try{b.el.setPointerCapture(e.pointerId)}catch{}}
 wake()},{passive:true});
const drop=e=>{if(!grab||e.pointerId!==grab.id)return;const {b,t,far}=grab;grab=null;P.busy=false;P.side=0;P.mute=.3;if(e.pointerType==='touch')P.on=false;
 if(t){t.held=false;t.el.classList.remove('held');wake();return}
 if(!far)return;b.el.classList.remove('held');b.mode='free';b.quietClick=true;setTimeout(()=>b.quietClick=false,250);
 const v=Math.hypot(b.vx,b.vy);if(v>2600){b.vx*=2600/v;b.vy*=2600/v}
 const ev=new CustomEvent('drop',{detail:{x:b.x+L.left,y:b.y+L.top,v},cancelable:true});if(b.el.dispatchEvent(ev)&&!b.stay&&v<700&&Math.hypot(b.x-b.hx,b.y-b.hy)<70)b.mode='home';quiet=0;wake()};
for(const n of ['pointerup','pointercancel'])addEventListener(n,drop);
/* A throw is not a click. */
addEventListener('click',e=>{const b=byEl.get(e.target.closest?.('[data-loose]'));if(b?.quietClick){e.preventDefault();e.stopImmediatePropagation()}},true);

/* ---- tidy up ---- */
const tidy=document.querySelector('[data-tidy]');
/* It sits in a corner where it covers nothing; if there is none, it waits for the next stop. */
let spotting=0,rest=true;
function spot(wait=200){clearTimeout(spotting);spotting=setTimeout(()=>{spotting=0;if(!moved||P.busy||!rest)return;const W=118,H=44,M=innerWidth<720?10:24,w=document.documentElement.clientWidth,
 full=[...document.querySelectorAll('main :is(h1,h2,h3,h4,p,a,button,img,li,legend,figcaption,.app-ui),.bar :is(a,button)')].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.bottom>0&&r.top<innerHeight);
 for(const y of [innerHeight-H-M,innerHeight*.7,innerHeight*.5,innerHeight*.3,M])for(const x of [w-W-M,M])if(!full.some(r=>r.left<x+W+6&&r.right>x-6&&r.top<y+H+6&&r.bottom>y-6)){tidy.style.left=x+'px';tidy.style.top=y+'px';tidy.hidden=false;return}
 if(document.activeElement!==tidy)tidy.hidden=true},wait)}
addEventListener('scroll',()=>{if(moved){if(document.activeElement!==tidy)tidy.hidden=true;spot()}},{passive:true});addEventListener('resize',()=>moved&&spot());
const home=b=>{b.mode='home';b.land=false;if(Math.abs(b.y-b.hy)>innerHeight){b.x=b.hx;b.y=b.hy;b.a=0;b.vx=b.vy=b.w=0}b.a=Math.atan2(Math.sin(b.a),Math.cos(b.a))};
tidy.onclick=()=>{if(bodies.some(b=>b.stay&&lost(b)))pile();for(const b of bodies)if(b.shown&&b.mode!=='home'&&!b.stay&&!b.own)home(b);tidy.hidden=true;wake()};

/* ---- for the demos ---- */
const world=window.World={info,refresh,splashAt,
 /* Seat a loose thing in a slot (or send it home with no slot). */
 seat(el,slot){refresh();const b=byEl.get(el);if(!b)return;b.seat=slot||null;home(b);refresh();wake()},
 /* Let a thing go, with a push. firm: the skin will hold it. through: it goes through at the first touch. */
 free(el,vx=0,vy=0,o={}){refresh();const b=byEl.get(el);if(!b||!b.shown)return;const i=near(b.x,b.y);b.side=(b.x-L.X[i])*L.NX[i]+(b.y-L.Y[i])*L.NY[i]>0?1:-1;b.mode='free';b.land=false;b.vx+=vx;b.vy+=vy;b.w+=o.w||0;quiet=0;wake()},
 set(el,o){const b=byEl.get(el)||body(el);Object.assign(b,o);quiet=0;wake()},
 kick(el,vy,w=0){const t=byEl.get(el);if(t){const u=t.quick?1.7:1;t.vy+=vy*u;t.w+=w*u;wake()}},
 reset(el,slot){const b=byEl.get(el);if(b){b.seat=slot||null;b.mode='home';b.land=false;b.x=b.hx;b.y=b.hy;b.a=b.vx=b.vy=b.w=0;b.li=0;b.touch=0;quiet=0;wake()}},
 where(el){const b=byEl.get(el);return b&&{x:b.x+L.left,y:b.y+L.top,a:b.a,mode:b.mode,vy:b.vy,touch:b.touch}}};

/* ---- begin ---- */
start();
if(!still.matches){refresh();ready=true;document.fonts?.ready.then(refresh);document.fonts?.addEventListener('loadingdone',refresh);let w0=L.W;onMeasure(()=>{refresh();if(L.W!==w0){w0=L.W;pile()}});
 heap=[...document.querySelectorAll('[data-heap] [data-loose]')].map(e=>byEl.get(e));for(const b of heap)b.stay=b.tame=true;
 /* The names in the opening let go one after another and settle in the bend of the line. */
 let fell=false;pile=()=>{if(!fell)return;for(const b of heap){home(b);b.x=b.hx;b.y=b.hy;b.a=0;b.tame=true}fall()};
 const fall=()=>{fell=true;const mid0=L.W*(innerWidth<720?.5:.43);heap.forEach((b,i)=>setTimeout(()=>{if(b.mode==='home')world.free(b.el,(mid0-b.x)*1.4,0,{w:(i%2?-.35:.3)});b.s0=b.side},50+55*(heap.length-1-i)))};
 new IntersectionObserver((q,o)=>{if(q[0].isIntersecting){o.disconnect();fall()}},{threshold:.4}).observe(document.querySelector('[data-heap]'));
 /* Once, if nobody has touched them, the first two names give a small hop, as if something under the pile moved. */
 let asked=false;const ask=()=>{const r=heap[0].el.getBoundingClientRect();if(asked||r.top<0||r.bottom>innerHeight)return;asked=true;heap.slice(0,2).forEach((b,i)=>setTimeout(()=>{if(b.tame&&b.mode==='free'){b.vy=-430;b.w=i?-1.6:1.6;b.age=0;quiet=0;wake()}},i*170))};
 addEventListener('pointerdown',e=>{if(e.target.closest?.('[data-heap]'))asked=true});
 const tick=setInterval(()=>{if(asked)clearInterval(tick);else if(fell&&!document.hidden)ask()},3200);
 /* A project's logo drops into its place the first time its section is seen. */
 const seen=new IntersectionObserver((q,o)=>{for(const e of q)if(e.isIntersecting){o.unobserve(e.target);const b=byEl.get(e.target);b.el.style.opacity='';if(b.mode==='home'){b.y=b.hy-150;b.a=-.5;b.vy=0;b.land=true;wake()}}},{rootMargin:'0px 0px -22% 0px'});
 for(const e of document.querySelectorAll('.big [data-loose]'))if(e.getBoundingClientRect().top>innerHeight){e.style.opacity=0;seen.observe(e)}
 dispatchEvent(new Event('world'))}
