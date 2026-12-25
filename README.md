# AURA website

[Version française](README.fr.md) · **Live site: <https://aura-projet.github.io/>**

AURA (*Analyse Unifiée du Réseau et des Antennes*) spots the devices that plug into a small company's network and
the Wi-Fi access points that start transmitting on its premises. Nothing is installed on the computers.

It is our third-year project in Networks & Telecommunications, cybersecurity track, at the IUT de Valence in France
(2026-2027). This repository holds the public website. The source code of AURA itself is in a private repository.

![Home page of the AURA website](docs/captures/en/accueil.jpg)

## How AURA works

```mermaid
flowchart LR
    subgraph Site[Company premises]
        D[Wired devices] --- S[Switch]
        W[Wi-Fi devices and access points]
        P[Probe: Raspberry Pi 3B+, Kismet, 2.4 GHz antenna]
    end
    subgraph VM[Debian server]
        N[NetAlertX]
        C[AURA Core: known devices, rules, history]
        B[Dashboard]
    end
    S -->|ARP and DHCP scans| N
    W -.->|radio, listening only| P
    P -->|encrypted private network| C
    N --> C
    C --> B
    C -->|alert| M[Email or Telegram]
```

NetAlertX watches the wired network and Kismet listens to Wi-Fi. AURA compares what they see with the list of known
devices, applies its rules and sends the alert. Finding the switch port of a device and spotting an undeclared switch
are written and tested on simulated data; we have not run them on real hardware yet.

## What the site shows

| Page | Content |
|---|---|
| Home | the path of an alert, a dashboard demo you can click through, the hardware taken apart |
| The project | an alert minute by minute, the four situations we look for, Pi-hole and Chasing Your Tail |
| Comparison | AURA next to three other solutions, hardware prices, licences |
| Security | what is in place, in progress or planned |
| FAQ, Team, Ideas and support | questions, who does what, contact form |

The site is in French, English, Spanish, German and Italian.

![Dashboard demo with made-up data](docs/captures/en/tableau-de-bord.jpg)

![Hardware taken apart as you scroll](docs/captures/en/materiel.jpg)

### Pi-hole and Chasing Your Tail

[Pi-hole](https://pi-hole.net/) is a DNS server that refuses advertising and tracking domains. On our
Raspberry Pi, it filters ads for the devices connected to the probe's "AURA" Wi-Fi, with nothing to set up on them.
[Chasing Your Tail](https://github.com/ArgeliusLabs/Chasing-Your-Tail-NG), by Matt Edmondson, looks for Wi-Fi devices
that stay around you. We rewrote its method for our probe. Both have a screen in the AURA dashboard and a
[section on the site](https://aura-projet.github.io/le-projet.html#outils).

![Pi-hole and Chasing Your Tail on the project page](docs/captures/en/outils.jpg)

| Home | Dashboard demo | Anti-stalking example |
|---|---|---|
| ![Home page on a phone](docs/captures/en/mobile-accueil.jpg) | ![Dashboard demo on a phone](docs/captures/en/mobile-console.jpg) | ![Anti-stalking example on a phone](docs/captures/en/mobile-outils.jpg) |

## How the site is built

```mermaid
flowchart LR
    A[Astro pages] --> G[npm run build]
    R[React components] --> G
    L[Translations: es, de, it] --> G
    G --> D[dist/]
    D -->|GitHub Actions, push on main| H[GitHub Pages]
    V[Visitor] -->|fonts, images and scripts from this site only| H
    V -->|ideas and support form| F[FormSubmit] --> Q[Team mailbox]
```

No cookies, no trackers, no resource loaded from another site. The content security policy blocks anything else.

```text
src/pages/             one Astro page per address
src/components/        React components (dashboard demo, alert timeline, form)
src/scenes/materiel/   hardware taken apart, driven by scrolling
src/styles/            colours, shared styles, then one file per page
site/                  images, font, QR codes, configuration, translations
docs/site-web.md       full documentation, in French
DESIGN.md              interface rules, in French
```

## Run it locally

You need Node.js 24 or later.

```bash
npm ci
npm run dev        # http://localhost:4321
npm run check      # types
npm run build      # result in dist/
npm run langues    # missing translations, after a build
```

## Team

Yanis Lameche (project lead), Baptiste Faure--Streiff, Mahé Peligry, Mathys Pannetier.

Contact: <aura.support.ptut@gmail.com>

Product names and logos belong to their owners. Their sources are listed in
[`site/assets/img/tech/SOURCES.md`](site/assets/img/tech/SOURCES.md).
