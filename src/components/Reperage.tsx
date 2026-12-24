import { Check, RadioTower, TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { localiser, useLangue } from '../lib/langue';
import { REPERAGE } from '../lib/textes';
import './Reperage.css';

/* Repères posés sur la photo de la baie : sonde, appareils connus, puis l'inconnu.
   Les positions sont dans Reperage.css, en % de la photo. */
const reperes = [
  { cle: 'sonde', icone: RadioTower },
  { cle: 'connus', icone: Check },
  { cle: 'inconnu', icone: TriangleAlert },
] as const;

export default function Reperage() {
  const langue = useLangue();
  const [vus, setVus] = useState<number>(reperes.length);

  // Les repères arrivent un par un au chargement, sauf si les animations sont réduites.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setVus(0);
    const minuteurs = [500, 1300, 2300].map((ms, i) => setTimeout(() => setVus(i + 1), ms));
    return () => minuteurs.forEach(clearTimeout);
  }, []);

  return (
    <ul className="reperage" role="list" data-i18n-managed="">
      {reperes.map(({ cle, icone: Icone }, i) => {
        const [nom, etat] = localiser(REPERAGE[cle], langue);
        return (
        <li key={cle} className={`repere repere--${cle}`} data-vu={i < vus}>
          <span className="repere__cible" aria-hidden="true" />
          <span className="repere__fil" aria-hidden="true" />
          <span className="repere__carte">
            <Icone size={20} aria-hidden="true" />
            <span><strong>{nom}</strong><span>{etat}</span></span>
          </span>
        </li>
        );
      })}
    </ul>
  );
}
