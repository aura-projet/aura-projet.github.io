/**
 * Démontage du matériel : 101 images calculées à l'avance avec Blender (tools/rendu3d), choisies par le défilement.
 * Les étiquettes suivent les pièces grâce aux positions relevées dans Blender pour chaque image.
 */
import { useEffect, useRef } from 'react';
import { ETAPES, ETIQUETTES } from './contenu';
import points from './points.json';

export type Reperes = {
  /** Une étiquette et son trait par entrée de ETIQUETTES. */
  etiquettes: (HTMLElement | null)[];
  traits: (SVGPathElement | null)[];
  flux: (HTMLElement | null)[];
  fleches: (HTMLElement | null)[];
  /** Avancement du défilement : 0 = assemblé, 1 à 4 = un élément ouvert, 5 = tout démonté. */
  avance: number;
  redessiner: () => void;
};

type Props = { compact: boolean; calme: boolean; actif: boolean; reperes: Reperes; onPret: () => void; onPanne: () => void };
type Point = [number, number];

const FIN = ETAPES.length - 1;
const PAR_ETAPE = 20;
/** Même seuil que dans VueEclatee.css. */
const ETROIT = 460;
/** Même valeur que le fond de .eclate-vue. */
const FOND = '#121317';
const NB = FIN * PAR_ETAPE + 1;
const ANCRES = points.ancres as unknown as Record<string, Record<string, Point>>;
const FLUX = points.flux as unknown as [Point, Point, Point][];

const arrondi = (n: number) => Math.round(n * 10) / 10;
const borner = (n: number, a: number, b: number) => (n < a ? a : n > b ? b : n);
/** Étapes larges et basses : les étiquettes vont dans les coins. */
const enCoins = (etape: number) => etape === 0 || etape === FIN;

/** Les étapes d'abord, puis leurs milieux, puis le reste : le film est utilisable avant d'être complet. */
function ordre(econome: boolean): number[] {
  const rang = (i: number) => (i % PAR_ETAPE === 0 ? 0 : i % 10 === 0 ? 1 : i % 5 === 0 ? 2 : 3);
  return Array.from({ length: NB }, (_, i) => i)
    .filter((i) => !econome || rang(i) === 0)
    .sort((a, b) => rang(a) - rang(b) || a - b);
}

