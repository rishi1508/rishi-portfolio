/* His path: a rope off the page's own line. It leaves the panel under the name, hangs behind him and climbs on his other side to the peg of the newest stop.
   The stops are links; they sit where his outline and the name leave room. Without that room the whole path stays away. */
import {P,running,onFrame,onMeasure,wake,still} from './water.js';
const box=document.querySelector('[data-path]'),hero=box.closest('section'),svg=box.querySelector('svg'),line=svg.querySelector('path'),all=[...box.querySelectorAll('a')],
 img=document.querySelector('.photo img'),name=hero.querySelector('.name'),
 /* his outline, from the crown down to the lower edge: how far it reaches left and right of his middle, in widths of the picture */
 LEFT=[-.08,-.18,-.18,-.17,-.13,-.24,-.38,-.43,-.46,-.49,-.5,-.51,-.5,-.48,-.43,-.38,-.35,-.34,-.34],RIGHT=[.14,.19,.2,.19,.17,.19,.33,.38,.4,.41,.42,.42,.42,.4,.35,.27,.26,.28,.28];
let stops=all,pts=[],right=3,ok=false,low=0,top=0,left=0,was='',tx=0,vx=0;
function lay(){if(!img.offsetParent)return;
 const H=hero.offsetHeight,W=hero.clientWidth,w=img.offsetWidth,cx=img.offsetLeft+img.offsetParent.offsetLeft+w*.54,head=img.offsetTop+img.offsetParent.offsetTop,h=w*944/540,
  edge=(A,y)=>{const t=(y-head)/h*18;if(t<0)return null;const i=Math.min(17,Math.floor(t));return cx+w*(A[i]+(A[i+1]-A[i])*Math.min(1,t-i))},
  worst=(A,y0,y1,f)=>{let m=null;for(let y=y0;y<=y1;y+=6){const e=edge(A,y);if(e!==null)m=m===null?e:f(m,e)}return m},
  P0=W*.66,nr=name.offsetLeft+name.offsetWidth,nb=nr>P0-8?name.offsetTop+name.offsetHeight*.9:0,xl=P0+22,xr=W-Math.max(28,W*.02);
 low=H;const r=hero.getBoundingClientRect();top=r.top+scrollY;left=r.left;ok=false;
 let at,k,n;
 /* first all stops with each name on one line, then names on two lines on his left, then everywhere, then a stop goes. An even split comes before long lines. */
 for(const [tight,skip,few,many] of [[0,[],2,3],[1,[],2,3],[2,[],2,3],[0,[],1,1],[2,[],1,1],[2,[3],1,2],[2,[4],1,2],[2,[3,4],1,2]]){
  stops=all.filter((a,i)=>{const out=skip.includes(i);a.parentNode.hidden=out;return !out});n=stops.length;
  /* k stops hang on his left, the others on his right: as even as the room allows */
  for(k=many;k>=few&&W>=1000;k--){at=[];stops.forEach((a,i)=>a.classList.toggle('tight',tight>(i<k?0:1)));const size=stops.map(a=>[a.offsetWidth,a.offsetHeight]);let y=nb?nb+34:60;
   for(let i=0;i<k;i++){const [a,b]=size[i];for(let v=y;v<head+h*.42&&v<H-90;v+=4){const e=worst(LEFT,v-b/2-4,v+b/2+4,Math.min);if(e===null||xl+a+10<=e){at[i]=[xl,v];y=v+b+22;break}}if(!at[i])break}
   if(at.length<k)continue;
   /* on the right: as far apart as they can be, and in turn a little further in, so the rope swings */
   const m=n-k;for(let p=104;p>=50&&!ok;p-=3){const t=[];for(let q=0,v=0;q<m;q++){const [a,b]=size[n-1-q];v=q?Math.max(v+p,v+b/2+size[n-q][1]/2+10):22+b/2;const e=worst(RIGHT,v-b/2-10,v+b/2+10,Math.max),free=xr-a-8-Math.max(e??0,nb&&v-b/2<nb?nr+14:0,...at.slice(0,k).map(([x,u],i)=>Math.abs(u-v)<(size[i][1]+b)/2+6?x+size[i][0]+16:0));if(free<0||v>head+h*.26)break;t.push([xr-(q%2===m%2?0:Math.min(free,W*.034)),v])}if(t.length===m){at.push(...t.reverse());ok=true}}
   if(ok)break}
  if(ok)break}
 box.classList.toggle('on',ok);if(!ok)return;
 const a=at[k-1],b=at[k],sh=head+h*.36;
 pts=[[P0-70,at[0][1]-70],[P0-6,at[0][1]-48],...at.slice(0,k),[a[0]+w*.2,Math.max(a[1]+h*.09,sh)],[cx,sh+h*.07],[cx+w*.3,sh],...at.slice(k)].map(([x,y],i)=>{const m=i-2,s=m>=0&&m<k?m:m>=k+3&&m<n+3?m-3:-1;return {x:x+(s<0||s>=k?0:s%2?-5:5),y,u:0,v:0,p:0,q:0,s}});
 right=k;
 /* where the rope runs away under a name, the name moves up a little */
 stops.forEach((e,i)=>{e.classList.toggle('r',i>=k);e.classList.toggle('up',i===k||i===n-1&&at[i][0]>at[i-1][0]+4)});
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.style.width=W+'px';svg.style.height=H+'px';was='';draw()}
/* one smooth curve through all points */
function draw(){let d='';const q=pts.map(p=>[p.x+p.u,p.y+p.p]);for(let i=0;i<q.length;i++){if(!i){d=`M${q[0].map(n=>n.toFixed(1))}`;continue}
  const a=q[Math.max(0,i-2)],b=q[i-1],c=q[i],e=q[Math.min(q.length-1,i+1)],l=Math.hypot(c[0]-b[0],c[1]-b[1]),m=(p,r)=>{const k=Math.hypot(r[0]-p[0],r[1]-p[1])||1;return [(r[0]-p[0])/k*l*.36,(r[1]-p[1])/k*l*.36]},t0=m(a,c),t1=m(b,e);
  d+=`C${(b[0]+t0[0]).toFixed(1)} ${(b[1]+t0[1]).toFixed(1)} ${(c[0]-t1[0]).toFixed(1)} ${(c[1]-t1[1]).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`}
 if(d===was)return;was=d;line.setAttribute('d',d);
 for(const p of pts)if(p.s>=0){const e=stops[p.s];e.style.transform=`translate(${(p.x+p.u).toFixed(1)}px,${(p.y+p.p).toFixed(1)}px)${p.s>=right?' translateX(-100%)':''} translateY(${e.classList.contains('up')?-78:-50}%)`}}
