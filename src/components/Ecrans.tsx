import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Bell, LayoutDashboard, RadioTower, Server } from 'lucide-react';
import { localiser, useLangue } from '../lib/langue';
import { ECRANS, ECRANS_COMMUN } from '../lib/textes';
import './Ecrans.css';

const ecrans = [
  { cle: 'supervision', icone: LayoutDashboard, couleur: 'lavande' },
  { cle: 'alertes', icone: Bell, couleur: 'rose' },
  { cle: 'spectre', icone: RadioTower, couleur: 'sarcelle' },
  { cle: 'systeme', icone: Server, couleur: 'ciel' },
] as const;

export default function Ecrans() {
  const langue = useLangue();
  const [actif, setActif] = useState(0);
  const onglets = useRef<(HTMLButtonElement | null)[]>([]);
  const ecran = ecrans[actif]!;
  const t = localiser(ECRANS[ecran.cle], langue);
  const c = localiser(ECRANS_COMMUN, langue);

  // Les autres écrans se chargent une fois le premier affiché : changer d'onglet ne laisse pas de cadre vide.
  useEffect(() => {
    const minuteur = setTimeout(() => {
      const telephone = matchMedia('(max-width: 640px)').matches;
      for (const { cle } of ecrans.slice(1)) new Image().src = `/assets/img/console/${cle}-${telephone ? 'mobile' : 'bureau'}.webp`;
    }, 1200);
    return () => clearTimeout(minuteur);
  }, []);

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
      <div className="ecrans__onglets" role="tablist" aria-label={c.liste} onKeyDown={clavier}>
        {ecrans.map(({ cle, icone: Icone, couleur }, i) => (
          <button key={cle} ref={(n) => { onglets.current[i] = n; }} type="button" role="tab" id={`onglet-${cle}`} aria-controls="ecran-panneau"
            aria-selected={i === actif} tabIndex={i === actif ? 0 : -1} className={`teinte-${couleur}`} onClick={() => setActif(i)}>
            <Icone size={19} aria-hidden="true" />
            <span>{localiser(ECRANS[cle], langue).nom}</span>
          </button>
        ))}
      </div>
      <div id="ecran-panneau" role="tabpanel" aria-labelledby={`onglet-${ecran.cle}`} className={`ecrans__panneau teinte-${ecran.couleur}`}>
        <p className="ecrans__texte">{t.texte}</p>
        <div className="ecrans__scene" key={ecran.cle}>
          <picture className="ecrans__bureau">
            <img src={`/assets/img/console/${ecran.cle}-bureau.webp`} width="1366" height="800" loading="lazy" decoding="async"
              alt={`${t.nom}, ${c.bureau}`} />
          </picture>
          <img className="ecrans__mobile" src={`/assets/img/console/${ecran.cle}-mobile.webp`} width="390" height="780" loading="lazy" decoding="async"
            alt={`${t.nom}, ${c.mobile}`} />
        </div>
      </div>
    </div>
  );
}
