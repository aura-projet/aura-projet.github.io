import { useEffect, useRef, useState } from 'react';
import { BellRing, Cable, GitMerge, RadioTower, UserCheck, Pause, Play } from 'lucide-react';
import { useLangue } from '../lib/langue';
import './Parcours.css';

/* Une même alerte, suivie d'un bout à l'autre. Les heures et noms sont fictifs. */
const etapes = [
  { icone: RadioTower, couleur: 'sarcelle',
    fr: { nom: 'La sonde écoute', texte: 'Le Raspberry Pi relève les bornes Wi-Fi autour de lui, en 2,4 GHz. Il n’émet rien et ne lit aucun message.', heure: '10:04', trace: 'Nouvelle borne « iPhone de Léa », canal 6' },
    en: { nom: 'The probe listens', texte: 'The Raspberry Pi records the Wi-Fi access points around it, on 2.4 GHz. It transmits nothing and reads no message.', heure: '10:04', trace: 'New access point “Lea’s iPhone”, channel 6' } },
  { icone: Cable, couleur: 'ciel',
    fr: { nom: 'NetAlertX regarde le câble', texte: 'Il liste les appareils du réseau filaire et note qui arrive et qui part.', heure: '10:04', trace: 'PC-ACCUEIL-01 a quitté le réseau' },
    en: { nom: 'NetAlertX watches the cable', texte: 'It lists devices on the wired network and notes who joins and who leaves.', heure: '10:04', trace: 'PC-ACCUEIL-01 left the network' } },
  { icone: GitMerge, couleur: 'violet',
    fr: { nom: 'AURA rapproche les deux', texte: 'Un poste part, une borne apparaît dans la même minute. Chaque fait est banal. Les deux en même temps valent une vérification.', heure: '10:05', trace: 'La règle « partage de connexion » se déclenche' },
    en: { nom: 'AURA connects the two', texte: 'A computer leaves, an access point appears within the same minute. Each fact is ordinary. Both at once are worth checking.', heure: '10:05', trace: 'The “shared connection” rule is triggered' } },
  { icone: BellRing, couleur: 'corail',
    fr: { nom: 'L’alerte arrive, expliquée', texte: 'La gravité vient des règles. L’IA ne fait que reformuler l’explication en français simple.', heure: '10:05', trace: 'Partage de connexion probable, gravité moyenne' },
    en: { nom: 'The alert arrives, explained', texte: 'Severity comes from the rules. The AI only rewrites the explanation in plain language.', heure: '10:05', trace: 'Probable shared connection, medium severity' } },
  { icone: UserCheck, couleur: 'vert',
    fr: { nom: 'L’administrateur décide', texte: 'Il vérifie sur place, puis marque l’alerte comme résolue ou comme faux positif.', heure: '10:12', trace: 'Prise en compte' },
    en: { nom: 'The administrator decides', texte: 'They check on site, then mark the alert as resolved or as a false positive.', heure: '10:12', trace: 'Acknowledged' } },
] as const;

export default function Parcours() {
  const langue = useLangue();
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
        {etapes.map(({ icone: Icone, couleur, ...e }, i) => {
          const t = e[langue];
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
          <strong>{langue === 'en' ? 'The same alert, minute by minute' : 'La même alerte, minute par minute'}</strong>
          <button type="button" className="parcours__lecture" onClick={jouer} aria-label={lecture ? (langue === 'en' ? 'Pause' : 'Mettre en pause') : (langue === 'en' ? 'Play the steps' : 'Lire les étapes')}>
            {lecture ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          </button>
        </div>
        <ol role="list">
          {etapes.map(({ icone: Icone, couleur, ...e }, i) => {
            const t = e[langue];
            return (
              <li key={couleur} className={`teinte-${couleur}`} data-visible={i <= actif}>
                <time>{t.heure}</time>
                <Icone size={19} aria-hidden="true" />
                <span>{t.trace}</span>
              </li>
            );
          })}
        </ol>
        <p className="parcours__note">{langue === 'en' ? 'Fictional example.' : 'Exemple fictif.'}</p>
      </div>
    </div>
  );
}
