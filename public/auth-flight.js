/* Voxenlo: short, accessible logo transition for genuine Log in / Sign up navigation. */
(() => {
  'use strict';
  const titles = { '/login': 'Log in', '/signup': 'Sign up' };
  const sessionKey = 'voxenlo:auth-flight:v1';
  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let leaving = false;

  function createOverlay(title, isReveal) {
    const layer = document.createElement('div');
    layer.className = 'vx-auth-flight';
    layer.setAttribute('aria-hidden', 'true');
    const content = document.createElement('div');
    content.className = 'vx-flight-content';
    const orbit = document.createElement('div');
    orbit.className = 'vx-flight-orbit';
    const ring = document.createElement('div');
    ring.className = 'vx-flight-ring';
    const bubble = document.createElement('div');
    bubble.className = 'vx-flight-bubble';
    const logo = document.createElement('img');
    logo.src = '/brand-mark.png';
    logo.alt = '';
    logo.width = 79;
    logo.height = 79;
    bubble.append(logo);
    orbit.append(ring, bubble);
    const kicker = document.createElement('p');
    kicker.className = 'vx-flight-kicker';
    kicker.textContent = 'VOXENLO';
    const headline = document.createElement('strong');
    headline.className = 'vx-flight-title';
    headline.textContent = title;
    const supporting = document.createElement('p');
    supporting.className = 'vx-flight-subtitle';
    supporting.textContent = title === 'Log in' ? 'Welcome back.' : 'Your business. Smarter.';
    content.append(orbit, kicker, headline, supporting);
    layer.append(content);
    const source = document.querySelector('.nav-header .brand img, .auth-brand img');
    if (source && !isReveal) {
      const rect = source.getBoundingClientRect();
      layer.style.setProperty('--vx-start-x', (rect.left + rect.width / 2 - innerWidth / 2) + 'px');
      layer.style.setProperty('--vx-start-y', (rect.top + rect.height / 2 - innerHeight / 2) + 'px');
    }
    document.body.append(layer);
    if (isReveal) layer.classList.add('is-revealing');
    return layer;
  }

  // Continue the motion briefly on the destination page, without replaying on reload.
  if (!prefersReduced() && titles[location.pathname]) {
    try {
      const pending = JSON.parse(sessionStorage.getItem(sessionKey) || 'null');
      sessionStorage.removeItem(sessionKey);
      if (pending && pending.path === location.pathname && Date.now() - pending.at < 12000) {
        const layer = createOverlay(titles[location.pathname], true);
        window.setTimeout(() => layer.remove(), 480);
      }
    } catch { /* Navigation still works if session storage is unavailable. */ }
  }

  document.addEventListener('click', (event) => {
    if (leaving || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    let target;
    try { target = new URL(link.href, location.href); } catch { return; }
    if (target.origin !== location.origin || !titles[target.pathname] ||
        (target.pathname === location.pathname && target.search === location.search)) return;
    if (prefersReduced()) return;
    event.preventDefault();
    leaving = true;
    document.body.classList.add('vx-auth-transitioning');
    createOverlay(titles[target.pathname], false);
    try { sessionStorage.setItem(sessionKey, JSON.stringify({ path: target.pathname, at: Date.now() })); } catch {}
    window.setTimeout(() => location.assign(target.href), 870);
  });

  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    leaving = false;
    document.body.classList.remove('vx-auth-transitioning');
    document.querySelectorAll('.vx-auth-flight').forEach(layer => layer.remove());
  });
})();
