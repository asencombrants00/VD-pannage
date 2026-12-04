(function(){
  'use strict';
  let cfg={};try{cfg=JSON.parse(localStorage.getItem('vd_site_appearance_v1')||'{}')}catch(e){}
  const color=/^#[0-9a-f]{6}$/i.test(cfg.color||'')?cfg.color:'#ff5a00';
  const root=document.documentElement;root.style.setProperty('--vd-primary',color);root.style.setProperty('--orange',color);
  const style=document.createElement('style');style.id='vd-appearance-runtime-style';
  style.textContent=`
    :root{--vd-primary:${color};}
    .vd-admin-primary,.vd-admin-secondary:hover,button.primary,.btn-primary,.cta-button{background-color:var(--vd-primary)!important;border-color:var(--vd-primary)!important}
    a:hover, .accent, .highlight{color:var(--vd-primary)}
    button,.button,.btn,[role=button]{animation:none}
    body.vd-motion-soft button,body.vd-motion-soft .button,body.vd-motion-soft .btn{transition:transform .18s ease,box-shadow .18s ease}
    body.vd-motion-soft button:hover,body.vd-motion-soft .button:hover,body.vd-motion-soft .btn:hover{transform:translateY(-1px)}
    body.vd-motion-glow button:hover,body.vd-motion-glow .button:hover,body.vd-motion-glow .btn:hover{box-shadow:0 0 14px color-mix(in srgb,var(--vd-primary),transparent 35%)}
    @keyframes vdPulse{50%{transform:scale(1.035)}}
    @keyframes vdFloat{50%{transform:translateY(-3px)}}
    @keyframes vdBounce{0%,100%{transform:translateY(0)}40%{transform:translateY(-4px)}}
    body.vd-motion-pulse button:hover,body.vd-motion-pulse .button:hover,body.vd-motion-pulse .btn:hover{animation:vdPulse .7s ease-in-out infinite}
    body.vd-motion-float button:hover,body.vd-motion-float .button:hover,body.vd-motion-float .btn:hover{animation:vdFloat .8s ease-in-out infinite}
    body.vd-motion-bounce button:hover,body.vd-motion-bounce .button:hover,body.vd-motion-bounce .btn:hover{animation:vdBounce .55s ease}
    .vd-season-decoration{position:fixed;z-index:9998;pointer-events:none;inset:0;overflow:hidden;font-size:24px;line-height:1;opacity:.72}
    .vd-season-decoration span{position:absolute;top:8px}.vd-season-decoration span:first-child{left:10px}.vd-season-decoration span:last-child{right:10px}
    body.vd-season-spring .vd-season-decoration:before{content:'✿';position:absolute;left:12px;top:48px;color:#e879b9}
    body.vd-season-summer .vd-season-decoration:before{content:'☀';position:absolute;right:14px;top:48px;color:#f5b82e}
    body.vd-season-winter .vd-season-decoration:before{content:'❄';position:absolute;left:14px;top:48px;color:#79c9ee}
    body.vd-season-christmas .vd-season-decoration:before{content:'✦';position:absolute;right:14px;top:48px;color:#d82e37}
    @media(prefers-reduced-motion:reduce){body [class*=vd-motion-] button{animation:none!important;transition:none!important}}
  `;
  document.head.appendChild(style);
  if(cfg.motion&&cfg.motion!=='none')document.body.classList.add('vd-motion-'+cfg.motion);
  if(cfg.season&&cfg.season!=='none'){
    document.body.classList.add('vd-season-'+cfg.season);
    const deco=document.createElement('div');deco.className='vd-season-decoration';deco.setAttribute('aria-hidden','true');
    const pair=cfg.season==='christmas'?['❄','🎄']:cfg.season==='winter'?['❄','❅']:cfg.season==='summer'?['☀','✦']:['✿','❀'];
    pair.forEach(v=>{const el=document.createElement('span');el.textContent=v;deco.appendChild(el)});document.body.appendChild(deco);
  }
})();
