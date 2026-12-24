import type { Texte } from '../../lib/langue';

export type FichePiece = {
  id: string;
  nom: Texte;
  role: Texte;
  faits: Texte[];
};

/** L'ordre fixe l'index utilisé par la scène. */
export const PIECES: FichePiece[] = [
  {
    id: 'pi',
    nom: { fr: 'Raspberry Pi 3B+', en: 'Raspberry Pi 3B+' },
    role: {
      fr: 'Il fait tourner Kismet, qui écoute le Wi-Fi autour de lui sans rien émettre.',
      en: 'It runs Kismet, which listens to the Wi-Fi around it and emits nothing.',
    },
    faits: [
      { fr: '4 cœurs à 1,4 GHz, 1 Go de mémoire', en: '4 cores at 1.4 GHz, 1 GB of memory' },
      { fr: 'Carte microSD de 32 Go : Raspberry Pi OS Lite et Kismet', en: '32 GB microSD card: Raspberry Pi OS Lite and Kismet' },
      { fr: 'Boîtier imprimé en 3D, prévu', en: '3D-printed case, planned' },
    ],
  },
  {
    id: 'alfa',
    nom: { fr: 'Alfa AWUS036NH', en: 'Alfa AWUS036NH' },
    role: {
      fr: 'L’adaptateur Wi-Fi USB qui capte, branché sur le Raspberry Pi.',
      en: 'The USB Wi-Fi adapter that does the capturing, plugged into the Raspberry Pi.',
    },
    faits: [
      { fr: 'Puce Ralink RT3070', en: 'Ralink RT3070 chipset' },
      { fr: 'Mode moniteur, antenne externe', en: 'Monitor mode, external antenna' },
      { fr: '2,4 GHz uniquement', en: '2.4 GHz only' },
    ],
  },
  {
    id: 'alim',
    nom: { fr: 'Alimentation', en: 'Power supply' },
    role: {
      fr: 'Elle fournit le 5 V au Raspberry Pi, par micro-USB.',
      en: 'It feeds 5 V to the Raspberry Pi over micro-USB.',
    },
    faits: [
      { fr: 'Le Raspberry Pi alimente ensuite l’Alfa par USB', en: 'The Raspberry Pi then powers the Alfa over USB' },
    ],
  },
  {
    id: 'vm',
    nom: { fr: 'VM Debian 12', en: 'Debian 12 VM' },
    role: {
      fr: 'Une machine virtuelle : pas de boîtier, elle tourne dans le serveur de l’IUT.',
      en: 'A virtual machine: no box of its own, it runs inside the IUT server.',
    },
    faits: [
      { fr: '2 vCPU, 4 Go de mémoire', en: '2 vCPU, 4 GB of memory' },
      { fr: 'Gérée avec Xen Orchestra', en: 'Managed with Xen Orchestra' },
      { fr: 'NetAlertX, AURA Core et l’historique', en: 'NetAlertX, AURA Core and the history' },
    ],
  },
];

/** Ce qui passe entre les éléments. `double` : la flèche a deux pointes. */
export const FLUX: { id: string; texte: Texte; double: boolean }[] = [
  { id: 'courant', texte: { fr: '5 V', en: '5 V' }, double: false },
  { id: 'usb', texte: { fr: 'USB', en: 'USB' }, double: false },
  { id: 'reseau', texte: { fr: 'Réseau filaire', en: 'Wired network' }, double: true },
];

/** Les étapes du défilement : l'ensemble fermé, chaque élément ouvert, puis tout démonté. */
export const ETAPES: FichePiece[] = [
  {
    id: 'assemble',
    nom: { fr: 'Le montage complet', en: 'The full setup' },
    role: { fr: 'La sonde et son antenne devant, le serveur derrière.', en: 'The probe and its antenna in front, the server behind.' },
    faits: [],
  },
  ...PIECES,
  {
    id: 'demonte',
    nom: { fr: 'Tout démonté', en: 'All taken apart' },
    role: {
      fr: 'Le 5 V, l’USB et le câble réseau relient les quatre éléments.',
      en: 'The 5 V supply, USB and the network cable link the four parts.',
    },
    faits: [
      { fr: 'Les tailles ne sont pas à l’échelle', en: 'Sizes are not to scale' },
      { fr: 'L’intérieur de l’alimentation est simplifié', en: 'The inside of the power supply is simplified' },
    ],
  },
];

