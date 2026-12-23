/* One line for the whole page: one chain of points, one simulation. Both colour fields, the line and everything that rests on it use it. */
const page=document.querySelector('[data-page]');
export const still=matchMedia('(prefers-reduced-motion:reduce),(forced-colors:active)');
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export const GAP=6;const                  // px between points
 SPEED=640,PULL=500,DRAG=6.5,THICK=60,   // how fast a wave runs; how hard the line wants home; how soon it settles; smooths tiny zigzags
 TIP=12,NEAR=52,LEAN=7,STEP=1/240;       // pointer radius; where the line starts to notice it; how far it leans; one step of time, the same on every screen
/* L holds the live arrays: rest position, normal, displacement along it, its speed. YL and YH are the running lowest and highest rest heights. */
export const L={N:0,W:0,H:0,lo:0,hi:0,X:0,Y:0,NX:0,NY:0,U:0,V:0,top:0,left:0};
let F,YL,YH,X,Y,NX,NY,U,V,N=0,W=0,H=0,lo=0,hi=0,twin,two=false,bands=[],y00=0;
const steps=[],frames=[],measured=[];export const onStep=f=>steps.push(f),onFrame=f=>frames.push(f),onMeasure=f=>measured.push(f);
/* One canvas, taller than the screen, carries the left field and the line. It scrolls with the page and only the stretch that moved is drawn again. */
const cv=document.createElement('canvas'),g=cv.getContext('2d');cv.className='water';cv.setAttribute('aria-hidden','true');page.prepend(cv);let dpr=1,wy=0,wh=0,d0=1e9,d1=-1e9;

/* The resting course is read from the drawing that visitors without scripts see. */
function measure(){
 W=page.clientWidth;H=page.scrollHeight;const R=page.getBoundingClientRect(),y0=R.top,pts=[];y00=y0+scrollY;L.left=R.left;bands=[];
 for(const s of page.querySelectorAll(':scope>[data-tone]')){const r=s.getBoundingClientRect();bands.push({a:r.top-y0,b:r.bottom-y0,s})}
 for(const s of page.querySelectorAll('.cross')){const r=s.getBoundingClientRect();if(!r.width)continue;let x=0,y=0;const to=(a,b)=>pts.push([a/100*W,r.top-y0+b/100*r.height]);
  for(const [,c,n] of s.querySelector('.ln').getAttribute('d').matchAll(/([MVC])([^MVC]*)/g)){const v=n.trim().split(/[ ,]+/).map(Number);
   if(c==='M'){[x,y]=v;to(x,y)}else if(c==='V'){y=v[0];to(x,y)}else{for(let i=1;i<=40;i++){const t=i/40,q=1-t;to(q*q*q*x+3*q*q*t*v[0]+3*q*t*t*v[2]+t*t*t*v[4],q*q*q*y+3*q*q*t*v[1]+3*q*t*t*v[3]+t*t*t*v[5])}x=v[4];y=v[5]}}}
 pts.push([pts.at(-1)[0],H]);
 const xs=[],ys=[];let need=0,px=pts[0][0],py=pts[0][1];xs.push(px);ys.push(py);
 for(let k=1;k<pts.length;k++){let [bx,by]=pts[k],d=Math.hypot(bx-px,by-py);while(d+need>=GAP){const f=(GAP-need)/d;px+=(bx-px)*f;py+=(by-py)*f;xs.push(px);ys.push(py);need=0;d=Math.hypot(bx-px,by-py)}need+=d;px=bx;py=by}
 xs.push(px);ys.push(H);N=xs.length;const f32=()=>new Float32Array(N);X=Float32Array.from(xs);Y=Float32Array.from(ys);NX=f32();NY=f32();U=f32();V=f32();YL=f32();YH=f32();
 for(let i=0;i<N;i++){const a=Math.max(0,i-1),b=Math.min(N-1,i+1),dx=X[b]-X[a],dy=Y[b]-Y[a],l=Math.hypot(dx,dy)||1;NX[i]=dy/l;NY[i]=-dx/l;YH[i]=Math.max(Y[i],i?YH[i-1]:0)}
 for(let i=N-1;i>=0;i--)YL[i]=Math.min(Y[i],i<N-1?YL[i+1]:H);
 F=new Uint8Array(N);for(let i=2;i<N-2;i++)F[i]=Math.abs(NX[i-1]-NX[i+1])+Math.abs(NY[i-1]-NY[i+1])<1e-5&&Math.abs(NX[i-1]-NX[i])<1e-5?1:0;
 twin=page.querySelector('[data-clip]');Object.assign(L,{N,W,H,X,Y,NX,NY,U,V,bands});tint();
 dpr=Math.min(devicePixelRatio||1,2);wh=Math.min(H,Math.ceil(innerHeight*2.5));cv.width=Math.round(W*dpr);cv.height=Math.round(wh*dpr);cv.style.cssText=`width:${W}px;height:${wh}px`;wy=-1;range();draw(0,true);for(const f of measured)f()}
