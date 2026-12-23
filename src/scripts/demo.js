/* What the demos share: motion on or off, and a piece that goes to a place. */
export const still=matchMedia('(prefers-reduced-motion:reduce),(forced-colors:active)'),W=()=>still.matches?null:window.World;
const at=new Map,fit=(e,s)=>{e.style.setProperty('transition','none','important');e.style.translate='';if(!s)return;const a=e.getBoundingClientRect(),b=s.getBoundingClientRect();e.style.translate=`${b.left+b.width/2-a.left-a.width/2}px ${b.top+b.height/2-a.top-a.height/2}px`};
/* With motion the piece flies there; without, it is simply there. */
export const put=(e,s,now)=>{at.set(e,s);const w=W();if(!w)return fit(e,s);if(now)w.reset(e,s);w.seat(e,s||null)};
const all=()=>{const w=W();for(const [e,s] of at){if(w){e.style.translate='';w.set(e,{own:true})}else fit(e,s)}if(w){w.refresh();for(const [e,s] of at){w.reset(e,s);w.seat(e,s||null)}}};
export const own=els=>{for(const e of els)at.set(e,null);all()};
addEventListener('world',all);still.addEventListener('change',all);addEventListener('resize',()=>still.matches&&all());document.fonts?.ready.then(()=>still.matches&&all());
/* A thrown piece lies where it fell for a moment, then goes back to where it belongs. */
export const back=e=>setTimeout(()=>W()?.seat(e,at.get(e)||null),700);
export const over=(d,e,m=14)=>{const r=e.getBoundingClientRect();return d.x>r.left-m&&d.x<r.right+m&&d.y>r.top-m&&d.y<r.bottom+m};
