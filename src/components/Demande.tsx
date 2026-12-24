import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react';
import { Bug, Check, CircleCheckBig, Copy, Lightbulb, MessageCircleQuestion, Send, TriangleAlert } from 'lucide-react';
import { localiser, useLangue } from '../lib/langue';
import { DEMANDE, DEMANDE_TYPES } from '../lib/textes';
import './Demande.css';

type Config = { supportEmail?: unknown; suggestions?: { endpoint?: unknown } };
declare global { interface Window { AURA_CONFIG?: Config } }

const types = [
  { cle: 'idee', icone: Lightbulb, couleur: 'jaune' },
  { cle: 'question', icone: MessageCircleQuestion, couleur: 'ciel' },
  { cle: 'probleme', icone: Bug, couleur: 'corail' },
] as const;
type Cle = (typeof types)[number]['cle'];

const MAIL = /^[^\s@<>?&#]+@[^\s@<>?&#]+\.[^\s@<>?&#]+$/;
/* Seul le service prévu dans la CSP est accepté (astro.config.mjs). */
const ENVOI = /^https:\/\/formsubmit\.co\/ajax\/[a-zA-Z0-9@._-]+$/;
/* Lu par le dashboard, qui range la demande avec la mention « Site vitrine ». */
const bloc = (d: object) => {
  const octets = new TextEncoder().encode(JSON.stringify(d));
  return `AURA1:${btoa(String.fromCharCode(...octets)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')}:FIN`;
};
/* FormSubmit met parfois plus d'une minute à répondre. Safari coupe avant nous : passé LENT, la demande est sans doute partie. */
const ATTENTE = 150_000;
const LENT = 30_000;
const nouveauCalcul = () => ({ a: 1 + Math.floor(Math.random() * 9), b: 1 + Math.floor(Math.random() * 9) });
type Erreurs = Partial<Record<'message' | 'email' | 'accord' | 'calcul', string>>;

export default function Demande() {
  const langue = useLangue();
  const t = localiser(DEMANDE, langue);
  const id = useId();
  const [type, setType] = useState<Cle>('idee');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [accord, setAccord] = useState(false);
  const [reponse, setReponse] = useState('');
  const [calcul, setCalcul] = useState({ a: 3, b: 4 });
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [etat, setEtat] = useState<{ texte: string; ton: 'ok' | 'bad' | 'neutre' } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [copie, setCopie] = useState(false);
  const [echec, setEchec] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const [support, setSupport] = useState('');
  const [adresseEnvoi, setAdresseEnvoi] = useState('');
  const debut = useRef(0);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const piege = useRef<HTMLInputElement>(null);
  const formulaire = useRef<HTMLFormElement>(null);

  useEffect(() => {
    debut.current = Date.now();
    setCalcul(nouveauCalcul());
    const lireAncre = () => {
      const voulu = types.find((x) => `#${x.cle}` === location.hash);
      if (voulu) setType(voulu.cle);
    };
    const configurer = () => {
      const cfg = window.AURA_CONFIG;
      if (!cfg) return;
      if (typeof cfg.supportEmail === 'string' && MAIL.test(cfg.supportEmail)) setSupport(cfg.supportEmail);
      const e = cfg.suggestions?.endpoint;
      if (typeof e === 'string' && ENVOI.test(e)) setAdresseEnvoi(e);
    };
    lireAncre();
    configurer();
    window.addEventListener('hashchange', lireAncre);
    document.addEventListener('aura:config', configurer);
    return () => {
      window.removeEventListener('hashchange', lireAncre);
      document.removeEventListener('aura:config', configurer);
    };
  }, []);

  const choisi = types.find((x) => x.cle === type)!;
  const tType = localiser(DEMANDE_TYPES[type], langue);

  useEffect(() => { if (envoye) confirmation.current?.focus(); }, [envoye]);

  function verifier(): boolean {
    const e: Erreurs = {};
    if (message.trim().length < 10) e.message = t.eCourt;
    if (email.trim() && !MAIL.test(email.trim())) e.email = t.eMail;
    if (!accord) e.accord = t.eAccord;
    if (Number(reponse) !== calcul.a + calcul.b) e.calcul = t.eCalcul;
    setErreurs(e);
    const premier = Object.keys(e)[0];
    if (premier) formulaire.current?.querySelector<HTMLElement>(`[name="${premier}"]`)?.focus();
    return !premier;
  }
  const texte = () => [`${tType.nom} · AURA`, '', message.trim(), ...(email.trim() ? ['', email.trim()] : [])].join('\n');

  async function copier() {
    try {
      await navigator.clipboard.writeText(texte());
      setCopie(true);
      setTimeout(() => setCopie(false), 2500);
    } catch { setEtat({ texte: t.copieKo, ton: 'bad' }); }
  }

  async function envoyer(ev: SubmitEvent) {
    ev.preventDefault();
    if (occupe || !verifier()) return;
    if (piege.current?.value || Date.now() - debut.current < 3000) { setEtat({ texte: t.vite, ton: 'bad' }); return; }
    if (!adresseEnvoi) { setEchec(true); setEtat({ texte: t.refus, ton: 'bad' }); return; }
    const donnees = new FormData();
    donnees.set('type', type);
    donnees.set('_subject', `AURA site vitrine : ${DEMANDE_TYPES[type].fr.nom.toLowerCase()}`);
    donnees.set('message', message.trim());
    if (email.trim()) donnees.set('email', email.trim());
    donnees.set('consent', 'accepted');
    donnees.set('_template', 'box');
    donnees.set('_captcha', 'false');
    donnees.set('dashboard', bloc({ type, message: message.trim(), email: email.trim(), langue }));
    setOccupe(true);
    setEchec(false);
    setEtat({ texte: t.attente, ton: 'neutre' });
    const arret = new AbortController();
    const depart = Date.now();
    const minuteur = setTimeout(() => arret.abort(), ATTENTE);
    try {
      const r = await fetch(adresseEnvoi, { method: 'POST', body: donnees, headers: { Accept: 'application/json' }, signal: arret.signal, credentials: 'omit', redirect: 'error', referrerPolicy: 'origin' });
      // FormSubmit répond 200 même quand il refuse : seul « success » compte.
      const suite: { success?: unknown } = await r.json().catch(() => ({}));
      if (!r.ok || String(suite.success) !== 'true') { setEchec(true); setEtat({ texte: t.refus, ton: 'bad' }); }
      else {
        setMessage(''); setEmail(''); setAccord(false); setReponse(''); setCalcul(nouveauCalcul());
        debut.current = Date.now();
        setEtat(null);
        setEnvoye(true);
      }
    } catch {
      if (Date.now() - depart >= LENT) setEtat({ texte: t.tard, ton: 'neutre' });
      else { setEchec(true); setEtat({ texte: t.reseau, ton: 'bad' }); }
    }
    finally { clearTimeout(minuteur); setOccupe(false); }
  }

  const erreur = (cle: keyof Erreurs) => erreurs[cle] && (
    <p className="demande__erreur" id={`${id}-${cle}`}><TriangleAlert size={16} aria-hidden="true" />{erreurs[cle]}</p>
  );
  const lien = (cle: keyof Erreurs) => ({ 'aria-invalid': erreurs[cle] ? true : undefined, 'aria-describedby': erreurs[cle] ? `${id}-${cle}` : undefined });

  if (envoye) return (
    <div className="demande__fin teinte-vert" data-i18n-managed="">
      <CircleCheckBig size={44} strokeWidth={1.8} aria-hidden="true" />
      <h2 ref={confirmation} tabIndex={-1}>{t.ok}</h2>
      <p>{t.recu}</p>
      <button className="btn" type="button" onClick={() => setEnvoye(false)}>{t.autre}</button>
    </div>
  );

  return (
    <form className={`demande teinte-${choisi.couleur}`} ref={formulaire} onSubmit={envoyer} noValidate data-i18n-managed="" aria-busy={occupe}>
      <fieldset className="demande__types">
        <legend>{t.legende}</legend>
        <div>
          {types.map(({ cle, icone: Icone, couleur }) => (
            <label key={cle} className={`teinte-${couleur}`}>
              <input type="radio" name="type" value={cle} checked={type === cle} onChange={() => setType(cle)} />
              <Icone size={34} strokeWidth={1.8} aria-hidden="true" />
              <span>{localiser(DEMANDE_TYPES[cle], langue).nom}</span>
              <Check className="demande__coche" size={18} strokeWidth={3} aria-hidden="true" />
            </label>
          ))}
        </div>
      </fieldset>

      <div className="demande__champ">
        <label htmlFor={`${id}-m`}>{tType.champ}</label>
        <textarea id={`${id}-m`} name="message" rows={6} maxLength={2000} placeholder={tType.exemple} value={message} onChange={(e) => setMessage(e.target.value)} {...lien('message')} />
        {erreur('message') || <p className="demande__aide">{t.aide}</p>}
      </div>

      <div className="demande__champ">
        <label htmlFor={`${id}-e`}>{t.email} <span>({t.facultatif})</span></label>
        <input id={`${id}-e`} name="email" type="email" autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} {...lien('email')} />
        {erreur('email')}
      </div>

      <div className="demande__champ">
        <label htmlFor={`${id}-c`}>{t.calcul.replace('{a}', String(calcul.a)).replace('{b}', String(calcul.b))}</label>
        <input id={`${id}-c`} className="demande__calcul" name="calcul" inputMode="numeric" autoComplete="off" maxLength={3} value={reponse} onChange={(e) => setReponse(e.target.value)} {...lien('calcul')} />
        {erreur('calcul')}
      </div>
      <div className="demande__champ">
        <label className="demande__accord"><input name="accord" type="checkbox" checked={accord} onChange={(e) => setAccord(e.target.checked)} {...lien('accord')} /><span>{t.accord}</span></label>
        {erreur('accord')}
      </div>
      <div className="demande__piege" aria-hidden="true"><label>Site<input ref={piege} name="_gotcha" tabIndex={-1} autoComplete="off" /></label></div>

      <div className="demande__actions">
        <button className="btn btn--fort" type="submit" disabled={occupe}><Send size={18} aria-hidden="true" />{t.envoyer}</button>
      </div>
      <p className="demande__aide">{t.note} <a className="lien" href="mentions-legales.html#confidentialite">{t.confidentialite}</a></p>
      <p className="demande__etat" role="status" data-ton={etat?.ton}>{etat?.texte}</p>
      {echec && support && (
        <div className="demande__secours">
          <p>{t.secours} <strong>{support}</strong>.</p>
          <button className="btn" type="button" onClick={copier}>{copie ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}{copie ? t.copie : t.copier}</button>
        </div>
      )}
    </form>
  );
}
