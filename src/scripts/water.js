/* One line for the whole page: one chain of points, one simulation. Both colour fields and the line are drawn from it. */
(()=>{
const page=document.querySelector('[data-page]'),still=matchMedia('(prefers-reduced-motion:reduce)'),small=matchMedia('(max-width:719px)');
const NS='http://www.w3.org/2000/svg',el=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e},clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const GAP=6,TILE=512,                 // px between points; px height of one drawn tile
 SPEED=640,PULL=500,DRAG=6.5,THICK=60,  // how fast a wave runs; how hard the line wants home; how soon it settles; smooths tiny zigzags
 TIP=12,NEAR=52,LEAN=7;                // pointer radius; where the line starts to notice it; how far it leans
let F,X,Y,NX,NY,U,V,N=0,W=0,H=0,tiles=[],drop=null,hero;
const layer=el('svg',{class:'defs','aria-hidden':'true',width:0,height:0}),defs=el('defs',{},layer);
const box=document.createElement('div');box.className='water';box.setAttribute('aria-hidden','true');const top=box.cloneNode();top.className='water skin';page.prepend(layer,box,top);
const bead=el('svg',{class:'bead',viewBox:'-20 -20 40 40',width:40,height:40}),beadC=el('circle',{r:7},bead);

/* The resting course comes from the same numbers the no-script drawing uses. */
function measure(){
 W=page.clientWidth;H=page.scrollHeight;const secs=[...page.querySelectorAll('[data-line]')],pts=[];
 const y00=page.getBoundingClientRect().top,bands=[];
 for(const s of secs){const r=s.getBoundingClientRect(),y0=r.top-y00,h=r.height,x=s.querySelector(small.matches?'.cross.narrow':'.cross.wide').getBoundingClientRect().height,[a,b,t0,t1]=(small.matches&&s.dataset.lineS||s.dataset.line).split(' ').map(Number);
  bands.push([y0,y0+h,s]);const ya=y0+x*t0,yb=y0+x*t1,xa=a*W,xb=b*W;pts.push([xa,y0]);
  if(a!==b)for(let i=0;i<=60;i++){const t=i/60,q=1-t;pts.push([q*q*q*xa+3*q*q*t*xa+3*q*t*t*xb+t*t*t*xb,q*q*q*ya+3*q*q*t*(ya+yb)/2+3*q*t*t*(ya+yb)/2+t*t*t*yb])}
  pts.push([xb,y0+h])}
 const xs=[],ys=[];let need=0,px=pts[0][0],py=pts[0][1];xs.push(px);ys.push(py);
 for(let k=1;k<pts.length;k++){let [bx,by]=pts[k],L=Math.hypot(bx-px,by-py);while(L+need>=GAP){const f=(GAP-need)/L;px+=(bx-px)*f;py+=(by-py)*f;xs.push(px);ys.push(py);need=0;L=Math.hypot(bx-px,by-py)}need+=L;px=bx;py=by}
 xs.push(px);ys.push(H);N=xs.length;X=Float32Array.from(xs);Y=Float32Array.from(ys);NX=new Float32Array(N);NY=new Float32Array(N);U=new Float32Array(N);V=new Float32Array(N);
 for(let i=0;i<N;i++){const a=Math.max(0,i-1),b=Math.min(N-1,i+1),dx=X[b]-X[a],dy=Y[b]-Y[a],l=Math.hypot(dx,dy)||1;NX[i]=dy/l;NY[i]=-dx/l}
 F=new Uint8Array(N);for(let i=2;i<N-2;i++)F[i]=Math.abs(NX[i-1]-NX[i+1])+Math.abs(NY[i-1]-NY[i+1])<1e-5&&Math.abs(NX[i-1]-NX[i])<1e-5?1:0;
 defs.textContent='';for(const [id,v] of [['wr','--right'],['wl','--rope']]){const g=el('linearGradient',{id,gradientUnits:'userSpaceOnUse',x1:0,x2:0,y1:0,y2:H},defs);for(const [a,b,s] of bands)for(const y of [a,b]){const c=el('stop',{offset:y/H},g);c.style.stopColor=`var(${v})`;c.className.baseVal='tone-'+s.dataset.tone}}
 box.textContent=top.textContent='';tiles=[];for(let y=0;y<H;y+=TILE){const h=Math.min(TILE,H-y),at={viewBox:`0 ${y} ${W} ${h}`,width:W,height:h},s=el('svg',at,box),s2=el('svg',at,top);s.style.cssText=s2.style.cssText=`top:${y}px;height:${h}px;width:${W}px`;let a=0,b=N-1;while(a<N-1&&Y[a+1]<y-160)a++;while(b>0&&Y[b-1]>y+h+160)b--;
  tiles.push({y,h,a:Math.max(0,a-1),b:Math.min(N-1,b+1),f:el('path',{fill:'url(#wr)'},s),l:el('path',{fill:'none',stroke:'url(#wl)','stroke-width':4},s2),hot:true})}
 top.append(bead);hero=page.querySelector('[data-clip]');drop=null;bead.style.opacity=0;range();draw(true)}

const curve=(a,b)=>{let d='',px=X[a]+NX[a]*U[a],py=Y[a]+NY[a]*U[a];d='M'+px.toFixed(1)+' '+py.toFixed(1);for(let i=a+1;i<=b;i++){if(i<b&&F[i]&&!U[i]&&!U[i-1]&&!U[i+1])continue;const x=X[i]+NX[i]*U[i],y=Y[i]+NY[i]*U[i];d+=`Q${px.toFixed(1)} ${py.toFixed(1)} ${((px+x)/2).toFixed(1)} ${((py+y)/2).toFixed(1)}`;px=x;py=y}return d+`L${px.toFixed(1)} ${py.toFixed(1)}`};
function draw(all){for(const t of tiles){let hot=all;if(!hot){if(t.b<lo||t.a>hi){if(!t.hot)continue}for(let i=t.a;i<=t.b&&!hot;i++)hot=Math.abs(U[i])>.04}if(!hot&&!t.hot)continue;t.hot=hot&&!all;const d=curve(t.a,t.b);t.l.setAttribute('d',d);t.f.setAttribute('d',d+`L${W+40} ${Y[t.b]}L${W+40} ${Y[t.a]}Z`);
  if(hero&&t.y<hero.offsetHeight)clip=true}
 if(clip){clip=false;const h=hero.offsetHeight;let b=1;while(b<N-1&&Y[b]<h+60)b++;hero.style.clipPath=`path("${curve(0,b)}L${W} ${Y[b]}L${W} 0Z")`}}
let clip=true,lo=0,hi=0;
/* Only the part on screen, and a little beyond, is worked out. */
function range(){const t=-page.getBoundingClientRect().top-240,b=t+innerHeight+480,ol=lo,oh=hi;lo=0;hi=N-1;let l=0,r=N-1;while(l<r){const m=l+r>>1;Y[m]<t?l=m+1:r=m}lo=Math.max(1,l-1);l=lo;r=N-1;while(l<r){const m=l+r>>1;Y[m]<b?l=m+1:r=m}hi=Math.min(N-2,l);
 for(let i=ol;i<=oh&&i<N;i++)if(i<lo||i>hi)U[i]=V[i]=0}

/* The pointer, in page coordinates. */
const P={on:false,cx:0,cy:0,x:0,y:0,sp:0,side:0,press:false,mute:0,hold:false,r:TIP,touch:false};
const near=(x,y)=>{let b=lo,m=1e12;for(let i=lo;i<=hi;i++){const dx=X[i]-x,dy=Y[i]-y,q=dx*dx+dy*dy;if(q<m){m=q;b=i}}return b};
const splash=(i,v,w=22)=>{const n=Math.ceil(w*3/GAP);for(let j=Math.max(lo,i-n);j<=Math.min(hi,i+n);j++){const d=(j-i)*GAP/w;V[j]+=v*Math.exp(-d*d/2)}};
function cross(i,dir,sp){ // the skin gives way
 const k=clamp((sp-150)/1500,0,1);splash(i,dir*(170+720*k),30+8*k);if(k>.3)splash(i,dir*1100*k,8);P.mute=.28+.2*k;
 if(k>.3&&!drop){const x=X[i]+NX[i]*(U[i]+dir*10),y=Y[i]+NY[i]*(U[i]+dir*10);drop={i,x,y,d:U[i]+dir*16,v:dir*(360+280*k),dir,t:0,r:5.5+4*k};
  const s=document.elementsFromPoint(P.cx,P.cy).find(e=>e.closest?.('[data-line]'))?.closest('[data-line]');if(s)bead.setAttribute('class','bead tone-'+s.dataset.tone+(dir>0?' from-left':' from-right'));beadC.setAttribute('r',drop.r)}}
function touchSkin(dt){
 if(!P.on)return false;const r=page.getBoundingClientRect(),x=P.cx-r.left,y=P.cy-r.top;
 const mv=Math.hypot(x-P.x,y-P.y)/dt;P.sp+=(mv-P.sp)*Math.min(1,dt*22);const ox=P.x,oy=P.y;P.x=x;P.y=y;P.mute-=dt;
 const i=near(x,y),dx=x-X[i],dy=y-Y[i],d=dx*NX[i]+dy*NY[i],off=Math.abs(dx*NY[i]-dy*NX[i]);
 if(off>30){P.side=0;P.press=false;return false}
 if(!P.side){P.side=d>=0?1:-1;return Math.abs(d)<NEAR}
 const s=P.side,depth=P.r-s*d; // how far the tip is past the resting skin
 if(depth>0&&(P.press||P.mute<0||s*d<0)){
  const give=P.hold?1e9:(P.touch?22:42)-(P.touch?6:16)*clamp(P.sp/1600,0,1);
  if(depth-P.r>give){P.press=false;P.side=-s;
   /* where on the way through it met the skin */
   const od=(ox-X[i])*NX[i]+(oy-Y[i])*NY[i],f=clamp(od/((od-d)||1),0,1),j=near(ox+(x-ox)*f,oy+(y-oy)*f);cross(j,-s,Math.max(P.sp,Math.min(mv,2600)));return true}
  P.press=true;P.i=i;
  return true}
 P.press=false;
 if(Math.abs(d)<NEAR&&P.mute<0){const w=LEAN*(1-Math.abs(d)/NEAR)*s;for(let j=Math.max(lo,i-12);j<=Math.min(hi,i+12);j++){const q=(j-i)*GAP/24;V[j]+=w*Math.exp(-q*q/2)*900*dt}return true}
 return Math.abs(d)<NEAR*1.500}

/* While it is pressed, the skin lies over the round tip and cannot fall back through it. */
function lay(){const i=P.i,s=P.side,n=2+Math.ceil(P.r/GAP);for(let j=Math.max(lo,i-n);j<=Math.min(hi,i+n);j++){const ax=P.x-X[j],ay=P.y-Y[j],a=ax*NY[j]-ay*NX[j],q=P.r*P.r-a*a;if(q<=0)continue;let u=ax*NX[j]+ay*NY[j]-s*Math.sqrt(q);if(P.hold)u=110*Math.tanh(u/110);if(s*(U[j]-u)>0){U[j]=u;if(s*V[j]>0)V[j]=0}}}
/* Steps above 4.7 ms make the sum unstable: 2ch + (2h SPEED/GAP)^2 must stay under 4, with c = DRAG + edge soak + 4 THICK. */
function step(dt){const T=(SPEED/GAP)**2,n=Math.ceil(dt/.0045),h=dt/n;
 for(let k=0;k<n;k++){let pu=U[lo-1]||0,pv=V[lo-1]||0;for(let i=lo;i<=hi;i++){const u=U[i],v=V[i],e=Math.min(i-lo,hi-i),soak=e<20?(20-e)*3:0;const a=T*(pu-2*u+U[i+1])-PULL*u-(DRAG+soak)*v+THICK*(pv-2*v+V[i+1]);pu=u;pv=v;V[i]=v+a*h}for(let i=lo;i<=hi;i++)U[i]+=V[i]*h;if(P.press)lay()}
 for(let i=lo;i<=hi;i++)if(Math.abs(U[i])<.03&&Math.abs(V[i])<1.5)U[i]=V[i]=0;

 let m=0,q=0;for(let i=lo;i<=hi;i++){const v=Math.abs(V[i]),a=Math.abs(U[i])+v*.03;if(a>m)m=a;if(v>q)q=v}calm=q<14;return m>.12}
let calm=false;
function bob(dt){if(!drop)return false;const q=drop;q.t+=dt;q.v+=(-q.dir*(2100+q.t*5200)-q.v*2)*dt;q.d+=q.v*dt;const i=q.i,back=q.dir*(q.d-U[i]);
 if(q.t>.06&&back<q.r*.6||q.t>1.2){splash(i,-q.dir*(120+Math.min(260,Math.abs(q.v)*.5)),14);drop=null;bead.style.opacity=0;return true}
 const w=Math.exp(-q.t*5)*.34*Math.cos(q.t*46),ang=Math.atan2(NY[i],NX[i])*180/Math.PI,s=q.t<.05?.7+q.t*6:1;
 bead.style.opacity=1;bead.style.transform=`translate(${X[i]+NX[i]*q.d-20}px,${Y[i]+NY[i]*q.d-20}px) rotate(${ang}deg) scale(${(1+w)*s},${(1-w)*s})`;return true}

let raf=0,last=0;function frame(t){raf=0;const dt=clamp((t-last)/1000,.004,.034);last=t;const a=touchSkin(dt),c=bob(dt),b=step(dt);if(!b&&!P.press)for(let i=lo;i<=hi;i++)if(!a)U[i]=V[i]=0;draw();W2.frames++;if(c||P.sp>4&&a||b&&!(calm&&a&&P.sp<=4))wake()}
function wake(){if(!raf&&!still.matches){if(performance.now()-last>60)last=performance.now()-16;raf=requestAnimationFrame(frame)}}

addEventListener('pointermove',e=>{if(P.hold||e.pointerType==='touch')return;P.touch=false;P.cx=e.clientX;P.cy=e.clientY;if(!P.on){P.on=true;const r=page.getBoundingClientRect();P.x=e.clientX-r.left;P.y=e.clientY-r.top;P.side=0}wake()},{passive:true});
document.documentElement.addEventListener('pointerleave',e=>{if(!P.hold&&e.pointerType!=='touch'){P.on=P.press=false;P.side=0;wake()}});
/* A finger: passive touch events keep coming while the page scrolls, so scrolling is never blocked. */
addEventListener('touchstart',e=>{if(P.hold)return;const t=e.touches[0],r=page.getBoundingClientRect();Object.assign(P,{on:true,touch:true,side:0,press:false,cx:t.clientX,cy:t.clientY,x:t.clientX-r.left,y:t.clientY-r.top,sp:0});wake()},{passive:true});
addEventListener('touchmove',e=>{if(P.hold)return;P.cx=e.touches[0].clientX;P.cy=e.touches[0].clientY;wake()},{passive:true});
for(const n of ['touchend','touchcancel'])addEventListener(n,()=>{if(P.hold)return;P.on=P.press=false;P.side=0;wake()},{passive:true});
/* Scrolling makes it sway: the slanted parts lag behind, the straight parts only a little. */
let sy=scrollY,st=0,sv=0;addEventListener('scroll',()=>{const now=performance.now(),d=scrollY-sy,v=clamp(d/Math.max(8,now-st)*1000,-4000,4000);sy=scrollY;st=now;if(!N)return;range();if(still.matches)return;const a=clamp(v-sv,-1500,1500);sv+=(v-sv)*.5;
 for(let i=lo;i<=hi;i++)V[i]+=a*(NY[i]*.1+.014*Math.sin(Y[i]/170));wake()},{passive:true});
/* Keyboard focus moving to the other side sends a small ripple. */
let fs=0;document.addEventListener('focusin',e=>{if(!e.target.matches(':focus-visible'))return;requestAnimationFrame(()=>{range();const b=e.target.getBoundingClientRect(),r=page.getBoundingClientRect(),x=b.left+b.width/2-r.left,y=b.top+b.height/2-r.top,i=near(x,y),s=x>X[i]?1:-1;if(fs&&s!==fs&&!still.matches){splash(i,s*620,20);wake()}fs=s})});

let mt=0;const again=()=>{clearTimeout(mt);mt=setTimeout(()=>{if(page.clientWidth!==W||page.scrollHeight!==H)measure()},60)};new ResizeObserver(again).observe(page);
still.addEventListener('change',()=>{U.fill(0);V.fill(0);drop=null;bead.style.opacity=0;draw(true)});
document.documentElement.classList.add('js-line');
const W2=window.Water={frames:0,measure,
 /* The refusal: something pushes and the skin holds. */
 hold(cx,cy,side,r=26){if(still.matches)return;if(!P.hold){Object.assign(P,{hold:true,on:true,side,r});const b=page.getBoundingClientRect();P.x=cx-b.left;P.y=cy-b.top}P.cx=cx;P.cy=cy;wake()},
 release(){P.hold=P.on=P.press=false;P.side=0;P.r=TIP;wake()},
 splashAt(cx,cy,v){if(still.matches)return;range();const r=page.getBoundingClientRect();splash(near(cx-r.left,cy-r.top),v);wake()},
 peak(){let m=0;for(let i=lo;i<=hi;i++)m=Math.max(m,Math.abs(U[i]));return m},xAt(cy){const y=cy-page.getBoundingClientRect().top;let b=0;while(b<N-1&&Y[b]<y)b++;return X[b]},get awake(){return !!raf}};
measure();document.fonts?.ready.then(again);
})();
