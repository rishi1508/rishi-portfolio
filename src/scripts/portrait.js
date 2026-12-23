/* The picture stands a little in front of what is behind it: it shifts a few pixels with the pointer, and gives when it is pressed. */
import {L,P,running,onFrame,onMeasure,wake,still} from './water.js';
const box=document.querySelector('.photo'),img=[...box.querySelectorAll('img')].find(i=>i.offsetWidth);
if(img){
let x=0,y=0,z=0,vx=0,vy=0,vz=0,down=false,cx=0,cy=0,low=0,was='';
const measure=()=>{const r=box.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+scrollY+r.height/2;low=box.closest('section').offsetHeight};
onFrame(dt=>{
 if(!dt||running&&!down)return false;
 const see=-L.top<low,on=see&&P.on&&!P.touch,tx=on?-5*Math.tanh((P.cx-cx)/420):0,ty=on?-3*Math.tanh((P.cy-cy)/420):0,tz=down&&see?1:0;
 const s=(p,v,t,w)=>{const n=p-t,k=Math.exp(-w*dt),m=v+w*n;return [t+(n+m*dt)*k,(v-w*m*dt)*k]}; // a spring without overshoot
 [x,vx]=s(x,vx,tx,9);[y,vy]=s(y,vy,ty,9);[z,vz]=s(z,vz,tz,24);
 const go=Math.abs(x-tx)+Math.abs(y-ty)>.05||Math.abs(z-tz)>.005,t=`translate(${x.toFixed(2)}px,${(y+z*4).toFixed(2)}px) scale(${(1-z*.012).toFixed(4)})`;
 if(see&&t!==was)img.style.transform=was=t;return see&&go});
img.addEventListener('pointerdown',()=>{down=true;wake()});for(const e of ['pointerup','pointercancel'])addEventListener(e,()=>{if(down){down=false;wake()}});
img.addEventListener('dragstart',e=>e.preventDefault());
still.addEventListener('change',()=>{img.style.transform=was=''});
onMeasure(measure);measure();
}
