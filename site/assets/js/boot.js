/* AURA · amorçage synchrone : applique le thème et la langue mémorisés avant le
   premier rendu, pour éviter tout clignotement. Chargé en tête, sans defer. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  try {
    var theme = localStorage.getItem('aura-theme');
    if (theme === 'light') root.setAttribute('data-theme', 'light');
    else if (theme === 'dark') root.removeAttribute('data-theme');
  } catch (e) { /* stockage indisponible : on garde le thème sombre par défaut */ }
  try {
    var lang = localStorage.getItem('aura-lang');
    if (/^(en|es|de|it)$/.test(lang)) root.setAttribute('lang', lang);
    // Le dictionnaire part tout de suite : la traduction arrive plus tôt.
    if (/^(es|de|it)$/.test(lang)) {
      window.AURA_DICO_AMORCE = { langue: lang, promesse: fetch('/assets/data/langues/' + lang + '.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }) };
      window.AURA_DICO_AMORCE.promesse.catch(function () { /* géré par preferences.js */ });
    }
  } catch (e) { /* idem : français par défaut */ }
})();
