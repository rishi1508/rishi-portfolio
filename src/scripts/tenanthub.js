/* TenantHub demo. Two groups of parts drop into the holes, one check at the end finds the empty one, and the repair brings the missing piece. */
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce),(forced-colors:active)'),W=()=>still.matches?null:window.World;
const box=$('[data-th]'),side=$('[data-th-side]'),go=$('[data-th-go]'),name=$('[data-th-name]'),big=$('[data-th-big]'),say=$('[data-th-say]'),cmp=$('[data-th-cmp]'),rows=$('[data-th-rows]'),count=$('[data-th-count]'),title=$('[data-th-title]');
const li=k=>box.querySelector(`[data-p=${k}]`),part=k=>li(k).querySelector('.th-part'),bit=k=>li(k).querySelector('.th-bit');
const FIRST=['key','file','mail'],THEN=['db','msg','time','pin','lock','log'],ALL=['key','db','file','mail','msg','time','pin','lock','log'];
/* Only what the real check reports and the real repair fixes. */
const MISS=[{k:'mail',part:'Emails',it:'welcome email',what:'Welcome email',piece:'letter',ok:['Receipt','Reminder']},{k:'file',part:'Files',it:'folder of starter files',what:'Starter files',piece:'folder',ok:['Logos','Forms']},{k:'lock',part:'Access',it:'role for sending emails',what:'Send emails',piece:'top of the lock',ok:['Read files','Run jobs']},{k:'pin',part:'Web address',it:'address for the main site',what:'Main site',piece:'address',ok:['Staff site','Help site']}];
let hand=false,round=0,M=MISS[0],run=0,at='start',who='Acme';
const later=(ms,f)=>{const r=run;setTimeout(()=>r===run&&f(),still.matches?Math.min(ms,60):ms)};
const tell=(b,s)=>{big.textContent=b;say.textContent=s};
const state=s=>{at=side.dataset.at=s};
const busy=on=>go.setAttribute('aria-disabled',on);
const thud=(v,w)=>W()?.kick(box,v,w);
/* The card in view, so that a press and what it does are on one screen. */
const show=()=>{const r=box.getBoundingClientRect(),y=r.height>innerHeight?r.bottom-innerHeight+8:r.top<8?r.top-8:r.bottom>innerHeight-8?r.bottom-innerHeight+8:0;if(y)scrollBy({top:y,behavior:still.matches?'auto':'smooth'})};
const top=()=>document.querySelector('main').getBoundingClientRect().top,left=()=>document.querySelector('main').getBoundingClientRect().left;
/* One part falls from above and settles in its hole. */
function fall(k,i){const w=W();for(const e of [part(k),k!==M.k&&bit(k)])if(e){e.classList.add('on');if(w){w.reset(e);const p=w.where(e);w.set(e,{y:p.y-top()-230,a:i%2?.32:-.32,vy:0,land:true})}}
 if(w)later(440,()=>thud(70,i%2?.012:-.012))}
function build(){who=name.value.trim()||'Acme';name.value=who;title.textContent=`${who}’s setup`;run++;state('build');busy(true);go.textContent='Building';show();tell('',`It is building ${who}’s parts now, several of them at a time.`);W()?.refresh();let n=0;const tick=()=>count.textContent=`${++n} of 9 in place`;
 FIRST.forEach((k,i)=>{later(150+i*130,()=>fall(k,i));later(610+i*130,tick)});THEN.forEach((k,i)=>{later(1000+i*130,()=>fall(k,i));later(1460+i*130,tick)});later(2500,check)}
function check(){state('check');go.textContent='Checking';tell('','Now it is comparing them with the setup that works.');let n=0;
 ALL.forEach((k,i)=>later(200+i*95,()=>{const ok=k!==M.k;li(k).classList.add(ok?'ok':'look');if(ok)n++;count.textContent=`${n} of 9 match`}));later(1250,found)}
