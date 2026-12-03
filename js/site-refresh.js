(() => {
  'use strict';
  document.documentElement.classList.add('js-ready');

  const welcome = document.querySelector('.welcome-screen');
  if (welcome) {
    let alreadySeen = false;
    try { alreadySeen = sessionStorage.getItem('vd-welcome-seen') === '1'; } catch (_) {}
    if (alreadySeen) {
      document.documentElement.classList.remove('welcome-active');
      welcome.hidden = true;
    }
    const enter = document.querySelector('[data-enter-site]');
    if (enter) enter.addEventListener('click', () => {
      welcome.classList.add('welcome-dismiss');
      try { sessionStorage.setItem('vd-welcome-seen', '1'); } catch (_) {}
      window.setTimeout(() => {
        document.documentElement.classList.remove('welcome-active');
        welcome.hidden = true;
      }, 440);
    });
  }

  document.querySelectorAll('[data-current-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -24px 0px' });
    items.forEach((item) => observer.observe(item));
  } else {
    items.forEach((item) => item.classList.add('is-visible'));
  }
})();
