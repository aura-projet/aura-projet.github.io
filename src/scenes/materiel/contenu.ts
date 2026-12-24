import type { Texte } from '../../lib/langue';

export type IdPiece = 'pi' | 'alfa' | 'alim' | 'vm';

export type FichePiece = {
  id: IdPiece;
  nom: Texte;
  role: Texte;
  faits: Texte[];
};

/** L'ordre fixe les numéros affichés sur mobile et l'index utilisé par la scène. */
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
      { fr: 'Carte microSD avec Raspberry Pi OS Lite', en: 'microSD card with Raspberry Pi OS Lite' },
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
      { fr: '5 V en micro-USB', en: '5 V over micro-USB' },
      { fr: 'Le Raspberry Pi alimente ensuite l’Alfa par USB', en: 'The Raspberry Pi then powers the Alfa over USB' },
    ],
  },
  {
    id: 'vm',
    nom: { fr: 'VM Debian 12', en: 'Debian 12 VM' },
    role: {
      fr: 'Une machine virtuelle : pas de boîtier, elle tourne dans le serveur de l’IUT.',
      en: 'A virtual machine: no box of its own, it runs inside the IUT server.',
    },
    faits: [
      { fr: '2 vCPU, 4 Go de mémoire', en: '2 vCPU, 4 GB of memory' },
      { fr: 'Gérée avec Xen Orchestra', en: 'Managed with Xen Orchestra' },
      { fr: 'NetAlertX et AURA Core dans Docker', en: 'NetAlertX and AURA Core in Docker' },
    ],
  },
];

/** Ce qui passe entre les éléments. `double` : la flèche a deux pointes. */
export const FLUX: { id: string; texte: Texte; double: boolean }[] = [
  { id: 'courant', texte: { fr: '5 V', en: '5 V' }, double: false },
  { id: 'usb', texte: { fr: 'USB', en: 'USB' }, double: false },
  { id: 'reseau', texte: { fr: 'Réseau filaire', en: 'Wired network' }, double: true },
];

export const TEXTES = {
  groupe: { fr: 'État du montage', en: 'Assembly state' },
  assemble: { fr: 'Assemblé', en: 'Assembled' },
  demonte: { fr: 'Démonté', en: 'Taken apart' },
  aide: { fr: 'Glissez pour tourner', en: 'Drag to rotate' },
  liste: { fr: 'Les quatre éléments d’AURA', en: 'The four parts of AURA' },
  accueil: {
    fr: 'Choisissez un élément pour le voir de près. Les tailles ne sont pas à l’échelle.',
    en: 'Pick a part to see it up close. Sizes are not to scale.',
  },
  fermer: { fr: 'Vue d’ensemble', en: 'Overview' },
} satisfies Record<string, Texte>;

/** Noms des couches de la VM, écrits sur la maquette. Identiques dans les deux langues. */
export const COUCHES_VM = ['Debian 12', 'Docker', 'NetAlertX', 'AURA Core'];
