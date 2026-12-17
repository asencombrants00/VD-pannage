(() => {
  'use strict';
  const config = window.VD_SUPABASE_CONFIG || {};
  if (!config.url || !config.anonKey || !window.supabase?.createClient) return;

  const getPath = (object, path) => path.split('.').reduce((value, key) => value?.[key], object);
  const client = window.supabase.createClient(config.url, config.anonKey);

  const applyContent = (content) => {
    document.querySelectorAll('[data-cms]').forEach((node) => {
      const value = getPath(content, node.dataset.cms);
      if (typeof value === "string" && value.trim()) node.textContent = value;
    });
    const motion = content?.settings?.motion || 'soft';
    document.documentElement.dataset.vdMotion = ['none', 'soft', 'glow'].includes(motion) ? motion : 'soft';
  };

  const renderGallery = async (content) => {
    const section = document.getElementById('galerie');
    const grid = document.getElementById('vd-gallery-grid');
    if (!section || !grid) return;
    if (content?.settings?.galleryEnabled !== true) {
      section.hidden = true;
      return;
    }
    try {
      const { data, error } = await client.from('vd_gallery_items')
        .select('id,image_url,caption,alt_text')
        .eq('is_published', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });
      if (error || !data?.length) {
        section.hidden = true;
        return;
      }
      grid.replaceChildren();
      data.forEach((item) => {
        const figure = document.createElement('figure');
        figure.className = 'vd-gallery-card';
        const img = document.createElement('img');
        img.loading = 'lazy';
        img.onerror=()=>{figure.remove();if(!grid.children.length)section.hidden=true};
        img.src = item.image_url;
        img.alt = item.alt_text || item.caption || 'Réalisation V Dépannage';
        if(img.alt===item.caption || img.alt.length>140)img.alt='';
        const open=document.createElement('button');
        open.type='button';
        open.setAttribute('aria-label','Agrandir la photo · '+(img.alt||item.caption||'Réalisation').split('\n')[0]);
        open.append(img);
        open.onclick=()=>{
          const dialog=document.createElement('dialog');
          dialog.setAttribute('aria-label','Photo agrandie');
          const close=document.createElement('button');
          close.textContent='Fermer ×';
          close.onclick=()=>dialog.close();
          dialog.onclose=()=>{dialog.remove();open.focus()};
          dialog.append(close,img.cloneNode());
          document.body.append(dialog);
          dialog.showModal();
        };
        figure.append(open);
        if (item.caption || !img.alt) {
          const caption = document.createElement('figcaption');
          caption.textContent = item.caption || item.alt_text;
          figure.append(caption);
        }
        grid.append(figure);
      });
      section.hidden = false;
    } catch (_) {
      section.hidden = true;
    }
  };

  (async () => {
    try {
      const { data, error } = await client.from('vd_site_content').select('content').eq('id', 'main').maybeSingle();
      if (error || !data?.content) return;
      applyContent(data.content);
      await renderGallery(data.content);
    } catch (error) {
      console.warn('Le contenu dynamique V Dépannage n’a pas pu être chargé. Le contenu HTML reste affiché.', error);
    }
  })();
})();
