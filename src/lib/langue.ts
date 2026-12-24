import { useEffect, useState } from 'react';

export type Langue = 'fr' | 'en';
export type Texte = { fr: string; en: string };

const lire = (): Langue => (document.documentElement.lang === 'en' ? 'en' : 'fr');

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
