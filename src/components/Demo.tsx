/**
 * Démonstration du tableau de bord, écrite pour la vitrine : aucun code du vrai dashboard, aucun appel réseau.
 * Le réseau, les noms et les mesures sont inventés. Une seule structure, deux mises en page (Demo.css).
 */
import { useEffect, useReducer, useRef, useState } from 'react';
import {
  ArrowLeft, Bell, Check, CircleQuestionMark, HardDrive, Laptop, LayoutDashboard, Monitor, MonitorSmartphone, Network, Plug, Printer, RadioTower,
  RotateCcw, Router, Server, Smartphone, Thermometer, TriangleAlert, X, type LucideIcon,
} from 'lucide-react';
import { localiser, useLangue } from '../lib/langue';
import { DEMO, DEMO_ALERTES, DEMO_TYPES } from '../lib/textes';
import './Demo.css';

type Vue = 'reseau' | 'appareils' | 'alertes' | 'systeme';
type Suivi = 'nouvelle' | 'prise' | 'resolue' | 'fausse';
type CleAlerte = keyof typeof DEMO_ALERTES;
type Appareil = {
  id: string; nom: string; marque: string; type: keyof typeof DEMO_TYPES; adresse: string; icone: LucideIcon; couleur: string;
  /** Appareil auquel il est relié, et par quoi. */
  lien?: string; port?: number; radio?: boolean;
  /** Position sur le plan, en % : grand écran, puis téléphone. */
  large: [number, number]; etroit: [number, number];
  aura?: boolean; alerte?: CleAlerte;
};

/* Adresses 192.0.2.0/24 : la plage réservée aux exemples. */
const APPAREILS: Appareil[] = [
  { id: 'switch', nom: 'Switch-Bureau', marque: 'Cisco', type: 'commutateur', adresse: '192.0.2.2', icone: Network, couleur: 'jaune', large: [50, 47], etroit: [50, 37] },
  { id: 'aura', nom: 'Serveur AURA', marque: 'AURA', type: 'serveur', adresse: '192.0.2.10', icone: Server, couleur: 'violet', lien: 'switch', port: 1, large: [50, 13], etroit: [50, 11], aura: true },
  { id: 'sonde', nom: 'Sonde AURA', marque: 'Raspberry Pi', type: 'sonde', adresse: '192.0.2.11', icone: RadioTower, couleur: 'sarcelle', lien: 'switch', port: 2, large: [74, 18], etroit: [83, 11], aura: true },
  { id: 'intrus', nom: 'WiFi-Gratuit', marque: 'TP-Link', type: 'borne', adresse: '192.0.2.67', icone: Router, couleur: 'corail', lien: 'switch', port: 12, large: [86, 47], etroit: [83, 37], alerte: 'borne' },
  { id: 'neuf', nom: 'Appareil-7F3A', marque: '?', type: 'inconnu', adresse: '192.0.2.71', icone: CircleQuestionMark, couleur: 'corail', lien: 'switch', port: 7, large: [83, 82], etroit: [83, 63], alerte: 'appareil' },
  { id: 'borne', nom: 'Borne-Bureau', marque: 'TP-Link', type: 'borne', adresse: '192.0.2.3', icone: Router, couleur: 'sarcelle', lien: 'switch', port: 3, large: [27, 40], etroit: [17, 37] },
  { id: 'mac', nom: 'MacBook-Lea', marque: 'Apple', type: 'ordinateur', adresse: '192.0.2.31', icone: Laptop, couleur: 'ciel', lien: 'borne', radio: true, large: [9, 17], etroit: [17, 11] },
  { id: 'tel', nom: 'iPhone-Lea', marque: 'Apple', type: 'telephone', adresse: '192.0.2.32', icone: Smartphone, couleur: 'lavande', lien: 'borne', radio: true, large: [9, 60], etroit: [17, 63] },
  { id: 'pc', nom: 'PC-ACCUEIL-01', marque: 'Dell', type: 'ordinateur', adresse: '192.0.2.21', icone: Monitor, couleur: 'ciel', lien: 'switch', port: 4, large: [24, 84], etroit: [18, 85] },
  { id: 'imprimante', nom: 'Imprimante', marque: 'HP', type: 'imprimante', adresse: '192.0.2.40', icone: Printer, couleur: 'rose', lien: 'switch', port: 5, large: [44, 84], etroit: [50, 85] },
  { id: 'nas', nom: 'NAS-Bureau', marque: 'Synology', type: 'stockage', adresse: '192.0.2.41', icone: HardDrive, couleur: 'violet', lien: 'switch', port: 6, large: [63, 84], etroit: [82, 85] },
];
const PAR_ID = Object.fromEntries(APPAREILS.map((a) => [a.id, a]));
const VUES: { cle: Vue; icone: LucideIcon; couleur: string }[] = [
  { cle: 'reseau', icone: LayoutDashboard, couleur: 'lavande' },
  { cle: 'appareils', icone: MonitorSmartphone, couleur: 'jaune' },
  { cle: 'alertes', icone: Bell, couleur: 'rose' },
  { cle: 'systeme', icone: Server, couleur: 'ciel' },
];

