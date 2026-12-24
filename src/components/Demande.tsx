import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react';
import { Bug, Check, Copy, Lightbulb, MessageCircleQuestion, Send, TriangleAlert } from 'lucide-react';
import { useLangue } from '../lib/langue';
import './Demande.css';

type Config = { supportEmail?: unknown; suggestions?: { endpoint?: unknown } };
declare global { interface Window { AURA_CONFIG?: Config } }

const types = [
  { cle: 'idee', icone: Lightbulb, couleur: 'jaune',
    fr: { nom: 'Une idée', champ: 'Votre idée', exemple: 'Ce serait plus simple si…' },
    en: { nom: 'An idea', champ: 'Your idea', exemple: 'It would be easier if…' } },
  { cle: 'question', icone: MessageCircleQuestion, couleur: 'ciel',
    fr: { nom: 'Une question', champ: 'Votre question', exemple: 'Je n’ai pas compris comment…' },
    en: { nom: 'A question', champ: 'Your question', exemple: 'I did not understand how…' } },
  { cle: 'probleme', icone: Bug, couleur: 'corail',
    fr: { nom: 'Un problème', champ: 'Ce qui ne marche pas', exemple: 'Sur mon téléphone, le bouton…' },
    en: { nom: 'A problem', champ: 'What is not working', exemple: 'On my phone, the button…' } },
] as const;
type Cle = (typeof types)[number]['cle'];

const T = {
  fr: {
    legende: 'De quoi s’agit-il ?', aide: 'Pas de mot de passe ni d’adresse IP ou MAC réelle.',
    email: 'Votre e-mail', facultatif: 'facultatif, pour vous répondre',
    accord: 'J’accepte que l’équipe AURA utilise ce message pour améliorer le projet et me répondre.',
    calcul: (a: number, b: number) => `Anti-robot : combien font ${a} + ${b} ?`,
    envoyer: 'Envoyer', preparer: 'Ouvrir dans ma messagerie', copier: 'Copier le texte', copie: 'Texte copié',
    note: 'Votre messagerie s’ouvre avec le texte. Rien ne part sans vous.',
    noteEnvoi: 'Le message passe par Formspree.', confidentialite: 'Confidentialité',
    eCourt: 'Écrivez au moins 10 caractères.', eMail: 'Cette adresse e-mail n’est pas valide.',
    eAccord: 'Cochez la case pour envoyer.', eCalcul: 'Ce n’est pas le bon résultat.',
    attente: 'Envoi en cours…', ok: 'Message envoyé. Merci !', ouvert: 'Si rien ne s’ouvre, copiez le texte et envoyez-le à',
    refus: 'L’envoi a été refusé. Votre texte est gardé, réessayez dans un moment.',
    reseau: 'Nous ne savons pas si le message est arrivé. Vérifiez votre connexion avant de le renvoyer.',
    vite: 'Attendez deux ou trois secondes, puis réessayez.', copieKo: 'La copie a échoué. Sélectionnez le texte à la main.', objet: 'AURA',
  },
  en: {
    legende: 'What is it about?', aide: 'No password, no real IP or MAC address.',
    email: 'Your email', facultatif: 'optional, so we can reply',
    accord: 'I agree that the AURA team uses this message to improve the project and reply to me.',
    calcul: (a: number, b: number) => `Anti-robot: what is ${a} + ${b}?`,
    envoyer: 'Send', preparer: 'Open in my email app', copier: 'Copy the text', copie: 'Text copied',
    note: 'Your email app opens with the text. Nothing is sent without you.',
    noteEnvoi: 'The message goes through Formspree.', confidentialite: 'Privacy',
    eCourt: 'Write at least 10 characters.', eMail: 'This email address is not valid.',
    eAccord: 'Tick the box to send.', eCalcul: 'That is not the right result.',
    attente: 'Sending…', ok: 'Message sent. Thank you!', ouvert: 'If nothing opens, copy the text and send it to',
    refus: 'Sending was refused. Your text is kept, try again in a moment.',
    reseau: 'We cannot tell whether the message arrived. Check your connection before sending it again.',
    vite: 'Wait two or three seconds, then try again.', copieKo: 'Copying failed. Select the text by hand.', objet: 'AURA',
  },
};

const MAIL = /^[^\s@<>?&#]+@[^\s@<>?&#]+\.[^\s@<>?&#]+$/;
const nouveauCalcul = () => ({ a: 1 + Math.floor(Math.random() * 9), b: 1 + Math.floor(Math.random() * 9) });
type Erreurs = Partial<Record<'message' | 'email' | 'accord' | 'calcul', string>>;

export default function Demande() {
  const langue = useLangue();
  const t = T[langue];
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
  const texte = () => [`${choisi[langue].nom} · AURA`, '', message.trim(), ...(email.trim() ? ['', email.trim()] : [])].join('\n');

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
      location.href = `mailto:${support}?subject=${encodeURIComponent(`${t.objet} : ${choisi[langue].nom.toLowerCase()}`)}&body=${encodeURIComponent(message.trim())}`;
      setEtat({ texte: `${t.ouvert} ${support}.`, ton: 'neutre' });
      return;
    }
    if (piege.current?.value || Date.now() - debut.current < 3000) { setEtat({ texte: t.vite, ton: 'bad' }); return; }
    const donnees = new FormData();
    donnees.set('type', type);
    donnees.set('subject', `AURA : ${choisi.fr.nom}`);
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
          {types.map(({ cle, icone: Icone, couleur, ...x }) => (
            <label key={cle} className={`teinte-${couleur}`}>
              <input type="radio" name="type" value={cle} checked={type === cle} onChange={() => setType(cle)} />
              <Icone size={34} strokeWidth={1.8} aria-hidden="true" />
              <span>{x[langue].nom}</span>
              <Check className="demande__coche" size={18} strokeWidth={3} aria-hidden="true" />
            </label>
          ))}
        </div>
      </fieldset>

      <div className="demande__champ">
        <label htmlFor={`${id}-m`}>{choisi[langue].champ}</label>
        <textarea id={`${id}-m`} name="message" rows={6} maxLength={2000} placeholder={choisi[langue].exemple} value={message} onChange={(e) => setMessage(e.target.value)} {...lien('message')} />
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
            <label htmlFor={`${id}-c`}>{t.calcul(calcul.a, calcul.b)}</label>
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
