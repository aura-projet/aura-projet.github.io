/**
 * Le parcours d'une alerte en trois photos animées. Les tracés sont calés sur les photos (repère de 1100 x 824) :
 * si une photo change, les coordonnées changent aussi.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BellRing, Cable, Wifi, type LucideIcon } from 'lucide-react';
import { localiser, useLangue } from '../lib/langue';
import { PARCOURS } from '../lib/textes';
import './Parcours.css';

/* Voyants du switch, relevés sur la photo. */
const VOYANTS = [[190, 427], [238, 415], [286, 405], [332, 395], [376, 386], [433, 373], [471, 365], [625, 332], [656, 322], [688, 315], [728, 306], [776, 298], [817, 288]] as const;
const CABLE_MUR = 'M650 537 C684 520 706 492 734 470 S776 438 818 424';
const CABLE_MAIN = 'M738 824 C738 740 730 650 714 588 C700 530 672 486 634 448 L596 412';
/* L'écran du téléphone, puis la notification dessinée dans sa perspective. */
const ECRAN = '694,335 848,317 1040,469 868,495';
const point = (u: number, v: number) => {
  const c = [[694, 335], [848, 317], [1040, 469], [868, 495]] as const;
  return [0, 1].map((k) => Math.round((1 - v) * ((1 - u) * c[0][k]! + u * c[1][k]!) + v * ((1 - u) * c[3][k]! + u * c[2][k]!))).join(',');
};
const cadre = (u: number, v: number, l: number, h: number) => [point(u, v), point(u + l, v), point(u + l, v + h), point(u, v + h)].join(' ');

const TRACES: Record<keyof typeof PARCOURS, ReactNode> = {
  ecouter: <>
    {[0, 1, 2, 3].map((i) => <ellipse key={i} className={`parcours__onde parcours__onde--${i}`} cx="655" cy="372" rx="430" ry="300" />)}
    <path className="parcours__trace" d={CABLE_MUR} />
    <path className="parcours__signal" d={CABLE_MUR} pathLength={100} />
  </>,
  trouver: <>
    {VOYANTS.map(([x, y], i) => <circle key={x} className={`parcours__voyant parcours__voyant--${i % 4}`} cx={x} cy={y} r="11" />)}
    <path className="parcours__trace" d={CABLE_MAIN} />
    <path className="parcours__signal" d={CABLE_MAIN} pathLength={100} />
    <circle className="parcours__contact" cx="566" cy="396" r="46" />
  </>,
  prevenir: <>
    <polygon className="parcours__ecran" points={ECRAN} />
    <g className="parcours__notif">
      <polygon points={cadre(0.07, 0.24, 0.86, 0.3)} />
      <polygon data-icone="" points={cadre(0.13, 0.3, 0.15, 0.09)} />
      <polygon data-titre="" points={cadre(0.35, 0.3, 0.46, 0.03)} />
      <polygon data-ligne="" points={cadre(0.35, 0.365, 0.34, 0.022)} />
      <polygon data-ligne="" points={cadre(0.13, 0.44, 0.68, 0.022)} />
    </g>
    <polygon className="parcours__contour" points={ECRAN} />
  </>,
};
const ETAPES: { cle: keyof typeof PARCOURS; photo: string; icone: LucideIcon; couleur: string }[] = [
  { cle: 'ecouter', photo: 'borne', icone: Wifi, couleur: 'sarcelle' },
  { cle: 'trouver', photo: 'inconnu', icone: Cable, couleur: 'jaune' },
  { cle: 'prevenir', photo: 'partage', icone: BellRing, couleur: 'corail' },
];

export default function Parcours() {
  const langue = useLangue();
  const liste = useRef<HTMLOListElement>(null);
  const [visibles, setVisibles] = useState<string[]>([]);

  // Une scène ne joue que lorsqu'elle est à l'écran.
  useEffect(() => {
    const oeil = new IntersectionObserver((vus) => setVisibles((avant) => {
      const suite = new Set(avant);
      for (const v of vus) { const cle = (v.target as HTMLElement).dataset.cle!; if (v.isIntersecting) suite.add(cle); else suite.delete(cle); }
      return [...suite];
    }), { threshold: 0.3 });
    for (const li of liste.current?.children ?? []) oeil.observe(li);
    return () => oeil.disconnect();
  }, []);

  return (
    <ol className="parcours" role="list" ref={liste} data-i18n-managed="">
      {ETAPES.map(({ cle, photo, icone: Icone, couleur }, i) => {
        const t = localiser(PARCOURS[cle], langue);
        return (
          <li key={cle} data-cle={cle} data-joue={visibles.includes(cle) || undefined} className={`teinte-${couleur}`}>
            <div className="parcours__texte">
              <p className="parcours__rang"><Icone size={24} aria-hidden="true" />{i + 1}</p>
              <h3>{t.nom}</h3>
              <p>{t.texte}</p>
            </div>
            <figure className="parcours__scene">
              <div className="parcours__camera">
                <img src={`/assets/img/photos/${photo}-g.webp`} srcSet={`/assets/img/photos/${photo}-p.webp 640w, /assets/img/photos/${photo}-g.webp 1100w`} sizes="(max-width: 860px) 100vw, 720px" alt="" width="1100" height="824" loading="lazy" decoding="async" />
                <svg viewBox="0 0 1100 824" aria-hidden="true">{TRACES[cle]}</svg>
              </div>
              <figcaption className="parcours__repere"><strong>{t.repere}</strong><span>{t.detail}</span></figcaption>
            </figure>
          </li>
        );
      })}
    </ol>
  );
}
