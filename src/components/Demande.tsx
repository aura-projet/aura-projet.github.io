import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react';
import { Bug, Check, Copy, Lightbulb, MessageCircleQuestion, Send, TriangleAlert } from 'lucide-react';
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
  const [support, setSupport] = useState('');
  const [adresseEnvoi, setAdresseEnvoi] = useState('');
  const debut = useRef(0);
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
      // Seule une adresse Formspree exacte est acceptée.
      if (typeof e === 'string' && /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(e)) setAdresseEnvoi(e);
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
  const direct = adresseEnvoi !== '';

  function verifier(): boolean {
    const e: Erreurs = {};
    if (message.trim().length < 10) e.message = t.eCourt;
    if (email.trim() && !MAIL.test(email.trim())) e.email = t.eMail;
    if (direct && !accord) e.accord = t.eAccord;
    if (direct && Number(reponse) !== calcul.a + calcul.b) e.calcul = t.eCalcul;
    setErreurs(e);
    const premier = Object.keys(e)[0];
    if (premier) formulaire.current?.querySelector<HTMLElement>(`[name="${premier}"]`)?.focus();
    return !premier;
  }
  const texte = () => [`${tType.nom} · AURA`, '', message.trim(), ...(email.trim() ? ['', email.trim()] : [])].join('\n');

  async function copier() {
    if (!verifier()) return;
    try {
      await navigator.clipboard.writeText(texte());
      setCopie(true);
      setTimeout(() => setCopie(false), 2500);
    } catch { setEtat({ texte: t.copieKo, ton: 'bad' }); }
  }

  async function envoyer(ev: SubmitEvent) {
    ev.preventDefault();
    if (occupe || !verifier()) return;
    if (!direct) {
      if (!support) { void copier(); return; }
      location.href = `mailto:${support}?subject=${encodeURIComponent(`AURA : ${tType.nom.toLowerCase()}`)}&body=${encodeURIComponent(message.trim())}`;
      setEtat({ texte: `${t.ouvert} ${support}.`, ton: 'neutre' });
      return;
    }
    if (piege.current?.value || Date.now() - debut.current < 3000) { setEtat({ texte: t.vite, ton: 'bad' }); return; }
    const donnees = new FormData();
    donnees.set('type', type);
    donnees.set('subject', `AURA : ${DEMANDE_TYPES[type].fr.nom}`);
    donnees.set('message', message.trim());
    if (email.trim()) donnees.set('email', email.trim());
    donnees.set('consent', 'accepted');
    setOccupe(true);
    setEtat({ texte: t.attente, ton: 'neutre' });
    const arret = new AbortController();
    const minuteur = setTimeout(() => arret.abort(), 20000);
    try {
      const r = await fetch(adresseEnvoi, { method: 'POST', body: donnees, headers: { Accept: 'application/json' }, signal: arret.signal, credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer' });
      if (!r.ok) setEtat({ texte: t.refus, ton: 'bad' });
      else {
        setMessage(''); setEmail(''); setAccord(false); setReponse(''); setCalcul(nouveauCalcul());
        debut.current = Date.now();
        setEtat({ texte: t.ok, ton: 'ok' });
      }
    } catch { setEtat({ texte: t.reseau, ton: 'bad' }); }
    finally { clearTimeout(minuteur); setOccupe(false); }
  }

  const erreur = (cle: keyof Erreurs) => erreurs[cle] && (
    <p className="demande__erreur" id={`${id}-${cle}`}><TriangleAlert size={16} aria-hidden="true" />{erreurs[cle]}</p>
  );
  const lien = (cle: keyof Erreurs) => ({ 'aria-invalid': erreurs[cle] ? true : undefined, 'aria-describedby': erreurs[cle] ? `${id}-${cle}` : undefined });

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

      {direct && (
        <>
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
        </>
      )}

      <div className="demande__actions">
        <button className="btn btn--fort" type="submit" disabled={occupe}><Send size={18} aria-hidden="true" />{direct ? t.envoyer : t.preparer}</button>
        {!direct && <button className="btn" type="button" onClick={copier}>{copie ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}{copie ? t.copie : t.copier}</button>}
      </div>
      <p className="demande__aide">{direct ? t.noteEnvoi : t.note} <a className="lien" href="mentions-legales.html#confidentialite">{t.confidentialite}</a></p>
      <p className="demande__etat" role="status" data-ton={etat?.ton}>{etat?.texte}</p>
    </form>
  );
}
