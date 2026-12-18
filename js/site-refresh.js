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
if(pause)pause.hidden=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function motion(stopped){
  root.classList.toggle('paused',stopped);
  if(!pause)return;
  pause.title=stopped?'Relancer les animations':'Suspendre les animations';
  pause.setAttribute('aria-label',pause.title);
  pause.textContent=stopped?'Relancer les animations':'Pause animations';
}
try{motion(localStorage.getItem('vd-motion-paused')==='1')}catch{}
if(pause)pause.onclick=()=>{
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

const quick=document.querySelector('#quick');
if(quick?.showModal){
  const start=document.getElementById('start');
  start.setAttribute('aria-haspopup','dialog');
  start.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    quick.showModal();
  };
  quick.querySelector('.close').onclick=()=>quick.close();
  quick.addEventListener('click',e=>{
    if(e.target!==quick)return;
    const box=quick.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)quick.close();
  });
}

const controls=document.querySelector('.controls');
if(controls){
  const filters=controls.querySelectorAll('[data-filter]');
  const home=document.getElementById('domicile');
  const shop=document.getElementById('atelier');
  function filter(mode){
    filters.forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.filter===mode)));
    home.hidden=mode==='shop';
    shop.hidden=mode==='home';
  }
  filters.forEach(tab=>tab.onclick=()=>{
    filter(tab.dataset.filter);
    if(['#domicile','#atelier'].includes(location.hash))history.replaceState(null,'',location.pathname);
  });
  controls.hidden=false;
}
function showAnchor(){
  const target=document.getElementById(location.hash.slice(1));
  if(!target)return;
  if(controls&&target.hidden&&['domicile','atelier'].includes(target.id)){
    controls.querySelector('[data-filter=all]').click();
  }
  if(target.matches('details')){
    target.open=true;
    target.scrollIntoView({block:'start'});
  }
}
window.addEventListener('hashchange',showAnchor);
document.addEventListener('click',e=>{
  const link=e.target.closest('a');
  if(link&&link.hash&&link.href===location.href)showAnchor();
});
showAnchor();

document.querySelector('#foot-year').textContent=new Date().getFullYear();
