/* DevOps Bot demo. The bot makes its own list of checks; the visitor only guesses. It can look through the line, not reach through it. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce),(forced-colors:active)'),W=()=>still.matches?null:window.World;
const log=$('[data-thread]'),fix=$('[data-fix]'),who=$('[data-who]'),tell=$('[data-tellsys]'),prompt=$('[data-prompt]'),choices=$('[data-choices]'),parts=$('[data-parts]'),now=$('[data-now]'),sys=$('[data-system]'),slack=$('[data-slack]'),bot=$('.sl-side img').src;
const CASE={
 pay:{q:'why are payments failing?',metric:'Failed payments a minute',bad:46,good:1,key:1,parts:[['Error logs','Timeouts since 10:58'],['Recent changes','One, at 10:58'],['Other services','All fine']],
  title:'Payments failing at checkout',line:'The 10:58 change makes payments give up too soon. Still happening.',details:[['What happened','Payments started timing out at 10:58.'],['Why','Looks like they now give up after 2 seconds. They usually need 3.'],['Suggested fix','Undo the 10:58 change.']],fix:'Undo the 10:58 change',done:'Payments are going through again.'},
 slow:{q:'why is the reports page so slow?',metric:'Reports page, seconds to open',bad:19,good:2,key:2,parts:[['Load time','Up since 09:15'],['Recent changes','None today'],['Database','One search holds up the rest']],
  title:'Reports page is slow for everyone',line:'One very large report is making everyone else wait. Still happening.',details:[['What happened','The page has been slow since 09:15.'],['Why','Looks like one search is holding up all the others.'],['Suggested fix','Stop that report and run it in the evening.']],fix:'Stop the large report',done:'The reports page opens quickly again.'},
 mail:{q:'why didn’t the morning emails go out?',metric:'Emails waiting to be sent',bad:840,good:0,key:2,parts:[['Email queue','Growing since 07:00'],['Error logs','Access refused'],['Recent changes','Password replaced last night']],
  title:'Morning emails are stuck',line:'The email service is being refused since last night’s password change.',details:[['What happened','Nothing has been sent since 07:00.'],['Why','Looks like the service still uses the old password.'],['Suggested fix','Give it the new one.']],fix:'Give it the new password',done:'The emails are going out.'}};
let C=CASE.pay,run=0,state='ask',hop=0;
const later=(ms,f)=>{const r=run;setTimeout(()=>r===run&&f(),ms)};
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const msg=(name,time,html,app)=>{const li=document.createElement('li');li.className='msg in';li.innerHTML=(app?`<img class="av" src="${bot}" alt="">`:`<i class="av a3" aria-hidden="true">Y</i>`)+`<div><p><b>${name}</b>${app?' <small>App</small>':''} ${time&&`<time>${time}</time>`}</p>${html}</div>`;log.append(li);W()?.kick(slack,40,.004);return li};
const first=[...log.children],asks=[...choices.children];

/* ---- the graph ---- */
const N=61;let data=[],phase=0,raf=0;const noise=i=>Math.sin(i*1.7+phase)*4+Math.sin(i*.61+phase*2)*3;
const seed=()=>{data=Array.from({length:N},(_,i)=>i<26?118+noise(i)*.5:Math.max(30,118-(i-25)*16)+noise(i))};
const plot=()=>{let d='';data.forEach((y,i)=>d+=(i?'L':'M')+(i*10)+' '+y.toFixed(1));$('[data-ln]').setAttribute('d',d);$('[data-area]').setAttribute('d',d+'L600 150L0 150Z')};
/* After the fix the line runs on and swings down to calm, like something let go. */
function calm(){sys.classList.add('calm');if(still.matches){data=data.map((_,i)=>118+noise(i)*.4);now.textContent=C.good;return plot()}
 let y=data.at(-1),v=0,t0=0,n=0,t=0;const go=ts=>{const dt=Math.min(.04,(ts-t0)/1000||.016);t0=ts;t+=dt;v+=(-90*(y-118)-7*v)*dt;y+=v*dt;n+=dt*26;while(n>=1){n--;data.shift();data.push(Math.min(141,y+Math.sin(t*9)*1.6))}plot();now.textContent=Math.round(C.good+(C.bad-C.good)*Math.max(0,(118-y)/88)*Math.exp(-t));if(t<3)raf=requestAnimationFrame(go);else now.textContent=C.good};cancelAnimationFrame(raf);raf=requestAnimationFrame(go)}

/* ---- the conversation ---- */
function system(){$('[data-metric]').textContent=C.metric;now.textContent=C.bad;sys.classList.remove('calm');cancelAnimationFrame(raf);phase=Object.values(CASE).indexOf(C)*2;seed();plot();[...parts.children].forEach((li,i)=>{li.className='';li.children[0].textContent=C.parts[i][0];li.children[1].textContent='Not looked at yet'})}
function ask(k){C=CASE[k];state='guess';system();msg('You','11:02',`<p><mark>@DevOps Bot</mark> ${esc(C.q)}</p>`);
 later(260,()=>{const m=msg('DevOps Bot','11:02','<p><svg class="eyes" viewBox="0 0 24 16" aria-hidden="true"><ellipse cx="6.500" cy="8" rx="5" ry="7"/><ellipse cx="17.500" cy="8" rx="5" ry="7"/><circle cx="8" cy="9.500" r="2.300"/><circle cx="19" cy="9.500" r="2.300"/></svg> <em>checking if this is already being looked at…</em></p>',true);m.dataset.live='';prompt.textContent='While it checks, where would you look first?';choices.replaceChildren(...C.parts.map((p,i)=>button(p[0],()=>look(i,m))));choices.firstChild.focus({preventScroll:true})})}
