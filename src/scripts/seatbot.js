/* Seat bot demo. The visitor joins the queue; the clock ends a turn; the next in line gets the seat. Only the clock decides. */
import {W,still,put,own,back,over} from './demo.js';
const R=document.querySelector('[data-sb]'),$=s=>R.querySelector(s),$$=s=>[...R.querySelectorAll(s)],app=$('[data-sb-app]'),tag=k=>$(`[data-tag="${k}"]`),row=k=>$(`[data-row="${k}"]`),hole=k=>$(`[data-hole="${k}"]`),me=tag('me');
const say=$('[data-sb-say]'),tell=$('[data-sb-tell]'),now=$('[data-sb-now]'),turn=$('[data-sb-turn]'),qt=$('[data-sb-qt]'),dial=$('[data-dial]'),open=$('[data-sb-open]'),ask=$('[data-sb-ask]'),wait=$('[data-sb-wait]');
let at='start',mins=40,run=0;const START='Both seats are taken right now. Join the queue, and then turn the clock to 12:00.',speak=t=>{say.textContent=t;$('[data-sb-msg]').classList.toggle('off',!t)};
const later=(ms,f)=>{const r=run;setTimeout(()=>r===run&&f(),still.matches?Math.min(ms,60):ms)};
const bar=e=>{for(const x of [open,ask,wait])x.hidden=x!==e};
const len=()=>+$('[name=sbl]:checked').value,end=()=>len()===30?'12:30':'13:00';
const state=s=>{R.dataset.at=at=s;turn.setAttribute('aria-disabled',s!=='queue'&&s!=='mine')};
/* The hands. Between 11:40 and 12:00 only: nothing else happens that day. */
const hands=()=>{$('[data-mn]').style.transform=`rotate(${mins*6-360}deg)`;$('[data-hr]').style.transform=`rotate(${330+mins/2-360}deg)`;now.textContent=mins>=60?'12:00':`11:${String(Math.floor(mins)).padStart(2,'0')}`};
const kick=(v,w)=>W()?.kick(app,v,w);
function choose(){state('ask');bar(ask);tell.textContent='How long do you need the seat?';$('[data-sb-join]').focus({preventScroll:true})}
function join(){state('queue');bar(wait);put(me,hole('q'));qt.textContent=`${len()}m Standard, next available`;$('[data-sb-cancel]').textContent=`Cancel queue (${len()}m Standard)`;$('[data-sb-time]').textContent=`12:00 to ${end()}`;later(260,()=>kick(60,.003));
 speak(`You’re in the queue for a Claude Standard seat. You’ll be assigned automatically when a seat becomes free. Session will last ${len()}m once assigned.`);tell.textContent='Bilal’s turn ends at 12:00.';turn.focus({preventScroll:true})}
function leave(){run++;dial.classList.remove('turning');state('start');bar(open);put(me,null);qt.textContent='Nobody is waiting';mins=40;hands();speak(`Your queue request for a Claude Standard seat (${len()}m) has been cancelled.`);tell.textContent=START;$('[data-sb-queue]').focus({preventScroll:true})}
/* Twelve o'clock: one tag drops out of its seat, the next one takes the seat. */
function noon(){if(at!=='queue')return;state('noon');mins=60;hands();const a=tag('a');row('a').classList.add('over');row('me').classList.remove('off');bar(null);kick(110,.006);
 if(W()){W().free(a,150,-260,{w:2.5});back(a)}
 later(420,()=>{put(me,hole('me'));qt.textContent='Nobody is waiting';later(300,()=>{state('mine');row('me').classList.add('in');kick(130,-.006);const r=hole('me').getBoundingClientRect();W()?.splashAt(r.right+60,r.top,520);speak(`Claude Standard seat has been assigned to you for 22 October, 12:00 to ${end()}.`);tell.textContent='Bilal’s turn ended, so the seat came to you.';turn.textContent='Start again'})})}
function again(){run++;state('start');mins=40;hands();row('a').classList.remove('over');row('me').classList.remove('in');row('me').classList.add('off');put(tag('a'),null);put(me,null);bar(open);qt.textContent='Nobody is waiting';speak('');tell.textContent=START;turn.textContent='Turn to 12:00';$('[data-sb-queue]').focus({preventScroll:true})}
$('[data-sb-queue]').onclick=choose;$('[data-sb-join]').onclick=join;$('[data-sb-cancel]').onclick=leave;
turn.onclick=()=>{if(at==='mine')return again();if(at==='queue'){dial.classList.add('turning');mins=60;hands();later(720,()=>{dial.classList.remove('turning');noon()})}else if(at==='start'||at==='ask')tell.textContent='You need to join the queue first.'};
/* The minute hand can be turned by hand. */
let grip=false;const ang=e=>{const r=dial.getBoundingClientRect();return Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2))*180/Math.PI};
dial.onpointerdown=e=>{if(at!=='queue'){if(at==='start'||at==='ask')tell.textContent='You need to join the queue first.';return}grip=true;dial.setPointerCapture(e.pointerId);dial.classList.add('held');e.preventDefault()};
dial.onpointermove=e=>{if(!grip)return;const a=ang(e);if(a>100)return;mins=Math.max(40,Math.min(60,60+a/6));hands();if(mins>=59.6){grip=false;dial.classList.remove('held');noon()}};
dial.onpointerup=dial.onpointercancel=()=>{grip=false;dial.classList.remove('held')};
/* Tags can be thrown. Yours can also be dropped on the queue; a taken seat stays taken. */
me.addEventListener('drop',e=>{const d=e.detail;if((at==='start'||at==='ask')&&over(d,$('[data-sb-q]')))return join();if(at!=='mine'&&at!=='noon'&&(over(d,row('a'),4)||over(d,row('b'),4)))tell.textContent='That seat is taken, and the queue decides who gets it next.';back(me)});
for(const k of ['a','b'])tag(k).addEventListener('drop',()=>back(tag(k)));
own([me,tag('a'),tag('b')]);hands();
