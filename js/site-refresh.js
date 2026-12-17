const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
function toggleMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.textContent=open?'Fermer ×':'Menu ☰';
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')) {toggleMenu(false);menu.focus()}
});
document.addEventListener('click',e=>{if(e.target!==menu)toggleMenu(false)});
nav.querySelectorAll('a').forEach(link=>{
  if(link.pathname===location.pathname && !link.hash)link.setAttribute('aria-current','page');
});
const chat=document.querySelector('#chat');
if(chat) chat.onclick=()=>{
  const info=document.querySelector('#chat-info');
  if(window.Tawk_API?.maximize) return window.Tawk_API.maximize();
  chat.disabled=true;
  info.textContent='Ouverture du chat…';
  window.Tawk_API={onLoad(){
    chat.disabled=false;
    info.textContent='';
    window.Tawk_API.maximize();
  }};
  const script=document.createElement('script');
  script.src='https://embed.tawk.to/6b095b8613efb03cb1ad6017/1k8e8r1n7';
  script.onerror=()=>{info.textContent='Chat indisponible. Appelez le 07 84 73 05 25.';chat.disabled=false};
  document.head.append(script);
};
if(location.protocol==='file:'){
  document.querySelectorAll('a[href^="./"]').forEach(a=>a.href='index.html'+a.hash);
}

const pause=document.getElementById('pause');
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function motion(stopped){
  root.classList.toggle('paused',stopped);
  pause.title=stopped?'Relancer les animations':'Suspendre les animations';
  pause.setAttribute('aria-label',pause.title);
  pause.textContent=stopped?'▶':'Ⅱ';
}
try{motion(localStorage.getItem('vd-motion-paused')==='1')}catch{}
pause.onclick=()=>{
  motion(!root.classList.contains('paused'));
  try{localStorage.setItem('vd-motion-paused',root.classList.contains('paused')?'1':'0')}catch{}
};
const animate=()=>!reduced.matches&&!root.classList.contains('paused')&&root.dataset.vdMotion!=='none';
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      if(animate())entry.target.classList.add('arrived');
      observer.unobserve(entry.target);
    }
  },{threshold:0.03});
  document.querySelectorAll('main>section:not(.hero),main article').forEach(el=>observer.observe(el));
}
const rail=document.querySelector('.devices');
if(rail){
  const controls=document.querySelector('.controls');
  const [back,next]=controls.querySelectorAll('.arrows button');
  const tabs=controls.querySelectorAll('[data-filter]');
  function update(){
    back.disabled=rail.scrollLeft<=1;
    next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;
  }
  function move(direction){
    const step=rail.querySelector('.device:not([hidden])').offsetWidth+parseFloat(getComputedStyle(rail).columnGap);
    rail.scrollBy({left:step*direction*Math.max(1,Math.floor(rail.clientWidth/step)),behavior:animate()?'smooth':'instant'});
  }
  back.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  tabs.forEach(tab=>tab.onclick=()=>{
    tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===tab)));
    let count=0;
    for(const card of rail.children){
      card.hidden=tab.dataset.filter!=='all'&&card.dataset.mode!==tab.dataset.filter;
      if(!card.hidden&&animate()&&count<7)card.animate([{transform:'translateY(7px)',opacity:.5},{transform:'none',opacity:1}],{duration:270,delay:35*count++});
    }
    rail.scrollLeft=0;
    update();
  });
  controls.hidden=false;
  rail.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  update();
}
