/* AURA · langue, thème, menu mobile et adresse de support. Rien n'est envoyé.
   Le français est dans la page. L'anglais est à côté : data-en pour le contenu,
   data-en-<attribut> pour un attribut (aria-label, alt, title, content…).
   L'espagnol, l'allemand et l'italien sont dans assets/data/langues/<code>.json,
   rangés par texte anglais. Un texte absent du fichier s'affiche en anglais. */
(function () {
  'use strict';
  var root = document.documentElement;
  var ATTRS = ['aria-label', 'alt', 'title', 'content', 'placeholder'];
  var LANGUES = ['fr', 'en', 'es', 'de', 'it'];
  var lang = 'fr';
  var textes = {};

  function garder(cle, valeur) { try { localStorage.setItem(cle, valeur); } catch (e) { /* stockage indisponible */ } }
  function lire(cle) { try { return localStorage.getItem(cle); } catch (e) { return null; } }

  function dire(anglais) { return lang === 'en' ? anglais : (textes[anglais] || anglais); }

  function traduire(zone) {
    zone.querySelectorAll('[data-en]').forEach(function (n) {
      if (n._fr === undefined) n._fr = n.innerHTML;
      var texte = lang === 'fr' ? n._fr : dire(n.getAttribute('data-en'));
      if (n.innerHTML !== texte) n.innerHTML = texte;
    });
    ATTRS.forEach(function (a) {
      zone.querySelectorAll('[data-en-' + a + ']').forEach(function (n) {
        n._attrs = n._attrs || {};
        if (n._attrs[a] === undefined) n._attrs[a] = n.getAttribute(a) || '';
        n.setAttribute(a, lang === 'fr' ? n._attrs[a] : dire(n.getAttribute('data-en-' + a)));
      });
    });
  }

  function clair() { return root.getAttribute('data-theme') === 'light'; }
  function libelles() {
    var versTheme = clair()
      ? (lang === 'fr' ? 'Passer au thème sombre' : dire('Switch to dark theme'))
      : (lang === 'fr' ? 'Passer au thème clair' : dire('Switch to light theme'));
    document.querySelectorAll('.outil[data-action="theme"]').forEach(function (b) { b.setAttribute('aria-label', versTheme); b.title = versTheme; });
    document.querySelectorAll('[data-langue]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.langue === lang)); });
  }

  function appliquer(suivante, memoriser) {
    lang = suivante;
    root.lang = lang;
    traduire(document);
    libelles();
    if (memoriser) garder('aura-lang', lang);
    document.dispatchEvent(new CustomEvent('aura:language'));
  }
  var demande = 0;
  function mettreLangue(suivante, memoriser) {
    var numero = ++demande;
    if (suivante === 'fr' || suivante === 'en') { appliquer(suivante, memoriser); return; }
    // boot.js a pu lancer le chargement avant l'affichage de la page.
    var amorce = window.AURA_DICO_AMORCE;
    var charge = amorce && amorce.langue === suivante ? amorce.promesse : fetch('/assets/data/langues/' + suivante + '.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    window.AURA_DICO_AMORCE = null;
    charge.then(function (contenu) {
      if (numero !== demande) return;
      textes = contenu;
      window.AURA_DICO = { langue: suivante, textes: contenu };
      appliquer(suivante, memoriser);
    }).catch(function () { if (numero === demande) appliquer(lang, false); });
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

  /* Menu « Plus » : la barre grandit, le reste de la page passe en gris et flou. */
  function menuMobile() {
    var barre = document.getElementById('barre'), bouton = document.getElementById('barre-bouton'), plus = document.getElementById('barre-plus'), voile = document.getElementById('voile');
    if (!barre || !bouton || !plus || !voile) return;
    var reste = ['tete', 'contenu'].map(function (id) { return document.getElementById(id); }).concat(document.querySelector('.pied'));
    var ouvert = false;
    function ouvrir(oui, focus) {
      ouvert = oui;
      bouton.setAttribute('aria-expanded', String(oui));
      barre.toggleAttribute('data-ouvert', oui);
      voile.toggleAttribute('data-visible', oui);
      plus.inert = !oui;
      reste.forEach(function (n) { if (n) n.inert = oui; });
      if (focus) bouton.focus();
    }
    bouton.addEventListener('click', function () { ouvrir(!ouvert, false); });
    voile.addEventListener('click', function () { ouvrir(false, false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ouvert) ouvrir(false, true); });
    window.addEventListener('pageshow', function () { ouvrir(false, false); });
    // En passant en grand écran, la barre disparaît : la page ne doit pas rester bloquée.
    window.matchMedia('(min-width: 861px)').addEventListener('change', function () { ouvrir(false, false); });
  }

  function menuLangues() {
    var zone = document.getElementById('langues'), bouton = document.getElementById('langues-bouton'), menu = document.getElementById('langues-menu');
    if (!zone || !bouton || !menu) return;
    var choix = Array.prototype.slice.call(menu.querySelectorAll('[data-langue]'));
    function ouvrir(oui) { menu.hidden = !oui; bouton.setAttribute('aria-expanded', String(oui)); }
    bouton.addEventListener('click', function () { ouvrir(menu.hidden); });
    menu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-langue]');
      if (!b) return;
      mettreLangue(b.dataset.langue, true);
      ouvrir(false);
      bouton.focus({ preventScroll: true });
    });
    zone.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { ouvrir(false); bouton.focus(); return; }
      var pas = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
      if (!pas) return;
      e.preventDefault();
      if (menu.hidden) ouvrir(true);
      var i = choix.indexOf(document.activeElement);
      choix[i < 0 ? (pas > 0 ? 0 : choix.length - 1) : (i + pas + choix.length) % choix.length].focus();
    });
    document.addEventListener('click', function (e) { if (!zone.contains(e.target)) ouvrir(false); });
    zone.addEventListener('focusout', function (e) { if (e.relatedTarget && !zone.contains(e.relatedTarget)) ouvrir(false); });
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
  });
  menuMobile();
  menuLangues();
  couleurBarre();
  configuration();
  var gardee = lire('aura-lang');
  if (gardee !== 'fr' && LANGUES.indexOf(gardee) > 0) mettreLangue(gardee, false); else libelles();
})();