export default function Film({ compact, calme, actif, reperes, onPret, onPanne }: Props) {
  const toile = useRef<HTMLCanvasElement>(null);
  const images = useRef<(HTMLImageElement | undefined)[]>([]);
  const etat = useRef({ x: reperes.avance, demande: 0, avant: 0, dessinee: -1, pret: false }).current;
  const rappels = useRef({ onPret, onPanne });
  rappels.current = { onPret, onPanne };
  const reglages = useRef({ calme, actif });
  reglages.current = { calme, actif };

  useEffect(() => {
    const c = toile.current;
    const g = c?.getContext('2d');
    if (!c || !g) {
      rappels.current.onPanne();
      return;
    }
    let vivant = true;
    let L = 0;
    let H = 0;

    /** Montage complet et vue finale tiennent en entier ; les étapes de détail débordent un peu sur les bords. */
    const cadre = () => {
      const pres = borner(Math.min(etat.x, FIN - etat.x), 0, 1);
      const cote = Math.min(Math.max(L, H), Math.min(L, H) * (1 + 0.12 * pres));
      return { cote, ox: (L - cote) / 2, oy: (H - cote) / 2 };
    };

    const tracer = () => {
      const { cote, ox, oy } = cadre();
      const etape = Math.round(reperes.avance);
      // Entre deux étapes, les pièces visées sortent du cadre : les étiquettes s'effacent le temps du passage.
      c.closest('.eclate')?.toggleAttribute('data-passage', Math.abs(etat.x - etape) > 0.28);
      const n = borner(Math.round(etat.x * PAR_ETAPE), 0, NB - 1);
      const lire = (ancre: string): Point | undefined => {
        const p = ANCRES[ancre]?.[n];
        return p && [ox + p[0] * cote, oy + p[1] * cote];
      };
      const bord = compact ? 8 : Math.max(14, L * 0.03);

      if (enCoins(etape)) {
        const marge = compact ? 8 : Math.max(14, H * 0.07);
        ETIQUETTES.forEach((e, i) => {
          const el = reperes.etiquettes[i];
          const p = e.etapes.includes(etape) ? lire(e.ancre) : undefined;
          if (!el || !p) return;
          const l = el.offsetWidth;
          const gauche = e.cote < 0 ? bord : L - bord - l;
          const haut = e.haut ? marge : H - el.offsetHeight - Math.max(30, marge);
          el.style.transform = `translate(${arrondi(gauche)}px,${arrondi(haut)}px)`;
          reperes.traits[i]?.setAttribute('d', `M${arrondi(borner(p[0], gauche + 14, gauche + l - 14))} ${arrondi(e.haut ? haut + el.offsetHeight : haut)}L${arrondi(p[0])} ${arrondi(p[1])}`);
        });
      } else if (L < ETROIT) {
        // Téléphone : les étiquettes s'empilent en haut et en bas, pour ne pas cacher les pièces.
        for (const cote_ of [-1, 1] as const) {
          for (const enHaut of [true, false]) {
            const pile: { i: number; x: number; y: number }[] = [];
            ETIQUETTES.forEach((e, i) => {
              const p = e.cote === cote_ && e.etapes.includes(etape) ? lire(e.ancre) : undefined;
              const repos = ANCRES[e.ancre]?.[etape * PAR_ETAPE];
              if (p && repos && repos[1] < 0.45 === enHaut) pile.push({ i, x: p[0], y: p[1] });
            });
            // La dernière, au contact de l'image, vise la pièce la plus proche du bord : les traits ne se croisent pas.
            pile.sort((a, b) => (b.x - a.x) * -cote_);
            let pris = 8;
            pile.forEach((e, rang) => {
              const el = reperes.etiquettes[e.i];
              if (!el) return;
              const l = el.offsetWidth;
              const h = el.offsetHeight;
              const gauche = cote_ < 0 ? bord : L - bord - l;
              const haut = enHaut ? pris : H - pris - h;
              pris += h + 6;
              el.style.transform = `translate(${arrondi(gauche)}px,${arrondi(haut)}px)`;
              const derniere = rang === pile.length - 1;
              const sx = derniere ? borner(e.x, gauche + 14, gauche + l - 14) : cote_ < 0 ? gauche + l : gauche;
              const sy = derniere ? (enHaut ? haut + h : haut) : haut + h / 2;
              reperes.traits[e.i]?.setAttribute('d', `M${arrondi(sx)} ${arrondi(sy)}L${arrondi(e.x)} ${arrondi(e.y)}`);
            });
          }
        }
      } else {
        for (const cote_ of [-1, 1] as const) {
          // Les étiquettes d'un même côté se rangent de haut en bas sans se toucher.
          const pile: { i: number; x: number; y: number; l: number; h: number; haut: number }[] = [];
          ETIQUETTES.forEach((e, i) => {
            const el = reperes.etiquettes[i];
            const p = e.cote === cote_ && e.etapes.includes(etape) ? lire(e.ancre) : undefined;
            if (!el || !p) return;
            const h = el.offsetHeight;
            pile.push({ i, x: p[0], y: p[1], l: el.offsetWidth, h, haut: p[1] - h / 2 });
          });
          pile.sort((a, b) => a.y - b.y);
          let libre = 8;
          for (const e of pile) {
            e.haut = Math.max(e.haut, libre);
            libre = e.haut + e.h + 8;
          }
          let limite = H - 8;
          for (const e of [...pile].reverse()) {
            e.haut = Math.min(e.haut, limite - e.h);
            limite = e.haut - 8;
          }
          for (const e of pile) {
            const gauche = cote_ < 0 ? bord : L - bord - e.l;
            reperes.etiquettes[e.i]!.style.transform = `translate(${arrondi(gauche)}px,${arrondi(e.haut)}px)`;
            const sx = cote_ < 0 ? gauche + e.l : gauche;
            // Quand l'étiquette couvre déjà le point visé, pas de trait.
            const utile = cote_ < 0 ? e.x - sx > 6 : sx - e.x > 6;
            reperes.traits[e.i]?.setAttribute('d', utile ? `M${arrondi(sx)} ${arrondi(e.haut + e.h / 2)}L${arrondi(e.x)} ${arrondi(e.y)}` : '');
          }
        }
      }

      FLUX.forEach(([de, vers, milieu], i) => {
        const puce = reperes.flux[i];
        if (!puce) return;
        const demi = puce.offsetWidth / 2 + 4;
        const x = borner(ox + milieu[0] * cote, demi, L - demi);
        const y = borner(oy + milieu[1] * cote, 14, H - 14);
        puce.style.transform = `translate(${arrondi(x)}px,${arrondi(y)}px) translate(-50%,-50%)`;
        const angle = (Math.atan2(vers[1] - de[1], vers[0] - de[0]) * 180) / Math.PI;
        const fleche = reperes.fleches[i];
        if (fleche) fleche.style.transform = `rotate(${Math.round(angle)}deg)`;
      });
    };

    /** L'image voulue, ou la plus proche déjà arrivée. */
    const proche = (n: number) => {
      for (let d = 0; d < NB; d++) for (const k of [n - d, n + d]) if (images.current[k]) return k;
      return -1;
    };

    const image = (t: number) => {
      etat.demande = 0;
      if (!vivant || L < 2 || H < 2) return;
      const cible = reperes.avance;
      const dt = Math.min((t - etat.avant) / 1000, 0.1);
      etat.avant = t;
      // Rattrapage doux : une molette qui saute de 100 px ne se voit pas.
      etat.x += (cible - etat.x) * (reglages.current.calme ? 1 : 1 - Math.exp(-dt * 11));
      if (Math.abs(cible - etat.x) < 0.004) etat.x = cible;
      const k = proche(borner(Math.round(etat.x * PAR_ETAPE), 0, NB - 1));
      if (k >= 0) {
        if (k !== etat.dessinee) {
          const { cote, ox, oy } = cadre();
          const r = c.width / L;
          g.setTransform(r, 0, 0, r, 0, 0);
          g.clearRect(0, 0, L, H);
          g.drawImage(images.current[k]!, ox, oy, cote, cote);
          // Vue plus large (ou plus haute) que l'image : ses bords se fondent dans le fond de studio.
          const fondre = (x: number, y: number, dx: number, dy: number) => {
            const d = g.createLinearGradient(x, y, x + dx, y + dy);
            d.addColorStop(0, FOND);
            d.addColorStop(1, `${FOND}00`);
            g.fillStyle = d;
            g.fillRect(Math.min(x, x + dx), Math.min(y, y + dy), Math.abs(dx) || cote, Math.abs(dy) || cote);
          };
          const f = cote * 0.16;
          if (ox > 0) {
            fondre(ox - 1, oy, f, 0);
            fondre(ox + cote + 1, oy, -f, 0);
          }
          if (oy > 0) {
            fondre(ox, oy - 1, 0, f);
            fondre(ox, oy + cote + 1, 0, -f);
          }
          etat.dessinee = k;
        }
        tracer();
        if (!etat.pret) {
          etat.pret = true;
          rappels.current.onPret();
        }
      }
      if (etat.x !== cible) demander();
    };
    const demander = () => {
      if (etat.demande || !reglages.current.actif) return;
      etat.demande = requestAnimationFrame(image);
    };
    reperes.redessiner = demander;

    const ro = new ResizeObserver(() => {
      L = c.clientWidth;
      H = c.clientHeight;
      const r = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(L * r);
      c.height = Math.round(H * r);
      etat.dessinee = -1;
      demander();
    });
    ro.observe(c);

    /* Chargement par petits groupes, dans l'ordre utile. */
    const lien = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const taille = Math.min(c.clientWidth, c.clientHeight) * Math.min(window.devicePixelRatio || 1, 2) > 760 && c.clientWidth > ETROIT ? 'grand' : 'petit';
    const file = ordre(Boolean(lien?.saveData));
    let ratees = 0;
    const suivante = async (): Promise<void> => {
      const i = file.shift();
      if (i === undefined || !vivant) return;
      const im = new Image();
      im.src = `/assets/img/demontage/${taille}/${String(i).padStart(3, '0')}.webp`;
      try {
        await im.decode();
        if (!vivant) return;
        images.current[i] = im;
        // Une image plus juste que celle affichée vient d'arriver.
        demander();
      } catch {
        if (vivant && ++ratees > 5 && !etat.pret) rappels.current.onPanne();
      }
      return suivante();
    };
    for (let n = 0; n < 6; n++) void suivante();

    return () => {
      vivant = false;
      ro.disconnect();
      cancelAnimationFrame(etat.demande);
      etat.demande = 0;
      reperes.redessiner = () => {};
    };
  }, [compact, etat, reperes]);

  useEffect(() => {
    if (actif) reperes.redessiner();
  }, [actif, reperes]);

  return <canvas ref={toile} className="eclate-film" />;
}
