/* Centient demo. Two earlier payments to the cafe are already confirmed: the visitor's yes is the third, and the next one is saved by itself. */
import {W,put,own,back,over} from './demo.js';
const R=document.querySelector('[data-ct]'),$=s=>R.querySelector(s),$$=s=>[...R.querySelectorAll(s)],app=$('[data-ct-app]'),slip=$$('[data-slip]'),chip=$$('[data-chip]'),card=$('[data-ct-card]'),none=$('[data-ct-none]'),say=$('[data-ct-say]'),go=$('[data-ct-go]'),bar=$('[data-ct-bar]'),sheet=$('[data-ct-sheet]'),change=$('[data-ct-change]');
const CAT=['Eating out','Groceries','Transport'],AMT=[240,180],OLD=[[['Corner Cafe',220,'18 Dec'],['Noodle House',780,'14 Dec'],['Corner Cafe',200,'9 Dec']],[['Green Basket',980,'16 Dec'],['Daily Mart',640,'8 Dec'],['Fruit Stall',240,'2 Dec']],[['Metro card',200,'10 Dec'],['Auto ride',140,'5 Dec']]];
const rs=n=>'₹'+n.toLocaleString('en-IN'),spot=$('[data-ct-spot]'),up=$('[data-ct-up]');
let at='start',cur=0,cat=0,where=[-1,-1],from=null;
const later=(ms,f)=>{const a=at;setTimeout(()=>at===a&&f(),W()?ms:0)},kick=(e,v,w=0)=>W()?.kick(e,v,w);
const total=c=>OLD[c].reduce((s,x)=>s+x[1],0)+where.reduce((s,x,i)=>s+(x===c?AMT[i]:0),0);
const totals=()=>$$('[data-ct-row]').forEach((l,c)=>{l.querySelector('[data-ct-total]').textContent=rs(total(c));l.querySelector('button').setAttribute('aria-label',`${CAT[c]}, ${rs(total(c))}. Show the payments`)});
const vis=(e,on)=>e.classList.toggle('off',!on);
const step=(s,t,b)=>{at=s;say.textContent=t;vis(go,b);if(b)go.textContent=b};
const undo=on=>{bar.classList.toggle('on',on);bar.setAttribute('aria-hidden',!on)};
/* A chip waits, unseen, on the card; confirmed, it drops into its category. */
const wait=i=>{put(chip[i],$('[data-ct-at]'),true);vis(chip[i],false)};
const into=(i,c)=>{where[i]=c;vis(chip[i],true);put(chip[i],c?$(`[data-ct-row="${c}"] [data-hole="${i}"]`):null);setTimeout(()=>{totals();kick(app,60,.002)},W()?330:0)};
const ask=i=>{cur=i;card.querySelector('[data-ct-amt]').textContent=rs(AMT[i]);$('[data-ct-cat]').textContent=CAT[cat];vis(none,false);vis(card,true);kick(card,-160,.004);if(chip[i].classList.contains('off'))wait(i)};
function arrive(i){cur=i;vis(slip[i],true);put(slip[i],up,true);put(slip[i],spot)}
function read(){const i=cur;if(at!=='start'&&at!=='second')return;const first=!i;step('reading',first?'Reading it.':'It is reading the next one.');put(slip[i],$('[data-ct-at]'));later(360,()=>{vis(slip[i],false);kick(app,90,.003);
 if(first||cat){ask(i);step('ask',first?'You have put Corner Cafe under Eating out twice before, so it asks once more to be sure.':`Last time you chose ${CAT[cat]}. It asks again until it has seen that answer three times in a row.`);$('[data-ct-ok]').focus({preventScroll:true})}
 else{into(i,0);$('[data-ct-saved]').textContent='Added Corner Cafe to Eating out';undo(true);step('done','You gave the same answer three times, so it saved this one by itself. You can still undo it.','Open the total');go.focus({preventScroll:true})}})}
