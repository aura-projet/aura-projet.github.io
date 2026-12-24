import { useEffect, useRef, useState } from 'react';
import { BellRing, Cable, GitMerge, RadioTower, UserCheck, Pause, Play } from 'lucide-react';
import { localiser, useLangue } from '../lib/langue';
import { PARCOURS, PARCOURS_COMMUN } from '../lib/textes';
import './Parcours.css';

/* Une même alerte, suivie d'un bout à l'autre. Les heures et noms sont fictifs. */
const etapes = [
  { cle: 'sonde', icone: RadioTower, couleur: 'sarcelle', heure: '10:04' },
  { cle: 'cable', icone: Cable, couleur: 'ciel', heure: '10:04' },
  { cle: 'croisement', icone: GitMerge, couleur: 'violet', heure: '10:05' },
  { cle: 'alerte', icone: BellRing, couleur: 'corail', heure: '10:05' },
  { cle: 'decision', icone: UserCheck, couleur: 'vert', heure: '10:12' },
] as const;

export default function Parcours() {
  const langue = useLangue();
  const c = localiser(PARCOURS_COMMUN, langue);
  const [actif, setActif] = useState(0);
  const [lecture, setLecture] = useState(false);
  const racine = useRef<HTMLDivElement>(null);

  // Lecture automatique une seule fois, quand la section se voit, jamais si les animations sont réduites.
  useEffect(() => {
    const n = racine.current;
    if (!n || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const vue = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) { setLecture(true); vue.disconnect(); }
    }, { threshold: 0.5 });
    vue.observe(n);
    return () => vue.disconnect();
  }, []);

  useEffect(() => {
    if (!lecture) return;
    if (actif === etapes.length - 1) { setLecture(false); return; }
    const t = setTimeout(() => setActif((a) => a + 1), 4200);
    return () => clearTimeout(t);
  }, [lecture, actif]);

  const jouer = () => {
    if (!lecture && actif === etapes.length - 1) setActif(0);
    setLecture((l) => !l);
  };

  return (
    <div className="parcours" ref={racine} data-i18n-managed="">
      <ol className="parcours__etapes" role="list">
        {etapes.map(({ cle, icone: Icone, couleur }, i) => {
          const t = localiser(PARCOURS[cle], langue);
          return (
            <li key={couleur} className={`teinte-${couleur}`} data-etat={i === actif ? 'actif' : i < actif ? 'fait' : 'attente'}>
              <button type="button" aria-expanded={i === actif} aria-controls={`etape-${i}`} onClick={() => { setLecture(false); setActif(i); }}>
                <span className="parcours__icone"><Icone size={22} aria-hidden="true" /></span>
                <span>{t.nom}</span>
              </button>
              <div className="parcours__detail" id={`etape-${i}`} inert={i !== actif}><p>{t.texte}</p></div>
            </li>
          );
        })}
      </ol>
      <div className="parcours__journal">
        <div className="parcours__barre">
          <strong>{c.titre}</strong>
          <button type="button" className="parcours__lecture" onClick={jouer} aria-label={lecture ? c.pause : c.lire}>
            {lecture ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          </button>
        </div>
        <ol role="list">
          {etapes.map(({ cle, icone: Icone, couleur, heure }, i) => {
            const t = localiser(PARCOURS[cle], langue);
            return (
              <li key={couleur} className={`teinte-${couleur}`} data-visible={i <= actif}>
                <time>{heure}</time>
                <Icone size={19} aria-hidden="true" />
                <span>{t.trace}</span>
              </li>
            );
          })}
        </ol>
        <p className="parcours__note">{c.note}</p>
      </div>
    </div>
  );
}
