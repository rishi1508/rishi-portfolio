/* AgentryKit demo. Three tasks work side by side. One asks, one fails its checks and its own worker fixes it. A person decides what goes out. */
import {W,put,own,back,over} from './demo.js';
const R=document.querySelector('[data-kt]'),$=s=>R.querySelector(s),K=['print','search','dark'],tk=k=>$(`[data-tk="${k}"]`),from=k=>$(`[data-from="${k}"]`),atg=k=>$(`[data-atgate="${k}"]`),gate=k=>$(`[data-gate="${k}"]`),sp=k=>$(`[data-sp="${K.indexOf(k)}"]`);
const main=$('[data-kt-main]'),term=$('[data-kt-term]'),head=$('[data-kt-head]'),ask=$('[data-kt-ask]'),A=$('[data-kt-a]'),B=$('[data-kt-b]'),SIGN={q:'○',on:'●',you:'▲',ok:'✓'};
let run=0,joined=new Set,does=null,no=null;
const later=(ms,f)=>{const r=run;setTimeout(()=>r===run&&f(),ms)};
const row=(k,s,t)=>{const l=$(`[data-li="${k}"]`);l.className=s;l.querySelector('[data-sg]').textContent=SIGN[s];l.querySelector('[data-ms]').textContent=t};
/* What the person sees and may press. Without a button it only tells. */
const you=(t,a,fa,b,fb)=>{ask.textContent=t;head.textContent=b?'NEEDS YOU':a?'NOTHING NEEDS YOU':'WORKING NOW';R.classList.toggle('calls',!!b);const had=document.activeElement===A||document.activeElement===B;A.hidden=!a;B.hidden=!b;if(a)A.textContent=a;if(b)B.textContent=b;does=fa;no=fb;if(had&&!a)ask.focus({preventScroll:true})};
/* The strand is spun while the task is worked on. */
const spin=(k,ms,to=52)=>{const p=sp(k);p.style.transitionDuration=ms+'ms';p.style.clipPath=`inset(-20px ${100-to}% -20px -20px)`};
/* To the checks. Pass: the gate opens and the task joins the main code. Fail: it bounces back to its worker. */
function check(k,pass,then){const g=gate(k),e=tk(k);row(k,'on','checks are running');put(e,atg(k));
 later(420,()=>{if(pass){g.className='gate open';put(e,null);spin(k,300,100);later(330,()=>{joined.add(k);row(k,'ok','done, in the main code');W()?.kick(main,70,.006);const r=main.getBoundingClientRect();W()?.splashAt(r.right,r.top+r.height/2,360);then()})}
  else{g.className='gate bad';put(e,from(k));if(W())W().set(e,{vx:-900,vy:-260,w:-5});spin(k,200,34);W()?.kick(term,60,.002);then();later(900,()=>g.className='gate')}})}
const done=()=>{if(joined.size<3)return;you('All three passed the checks. Publish the site?','Yes, publish',publish,'Not yet',hold)};
function go(){you('Three agents are working, each on its own copy of the code.');for(const k of K)row(k,'on','in progress');spin('search',2300);spin('dark',1300);spin('print',800,30);
 later(1000,()=>{row('print','you','blocked: needs an answer');you('Print photos too, or text only?','With photos',()=>answer('with photos'),'Text only',()=>answer('text only'))});
 later(1400,()=>check('dark',false,()=>{row('dark','on','checks failed, fixing it');later(700,()=>spin('dark',1300));later(2300,()=>check('dark',true,done))}));
 later(2500,()=>check('search',true,done))}
function answer(t){row('print','on',`in progress, ${t}`);you(`It will print ${t}. Nothing needs you now.`);spin('print',1200);later(1300,()=>check('print',true,done))}
function publish(){you('It is published now, because you said yes.','Start again',again);const r=main.getBoundingClientRect();W()?.kick(main,150,-.01);W()?.splashAt(r.right,r.top+r.height/2,760);main.classList.add('out')}
function hold(){you('Then it stays here, because by default nothing gets published until you say yes.','Publish now',publish)}
function reset(){joined=new Set;main.classList.remove('out');for(const k of K){row(k,'q','queued');gate(k).className='gate';spin(k,0,0);put(tk(k),from(k),true)}you('These are three tasks for a recipe site, and each one gets its own copy of the code.','Start the three tasks',go)}
function again(){run++;reset()}
A.onclick=()=>does?.();B.onclick=()=>{const f=no;f?.();A.focus({preventScroll:true})};
/* Thrown at the main code before its checks? It comes back. */
for(const k of K){const e=tk(k);e.addEventListener('drop',v=>{if(!joined.has(k)&&over(v.detail,main))row(k,$(`[data-li="${k}"]`).className,'not yet: the checks decide');back(e)})}
own(K.map(tk));reset();R.classList.add('live');
