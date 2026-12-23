/* The header is the start of the page's one line. It runs along the lower edge and turns down into the page wherever the page's line comes up to it.
   A bead on it slides to the section you are in. Everything above the line has the right colour of the section below. */
import {L,clamp,onFrame,onMeasure,wake,still} from './water.js';
const bar=document.querySelector('.bar'),cv=bar.querySelector('.cord'),g2=cv.getContext('2d'),meta=document.querySelector('meta[name=theme-color]'),
 links=[...bar.querySelectorAll('nav a')].map(a=>({a,to:document.getElementById(a.hash.slice(1))?.closest('main>section')})),
 E=62;                                   // where the line runs: 2 px above the lower edge, as it is 4 px thick
let W=0,R=28,vh=0,end=0,now,tone,old='',x=-14,v=0,dpr=1,fade=0,ink={};
function measure(){W=bar.clientWidth;R=W<720?20:28;vh=innerHeight;end=vh-L.H;dpr=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*dpr);cv.height=100*dpr;
 for(const l of links){const r=l.a.getBoundingClientRect();l.x=r.width?r.left+r.width/2:null;l.y=l.to?l.to.offsetTop:1e9}
 old='';draw(0,true)}
const f=n=>n.toFixed(1);
/* Every place where the page's line meets the header, from left to right, with a few points of it below. */
function meets(){const e=Math.max(.5,E-L.top),out=[],at=i=>[L.X[i]+L.NX[i]*L.U[i],L.Y[i]+L.NY[i]*L.U[i]];
 for(let i=Math.max(0,L.lo-1);i<L.hi;i++){const a=L.Y[i]-e,b=L.Y[i+1]-e;if(a>0===b>0)continue;
  const s=b>0?1:-1,q=[];let j=b>0?i+1:i,y=0,l=at(j);const o=at(i),w=at(i+1),x0=o[0]+(w[0]-o[0])*clamp((e-o[1])/((w[1]-o[1])||1),0,1);
  for(;j>=0&&j<L.N;j+=s){let p=at(j),d=p[1]-e;if(d<y-.01)break;if(d>=R){const o=at(j-s),t=(e+R-o[1])/((p[1]-o[1])||1);p=[o[0]+(p[0]-o[0])*t,e+R];d=R}y=d;l=p;q.push([p[0]+L.NX[j]*3,p[1]+L.top+L.NY[j]*3]);if(d>=R)break}
  out.push({x:x0,bx:l[0],by:Math.max(E+.1,l[1]+L.top),q})}
 return out.sort((p,q)=>p.x-q.x)}
function draw(dt,all){
 const top=-L.top;
 /* the section under the lower edge gives the colours; the switch happens as its own edge arrives, so nothing is ever half and half */
 let t='hero';for(const b of L.bands)if(b.a<=top+68)t=b.s.dataset.tone;
 if(t!==tone||all){tone=t;bar.dataset.tone=t;const c=getComputedStyle(bar);meta.content=c.backgroundColor;ink={bg:c.backgroundColor,on:c.color,rope:getComputedStyle(cv).color};old=''}
 let c=null;for(const l of links)if(l.x!==null&&l.y<=top+64+vh*.3)c=l;if(end<0&&L.top<=end+2)c=links.at(-1); // the last section is shorter than the screen, so its top never gets there
 if(c!==now){now?.a.removeAttribute('aria-current');c?.a.setAttribute('aria-current','true');now=c}
 /* a spring without overshoot, so a new target in the middle of the way is taken without a jump */
 const to=c?c.x:-14;let go=false;
 if(!dt||still.matches){x=to;v=0}else if(Math.abs(to-x)>.2||Math.abs(v)>4){const w=22,n=x-to,k=Math.exp(-w*dt),m=v+w*n;x=to+(n+m*dt)*k;v=(v-w*m*dt)*k;go=true}else{x=to;v=0}
 /* over the open field the line goes on as a thinner one, so whatever passes under the header is cut by a clean edge */
 const want=L.top<56?1:0;if(!dt)fade=want;else if(fade!==want){fade+=clamp(want-fade,-dt*6,dt*6);go=true}
 let r='',g=`M-9 -9V${E}`,s=-9,left=true;const m=meets();
 /* the bead is heavy enough to pull the line down a little */
 const sag=(a,b)=>a<x-30&&b>x+30?`H${f(x-30)}C${f(x-13)} ${E} ${f(x-13)} ${E+3} ${f(x)} ${E+3}S${f(x+13)} ${E} ${f(x+30)} ${E}`:'';
 for(let i=0;i<=m.length;i++){const p=m[i];
  if(!left){ /* open field: the header and the page are one colour here */
   if(p){const k=m[i+1],lim=k?(p.x+k.x)/2:W,z=Math.min(lim,Math.max(p.x,p.bx)+R),n=`${f(p.bx)} ${f(p.by)}C${f(p.bx+(p.x-p.bx)*.55)} ${f(p.by+(E-p.by)*.55)} ${f(z+(p.x-z)*.55)} ${E} ${f(z)} ${E}`;
    r+='M'+n;g+=p.q.map(o=>`L${f(o[0])} ${f(o[1])}`).join('')+'L'+n;s=z}else g+=`H${W+9}`}
  else if(p){const z=Math.max(s,Math.min(p.x,p.bx)-R),h=sag(s,z)+`H${f(z)}C${f(z+(p.x-z)*.55)} ${E} ${f(p.bx+(p.x-p.bx)*.55)} ${f(p.by+(E-p.by)*.55)} ${f(p.bx)} ${f(p.by)}`;
   r+=(s<0?`M-9 ${E}`:'')+h;g+=h+p.q.slice().reverse().map(o=>`L${f(o[0])} ${f(o[1])}`).join('')+`V${E}`}
  else{const h=sag(s,W)+`H${W+9}`;r+=(s<0?`M-9 ${E}`:'')+h;g+=h}
  left=!left}
 const on=/C/.test(r)&&m.some((p,i)=>i%2===0&&x+30<Math.min(p.x,p.bx)-R&&x-30>(i?m[i-1].x+R:-9))||m.length%2===0&&x-30>(m.at(-1)?.x??-9);
 const is=r+f(x)+fade;if(is!==old){old=is;g2.setTransform(dpr,0,0,dpr,0,0);g2.clearRect(0,0,W,100);
  g2.fillStyle=ink.bg;g2.fill(new Path2D(g+'V-9z'));
  if(fade){g2.globalAlpha=fade;g2.fillStyle=ink.rope;g2.fillRect(0,E-.5,W,2.5);g2.globalAlpha=1}
  g2.lineWidth=4;g2.lineCap='round';g2.strokeStyle=ink.rope;g2.stroke(new Path2D(r));
  g2.beginPath();g2.arc(x,on?E+3:E,6,0,7);g2.fillStyle=ink.bg;g2.fill();g2.strokeStyle=ink.on;g2.stroke()}
 return go}
onFrame(dt=>draw(dt,!dt));onMeasure(measure);const again=()=>{if(L.N)measure()};addEventListener('resize',again);document.fonts?.ready.then(again);
if(L.N){measure();bar.classList.add('live');wake()}
