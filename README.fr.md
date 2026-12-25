# Site vitrine AURA

[English version](README.md) · **En ligne : <https://aura-projet.github.io/>**

AURA (Analyse Unifiée du Réseau et des Antennes) repère les appareils qui se branchent au réseau d'une petite
entreprise et les bornes Wi-Fi qui se mettent à émettre dans ses locaux. Rien n'est installé sur les postes.

C'est notre projet tutoré de BUT3 Réseaux & Télécommunications, parcours cybersécurité, à l'IUT de Valence
(2026-2027). Ce dépôt contient le site public. Le code d'AURA est dans un dépôt privé.

![Page d'accueil du site AURA](docs/captures/fr/accueil.jpg)

## Le fonctionnement d'AURA

```mermaid
flowchart LR
    subgraph Site[Locaux de l'entreprise]
        D[Appareils filaires] --- S[Switch]
        W[Appareils et bornes Wi-Fi]
        P[Sonde : Raspberry Pi 3B+, Kismet, antenne 2,4 GHz]
    end
    subgraph VM[Serveur Debian]
        N[NetAlertX]
        C[AURA Core : appareils connus, règles, historique]
        B[Tableau de bord]
    end
    S -->|scans ARP et DHCP| N
    W -.->|radio, écoute seule| P
    P -->|réseau privé chiffré| C
    N --> C
    C --> B
    C -->|alerte| M[Mail ou Telegram]
```

NetAlertX surveille le réseau filaire et Kismet écoute le Wi-Fi. AURA compare ce qu'ils voient avec la liste des
appareils connus, applique ses règles et envoie l'alerte. Retrouver le port de switch d'un appareil et repérer un
switch non déclaré sont écrits et testés sur des données simulées ; nous ne les avons pas encore essayés sur le vrai
matériel.

## Contenu du site

| Page | Contenu |
|---|---|
| Accueil | le parcours d'une alerte, une démonstration du tableau de bord à essayer, le matériel démonté |
| Le projet | une alerte minute par minute, les quatre situations recherchées, Pi-hole et Chasing Your Tail |
| Comparatif | AURA à côté de trois autres solutions, prix du matériel, licences |
| Sécurité | ce qui est en place, en cours ou prévu |
| FAQ, Équipe, Idées et support | questions, qui fait quoi, formulaire de contact |

Le site existe en français, anglais, espagnol, allemand et italien.

![Démonstration du tableau de bord, données inventées](docs/captures/fr/tableau-de-bord.jpg)

![Le matériel se démonte pendant le défilement](docs/captures/fr/materiel.jpg)

### Pi-hole et Chasing Your Tail

[Pi-hole](https://pi-hole.net/) est un serveur DNS qui refuse les domaines de publicité et de pistage. Sur notre
Raspberry Pi, il filtre la publicité pour les appareils connectés au Wi-Fi « AURA » de la sonde, sans réglage sur eux.
[Chasing Your Tail](https://github.com/ArgeliusLabs/Chasing-Your-Tail-NG), de Matt Edmondson, cherche les appareils
Wi-Fi qui restent autour de vous. Nous avons réécrit sa méthode pour notre sonde. Les deux ont un écran dans le tableau
de bord d'AURA et une [section sur le site](https://aura-projet.github.io/le-projet.html#outils).

![Pi-hole et Chasing Your Tail sur la page du projet](docs/captures/fr/outils.jpg)

| Accueil | Démonstration | Exemple d'anti-pistage |
|---|---|---|
| ![Accueil sur téléphone](docs/captures/fr/mobile-accueil.jpg) | ![Démonstration sur téléphone](docs/captures/fr/mobile-console.jpg) | ![Exemple d'anti-pistage sur téléphone](docs/captures/fr/mobile-outils.jpg) |

## La construction du site

```mermaid
flowchart LR
    A[Pages Astro] --> G[npm run build]
    R[Composants React] --> G
    L[Traductions : es, de, it] --> G
    G --> D[dist/]
    D -->|GitHub Actions, push sur main| H[GitHub Pages]
    V[Visiteur] -->|polices, images et scripts du site seulement| H
    V -->|formulaire idées et support| F[FormSubmit] --> Q[Boîte mail de l'équipe]
```

Aucun cookie, aucun traceur, aucune ressource chargée depuis un autre site. La politique de sécurité du contenu (CSP)
bloque le reste.

```text
src/pages/             une page Astro par adresse
src/components/        composants React (démonstration, frise, formulaire)
src/scenes/materiel/   démontage du matériel, piloté par le défilement
src/styles/            couleurs, éléments communs, puis un fichier par page
site/                  images, police, QR codes, configuration, traductions
docs/site-web.md       documentation complète
DESIGN.md              règles de l'interface, à lire avant de la modifier
```

## Tester en local

Il faut Node.js 24 ou ultérieur.

```bash
npm ci
npm run dev        # http://localhost:4321
npm run check      # types
npm run build      # résultat dans dist/
npm run langues    # traductions manquantes, après un build
```

## Modifier le site

- Mail et réseaux sociaux : `site/assets/data/config.json`, puis `python3 tools/generate_qr.py` pour refaire les QR
  codes (`pip install segno`).
- Noter chaque changement dans `CHANGELOG.md`. Un push sur `main` publie le site.
- Le dépôt est public : aucun mot de passe, clé d'API, jeton, adresse IP interne ou capture de la plateforme de TP.

## Équipe

Yanis Lameche (chef de projet), Baptiste Faure--Streiff, Mahé Peligry, Mathys Pannetier.

Contact : <aura.support.ptut@gmail.com>

Les noms et logos de produits appartiennent à leurs propriétaires. Leur origine est dans
[`site/assets/img/tech/SOURCES.md`](site/assets/img/tech/SOURCES.md).
