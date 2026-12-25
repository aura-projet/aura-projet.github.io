# Site web AURA

Documentation du site vitrine du projet : contenu, structure des fichiers,
mise en ligne sur GitHub Pages, configuration (mail de support, réseaux
sociaux) et QR codes pour le pitch.

Historique des modifications : voir [`CHANGELOG.md`](../CHANGELOG.md).

---

## 1. En bref

| | |
|---|---|
| Adresse publique | <https://aura-projet.github.io/> |
| Dépôt du site (public) | `aura-projet/aura-projet.github.io`, dans l'organisation GitHub de l'équipe |
| Dépôt du code (privé) | `Stayx3811/aura-code` : plugins, moteur AURA, documents internes |
| Hébergement | GitHub Pages, gratuit |
| Technologies | Astro et TypeScript pour toutes les pages, React pour les parties interactives, images Blender pour le démontage du matériel |
| Dépendances externes chargées par le navigateur | aucune (pas de CDN, pas de Google Fonts, pas de traceur) |
| Déploiement | GitHub Actions compile le site et publie `dist/` après les changements de la vitrine sur `main` |
| Idées et support | formulaire du site, relayé par FormSubmit vers la boîte support, voir §6 |
| Fichier à modifier pour le mail et les réseaux | `site/assets/data/config.json` |

L’interface reprend le dashboard AURA : mêmes fonds, même violet pour les
boutons, mêmes couleurs d’icônes. Les règles sont dans [`DESIGN.md`](../DESIGN.md).

## 2. Contenu des pages

| Page | Rôle |
|---|---|
| `index.html` | Accueil, parcours d’une alerte en trois photos animées, démonstration du dashboard, vue éclatée du matériel, technologies |
| `le-projet.html` | Une alerte minute par minute, quatre situations détectées, Pi-hole et Chasing Your Tail (`#outils`), services de chaque machine et carte de 32 Go |
| `comparatif.html`, `faq.html`, `equipe.html` | Comparatif, questions fréquentes et équipe |
| `securite.html` | Données, systèmes, réseau et pare-feu, disponibilité, avec ce qui est en place, en cours ou prévu |
| `suggestions.html` | Idées et support |
| `mentions-legales.html` | Mentions légales et confidentialité |
| `connexion.html`, `demo.html`, `satisfaction.html` | Anciennes adresses, redirigées. La vitrine ne propose plus de connexion au dashboard. Le QR code « avis » passe par `satisfaction.html?src=qr` |
| `404.html` | Page d'erreur servie par GitHub Pages pour toute adresse inconnue |

Le site existe en français, anglais, espagnol, allemand et italien. Le choix de
la langue et du thème est gardé dans le navigateur. Le texte anglais est dans
l’attribut `data-en`, à côté du français, ou dans `src/lib/textes.ts` pour les
composants React. Les trois autres langues sont dans
`site/assets/data/langues/`, rangées par texte anglais : si l’anglais change,
la clé change aussi. Après `npm run build`, `npm run langues` signale les
traductions manquantes. L’espagnol, l’allemand et l’italien n’ont pas été relus
par des personnes dont c’est la langue. Les animations suivent le réglage
système `prefers-reduced-motion`.

La police Instrument Sans (SIL OFL) est servie par le site. Les icônes
viennent de Lucide (ISC). L’origine des logos est dans
`site/assets/img/tech/SOURCES.md`.

## 3. Arborescence

```
src/
├── pages/                       une page Astro par adresse
├── layouts/Page.astro           en-tête, navigation, pied de page, CSP
├── components/                  composants React
├── scenes/materiel/             démontage du matériel, piloté par le défilement
├── lib/                         navigation, langue
└── styles/                      base.css (couleurs), commun.css, un fichier par page
site/assets/
├── data/config.json             CONFIGURATION (mail, réseaux, URL du site)
├── data/langues/                espagnol, allemand, italien
├── js/                          thème, langue et menus
├── img/photos/                  photos d’ambiance générées par IA
├── img/demontage/               101 images du démontage, en deux tailles
├── img/materiel/, tech/, brand/ matériel réel, technologies, logos
└── qr/                          QR codes générés : ne pas modifier à la main
docs/captures/                   captures des README, en français et en anglais
tools/verifier_langues.mjs       vérifie que rien ne manque dans les langues
tools/rendu3d/                   maquette du matériel et rendu Blender
tools/generate_qr.py             génère site/assets/qr/ à partir de config.json
dist/                            résultat du build, non suivi par Git
```

### Images du démontage

Les images viennent de notre maquette (`tools/rendu3d/modeles.ts`), rendue avec Blender 5.2, un logiciel libre qui
n'est utile que pour les refaire.

1. `npx vite tools/rendu3d`, ouvrir la page et cliquer sur « Exporter ». La page enregistre `maquette.glb` et `infos.json`.
2. Dans le dossier de ces deux fichiers :
   `blender -b -P rendu.py -- asp=film p=0,0.05,… res=1000x1000 n=40 seuil=.04 out=film/i`.
   Une image demande environ 30 secondes sur quatre cœurs, soit 50 minutes pour les 101.
