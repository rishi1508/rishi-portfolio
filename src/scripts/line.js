(()=>{const $=(s,r=document)=>r.querySelector(s),R=document.documentElement,small=matchMedia('(max-width:719px)'),rm=matchMedia('(prefers-reduced-motion:reduce)'),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
/* One elastic line per section. It clips the person's field, so bending it bends the page. */
function Line(sec,o={}){const field=()=>o.field?.()||$('.hum',sec),path=$('.rope path',sec);
 const L={sec,amp:0,v:0,pos:0,s:90,held:false,W:0,H:0,flat:false,x0:0,x1:0,
 measure(){o.clear?.();L.W=sec.clientWidth;L.H=Math.ceil(sec.getBoundingClientRect().height)+1;L.flat=!!o.seam&&small.matches;const c=getComputedStyle(sec);L.x0=L.W*c.getPropertyValue('--l0');L.x1=L.W*c.getPropertyValue('--l1');const t=o.turn&&$(o.turn,sec);L.a=t?t.offsetTop-70+(o.shift||0):0;L.b=t?t.offsetTop+24+(o.shift||0):L.x0!==L.x1?L.H:1;o.pre?.(L);L.draw()},
 base(q){if(L.flat)return L.y0;const P=L.P;if(q<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(q<=P[i][0]){const k=(q-P[i-1][0])/(P[i][0]-P[i-1][0]||1);return P[i-1][1]+(P[i][1]-P[i-1][1])*k*k*(3-2*k)}return P[P.length-1][1]},
 at(q){const d=(q-L.pos)/L.s;return L.base(q)+L.amp*Math.exp(-d*d/2)},
 draw(){if(!L.W)return;if(L.flat)L.y0=o.seam(L);else L.P=o.way?.(L)||[[L.a,L.x0],[L.b,L.x1]];const N=L.flat?L.W:L.H,q=[0],near=(i)=>Math.abs(i-L.pos)<L.s*3.4&&Math.abs(L.amp)>.2||!L.flat&&L.P.some((p,j)=>j&&p[1]!==L.P[j-1][1]&&i>L.P[j-1][0]-9&&i<p[0]+9);for(let i=8;i<N;i+=8)if(near(i))q.push(i);q.push(N);
  const p=q.map(i=>{const v=L.at(i).toFixed(1);return L.flat?i+'px '+v+'px':v+'px '+i+'px'});
  field().style.clipPath='polygon('+p.join()+(L.flat?`,${L.W}px ${L.H}px,0 ${L.H}px)`:`,${L.W}px ${L.H}px,${L.W}px 0)`);
  path.setAttribute('d','M'+p.map(s=>s.replace(/px/g,'')).join('L'));o.on?.(L)},
 set(a,pos,s=90){L.held=true;L.amp=a;L.v=0;L.pos=pos;L.s=s;L.draw()},
 free(v=0){L.held=false;L.v=v;if(rm.matches){L.amp=L.v=0;L.draw()}else wake()},
 /* m is where the line stands in sections that move it; glide there from wherever it is now. */
 m:o.m||0,glide(to,ms=600,then){cancelAnimationFrame(L.ga);const from=L.m,t0=performance.now(),f=t=>{const k=rm.matches?1:clamp((t-t0)/ms,0,1),e=k<.5?4*k**3:1-(-2*k+2)**3/2;L.m=from+(to-from)*e;L.draw();if(k<1)L.ga=requestAnimationFrame(f);else then?.()};rm.matches?f(0):L.ga=requestAnimationFrame(f)},
 kick(v,pos,s=90){if(rm.matches||L.held)return;if(Math.abs(L.amp)<3){L.pos=pos;L.s=s}L.v+=v;wake()},
 step(dt){if(L.held)return false;if(!L.amp&&!L.v)return false;for(let n=4,h=dt/4;n--;){L.v+=(-560*L.amp-10*L.v)*h;L.amp+=L.v*h}if(Math.abs(L.amp)<.3&&Math.abs(L.v)<6)L.amp=L.v=0;L.draw();return !!(L.amp||L.v)}};
 lines.push(L);soon.observe(sec);sec.line=L;new ResizeObserver(()=>{if(!L.W)return;const h=Math.ceil(sec.getBoundingClientRect().height)+1;if(h!==L.H)L.measure()}).observe(sec);return L}
/* A line is worked out only when its section comes near the screen, so the page starts fast. */
const soon=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){soon.unobserve(e.target);e.target.line.measure()}}),{rootMargin:'100% 0px'});
const lines=[];let raf=0,last=0;const tick=t=>{const dt=Math.min(.033,(t-last)/1000||.016);last=t;raf=0;if(lines.map(l=>l.step(dt)).some(Boolean))raf=requestAnimationFrame(tick)},wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};

