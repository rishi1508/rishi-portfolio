/* Vyaam: the set, the rest and the plates. Change the kilos and the plates follow; move a plate and the kilos follow. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce),(forced-colors:active)'),W=()=>still.matches?null:window.World;
const box=$('[data-tr]'),sets=[...$('[data-tr-sets]').children],out=$('[data-tr-kg]'),side=$('[data-tr-side]'),rest=$('[data-tr-rest]'),fill=$('[data-tr-fill]'),word=$('[data-tr-word]'),time=$('[data-tr-time]'),keys=rest.querySelector('div'),say=$('[data-tr-say]'),ends=$$('[data-tr-end]'),rail=$('.tr-bar'),steel=$('.tr-steel'),rack=$('.tr-rack');
const KG=[25,20,15,10,5,2.5,1.25],BAR=20,LO=BAR,HI=BAR+2*KG.reduce((a,k)=>a+k),FULL=180,FAST=30; // the rest runs 30 times faster than in the app
/* A pair of plates. e: the one on the right and the one on the left. s: two places on each sleeve, one in use and one to move to. x: how far out each sits. */
const pair=new Map(KG.map(k=>{const c=$(`[data-cell="${k}"]`);return [k,{b:c.querySelector('button'),w:+c.style.getPropertyValue('--w'),e:[...c.querySelectorAll('.tr-p')],x:[-1,-1],s:[1,-1].map(s=>[0,1].map(()=>{const i=document.createElement('i');i.className='tr-slot';i.style.cssText=`${c.style.cssText};--s:${s};--x:0`;rail.append(i);return i}))}]}));
/* Heaviest first, as the app does it. */
const load=t=>{let r=(t-BAR)/2;return KG.filter(k=>r>=k&&(r-=k,true))};
const plus=(l,k)=>KG.filter(q=>q===k||l.includes(q)),less=(l,k)=>l.filter(q=>q!==k);
/* on: what the sum says. bar: what is on the bar at this moment, on its way there. */
let on=load(67.5),bar=on,set=1,run=0,left=0,raf=0,was=0,held=null;
const kilos=()=>BAR+2*on.reduce((a,k)=>a+k,0);
/* Everything on this sleeve in its place, heaviest inside. Returns the plates that have to move, and where to. */
const lay=(list,s)=>{let x=0;const go=[];for(const k of list){const p=pair.get(k),e=p.e[s];if(p.x[s]!==x){p.x[s]=x;p.s[s].reverse();p.s[s][0].style.setProperty('--x',x);if(bar.includes(k))go.push(k)}e.style.setProperty('--x',x);e.style.setProperty('--s',s?-1:1);e.style.setProperty('--e',k===list.at(-1)?s?-1:1:0);x+=p.w+2}return go.map(k=>spot(k,s))};
const spot=(k,s)=>{const p=pair.get(k);return [p.e[s],bar.includes(k)?p.s[s][0]:null]},both=k=>[spot(k,0),spot(k,1)];
/* Many fly at once: seat() reads the whole layout, so only the last one asks for it. */
const send=l=>{const w=W();l=l.filter(q=>q[0]!==held);if(!w||!l.length)return;const [e,to]=l.pop();for(const [q,seat] of l)w.set(q,{seat,mode:'home',land:false});w.seat(e,to)};
const mark=k=>{for(const e of pair.get(k).e)e.classList.toggle('on',bar.includes(k))};
/* All at once: used when something interrupts, and without motion. */
const settle=()=>{run++;bar=on;lay(bar,0);lay(bar,1);KG.forEach(mark);send(KG.flatMap(both))};
/* Steel lands: the bar gives a pixel or two, with everything on it. */
const thud=k=>{const w=W();if(!w||!bar.includes(k))return;w.kick(box,6+k);steel.animate([{transform:'none'},{transform:`translateY(${1+k/25}px)`,offset:.3},{transform:'none'}],{duration:260,easing:'ease-out'});for(const q of bar)for(const e of pair.get(q).e)if(e!==held)w.set(e,{vy:20+k*2})};
/* A pair goes on or comes off. The outermost goes over the end of the bar. by: the one that was in the hand, it is already there. */
function move(k,up,by,wait=0){const tip=(up?plus(bar,k):bar).at(-1)===k,p=pair.get(k),w=W();bar=up?plus(bar,k):less(bar,k);const go=[...lay(bar,0),...lay(bar,1)].filter(g=>!p.e.includes(g[0]));mark(k);
 p.e.forEach((e,s)=>{const over=tip&&e!==by,late=over?up?240:190:e===by?wait:0;if(over)go.push([e,ends[s]]);if(late)setTimeout(()=>send([spot(k,p.e.indexOf(e))]),late);else go.push(spot(k,s))});
 send(go);if(up&&tip&&w)for(const e of p.e)if(e!==by)w.set(e,{vy:-360});
 if(up)setTimeout(thud,by||!tip?150:390,k)}
