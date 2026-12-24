import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Bell, LayoutDashboard, Maximize2, MonitorSmartphone, MoveHorizontal, RadioTower, Server } from 'lucide-react';
import { localiser, useLangue } from '../lib/langue';
import { ECRANS, ECRANS_COMMUN } from '../lib/textes';
import './Ecrans.css';

/* `depart` : part de l'image passée au premier affichage sur téléphone, pour commencer après le menu du dashboard. */
const ecrans = [
  { cle: 'supervision', icone: LayoutDashboard, couleur: 'lavande', depart: 0.176 },
  { cle: 'appareils', icone: MonitorSmartphone, couleur: 'jaune', depart: 0.17 },
  { cle: 'alertes', icone: Bell, couleur: 'rose', depart: 0.53 },
  { cle: 'spectre', icone: RadioTower, couleur: 'sarcelle', depart: 0.17 },
  { cle: 'systeme', icone: Server, couleur: 'ciel', depart: 0.18 },
] as const;
const image = (cle: string) => `/assets/img/console/${cle}.webp`;

export default function Ecrans() {
  const langue = useLangue();
  const [actif, setActif] = useState(0);
  const [glisse, setGlisse] = useState(false);
  const onglets = useRef<(HTMLButtonElement | null)[]>([]);
  const cadre = useRef<HTMLDivElement>(null);
  const ecran = ecrans[actif]!;
  const t = localiser(ECRANS[ecran.cle], langue);
  const c = localiser(ECRANS_COMMUN, langue);

  // Les autres écrans se chargent une fois le premier affiché : changer d'onglet ne laisse pas de cadre vide.
  useEffect(() => {
    const minuteur = setTimeout(() => { for (const { cle } of ecrans.slice(1)) new Image().src = image(cle); }, 1200);
    return () => clearTimeout(minuteur);
  }, []);

  useEffect(() => {
    const n = cadre.current;
    if (n) n.scrollLeft = n.scrollWidth * ecran.depart;
  }, [ecran]);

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
        <div className="ecrans__cadre" ref={cadre} data-defile="" tabIndex={0} role="group" aria-label={t.nom} onPointerDown={() => setGlisse(true)}>
          <img key={ecran.cle} src={image(ecran.cle)} width="1366" height="1160" loading="lazy" decoding="async" alt={`${t.nom}, ${c.vue}`} />
        </div>
        <p className="ecrans__pied">
          <span data-fait={glisse || undefined}><MoveHorizontal size={18} aria-hidden="true" />{c.glisser}</span>
          <a className="lien" href={image(ecran.cle)} target="_blank" rel="noopener"><Maximize2 size={17} aria-hidden="true" />{c.grand}</a>
        </p>
      </div>
    </div>
  );
}
