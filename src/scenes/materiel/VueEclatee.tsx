/**
 * Vue éclatée du matériel AURA, pilotée par le défilement de la page : en descendant, chaque élément
 * s'ouvre et montre ce qu'il contient ; en remontant, tout se referme.
 * Les textes sont une vraie liste dans la page ; la scène 3D s'ajoute quand le navigateur le permet.
 */
import { ArrowLeftRight, ArrowRight, Box, Boxes, Cpu, Plug, Server, Wifi } from 'lucide-react';
import { Component, Suspense, lazy, useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { localiser, useLangue, useTheme } from '../../lib/langue';
import { ETAPES, ETIQUETTES, FLUX, TEXTES } from './contenu';
import type { Reperes } from './Scene3D';
import './VueEclatee.css';

const Scene3D = lazy(() => import('./Scene3D'));

const ICONES = [Box, Cpu, Wifi, Plug, Server, Boxes];
const FIN = ETAPES.length - 1;
/** Mêmes seuils que dans VueEclatee.css. */
const LARGEUR_LARGE = 820;
const DEFILE = '(min-height: 420px)';

class Garde extends Component<{ onErreur: () => void; children: ReactNode }, { casse: boolean }> {
  state = { casse: false };
  static getDerivedStateFromError() {
    return { casse: true };
  }
  componentDidCatch() {
    this.props.onErreur();
  }
  render() {
    return this.state.casse ? null : this.props.children;
  }
}

function webglDisponible(): boolean {
  try {
    const essai = document.createElement('canvas');
    const gl = essai.getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export default function VueEclatee() {
  const langue = useLangue();
  const theme = useTheme();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  const [etape, setEtape] = useState(0);
  const [defile, setDefile] = useState(true);
  const [compact, setCompact] = useState(false);
  const [calme, setCalme] = useState(false);
  const [proche, setProche] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ongletActif, setOngletActif] = useState(true);
  const [pret, setPret] = useState(false);
  const [sans3d, setSans3d] = useState(false);

  const racine = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLDivElement>(null);
  const reperes = useRef<Reperes>({ etiquettes: [], traits: [], flux: [], fleches: [], avance: 0, redessiner: () => {} }).current;

  /* Préférences du visiteur et capacités du navigateur. */
  useEffect(() => {
    if (!webglDisponible()) {
      setSans3d(true);
      return;
    }
    const mouvement = window.matchMedia('(prefers-reduced-motion: reduce)');
    const place = window.matchMedia(DEFILE);
    const maj = () => {
      setCalme(mouvement.matches);
      setDefile(place.matches);
    };
    maj();
    mouvement.addEventListener('change', maj);
    place.addEventListener('change', maj);
    const onglet = () => setOngletActif(!document.hidden);
    document.addEventListener('visibilitychange', onglet);
    return () => {
      mouvement.removeEventListener('change', maj);
      place.removeEventListener('change', maj);
      document.removeEventListener('visibilitychange', onglet);
    };
  }, []);

  /* Chargement de three.js à l'approche, pause hors écran. */
  useEffect(() => {
    const el = racine.current;
    if (!el || sans3d) return;
    const approche = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          setProche(true);
          approche.disconnect();
        }
      },
      { rootMargin: '900px 0px' },
    );
    const presence = new IntersectionObserver((e) => setVisible(e[e.length - 1].isIntersecting));
    approche.observe(el);
    presence.observe(el);
    const ro = new ResizeObserver(() => setCompact(el.clientWidth < LARGEUR_LARGE));
    ro.observe(el);
    return () => {
      approche.disconnect();
      presence.disconnect();
      ro.disconnect();
    };
  }, [sans3d]);

  /* Position du bloc et course disponible pour passer de la première à la dernière étape. */
  const mesurer = useCallback(() => {
    const el = racine.current;
    const bloc = scene.current;
    if (!el || !bloc) return null;
    const haut = parseFloat(getComputedStyle(bloc).top) || 0;
    return { depart: el.getBoundingClientRect().top + window.scrollY - haut, course: el.offsetHeight - bloc.offsetHeight };
  }, []);

  useEffect(() => {
    if (!defile || sans3d) return;
    const suivre = () => {
      const m = mesurer();
      if (!m || m.course < 10) return;
      const libre = Math.min(Math.max((window.scrollY - m.depart) / m.course, 0), 1) * FIN;
      // Animations réduites : le défilement change d'étape d'un coup, avec un simple fondu.
      const p = calme ? Math.round(libre) : libre;
      if (Math.abs(p - reperes.avance) < 0.0005) return;
      reperes.avance = p;
      if (calme) toile.current?.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
      setEtape(Math.round(p));
      reperes.redessiner();
    };
    suivre();
    window.addEventListener('scroll', suivre, { passive: true });
    window.addEventListener('resize', suivre);
    return () => {
      window.removeEventListener('scroll', suivre);
      window.removeEventListener('resize', suivre);
    };
  }, [defile, calme, sans3d, mesurer, reperes]);

  const aller = useCallback(
    (i: number) => {
      const m = defile ? mesurer() : null;
      if (m) {
        window.scrollTo({ top: m.depart + (m.course * i) / FIN, behavior: calme ? 'instant' : 'smooth' });
        return;
      }
      reperes.avance = i;
      setEtape(i);
      reperes.redessiner();
    },
    [defile, calme, mesurer, reperes],
  );
  const versPiece = useCallback((i: number) => aller(i + 1), [aller]);
  const estPret = useCallback(() => setPret(true), []);
  const panne = useCallback(() => setSans3d(true), []);

  /* Les étiquettes changent de taille avec la langue ou la police : la scène les replace. */
  useEffect(() => reperes.redessiner(), [reperes, langue, etape, compact, pret]);

  const t = (texte: { fr: string; en: string }) => localiser(texte, langue);

  return (
    <section ref={racine} className={`eclate${sans3d ? ' eclate--texte' : ''}${pret ? ' eclate--pret' : ''}`} data-i18n-managed data-etape={etape}>
      <div className="eclate-scene" ref={scene}>
        <div className="eclate-vue">
          <div className="eclate-toile" ref={toile} aria-hidden="true">
            {proche && !sans3d && (
              <Garde onErreur={panne}>
                <Suspense fallback={null}>
                  <Scene3D
                    compact={compact}
                    theme={theme}
                    calme={calme}
                    actif={visible && ongletActif}
                    reperes={reperes}
                    onPiece={versPiece}
                    onPret={estPret}
                  />
                </Suspense>
              </Garde>
            )}
          </div>
          {!pret && <p className="eclate-charge">{t(TEXTES.charge)}</p>}

          <svg className="eclate-traits" aria-hidden="true" focusable="false">
            <defs>
              <marker id={uid} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7">
                <circle cx="5" cy="5" r="4" className="eclate-point" />
              </marker>
            </defs>
            {ETIQUETTES.map((e, i) => (
              <path
                key={e.ancre}
                className="eclate-trait"
                data-visible={e.etapes.includes(etape) || undefined}
                markerEnd={`url(#${uid})`}
                ref={(el) => {
                  reperes.traits[i] = el;
                }}
              />
            ))}
          </svg>

          <div className="eclate-calque" aria-hidden="true">
            {FLUX.map((f, i) => (
              <span
                key={f.id}
                className="eclate-puce"
                data-visible={etape === FIN || undefined}
                ref={(el) => {
                  reperes.flux[i] = el;
                }}
              >
                <span
                  className="eclate-puce-fleche"
                  ref={(el) => {
                    reperes.fleches[i] = el;
                  }}
                >
                  {f.double ? <ArrowLeftRight size={14} strokeWidth={2.2} /> : <ArrowRight size={14} strokeWidth={2.2} />}
                </span>
                {t(f.texte)}
              </span>
            ))}
            {ETIQUETTES.map((e, i) => (
              <span
                key={e.ancre}
                className="eclate-etiquette"
                data-visible={e.etapes.includes(etape) || undefined}
                ref={(el) => {
                  reperes.etiquettes[i] = el;
                }}
              >
                <strong>{t(e.nom)}</strong>
                {e.texte && <span>{t(e.texte)}</span>}
              </span>
            ))}
          </div>
          <p className="eclate-aide" aria-hidden="true">{defile && etape === 0 ? t(TEXTES.defile) : t(TEXTES.aide)}</p>
        </div>

        <ol className="eclate-etapes" role="list" aria-label={t(TEXTES.liste)}>
          {ETAPES.map((e, i) => {
            const Icone = ICONES[i];
            return (
              <li key={e.id} className="eclate-etape" data-active={i === etape || undefined} data-faite={i < etape || undefined}>
                <button type="button" aria-current={i === etape ? 'step' : undefined} onClick={() => aller(i)}>
                  <Icone size={20} strokeWidth={1.9} aria-hidden="true" />
                  <span className="eclate-nom">{t(e.nom)}</span>
                </button>
                <div className="eclate-detail">
                  <div>
                    <p className="eclate-titre" aria-hidden="true">{t(e.nom)}</p>
                    <p>{t(e.role)}</p>
                    {e.faits.length > 0 && (
                      <ul role="list">
                        {e.faits.map((f) => (
                          <li key={f.fr}>{t(f)}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