/* The app's own sum: plates come off from the outside in, then the others go on. */
function change(){if(!W())return settle();const my=++run;let i=0,t=0;while(i<bar.length&&bar[i]===on[i])i++;
 for(const [l,up,ms] of [[bar.slice(i).reverse(),false,95],[on.slice(i),true,130]])for(const k of l){setTimeout(()=>run===my&&move(k,up),t);t+=ms}}
const show=()=>{const kg=kilos(),done=sets[set]?.classList.contains('ok');out.textContent=kg;side.textContent=on.join(' + ')||'Only the bar';side.classList.toggle('long',side.textContent.length>17);const l=sets[done?set+1:set];if(l)l.querySelector('b').textContent=`${kg} kg × 10`;
 for(const b of $$('[data-tr-d]'))b.setAttribute('aria-disabled',kg+ +b.dataset.trD<LO||kg+ +b.dataset.trD>HI);
 for(const [k,p] of pair)p.b.setAttribute('aria-label',on.includes(k)?`Take the ${k} kg plate off`:`Put the ${k} kg plate on both sides`)};
const tell=()=>{show();say.textContent=on.length?`${kilos()} kg. Load per side: ${on.join(', ')}.`:`${kilos()} kg. Only the bar.`};
for(const b of $$('[data-tr-d]'))b.onclick=()=>{if(b.getAttribute('aria-disabled')==='true')return;if(held)return;on=load(kilos()+ +b.dataset.trD);tell();change()};
/* A tap, a click or a key moves the pair to the other place. */
const flip=k=>{if(held)return;if(bar!==on)settle();const up=!on.includes(k);on=up?plus(on,k):less(on,k);move(k,up);bar=on;tell()};
const btns=[...pair.values()].map(p=>p.b),rove=b=>{for(const q of btns)q.tabIndex=q===b?0:-1};
for(const [k,p] of pair){p.b.onclick=()=>flip(k);p.b.onfocus=()=>rove(p.b);for(const e of p.e)e.onclick=()=>{if(e!==thrown)flip(k)}}
rack.addEventListener('keydown',e=>{const i=btns.indexOf(document.activeElement),to={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:6}[e.key];if(i<0||to===undefined)return;e.preventDefault();btns[(to+7)%7].focus()});
/* By hand. Near the bar the others make room; what you see while you hold it is what you get when you let go. */
let px=0,py=0,over=-1,from=-1,hand=0,geo,thrown=null;
const near=(x,y)=>{const d=y-geo.y;return d<geo.h/2&&d>-geo.h&&x>geo.l&&x<geo.r?x<geo.m?1:0:-1};
const part=()=>{const p=pair.get(hand),go=[];for(const s of [0,1]){go.push(...lay(s===over?plus(on,hand):s===from?less(on,hand):on,s));for(const i of p.s[s])i.classList.toggle('here',s===over&&(from<0||s===from)&&i===p.s[s][0])}send(go)};
const hover=e=>{const s=near(e.clientX+geo.dx,e.clientY+geo.dy);if(s!==over){over=s;part()}};
function lift(e){hand=+e.closest('[data-cell]').dataset.cell;held=e;if(bar!==on)settle();const p=pair.get(hand),r=e.getBoundingClientRect(),b=rail.getBoundingClientRect(),g=steel.firstElementChild.getBoundingClientRect(),k=rack.getBoundingClientRect();
 geo={dx:r.left+r.width/2-px,dy:r.top+r.height/2-py,l:b.left-30,r:b.right+30,m:g.left+g.width/2,y:g.top+g.height/2,h:k.top+k.height/2-g.top-g.height/2};from=over=on.includes(hand)?p.e.indexOf(e):-1;part();addEventListener('pointermove',hover,{passive:true})}
