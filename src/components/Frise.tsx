import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, BellRing, Cable, Check, GitMerge, Mail, Monitor, Printer, RadioTower, Send, Smartphone, UserCheck, Wifi, WifiLow, HardDrive } from 'lucide-react';
import { localiser, useLangue } from '../lib/langue';
import { FRISE, FRISE_COMMUN } from '../lib/textes';
import './Frise.css';

/* Une même alerte, suivie d'un bout à l'autre. Les heures et noms sont fictifs. */
const etapes = [
  { cle: 'sonde', icone: RadioTower, couleur: 'sarcelle', heure: '10:04' },
  { cle: 'cable', icone: Cable, couleur: 'ciel', heure: '10:04' },
  { cle: 'croisement', icone: GitMerge, couleur: 'violet', heure: '10:05' },
  { cle: 'alerte', icone: BellRing, couleur: 'corail', heure: '10:05' },
  { cle: 'decision', icone: UserCheck, couleur: 'vert', heure: '10:12' },
] as const;
type Cle = (typeof etapes)[number]['cle'];

function Scene({ cle }: { cle: Cle }) {
  const s = localiser(FRISE_COMMUN, useLangue());
  if (cle === 'sonde') return (
    <ul className="scene scene--liste" role="list">
      <li className="joue"><Wifi size={22} aria-hidden="true" /><span><strong>PME-Bureau</strong><small>{s.canal} 1</small></span><em>{s.connue}</em></li>
      <li className="joue"><WifiLow size={22} aria-hidden="true" /><span><strong>Cabinet-Voisin</strong><small>{s.canal} 11</small></span><em>{s.loin}</em></li>
      <li className="joue scene__fort"><Smartphone size={22} aria-hidden="true" /><span><strong>{s.telephone}</strong><small>{s.canal} 6</small></span><em>{s.nouvelle}</em></li>
    </ul>
  );
  if (cle === 'cable') return (
    <ul className="scene scene--liste" role="list">
      <li className="joue"><Printer size={22} aria-hidden="true" /><span><strong>Imprimante-Accueil</strong></span><em className="scene__ok">{s.repond}</em></li>
      <li className="joue"><HardDrive size={22} aria-hidden="true" /><span><strong>NAS-Bureau</strong></span><em className="scene__ok">{s.repond}</em></li>
      <li className="joue scene__absent"><Monitor size={22} aria-hidden="true" /><span><strong>PC-ACCUEIL-01</strong></span><em>{s.muet}</em></li>
    </ul>
  );
  if (cle === 'croisement') return (
    <div className="scene scene--lien">
      <p className="joue"><Monitor size={24} aria-hidden="true" /><strong>PC-ACCUEIL-01</strong><small>{s.parti}</small></p>
      <span className="joue scene__noeud"><ArrowLeftRight size={22} aria-hidden="true" /><small>{s.minute}</small></span>
      <p className="joue"><Smartphone size={24} aria-hidden="true" /><strong>{s.telephone}</strong><small>{s.apparu}</small></p>
    </div>
  );
  if (cle === 'alerte') return (
    <div className="scene scene--alerte">
      <p className="joue scene__titre"><strong>{s.alerte}</strong><em>{s.gravite}</em></p>
      <p className="joue">{s.resume}</p>
      <p className="joue scene__envoi"><span><Mail size={18} aria-hidden="true" />E-mail</span><span><Send size={18} aria-hidden="true" />Telegram</span></p>
    </div>
  );
  return (
    <ol className="scene scene--suivi" role="list">
      <li className="joue"><time>10:05</time><span>{s.recue}</span></li>
      <li className="joue"><time>10:08</time><span>{s.prise}</span></li>
      <li className="joue scene__fini"><time>10:12</time><span><Check size={18} strokeWidth={3} aria-hidden="true" />{s.resolue}</span></li>
    </ol>
  );
}

export default function Frise() {
  const langue = useLangue();
  const liste = useRef<HTMLOListElement>(null);
  // null : sans script ou animations réduites, tout est visible d'emblée.
  const [vues, setVues] = useState<boolean[] | null>(null);

  useEffect(() => {
    const n = liste.current;
    if (!n || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lignes = [...n.children] as HTMLElement[];
    let attente = 0;
    const mesurer = () => {
      attente = 0;
      // La ligne se remplit jusqu'aux deux tiers de l'écran : elle suit la lecture, dans les deux sens.
      const repere = innerHeight * 0.66;
      const cadre = n.getBoundingClientRect();
      n.style.setProperty('--avance', String(Math.min(1, Math.max(0, (repere - cadre.top) / cadre.height))));
      const neuves = lignes.map((l) => l.getBoundingClientRect().top < repere);
      setVues((avant) => (avant && avant.every((v, i) => v === neuves[i]) ? avant : neuves));
    };
    const demander = () => { attente ||= requestAnimationFrame(mesurer); };
    mesurer();
    addEventListener('scroll', demander, { passive: true });
    addEventListener('resize', demander);
    return () => {
      cancelAnimationFrame(attente);
      removeEventListener('scroll', demander);
      removeEventListener('resize', demander);
    };
  }, []);

  return (
    <ol className="frise" role="list" ref={liste} data-i18n-managed="">
      {etapes.map(({ cle, icone: Icone, couleur, heure }, i) => {
        const t = localiser(FRISE[cle], langue);
        return (
          <li key={cle} className={`teinte-${couleur}`} data-vue={vues ? vues[i] : undefined}>
            <span className="frise__noeud"><Icone size={24} aria-hidden="true" /></span>
            <div className="frise__texte">
              <time>{heure}</time>
              <h3>{t.nom}</h3>
              <p>{t.texte}</p>
              <p className="frise__pourquoi">{t.pourquoi}</p>
            </div>
            <Scene cle={cle} />
          </li>
        );
      })}
    </ol>
  );
}
