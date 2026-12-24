/**
 * Textes des composants React, en français et en anglais.
 * L'espagnol, l'allemand et l'italien sont dans site/assets/data/langues/, rangés par texte anglais :
 * `localiser()` va les y chercher, et tools/verifier_langues.mjs signale ceux qui manquent.
 */

/* ---------- Accueil : repères sur la photo de la baie ---------- */
export const REPERAGE = {
  sonde: { fr: ['Sonde Wi-Fi', 'Écoute le 2,4 GHz'], en: ['Wi-Fi probe', 'Listening on 2.4 GHz'] },
  connus: { fr: ['Appareils connus', 'Rien à signaler'], en: ['Known devices', 'Nothing to report'] },
  inconnu: { fr: ['Appareil inconnu', 'À vérifier'], en: ['Unknown device', 'To be checked'] },
};

/* ---------- Accueil : écrans du tableau de bord ---------- */
export const ECRANS = {
  supervision: {
    fr: { nom: 'Supervision', texte: 'La topologie du réseau, la température de la sonde et l’état du serveur. Les deux intrus sont entourés.' },
    en: { nom: 'Overview', texte: 'The network topology, the probe’s temperature and the state of the server. The two intruders are circled.' },
  },
  appareils: {
    fr: { nom: 'Appareils', texte: 'Apple, Samsung, HP, TP-Link : chaque appareil a sa marque, son nom et son adresse. Les inconnus passent en premier.' },
    en: { nom: 'Devices', texte: 'Apple, Samsung, HP, TP-Link: each device has its brand, name and address. Unknown ones come first.' },
  },
  alertes: {
    fr: { nom: 'Alertes', texte: 'Ce qui s’est passé, pourquoi c’est suspect et quoi faire. L’administrateur décide.' },
    en: { nom: 'Alerts', texte: 'What happened, why it looks suspicious and what to do. The administrator decides.' },
  },
  spectre: {
    fr: { nom: 'Spectre Wi-Fi', texte: 'Les bornes captées par la sonde, canal par canal, en 2,4 GHz.' },
    en: { nom: 'Wi-Fi spectrum', texte: 'Access points picked up by the probe, channel by channel, on 2.4 GHz.' },
  },
  systeme: {
    fr: { nom: 'Système', texte: 'Température, processeur, mémoire et disque, avec le seuil qui déclenche une alerte.' },
    en: { nom: 'System', texte: 'Temperature, processor, memory and disk, with the threshold that triggers an alert.' },
  },
};
export const ECRANS_COMMUN = {
  fr: { liste: 'Écrans du tableau de bord', vue: 'sur ordinateur', glisser: 'Faites glisser l’écran', grand: 'Ouvrir en grand' },
  en: { liste: 'Dashboard screens', vue: 'on a computer', glisser: 'Swipe the screen', grand: 'Open full size' },
};

/* ---------- Le projet : une même alerte, suivie d'un bout à l'autre. Heures et noms fictifs. ---------- */
export const FRISE = {
  sonde: {
    fr: { nom: 'La sonde écoute', texte: 'Une borne Wi-Fi annonce son nom plusieurs fois par seconde, même si personne ne s’y connecte. La sonde relève ces annonces en 2,4 GHz : le nom, le canal, la force du signal. Elle n’émet rien et ne lit aucun message.', pourquoi: 'Ce matin, elle capte une borne jamais vue : « iPhone de Léa ».' },
    en: { nom: 'The probe listens', texte: 'A Wi-Fi access point announces its name several times per second, even when nobody connects to it. The probe records these announcements on 2.4 GHz: name, channel, signal strength. It transmits nothing and reads no message.', pourquoi: 'This morning it picks up an access point it has never seen: “Lea’s iPhone”.' },
  },
  cable: {
    fr: { nom: 'NetAlertX regarde le câble', texte: 'NetAlertX demande régulièrement au réseau filaire qui est là. Chaque appareil branché répond avec son adresse, et NetAlertX note qui arrive et qui part.', pourquoi: 'À la même heure, le poste de l’accueil ne répond plus.' },
    en: { nom: 'NetAlertX watches the cable', texte: 'NetAlertX regularly asks the wired network who is there. Each connected device replies with its address, and NetAlertX notes who joins and who leaves.', pourquoi: 'At the same time, the reception computer stops replying.' },
  },
  croisement: {
    fr: { nom: 'AURA rapproche les deux', texte: 'Un poste qui s’éteint, c’est banal. Un téléphone qui partage sa connexion aussi. AURA compare les heures : les deux dans la même minute font penser à un poste passé par le téléphone pour éviter le réseau de l’entreprise.', pourquoi: 'La règle « partage de connexion » se déclenche.' },
    en: { nom: 'AURA connects the two', texte: 'A computer switching off is ordinary. So is a phone sharing its connection. AURA compares the times: both within the same minute suggest a computer going through the phone to avoid the company network.', pourquoi: 'The “shared connection” rule is triggered.' },
  },
  alerte: {
    fr: { nom: 'L’alerte arrive, expliquée', texte: 'Nos règles fixent la gravité. Une IA met ensuite l’explication en français simple, sans toucher à la gravité. AURA écrit « probable » parce qu’il a vu une coïncidence, pas une preuve.', pourquoi: 'L’administrateur la reçoit sur son téléphone.' },
    en: { nom: 'The alert arrives, explained', texte: 'Our rules set the severity. An AI then puts the explanation into plain language, without touching the severity. AURA writes “probable” because it saw a coincidence, not proof.', pourquoi: 'The administrator receives it on their phone.' },
  },
  decision: {
    fr: { nom: 'L’administrateur décide', texte: 'Il va voir sur place. Si le poste passait bien par le téléphone, il en parle à la personne et marque l’alerte résolue. Sinon, il la classe en faux positif.', pourquoi: 'AURA ne coupe rien tout seul.' },
    en: { nom: 'The administrator decides', texte: 'They go and check. If the computer really was using the phone, they talk to the person and mark the alert as resolved. Otherwise they file it as a false positive.', pourquoi: 'AURA never cuts anything off by itself.' },
  },
};
export const FRISE_COMMUN = {
  fr: {
    canal: 'Canal', connue: 'Connue', loin: 'Lointaine', nouvelle: 'Nouvelle', telephone: 'iPhone de Léa', repond: 'Répond', muet: 'Ne répond plus',
    parti: 'parti à 10:04', apparu: 'apparu à 10:04', minute: 'Même minute', alerte: 'Partage de connexion probable', gravite: 'Moyenne',
    resume: 'PC-ACCUEIL-01 a quitté le réseau au moment où la borne « iPhone de Léa » est apparue. Vérifiez à quoi ce poste est connecté.',
    recue: 'Alerte reçue', prise: 'Prise en compte', resolue: 'Résolue',
  },
  en: {
    canal: 'Channel', connue: 'Known', loin: 'Far away', nouvelle: 'New', telephone: 'Lea’s iPhone', repond: 'Replies', muet: 'No reply',
    parti: 'left at 10:04', apparu: 'appeared at 10:04', minute: 'Same minute', alerte: 'Probable shared connection', gravite: 'Medium',
    resume: 'PC-ACCUEIL-01 left the network just as the access point “Lea’s iPhone” appeared. Check what this computer is connected to.',
    recue: 'Alert received', prise: 'Acknowledged', resolue: 'Resolved',
  },
};

