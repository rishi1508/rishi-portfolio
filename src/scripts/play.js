/* The three small things a visitor can try. Every picture is finished without them. */
const $=s=>document.querySelector(s),W=()=>window.Water;
/* Vyaam: check in, and the front desk sees it. */
{const b=$('[data-check]'),d=$('[data-demo]');b.onclick=()=>{const on=d.classList.toggle('in');$('[data-in]').textContent=on?'You’re checked in':'Lanternfox Gym';$('[data-count]').textContent=on?8:7;b.textContent=on?'Start again':'Check in';if(on){const r=b.getBoundingClientRect(),y=r.top+r.height/2;setTimeout(()=>W().splashAt(W().xAt(y),y,900),420)}}}
/* DevOps Bot: it can read, but the line holds when it tries to change something. */
{const c=$('[data-card]'),say=$('[data-say]');let g=null,moved=false;const no=()=>say.textContent='The line held. The bot can look, and a person makes the change.',mid=()=>{const r=c.getBoundingClientRect();return r.top+r.height/2};
c.onpointerdown=e=>{g={x:e.clientX,y:e.clientY,b:c.getBoundingClientRect()};moved=false;c.setPointerCapture(e.pointerId)};
c.onpointermove=e=>{if(!g)return;let dx=e.clientX-g.x,dy=e.clientY-g.y;const y=g.b.top+dy+g.b.height/2,wall=W().xAt(y),over=g.b.right+dx-wall;if(Math.hypot(dx,dy)>4)moved=true;if(over>0)dx-=over-44*Math.tanh(over/110);c.style.transform=`translate(${dx}px,${dy}px)`;if(g.b.right+dx>wall-30)W().hold(g.b.right+dx-34,y,-1,44);else W().release()};
const up=()=>{if(!g)return;g=null;W().release();c.animate([{transform:c.style.transform||'none'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,1.4,.4,1)'});c.style.transform='';if(moved)no()};c.onpointerup=c.onpointercancel=up;
c.onclick=()=>{if(moved)return moved=false;W().splashAt(W().xAt(mid()),mid(),900);no()};
$('[data-ok]').onclick=()=>{W().splashAt(W().xAt(mid()),mid(),1500);say.textContent='A person made the change, and reports load quickly again.'}}
/* Contact. */
{const c=$('[data-copy]');let t;c.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText('rishimishra1508@gmail.com')}catch{ok=false}clearTimeout(t);c.textContent=ok?'Copied':'Select it above';$('[data-copied]').textContent=ok?'Email address copied':'Copying was blocked. Select the address above.';t=setTimeout(()=>{c.textContent='Copy email';$('[data-copied]').textContent=''},2200)}}
