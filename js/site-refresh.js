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