3. Remplacer `p=…` par `pts=pts.json par=20`, en gardant `res`, pour relever la position des pièces, à reporter dans
   `src/scenes/materiel/points.json`.
4. Convertir les images en WebP, en 1000 px (`grand/`) et 640 px (`petit/`), numérotées de `000` à `100`.

## 4. Hébergement et mise en ligne

### 4.1 Pourquoi une organisation GitHub

Publié depuis le dépôt de code, le site aurait eu pour adresse
`stayx3811.github.io/aura-code`, avec le nom d'utilisateur personnel du chef
de projet. Nous avons donc créé une **organisation GitHub gratuite**
`aura-projet`. Un dépôt nommé exactement `aura-projet.github.io` y est publié
à la racine de l'adresse <https://aura-projet.github.io/>.

Dans une organisation gratuite, GitHub Pages ne fonctionne qu'avec un dépôt
**public**. D'où la séparation en deux dépôts :

- le **site** (ce dépôt) est public : il ne contient que des fichiers statiques
  destinés à être vus de tous, **aucun secret** ;
- le **code** (plugins, moteur de corrélation, documents internes) reste dans
  le dépôt privé `Stayx3811/aura-code`.

Règle à respecter : ne jamais committer ici de mot de passe, clé d'API, jeton,
adresse IP interne ou capture de la plateforme de TP.

### 4.2 Création (une seule fois)

1. Créer l'organisation sur <https://github.com/organizations/plan>, offre
   **Free**, nom `aura-projet`. Inviter les trois autres membres.
2. Dans l'organisation, créer le dépôt **public** `aura-projet.github.io`,
   vide (sans README).
3. Pousser le site dans ce dépôt.
4. **Settings > Pages > Build and deployment > Source : « GitHub Actions »**.
   Ne pas cliquer sur les workflows suggérés (« Static HTML », « Jekyll ») :
   notre workflow existe déjà.
5. Onglet **Actions** : le workflow « Site web (GitHub Pages) » se lance à
   chaque push sur `main`. On peut aussi le lancer à la main avec
   « Run workflow ».

Si le workflow a tourné **avant** l'activation de Pages, il échoue à l'étape
`configure-pages` avec le message « Get Pages site failed ». Ce n'est pas un
bug : une fois Pages activé, ouvrir le run en échec dans l'onglet Actions et
cliquer sur « Re-run all jobs ».

### 4.3 Changer d'adresse

Si l'adresse change (autre organisation, nom de domaine), mettre à jour
`siteUrl` dans `config.json` et l’adresse du site dans `astro.config.mjs`, puis
régénérer les QR codes (§7) **avant de les imprimer**. Les chemins de
`404.html` sont absolus depuis la racine (`/assets/…`) : ils restent valables
tant que le site est servi à la racine du domaine.

### 4.4 Tester en local

```bash
npm ci
npm run check
npm run dev
```

Avec Node.js 24 ou ultérieur, ouvrir <http://localhost:4321>. Pour vérifier le
site tel qu’il sera publié, exécuter `npm run build` puis `npm run preview`.

## 5. Configuration : `site/assets/data/config.json`

C'est le **seul fichier à modifier** pour le mail, les réseaux sociaux et le
formulaires. Il est lu par le site (au chargement de la page) et par le
générateur de QR codes.

