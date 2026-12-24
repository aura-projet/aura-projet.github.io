import { useRef, useState, type KeyboardEvent } from 'react';
import { Bell, LayoutDashboard, RadioTower, Server } from 'lucide-react';
import { useLangue } from '../lib/langue';
import './Ecrans.css';

const ecrans = [
  { cle: 'supervision', icone: LayoutDashboard, couleur: 'lavande', fr: 'Supervision', en: 'Overview',
    texte: { fr: 'Tous les appareils vus, rangés par réseau. Les inconnus et les alertes ressortent.', en: 'Every device seen, sorted by network. Unknown ones and alerts stand out.' } },
  { cle: 'alertes', icone: Bell, couleur: 'rose', fr: 'Alertes', en: 'Alerts',
    texte: { fr: 'Ce qui s’est passé, pourquoi c’est suspect et quoi faire. L’administrateur décide.', en: 'What happened, why it looks suspicious and what to do. The administrator decides.' } },
  { cle: 'spectre', icone: RadioTower, couleur: 'sarcelle', fr: 'Spectre Wi-Fi', en: 'Wi-Fi spectrum',
    texte: { fr: 'Les bornes captées par la sonde, canal par canal, en 2,4 GHz.', en: 'Access points picked up by the probe, channel by channel, on 2.4 GHz.' } },
  { cle: 'systeme', icone: Server, couleur: 'ciel', fr: 'Système', en: 'System',
    texte: { fr: 'L’état de la sonde, du serveur et des sources, avec leurs limites.', en: 'The state of the probe, the server and the sources, with their limits.' } },
] as const;

export default function Ecrans() {
  const langue = useLangue();
  const [actif, setActif] = useState(0);
  const onglets = useRef<(HTMLButtonElement | null)[]>([]);
  const ecran = ecrans[actif]!;

  function clavier(e: KeyboardEvent) {
    const pas = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!pas) return;
    e.preventDefault();
    const suivant = (actif + pas + ecrans.length) % ecrans.length;
    setActif(suivant);
    onglets.current[suivant]?.focus();
  }

  return (
    <div className="ecrans" data-i18n-managed="">
      <div className="ecrans__onglets" role="tablist" aria-label={langue === 'en' ? 'Dashboard screens' : 'Écrans du tableau de bord'} onKeyDown={clavier}>
        {ecrans.map(({ cle, icone: Icone, couleur, fr, en }, i) => (
          <button key={cle} ref={(n) => { onglets.current[i] = n; }} type="button" role="tab" id={`onglet-${cle}`} aria-controls="ecran-panneau"
            aria-selected={i === actif} tabIndex={i === actif ? 0 : -1} className={`teinte-${couleur}`} onClick={() => setActif(i)}>
            <Icone size={19} aria-hidden="true" />
            <span>{langue === 'en' ? en : fr}</span>
          </button>
        ))}
      </div>
      <div id="ecran-panneau" role="tabpanel" aria-labelledby={`onglet-${ecran.cle}`} className={`ecrans__panneau teinte-${ecran.couleur}`}>
        <p className="ecrans__texte">{ecran.texte[langue]}</p>
        <div className="ecrans__scene" key={ecran.cle}>
          <picture className="ecrans__bureau">
            <img src={`/assets/img/console/${ecran.cle}-bureau.webp`} width="1366" height="800" loading="lazy" decoding="async"
              alt={langue === 'en' ? `${ecran.en} screen on a computer` : `Écran ${ecran.fr} sur ordinateur`} />
          </picture>
          <img className="ecrans__mobile" src={`/assets/img/console/${ecran.cle}-mobile.webp`} width="390" height="780" loading="lazy" decoding="async"
            alt={langue === 'en' ? `${ecran.en} screen on a phone` : `Écran ${ecran.fr} sur téléphone`} />
        </div>
      </div>
    </div>
  );
}
