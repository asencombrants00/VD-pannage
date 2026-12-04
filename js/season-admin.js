/* Publie la saison avec la session Supabase ouverte par l'administration existante. */
(function(){
 'use strict';
 const allowed=['none','spring','summer','autumn','winter','christmas'];
 const $=id=>document.getElementById(id);
 const select=$('vd-season-select'), button=$('vd-season-save'), status=$('vd-season-status');
 if(!select||!button||!status) return;
 let client;
 function getClient(){
  if(client) return client;
  const c=window.VD_SEASON_SUPABASE;
  if(!window.supabase||!c||!c.url||!c.anonKey) throw new Error('Configuration Supabase absente.');
  client=window.supabase.createClient(c.url,c.anonKey); return client;
 }
 async function init(){
  try{ const sb=getClient(); const {data:{session}}=await sb.auth.getSession();
   if(!session){status.textContent='Connectez-vous à l’administration pour gérer la saison.';return;}
   const {data,error}=await sb.from('site_appearance').select('season').eq('id','global').single();
   if(error) throw error; if(data&&allowed.includes(data.season)) select.value=data.season;
   status.textContent='Saison actuellement publiée : '+select.options[select.selectedIndex].text;
  }catch(e){status.textContent='Lecture impossible : '+(e.message||e);}
 }
 button.addEventListener('click',async()=>{
  button.disabled=true; status.textContent='Publication en cours…';
  try{ const sb=getClient(); const {data:{session},error:authError}=await sb.auth.getSession();
   if(authError) throw authError; if(!session) throw new Error('Aucune session Supabase active. Reconnectez-vous.');
   const season=select.value; if(!allowed.includes(season)) throw new Error('Saison invalide.');
   const {error}=await sb.from('site_appearance').update({season,updated_at:new Date().toISOString()}).eq('id','global');
   if(error) throw error; status.textContent='Saison publiée ! Actualisez le site pour vérifier.';
  }catch(e){status.textContent='Échec : '+(e.message||e);}
  finally{button.disabled=false;}
 });
 init();
})();