| Clé | Rôle | Effet si vide |
|---|---|---|
| `siteUrl` | Adresse publique du site, utilisée dans les QR codes | obligatoire |
| `supportEmail` | Adresse de support (Gmail d'AURA) | le site affiche « bientôt disponible », pas de QR code support |
| `suggestions.endpoint` | Adresse FormSubmit qui relaie les demandes vers la boîte support | l’envoi échoue, le site propose de copier le texte |
| `socials[].url` | Lien de chaque réseau social | le réseau n'est pas affiché, pas de QR code |

### 5.1 Adresse de support

1. L'adresse de support est `aura.support.ptut@gmail.com`, le compte qui envoie aussi les mails du
   dashboard. L'ancienne boîte Proton est abandonnée : proton.me interdit aux autres serveurs d'envoyer
   en son nom, et les mails du dashboard n'arrivaient pas. Pour un compte partagé à
   quatre : mot de passe long rangé dans un gestionnaire de mots de passe
   (KeePassXC, Bitwarden), double authentification activée, phrase de
   récupération conservée hors ligne. Ne jamais mettre le mot de passe dans
   un dépôt ni sur Discord.
2. Renseigner l'adresse dans `config.json` :
   ```json
   "supportEmail": "aura.support.ptut@gmail.com",
   ```
3. Régénérer les QR codes (§7), committer, pousser.

L'adresse apparaît alors dans la section Contact, les mentions légales et le
kit QR codes (QR code qui ouvre un mail vers le support).

### 5.2 Ajouter un réseau social

Renseigner l'`url` du réseau concerné dans `socials`, par exemple :

```json
{ "id": "linkedin", "label": "LinkedIn", "url": "https://www.linkedin.com/company/aura-projet" }
```

Pour ajouter un réseau absent de la liste (TikTok, Discord…), ajouter une
ligne avec un `id` unique sans espace. Régénérer ensuite les QR codes.

## 6. Formulaire Idées et support

GitHub Pages ne fait que servir des fichiers : il ne peut pas enregistrer de
réponses. Le formulaire de `suggestions.html` envoie donc la demande à
FormSubmit, qui la transmet par mail à la boîte support. La messagerie du
visiteur ne s’ouvre jamais.

**Activation, une seule fois** : au premier envoi, FormSubmit écrit à la boîte
support avec un lien de confirmation. Tant que personne n’a cliqué dessus,
aucune demande n’est transmise et le site affiche un échec. FormSubmit ne
demande pas de compte. État au 24/12/2026 : le mail d’activation est parti vers
la boîte support, il reste à cliquer sur « Activate Form ».

FormSubmit est lent : 43 secondes mesurées pour une réponse, puis plus d’une
minute. Le formulaire attend donc jusqu’à deux minutes et demie. Sans réponse
après 30 secondes ou plus, il écrit que la demande est probablement partie et
qu’il ne faut pas la renvoyer tout de suite. Une coupure plus rapide est un
problème de connexion : le site propose alors de copier le texte.

Le visiteur donne son accord avant l’envoi, un champ piège et un petit calcul
écartent les robots. Le site n’affiche « envoyé » que si FormSubmit le
confirme. Sinon le texte est gardé et peut être copié.

Le mail contient un champ `dashboard`, de la forme `AURA1:…:FIN` : c’est la même
demande, encodée pour que le dashboard AURA la lise dans la boîte support et
l’affiche avec la mention « Site vitrine ». Ne pas changer ce format sans
changer aussi la lecture côté dashboard. Si l’adresse de `suggestions.endpoint`
change de domaine, il faut aussi modifier la CSP (`astro.config.mjs`) et la
vérification dans `Demande.tsx`.

## 7. QR codes

Les QR codes sont générés par `tools/generate_qr.py` à partir de
`config.json` :

```bash
pip install segno
python3 tools/generate_qr.py
```

| QR code | Contenu | Créé si |
|---|---|---|
| `site` | adresse du site | toujours |
| `satisfaction` | idées et support (`satisfaction.html?src=qr`) | toujours |
| `support` | `mailto:` vers l'adresse de support | `supportEmail` renseigné |
| `social-<id>` | lien du réseau | `url` renseignée |

Chaque QR code est produit en **SVG** (impression sans perte, affiches) et en
**PNG** 24 px par module (Canva, PowerPoint, Word), avec un niveau de
correction d'erreur Q (25 %) pour rester lisible sur une affiche abîmée. Les
QR codes devenus inutiles sont supprimés.

Le workflow de déploiement relance le script à chaque mise en ligne : le site
publié a donc toujours des QR codes à jour. Pensez quand même à lancer le
script en local et à committer le résultat, pour que le dépôt reste cohérent.

Pour le pitch et l'affiche (J3), prendre le PNG ou le SVG dans `site/assets/qr/`.

**Avant d'imprimer** : scanner chaque QR code avec deux téléphones différents
et vérifier qu'il ouvre la bonne page **en ligne** (le site doit déjà être
publié).

## 8. Mettre à jour le contenu

| Je veux… | Où |
|---|---|
| modifier un texte | la page dans `src/pages/`, en français et dans `data-en`, puis les trois fichiers de `site/assets/data/langues/` |
| changer une couleur | `src/styles/base.css`, dans les deux thèmes |
| remplacer une photo | `site/assets/img/photos/`, mêmes noms de fichiers (`-g` et `-p`) |
| corriger une fiche du matériel | `src/scenes/materiel/contenu.ts` |
| changer la navigation | `src/lib/site.ts` |

Conventions de rédaction de l'équipe : « nous » plutôt que « on », pas de
formules toutes faites, espace insécable (`&nbsp;`) avant `: ; ? !`.

## 9. Sécurité du site

- **Content-Security-Policy** générée par Astro sur chaque page : scripts,
  images et requêtes limités au site lui-même, plus `formsubmit.co` pour
  l’envoi du formulaire.
- **Aucune ressource tierce** : la police est servie par le site, pas par
  Google Fonts.
- **Aucun cookie, aucun outil de statistiques.** Le `localStorage` garde
  seulement la langue et le thème.
- Contenu dynamique inséré avec `textContent` (jamais `innerHTML`) : pas
  d'injection possible depuis la config ou le manifeste des QR codes.
- Liens externes en `rel="noopener noreferrer"`.
- Page Sécurité : ne jamais y écrire d’adresse IP, de port, de nom de machine
  ni de faille encore ouverte.
- Dépôt public : aucun secret, voir §4.1.
- Limite connue : GitHub Pages ne permet pas de définir des en-têtes HTTP
  (HSTS, `X-Frame-Options`…). La directive CSP `frame-ancestors` n'est pas
  prise en compte en balise `<meta>`.
