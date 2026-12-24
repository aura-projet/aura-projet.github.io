# Design de la vitrine AURA

À lire avant toute modification de l'interface. La vitrine reprend le dashboard AURA 3.5 : mêmes fonds, mêmes couleurs
d'icônes, même police. Quelqu'un qui passe du site à la console doit se sentir au même endroit.

## Couleurs

Toutes les valeurs sont dans `src/styles/base.css`, en variables. Aucune couleur écrite en dur dans une page.

| Rôle | Sombre (défaut) | Clair |
|---|---|---|
| Fond `--paper` | #0d0f14 | #f3f3f7 |
| Surface `--surface` / `--surface-2` | #1a1e27 / #232835 | #ffffff / #ebeaf2 |
| Filet `--line` | #303646 | #d3d2df |
| Texte `--ink` / `--ink-2` / `--ink-3` | #f1f2f6 / #c3c7d2 / #a9aebc | #17161f / #3f3d52 / #535169 |
| Action `--accent` (boutons, liens, sélection) | #b9a3ff | #6339c2 |

Le violet est la seule couleur d'action, sur toutes les pages. Le cyan reste dans le logo.

Chaque rubrique a sa couleur d'icône, reprise du dashboard : Accueil lavande (`--c-lavande`), Le projet sarcelle
(`--c-sarcelle`), Comparatif bleu ciel (`--c-ciel`), Sécurité rose (`--c-rose`), FAQ jaune (`--c-jaune`), Équipe vert (`--c-vert`), Idées et support
corail (`--c-corail`). États : `--ok`, `--warn`, `--bad`, toujours avec un mot ou une icône.

## Police

Instrument Sans partout (variable, servie par le site). Titres en 600, largeur 88 %. Chiffres tabulaires pour les valeurs
techniques. Sous 860 px, les titres reprennent leur largeur normale (100 %) et un interligne de 1,12 : resserrés, ils se
lisaient mal sur téléphone. Pas de police à chasse fixe hors commande réelle. Space Grotesk, Inter et JetBrains Mono ne sont plus utilisées.

## Forme

- Rayons de 6, 10 et 14 px. Filets fins, pas d'ombre portée colorée, pas de lueur, pas de texte en dégradé.
- Un seul style de bouton : `.btn` (secondaire) et `.btn.btn--fort` (principal, violet). 44 px de haut.
- Images d'ambiance : photos réalistes générées par IA, dans `site/assets/img/photos/` (`-g` 1100 px, `-p` 640 px). Toujours
  une scène de réseau reconnaissable (baie, switch, RJ45, Raspberry Pi), fond bleu-noir et lumière violette douce. Pas de
  rendu 3D mat, pas de néon, pas d'hologramme, pas de visage, pas de marque. Les mentions légales précisent qu'il s'agit
  d'images IA. Les photos de `img/materiel/` montrent les vrais modèles.
- L'ouverture de l'accueil reste sombre dans les deux thèmes, parce que la photo l'est. Ses repères sont en HTML
  (`Reperage.tsx`), placés en % de la photo : si la photo change, les positions changent aussi.
- Pas de surtitre au-dessus des titres, pas de constellation, pas de grille de cartes identiques, pas de numéros 01/02/03
  quand l'ordre ne compte pas.

## Mobile

Sous 860 px, l'en-tête reste en haut (thème et langue) et la navigation est une barre flottante opaque en bas : quatre
entrées et « Plus ». La page s'efface dans un dégradé avant la barre, pour qu'aucun texte ne se lise à travers. « Plus »
agrandit la barre en quatre tuiles et passe le reste en gris et flou, comme sur le dashboard. Chaque entrée prend la place
de son nom : vérifier les cinq langues à 320 px avant d'en changer une. Cibles de 44 px, aucun défilement horizontal,
contenu utile avant l'image. `--barre-bas` et `--tete` réservent la place.

Un tableau reste un tableau sur téléphone : colonnes courtes, un signe par case, une légende dessous.

Les écrans du dashboard sont des captures d'ordinateur (`img/console/`), avec un petit réseau fictif de marques connues.
Sur téléphone, la capture garde une taille lisible et se déplace au doigt dans son cadre ; « Ouvrir en grand » montre
l'image entière. Les étiquettes ont une largeur `max-content` et leurs icônes ne rétrécissent pas : sans cela, le texte
sort du cadre sur Safari.

## Mouvement

La frise « La même alerte, minute par minute » (`Frise.tsx`) avance avec le défilement, dans les deux sens, sans bouton.
Chaque étape montre une petite scène à côté de son explication. Si les animations sont réduites ou sans JavaScript, tout
est affiché d'emblée. Même règle pour les quatre portes de la page Sécurité.

## 3D

Une seule scène, la vue éclatée du matériel (`src/scenes/materiel/`), avec three.js et React Three Fiber. Couleurs réelles
des objets, violet pour les flèches et les calques de la VM. Le défilement la pilote : en descendant, chaque élément
s'ouvre et ses pièces sont nommées ; en remontant, tout se referme. Les étapes sont aussi des boutons. Elle se charge à l'approche de l'écran. Sans WebGL ou sans
JavaScript, la liste HTML donne le même contenu. Si les animations sont réduites ou si l'écran est trop bas, les
boutons changent d'étape sans défilement.

## Textes

Français d'étudiant, « nous », phrases courtes. Une idée par section. Ce qui n'est pas fini est écrit comme tel. Anglais
dans `data-en` à côté du français (composants React : `localiser()` et `src/lib/textes.ts`). Espagnol, allemand et italien
dans `site/assets/data/langues/`. La langue se choisit avec un drapeau et une liste.
