import { Home, Route, Scale, CircleHelp, Users, Lightbulb, ShieldCheck } from 'lucide-react';

/** Rubriques du site. La couleur reprend celle de la barre du dashboard. */
export const rubriques = [
  { cle: 'accueil', href: 'index.html', fr: 'Accueil', en: 'Home', icone: Home, couleur: 'lavande' },
  { cle: 'projet', href: 'le-projet.html', fr: 'Le projet', en: 'The project', icone: Route, couleur: 'sarcelle' },
  { cle: 'comparatif', href: 'comparatif.html', fr: 'Comparatif', en: 'Comparison', icone: Scale, couleur: 'ciel' },
  { cle: 'securite', href: 'securite.html', fr: 'Sécurité', en: 'Security', icone: ShieldCheck, couleur: 'rose' },
  { cle: 'faq', href: 'faq.html', fr: 'FAQ', en: 'FAQ', icone: CircleHelp, couleur: 'jaune' },
  { cle: 'equipe', href: 'equipe.html', fr: 'Équipe', en: 'Team', icone: Users, couleur: 'vert' },
  { cle: 'idees', href: 'suggestions.html', fr: 'Idées et support', en: 'Ideas and support', icone: Lightbulb, couleur: 'corail' },
] as const;

export const langues = [
  { code: 'fr', nom: 'Français' },
  { code: 'en', nom: 'English' },
  { code: 'es', nom: 'Español' },
  { code: 'de', nom: 'Deutsch' },
  { code: 'it', nom: 'Italiano' },
] as const;

export type CleRubrique = (typeof rubriques)[number]['cle'] | 'aucune';

export const etablissements = [
  { fichier: 'iut-valence', nom: 'IUT de Valence', l: 420, h: 100, url: 'https://www.iut-valence.fr/' },
  { fichier: 'but-rt', nom: 'BUT Réseaux et Télécommunications', l: 420, h: 99, url: 'https://www.iut-valence.fr/nos-formations/b-u-t-/b-u-t-rt/b-u-t-reseaux-informatiques-et-telecommunications-776398.kjsp' },
  { fichier: 'uga', nom: 'Université Grenoble Alpes', l: 360, h: 240, url: 'https://www.univ-grenoble-alpes.fr/' },
  { fichier: 'greta', nom: 'GRETA Ardèche Drôme', l: 360, h: 156, url: 'https://greta-ardechedrome.fr/' },
];
