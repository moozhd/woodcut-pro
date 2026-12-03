(function () {
  'use strict';
  var root = document.documentElement;
  var articles = Array.from(document.querySelectorAll('article[data-language]'));
  var languages = articles.map(function (article) { return article.dataset.language; });
  var defaults = root.getAttribute('data-default-language') || 'en';
  var aliases = {english:'en', chinese:'zh-Hans', zh:'zh-Hans', 'support-german':'de', 'support-french':'fr', 'support-italian':'it'};
  var current = defaults;
  function normalize(value) {
    if (!value) return null;
    var code = value.replace(/_/g, '-').toLowerCase();
    if (code === 'zh' || /^zh-(hans|cn|sg)(-|$)/.test(code)) return 'zh-Hans';
    if (/^zh-(hant|tw|hk|mo)(-|$)/.test(code)) return 'zh-Hant';
    var exact = languages.find(function (language) { return language.toLowerCase() === code; });
    if (exact) return exact;
    if (code === 'es' || code.indexOf('es-') === 0) {
      return /^es-(mx|us|419)(-|$)/.test(code) ? 'es-MX' : 'es-ES';
    }
    if (code === 'pt' || code.indexOf('pt-') === 0) return 'pt-BR';
    var base = code.split('-')[0];
    return languages.indexOf(base) >= 0 ? base : null;
  }
  function fromHash() {
    var hash;
    try { hash = decodeURIComponent(location.hash.slice(1)); } catch (error) { return null; }
    if (aliases[hash]) return aliases[hash];
    if (languages.indexOf(hash) >= 0) return hash;
    var target = document.getElementById(hash);
    var article = target && target.closest('article[data-language]');
    return article ? article.dataset.language : null;
  }
  function choose() {
    var query = normalize(new URL(location.href).searchParams.get('lang'));
    if (query) return query;
    var hash = fromHash();
    if (hash) return hash;
    // A localized entry URL always opens its named language unless explicitly overridden.
    if (defaults !== 'en') return defaults;
    var saved;
    try { saved = normalize(localStorage.getItem('woodcutLang')); } catch (error) {}
    if (saved) return saved;

    var preferences = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < preferences.length; i++) {
      var language = normalize(preferences[i]);
      if (language) return language;
    }
    return defaults;
  }
  function render(language) {
    current = language;
    root.setAttribute('data-language-ready', 'true');
    articles.forEach(function (article) { article.hidden = article.dataset.language !== language; });
    root.lang = language;
    var selected = articles.find(function (article) { return article.dataset.language === language; });
    document.title = 'WoodCut Pro: Cut List & Layout | ' + selected.dataset.title;
    document.querySelector('meta[name="description"]').setAttribute('content', selected.dataset.description);
    document.getElementById('language-select').value = language;
    document.querySelector('.language-control').hidden = false;
    document.querySelectorAll('[data-ui]').forEach(function (element) {
      element.textContent = selected.dataset[element.dataset.ui];
    });
    document.querySelectorAll('[data-page-link]').forEach(function (link) {
      var url = new URL(link.getAttribute('href'), location.href);
      url.searchParams.set('lang', language);
      link.setAttribute('href', url.pathname + url.search);
      // Relative links also work when the two standalone pages are opened from disk.
      if (location.protocol === 'file:') link.setAttribute('href', url.href);
    });
    try { localStorage.setItem('woodcutLang', language); } catch (error) {}
  }
  document.getElementById('language-select').addEventListener('change', function (event) {
    var language = normalize(event.target.value);
    if (!language || language === current) return;
    var url = new URL(location.href);
    url.searchParams.set('lang', language);
    url.hash = '';
    try { history.pushState(null, '', url.href); }
    catch (error) { location.hash = language; }
    render(language);
  });
  window.addEventListener('popstate', function () { render(choose()); });
  window.addEventListener('hashchange', function () {
    var language = fromHash();
    if (language && language !== current) {
      try {
        var hashURL = new URL(location.href);
        hashURL.searchParams.set('lang', language);
        history.replaceState(null, '', hashURL.href);
      } catch (error) {}
      render(language);
      var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) target.scrollIntoView();
    }
  });
  var initial = choose();
  // Give the first history entry a stable language before preferences change.
  try {
    var initialURL = new URL(location.href);
    initialURL.searchParams.set('lang', initial);
    history.replaceState(null, '', initialURL.href);
  } catch (error) {}
  render(initial);
})();
