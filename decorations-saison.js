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
    try {
      const appearance=JSON.parse(localStorage.getItem('vd_site_appearance_v1')||'{}');
      preview=(appearance && appearance.season) || localStorage.getItem('vd-season-preview') || '';
    } catch(e) {
      try{preview=localStorage.getItem('vd-season-preview')||'';}catch(ignore){}
    }
    const saved=aliases[String(preview).toLowerCase()];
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
    christmas:{title:'Joyeux Noël',banner:'christmas',people:'<span class="vd-xmas-person vd-xmas-person--left" aria-hidden="true">☃️</span><span class="vd-xmas-person vd-xmas-person--right" aria-hidden="true">⛄</span><span class="vd-snowball" aria-hidden="true">❄️</span><span class="vd-snowball vd-snowball--two" aria-hidden="true">❄️</span>',particles:['❄','❅','❆']},
    autumn:{title:'Très bel automne à vous, profitez bien des belles couleurs de la saison !',banner:'autumn',people:'<span class="vd-leaf" style="left:8%">🍂</span><span class="vd-leaf" style="left:35%">🍁</span><span class="vd-leaf" style="left:68%">🍂</span><span class="vd-leaf" style="left:88%">🍁</span>',particles:['🍂','🍁','🍃']},
    summer:{title:'Passez un bel été, profitez à fond du soleil et du repos !',banner:'summer',people:'<span class="vd-sun" aria-hidden="true"></span><span class="vd-wave" aria-hidden="true"></span><span class="vd-wave vd-wave--two" aria-hidden="true"></span>',particles:['✦','☀','✧']},
    spring:{title:'Bon printemps ! Profitez bien des beaux jours !',banner:'spring',people:'<span class="vd-flower" style="left:8%">🌷</span><span class="vd-flower" style="left:86%">🌼</span><span class="vd-flower" style="left:70%">🌸</span><span class="vd-butterfly" style="left:24%">🦋</span>',particles:['🌸','🌼','✿']}
  };
  const item=config[season]||config.spring;
  const banner=document.createElement('section');
  banner.className='vd-season-banner vd-season-banner--'+item.banner;
  banner.setAttribute('aria-label','Décoration saisonnière : '+item.title);
  banner.innerHTML='<div class="vd-season-banner__scene" aria-hidden="true">'+item.people+'</div><div class="vd-season-banner__title">'+item.title+'</div>';
  const scene=banner.querySelector('.vd-season-banner__scene');
  for(let i=0;i<(season==='christmas'?12:8);i++){
    const p=document.createElement('span');
    p.className='vd-particle vd-particle--banner';
    p.textContent=item.particles[i%item.particles.length];
    p.style.setProperty('--x',(4+Math.random()*92)+'%');
    p.style.setProperty('--size',(11+Math.random()*10)+'px');
    p.style.setProperty('--duration',(4+Math.random()*4)+'s');
    p.style.setProperty('--delay',(-Math.random()*8)+'s');
    p.style.setProperty('--drift',(-22+Math.random()*44)+'px');
    p.style.setProperty('--opacity',(0.48+Math.random()*0.28).toFixed(2));
    scene.appendChild(p);
  }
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
    p.style.setProperty('--opacity',(0.56+Math.random()*0.30).toFixed(2));
    layer.appendChild(p);
  }
  document.body.insertBefore(layer,banner.nextSibling);
  /* Sur la grande zone noire d'accueil, les particules passent au-dessus du fond
     mais restent sous le texte et les boutons. Les cartes grises ne sont pas ciblées. */
  const hero=document.querySelector('.hero-section');
  if(hero){
    const heroLayer=layer.cloneNode(true);
    heroLayer.classList.add('vd-season-inset-layer');
    heroLayer.querySelectorAll('.vd-particle').forEach(p=>{
      p.style.setProperty('--duration',(10+Math.random()*12)+'s');
      p.style.setProperty('--delay',(-Math.random()*18)+'s');
    });
    hero.insertBefore(heroLayer,hero.firstChild);
  }
})();