function found(){state('miss');const l=li(M.k);l.classList.remove('look');l.classList.add('miss');count.textContent='8 of 9 match';count.className='no';tell('One part is missing something.',`The check compared ${who} with the setup that works. ${M.part}: no ${M.it}.`);
 rows.replaceChildren(...[...M.ok,M.what].map((t,i)=>{const e=document.createElement('li');e.className=i>1?'no':'';e.innerHTML=`<b>${t}</b><span>${i>1?'Missing':'There'}</span>`;return e}));
 for(const u of cmp.querySelectorAll('[data-th-f]'))u.setAttribute('href',`#th-${M.k}`);cmp.querySelector('[data-th-u="0"]').setAttribute('href',`#th-p-${M.k}`);cmp.querySelector('[data-th-gone="1"]').setAttribute('d',l.querySelector('.gone').getAttribute('d'));cmp.querySelectorAll('.th-pair span')[1].textContent=who;cmp.hidden=false;
 go.textContent='Repair';busy(false);const w=W();if(w){w.refresh();w.set(part(M.k),{vy:-330,a:.1,land:true})}}
/* The repair copies the piece from the setup that works. It hops out, lands on the button, and goes in by itself unless a hand takes it. */
function repair(){const e=bit(M.k),w=W();state('loose');show();if(!w)return done();
 const from=cmp.querySelector('.th-pair svg').getBoundingClientRect(),b=go.getBoundingClientRect(),flat=!from.width,G=2400;e.classList.add('on','free');w.reset(e);w.refresh();
 const h=e.offsetHeight,x0=flat?b.left+b.width/2:from.left+from.width/2,y0=flat?b.top-h/2-6:from.top+from.height*.3,x1=b.left+b.width*(flat?.5:.6),y1=b.top-h/2,v=flat?560:470,t=(v+Math.sqrt(v*v+2*G*Math.max(0,y1-y0)))/G;
 w.set(e,{own:true,x:x0-left(),y:y0-top(),vx:0,vy:0,a:0,w:0,land:false});w.free(e,(x1-x0)/t,-v,{w:flat?.4:.6});
 go.textContent='Put it in';tell('This is the missing piece.',`You can drop it into ${M.part}, or let the repair do it.`);later(2300,()=>at==='loose'&&!e.dataset.taken&&putIn())}
function putIn(){if(at!=='loose')return;state('in');const e=bit(M.k),w=W();busy(true);if(w){w.seat(e,null);w.set(e,{vy:-520})}later(620,done)}
function done(){const l=li(M.k),e=bit(M.k);state('again');e.classList.add('on');e.classList.remove('free');delete e.dataset.taken;l.classList.remove('miss');l.classList.add('look');busy(true);go.textContent='Checking';cmp.hidden=true;tell('',`Checking ${M.part} again.`);thud(110,.01);
 later(650,()=>{state('done');l.classList.remove('look');l.classList.add('ok');count.textContent='All 9 match';count.className='yes';tell('All 9 match.',hand?`You put the ${M.it} in, then that part was checked again.`:`The repair added the ${M.it}, then checked that part again.`);go.textContent='Start again';busy(false);box.classList.add('all')})}
function reset(){run++;hand=false;round++;M=MISS[round%MISS.length];state('start');box.classList.remove('all');for(const l of box.querySelectorAll('[data-p]'))l.className='';for(const e of box.querySelectorAll('.th-bit,.th-part')){e.classList.remove('on','free');W()?.reset(e)}count.textContent='9 empty places';count.className='';cmp.hidden=true;tell('','This is a new client, and something else will be missing this time.');go.textContent='Build';busy(false)}
go.onclick=()=>{if(go.getAttribute('aria-disabled')==='true')return;({start:build,miss:repair,loose:putIn,done:reset})[at]?.()};
name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&at==='start'){go.focus({preventScroll:true});build()}};
name.oninput=()=>title.textContent=`${name.value.trim()||'Acme'}’s setup`;
for(const {k} of MISS){const e=bit(k);e.addEventListener('lift',()=>{e.dataset.taken=1;li(k).classList.add('want');tell('This is the missing piece.',`Drop it into ${M.part}.`)});
 e.addEventListener('drop',ev=>{li(k).classList.remove('want');if(at!=='loose')return;const r=li(k).querySelector('.th-hole').getBoundingClientRect(),d=ev.detail,m=r.width*.35;
  if(d.x>r.left-m&&d.x<r.right+m&&d.y>r.top-m&&d.y<r.bottom+m){hand=true;state('in');setTimeout(()=>W()?.seat(e,null));later(330,done)}else tell('This is the missing piece.',`You can drop it into ${M.part}, or press Put it in.`)})}
/* The size of the letters changed, or motion was switched off mid-way: nothing is left hanging. */
still.addEventListener('change',()=>{if(at==='loose')done()});
box.classList.add('ready');
