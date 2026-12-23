/* What a visitor can try. Every part is complete and readable without it. */
const $=s=>document.querySelector(s);
/* Each demo is laid out and loads when it is near. */
const open=e=>{near.unobserve(e);if(LOAD[e.id]){e.querySelectorAll('[data-far]').forEach(d=>d.removeAttribute('data-far'));LOAD[e.id]();delete LOAD[e.id]}},near=new IntersectionObserver(q=>{for(const e of q)if(e.isIntersecting)open(e.target)},{rootMargin:'1200px 0px'}),LOAD={'ct-demo':()=>import('./centient.js'),'lr-demo':()=>import('./land.js'),'vyaam-train':()=>import('./vyaam.js'),tarkash:()=>import('./tarkash.js'),'devops-bot':()=>import('./devops.js'),tenanthub:()=>import('./tenanthub.js'),'seat-bot':()=>import('./seatbot.js'),audithub:()=>import('./audithub.js'),more:()=>import('./agentry.js')};
for(const id in LOAD)near.observe(document.getElementById(id));
/* The rest gets ready one by one while the visitor reads, so nothing has to be built in the middle of a scroll. */
const idle=window.requestIdleCallback||(f=>setTimeout(f,200)),next=()=>{const id=Object.keys(LOAD)[0];if(!id)return;if(performance.now()-moved<400)return void setTimeout(next,400);open(document.getElementById(id));setTimeout(()=>idle(next),150)};let moved=0;
addEventListener('scroll',()=>{moved=performance.now()},{passive:true});addEventListener('load',()=>setTimeout(()=>idle(next),1500));if(document.readyState==='complete')setTimeout(()=>idle(next),1500);
/* Vyaam: check in, and the front desk sees it. */
{const b=$('[data-check]'),d=$('[data-demo]');b.onclick=()=>{const on=d.classList.toggle('in');$('[data-in]').textContent=on?'You’re checked in':'Lanternfox Gym';$('[data-count]').textContent=on?8:7;b.textContent=on?'Start again':'Check in';if(on){const r=b.getBoundingClientRect();setTimeout(()=>window.World?.splashAt(r.right+90,r.top+r.height/2,900),420)}}}
/* Contact. */
{const c=$('[data-copy]');let t;c.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText('rishimishra1508@gmail.com')}catch{ok=false}clearTimeout(t);c.textContent=ok?'Copied':'Select it above';$('[data-copied]').textContent=ok?'Email address copied':'The browser did not allow copying. You can select the address above.';t=setTimeout(()=>{c.textContent='Copy email';$('[data-copied]').textContent=''},2200)}}
