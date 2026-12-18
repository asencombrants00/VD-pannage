(() => {
  'use strict';

  const ADMIN_EMAIL = 'v.depannage@protonmail.com'; // Adresse autorisée côté serveur également.
  const config = window.VD_SUPABASE_CONFIG || {};
  const authPanel = document.getElementById('admin-auth-panel');
  const dashboard = document.getElementById('admin-dashboard');
  const statusBox = document.getElementById('admin-status');
  const dashboardStatus = document.getElementById('admin-dashboard-status');
  const loginForm = document.getElementById('admin-login-form');
  const codeForm = document.getElementById('admin-code-form');
  const contentForm = document.getElementById('admin-content-form');
  const settingsSave = document.getElementById('admin-save-settings');
  const galleryForm = document.getElementById('admin-gallery-form');
  const signoutButton = document.getElementById('admin-signout');

  let client = null;
  let content = {};
  let gallery = [];

  const setStatus = (element, message, kind = '') => {
    if (!element) return;
    element.textContent = message;
    element.classList.remove('is-error', 'is-success');
    if (kind) element.classList.add(`is-${kind}`);
  };

  const setPath = (object, path, value) => {
    const parts = path.split('.');
    let target = object;
    for (const part of parts.slice(0, -1)) {
      if (!target[part] || typeof target[part] !== 'object') target[part] = {};
      target = target[part];
    }
    target[parts[parts.length - 1]] = value;
  };

  const getPath = (object, path) => path.split('.').reduce((value, part) => value?.[part], object);

  const showLogin = () => {
    dashboard.hidden = true;
    authPanel.hidden = false;
    loginForm.hidden = false;
    codeForm.hidden = true;
  };

  const showCode = () => {
    dashboard.hidden = true;
    authPanel.hidden = false;
    loginForm.hidden = true;
    codeForm.hidden = false;
    document.getElementById('admin-code')?.focus();
  };

  const showDashboard = () => {
    authPanel.hidden = true;
    dashboard.hidden = false;
  };

  const callOtp = async (action, code = '') => {
    const body = { action };
    if (code) body.code = code;
    const { data, error } = await client.functions.invoke('admin-otp', { body });
    if (error) throw new Error(data?.error || error.message || 'La vérification sécurisée a échoué.');
    if (!data?.ok) throw new Error(data?.error || 'La vérification sécurisée a échoué.');
    return data;
  };

  const requestEmailCode = async () => {
    setStatus(statusBox, 'Envoi du code de sécurité à votre adresse administrateur…');
    await callOtp('start');
    showCode();
    setStatus(statusBox, 'Un code à 6 chiffres vient d’être envoyé à votre adresse e-mail administrateur. Il expire après quelques minutes.', 'success');
  };

  const fillForm = (data) => {
    content = data || {};
    document.querySelectorAll('[data-content-field]').forEach((field) => {
      const value = getPath(content, field.dataset.contentField);
      field.value = typeof value === 'string' ? value : '';
    });
    document.getElementById('admin-motion').value = content.settings?.motion || 'soft';
    document.getElementById('admin-gallery-enabled').checked = content.settings?.galleryEnabled === true;
  };

  const collectForm = () => {
    const next = JSON.parse(JSON.stringify(content || {}));
    document.querySelectorAll('[data-content-field]').forEach((field) => {
      setPath(next, field.dataset.contentField, field.value.trim());
    });
    if (!next.settings) next.settings = {};
    next.settings.motion = document.getElementById('admin-motion').value;
    next.settings.galleryEnabled = document.getElementById('admin-gallery-enabled').checked;
    return next;
  };

  let revision = null;
  let writing = false;

  // Toute modification conserve les autres champs et vérifie la version chargée.
  async function commitContent(next) {
    if (!revision) throw new Error('Contenu indisponible. Rechargez la page.');
    if (writing) throw new Error('Enregistrement en cours. Patientez avant de réessayer.');
    writing = true;
    try {
      const updated_at = new Date(Math.max(Date.now(), Date.parse(revision) + 1)).toISOString();
      const { data, error } = await client.from('vd_site_content')
        .update({ content: next, updated_at })
        .eq('id', 'main').eq('updated_at', revision)
        .select('content,updated_at').maybeSingle();
      if (error) throw new Error('Publication non confirmée. Vérifiez la connexion et votre session administrateur.');
      if (!data?.updated_at || !data.content) throw new Error('Session expirée ou site modifié depuis un autre onglet. Rechargez la page.');
      revision = data.updated_at;
      content = data.content;
    } finally {
      writing = false;
    }
  }

  async function publishBanner(banner) {
    const next = { ...content, settings: { ...content.settings, banner } };
    await commitContent(next);
    if (content.settings?.banner !== banner) throw new Error('Bannière non confirmée. Rechargez la page.');
  }

  const loadContent = async () => {
    revision = null;
    const { data, error } = await client.from('vd_site_content').select('content,updated_at').eq('id', 'main').maybeSingle();
    if (error || !data?.updated_at || !data.content) {
      window.VDBanners?.unavailable();
      throw error || new Error('Contenu du site indisponible.');
    }
    revision = data.updated_at;
    fillForm(data.content);
    window.VDBanners?.load(data.content.settings, publishBanner);
  };

  const safeText = (value) => String(value || '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  const renderGallery = () => {
    const container = document.getElementById('admin-gallery-list');
    container.replaceChildren();
    if (!gallery.length) {
      const empty = document.createElement('p');
      empty.className = 'vd-admin-footnote';
      empty.textContent = 'Aucune photo dans la galerie pour le moment.';
      container.append(empty);
      return;
    }
    gallery.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'vd-admin-gallery-item';
      const img = document.createElement('img');
      img.src = item.image_url;
      img.alt = item.alt_text || '';
      const body = document.createElement('div');
      body.className = 'vd-admin-gallery-item-body';
      const caption = document.createElement('p');
      caption.textContent = item.caption || item.alt_text || 'Photo de galerie';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Supprimer';
      remove.addEventListener('click', () => deleteGalleryItem(item));
      body.append(caption, remove);
      card.append(img, body);
      container.append(card);
    });
  };

  const loadGallery = async () => {
    const { data, error } = await client.from('vd_gallery_items')
      .select('id,image_path,image_url,caption,alt_text,sort_order,is_published')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (error) throw error;
    gallery = data || [];
    renderGallery();
  };

  const loadDashboardData = async () => {
    setStatus(dashboardStatus, 'Chargement du contenu du site…');
    await Promise.all([loadContent(), loadGallery()]);
    setStatus(dashboardStatus, 'Espace administrateur connecté. Les changements seront publiés après enregistrement.', 'success');
  };

  const verifyCurrentSession = async () => {
    const { data } = await client.auth.getSession();
    const session = data?.session;
    if (!session || (session.user?.email || '').toLowerCase() !== ADMIN_EMAIL) return false;
    try {
      const result = await callOtp('status');
      if (!result.verified) return false;
      showDashboard();
      await loadDashboardData();
      return true;
    } catch (_) {
      return false;
    }
  };

  const saveContent = async (event) => {
    event?.preventDefault();
    await commitContent(collectForm());
    setStatus(dashboardStatus, 'Modifications enregistrées.', 'success');
  };

  const saveSettings = async () => saveContent();

  const uploadGalleryImage = async (event) => {
    event.preventDefault();
    const fileInput = document.getElementById('gallery-file');
    const file = fileInput.files?.[0];
    const caption = document.getElementById('gallery-caption').value.trim();
    const altText = document.getElementById('gallery-alt').value.trim();
    if (!file) throw new Error('Choisissez une image.');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Format non accepté. Utilisez JPG, PNG ou WEBP.');
    if (file.size > 8 * 1024 * 1024) throw new Error('La photo dépasse 8 Mo.');
    if (!altText) throw new Error('Ajoutez une courte description de la photo.');

    const safeName = file.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
    const imagePath = `${crypto.randomUUID()}-${safeName || 'photo'}`;
    setStatus(dashboardStatus, 'Envoi de la photo…');
    const { error: uploadError } = await client.storage.from('vd-gallery').upload(imagePath, file, {
      cacheControl: '3600', upsert: false, contentType: file.type
    });
    if (uploadError) throw uploadError;
    const { data: publicUrl } = client.storage.from('vd-gallery').getPublicUrl(imagePath);
    const { error: insertError } = await client.from('vd_gallery_items').insert({
      image_path: imagePath,
      image_url: publicUrl.publicUrl,
      caption: [caption,...Array.from(galleryForm.querySelectorAll('[data-detail]'))
        .filter(f=>f.value.trim()).map(f=>f.labels[0].textContent+' — '+f.value.trim())].join('\n'),
      alt_text: altText,
      is_published: true
    });
    if (insertError) {
      await client.storage.from('vd-gallery').remove([imagePath]);
      throw insertError;
    }
    galleryForm.reset();
    await loadGallery();
    setStatus(dashboardStatus, 'Photo ajoutée à la galerie.', 'success');
  };

  const deleteGalleryItem = async (item) => {
    if (!window.confirm('Supprimer cette photo de la galerie ?')) return;
    setStatus(dashboardStatus, 'Suppression de la photo…');
    const { error: rowError } = await client.from('vd_gallery_items').delete().eq('id', item.id);
    if (rowError) throw rowError;
    if (item.image_path) {
      const { error: storageError } = await client.storage.from('vd-gallery').remove([item.image_path]);
      if (storageError) console.warn('La ligne a été supprimée, mais le fichier doit être contrôlé dans le stockage.', storageError);
    }
    await loadGallery();
    setStatus(dashboardStatus, 'Photo supprimée.', 'success');
  };

  if (!config.url || !config.anonKey || !window.supabase?.createClient) {
    setStatus(statusBox, 'La connexion Supabase n’est pas encore configurée. Aucun mot de passe ne sera envoyé depuis cette page.', 'error');
    loginForm.querySelector('button[type="submit"]').disabled = true;
    return;
  }

  client = window.supabase.createClient(config.url, config.anonKey);

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = document.getElementById('admin-email').value.trim().toLowerCase();
    const password = document.getElementById('admin-password').value;
    const button = loginForm.querySelector('button[type="submit"]');
    if (!email || !password) return setStatus(statusBox, 'Renseignez votre e-mail et votre mot de passe.', 'error');
    button.disabled = true;
    button.textContent = 'Vérification…';
    try {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw new Error('Identifiants incorrects ou compte non activé.');
      if ((data.user?.email || '').toLowerCase() !== ADMIN_EMAIL) {
        await client.auth.signOut();
        throw new Error('Cette adresse ne dispose pas des droits administrateur.');
      }
      await requestEmailCode();
    } catch (error) {
      setStatus(statusBox, error.message || 'Connexion impossible.', 'error');
      button.disabled = false;
      button.textContent = 'Continuer →';
    }
  });

  codeForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const code = document.getElementById('admin-code').value.trim();
    const button = codeForm.querySelector('button[type="submit"]');
    if (!/^\d{6}$/.test(code)) return setStatus(statusBox, 'Saisissez le code à 6 chiffres reçu par e-mail.', 'error');
    button.disabled = true;
    button.textContent = 'Vérification…';
    try {
      await callOtp('verify', code);
      showDashboard();
      await loadDashboardData();
    } catch (error) {
      setStatus(statusBox, error.message || 'Code incorrect ou expiré.', 'error');
    } finally {
      button.disabled = false;
      button.textContent = 'Vérifier le code →';
    }
  });

  document.getElementById('admin-resend-code').addEventListener('click', async () => {
    try { await requestEmailCode(); }
    catch (error) { setStatus(statusBox, error.message || 'Impossible de renvoyer le code.', 'error'); }
  });

  contentForm.addEventListener('submit', async (event) => {
    try { await saveContent(event); }
    catch (error) { setStatus(dashboardStatus, error.message || 'Enregistrement impossible.', 'error'); }
  });

  settingsSave.addEventListener('click', async () => {
    try { await saveSettings(); }
    catch (error) { setStatus(dashboardStatus, error.message || 'Enregistrement impossible.', 'error'); }
  });

  galleryForm.addEventListener('submit', async (event) => {
    const button = galleryForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try { await uploadGalleryImage(event); }
    catch (error) { setStatus(dashboardStatus, error.message || 'Ajout impossible.', 'error'); }
    finally { button.disabled = false; }
  });

  signoutButton.addEventListener('click', async () => {
    await client.auth.signOut();
    window.location.reload();
  });

  verifyCurrentSession().then((verified) => {
    if (!verified) {
      client.auth.getSession().then(({ data }) => {
        const session = data?.session;
        if (session && (session.user?.email || '').toLowerCase() === ADMIN_EMAIL) {
          requestEmailCode().catch((error) => setStatus(statusBox, error.message || 'Impossible d’envoyer le code.', 'error'));
        } else {
          showLogin();
        }
      });
    }
  });
})();
