/* Vesti — ЛР7. Мобільне меню (aria-expanded, Escape), відступ під шапкою та відкладене завантаження медіа. */
(function () {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-menu-toggle]');
  const nav = document.getElementById('site-navigation');
  if (!header || !toggle || !nav) return;

  const mq = window.matchMedia('(min-width: 1024px)');

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    nav.classList.toggle('hidden', !open);
  }

  function syncOffset() {
    document.documentElement.style.setProperty('--header-offset', header.offsetHeight + 8 + 'px');
  }

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    syncOffset();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  nav.addEventListener('click', (e) => {
    if (e.target.closest('a') && !mq.matches) setOpen(false);
  });

  mq.addEventListener('change', () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Відкрити меню');
    nav.classList.toggle('hidden', !mq.matches);
    syncOffset();
  });

  syncOffset();
  window.addEventListener('resize', syncOffset);
})();


/* Відкладене завантаження відео, карти та погодного віджета: запускається, коли секція наближається до екрана. */
(function () {
  const frames = document.querySelectorAll('iframe[data-src]');

  function loadFrame(f) {
    if (f.dataset.src) { f.src = f.dataset.src; delete f.dataset.src; }
  }

  function loadWeather() {
    if (document.getElementById('weatherwidget-io-js')) return;
    const js = document.createElement('script');
    js.id = 'weatherwidget-io-js';
    js.async = true; // не блокує розбір HTML і відображення сторінки
    js.src = 'https://weatherwidget.io/js/widget.min.js';
    document.body.appendChild(js);
  }

  const weather = document.querySelector('.weatherwidget-io');

  if (!('IntersectionObserver' in window)) {
    frames.forEach(loadFrame);
    if (weather) loadWeather();
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      if (e.target === weather) loadWeather(); else loadFrame(e.target);
      io.unobserve(e.target);
    });
  }, { rootMargin: '400px 0px' });

  frames.forEach((f) => io.observe(f));
  if (weather) io.observe(weather);
})();
