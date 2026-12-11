/* Lemon Shake · Herramientas — JS mínimo en vanilla.
   - Tema claro/oscuro recordado en localStorage (misma clave que lemonshake.shop)
   - Filtro de categorías del catálogo (data-cat)
   - Menú móvil, revelado al hacer scroll y copia de enlaces de afiliado
   Los enlaces de afiliado se centralizan en window.LS_AFFILIATE. */
(function () {
  'use strict';

  /* ---------- 1. Afiliado: enlace de la tienda en Mercado Libre ---------- */
  var LS = (window.LS_AFFILIATE = window.LS_AFFILIATE || {});
  LS.store = LS.store || 'https://www.mercadolibre.com.co/social/lemonshake?matt_word=lemonshake&matt_tool=39098679&forceInApp=true';
  LS.disclosure = 'Enlaces de afiliado: si compras desde aquí, Lemon Shake recibe una comisión de Mercado Libre sin coste extra para ti. El precio y la disponibilidad los define el vendedor en Mercado Libre.';

  /* ---------- 2. Tema claro / oscuro ---------- */
  var root = document.documentElement;
  var KEY = 'jh-theme';
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'dark' ? '#0A0A0C' : '#F4F4F0');
    document.querySelectorAll('.theme-toggle').forEach(function (b) {
      b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      b.setAttribute('aria-label', t === 'dark' ? 'Activar tema claro' : 'Activar tema oscuro');
    });
  }
  var current = root.getAttribute('data-theme');
  if (current !== 'light' && current !== 'dark') {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    current = (saved === 'light' || saved === 'dark') ? saved : 'dark';
  }
  applyTheme(current);
  document.querySelectorAll('.theme-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
    });
  });

  /* ---------- 3. Menú móvil ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var drawer = document.getElementById('mobile-drawer');
  var overlay = document.getElementById('drawer-overlay');
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    if (overlay) overlay.classList.remove('open');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
  }
  if (toggle && drawer) {
    toggle.addEventListener('click', function () {
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      if (overlay) overlay.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('no-scroll');
    });
    var closeBtn = drawer.querySelector('.drawer-close');
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (overlay) overlay.addEventListener('click', closeDrawer);
    drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeDrawer); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
  }

  /* ---------- 4. Filtro del catálogo (chips) ---------- */
  var chips = document.querySelectorAll('[data-filter]');
  var cards = document.querySelectorAll('[data-cat-item]');
  var blocks = document.querySelectorAll('[data-block]');
  var countEl = document.getElementById('cat-count');
  if (chips.length && cards.length) {
    var total = cards.length;
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var cat = chip.getAttribute('data-filter');
        var shown = 0;
        chips.forEach(function (c) {
          c.classList.toggle('is-active', c === chip);
          c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
        });
        cards.forEach(function (card) {
          var ok = cat === 'todo' || card.getAttribute('data-cat-item') === cat;
          card.toggleAttribute('hidden', !ok);
          card.style.display = ok ? '' : 'none';
          if (ok) shown++;
        });
        blocks.forEach(function (b) {
          var on = cat === 'todo' || b.getAttribute('data-block') === cat;
          b.hidden = !on;
          b.style.display = on ? '' : 'none';
        });
        if (countEl) countEl.textContent = String(shown).padStart(2, '0') + ' productos';
        // si se filtra, sube al inicio del listado
        if (cat !== 'todo') {
          var first = document.querySelector('[data-block]:not([hidden])');
          if (first) first.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ---------- 5. Revelado progresivo ---------- */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced && 'IntersectionObserver' in window) {
    var els = document.querySelectorAll('.reveal');
    if (els.length) {
      // estado inicial oculto solo si hay JS (evita contenido invisible sin scripts)
      els.forEach(function (el) { el.classList.add('is-out'); });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-out');
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      els.forEach(function (el) { io.observe(el); });
    }
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- 6. Año del pie ---------- */
  var d = new Date();
  var month = '';
  try { month = new Intl.DateTimeFormat('es-CO', { month: 'long' }).format(d); } catch (e) {}
  if (month) month = month.charAt(0).toUpperCase() + month.slice(1);
  document.querySelectorAll('.ft-year').forEach(function (el) { el.textContent = String(d.getFullYear()); });
  document.querySelectorAll('.ft-month').forEach(function (el) { if (month) el.textContent = month; });

  /* ---------- 7. Copiar enlace de afiliado ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function () {
        btn.textContent = 'Enlace copiado ✓';
        setTimeout(function () { btn.textContent = 'Copiar enlace'; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(done);
      } else { done(); }
    });
  });

  /* ---------- 8. Galería de la ficha de producto ---------- */
  var thumbs = document.querySelectorAll('.pdp-thumbs button');
  var mainImg = document.getElementById('pdp-main-img');
  if (thumbs.length && mainImg) {
    thumbs.forEach(function (t) {
      t.addEventListener('click', function () {
        thumbs.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        t.setAttribute('aria-pressed', 'true');
        mainImg.src = t.getAttribute('data-src');
        mainImg.alt = t.getAttribute('data-alt') || mainImg.alt;
      });
    });
  }
})();