/* La CSP refuse les attributs style écrits dans le HTML : la position est posée par script. */
function placer(n: HTMLElement | null, { large, etroit }: Appareil) {
  if (!n) return;
  for (const [nom, v] of [['--x', large[0]], ['--y', large[1]], ['--xe', etroit[0]], ['--ye', etroit[1]]] as const) n.style.setProperty(nom, `${v}%`);
}

type Etat = {
  vue: Vue; choisi: string | null; ouverte: CleAlerte | null; branche: boolean; annonce: boolean;
  suivis: Record<CleAlerte, Suivi>; connus: string[];
};
type Action =
  | { faire: 'vue'; vue: Vue } | { faire: 'choisir'; id: string | null } | { faire: 'ouvrir'; alerte: CleAlerte | null }
  | { faire: 'suivre'; alerte: CleAlerte; suivi: Suivi } | { faire: 'declarer'; id: string } | { faire: 'brancher' } | { faire: 'taire' } | { faire: 'recommencer' };
const DEPART: Etat = { vue: 'reseau', choisi: null, ouverte: null, branche: false, annonce: false, suivis: { borne: 'nouvelle', appareil: 'nouvelle' }, connus: [] };

function changer(e: Etat, a: Action): Etat {
  switch (a.faire) {
    case 'vue': return { ...e, vue: a.vue, choisi: null, ouverte: null, annonce: false };
    case 'choisir': return { ...e, choisi: e.choisi === a.id ? null : a.id };
    case 'ouvrir': return { ...e, vue: 'alertes', choisi: null, ouverte: a.alerte, annonce: false };
    case 'suivre': return { ...e, suivis: { ...e.suivis, [a.alerte]: a.suivi } };
    case 'declarer': {
      const alerte = PAR_ID[a.id]!.alerte;
      return { ...e, connus: [...e.connus, a.id], suivis: alerte ? { ...e.suivis, [alerte]: 'fausse' } : e.suivis };
    }
    case 'brancher': return { ...e, vue: 'reseau', choisi: null, ouverte: null, branche: true, annonce: true };
    case 'taire': return { ...e, annonce: false };
    case 'recommencer': return { ...DEPART, vue: e.vue };
  }
}

/* Mesure de départ, puis une valeur toutes les deux secondes tant que l'écran Système est ouvert. */
const NB = 32;
const MESURES = Array.from({ length: NB }, (_, i) => 54 + 3.2 * Math.sin(i / 4.1) + 1.4 * Math.sin(i / 1.7));
const [BAS, HAUT] = [40, 85];
const enY = (v: number) => 100 - ((v - BAS) / (HAUT - BAS)) * 100;

