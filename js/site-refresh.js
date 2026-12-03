(() => {
  'use strict';
  document.documentElement.classList.add('js-ready');

  const welcome = document.querySelector('.welcome-overlay');
  if (welcome) {
    let alreadyEntered = false;
    try { alreadyEntered = sessionStorage.getItem('vd-site-entered') === '1'; } catch (_) {}
    if (!alreadyEntered && !document.documentElement.classList.contains('welcome-active')) document.documentElement.classList.add('welcome-active');

    const enter = document.querySelector('[data-enter-site]');
    const closeWelcome = () => {
      welcome.classList.add('welcome-dismiss');
      try { sessionStorage.setItem('vd-site-entered', '1'); } catch (_) {}
      window.setTimeout(() => {
        document.documentElement.classList.remove('welcome-active');
        welcome.hidden = true;
      }, 580);
    };
    if (enter) enter.addEventListener('click', (event) => {
      event.preventDefault();
      closeWelcome();
    });
  }

  const year = document.querySelectorAll('[data-current-year]');
  year.forEach((node) => { node.textContent = new Date().getFullYear(); });

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }
})();