/* Opening: push it yourself. */
const hero=$('[data-hero]'),grip=$('.grip',hero),gb=$('button',grip),gm=$('p',grip);
const HL=Line(hero,{turn:'.leads',on:L=>grip.style.setProperty('--gx',(L.held||L.amp?L.at(gy())-L.base(gy()):0).toFixed(1)+'px')});
function gy(){return grip.offsetTop}
const lineSays=['Refused. Here you are the agent, and it can only read.','Still refused. Asking again does not change the permission.','Still refused. A person has to change the permission first.'];let asked=0;
const shortSays=['Refused. Agents only read.','Still refused.','A person must allow it.'];const no=()=>{const t=(small.matches?shortSays:lineSays)[Math.min(asked++,2)];if(gm.textContent!==t)return gm.textContent=t;gm.textContent='';setTimeout(()=>gm.textContent=t,40)};
let g=null;gb.addEventListener('pointerdown',e=>{if(e.button)return;g={x:e.clientX,m:0};gb.setPointerCapture(e.pointerId)});
gb.addEventListener('pointermove',e=>{if(!g)return;const d=e.clientX-g.x;g.m=Math.max(g.m,Math.abs(d));const lim=small.matches?64:130;HL.set(lim*Math.tanh(d/lim/1.3),gy(),small.matches?70:105)});
const drop=e=>{if(!g)return;const m=g.m;g=null;if(HL.held)HL.free(0);if(m>14){gb.dataset.dragged=1;no()}};gb.addEventListener('pointerup',drop);gb.addEventListener('pointercancel',()=>{g=null;if(HL.held)HL.free(0)});
gb.addEventListener('click',()=>{if(gb.dataset.dragged){delete gb.dataset.dragged;return}HL.held=false;HL.kick(1500,gy(),105);no()});
/* A mouse passing through plucks it. */
let mx=0,mt=0;document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons||rm.matches)return;const x=e.clientX,now=e.timeStamp,vx=(x-mx)/Math.max(8,now-mt);for(const l of lines){if(l.flat||l.held)continue;const r=l.sec.getBoundingClientRect(),y=e.clientY-r.top;if(y<0||y>l.H)continue;const b=l.base(y);if((mx-b)*(x-b)<0&&Math.abs(vx)>.25)l.kick(clamp(vx*260,-620,620),y,80)}mx=x;mt=now},{passive:true});