/* The colours of each stretch, read from the page. */
const probe=document.createElement('i');probe.style.cssText='position:absolute;background:var(--left);color:var(--rope);border-color:var(--right)';
function tint(){for(const b of bands){b.s.append(probe);const c=getComputedStyle(probe);b.left=c.backgroundColor;b.rope=c.color;b.right=c.borderTopColor}probe.remove();two=!!twin&&getComputedStyle(twin).color!==getComputedStyle(page.querySelector('h1')).color}
const paint=()=>{if(!N)return;tint();draw(0,true);for(const f of frames)f(0,true)};new MutationObserver(paint).observe(document.documentElement,{attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',paint);
/* First point whose running height reaches y. */
const first=(A,y)=>{let l=0,r=N-1;while(l<r){const m=l+r>>1;A[m]<y?l=m+1:r=m}return l};

/* The line between two points, k seconds ahead of the last step. */
function trace(p,a,b,k){let px=X[a]+NX[a]*(U[a]+V[a]*k),py=Y[a]+NY[a]*(U[a]+V[a]*k);p.lineTo(px,py);for(let i=a+1;i<=b;i++){if(i<b&&F[i]&&!U[i]&&!U[i-1]&&!U[i+1])continue;const u=U[i]+V[i]*k,x=X[i]+NX[i]*u,y=Y[i]+NY[i]*u;p.quadraticCurveTo(px,py,(px+x)/2,(py+y)/2);px=x;py=y}p.lineTo(px,py)}
/* The canvas follows in big steps, long before its edge comes into view. */
function follow(){const t=-L.top,z=t+innerHeight,m=innerHeight*.3;if(wy>=0&&(t>wy+m||!wy)&&(z<wy+wh-m||wy+wh>=H))return false;const y=clamp(Math.round(t-(wh-innerHeight)/2),0,Math.max(0,H-wh));if(y===wy)return false;wy=y;cv.style.transform=`translateY(${y}px)`;return true}
let k0=0,m0=0;
function draw(k,all){k0=k;all=follow()||all;let a=1e9,z=-1e9,m=0;for(let i=lo;i<=hi;i++)if(U[i]>.04||U[i]<-.04){const y=Y[i],u=Math.abs(U[i]+V[i]*k);if(y<a)a=y;if(y>z)z=y;if(u>m)m=u}
 /* what moved now, and what moved in the last picture */
 let p=all?wy:Math.min(a,d0),q=all?wy+wh:Math.max(z,d1);d0=a;d1=z;if(p>q)return;p=Math.max(wy,Math.floor((p-96-wy)*dpr)/dpr+wy);q=Math.min(wy+wh,Math.ceil((q+96-wy)*dpr)/dpr+wy);if(p>=q)return;
 const far=Math.max(m,m0)+12;m0=m;const s=Math.max(0,first(YH,p-160)-1),e=Math.min(N-1,first(YL,q+160)+1),line=new Path2D,field=new Path2D;trace(line,s,e,k);field.moveTo(-40,Y[s]);trace(field,s,e,k);field.lineTo(-40,Y[e]);
 /* only as wide as the line has moved */
 let l=0,w=W;if(!all){l=W;w=0;for(let i=s;i<=e;i++){const x=X[i];if(x<l)l=x;if(x>w)w=x}l=Math.max(0,Math.floor((l-far)*dpr)/dpr);w=Math.min(W,Math.ceil((w+far)*dpr)/dpr)-l;if(w<=0)return}
 g.setTransform(dpr,0,0,dpr,0,-wy*dpr);g.lineWidth=4;g.clearRect(l,p,w,q-p);
 for(const b of bands){const y0=Math.max(p,b.a),y1=Math.min(q,b.b+1);if(y0>=y1)continue;g.save();g.beginPath();g.rect(l,y0,w,y1-y0);g.clip();g.fillStyle=b.left;g.fill(field);g.strokeStyle=b.rope;g.stroke(line);g.restore()}
 if(twin&&(two||all)&&p<twin.offsetTop+twin.offsetHeight&&twin.offsetWidth)nick()}
/* The part of the name on the right of the line has its own ink at night. */
function nick(){const ox=twin.offsetLeft,oy=twin.offsetTop,b=Math.min(N-1,first(YL,oy+twin.offsetHeight+60));let d='';for(let i=0;i<=b;i++){if(i&&i<b&&F[i]&&!U[i]&&!U[i-1]&&!U[i+1])continue;const u=U[i]+V[i]*k0+2;d+=(d?'L':'M')+(X[i]+NX[i]*u-ox).toFixed(1)+' '+(Y[i]+NY[i]*u-oy).toFixed(1)}twin.style.clipPath=`path("${d}L${W} ${Y[b]-oy}L${W} ${-oy}Z")`}
/* Only the part on screen, and a little beyond, is worked out. */
export function range(){L.top=y00-scrollY;const t=-L.top-240,b=t+innerHeight+480,ol=lo,oh=hi;lo=Math.max(1,first(YH,t)-1);hi=Math.min(N-2,first(YL,b));L.lo=lo;L.hi=hi;
 for(let i=ol;i<=oh&&i<N;i++)if(i<lo||i>hi)U[i]=V[i]=0}

/* The pointer, in page coordinates. busy: it is holding something, so it does not touch the line itself. */
export const P={on:false,cx:0,cy:0,x:0,y:0,sp:0,side:0,press:false,mute:0,busy:false,r:TIP,touch:false};
export const near=(x,y,a=lo,z=hi)=>{let b=Math.max(lo,a),m=1e12;for(let i=b,e=Math.min(hi,z);i<=e;i++){const dx=X[i]-x,dy=Y[i]-y,q=dx*dx+dy*dy;if(q<m){m=q;b=i}}return b};
export const splash=(i,v,w=22)=>{const n=Math.ceil(w*3/GAP);for(let j=Math.max(lo,i-n);j<=Math.min(hi,i+n);j++){const d=(j-i)*GAP/w;V[j]+=v*Math.exp(-d*d/2)}};
/* The skin gives way, snaps back and rings. */
export function cross(i,dir,sp){const k=clamp((sp-150)/1500,0,1);splash(i,dir*(170+720*k),30+8*k);if(k>.3)splash(i,dir*1100*k,8);P.mute=.28+.2*k}
function touchSkin(dt){
 if(!P.on)return false;if(running&&!P.busy){P.x=P.cx-L.left;P.y=P.cy-L.top;P.side=0;P.press=false;P.sp=0;return false}const x=P.cx-L.left,y=P.cy-L.top,mv=Math.hypot(x-P.x,y-P.y)/dt;P.sp+=(mv-P.sp)*Math.min(1,dt*22);const ox=P.x,oy=P.y;P.x=x;P.y=y;P.mute-=dt;
 if(P.busy){P.side=0;P.press=false;return false}
 const i=near(x,y),dx=x-X[i],dy=y-Y[i],d=dx*NX[i]+dy*NY[i],off=Math.abs(dx*NY[i]-dy*NX[i]);
 if(off>30){P.side=0;P.press=false;return false}
 if(!P.side){P.side=d>=0?1:-1;return Math.abs(d)<NEAR}
 const s=P.side,depth=P.r-s*d; // how far the tip is past the resting skin
 if(depth>0&&(P.press||P.mute<0||s*d<0)){
  const give=(P.touch?22:42)-(P.touch?6:16)*clamp(P.sp/1600,0,1);
  if(depth-P.r>give){P.press=false;P.side=-s;
   /* where on the way through it met the skin */
   const od=(ox-X[i])*NX[i]+(oy-Y[i])*NY[i],f=clamp(od/((od-d)||1),0,1),j=near(ox+(x-ox)*f,oy+(y-oy)*f);cross(j,-s,Math.max(P.sp,Math.min(mv,2600)));return true}
  P.press=true;P.i=i;return true}
 P.press=false;
 if(Math.abs(d)<NEAR&&P.mute<0){const w=LEAN*(1-Math.abs(d)/NEAR)*s;for(let j=Math.max(lo,i-12);j<=Math.min(hi,i+12);j++){const q=(j-i)*GAP/24;V[j]+=w*Math.exp(-q*q/2)*900*dt}return true}
 return Math.abs(d)<NEAR*1.5}

/* While it is pressed, the skin lies over the round tip and cannot fall back through it. */
function lay(){const i=P.i,s=P.side,n=2+Math.ceil(P.r/GAP);for(let j=Math.max(lo,i-n);j<=Math.min(hi,i+n);j++){const ax=P.x-X[j],ay=P.y-Y[j],a=ax*NY[j]-ay*NX[j],q=P.r*P.r-a*a;if(q<=0)continue;const u=ax*NX[j]+ay*NY[j]-s*Math.sqrt(q);if(s*(U[j]-u)>0){U[j]=u;if(s*V[j]>0)V[j]=0}}}
/* The sum stays stable while 2ch + (2h SPEED/GAP)^2 is under 4, with c = DRAG + edge soak + 4 THICK + what rests on it. */
let calm=false;
const T=(SPEED/GAP)**2,h=STEP;let rest=0;
function step(dt){rest+=dt;const n=Math.floor(rest/h);rest-=n*h;
 for(let k=0;k<n;k++){
  let pu=U[lo-1]||0,pv=V[lo-1]||0;for(let i=lo;i<=hi;i++){const u=U[i],v=V[i],e=Math.min(i-lo,hi-i),soak=e<20?(20-e)*3:0;const a=T*(pu-2*u+U[i+1])-PULL*u-(DRAG+soak)*v+THICK*(pv-2*v+V[i+1]);pu=u;pv=v;V[i]=v+a*h}for(const f of steps)f(h);for(let i=lo;i<=hi;i++)U[i]+=V[i]*h;if(P.press)lay()}
 for(let i=lo;i<=hi;i++)if(Math.abs(U[i])<.03&&Math.abs(V[i])<1.5)U[i]=V[i]=0;
 let m=0,q=0;for(let i=lo;i<=hi;i++){const v=Math.abs(V[i]),a=Math.abs(U[i])+v*.03;if(a>m)m=a;if(v>q)q=v}calm=q<14;L.stir=q;return m>.12}

/* One loop for everything. It stops as soon as nothing moves. */
let raf=0,last=0;function frame(t){raf=0;const dt=clamp((t-last)/1000,.004,.034);last=t;const m=ride(dt),a=touchSkin(dt),b=step(dt);let c=m;for(const f of frames)c=f(dt,m,rest)||c;draw(rest);info.frames++;if(c||P.sp>4&&a||b&&!calm||P.press&&!calm)wake()}
export function wake(){if(!raf&&!still.matches&&N){if(performance.now()-last>60)last=performance.now()-16;raf=requestAnimationFrame(frame)}}
export const info={frames:0,get awake(){return !!raf},peak(){let m=0;for(let i=lo;i<=hi;i++)m=Math.max(m,Math.abs(U[i]));return m}};

addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&!P.busy)return;P.touch=false;P.cx=e.clientX;P.cy=e.clientY;if(!P.on){P.on=true;P.x=e.clientX-L.left;P.y=e.clientY-L.top;P.side=0}wake()},{passive:true});
document.documentElement.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'){P.on=P.press=false;P.side=0;wake()}});
/* A finger: passive touch events keep coming while the page scrolls, so scrolling is never blocked. */
addEventListener('touchstart',e=>{const t=e.touches[0];Object.assign(P,{on:true,touch:true,side:0,press:false,cx:t.clientX,cy:t.clientY,x:t.clientX-L.left,y:t.clientY-L.top,sp:0});wake()},{passive:true});
addEventListener('touchmove',e=>{P.cx=e.touches[0].clientX;P.cy=e.touches[0].clientY;wake()},{passive:true});
for(const n of ['touchend','touchcancel'])addEventListener(n,()=>{P.on=P.press=false;P.side=0;wake()},{passive:true});
/* While the page runs, nothing on it moves by itself, so the browser has only the scrolling to do. As it comes to a stop, the line and what hangs on the page swing once, as hard as the page was fast a moment ago. */
const scrolls=[];export const onScroll=f=>scrolls.push(f);
let sy=scrollY,pk=0,idle=0;export let running=false;
function ride(dt){const y=scrollY,v=clamp((y-sy)/dt,-4000,4000);if(y!==sy){sy=y;idle=0;running=true;range()}else if(!running)return false;else idle+=dt;
 pk*=Math.exp(-dt*4);if(Math.abs(v)>Math.abs(pk))pk=v;if(idle<.14)return true;
 const a=-clamp(pk*.5,-900,900);running=false;pk=0;P.side=0;if(Math.abs(a)<60)return true;
 const k=a*1.6;for(let i=lo;i<=hi;i++)V[i]+=k*(NY[i]*.07+.014*Math.sin(Y[i]/170))*4;for(const f of scrolls)f(a*2,dt);return true}