/* The rope gives way to the hand: near it, it bends towards the pointer; let go, it swings back once or twice. */
let held=null;for(const e of all){const on=()=>{held=e;wake()},off=()=>{if(held===e){held=null;wake()}};e.addEventListener('pointerenter',on);e.addEventListener('focus',on);e.addEventListener('pointerleave',off);e.addEventListener('blur',off)}
onFrame(dt=>{
 if(!dt||!ok||running)return false;const see=scrollY<top+low;if(!see)return false;
 const x=P.cx-left,y=P.cy-top+scrollY,on=P.on&&!P.touch;let go=false;
 const px=on?3.5*Math.tanh((x-innerWidth*.8)/420):0;vx+=((px-tx)*80-vx*18)*dt;tx+=vx*dt;if(Math.abs(px-tx)>.05||Math.abs(vx)>.5)go=true;
 for(const p of pts){const mine=p.s>=0&&held===stops[p.s];let a=0,b=0;if(mine){a=on?Math.max(-9,Math.min(9,(x-p.x)*.12)):p.s>=right?-7:7;b=on?Math.max(-7,Math.min(7,(y-p.y)*.2)):0}
  for(let k=0;k<2;k++){p.v+=((a-p.u)*420-p.v*13)*dt/2;p.q+=((b-p.p)*420-p.q*13)*dt/2;p.u+=p.v*dt/2;p.p+=p.q*dt/2}
  if(Math.abs(a-p.u)+Math.abs(b-p.p)>.06||Math.abs(p.v)+Math.abs(p.q)>2)go=true;else{p.u=a;p.p=b;p.v=p.q=0}}
 box.style.transform=`translate(${tx.toFixed(2)}px)`;draw();return go});
const again=()=>lay();onMeasure(again);addEventListener('resize',again);img.addEventListener('load',again);document.fonts?.ready.then(again);
still.addEventListener('change',()=>{for(const p of pts)p.u=p.v=p.p=p.q=0;box.style.transform='';if(ok)draw()});
lay();
/* It is drawn once, when the page opens. */
if(ok&&!still.matches&&scrollY<200){line.setAttribute('pathLength','1');box.classList.add('drawing');setTimeout(()=>{box.classList.remove('drawing');line.removeAttribute('pathLength')},2300)}
