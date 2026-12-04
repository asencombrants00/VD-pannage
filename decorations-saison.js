/* V Dépannage — décorations saisonnières.
   La saison publiée dans Supabase est prioritaire pour tous les visiteurs.
   En cas d'indisponibilité réseau, le script utilise l'ancien réglage local puis le calendrier.
   Les pages devis, administration et espace client restent exclues. */
(async function(){
  'use strict';
  const currentFile=(location.pathname.split('/').pop()||'').toLowerCase();
  if(['devis-en-ligne.html','site devis.html','administration.html','espace-client.html'].includes(currentFile)) return;
  if(document.querySelector('.vd-season-banner')) return;

  const SUPABASE_URL='https://zrncmlhizrdmrtmfopqf.supabase.co';
  const SUPABASE_KEY='sb_publishable_MlfMyssmow96agf72Hn0qA_IaLCO7_D';
  const CACHE_KEY='vd-season-preview';
  const allowed=['none','spring','summer','autumn','winter','christmas'];
  const aliases={noel:'christmas',hiver:'winter',winter:'winter',christmas:'christmas',automne:'autumn',autumn:'autumn',ete:'summer','été':'summer',summer:'summer',printemps:'spring',spring:'spring',none:'none'};

  function fromCalendar(){
    const now=new Date(),m=now.getMonth()+1,d=now.getDate();
    if((m===11&&d>=20)||m===12||(m===1&&d<=7)) return 'christmas';
    if(m<=2) return 'winter';
    if((m===3&&d>=20)||m===4||m===5||(m===6&&d<21)) return 'spring';
    if((m===6&&d>=21)||m===7||m===8||(m===9&&d<23)) return 'summer';
    return 'autumn';
  }
  function normalize(value){
    const key=String(value||'').trim().toLowerCase();
    return aliases[key] || (allowed.includes(key)?key:null);
  }
  async function getPublishedSeason(){
    const url=SUPABASE_URL+'/rest/v1/site_appearance?select=season&id=eq.global&limit=1&_='+Date.now();
    const response=await fetch(url,{method:'GET',cache:'no-store',headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+SUPABASE_KEY,Accept:'application/json'}});
    if(!response.ok) throw new Error('Supabase HTTP '+response.status);
    const rows=await response.json();
    if(!Array.isArray(rows)||!rows.length) throw new Error('Aucune saison publiée trouvée.');
    const season=normalize(rows[0].season);
    if(!season) throw new Error('Valeur de saison inconnue : '+rows[0].season);
    try{localStorage.setItem(CACHE_KEY,season);}catch(e){}
    return season;
  }
  let season;
  const forced=new URLSearchParams(location.search).get('saison');
  if(forced && normalize(forced)) season=normalize(forced);
  else {
    try { season=await getPublishedSeason(); }
    catch(error){
      console.warn('[V Dépannage] Impossible de lire la saison Supabase ; utilisation du réglage local/calendrier.',error);
      try{season=normalize(localStorage.getItem(CACHE_KEY));}catch(e){}
      if(!season){
        try{const appearance=JSON.parse(localStorage.getItem('vd_site_appearance_v1')||'{}');season=normalize(appearance.season);}catch(e){}
      }
      if(!season) season=fromCalendar();
    }
  }
  if(season==='none') return;

  const config={
    christmas:{title:'Joyeux Noël',banner:'christmas',people:'<span class="vd-xmas-person vd-xmas-person--left" aria-hidden="true">☃️</span><span class="vd-xmas-person vd-xmas-person--right" aria-hidden="true">⛄</span><span class="vd-snowball" aria-hidden="true">❄️</span><span class="vd-snowball vd-snowball--two" aria-hidden="true">❄️</span>',particles:['❄','❅','❆']},
    winter:{title:'Bel hiver !',banner:'christmas',people:'<span class="vd-xmas-person vd-xmas-person--left" aria-hidden="true">❄️</span><span class="vd-xmas-person vd-xmas-person--right" aria-hidden="true">⛄</span>',particles:['❄','❅','❆']},
    autumn:{title:'Très bel automne à vous, profitez bien des belles couleurs de la saison !',banner:'autumn',people:'<span class="vd-leaf" style="left:8%">🍂</span><span class="vd-leaf" style="left:35%">🍁</span><span class="vd-leaf" style="left:68%">🍂</span><span class="vd-leaf" style="left:88%">🍁</span>',particles:['🍂','🍁','🍃']},
    summer:{title:'Passez un bel été, profitez à fond du soleil et du repos !',banner:'summer',people:'<span class="vd-sun" aria-hidden="true"></span><span class="vd-wave" aria-hidden="true"></span><span class="vd-wave vd-wave--two" aria-hidden="true"></span>',particles:['✦','☀','✧']},
    spring:{title:'Bon printemps ! Profitez bien des beaux jours !',banner:'spring',people:'<span class="vd-flower" style="left:8%">🌷</span><span class="vd-flower" style="left:86%">🌼</span><span class="vd-flower" style="left:70%">🌸</span><span class="vd-butterfly" style="left:24%">🦋</span>',particles:['🌸','🌼','✿']}
  };
  const item=config[season]||config.spring;
  const banner=document.createElement('section');
  banner.className='vd-season-banner vd-season-banner--'+item.banner;
  banner.setAttribute('aria-label','Décoration saisonnière : '+item.title);
  banner.innerHTML='<div class="vd-season-banner__scene" aria-hidden="true">'+item.people+'</div><div class="vd-season-banner__title"></div>';
  banner.querySelector('.vd-season-banner__title').textContent=item.title;
  const scene=banner.querySelector('.vd-season-banner__scene');
  for(let i=0;i<(season==='christmas'?12:8);i++){
    const p=document.createElement('span');p.className='vd-particle vd-particle--banner';p.textContent=item.particles[i%item.particles.length];
    p.style.setProperty('--x',(4+Math.random()*92)+'%');p.style.setProperty('--size',(11+Math.random()*10)+'px');p.style.setProperty('--duration',(4+Math.random()*4)+'s');p.style.setProperty('--delay',(-Math.random()*8)+'s');p.style.setProperty('--drift',(-22+Math.random()*44)+'px');p.style.setProperty('--opacity',(0.48+Math.random()*0.28).toFixed(2));scene.appendChild(p);
  }
  document.body.insertBefore(banner,document.body.firstChild);
  const layer=document.createElement('div');layer.className='vd-season-layer vd-season-layer--'+season;layer.setAttribute('aria-hidden','true');
  const count=season==='christmas'?24:season==='autumn'?15:season==='summer'?10:14;
  for(let i=0;i<count;i++){
    const p=document.createElement('span');p.className='vd-particle';p.textContent=item.particles[i%item.particles.length];
    p.style.setProperty('--x',(Math.random()*100)+'vw');p.style.setProperty('--size',(season==='christmas'?10+Math.random()*13:13+Math.random()*13)+'px');p.style.setProperty('--duration',(9+Math.random()*12)+'s');p.style.setProperty('--delay',(-Math.random()*18)+'s');p.style.setProperty('--drift',(-45+Math.random()*90)+'px');p.style.setProperty('--opacity',(0.56+Math.random()*0.30).toFixed(2));layer.appendChild(p);
  }
  document.body.insertBefore(layer,banner.nextSibling);
  const hero=document.querySelector('.hero-section');
  if(hero){const heroLayer=layer.cloneNode(true);heroLayer.classList.add('vd-season-inset-layer');heroLayer.querySelectorAll('.vd-particle').forEach(p=>{p.style.setProperty('--duration',(10+Math.random()*12)+'s');p.style.setProperty('--delay',(-Math.random()*18)+'s');});hero.insertBefore(heroLayer,hero.firstChild);}
})();
