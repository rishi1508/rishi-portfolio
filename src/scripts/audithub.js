/* AuditHub demo. Sure answers go straight in; the visitor decides the other two; only then can the sheet be approved. */
import {W,still,put,own,back} from './demo.js';
const R=document.querySelector('[data-ah]'),$=s=>R.querySelector(s),$$=s=>[...R.querySelectorAll(s)],pc=$$('[data-pc]'),row=$$('[data-r]'),stk=$$('[data-stk]'),go=$('[data-ah-go]'),no=$('[data-ah-no]'),fill=$('[data-ah-fill]'),inp=$('[data-ah-a]'),say=$('[data-ah-say]'),pill=$('[data-ah-state]');
const FIRST=pc.map(e=>e.textContent),TAG=row.map(l=>[l.className,l.querySelector('[data-pill]').textContent]),show=s=>{for(const k of ['pile','panel','end'])$(`[data-ah-${k}]`).hidden=k!==s};
const ASK={2:{conf:'Medium confidence',c:'chk',src:'Source: Logs (knowledge base)',why:'It found two past answers, and the newer one says 90 days.'},3:{conf:'Low confidence',c:'you',src:'Little or nothing to go on',why:'Nothing in the past answers covers this, so it was left blank. Write the answer, or reject it.'}};
let at='start',q=0,run=0,left=0;
const later=(ms,f)=>{const r=run;setTimeout(()=>r===run&&f(),still.matches?0:ms)},kick=(v,w)=>W()?.kick(R,v,w);
const state=s=>R.dataset.at=at=s,busy=b=>go.setAttribute('aria-disabled',b),count=n=>$('[data-ah-n]').textContent=`${n} of 4 decided`;
const mark=(i,c,t)=>{row[i].className=c+' in';row[i].querySelector('[data-pill]').textContent=t;pc[i].className=`pc ${c}`};
function draft(){state('draft');busy(true);pill.textContent='Drafting';say.textContent='';R.classList.add('go');
 pc.forEach((e,i)=>later(120+i*300,()=>{if(i===3){row[i].classList.add('in');return}if(W())W().set(e,{vy:-420});put(e,null);later(300,()=>{row[i].classList.add('in');kick(i<2?70:35,i<2?.004:.001)})}));
 later(1750,()=>{pill.textContent='In review';count(2);busy(false);ask(2)})}
function ask(i){q=i;state('ask');const a=ASK[i];show('panel');row.forEach((l,k)=>l.classList.toggle('now',k===i));$('[data-ah-q]').textContent=row[i].querySelector('p').textContent;inp.value=pc[i].textContent;fill.hidden=i!==3;$('.ah-why b').hidden=i===3;busy(!inp.value);const c=$('[data-ah-conf]');c.textContent=a.conf;c.className='pill '+a.c;$('[data-ah-src]').textContent=a.src;$('[data-ah-why]').textContent=a.why;go.textContent='Accept';no.hidden=false;say.textContent=i===2?'Two answers are already filled in. You have to look at the other two.':say.textContent}
function decide(yes){if(at!=='ask')return;const i=q,t=inp.value.trim();if(yes&&!t){inp.focus();say.textContent='Write an answer, or reject it.';return}
 row[i].classList.remove('now');if(yes){pc[i].textContent=t;mark(i,'ok','Accepted');if(W())W().set(pc[i],{vy:-260});kick(90,.005);say.textContent='Once the sheet is approved, it goes into the client’s file and the knowledge base.'}
 else{mark(i,'nil','Rejected');say.textContent='The cell stays blank, and nothing is saved from it.';if(W()&&pc[i].textContent){W().free(pc[i],90,-300,{w:3});later(520,()=>pc[i].classList.add('gone'))}else pc[i].classList.add('gone')}
 count(i+1);if(i===2)return ask(3);busy(false);state('ready');show('end');$('[data-ah-h]').textContent='All 4 are decided.';$('[data-ah-t]').textContent='The sheet waits for a person’s approval before it can be downloaded.';go.textContent='Approve and export';no.hidden=true;go.focus({preventScroll:true})}
function approve(){state('done');pill.textContent='Approved';pill.className='pill ok';$('[data-ah-h]').textContent='Approved by you.';$('[data-ah-t]').textContent='The sheet is ready to download and send to the client.';say.textContent='';go.textContent='Start again';kick(170,-.008);const r=R.getBoundingClientRect();W()?.splashAt(r.right,r.top+r.height/2,700)}
function again(){run++;state('start');R.classList.remove('go');pill.textContent='New audit';pill.className='pill';$('[data-ah-n]').textContent='4 questions';pc.forEach((e,i)=>{e.textContent=FIRST[i];mark(i,...TAG[i]);row[i].classList.remove('in')});pc[3].classList.add('gone');show('pile');pile();go.textContent='Draft the answers';say.textContent=''}
go.onclick=()=>{if(go.getAttribute('aria-disabled')==='true')return;({start:draft,ask:()=>decide(true),ready:approve,done:again})[at]?.()};no.onclick=()=>decide(false);
$('[data-ah-panel]').onsubmit=e=>{e.preventDefault();decide(true)};/* The blank row gets its slip once somebody has written on it. */
inp.oninput=()=>{const t=inp.value.trim(),e=pc[q],new1=q===3&&t&&e.classList.contains('gone');e.textContent=inp.value;e.classList.toggle('gone',!t);busy(!t);if(new1&&W())W().set(e,{vy:-300})};
fill.onclick=()=>{inp.value='Only the project team';inp.oninput();go.focus({preventScroll:true})};
for(const e of pc)e.addEventListener('drop',()=>back(e));
const pile=()=>pc.forEach((e,i)=>put(e,i===3?null:stk[i],true));own(pc);pile();pill.textContent='New audit';$('[data-ah-n]').textContent='4 questions';R.classList.add('live');
