/* The button names what a click will do; the browser bar follows the theme. */
const tb=document.querySelector('[data-theme-btn]'),mq=matchMedia('(prefers-color-scheme:dark)'),R=document.documentElement,dark=()=>R.dataset.theme?R.dataset.theme==='dark':mq.matches,lab=()=>{R.classList.toggle('is-dark',dark());document.querySelector('meta[name=theme-color]').content=dark()?'#072E38':'#DCE9E6';const l='Switch to '+(dark()?'light':'dark')+' theme';
tb.setAttribute('aria-label',l);
tb.title=l};
tb.onclick=()=>{R.dataset.theme=dark()?'light':'dark';try{localStorage.setItem('theme',R.dataset.theme)}catch(e){}lab()};
mq.addEventListener('change',lab);
lab();
export {};