addEventListener('scroll',()=>{if(!N)return;if(still.matches){sy=scrollY;range();draw(0);for(const f of frames)f(0,true)}else wake()},{passive:true});
/* Keyboard focus moving to the other side sends a small ripple. */
let fs=0;document.addEventListener('focusin',e=>{if(!e.target.matches(':focus-visible'))return;requestAnimationFrame(()=>{range();const b=e.target.getBoundingClientRect(),x=b.left+b.width/2-L.left,y=b.top+b.height/2-L.top,i=near(x,y),s=(x-X[i])*NX[i]+(y-Y[i])*NY[i]>0?1:-1;if(fs&&s!==fs&&!still.matches){splash(i,s*520,20);wake()}fs=s})});

let mt=0;const again=()=>{clearTimeout(mt);mt=setTimeout(()=>{if(page.clientWidth!==W||page.scrollHeight!==H||wh<Math.min(H,innerHeight*1.6))measure()},60)};
still.addEventListener('change',()=>{U.fill(0);V.fill(0);draw(0,true)});
export function start(){if(matchMedia('(forced-colors:active)').matches)return;document.documentElement.classList.add('js-line');measure();new ResizeObserver(again).observe(page);addEventListener('resize',again);document.fonts?.ready.then(again)}
export const splashAt=(cx,cy,v)=>{if(still.matches||!N)return;range();splash(near(cx-L.left,cy-L.top),v);wake()};
