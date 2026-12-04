(function(){
  const KEY='vd_site_appearance_v1';
  let cfg={};try{cfg=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){}
  const color=/^#[0-9a-f]{6}$/i.test(cfg.color||'')?cfg.color:'#ff6500';
  const gold=color;
  const style=document.createElement('style');
  style.textContent=`:root{--orange:${color}!important;--gold:${gold}!important}
  body.vd-motion-soft button,body.vd-motion-soft .primary-button,body.vd-motion-soft .header-contact{animation:vdPulse 3s ease-in-out infinite}
  body.vd-motion-glow button,body.vd-motion-glow .primary-button,body.vd-motion-glow .header-contact{animation:vdGlow 2.8s ease-in-out infinite}
  body.vd-motion-bounce button,body.vd-motion-bounce .primary-button,body.vd-motion-bounce .header-contact{animation:vdBounce 2.4s ease-in-out infinite}
  body.vd-motion-shine button,body.vd-motion-shine .primary-button,body.vd-motion-shine .header-contact{background-image:linear-gradient(110deg,transparent 0%,rgba(255,255,255,.25) 45%,transparent 60%);background-size:220% 100%;animation:vdShine 3.2s linear infinite}
  body.vd-motion-float button,body.vd-motion-float .primary-button,body.vd-motion-float .header-contact{animation:vdFloat 3s ease-in-out infinite}
  @keyframes vdPulse{50%{filter:brightness(1.13);transform:scale(1.015)}}
  @keyframes vdGlow{50%{filter:drop-shadow(0 0 7px ${color})}}
  @keyframes vdBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
  @keyframes vdShine{to{background-position:-220% 0}}
  @keyframes vdFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
  .vd-season-decoration{position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden;font-size:clamp(18px,2.4vw,30px);opacity:.28}
  .vd-season-decoration span{position:absolute;filter:drop-shadow(0 2px 3px #0005)}
  @media(prefers-reduced-motion:no-preference){.vd-season-decoration span{animation:vdSeasonDrift 9s ease-in-out infinite alternate}.vd-season-decoration span:nth-child(even){animation-delay:-4s}}
  @keyframes vdSeasonDrift{to{transform:translateY(12px) rotate(12deg)}}`;
  document.head.appendChild(style);
  document.body.classList.add('vd-motion-'+(['none','soft','glow','bounce','shine','float'].includes(cfg.motion)?cfg.motion:'none'));
  const deco={spring:['🌸','🌼','🌷','🍃','🌺'],summer:['☀️','🌻','🍋','🌴','✨'],winter:['❄️','❄️','❄️','✨','🌨️'],christmas:['🎄','🎁','⭐','❄️','🔔']};
  if(deco[cfg.season]){const layer=document.createElement('div');layer.className='vd-season-decoration';layer.setAttribute('aria-hidden','true');deco[cfg.season].forEach((symbol,i)=>{const el=document.createElement('span');el.textContent=symbol;el.style.left=(i*21+4)+'%';el.style.top=(i%2===0?2:82)+'%';layer.appendChild(el)});document.body.appendChild(layer);}
})();
