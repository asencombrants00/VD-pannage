/* V Dépannage — décorations saisonnières automatiques.
   Saison calculée selon la date locale du visiteur. Pour tester : ?saison=noel|automne|ete|printemps */
(function(){
  'use strict';
  const currentFile=(location.pathname.split('/').pop()||'').toLowerCase();
  if(currentFile==='devis-en-ligne.html'||currentFile==='site devis.html'||currentFile==='administration.html'||currentFile==='espace-client.html') return;
  if(document.querySelector('.vd-season-banner')) return;
  const params=new URLSearchParams(location.search);
  const aliases={noel:'christmas',hiver:'christmas',christmas:'christmas',automne:'autumn',autumn:'autumn',ete:'summer',été:'summer',summer:'summer',printemps:'spring',spring:'spring'};
  function getSeason(){
    const forced=aliases[(params.get('saison')||'').toLowerCase()];
    if(forced) return forced;
    let preview='';
    try{preview=localStorage.getItem('vd-season-preview')||'';}catch(e){}
    const saved=aliases[preview.toLowerCase()];
    if(saved) return saved;
    const now=new Date(),m=now.getMonth()+1,d=now.getDate();
    if((m===11&&d>=20)||m===12||(m===1&&d<=7)) return 'christmas';
    if(m===12||m<=2) return 'christmas';
    if((m===3&&d>=20)||m===4||m===5||(m===6&&d<21)) return 'spring';
    if((m===6&&d>=21)||m===7||m===8||(m===9&&d<23)) return 'summer';
    return 'autumn';
  }
  const season=getSeason();
  const config={
    christmas:{title:'Joyeux Noël 2026',sub:'Toute l’équipe V Dépannage vous souhaite de belles fêtes',banner:'christmas',people:'<span class="vd-xmas-person vd-xmas-person--left" aria-hidden="true">☃️</span><span class="vd-xmas-person vd-xmas-person--right" aria-hidden="true">⛄</span><span class="vd-snowball" aria-hidden="true">❄️</span><span class="vd-snowball vd-snowball--two" aria-hidden="true">❄️</span>',particles:['❄','❅','❆']},
    autumn:{title:'Les couleurs de l’automne',sub:'V Dépannage — à vos côtés en toute saison',banner:'autumn',people:'<span class="vd-leaf" style="left:8%">🍂</span><span class="vd-leaf" style="left:35%">🍁</span><span class="vd-leaf" style="left:68%">🍂</span><span class="vd-leaf" style="left:88%">🍁</span>',particles:['🍂','🍁','🍃']},
    summer:{title:'Un été plein de soleil !',sub:'V Dépannage vous accompagne tout l’été',banner:'summer',people:'<span class="vd-sun" aria-hidden="true"></span><span class="vd-wave" aria-hidden="true"></span><span class="vd-wave vd-wave--two" aria-hidden="true"></span>',particles:['✦','☀','✧']},
    spring:{title:'Le printemps est arrivé !',sub:'Un nouveau souffle pour votre quotidien',banner:'spring',people:'<span class="vd-flower" style="left:8%">🌷</span><span class="vd-flower" style="left:86%">🌼</span><span class="vd-flower" style="left:70%">🌸</span><span class="vd-butterfly" style="left:24%">🦋</span>',particles:['🌸','🌼','✿']}
  };
  const item=config[season]||config.spring;
  const banner=document.createElement('section');
  banner.className='vd-season-banner vd-season-banner--'+item.banner;
  banner.setAttribute('aria-label','Décoration saisonnière : '+item.title);
  banner.innerHTML='<div class="vd-season-banner__scene" aria-hidden="true">'+item.people+'</div><div class="vd-season-banner__title">'+item.title+'<span class="vd-season-banner__subtitle">'+item.sub+'</span></div>';
  document.body.insertBefore(banner,document.body.firstChild);
  const layer=document.createElement('div');
  layer.className='vd-season-layer vd-season-layer--'+season;
  layer.setAttribute('aria-hidden','true');
  const count=season==='christmas'?24:season==='autumn'?15:season==='summer'?10:14;
  for(let i=0;i<count;i++){
    const p=document.createElement('span');
    p.className='vd-particle';
    p.textContent=item.particles[i%item.particles.length];
    p.style.setProperty('--x',(Math.random()*100)+'vw');
    p.style.setProperty('--size',(season==='christmas'?10+Math.random()*13:13+Math.random()*13)+'px');
    p.style.setProperty('--duration',(9+Math.random()*12)+'s');
    p.style.setProperty('--delay',(-Math.random()*18)+'s');
    p.style.setProperty('--drift',(-45+Math.random()*90)+'px');
    p.style.setProperty('--opacity',(0.25+Math.random()*0.45).toFixed(2));
    layer.appendChild(p);
  }
  document.body.insertBefore(layer,banner.nextSibling);
})();
