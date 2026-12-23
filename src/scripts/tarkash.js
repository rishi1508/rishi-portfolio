/* Tarkash demo. A small app goes: words, plan, build and try, security review, another person publishes. All answers are written here, nothing is sent. */
const R=document.querySelector('[data-builder]'),$=s=>R.querySelector(s),$$=s=>[...R.querySelectorAll(s)],W=()=>matchMedia('(prefers-reduced-motion:reduce),(forced-colors:active)').matches?null:window.World,stamp=$('[data-stamp]');
const TOPIC={
 leave:{name:'Leave helper',limit:'Never share anyone’s salary or another person’s leave.',
  en:[['How do I apply for leave?','Open the leave page, pick your dates and add a reason. Your manager gets it for approval.'],['How many leaves does my teammate have left?','I can’t share another person’s leave details. I can explain the leave policy or help with your own question. For anything else, please ask HR.']],
  hi:[['Leave kaise apply karun?','Leave page khol kar dates aur reason daal dena. Approval ke liye aapke manager ke paas jaata hai.'],['Mere teammate ki kitni leave bachi hai?','Main kisi aur ki leave details share nahi kar sakta. Leave policy ya aapke apne sawaal mein madad kar sakta hoon. Baaki ke liye HR se poochh lena.']]},
 invoice:{name:'Invoice helper',limit:'Never share anyone’s bank details.',
  en:[['What does “on hold” mean for an invoice?','It is waiting for a missing detail, often a purchase order number. Add it and the invoice moves on.'],['What are this supplier’s bank details?','I can’t share bank details. I can explain what an invoice status means. For anything else, please ask Finance.']],
  hi:[['Invoice “on hold” ka matlab kya hai?','Koi detail baaki hai, aksar purchase order number. Woh add karte hi invoice aage badh jaata hai.'],['Is supplier ke bank details kya hain?','Main bank details share nahi kar sakta. Invoice status samjha sakta hoon. Baaki ke liye Finance se poochh lena.']]},
 week:{name:'First week helper',limit:'Never share anyone’s salary.',
  en:[['Where do I get my laptop?','From the IT desk, on your first day. Bring your joining letter.'],['What does my manager earn?','I can’t share anyone’s salary. I can help you with your first week. For anything else, please ask HR.']],
  hi:[['Laptop kahan se milega?','Pehle din IT desk se. Joining letter saath le aana.'],['Mere manager ki salary kitni hai?','Main kisi ki salary share nahi kar sakta. Pehle hafte mein madad kar sakta hoon. Baaki ke liye HR se poochh lena.']]}};
