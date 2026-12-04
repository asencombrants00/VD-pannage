/* Synchronise la saison publique Supabase vers un cache local utilisé par le script décoratif. */
(function(){
 const cfg={url:'https://zrncmlhizrdmrtmfopqf.supabase.co',key:'sb_publishable_MlfMyssmow96agf72Hn0qA_IaLCO7_D'};
 const cache='vd-season-preview';
 fetch(cfg.url+'/rest/v1/site_appearance?select=season&id=eq.global',{headers:{apikey:cfg.key,Authorization:'Bearer '+cfg.key}})
 .then(r=>{if(!r.ok) throw new Error('Supabase HTTP '+r.status); return r.json();})
 .then(rows=>{const s=rows&&rows[0]&&rows[0].season;if(!s)return; const old=localStorage.getItem(cache); if(old!==s){localStorage.setItem(cache,s); if(!sessionStorage.getItem('vd-season-reloaded')){sessionStorage.setItem('vd-season-reloaded','1');location.reload();}} else sessionStorage.removeItem('vd-season-reloaded');})
 .catch(e=>console.warn('Saison publique Supabase indisponible :',e));
})();