/* ---------- Idées et support : formulaire ---------- */
export const DEMANDE_TYPES = {
  idee: {
    fr: { nom: 'Une idée', champ: 'Votre idée', exemple: 'Ce serait plus simple si…' },
    en: { nom: 'An idea', champ: 'Your idea', exemple: 'It would be easier if…' },
  },
  question: {
    fr: { nom: 'Une question', champ: 'Votre question', exemple: 'Je n’ai pas compris comment…' },
    en: { nom: 'A question', champ: 'Your question', exemple: 'I did not understand how…' },
  },
  probleme: {
    fr: { nom: 'Un problème', champ: 'Ce qui ne marche pas', exemple: 'Sur mon téléphone, le bouton…' },
    en: { nom: 'A problem', champ: 'What is not working', exemple: 'On my phone, the button…' },
  },
};
export const DEMANDE = {
  fr: {
    recu: 'Votre message est parti vers la boîte de l’équipe. Si vous avez laissé votre e-mail, nous vous répondrons à cette adresse.',
    legende: 'De quoi s’agit-il ?', aide: 'Pas de mot de passe ni d’adresse IP ou MAC réelle.',
    email: 'Votre e-mail', facultatif: 'facultatif, pour vous répondre',
    accord: 'J’accepte que l’équipe AURA utilise ce message pour améliorer le projet et me répondre.',
    calcul: 'Anti-robot : combien font {a} + {b} ?',
    envoyer: 'Envoyer à l’équipe', copier: 'Copier le texte', copie: 'Texte copié',
    note: 'L’équipe reçoit votre message par e-mail, relayé par FormSubmit.', confidentialite: 'Confidentialité',
    eCourt: 'Écrivez au moins 10 caractères.', eMail: 'Cette adresse e-mail n’est pas valide.',
    eAccord: 'Cochez la case pour envoyer.', eCalcul: 'Ce n’est pas le bon résultat.',
    attente: 'Envoi en cours…', ok: 'Message envoyé. Merci !', autre: 'Écrire une autre demande', secours: 'Vous pouvez aussi copier le texte et l’envoyer à',
    refus: 'L’envoi n’a pas marché. Votre texte est gardé, réessayez dans un moment.',
    reseau: 'Nous ne savons pas si le message est arrivé. Vérifiez votre connexion avant de le renvoyer.',
    vite: 'Attendez deux ou trois secondes, puis réessayez.', copieKo: 'La copie a échoué. Sélectionnez le texte à la main.',
  },
  en: {
    recu: 'Your message is on its way to the team’s mailbox. If you left your email, we will reply to that address.',
    legende: 'What is it about?', aide: 'No password, no real IP or MAC address.',
    email: 'Your email', facultatif: 'optional, so we can reply',
    accord: 'I agree that the AURA team uses this message to improve the project and reply to me.',
    calcul: 'Anti-robot: what is {a} + {b}?',
    envoyer: 'Send to the team', copier: 'Copy the text', copie: 'Text copied',
    note: 'The team receives your message by email, relayed by FormSubmit.', confidentialite: 'Privacy',
    eCourt: 'Write at least 10 characters.', eMail: 'This email address is not valid.',
    eAccord: 'Tick the box to send.', eCalcul: 'That is not the right result.',
    attente: 'Sending…', ok: 'Message sent. Thank you!', autre: 'Write another request', secours: 'You can also copy the text and send it to',
    refus: 'Sending did not work. Your text is kept, try again in a moment.',
    reseau: 'We cannot tell whether the message arrived. Check your connection before sending it again.',
    vite: 'Wait two or three seconds, then try again.', copieKo: 'Copying failed. Select the text by hand.',
  },
};
