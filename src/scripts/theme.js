/* The button names what a click will do; the browser bar follows the theme. */
const tb=document.querySelector('[data-theme-btn]'),mq=matchMedia('(prefers-color-scheme:dark)'),R=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce),(forced-colors:active)');
const dark=()=>R.dataset.theme?R.dataset.theme==='dark':mq.matches;
const lab=()=>{R.classList.toggle('is-dark',dark());document.querySelector('meta[name=theme-color]').content=dark()?'#072E38':'#DCE9E6';const l='Switch to '+(dark()?'light':'dark')+' theme';tb.setAttribute('aria-label',l);tb.title=l};
const set=d=>{R.dataset.theme=d?'dark':'light';try{localStorage.setItem('theme',R.dataset.theme)}catch{}lab()};
/* The new theme pours out of the button: an uneven edge that runs down faster than it spreads. */
const pour=(x,y)=>{const far=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))*1.24,K=14,M=280,out=[];
 for(let k=0;k<=K;k++){const t=k/K,r=far*(1-(1-t)**2.1),wob=Math.sin(Math.PI*Math.min(1,t*1.15)),pt=[];
  for(let m=0;m<M;m++){const a=m/M*2*Math.PI,down=Math.max(0,Math.sin(a)),q=r*(1+wob*(.2*down*(1-t)+.055*Math.sin(5*a+1+t*3)+.035*Math.sin(11*a-t*5)*(.4+down)));pt.push(`${(x+Math.cos(a)*q).toFixed(1)}px ${(y+Math.sin(a)*q).toFixed(1)}px`)}
  out.push(`polygon(${pt.join(',')})`)}return out};
let turn=null;
const back=()=>{turn.back=!turn.back;turn.anim?.reverse();set(turn.back?turn.from:!turn.from)};
/* While the colours pour, the browser gives every press to the page itself: find the ones meant for the button. */
addEventListener('click',e=>{if(!turn||tb.contains(e.target))return;const b=tb.getBoundingClientRect();if(e.clientX>b.left&&e.clientX<b.right&&e.clientY>b.top&&e.clientY<b.bottom)back()});
tb.onclick=()=>{const to=!dark();
 if(turn)return back();
 if(!document.startViewTransition)return set(to);
 const t=turn={from:!to,back:false,anim:null},v=document.startViewTransition(()=>set(to));
 v.ready.then(()=>{const b=tb.getBoundingClientRect(),o={pseudoElement:'::view-transition-new(root)',duration:calm.matches?200:580,fill:'both'};
  t.anim=calm.matches?R.animate({opacity:[0,1]},o):R.animate({clipPath:pour(b.left+b.width/2,b.top+b.height/2)},{...o,easing:'linear'});if(t.back)t.anim.reverse()}).catch(()=>{});
 v.finished.finally(()=>turn=null)};
mq.addEventListener('change',lab);
lab();
export {};
