/* Land registry demo. The seals are really worked out from what each record says and the seal before it: change one and the next no longer fits. */
import {W,put,own,back,over} from './demo.js';
const R=document.querySelector('[data-lr]'),$=s=>R.querySelector(s),$$=s=>[...R.querySelectorAll(s)],blk=$$('[data-blk]'),low=$$('[data-lr-low]'),high=$$('[data-lr-over]'),deed=$('[data-lr-deed]'),say=$('[data-lr-say]'),go=$('[data-lr-go]'),first=blk[0].querySelector('[data-lr-name]');
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return((h^h>>>16)&65535).toString(16).padStart(4,'0')};
const REC=blk.map(b=>[b.querySelector('b').textContent,b.querySelector('[data-lr-name]').textContent]),seals=[];REC.forEach(([t,n],i)=>seals.push(hash(`14 ${t} ${n} ${seals[i-1]||'none'}`)));
let at='start';const later=(ms,f)=>{const a=at;setTimeout(()=>at===a&&f(),W()?ms:0)},kick=(v,w=0)=>W()?.kick(R,v,w);
const step=(s,t,b)=>{R.dataset.at=at=s;say.textContent=t;go.setAttribute('aria-disabled',!b);if(b)go.textContent=b};
const print=()=>blk.forEach((b,i)=>{b.querySelector('[data-lr-seal]').textContent=i||first.textContent==='Meera'?seals[i]:hash(`14 Registered ${first.textContent} none`);b.querySelector('[data-lr-after]').textContent=seals[i-1]||'none'});
const owner=n=>$('[data-lr-owner]').textContent=n;
function approve(){step('moving','The plot belongs to Arjun now.');put(deed,null);later(420,()=>{owner('Arjun');kick(70,.003);blk[3].classList.remove('off');put(blk[3],null);later(430,()=>{kick(110,-.004);const r=R.getBoundingClientRect();W()?.splashAt(r.left,r.top+r.height*.6,420);step('joined','The change of owner is now the fourth record, and it has the seal of the third one.','Change an old record')})})}
function tamper(){first.textContent='Kabir';print();step('broken','Record 1 now says Kabir, so its seal changed and record 2 does not fit it anymore. All the other copies still say Meera, so this change is refused.','Put it back');blk.slice(1).forEach((b,i)=>{put(b,low[i+1]);W()?.kick(b,120+i*60,(i%2?-1:1)*(1.6+i*.4))});kick(80,.006)}
function mend(){first.textContent='Meera';print();step('done','The chain is fine again, and plot 14 still belongs to Arjun.','Start again');blk.forEach(b=>put(b,null));later(260,()=>kick(60))}
function begin(){owner('Meera');first.textContent='Meera';print();put(deed,$('[data-lr-start]'),true);blk[3].classList.add('off');put(blk[3],high[3],true);step('start','You are Meera. Plot 14 is for sale, and Arjun has asked for it. Approve the transfer, or drop the deed on him.','Approve the transfer')}
go.onclick=()=>({start:approve,joined:tamper,broken:mend,done:begin})[at]?.();
deed.addEventListener('drop',e=>at==='start'&&over(e.detail,$('[data-lr-to]'))?approve():back(deed));
/* Pull a record out and the links beside it let go until it is home. */
blk.forEach((b,i)=>{b.addEventListener('lift',()=>{if(at!=='broken')R.classList.add('pull')});b.addEventListener('drop',()=>{back(b);setTimeout(()=>R.classList.remove('pull'),1250)})});
own([deed,...blk]);begin();R.classList.add('live');
