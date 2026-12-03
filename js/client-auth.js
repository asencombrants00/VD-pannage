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
      showStatus(error?.message || 'Connexion impossible. Vérifiez vos identifiants.', true);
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
      showStatus('Votre demande de création de compte a été prise en compte. Consultez votre boîte e-mail pour confirmer votre adresse avant de vous connecter.');
      signupForm.reset();
      showMode('login');
    } catch (error) {
      showStatus(error?.message || 'La création du compte a échoué. Vérifiez les informations saisies.', true);
    } finally {
      submit.disabled = false;
      submit.innerHTML = 'Créer mon compte <span aria-hidden="true">→</span>';
    }
  });

  resetButton?.addEventListener('click', async () => {
    const email = document.getElementById('client-email').value.trim();
    if (!email) return showStatus('Saisissez d’abord votre adresse e-mail pour recevoir un lien de réinitialisation.', true);
    try {
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/espace-client.html` });
      if (error) throw error;
      showStatus('Si cette adresse possède un compte, un lien de réinitialisation vient d’être envoyé.');
    } catch (error) {
      showStatus(error?.message || 'Impossible d’envoyer le lien pour le moment.', true);
    }
  });
})();