function Systeme({ mesures, limite, onLimite }: { mesures: number[]; limite: number; onLimite: (n: number) => void }) {
  const t = localiser(DEMO, useLangue());
  const actuelle = mesures[mesures.length - 1]!;
  const depasse = actuelle >= limite;
  const points = mesures.map((v, i) => `${((i / (NB - 1)) * 100).toFixed(2)},${enY(v).toFixed(2)}`).join(' ');
  return (
    <div className="demo__systeme">
      <section className={`demo__bloc demo__temp ${depasse ? 'teinte-corail' : 'teinte-ciel'}`}>
        <h3><Thermometer size={18} aria-hidden="true" />{t.temperature}</h3>
        <p className="demo__degres">{Math.round(actuelle)}<span>°C</span></p>
        <div className="demo__courbe" aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <polygon points={`0,100 ${points} 100,100`} />
            <polyline points={points} />
            <line x1="0" x2="100" y1={enY(limite)} y2={enY(limite)} />
          </svg>
          <span style={{ top: `${enY(limite)}%` }}>{t.limite} {limite} °C</span>
        </div>
        <label className="demo__limite">
          <span>{t.limite}</span>
          <input type="range" min={45} max={80} value={limite} onChange={(e) => onLimite(Number(e.target.value))} aria-valuetext={`${limite} °C`} />
          <output>{limite} °C</output>
        </label>
        <p className="demo__verdict" role="status">{depasse ? <TriangleAlert size={18} aria-hidden="true" /> : <Check size={18} aria-hidden="true" />}{depasse ? t.trop : t.normal}</p>
      </section>
      <section className="demo__bloc demo__jauges">
        {([[t.processeur, 23], [t.memoire, 41], [t.carte, 18]] as const).map(([nom, part]) => (
          <div key={nom}><span>{nom}</span><strong>{part} %</strong><i aria-hidden="true"><b style={{ width: `${part}%` }} /></i></div>
        ))}
        <p>{t.essayer}</p>
      </section>
    </div>
  );
}

