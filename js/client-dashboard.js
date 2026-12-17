(async()=>{
  const status=document.querySelector('#client-dashboard-status');
  const records=document.querySelector('#client-records');
  const welcome=document.querySelector('#client-welcome');
  const out=document.querySelector('#client-signout');
  const clear=()=>{records.replaceChildren();welcome.textContent='Votre espace personnel'};
  const leave=()=>{clear();location.replace('espace-client.html')};
  addEventListener('pagehide',clear);
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  clear();
  out.disabled=true;
  try{
    const config=window.VD_SUPABASE_CONFIG;
    const client=window.supabase.createClient(config.url,config.anonKey);
    client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')leave()});
    out.disabled=false;
    out.onclick=async()=>{
      clear();out.disabled=true;
      try{
        const {error}=await client.auth.signOut({scope:'local'});
        if(error)throw error;
        leave();
      }catch{status.textContent='Déconnexion non confirmée. Réessayez.';out.disabled=false}
    };
    const {data:{user},error}=await client.auth.getUser();
    if(error||!user)return leave();
    welcome.textContent='Compte de '+user.email;
    const response=await client.from('client_records').select('record_type,title,description,status,created_at')
      .eq('user_id',user.id).order('created_at',{ascending:false});
    if(response.error)throw response.error;
    if(out.disabled)return;
    status.textContent=response.data.length?'Informations partagées par V Dépannage':'Aucune information partagée pour le moment. Pour vérifier une demande, contactez-nous.';
    for(const row of response.data){
      const article=document.createElement('article');
      for(const field of ['title','record_type','description','status']){
        if(!row[field])continue;
        const el=document.createElement(field==='title'?'h2':'p');
        el.textContent=row[field];
        article.append(el);
      }
      records.append(article);
    }
  }catch{status.textContent='Suivi indisponible. Rechargez la page ou appelez le 07 84 73 05 25.'}
})();
