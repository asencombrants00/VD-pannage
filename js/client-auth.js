(() => {
  'use strict';
  const loginForm = document.getElementById('client-login-form');
  const signupForm = document.getElementById('client-signup-form');
  const status = document.getElementById('client-status');
  const resetButton = document.getElementById('client-reset-password');
  const openSignup = document.getElementById('client-open-signup');
  const openLogin = document.getElementById('client-open-login');
  const title = document.getElementById('client-title');
  const intro = document.getElementById('client-intro');
  if (!loginForm || !signupForm || !status) return;

  const config = window.VD_SUPABASE_CONFIG || {};
  const configured = Boolean(config.url && config.anonKey && window.supabase?.createClient);
  let client = null;

  const showStatus = (message, warning = false) => {
    status.textContent = message;
    status.classList.toggle('is-warning', warning);
  };
  const showMode = (mode) => {
    const signup = mode === 'signup';
    loginForm.hidden = signup;
    signupForm.hidden = !signup;
    if (title) title.innerHTML = signup ? 'Créer votre <em>compte.</em>' : 'Connectez-vous à votre <em>espace.</em>';
    if (intro) intro.textContent = signup
      ? 'Créez votre accès personnel pour retrouver les informations mises à votre disposition par V Dépannage.'
      : 'Retrouvez les informations liées à vos demandes et à vos interventions.';
    showStatus(configured
      ? (signup ? 'Renseignez vos informations pour créer votre compte.' : 'Saisissez vos identifiants pour accéder à votre espace.')
      : 'La connexion et la création de compte seront activées après configuration du service sécurisé.', !configured);
  };

  openSignup?.addEventListener('click', () => showMode('signup'));
  openLogin?.addEventListener('click', () => showMode('login'));

  for (const field of document.querySelectorAll('input[type=password]')) {
    const button=document.createElement('button');
    button.type='button';
    button.textContent='Afficher';
    button.setAttribute('aria-controls',field.id);
    button.onclick=()=>{
      field.type=field.type==='password'?'text':'password';
      button.textContent=field.type==='password'?'Afficher':'Masquer';
    };
    field.after(button);
  }
  if (!configured) {
    const blocked = (form) => form?.addEventListener('submit', (event) => {
      event.preventDefault();
      showStatus('L’espace client n’est pas encore raccordé à son service sécurisé. Vos identifiants ne sont pas envoyés ni enregistrés. Contactez V Dépannage pour le suivi de votre demande.', true);
    });
    blocked(loginForm);
    blocked(signupForm);
    resetButton?.addEventListener('click', () => showStatus('La récupération du mot de passe sera disponible après activation de la connexion sécurisée.', true));
    showMode('login');
    return;
  }

  client = window.supabase.createClient(config.url, config.anonKey);
  showMode('login');

  const recovery=document.querySelector('#recovery');
  client.auth.onAuthStateChange(event=>{
    if(event!=='PASSWORD_RECOVERY')return;
    loginForm.hidden=signupForm.hidden=true;
    recovery.hidden=false;
    title.textContent='Nouveau mot de passe';
    intro.textContent='';
    showStatus('Choisissez au moins 8 caractères.');
    document.querySelector('#newpass').focus();
  });
  recovery.onsubmit=async event=>{
    event.preventDefault();
    const save=recovery.querySelector('.btn');
    save.disabled=true;
    showStatus('Enregistrement…');
    try{
      const {error}=await client.auth.updateUser({password:document.querySelector('#newpass').value});
      if(error)throw error;
      location.replace('client-dashboard.html');
    }catch{showStatus('Modification impossible. Vérifiez le mot de passe ou demandez un nouveau lien.',true)}
    finally{save.disabled=false}
  };
  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = document.getElementById('client-email').value.trim();
    const password = document.getElementById('client-password').value;
    const submit = loginForm.querySelector('button[type="submit"]');
    if (!email || !password) return showStatus('Veuillez renseigner votre adresse e-mail et votre mot de passe.', true);
    submit.disabled = true;
    submit.textContent = 'Connexion…';
    showStatus('Vérification de vos identifiants…');
    try {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      window.location.href = 'client-dashboard.html';
    } catch (error) {
      showStatus('Connexion impossible. Vérifiez vos identifiants.', true);
      submit.disabled = false;
      submit.innerHTML = 'Se connecter <span aria-hidden="true">→</span>';
    }
  });

  signupForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-password-confirm').value;
    const submit = signupForm.querySelector('button[type="submit"]');
    if (!name || !email || !password || !confirm) return showStatus('Veuillez compléter tous les champs.', true);
    if (password.length < 8) return showStatus('Choisissez un mot de passe d’au moins 8 caractères.', true);
    if (password !== confirm) return showStatus('Les deux mots de passe ne correspondent pas.', true);
    submit.disabled = true;
    submit.textContent = 'Création du compte…';
    showStatus('Création de votre compte…');
    try {
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
          emailRedirectTo: `${window.location.origin}/espace-client.html`
        }
      });
      if (error) throw error;
      if (data?.session) {
        window.location.href = 'client-dashboard.html';
        return;
      }
      signupForm.reset();
      showMode('login');
      showStatus('Votre demande de création de compte a été prise en compte. Consultez votre boîte e-mail pour confirmer votre adresse avant de vous connecter.');
    } catch (error) {
      showStatus('La création du compte a échoué. Vérifiez les informations saisies.', true);
    } finally {
      submit.disabled = false;
      submit.innerHTML = 'Créer mon compte <span aria-hidden="true">→</span>';
    }
  });

  resetButton?.addEventListener('click', async () => {
    const email = document.getElementById('client-email').value.trim();
    if (!email) return showStatus('Saisissez d’abord votre adresse e-mail pour recevoir un lien de réinitialisation.', true);
    if(!document.getElementById('client-email').reportValidity())return;
    resetButton.disabled=true;
    showStatus('Envoi du lien…');
    try {
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/espace-client.html` });
      if (error) throw error;
      showStatus('Si cette adresse possède un compte, un lien de réinitialisation vient d’être envoyé.');
    } catch (error) {
      showStatus('Impossible d’envoyer le lien pour le moment.', true);
    }finally{resetButton.disabled=false}
  });
})();