export default function Demo() {
  const langue = useLangue();
  const t = localiser(DEMO, langue);
  const [e, faire] = useReducer(changer, DEPART);
  const [mesures, setMesures] = useState(MESURES);
  const [limite, setLimite] = useState(70);
  const contenu = useRef<HTMLDivElement>(null);
  const premier = useRef(true);

  useEffect(() => {
    if (e.vue !== 'systeme' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const horloge = setInterval(() => {
      if (document.hidden) return;
      setMesures((m) => [...m.slice(1), Math.min(63, Math.max(48, m[NB - 1]! + (Math.random() - 0.5) * 2.4))]);
    }, 2000);
    return () => clearInterval(horloge);
  }, [e.vue]);

  useEffect(() => {
    if (!e.annonce) return;
    const fin = setTimeout(() => faire({ faire: 'taire' }), 6000);
    return () => clearTimeout(fin);
  }, [e.annonce]);

  // Une alerte ouverte prend le focus : le bouton qui l'a ouverte a disparu.
  useEffect(() => {
    if (premier.current) { premier.current = false; return; }
    if (e.ouverte) contenu.current?.querySelector<HTMLElement>('[data-focus]')?.focus({ preventScroll: true });
  }, [e.ouverte]);

  const presents = APPAREILS.filter((a) => a.id !== 'neuf' || e.branche);
  const statut = (a: Appareil) => (a.aura ? 'equipe' : a.alerte && !e.connus.includes(a.id) ? 'inconnu' : 'connu');
  const alertes = (e.branche ? ['appareil', 'borne'] : ['borne']) as CleAlerte[];
  const aTraiter = alertes.filter((a) => e.suivis[a] === 'nouvelle').length;
  const enAlerte = (a: Appareil) => Boolean(a.alerte && ['nouvelle', 'prise'].includes(e.suivis[a.alerte]) && statut(a) === 'inconnu');
  const inconnus = presents.filter((a) => statut(a) === 'inconnu').length;
  const tries = [...presents].sort((a, b) => Number(enAlerte(b)) - Number(enAlerte(a)));
  const fiche = e.choisi ? PAR_ID[e.choisi] : null;
  const temp = Math.round(mesures[NB - 1]!);

  const liens = (cle: 'large' | 'etroit') => (
    <svg className={`demo__liens demo__liens--${cle}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {presents.filter((a) => a.lien).map((a) => {
        const [x1, y1] = PAR_ID[a.lien!]![cle];
        const [x2, y2] = a[cle];
        return <line key={a.id} x1={x1} y1={y1} x2={x2} y2={y2} data-radio={a.radio || undefined} data-alerte={enAlerte(a) || undefined} data-choisi={e.choisi === a.id || undefined} />;
      })}
    </svg>
  );

  return (
    <div className="demo" data-i18n-managed="" data-vue={e.vue} role="group" aria-label={t.nom}>
      <nav className="demo__menu" aria-label={t.menu}>
        <p className="demo__logo"><img src="/assets/img/logo-sombre.svg" alt="" width="26" height="26" className="logo-sombre" /><img src="/assets/img/logo.svg" alt="" width="26" height="26" className="logo-clair" />AURA</p>
        {VUES.map(({ cle, icone: Icone, couleur }) => (
          <button key={cle} type="button" className={`teinte-${couleur}`} data-cle={cle} aria-current={e.vue === cle ? 'page' : undefined} onClick={() => faire({ faire: 'vue', vue: cle })}>
            <Icone size={20} aria-hidden="true" /><span>{t[cle]}</span>
            {cle === 'alertes' && aTraiter > 0 && <em>{aTraiter}</em>}
          </button>
        ))}
      </nav>

      <div className="demo__corps">
        <header className="demo__tete">
          <p className="demo__titre">{t[e.vue]}</p>
          <p className="demo__mention">{t.mention}</p>
          <dl className="demo__chiffres">
            <div className="teinte-violet"><dt>{t.presents}</dt><dd>{presents.length}</dd></div>
            <div className={aTraiter ? 'teinte-corail' : 'teinte-vert'}><dt>{t.aTraiter}</dt><dd>{aTraiter}</dd></div>
            <div className={inconnus ? 'teinte-jaune' : 'teinte-vert'}><dt>{t.inconnus}</dt><dd>{inconnus}</dd></div>
            <div className={temp >= limite ? 'teinte-corail' : 'teinte-ciel'}><dt>{t.sonde}</dt><dd>{temp} °C</dd></div>
          </dl>
        </header>

        <div className="demo__contenu" ref={contenu}>
          {(e.vue === 'reseau' || e.vue === 'appareils') && (
            <>
              <ul className="demo__liste" role="list" aria-label={t.appareils}>
                {tries.map((a) => (
                  <li key={a.id}>
                    <button type="button" className={`teinte-${a.couleur}`} data-alerte={enAlerte(a) || undefined} aria-pressed={e.choisi === a.id} onClick={() => faire({ faire: 'choisir', id: a.id })}>
                      <i><a.icone size={18} aria-hidden="true" /></i>
                      <span><strong>{a.nom}</strong><small>{a.marque === '?' ? '' : `${a.marque} · `}{a.adresse}</small></span>
                      {statut(a) === 'inconnu' && <em>{t.inconnu}</em>}
                    </button>
                  </li>
                ))}
              </ul>
              <section className="demo__plan" aria-label={t.plan}>
                {liens('large')}{liens('etroit')}
                {presents.map((a) => (
                  <button key={a.id} type="button" className={`demo__noeud teinte-${a.couleur}`} data-alerte={enAlerte(a) || undefined} data-aura={a.aura || undefined} data-neuf={a.id === 'neuf' || undefined}
                    aria-pressed={e.choisi === a.id} aria-label={`${a.nom}, ${localiser(DEMO_TYPES[a.type], langue)}, ${t[statut(a)]}`} onClick={() => faire({ faire: 'choisir', id: a.id })}
                    ref={(n) => placer(n, a)}>
                    <i><a.icone size={20} aria-hidden="true" /></i><span>{a.nom}</span>
                  </button>
                ))}
              </section>
              <div className="demo__bas">
                <p className="demo__legende"><span>{t.filaire}</span><span data-radio="">{t.wifi}</span><span data-alerte="">{t.inconnuLegende}</span></p>
                {e.branche
                  ? <button type="button" className="demo__action" onClick={() => faire({ faire: 'recommencer' })}><RotateCcw size={18} aria-hidden="true" />{t.recommencer}</button>
                  : <button type="button" className="demo__action demo__action--fort" onClick={() => faire({ faire: 'brancher' })}><Plug size={18} aria-hidden="true" />{t.brancher}</button>}
              </div>
              {fiche && (
                <aside className={`demo__fiche teinte-${fiche.couleur}`} data-cote={fiche.large[0] > 50 ? 'gauche' : 'droite'} aria-label={fiche.nom}>
                  <p className="demo__fiche-nom"><i><fiche.icone size={22} aria-hidden="true" /></i><strong>{fiche.nom}</strong>
                    <button type="button" aria-label={t.fermer} onClick={() => faire({ faire: 'choisir', id: null })}><X size={20} aria-hidden="true" /></button></p>
                  <dl>
                    <div><dt>{t.type}</dt><dd>{localiser(DEMO_TYPES[fiche.type], langue)}</dd></div>
                    <div><dt>{t.marque}</dt><dd>{fiche.marque}</dd></div>
                    <div><dt>{t.adresse}</dt><dd>{fiche.adresse}</dd></div>
                    {fiche.lien && <div><dt>{t.relie}</dt><dd>{PAR_ID[fiche.lien]!.nom}{fiche.port ? `, port ${fiche.port}` : ', Wi-Fi'}</dd></div>}
                    <div><dt>{t.etat}</dt><dd data-statut={statut(fiche)}>{t[statut(fiche)]}</dd></div>
                  </dl>
                  {fiche.alerte && statut(fiche) === 'inconnu' && (
                    <p className="demo__boutons">
                      <button type="button" className="demo__action demo__action--fort" onClick={() => faire({ faire: 'ouvrir', alerte: fiche.alerte! })}>{t.voirAlerte}</button>
                      <button type="button" className="demo__action" onClick={() => faire({ faire: 'declarer', id: fiche.id })}>{t.declarer}</button>
                    </p>
                  )}
                </aside>
              )}
            </>
          )}

          {e.vue === 'alertes' && !e.ouverte && (
            <div className="demo__alertes">
              {aTraiter === 0 && <p className="demo__rien"><Check size={20} aria-hidden="true" />{t.rien}</p>}
              <ul role="list">
                {alertes.map((cle) => (
                  <li key={cle}>
                    <button type="button" data-suivi={e.suivis[cle]} onClick={() => faire({ faire: 'ouvrir', alerte: cle })}>
                      <TriangleAlert size={22} aria-hidden="true" />
                      <span><strong>{localiser(DEMO_ALERTES[cle], langue).nom}</strong><small>{APPAREILS.find((a) => a.alerte === cle)!.nom} · {t.gravite}</small></span>
                      <em>{t[e.suivis[cle]]}</em>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {e.vue === 'alertes' && e.ouverte && (() => {
            const cle = e.ouverte;
            const a = localiser(DEMO_ALERTES[cle], langue);
            return (
              <article className="demo__detail">
                <button type="button" className="demo__retour" onClick={() => faire({ faire: 'ouvrir', alerte: null })}><ArrowLeft size={18} aria-hidden="true" />{t.retour}</button>
                <h3 tabIndex={-1} data-focus="">{a.nom}</h3>
                <p className="demo__etats"><span>{t.gravite}</span><span role="status" data-suivi={e.suivis[cle]}>{t[e.suivis[cle]]}</span></p>
                <h4>{t.passe}</h4><p>{a.passe}</p>
                <h4>{t.quoi}</h4><p>{a.quoi}</p>
                <p className="demo__boutons">
                  {(e.suivis[cle] === 'nouvelle' || e.suivis[cle] === 'prise') ? <>
                    {e.suivis[cle] === 'nouvelle' && <button type="button" className="demo__action demo__action--fort" onClick={() => faire({ faire: 'suivre', alerte: cle, suivi: 'prise' })}>{t.prendre}</button>}
                    <button type="button" className={`demo__action${e.suivis[cle] === 'prise' ? ' demo__action--fort' : ''}`} onClick={() => faire({ faire: 'suivre', alerte: cle, suivi: 'resolue' })}>{t.resoudre}</button>
                    <button type="button" className="demo__action" onClick={() => faire({ faire: 'suivre', alerte: cle, suivi: 'fausse' })}>{t.faux}</button>
                  </> : <button type="button" className="demo__action" onClick={() => faire({ faire: 'recommencer' })}><RotateCcw size={18} aria-hidden="true" />{t.recommencer}</button>}
                </p>
              </article>
            );
          })()}

          {e.vue === 'systeme' && <Systeme mesures={mesures} limite={limite} onLimite={setLimite} />}
        </div>

        <div className="demo__annonce" role="status">
          {e.annonce && <button type="button" onClick={() => faire({ faire: 'ouvrir', alerte: 'appareil' })}><Bell size={20} aria-hidden="true" /><span><strong>{t.arrivee}</strong>{t.voirAlerte}</span></button>}
        </div>
      </div>
    </div>
  );
}