const button=(t,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;return b};
function look(guess,m){state='look';prompt.tabIndex=-1;if(choices.contains(document.activeElement))prompt.focus({preventScroll:true});prompt.textContent='It is checking the live system now.';choices.replaceChildren();const names=['Read the question',...C.parts.map(p=>p[0]),'Write the summary'],body=m.querySelector('div');let at=1;
 const list=()=>{body.querySelectorAll('ul,p:not(:first-child)').forEach(e=>e.remove());const u=document.createElement('ul');u.className='todo';names.forEach((n,i)=>{const l=document.createElement('li');l.className=i<at?'ok':i===at?'now':'';l.textContent=n;u.append(l)});body.append(u)};
 const next=()=>{list();const li=parts.children[at-1];if(at<=3){li.className='reading';li.children[1].textContent='The bot is reading this';const r=li.getBoundingClientRect(),q=slack.getBoundingClientRect();W()?.splashAt(r.left+r.width/2,(q.bottom+r.top)/2,520);later(820,()=>{li.className=at-1===C.key?'key':'read';li.children[1].textContent=C.parts[at-1][1];at++;next()})}else later(600,()=>found(guess,m))};next()}
function found(g,m){m.remove();msg('DevOps Bot','',`<p><mark>@you</mark> <b>${esc(C.title)}</b></p><p><em>${esc(C.line)}</em></p><dl>${C.details.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`,true);
 prompt.textContent=g===C.key?`Your guess was right, the cause was in: ${C.parts[g][0].toLowerCase()}.`:`You guessed ${C.parts[g][0].toLowerCase()}. It was ${C.parts[C.key][0].toLowerCase()} that mattered.`;
 choices.replaceChildren(button('Ask something else',reset));state='fix';fix.textContent=C.fix;fix.disabled=false;if(document.activeElement===prompt)later(80,()=>fix.focus({preventScroll:true}));who.disabled=false;who.querySelector('[value=bot]').checked=true;$('[data-empty]').hidden=true;tell.textContent='Drag the fix into the live system, or just press it.';
 if(W()){W().reset(fix);W().refresh();W().set(fix,{firm:true,give:80});const p=W().where(fix);W().set(fix,{y:p.y-190-document.querySelector('main').getBoundingClientRect().top,a:.25,vy:0,land:true})}}
/* What the throw does must be seen: the page follows down, and any touch or scroll of the visitor's takes over. */
const follow=e=>{const y=e.getBoundingClientRect().bottom+20-innerHeight;if(y>4)scrollBy({top:y,behavior:still.matches?'auto':'smooth'})};
const asBot=()=>who.querySelector('[value=bot]').checked;
/* Pressing the card tosses it at the line. */
const arm=()=>W()?.set(fix,{firm:asBot(),give:asBot()?80:-4});
fix.addEventListener('lift',arm);
fix.onclick=()=>{if(state!=='fix')return;arm();if(W())return W().free(fix,hop++%2?-30:30,W().where(fix).mode!=='free'?-240:asBot()?-430:420,{w:hop%2?.8:-.8});asBot()?held():made()};
const held=()=>{if(state!=='fix'||!asBot())return;tell.textContent='The bot is not allowed to make this change. Try it again as a person.';who.classList.add('next');follow(tell)};
fix.addEventListener('rest',held);
/* Through the line, the fix goes to the part that was wrong and stays there. */
const place=()=>{const li=$('.key');if(state!=='done'||!li||!W())return;li.classList.add('filled');fix.classList.add('placed');W().seat(fix,li)};
fix.addEventListener('drop',()=>{if(state==='done')later(0,place)});
const made=()=>{if(state!=='fix')return;state='done';follow($('.key')||tell);later(90,place);who.classList.remove('next');who.disabled=true;later(still.matches||!W()?0:420,()=>{calm();W()?.kick(sys,150,.01);tell.textContent=`You made the change. ${C.done}`;prompt.textContent=`${C.done} This change was made by you, not by the bot.`})};
fix.addEventListener('through',made);
function reset(){run++;state='ask';hop=0;cancelAnimationFrame(raf);C=CASE.pay;log.replaceChildren(...first);choices.replaceChildren(...asks);prompt.textContent='Ask DevOps Bot';fix.classList.remove('placed');W()?.reset(fix);fix.disabled=true;fix.textContent=C.fix;who.disabled=true;who.classList.remove('next');$('[data-empty]').hidden=false;tell.textContent='This is the live system. The bot can look at it, but it is not allowed to change it.';system();asks[0].focus({preventScroll:true})}
for(const b of asks)b.onclick=()=>ask(b.dataset.q);
who.onchange=()=>{who.classList.remove('next');tell.textContent=asBot()?'You are the bot now. Drag the fix into the live system, or just press it.':'You are a person now. Drag the fix into the live system, or just press it.'};
system();
