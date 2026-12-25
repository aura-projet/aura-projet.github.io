# Journal des modifications du site

Toutes les modifications notables du site sont listées ici, de la plus
récente à la plus ancienne. Format inspiré de
[Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

Rubriques : **Ajouté**, **Modifié**, **Corrigé**, **Supprimé**, **Sécurité**.

---

## 2026-12-25 · Pi-hole et Chasing Your Tail

### Ajouté

- Page Le projet : section « Deux outils ajoutés à la sonde ». Elle explique à quoi servent Pi-hole et Chasing Your Tail, avec un exemple fictif et la limite de chacun.
- Les deux outils sont aussi sur l'accueil et dans les licences du comparatif. La FAQ répond à « AURA bloque-t-il les publicités ? ».
- La section précise quels appareils sont filtrés : ceux qui sont connectés au Wi-Fi « AURA » émis par la sonde, sans aucun réglage.
- Pi-hole passe de « Simulé » à « En place » : il tourne sur la sonde et le tableau de bord lit ses chiffres.
- README en anglais et en français (`README.fr.md`), avec deux schémas et des captures du site dans `docs/captures/`.

### Corrigé

- Accueil : l'étiquette « Sonde Wi-Fi » sortait de l'écran en anglais, en espagnol et en italien entre 1100 et 1400 px de large.

### Modifié

- Page Le projet, « Qui fait tourner quoi » : Pi-hole apparaît sur le Raspberry Pi, en cours d'installation.

## 2026-12-24 · Pare-feu contrôlé

### Modifié

- Page Sécurité : « Pare-feu du serveur » passe de « En cours » à « En place », après lecture des règles sur le serveur.

## 2026-12-24 · Attente du formulaire

### Corrigé

- Idées et support : le formulaire attend deux minutes et demie au lieu d'une, car FormSubmit répond parfois en plus d'une minute. Sans réponse, il écrit que la demande est probablement partie, pour éviter un double envoi.

## 2026-12-24 · Répartition des tâches

### Modifié

- Page Équipe : Mathys a fait le front-end du tableau de bord, Yanis aide sur l'interface, front-end et back-end.

## 2026-12-24 · Démontage du matériel rendu avec Blender

### Modifié

- Le démontage du matériel est maintenant un film de 101 images calculées avec Blender, à partir de la même maquette. Le défilement le fait avancer ou reculer. Les mentions légales précisent que ce ne sont pas des photos.
- La page n'a plus besoin de WebGL ni de three.js.

### Supprimé

- Rotation du matériel au doigt ou à la souris : l'angle de vue est fixé dans les images.

## 2026-12-24 · Démonstration à essayer, photos animées et 3D plus réaliste

### Ajouté

- Démonstration du tableau de bord, à la place des captures. Le visiteur ouvre un appareil, traite une alerte, branche un inconnu ou change la limite de température. Elle a sa propre mise en page sur téléphone. Le code a été écrit pour la vitrine, rien ne vient du vrai dashboard, et les données sont inventées.
- « Comment AURA repère un intrus » : trois photos animées, du Wi-Fi capté à l’alerte sur le téléphone.

### Modifié

- Vue 3D : reflets de studio, grain du plastique, couches d’impression du boîtier, métal brossé et marquages sur les puces.

### Corrigé

- Le démontage 3D ne suivait pas le défilement quand le système réduit les animations. Il change maintenant d’étape en fondu. La liste des étapes tient aussi dans une fenêtre basse.
- Le formulaire abandonnait après 20 secondes, alors que FormSubmit peut en mettre plus de 40. Il attend une minute.

### Supprimé

- Captures du dashboard et leurs onglets.

## 2026-12-24 · Sécurité, demandes en direct et exemples plus clairs

### Ajouté

- Page Sécurité : qui peut entrer, ce que nous gardons, le pare-feu, la disponibilité, et ce qu’il nous reste à faire.
- Services qui tournent sur le Raspberry Pi et sur le serveur, et raison de la carte microSD de 32 Go.
- Comparatif : une illustration de ce que voit chaque outil, avec des logos et des exemples de NAC commerciaux.

### Modifié

- « La même alerte, minute par minute » avance avec le défilement, sans bouton, et chaque étape est mieux expliquée.
- Les demandes partent du formulaire, sans ouvrir la messagerie du visiteur. Elles sont relayées par FormSubmit vers la boîte support.
- Écrans du dashboard : captures d’ordinateur avec une topologie lisible, des appareils de marques connues, la température et l’état du serveur. Elles se déplacent au doigt sur téléphone.

### Corrigé

- Les étiquettes de la photo d’accueil débordaient de leur cadre sur iPhone, et « Sonde Wi-Fi » sortait de l’écran sous 380 px.

## 2026-12-24 · Téléphone, cinq langues et matériel au défilement

### Ajouté

- Espagnol, allemand et italien, avec un drapeau et une liste pour choisir la langue. `npm run langues` vérifie qu’aucun texte ne manque.
- Vue 3D pilotée par le défilement : descendre ouvre le Raspberry Pi, l’antenne, l’alimentation et le serveur, et nomme leurs pièces. Remonter referme tout.
- Photos réalistes d’un switch et d’un serveur, générées par IA et signalées dans les mentions légales.

### Modifié

- Comparatif : un tableau court avec des signes et une légende sur téléphone, puis une phrase par outil.
- Menu « Plus » : la barre s’agrandit, le reste de la page passe en gris et flou. Le thème et la langue n’y sont plus, ils restent en haut.
- Sur téléphone, l’en-tête reste visible et les titres ne sont plus resserrés.

### Corrigé

- « Comparatif » dépassait de sa pastille dans la barre du bas, et le texte de la page se lisait derrière la barre.
- Les écrans du dashboard laissaient un cadre vide au changement d’onglet.

### Supprimé

- La page Connexion et la demande de compte. `connexion.html` renvoie vers l’accueil.

## 2026-12-24 · Refonte complète, aux couleurs du dashboard

### Ajouté

- Vue éclatée en 3D du matériel sur l’accueil : Raspberry Pi, adaptateur Alfa, alimentation et VM se démontent, et une flèche explique le rôle de chacun.
- Quatre écrans du dashboard en mode simulé, en version ordinateur et téléphone.
- Photos d’ambiance réalistes générées par IA (baie, switch, borne cachée), signalées dans les mentions légales.
- Barre de navigation flottante sur téléphone, comme sur le dashboard.
- `DESIGN.md` : couleurs, police, boutons et règles pour les images.

### Modifié

- Toutes les pages passent sur Astro et partagent les mêmes couleurs, la même police (Instrument Sans) et un seul style de bouton violet. Les adresses `.html` ne changent pas.
- La page Idées et support a des icônes, des couleurs par type de demande et une photo par rubrique.
- Textes raccourcis sur toutes les pages.

### Supprimé

- Anciennes feuilles de style, polices, icônes, illustrations et scène three.js.
- L’animation de la page Démo : `demo.html` renvoie vers l’accueil.
- Captures de Xen Orchestra (adresse interne visible) et photo de switch issue d’une petite annonce.

## Refonte de l’accueil

- La rubrique Démo cède la place aux technologies utilisées. L’accueil et la page du projet adoptent deux nouvelles polices, des commandes de thème plus lisibles et un drapeau pour la langue proposée.
- Le schéma du projet suit chacune des cinq étapes. Les quatre scénarios ont des illustrations distinctes et les animations se mettent en pause à la demande.
- L’accueil Astro présente un journal React qui permet de suivre les indices d’une alerte probable sur un exemple simulé.
- GitHub Pages publie le résultat du build statique, avec les adresses existantes.

## Accueil et préférences de lecture

- L’accueil présente le cas d’une borne Wi-Fi inconnue à partir d’une capture de la console AURA en mode simulé.
- La navigation permet de choisir le français ou l’anglais et le thème clair ou sombre. Les choix sont conservés dans le navigateur.
- La page du projet distingue les fonctions disponibles et les limites du matériel.

---

## 2026-11-04 · Transfert dans l'organisation aura-projet

### Ajouté

- Dépôt public `aura-projet/aura-projet.github.io`, publié sur
  <https://aura-projet.github.io/>.
- `README.md` propre au site.

### Modifié

- Le site, son outil de QR codes, sa documentation et son workflow quittent
  le dépôt de code privé. L'historique Git du site a été conservé ; les
  fichiers internes du projet (plugins, brief, répartition des tâches) n'ont
  jamais été copiés ici.

---

## 2026-11-04 · Nouvelle adresse, Framaforms et mise en ligne

### Ajouté

- Adresse de support : `aura-support-ptut@proton.me` (Proton Mail),
  affichée dans Contact et les mentions légales, avec son QR code « Support ».
- Page du questionnaire : panneau « Le questionnaire s'ouvre sur
  Framaforms » avant la redirection (2,5 s), pour prévenir la personne
  qu'elle quitte notre site.
- `docs/rgpd-questionnaire.md` (dépôt de code) : fiche RGPD du questionnaire,
  comparaison Framaforms / Formspree / Microsoft Forms, points à vérifier.
- `docs/site-web.md` : pas à pas Framaforms (questions à recopier, date
  d'expiration), organisation GitHub, conseils de sécurité pour le compte
  Proton partagé.

### Modifié

- Adresse du site : `https://aura-projet.github.io/` (organisation GitHub
  `aura-projet`) au lieu de `stayx3811.github.io/aura-code`, pour ne pas
  publier sous un compte personnel. QR codes régénérés, image de partage et
  page 404 adaptées.
- Questionnaire : **Framaforms** retenu (association Framasoft, logiciel
  libre) à la place de Formspree.
- Mentions légales : sous-traitant Framaforms, adresse IP citée dans les
  données traitées ; « questionnaire anonyme » remplacé par « sans données
  d'identification demandées », plus exact au sens du RGPD.
- Formulaire intégré (mode de secours) : si le service d'envoi échoue, il
  l'explique et propose l'envoi par mail au support.
- Workflow GitHub Pages : `actions/checkout` v5 et `actions/setup-python` v6
  (les versions précédentes utilisaient Node.js 20, déprécié par GitHub).

### Corrigé

- Logo : les arcs extérieurs étaient légèrement rognés (zone de dessin SVG
  élargie).
- Boutons sombres affichés avec un texte bleu sur les pages claires (bouton
  « Découvrir le projet » après envoi, bouton Framaforms).

### Sécurité

- CSP resserrée : plus aucun domaine externe autorisé pour les requêtes
  (`connect-src 'self'`), Formspree n'étant plus utilisé.

### Notes

- PR #2 fusionnée dans `main` du dépôt de code. Son déploiement a échoué à
  l'étape `configure-pages` (Pages pas encore activé) ; c'est voulu de ne pas
  le relancer, pour ne pas publier sous l'adresse personnelle.

---

## 2026-11-03 · Site web vitrine

### Ajouté

- Site vitrine statique dans `site/`, publié sur GitHub Pages
  (<https://stayx3811.github.io/aura-code/> une fois Pages activé).
  - `index.html` : hero animé (canvas), texte qui s'allume au défilement,
    chiffres clés, schéma « Fonctionnement » qui suit les cinq étapes,
    carrousel des quatre scénarios, démo simulée du tableau de bord, sonde en
    parallaxe, sécurité et RGPD, feuille de route O0 à O8, briques open
    source, équipe, appel au questionnaire, contact.
  - `satisfaction.html` : questionnaire de satisfaction anonyme en cinq
    questions, trois modes d'envoi configurables.
  - `qr.html` : kit QR codes pour le pitch, téléchargement SVG / PNG et
    impression A4.
  - `mentions-legales.html` : mentions légales, confidentialité, informations
    RGPD sur le questionnaire.
  - `404.html`, `robots.txt`.
- Illustrations SVG originales : logo, favicon, sonde, quatre scénarios,
  icônes. Image de partage `og-image.png` (aperçu sur LinkedIn, Discord…) et
  icône iPhone.
- `site/assets/data/config.json` : fichier unique pour le mail de support
  Proton, les réseaux sociaux, le questionnaire et l'adresse du site.
- `tools/generate_qr.py` : génération des QR codes (site, questionnaire,
  support, réseaux sociaux) en SVG et PNG à partir de la config.
- `.github/workflows/pages.yml` : déploiement automatique sur GitHub Pages à
  chaque push sur `main`, avec régénération des QR codes.
- `docs/site-web.md` : documentation complète du site (structure,
  déploiement, configuration, QR codes, sécurité).
- Ce fichier `CHANGELOG.md`.

### Modifié

- `README.md` : nouvelle section « Site web ».

### Sécurité

- Politique CSP stricte sur toutes les pages, aucune ressource tierce, aucun
  cookie ni traceur, insertion du contenu dynamique par `textContent`.

### À faire

- Activer GitHub Pages (dépôt privé : voir `docs/site-web.md` §4.1).
- Créer l'adresse Proton Mail et les réseaux sociaux, puis les renseigner
  dans `config.json` et régénérer les QR codes.
- Choisir le service qui reçoit les réponses du questionnaire (§6 de la
  documentation) et mettre à jour les mentions légales.
- Vérifier le statut des objectifs O0 et O1 sur la feuille de route.