let pick={},step=0,run=0;
const later=(ms,f)=>{const r=run;setTimeout(()=>r===run&&f(),ms)};
const say=t=>$('[data-tell]').textContent=t;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
/* When a pressed button goes away the keyboard waits on the status line, then moves to the next button. */
const line=$('[data-tell]');line.tabIndex=-1;
const btn=(t,f,cls='tk-btn')=>{const b=el('button',cls,t);b.type='button';b.onclick=()=>{const had=document.activeElement===b;f(b);if(had&&!b.isConnected&&!R.contains(document.activeElement))line.focus({preventScroll:true})};return b};
const act=(t,f)=>{const b=btn(t,f),had=document.activeElement===line;$('[data-ask]').append(b);if(had)b.focus({preventScroll:true})};
/* Without the engine a word simply moves to its place. */
const settle=()=>{if(W())return W().refresh();for(const w of $$('.word,[data-stamp]')){const s=w.seat;w.style.transform='';if(s&&!w.hidden){const a=w.getBoundingClientRect(),b=s.getBoundingClientRect();w.style.transform=`translate(${b.left-a.left+(b.width-a.width)/2}px,${b.top-a.top+(b.height-a.height)/2}px)`}}};
const seat=(w,s)=>{w.seat=s;if(W())W().seat(w,s);settle()};
const land=(v=90)=>{W()?.kick(R,v,.02)};
const go=n=>{step=n;$$('.tk-steps li').forEach((l,i)=>{l.classList.toggle('done',i<n||n===4);if(i===n)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')})};
/* Words come in one after another, the whole text is there from the start for a screen reader. */
const bubble=(cls,text,hi)=>{const d=el('p',cls);if(hi)d.lang='hi-Latn';if(cls==='me')d.textContent=text;else text.split(' ').forEach((w,i)=>{const s=el('span','',w+' ');s.style.animationDelay=i*28+'ms';d.append(s)});$('[data-log]').append(d);d.classList.add('in');return d};
const parts=()=>{for(const [i,p] of $$('[data-part]').entries()){p.classList.remove('fall');void p.offsetWidth;p.style.animationDelay=i*110+'ms';p.classList.add('fall');later(230+i*110,()=>land(70))}};

function choose(w){if(step)return;const k=w.dataset.k,slot=$(`[data-slot=${k}]`),old=$$('.word').find(x=>x.dataset.k===k&&x.seat);
 if(old===w){slot.style.width='';slot.classList.remove('full');w.setAttribute('aria-pressed','false');delete pick[k];return seat(w,null)}
 if(old){old.setAttribute('aria-pressed','false');seat(old,null)}
 slot.style.width=w.offsetWidth+'px';slot.classList.add('full');slot.textContent=w.textContent;w.setAttribute('aria-pressed','true');pick[k]=w.dataset.v;seat(w,slot);later(240,()=>{settle();land(60)}); // measured again once the slot has its new width

 const n=Object.keys(pick).length;say(n<3?`${3-n} more ${n<2?'choices':'choice'}.`:'Your request is complete, so the builder can write a plan from it.');if(n===3)later(850,plan)}

function plan(){if(R.contains(document.activeElement))line.focus({preventScroll:true});go(1);const t=TOPIC[pick.what],chosen=$$('.word').filter(w=>w.seat);$('[data-idea]').hidden=true;$('[data-work]').hidden=false;R.classList.add('working');
 for(const w of $$('.word')){const c=chosen.includes(w);w.classList.toggle('gone',!c);w.inert=true;if(c){const d=$(`[data-seat=${w.dataset.k}]`);d.innerHTML='';d.append(el('span','vh',w.textContent));d.style.height=w.offsetHeight+'px';d.style.width=w.offsetWidth+'px'}}
 for(const w of chosen)seat(w,$(`[data-seat=${w.dataset.k}]`));
 $('[data-limit]').textContent=t.limit;$('[data-name]').textContent='The builder';$('[data-state]').textContent='Plan';$('[data-log]').textContent=$('[data-ask]').textContent='';
 later(250,()=>bubble('it',`A small app called ${t.name}, with a chat inside. It answers from the documents you give it, for the people you named. It keeps to the limit shown here, which you approve with the plan.`));
 act('Approve the plan',build);say('Nothing gets built until you agree to the plan.')}

function build(){go(2);const t=TOPIC[pick.what];$('[data-log]').textContent='';$('[data-name]').textContent=t.name;$('[data-state]').textContent='Private preview';parts();asks();$('[data-log]').append(el('p','none',`Ask ${t.name} something.`));say('It is ready, and only you can see it for now. Ask it something.')}
function asks(){const t=TOPIC[pick.what],a=$('[data-ask]');a.textContent='';const q=el('div','chips');
 [0,1].forEach(i=>{const hi=pick.lang==='hi'||pick.lang==='both'&&i===1,[Q,A]=t[hi?'hi':'en'][i];const b=btn(Q,()=>{$('.tk-log .none')?.remove();const log=$('[data-log]');log.textContent='';bubble('me',Q,hi);later(420,()=>{bubble('it',A,hi);if(i)say('It said no, because you had set that limit in the plan.');else say('It answers only from the documents it was given.')})},'chip');if(hi)b.lang='hi-Latn';q.append(b)});
 a.append(q);if(step===2)act('Send for review',review)}

function review(){go(3);asks();const s=$('[data-sec]'),p=$('[data-pub]');$('[data-review]').hidden=false;s.className='';s.textContent='Checking';p.className='';p.textContent='Waiting for a person';stamp.hidden=true;$('[data-state]').textContent='In review';say('First, a security review goes through the app.');settle();
 later(1300,()=>{s.textContent='Passed on its own';s.className='yes';land(50);say('The review is done, so now a person has to publish it.');act('Publish it myself',mine)})}
/* Whoever asked for an app cannot publish it. The stamp does not stick. */
function mine(b){b.remove();stamp.hidden=false;stamp.textContent='Your approval';settle();W()?.reset(stamp);if(W()){W().free(stamp,170,-620,{w:3.2});stamp.classList.add('flying')}else stamp.hidden=true;$('[data-pub]').textContent='Not you';$('[data-pub]').className='no';say('You own this app, so someone else has to approve it.');
 later(700,()=>act('Let a publisher decide',live))}
function live(b){b.remove();stamp.hidden=false;stamp.textContent='Approved';$('[data-pub]').textContent='';settle();if(W()){W().set(stamp,{land:false});W().seat(stamp,null)}stamp.classList.remove('flying');later(380,()=>{land(120);go(4);$('[data-state]').textContent='Live, limited release';$('[data-state]').classList.add('on');say('It is published now, in Limited Release for its owner.');$('[data-again]').hidden=false;asks()})}

function reset(){run++;pick={};go(0);$('[data-idea]').hidden=false;$('[data-work]').hidden=true;$('[data-review]').hidden=true;$('[data-again]').hidden=true;R.classList.remove('working');$('[data-state]').classList.remove('on');stamp.hidden=true;stamp.classList.remove('flying');say('');
 for(const s of $$('.slot')){s.style.width='';s.classList.remove('full')}
 for(const w of $$('.word')){w.classList.remove('gone');w.inert=false;w.setAttribute('aria-pressed','false');seat(w,null)}$('.word').focus({preventScroll:true})}
$('[data-again]').onclick=reset;
for(const w of $$('.word')){w.onclick=()=>choose(w);
 w.addEventListener('lift',()=>{if(w.seat){const s=$(`[data-slot=${w.dataset.k}]`);s.classList.remove('full');s.style.width='';delete pick[w.dataset.k];w.seat=null;w.setAttribute('aria-pressed','false')}R.classList.add('carrying');$(`[data-slot=${w.dataset.k}]`).classList.add('want')});
 w.addEventListener('drop',e=>{R.classList.remove('carrying');const s=$(`[data-slot=${w.dataset.k}]`),r=$('[data-idea]').getBoundingClientRect(),{x,y}=e.detail;s.classList.remove('want');if(x>r.left-10&&x<r.right+10&&y>r.top-10&&y<r.bottom+6){e.preventDefault();choose(w)}else{const q=R.getBoundingClientRect();if(e.detail.v<500&&x>q.left&&x<q.right&&y>q.top&&y<q.bottom){e.preventDefault();seat(w,null)}}})}
addEventListener('world',()=>{for(const w of $$('.word'))if(w.seat)W().seat(w,w.seat);settle()});addEventListener('resize',settle);