/** Étiquettes posées sur la maquette. `cote` : à gauche (-1) ou à droite (1). `haut` : en haut quand elles sont dans les coins. */
export type Etiquette = { ancre: string; etapes: number[]; cote: -1 | 1; haut?: boolean; nom: Texte; texte?: Texte };
export const ETIQUETTES: Etiquette[] = [
  { ancre: 'pi', etapes: [0, 5], cote: -1, haut: true, nom: { fr: 'Raspberry Pi', en: 'Raspberry Pi' }, texte: { fr: 'Écoute avec Kismet', en: 'Listens with Kismet' } },
  { ancre: 'alim', etapes: [0, 5], cote: -1, nom: { fr: 'Alimentation', en: 'Power supply' }, texte: { fr: 'Fournit le 5 V', en: 'Supplies 5 V' } },
  { ancre: 'vm', etapes: [0, 5], cote: 1, haut: true, nom: { fr: 'Serveur et VM', en: 'Server and VM' }, texte: { fr: 'Analyse et alerte', en: 'Analyses and alerts' } },
  { ancre: 'alfa', etapes: [0, 5], cote: 1, nom: { fr: 'Antenne Alfa', en: 'Alfa antenna' }, texte: { fr: 'Capte le 2,4 GHz', en: 'Picks up 2.4 GHz' } },

  { ancre: 'couvercle', etapes: [1], cote: 1, nom: { fr: 'Boîtier', en: 'Case' }, texte: { fr: 'Imprimé en 3D, prévu', en: '3D-printed, planned' } },
  { ancre: 'soc', etapes: [1], cote: -1, nom: { fr: 'Processeur', en: 'Processor' }, texte: { fr: 'Fait tourner Kismet', en: 'Runs Kismet' } },
  { ancre: 'prises', etapes: [1], cote: 1, nom: { fr: 'USB et Ethernet', en: 'USB and Ethernet' }, texte: { fr: 'Antenne et réseau', en: 'Antenna and network' } },
  { ancre: 'sd', etapes: [1], cote: -1, nom: { fr: 'microSD 32 Go', en: '32 GB microSD' }, texte: { fr: 'Système et Kismet', en: 'System and Kismet' } },

  { ancre: 'antenne', etapes: [2], cote: 1, haut: true, nom: { fr: 'Antenne', en: 'Antenna' }, texte: { fr: 'Reçoit le 2,4 GHz', en: 'Receives 2.4 GHz' } },
  { ancre: 'capot', etapes: [2], cote: -1, haut: true, nom: { fr: 'Coque', en: 'Shell' }, texte: { fr: 'Protège le circuit', en: 'Protects the circuit' } },
  { ancre: 'puce', etapes: [2], cote: -1, nom: { fr: 'Puce RT3070', en: 'RT3070 chip' }, texte: { fr: 'Décode le Wi-Fi', en: 'Decodes Wi-Fi' } },

  { ancre: 'coque', etapes: [3], cote: 1, nom: { fr: 'Coque', en: 'Shell' }, texte: { fr: 'Isole du 230 V', en: 'Insulates from 230 V' } },
  { ancre: 'transfo', etapes: [3], cote: -1, nom: { fr: 'Transformateur', en: 'Transformer' }, texte: { fr: 'Abaisse la tension', en: 'Lowers the voltage' } },
  { ancre: 'condensateur', etapes: [3], cote: 1, nom: { fr: 'Condensateurs', en: 'Capacitors' }, texte: { fr: 'Lissent le courant', en: 'Smooth the current' } },

  { ancre: 'netalertx', etapes: [4], cote: -1, nom: { fr: 'NetAlertX', en: 'NetAlertX' }, texte: { fr: 'Surveille le câble', en: 'Watches the cable' } },
  { ancre: 'core', etapes: [4], cote: 1, nom: { fr: 'AURA Core', en: 'AURA Core' }, texte: { fr: 'Croise et alerte', en: 'Cross-checks and alerts' } },
  { ancre: 'docker', etapes: [4], cote: -1, nom: { fr: 'Docker', en: 'Docker' }, texte: { fr: 'Sépare les programmes', en: 'Keeps programs apart' } },
  { ancre: 'chassis', etapes: [4], cote: 1, nom: { fr: 'Serveur de l’IUT', en: 'IUT server' }, texte: { fr: 'Héberge la VM', en: 'Hosts the VM' } },
];

export const TEXTES = {
  aide: { fr: 'Glissez pour tourner', en: 'Drag to rotate' },
  defile: { fr: 'Faites défiler pour ouvrir chaque élément', en: 'Scroll to open each part' },
  charge: { fr: 'La vue 3D se charge…', en: 'The 3D view is loading…' },
  liste: { fr: 'Les étapes du démontage', en: 'The steps of taking it apart' },
} satisfies Record<string, Texte>;

/** Noms des couches de la VM, écrits sur la maquette. Identiques dans les deux langues. */
export const COUCHES_VM = ['Debian 12', 'Docker', 'NetAlertX', 'AURA Core'];
