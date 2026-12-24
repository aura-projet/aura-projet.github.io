/* AURA · langue, thème, menu mobile et adresse de support. Rien n'est envoyé.
   Le français est dans la page. L'anglais est à côté : data-en pour le contenu,
   data-en-<attribut> pour un attribut (aria-label, alt, title, content…). */
(function () {
  'use strict';
  var root = document.documentElement;
  var ATTRS = ['aria-label', 'alt', 'title', 'content', 'placeholder'];
  var lang = 'fr';

  function garder(cle, valeur) { try { localStorage.setItem(cle, valeur); } catch (e) { /* stockage indisponible */ } }
  function lire(cle) { try { return localStorage.getItem(cle); } catch (e) { return null; } }

  function traduire(zone) {
    zone.querySelectorAll('[data-en]').forEach(function (n) {
      if (n._fr === undefined) n._fr = n.innerHTML;
      var texte = lang === 'en' ? n.getAttribute('data-en') : n._fr;
      if (n.innerHTML !== texte) n.innerHTML = texte;
    });
    ATTRS.forEach(function (a) {
      zone.querySelectorAll('[data-en-' + a + ']').forEach(function (n) {
        n._attrs = n._attrs || {};
        if (n._attrs[a] === undefined) n._attrs[a] = n.getAttribute(a) || '';
        n.setAttribute(a, lang === 'en' ? n.getAttribute('data-en-' + a) : n._attrs[a]);
      });
    });
  }

  function clair() { return root.getAttribute('data-theme') === 'light'; }
  function libelles() {
    var en = lang === 'en';
    var versTheme = clair() ? (en ? 'Switch to dark theme' : 'Passer au thème sombre') : (en ? 'Switch to light theme' : 'Passer au thème clair');
    document.querySelectorAll('.outil[data-action="theme"]').forEach(function (b) { b.setAttribute('aria-label', versTheme); b.title = versTheme; });
    document.querySelectorAll('[data-theme-nom]').forEach(function (n) { n.textContent = clair() ? (en ? 'Dark theme' : 'Thème sombre') : (en ? 'Light theme' : 'Thème clair'); });
    document.querySelectorAll('.outil[data-action="langue"]').forEach(function (b) { b.setAttribute('aria-label', en ? 'Passer le site en français' : 'Switch to English'); });
  }

  function mettreLangue(suivante, memoriser) {
    lang = suivante;
    root.lang = lang;
    traduire(document);
    libelles();
    if (memoriser) garder('aura-lang', lang);
    document.dispatchEvent(new CustomEvent('aura:language'));
  }
  function mettreTheme(suivant) {
    if (suivant === 'light') root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
    couleurBarre();
    garder('aura-theme', suivant);
    libelles();
    document.dispatchEvent(new CustomEvent('aura:theme'));
  }
  function couleurBarre() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = clair() ? '#f3f3f7' : '#0d0f14';
  }

  function menuMobile() {
    var bouton = document.getElementById('barre-bouton'), plus = document.getElementById('barre-plus'), voile = document.getElementById('voile');
    if (!bouton || !plus || !voile) return;
    function ouvrir(oui, focus) {
      bouton.setAttribute('aria-expanded', String(oui));
      plus.hidden = !oui;
      voile.hidden = !oui;
      if (focus) bouton.focus();
    }
    bouton.addEventListener('click', function () { ouvrir(plus.hidden, false); });
    voile.addEventListener('click', function () { ouvrir(false, false); });
    plus.addEventListener('click', function (e) { if (e.target.closest('a')) ouvrir(false, false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !plus.hidden) ouvrir(false, true); });
    window.addEventListener('pageshow', function () { ouvrir(false, false); });
  }

  function configuration() {
    fetch('/assets/data/config.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .catch(function () { return {}; })
      .then(function (cfg) {
        window.AURA_CONFIG = cfg || {};
        var mail = window.AURA_CONFIG.supportEmail;
        if (typeof mail === 'string' && /^[^\s@<>?&#]+@[^\s@<>?&#]+\.[^\s@<>?&#]+$/.test(mail)) {
          document.querySelectorAll('[data-config="supportEmail"]').forEach(function (n) {
            var a = document.createElement('a');
            a.href = 'mailto:' + mail; a.textContent = mail;
            n.textContent = ''; n.appendChild(a);
          });
        }
        document.dispatchEvent(new CustomEvent('aura:config', { detail: window.AURA_CONFIG }));
      });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-action]');
    if (!b) return;
    if (b.dataset.action === 'theme') mettreTheme(clair() ? 'dark' : 'light');
    if (b.dataset.action === 'langue') mettreLangue(lang === 'en' ? 'fr' : 'en', true);
  });
  menuMobile();
  couleurBarre();
  configuration();
  if (lire('aura-lang') === 'en') mettreLangue('en', false); else libelles();
})();
