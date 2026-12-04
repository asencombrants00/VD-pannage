/* Décorations saisonnières automatiques V Dépannage.
   Choix facultatif : localStorage.setItem('vd-season-decoration', 'christmas'|'winter'|'spring'|'summer'|'autumn'|'none'|'auto') */
(() => {
  'use strict';
  if (document.getElementById('vd-seasonal-decor')) return;

  const valid = ['auto', 'spring', 'summer', 'autumn', 'winter', 'christmas', 'none'];
  let preference = 'auto';
  try {
    const stored = localStorage.getItem('vd-season-decoration');
    if (valid.includes(stored)) preference = stored;
  } catch (_) {}

  const month = new Date().getMonth(); // 0 = janvier
  let season = preference;
  if (season === 'auto') {
    if (month >= 2 && month <= 4) season = 'spring';
    else if (month >= 5 && month <= 7) season = 'summer';
    else if (month >= 8 && month <= 10) season = 'autumn';
    else season = month === 11 ? 'christmas' : 'winter';
  }
  if (season === 'none') return;

  const symbols = {
    spring: ['🌸', '🌼', '🌷', '🌺'],
    summer: ['☀️', '🌻', '✨'],
    autumn: ['🍂', '🍁', '🍃'],
    winter: ['❄', '❅', '❆'],
    christmas: ['❄', '❅', '✨', '⭐']
  };
  const layer = document.createElement('div');
  layer.id = 'vd-seasonal-decor';
  layer.className = `vd-season-${season}`;
  layer.setAttribute('aria-hidden', 'true');

  if (season === 'christmas') {
    const garland = document.createElement('div');
    garland.className = 'vd-season-garland';
    layer.appendChild(garland);
  }

  const count = season === 'summer' ? 8 : 13;
  const choices = symbols[season] || symbols.winter;
  for (let i = 0; i < count; i++) {
    const particle = document.createElement('span');
    particle.className = 'vd-season-particle';
    particle.textContent = choices[i % choices.length];
    particle.style.setProperty('--x', `${(i * 37 + 7) % 100}%`);
    particle.style.setProperty('--size', `${season === 'winter' || season === 'christmas' ? 12 + (i % 4) * 3 : 15 + (i % 3) * 3}px`);
    particle.style.setProperty('--duration', `${season === 'summer' ? 18 + (i % 7) * 2 : 13 + (i % 8) * 2}s`);
    particle.style.setProperty('--delay', `${-((i * 2.7) % 19)}s`);
    particle.style.setProperty('--opacity', `${season === 'winter' || season === 'christmas' ? .42 + (i % 4) * .1 : .35 + (i % 4) * .1}`);
    layer.appendChild(particle);
  }
  document.body.appendChild(layer);
})();