function ok(){if(card.classList.contains('off'))return;const i=cur;vis(card,false);vis(none,true);into(i,cat);
 if(i)step('done',`${rs(180)} went into ${CAT[cat]}.`,'Open the total');else{step('second',`${rs(240)} went into ${CAT[cat]}. Another payment has come in.`,'Read the next one');later(420,()=>arrive(1))}
 go.focus({preventScroll:true})}
function takeBack(){undo(false);const i=1;put(chip[i],$('[data-ct-at]'));where[i]=-1;totals();ask(i);step('ask','That is undone, and the payment is waiting for you again.');later(330,()=>vis(chip[i],false));$('[data-ct-ok]').focus({preventScroll:true})}
/* The sheet: the payments behind a total, or the list of categories. What it covers cannot be reached meanwhile. */
const cover=v=>$$('.ct-need,.ct-rows').forEach(e=>e.inert=v);
const rise=(t,p,html,x)=>{undo(false);from=document.activeElement;$('[data-ct-st]').textContent=t;$('[data-ct-sum]').textContent=p;$('[data-ct-list]').innerHTML=html;$('[data-ct-x]').textContent=x;sheet.classList.add('on');cover(true);sheet.setAttribute('aria-hidden',false);$('[data-ct-st]').focus({preventScroll:true});app.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce),(forced-colors:active)').matches?'auto':'smooth'})};
const lower=()=>{if(!sheet.classList.contains('on'))return;sheet.classList.remove('on');cover(false);sheet.setAttribute('aria-hidden',true);(from&&from.isConnected&&!from.classList.contains('off')?from:go.classList.contains('off')?say:go).focus({preventScroll:true})};
function open(c){const l=[...where.flatMap((x,i)=>x===c?[['Corner Cafe',AMT[i],'22 Dec']]:[]).reverse(),...OLD[c]];
 if(at==='done')step('done','This is what you see when you open a category total: the payments behind it.','Start again');
 rise(`${CAT[c]} · December`,`${rs(total(c))} from ${l.length} entries · adds up ✓`,l.map(([n,a,d])=>`<li><span>${n}<small>${d} 2026 · Payment</small></span><b>${rs(a)}</b></li>`).join(''),'Close')}
const pick=()=>rise('Category','',CAT.map((n,c)=>`<li><button type="button" data-pick="${c}">${n}</button></li>`).join(''),'Cancel');
$('[data-ct-list]').onclick=e=>{const b=e.target.closest('[data-pick]');if(!b)return;cat=+b.dataset.pick;$('[data-ct-cat]').textContent=CAT[cat];lower();step('ask',`It is ${CAT[cat]} now, and it still needs your yes.`);kick(card,-120)};
function again(){lower();undo(false);cat=0;where=[-1,-1];chip.forEach((_,i)=>wait(i));vis(card,false);vis(none,true);totals();vis(slip[1],false);begin()}
function begin(){step('start','A payment message has come in. Press Read the message, or drop it into the app.','Read the message');arrive(0)}
go.onclick=()=>({start:read,second:read,done:()=>go.textContent==='Start again'?again():open(cat)})[at]?.();
$('[data-ct-ok]').onclick=ok;change.onclick=pick;$('[data-ct-undo]').onclick=takeBack;$('[data-ct-x]').onclick=lower;R.addEventListener('keydown',e=>e.key==='Escape'&&lower());
$$('[data-ct-open]').forEach((b,c)=>b.onclick=()=>open(c));
slip.forEach((e,i)=>e.addEventListener('drop',v=>(at==='start'||at==='second')&&i===cur&&over(v.detail,app)?read():back(e)));chip.forEach((e,i)=>{e.addEventListener('drop',()=>back(e));e.onclick=()=>where[i]<0||open(where[i])});
own([...slip,...chip]);chip.forEach((_,i)=>wait(i));vis(slip[1],false);totals();begin();R.classList.add('live');
