/* Global UI: bilingual switch, mobile nav, lightbox */
(function () {
  var KEY = 'fittingx_lang';
  var lang = localStorage.getItem(KEY) || 'en';

  function applyLang(l) {
    lang = (l === 'zh') ? 'zh' : 'en';
    localStorage.setItem(KEY, lang);
    document.documentElement.lang = (lang === 'zh') ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-en][data-zh]').forEach(function (el) {
      var v = el.getAttribute('data-' + lang);
      if (v !== null) el.textContent = v;
    });
    document.querySelectorAll('[data-en-html][data-zh-html]').forEach(function (el) {
      var v = el.getAttribute('data-' + lang + '-html');
      if (v !== null) el.innerHTML = v;
    });
    document.querySelectorAll('.lang-switch button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.lang === lang);
    });
    document.title = document.title; // keep per-page title
    if (typeof window.onLangChange === 'function') window.onLangChange(lang);
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.lang-switch button').forEach(function (b) {
      b.addEventListener('click', function () { applyLang(b.dataset.lang); });
    });
    applyLang(lang);

    var toggle = document.querySelector('.menu-toggle');
    var nav = document.querySelector('.nav');
    if (toggle && nav) toggle.addEventListener('click', function () { nav.classList.toggle('open'); });

    var lb = document.getElementById('lightbox');
    var lbImg = document.getElementById('lightbox-img');
    if (lb && lbImg) {
      document.addEventListener('click', function (e) {
        var img = e.target.closest('[data-zoom]');
        if (img) {
          lbImg.src = img.getAttribute('src') || img.getAttribute('data-zoom');
          lb.classList.add('open');
        } else if (e.target === lb || e.target.closest('.lightbox-close')) {
          lb.classList.remove('open');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') lb.classList.remove('open');
      });
    }

    var searchBtn = document.querySelector('.btn-search');
    if (searchBtn) searchBtn.addEventListener('click', function () {
      window.location.href = this.dataset.base + 'catalog.html#q';
    });
  });

  window.FittingX = { applyLang: applyLang, getLang: function () { return lang; } };
})();
