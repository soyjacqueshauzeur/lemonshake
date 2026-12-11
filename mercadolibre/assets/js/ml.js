/* Lemon Shake · Mercado Libre — JS del índice de categorías.
   - Tema claro / oscuro (misma clave que la tienda: 'jh-theme')
   - Año y mes del pie
   Funciona también al abrir el archivo en local (file://). */
(function () {
  'use strict';

  /* ---------- 1. Tema claro / oscuro ---------- */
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
    if (saved === 'light' || saved === 'dark') {
      current = saved;
    } else {
      var h = new Date().getHours();
      current = (h >= 4 && h < 18) ? 'light' : 'dark';
    }
  }
  applyTheme(current);

  document.querySelectorAll('.theme-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
    });
  });

  /* ---------- 2. Año y mes del pie ---------- */
  var d = new Date();
  var meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto',
               'septiembre','octubre','noviembre','diciembre'];
  document.querySelectorAll('.ft-year').forEach(function (el) { el.textContent = String(d.getFullYear()); });
  document.querySelectorAll('.ft-month').forEach(function (el) { el.textContent = meses[d.getMonth()]; });
})();