function drop(v,x,y){removeEventListener('pointermove',hover);const e=held,k=hand,p=pair.get(k),up=over>=0&&!(from>=0&&v>1200);held=null;for(const s of p.s)for(const i of s)i.classList.remove('here');
 if(up&&p.e[over]!==e)p.e.reverse();
 /* Let go somewhere else, it lies there for a moment and then goes back. */
 const wait=W()&&!(x>geo.l&&x<geo.r&&y>geo.y&&y<geo.y+geo.h*1.6)?700:0;
 if(up&&from>=0){send([...lay(on,0),...lay(on,1),...both(k)]);setTimeout(thud,150,k);return}
 if(up||from>=0){on=up?plus(on,k):less(on,k);move(k,up,e,up?0:wait);bar=on;return tell()}
 setTimeout(()=>send([spot(k,p.e.indexOf(e))]),wait)}
box.addEventListener('pointerdown',v=>{px=v.clientX;py=v.clientY;thrown=null;const e=v.target.closest('.tr-p');if(!e||v.button||W())return;
 /* Without motion the plate still follows the hand, and is in its place at once when let go. */
 e.setPointerCapture(v.pointerId);e.onpointermove=m=>{const x=m.clientX-px,y=m.clientY-py;if(!held&&Math.hypot(x,y)<6)return;if(!held){lift(e);e.classList.add('held')}e.style.transform=`translate(${x}px,${y}px)`};
 e.onpointerup=e.onpointercancel=()=>{e.onpointermove=e.onpointerup=e.onpointercancel=null;if(held!==e)return;e.style.transform='';e.classList.remove('held');thrown=e;drop(0,0,0)}});
for(const p of pair.values())for(const e of p.e){e.addEventListener('lift',()=>lift(e));e.addEventListener('drop',d=>drop(d.detail.v,d.detail.x,d.detail.y))}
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
skip.onclick=()=>{if(set<3)return go();set=1;on=load(67.5);sets.forEach((l,i)=>{l.className=i?i===1?'now':'':'ok';l.querySelector('b').textContent='67.5 kg × 10';const b=l.querySelector('button');b.disabled=i!==1;b.setAttribute('aria-pressed',!i)});$('[data-tr-n]').textContent='1/3 sets';rest.className='tr-rest';word.textContent='The rest timer starts when you tick a set';keys.hidden=true;keys.className='';skip.textContent='Skip';sets[1].querySelector('button').focus({preventScroll:true});show();change();say.textContent='Set 2 is next.'};
/* The bar is loaded before anyone looks. */
const begin=()=>{const w=W();box.classList.toggle('fly',!!w);if(w){for(const p of pair.values())for(const e of p.e)w.set(e,{own:true});w.refresh()}else for(const p of pair.values())for(const e of p.e)e.style.transform='';settle();if(w)for(const [k,p] of pair)p.e.forEach((e,s)=>w.reset(e,on.includes(k)?p.s[s][0]:null))};
box.classList.add('live');begin();if(!window.World)addEventListener('world',begin,{once:true});still.addEventListener('change',begin);show();
