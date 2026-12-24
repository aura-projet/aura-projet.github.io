/**
 * Vue éclatée du matériel AURA : Raspberry Pi, sonde Alfa, alimentation et machine virtuelle.
 * Le texte est une vraie liste dans la page ; la scène 3D vient s'ajouter quand le navigateur le permet.
 */
import { ArrowLeftRight, ArrowRight, Cpu, Layers, Plug, Wifi } from 'lucide-react';
import { Component, Suspense, lazy, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useLangue, useTheme } from '../../lib/langue';
import { FLUX, PIECES, TEXTES } from './contenu';
import type { Reperes } from './Scene3D';
import './VueEclatee.css';

const Scene3D = lazy(() => import('./Scene3D'));

const ICONES = { pi: Cpu, alfa: Wifi, alim: Plug, vm: Layers };
const LARGEUR_LARGE = 900;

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

  const [eclate, setEclate] = useState(false);
  const [choix, setChoix] = useState<number | null>(null);
  const [compact, setCompact] = useState(false);
  const [calme, setCalme] = useState(false);
  const [proche, setProche] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ongletActif, setOngletActif] = useState(true);
  const [pret, setPret] = useState(false);
  const [sans3d, setSans3d] = useState(false);

  const racine = useRef<HTMLElement>(null);
  const vue = useRef<HTMLDivElement>(null);
  const etiquettes = useRef<(HTMLLIElement | null)[]>([]);
  const touche = useRef(false);
  const reperes = useRef<Reperes>({
    traits: [],
    pastilles: [],
    flux: [],
    fleches: [],
    departs: new Float32Array(PIECES.length * 3),
    redessiner: () => {},
  }).current;

  /* Préférences du visiteur et capacités du navigateur. */
  useEffect(() => {
    if (!webglDisponible()) {
      setSans3d(true);
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const maj = () => {
      setCalme(mq.matches);
      // Sans animation, on montre directement le matériel démonté.
      if (mq.matches && !touche.current) setEclate(true);
    };
    maj();
    mq.addEventListener('change', maj);
    const onglet = () => setOngletActif(!document.hidden);
    document.addEventListener('visibilitychange', onglet);
    return () => {
      mq.removeEventListener('change', maj);
      document.removeEventListener('visibilitychange', onglet);
    };
  }, []);

  /* Chargement de three.js à l'approche, pause hors écran. */
  useEffect(() => {
    const el = vue.current;
    if (!el || sans3d) return;
    const approche = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          setProche(true);
          approche.disconnect();
        }
      },
      { rootMargin: '700px 0px' },
    );
    const presence = new IntersectionObserver((e) => setVisible(e[e.length - 1].isIntersecting), { threshold: [0, 0.5] });
    approche.observe(el);
    presence.observe(el);
    return () => {
      approche.disconnect();
      presence.disconnect();
    };
  }, [sans3d]);

  /* La première fois que la scène est bien à l'écran, elle se démonte toute seule. */
  useEffect(() => {
    const el = vue.current;
    if (!el || !pret || calme || touche.current) return;
    let minuteur = 0;
    const io = new IntersectionObserver(
      (e) => {
        if (!e[e.length - 1].isIntersecting) return;
        io.disconnect();
        minuteur = window.setTimeout(() => {
          if (!touche.current) setEclate(true);
        }, 650);
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(minuteur);
    };
  }, [pret, calme]);

  /* Largeur disponible : étiquettes autour de l'objet, ou pastilles numérotées et onglets. */
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCompact(el.clientWidth < LARGEUR_LARGE));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Point de départ de chaque trait : le bord de l'étiquette tourné vers l'objet. */
  const mesurer = useCallback(() => {
    const cadre = vue.current?.getBoundingClientRect();
    if (!cadre) return;
    etiquettes.current.forEach((el, i) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const aGauche = r.left + r.width / 2 < cadre.left + cadre.width / 2;
      reperes.departs[i * 3] = (aGauche ? r.right + 6 : r.left - 6) - cadre.left;
      reperes.departs[i * 3 + 1] = r.top + 25 - cadre.top;
      reperes.departs[i * 3 + 2] = aGauche ? 1 : -1;
    });
    reperes.redessiner();
  }, [reperes]);

  useLayoutEffect(() => {
    mesurer();
  }, [mesurer, langue, compact, choix, pret]);

  useEffect(() => {
    const ro = new ResizeObserver(mesurer);
    if (vue.current) ro.observe(vue.current);
    for (const el of etiquettes.current) if (el) ro.observe(el);
    return () => ro.disconnect();
  }, [mesurer]);

  const choisir = useCallback((i: number | null) => {
    touche.current = true;
    setChoix((avant) => (avant === i ? null : i));
  }, []);
  const basculer = (valeur: boolean) => {
    touche.current = true;
    setEclate(valeur);
  };
  const geste = useCallback(() => {
    touche.current = true;
  }, []);
  const estPret = useCallback(() => setPret(true), []);
  const panne = useCallback(() => setSans3d(true), []);

  const t = (texte: { fr: string; en: string }) => texte[langue];
  const fiche = choix === null ? null : PIECES[choix];

  return (
    <section
      ref={racine}
      className={`eclate${sans3d ? ' eclate--texte' : ''}${pret ? ' eclate--pret' : ''}`}
      data-i18n-managed
      data-etat={eclate ? 'demonte' : 'assemble'}
      data-choix={fiche ? fiche.id : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && choix !== null) setChoix(null);
      }}
    >
      <div className="eclate-barre">
        <div className="eclate-bascule" role="group" aria-label={t(TEXTES.groupe)}>
          <button type="button" className="eclate-bascule-choix" aria-pressed={!eclate} onClick={() => basculer(false)}>
            {t(TEXTES.assemble)}
          </button>
          <button type="button" className="eclate-bascule-choix" aria-pressed={eclate} onClick={() => basculer(true)}>
            {t(TEXTES.demonte)}
          </button>
        </div>
        <p className="eclate-aide">{t(TEXTES.aide)}</p>
      </div>

      <div className="eclate-cadre">
        <div className="eclate-vue" ref={vue}>
          <div className="eclate-toile" aria-hidden="true">
            {proche && !sans3d && (
              <Garde onErreur={panne}>
                <Suspense fallback={null}>
                  <Scene3D
                    eclate={eclate}
                    choix={choix}
                    compact={compact}
                    theme={theme}
                    calme={calme}
                    actif={visible && ongletActif}
                    reperes={reperes}
                    onChoix={choisir}
                    onGeste={geste}
                    onPret={estPret}
                  />
                </Suspense>
              </Garde>
            )}
          </div>

          <svg className="eclate-traits" aria-hidden="true" focusable="false">
            <defs>
              {PIECES.map((p) => (
                <marker key={p.id} id={`${uid}-${p.id}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
                  <path d="M1 1.2 9 5 1 8.8z" className={`eclate-pointe eclate-c-${p.id}`} />
                </marker>
              ))}
            </defs>
            {PIECES.map((p, i) => (
              <path
                key={p.id}
                ref={(el) => {
                  reperes.traits[i] = el;
                }}
                className={`eclate-trait eclate-c-${p.id}`}
                data-choisi={choix === i || undefined}
                markerEnd={`url(#${uid}-${p.id})`}
              />
            ))}
          </svg>

          <div className="eclate-flux" aria-hidden="true">
            {FLUX.map((f, i) => (
              <span
                key={f.id}
                className="eclate-puce"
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
          </div>

          <div className="eclate-pastilles" aria-hidden="true">
            {PIECES.map((p, i) => (
              <div
                key={p.id}
                className={`eclate-pastille eclate-c-${p.id}`}
                data-choisi={choix === i || undefined}
                ref={(el) => {
                  reperes.pastilles[i] = el;
                }}
                onClick={() => choisir(i)}
              >
                <span className="eclate-pastille-num">{i + 1}</span>
              </div>
            ))}
          </div>
        </div>

        <ol className="eclate-liste" aria-label={t(TEXTES.liste)}>
          {PIECES.map((p, i) => {
            const Icone = ICONES[p.id];
            return (
              <li
                key={p.id}
                className={`eclate-element eclate-c-${p.id}`}
                data-piece={p.id}
                ref={(el) => {
                  etiquettes.current[i] = el;
                }}
              >
                <button type="button" className="eclate-etiquette" aria-pressed={choix === i} onClick={() => choisir(i)}>
                  <span className="eclate-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="eclate-ico" aria-hidden="true">
                    <Icone size={18} strokeWidth={2} />
                  </span>
                  <span className="eclate-nom">{t(p.nom)}</span>
                  <span className="eclate-role">{t(p.role)}</span>
                </button>
                <ul className="eclate-faits">
                  {p.faits.map((f) => (
                    <li key={f.fr}>{t(f)}</li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      </div>

      <div className={`eclate-fiche${fiche ? ` eclate-c-${fiche.id}` : ''}`} aria-live="polite">
        {fiche ? (
          <>
            <div className="eclate-fiche-tete">
              <p className="eclate-fiche-nom">{t(fiche.nom)}</p>
              <p className="eclate-fiche-role">{t(fiche.role)}</p>
            </div>
            <ul className="eclate-fiche-faits">
              {fiche.faits.map((f) => (
                <li key={f.fr}>{t(f)}</li>
              ))}
            </ul>
            <button type="button" className="eclate-retour" onClick={() => setChoix(null)}>
              {t(TEXTES.fermer)}
            </button>
          </>
        ) : (
          <p className="eclate-fiche-accueil">{t(TEXTES.accueil)}</p>
        )}
      </div>
    </section>
  );
}