/* The case. */
const cs=$('[data-case]'),ch=$('[data-change]'),slot=$('.slot'),say=$('[data-say]'),go=$('[data-go]'),ev=[...document.querySelectorAll('.ev li')],hum=$('[data-hum]');
const CL=Line(cs,{clear:()=>{hum.style.clipPath=$('[data-field]').style.clipPath=''},field:()=>small.matches?$('[data-field]'):hum,seam:()=>hum.offsetTop});
document.querySelectorAll('.more').forEach(m=>Line(m));window.PF={$,Line,rm,small,clamp,fitTo:(...a)=>fitTo(...a),lines};
for(const p of document.querySelectorAll('[data-play],[data-tplay]'))new IntersectionObserver(([e])=>p.closest('section').classList.toggle('live',e.isIntersecting||e.boundingClientRect.top<0),{rootMargin:'0px 0px -35% 0px'}).observe(p);
/* Vyaam: check in, and the desk sees it. */
const vs=$('[data-vyaam]'),desk=$('[data-desk]'),cb=$('[data-check]'),VL=Line(vs,{turn:'.vb',shift:86,seam:()=>desk.offsetTop}),vset=(a,b,c)=>{$('[data-in]').textContent=a;$('[data-in2]').textContent=b;cb.textContent=c};
let vst=0,vt=0;cb.addEventListener('click',e=>{if(e.detail>1)return;clearTimeout(vt);if(vst===0){vs.classList.add('in');vset('You’re in','11:02 am, Lanternfox Gym','Check in again');vt=setTimeout(()=>{$('[data-count]').textContent=8;VL.kick(1100,VL.flat?VL.W/2:cb.closest('.va').offsetTop+desk.offsetHeight*.55,VL.flat?90:110)},rm.matches?0:560)}
else if(vst===1){$('[data-count]').textContent=8;vset('Already in, since 11:02 am','The desk still shows 8.','Start again')}else{vs.classList.remove('in');$('[data-count]').textContent=7;vset('Lanternfox Gym','11:02 am','Check in')}vst=(vst+1)%3});
let step=0,off=[0,0],anim=0,timer=0,sayT;const text=(s,v)=>$('[data-'+s+']').textContent=v;
const tell=h=>{clearTimeout(sayT);say.textContent='';sayT=setTimeout(()=>say.innerHTML='<span>'+h+'</span>',40)};
const put=(x,y)=>{off=[x,y];ch.style.transform=x||y?`translate(${x}px,${y}px)`:''};
const geo=()=>{const c=ch.getBoundingClientRect(),r=cs.getBoundingClientRect(),s=slot.getBoundingClientRect(),l=c.left-off[0]-r.left,t=c.top-off[1]-r.top,f=CL.flat;return {f,mid:f?l+c.width/2:t+c.height/2,size:f?c.height:c.width,gap:f?CL.y0-t-c.height:CL.x0-l-c.width,to:[s.left-r.left-l,s.top-r.top-t],sp:f?c.width*.62:105}};
const along=(G,v)=>G.f?put(0,v):put(v,0),cur=()=>CL.flat?off[1]:off[0];
const stop=()=>{cancelAnimationFrame(anim);clearTimeout(timer)};
const run=(ms,fn,then)=>{const t0=performance.now(),f=t=>{const k=clamp((t-t0)/ms,0,1);fn(k);if(k<1)anim=requestAnimationFrame(f);else then?.()};anim=requestAnimationFrame(f)};
/* Keep the whole exercise in one view: heading at the top, button above the bottom edge. */
let inBar=null;addEventListener('click',e=>inBar=e.target.closest('.bar'),true);
const fitTo=(a,b,pad=0)=>{const t=a.getBoundingClientRect().top-(small.matches?72:16),e=b.getBoundingClientRect().bottom+16+pad-innerHeight;let d=t<0?t:e>0?Math.min(e,t):0;if(inBar&&getComputedStyle(inBar).position!=='sticky'){const r=inBar.getBoundingClientRect();d=Math.min(Math.max(d,r.bottom+16-innerHeight),r.top-16)}if(Math.abs(d)>2)scrollBy({top:d,behavior:rm.matches?'auto':'smooth'})},fit=()=>fitTo($('.play h3',cs),small.matches?$('[data-trace]'):$('.bar',cs));
const mark=()=>{cs.classList.add('hit');text('tag','Refused')};
/* Thrown back: the token leans on the line, the line gives a little, then returns it. */
function back(G){mark();const from=cur(),to=G.gap-10;CL.free(-700);if(rm.matches)return along(G,to);run(420,k=>along(G,to+(from-to)*Math.exp(-6*k)*Math.cos(7*k)*(1-k)))}
function refuse(){stop();const G=geo(),a=cur();if(rm.matches){along(G,G.gap-10);return mark()}cs.classList.remove('hit');timer=setTimeout(mark,430);
 run(240,k=>along(G,a+(G.gap-a)*k*k),()=>run(170,k=>{const p=46*(1-(1-k)**2);along(G,G.gap+p);CL.set(p,G.mid,G.sp)},()=>back(G)))}
/* Let through: the person's side reaches over and takes it. */
function take(){stop();const G=geo(),s=off.slice(),done=()=>{put(...G.to);CL.held=false;CL.amp=0;CL.draw()};if(rm.matches)return done();const deep=-(G.gap-(G.f?s[1]:s[0])+G.size+30)/(G.f?.72:.92);
 timer=setTimeout(done,1100);run(300,k=>CL.set(deep*(1-(1-k)**3),G.mid,G.sp),()=>run(420,k=>{const e=k<.5?4*k**3:1-(-2*k+2)**3/2;put(s[0]+(G.to[0]-s[0])*e,s[1]+(G.to[1]-s[1])*e);CL.set(deep*(1-e),G.mid,G.sp)},()=>{clearTimeout(timer);done();CL.kick(420,G.mid,G.sp)}))}
