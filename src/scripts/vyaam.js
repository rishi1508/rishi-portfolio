/* Vyaam: the set, the rest and the plates. The app works out the plates; nobody has to. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)'),W=()=>still.matches?null:window.World;
const box=$('[data-tr]'),sets=[...$('[data-tr-sets]').children],out=$('[data-tr-kg]'),side=$('[data-tr-side]'),rest=$('[data-tr-rest]'),fill=$('[data-tr-fill]'),word=$('[data-tr-word]'),time=$('[data-tr-time]'),keys=rest.querySelector('div'),say=$('[data-tr-say]'),end=$('[data-tr-end]');
const KG=[25,20,15,10,5,2.5,1.25],el=k=>box.querySelector(`[data-kg="${k}"]`),slot=k=>box.querySelector(`[data-slot="${k}"]`);
const LO=40,HI=110,FULL=180,FAST=30; // the rest runs 30 times faster than in the app
let kg=67.5,set=1,on=[],run=0,left=0,raf=0,was=0;
/* Heaviest first, as the app does it. */
const load=t=>{let r=(t-20)/2;return KG.filter(k=>r>=k&&(r-=k,true))};
const place=()=>{let x=0;for(const k of on){const s=slot(k);s.style.setProperty('--x',x);x+=+s.style.getPropertyValue('--w')+2}};
/* Without motion a plate is simply where it belongs. */
const flat=()=>{for(const k of KG){const e=el(k),i=on.includes(k);e.style.translate='';if(!i)continue;const a=e.getBoundingClientRect(),b=slot(k).getBoundingClientRect();e.style.translate=`${b.left+b.width/2-a.left-a.width/2}px ${b.top+b.height/2-a.top-a.height/2}px`}};
const thud=k=>W()?.kick(box,14+k*5,(k>5?.0012:.0004)*Math.sqrt(k));
/* Plates come off from the outside in, and go on over the end of the bar. */
function change(){const want=load(kg),my=++run;let i=0;while(on[i]&&on[i]===want[i])i++;const off=on.slice(i).reverse(),add=want.slice(i);
 if(!W()){on=want;place();return flat()}
 let t=0;const at=(ms,f)=>setTimeout(()=>run===my&&f(),ms);
 for(const k of off){at(t,()=>{on=on.filter(q=>q!==k);W().seat(el(k),end);setTimeout(()=>!on.includes(k)&&W()?.seat(el(k),null),190)});t+=95}
 for(const k of add){at(t,()=>{on.push(k);place();W().seat(el(k),end);W().set(el(k),{vy:-360});setTimeout(()=>on.includes(k)&&(W()?.seat(el(k),slot(k)),setTimeout(()=>thud(k),150)),240)});t+=130}}
const show=()=>{out.textContent=kg;side.textContent=load(kg).join(' + ');const l=sets[set];if(l)l.querySelector('b').textContent=`${kg} kg × 10`;for(const b of $$('[data-tr-d]'))b.setAttribute('aria-disabled',set>2||kg+ +b.dataset.trD<LO||kg+ +b.dataset.trD>HI)};
for(const b of $$('[data-tr-d]'))b.onclick=()=>{if(b.getAttribute('aria-disabled')==='true')return;kg+=+b.dataset.trD;show();change();say.textContent=`${kg} kg. Load per side: ${load(kg).join(', ')}.`};
/* The rest. */
const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
let total=FULL,shown='';
const tick=t=>{const dt=Math.min(.1,(t-was)/1000);was=t;left-=dt*FAST;if(left<=0)return go();const s=clock(Math.ceil(left));if(s!==shown)time.textContent=shown=s;rest.classList.toggle('soon',left<=20);fill.style.transform=`scaleX(${left/total})`;raf=requestAnimationFrame(tick)};
function go(){cancelAnimationFrame(raf);left=0;rest.className='tr-rest go';fill.style.transform='';word.textContent='Go';time.textContent='';keys.hidden=true;const held=keys.contains(document.activeElement);next();if(held)sets[set].querySelector('button').focus({preventScroll:true});say.textContent=`Go. Set ${set+1}.`;const s=set;setTimeout(()=>{if(left||set!==s)return;rest.className='tr-rest';word.textContent='The rest timer starts when you tick a set'},still.matches?1500:900)}
function next(){set++;sets.forEach((l,i)=>{l.classList.toggle('now',i===set);l.querySelector('button').disabled=i!==set});show()}
sets.forEach((l,i)=>l.querySelector('button').onclick=e=>{if(i!==set||left>0||l.classList.contains('ok'))return;l.classList.add('ok');l.classList.remove('now');e.currentTarget.setAttribute('aria-pressed',true);$('[data-tr-n]').textContent=`${i+1}/3 sets`;const r=e.currentTarget.getBoundingClientRect();W()?.kick(box,60,.004);W()?.splashAt(r.right+60,r.top+r.height/2,520);
 if(i===2){set=3;rest.className='tr-rest done';word.textContent='Squat done.';keys.hidden=false;keys.className='again';say.textContent='Squat done, 3 of 3 sets.';show();skip.focus({preventScroll:true});skip.textContent='Start again';return}
 total=left=FULL;rest.className='tr-rest on';word.textContent='Rest';keys.hidden=false;say.textContent=`Set ${i+1} done. Rest 3 minutes.`;more.focus({preventScroll:true});was=performance.now();raf=requestAnimationFrame(tick)});
const more=$('[data-tr-more]'),skip=$('[data-tr-skip]');
more.onclick=()=>{left+=30;total=Math.max(total,left)};
skip.onclick=()=>{if(set<3)return go();set=1;kg=67.5;sets.forEach((l,i)=>{l.className=i?i===1?'now':'':'ok';l.querySelector('b').textContent='67.5 kg × 10';const b=l.querySelector('button');b.disabled=i!==1;b.setAttribute('aria-pressed',!i)});$('[data-tr-n]').textContent='1/3 sets';rest.className='tr-rest';word.textContent='The rest timer starts when you tick a set';keys.hidden=true;keys.className='';skip.textContent='Skip';sets[1].querySelector('button').focus({preventScroll:true});show();change();say.textContent='Set 2 is next.'};
/* A plate can be picked up and thrown. It clatters, and goes back to where the sum says. */
for(const k of KG)el(k).addEventListener('drop',()=>{setTimeout(()=>W()?.seat(el(k),on.includes(k)?slot(k):null),750)});
/* The bar is loaded before anyone looks. */
const begin=()=>{on=load(kg);place();if(still.matches||!window.World)return flat();for(const k of KG){el(k).style.translate='';W().set(el(k),{own:true})}W().refresh();for(const k of on){W().seat(el(k),slot(k));W().reset(el(k),slot(k))}};
box.classList.add('live');begin();if(!window.World)addEventListener('world',begin,{once:true});still.addEventListener('change',begin);addEventListener('resize',()=>still.matches&&flat());document.fonts?.ready.then(()=>still.matches&&flat());show();
