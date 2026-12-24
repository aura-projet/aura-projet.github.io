import { Check, RadioTower, TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLangue } from '../lib/langue';
import './Reperage.css';

/* Repères posés sur la photo de la baie : sonde, appareils connus, puis l'inconnu.
   Les positions sont dans Reperage.css, en % de la photo. */
const reperes = [
  { cle: 'sonde', icone: RadioTower, fr: ['Sonde Wi-Fi', 'Écoute le 2,4\u00a0GHz'], en: ['Wi-Fi probe', 'Listening on 2.4\u00a0GHz'] },
  { cle: 'connus', icone: Check, fr: ['Appareils connus', 'Rien à signaler'], en: ['Known devices', 'Nothing to report'] },
  { cle: 'inconnu', icone: TriangleAlert, fr: ['Appareil inconnu', 'À vérifier'], en: ['Unknown device', 'To be checked'] },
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
      {reperes.map(({ cle, icone: Icone, ...r }, i) => (
        <li key={cle} className={`repere repere--${cle}`} data-vu={i < vus}>
          <span className="repere__cible" aria-hidden="true" />
          <span className="repere__fil" aria-hidden="true" />
          <span className="repere__carte">
            <Icone size={20} aria-hidden="true" />
            <span><strong>{r[langue][0]}</strong><span>{r[langue][1]}</span></span>
          </span>
        </li>
      ))}
    </ul>
  );
}