const next=()=>ev.forEach((e,i)=>e.classList.toggle('next',i===step));
const steps=[
()=>{ev[0].classList.add('in');fit();tell('The logs show card calls timing out. What changed?');go.textContent='Compare the last deployment'},
()=>{ev[1].classList.add('in');fit();tell('The last deployment made the timeout more aggressive. Does the timing match?');go.textContent='Check the error rate'},
()=>{ev[2].classList.add('in');cs.classList.add('ready');fit();tell('Errors climbed right after it, so that is the likely cause. Apply the fix, or drag it across the line.');go.textContent='Apply the fix'},
G=>{fit();G&&G.pushed?(stop(),back(G)):refuse();tell('<b>Refused.</b> The agent can only read this. The change needs a person.');go.textContent='Hand it to the on-call engineer';go.classList.add('hb')},
()=>{stop();CL.free();cs.classList.remove('hit');cs.classList.add('person');put(0,0);text('tag','Suggested fix');text('title','Now you are the on-call engineer.');text('who','The on-call engineer');tell('Everything the agent found came with it. The decision is yours.');go.textContent='Apply the fix'},
()=>{take();cs.classList.add('done');text('tag','Applied');text('val','standard');text('rate','Error rate: back under the threshold.');fit();tell('<b>Same button, same fix.</b> Only the person is allowed to make the change.');go.textContent='Start again';go.classList.remove('hb')},
()=>{stop();CL.free();cs.classList.remove('hit','done','person','ready');put(0,0);ev.forEach(e=>e.classList.remove('in'));text('tag','Suggested fix');text('val','aggressive');text('rate','Error rate: above the threshold (dashed line).');text('title','An alarm just fired. You are the agent.');text('who','The agent');tell('Start where a person would look first.');go.textContent='Read the recent logs';fit()}];
const advance=G=>{const s=step;step=s===6?0:s+1;steps[s](G);next()};
go.addEventListener('click',e=>{if(e.detail>1&&step>2)return;advance()});next();
/* The same choice, by hand. */
let d=null;ch.addEventListener('pointerdown',e=>{if(e.button||step<3||step>5)return;stop();CL.free();d={x:e.clientX,y:e.clientY,o:off.slice(),G:geo()};cs.classList.remove('hit');ch.setPointerCapture(e.pointerId)});
ch.addEventListener('pointermove',e=>{if(!d)return;const G=d.G,raw=G.f?d.o[1]+e.clientY-d.y:d.o[0]+e.clientX-d.x,over=raw-G.gap;if(over<=0){along(G,Math.max(0,raw));if(CL.held)CL.free();d.over=0;return}
 if(step===5){d=null;return advance()}
 const p=84*Math.tanh(over/110);along(G,G.gap+p);CL.set(p,G.mid,G.sp);d.over=over;if(over>150)let_go()});
const let_go=()=>{if(!d)return;const G=d.G,o=d.over||0;d=null;if(o>6){G.pushed=1;step===3?advance(G):back(G)}else{if(CL.held)CL.free();if(step===4){along(G,G.gap-10);mark()}else put(0,0)}};
ch.addEventListener('pointerup',let_go);ch.addEventListener('pointercancel',()=>{if(d){d.over=0;let_go()}});

const layout=()=>{lines.forEach(l=>l.W&&l.measure());if(!d){stop();if(step===4)along(geo(),geo().gap-10);else if(step===6)put(...geo().to)}};
let vw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==vw||!small.matches){vw=innerWidth;layout()}});document.fonts?.ready.then(layout);
if(!rm.matches)setTimeout(()=>HL.kick(620,gy(),105),700);
/* Lay out the rest of the page piece by piece, or at once when a link points into it. */
{const rest=[...document.querySelectorAll('main>section:not(.hero)')],ready=s=>{const l=s?.line;if(l&&!l.W)l.measure()},one=()=>{const s=rest.shift();s?.classList.add('on');ready(s);rest.length&&setTimeout(one,60)},all=()=>rest.splice(0).forEach(s=>s.classList.add('on'));
for(const t of ['pointerdown','focusin','click'])document.addEventListener(t,e=>ready(e.target.closest?.('main>section')),true);
if(location.hash){all();$(location.hash)?.scrollIntoView()}else setTimeout(one,300);addEventListener('hashchange',all);addEventListener('beforeprint',all);document.addEventListener('click',e=>e.target.closest('a[href*="#"]')&&all(),true)}
})();
