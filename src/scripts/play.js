/* What a visitor can try. Every part is complete and readable without it. */
const $=s=>document.querySelector(s);
/* Each demo is laid out and loads when it is near. */
const near=new IntersectionObserver((q,o)=>{for(const e of q)if(e.isIntersecting){o.unobserve(e.target);e.target.querySelectorAll('[data-far]').forEach(d=>d.removeAttribute('data-far'));window.World?.refresh();LOAD[e.target.id]()}},{rootMargin:'1200px 0px'}),LOAD={'ct-demo':()=>import('./centient.js'),'lr-demo':()=>import('./land.js'),'vyaam-train':()=>import('./vyaam.js'),tarkash:()=>import('./tarkash.js'),'devops-bot':()=>import('./devops.js'),tenanthub:()=>import('./tenanthub.js'),'seat-bot':()=>import('./seatbot.js'),audithub:()=>import('./audithub.js'),more:()=>import('./agentry.js')};
for(const id in LOAD)near.observe(document.getElementById(id));
/* Vyaam: check in, and the front desk sees it. */
{const b=$('[data-check]'),d=$('[data-demo]');b.onclick=()=>{const on=d.classList.toggle('in');$('[data-in]').textContent=on?'You’re checked in':'Lanternfox Gym';$('[data-count]').textContent=on?8:7;b.textContent=on?'Start again':'Check in';if(on){const r=b.getBoundingClientRect();setTimeout(()=>window.World?.splashAt(r.right+90,r.top+r.height/2,900),420)}}}
/* Contact. */
{const c=$('[data-copy]');let t;c.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText('rishimishra1508@gmail.com')}catch{ok=false}clearTimeout(t);c.textContent=ok?'Copied':'Select it above';$('[data-copied]').textContent=ok?'Email address copied':'The browser did not allow copying. You can select the address above.';t=setTimeout(()=>{c.textContent='Copy email';$('[data-copied]').textContent=''},2200)}}
