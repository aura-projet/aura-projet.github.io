import { useEffect, useState } from 'react';

export type Langue = 'fr' | 'en' | 'es' | 'de' | 'it';
export type Texte = { fr: string; en: string };

/** Traductions chargées par preferences.js pour l'espagnol, l'allemand et l'italien, rangées par texte anglais. */
type Dictionnaire = { langue: Langue; textes: Record<string, string> };
declare global { interface Window { AURA_DICO?: Dictionnaire } }

/** Tant que le dictionnaire d'une langue n'est pas là, la page reste en français. */
const lire = (): Langue => {
  const voulue = document.documentElement.lang as Langue;
  if (voulue === 'en') return 'en';
  return window.AURA_DICO?.langue === voulue ? voulue : 'fr';
};

const traduireTout = (valeur: unknown, textes: Record<string, string>): unknown => {
  if (typeof valeur === 'string') return textes[valeur] ?? valeur;
  if (Array.isArray(valeur)) return valeur.map((v) => traduireTout(v, textes));
  if (valeur && typeof valeur === 'object') return Object.fromEntries(Object.entries(valeur).map(([c, v]) => [c, traduireTout(v, textes)]));
  return valeur;
};

/** Rend le texte (ou le groupe de textes) dans la langue voulue. Sans traduction, l'anglais prend le relais. */
export function localiser<T>(source: { fr: T; en: T }, langue: Langue): T {
  if (langue === 'fr' || langue === 'en') return source[langue];
  return traduireTout(source.en, window.AURA_DICO?.textes ?? {}) as T;
}

/** Langue courante, suivie quand le visiteur la change (événement « aura:language »). */
export function useLangue(): Langue {
  const [langue, setLangue] = useState<Langue>('fr');
  useEffect(() => {
    const maj = () => setLangue(lire());
    maj();
    document.addEventListener('aura:language', maj);
    return () => document.removeEventListener('aura:language', maj);
  }, []);
  return langue;
}

/** Thème courant, suivi quand le visiteur le change (événement « aura:theme »). */
export function useTheme(): 'dark' | 'light' {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  useEffect(() => {
    const maj = () => setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    maj();
    document.addEventListener('aura:theme', maj);
    return () => document.removeEventListener('aura:theme', maj);
  }, []);
  return theme;
}
