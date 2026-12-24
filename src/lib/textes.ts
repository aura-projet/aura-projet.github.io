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
    fr: { nom: 'Supervision', texte: 'Tous les appareils vus, rangés par réseau. Les inconnus et les alertes ressortent.' },
    en: { nom: 'Overview', texte: 'Every device seen, sorted by network. Unknown ones and alerts stand out.' },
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
    fr: { nom: 'Système', texte: 'L’état de la sonde, du serveur et des sources, avec leurs limites.' },
    en: { nom: 'System', texte: 'The state of the probe, the server and the sources, with their limits.' },
  },
};
export const ECRANS_COMMUN = {
  fr: { liste: 'Écrans du tableau de bord', bureau: 'sur ordinateur', mobile: 'sur téléphone' },
  en: { liste: 'Dashboard screens', bureau: 'on a computer', mobile: 'on a phone' },
};

/* ---------- Le projet : une même alerte, suivie d'un bout à l'autre. Heures et noms fictifs. ---------- */
export const PARCOURS = {
  sonde: {
    fr: { nom: 'La sonde écoute', texte: 'Le Raspberry Pi relève les bornes Wi-Fi autour de lui, en 2,4 GHz. Il n’émet rien et ne lit aucun message.', trace: 'Nouvelle borne « iPhone de Léa », canal 6' },
    en: { nom: 'The probe listens', texte: 'The Raspberry Pi records the Wi-Fi access points around it, on 2.4 GHz. It transmits nothing and reads no message.', trace: 'New access point “Lea’s iPhone”, channel 6' },
  },
  cable: {
    fr: { nom: 'NetAlertX regarde le câble', texte: 'Il liste les appareils du réseau filaire et note qui arrive et qui part.', trace: 'PC-ACCUEIL-01 a quitté le réseau' },
    en: { nom: 'NetAlertX watches the cable', texte: 'It lists devices on the wired network and notes who joins and who leaves.', trace: 'PC-ACCUEIL-01 left the network' },
  },
  croisement: {
    fr: { nom: 'AURA rapproche les deux', texte: 'Un poste part, une borne apparaît dans la même minute. Chaque fait est banal. Les deux en même temps valent une vérification.', trace: 'La règle « partage de connexion » se déclenche' },
    en: { nom: 'AURA connects the two', texte: 'A computer leaves, an access point appears within the same minute. Each fact is ordinary. Both at once are worth checking.', trace: 'The “shared connection” rule is triggered' },
  },
  alerte: {
    fr: { nom: 'L’alerte arrive, expliquée', texte: 'La gravité vient des règles. L’IA ne fait que reformuler l’explication en français simple.', trace: 'Partage de connexion probable, gravité moyenne' },
    en: { nom: 'The alert arrives, explained', texte: 'Severity comes from the rules. The AI only rewrites the explanation in plain language.', trace: 'Probable shared connection, medium severity' },
  },
  decision: {
    fr: { nom: 'L’administrateur décide', texte: 'Il vérifie sur place, puis marque l’alerte comme résolue ou comme faux positif.', trace: 'Prise en compte' },
    en: { nom: 'The administrator decides', texte: 'They check on site, then mark the alert as resolved or as a false positive.', trace: 'Acknowledged' },
  },
};
export const PARCOURS_COMMUN = {
  fr: { titre: 'La même alerte, minute par minute', pause: 'Mettre en pause', lire: 'Lire les étapes', note: 'Exemple fictif.' },
  en: { titre: 'The same alert, minute by minute', pause: 'Pause', lire: 'Play the steps', note: 'Fictional example.' },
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
    legende: 'De quoi s’agit-il ?', aide: 'Pas de mot de passe ni d’adresse IP ou MAC réelle.',
    email: 'Votre e-mail', facultatif: 'facultatif, pour vous répondre',
    accord: 'J’accepte que l’équipe AURA utilise ce message pour améliorer le projet et me répondre.',
    calcul: 'Anti-robot : combien font {a} + {b} ?',
    envoyer: 'Envoyer', preparer: 'Ouvrir dans ma messagerie', copier: 'Copier le texte', copie: 'Texte copié',
    note: 'Votre messagerie s’ouvre avec le texte. Rien ne part sans vous.',
    noteEnvoi: 'Le message passe par Formspree.', confidentialite: 'Confidentialité',
    eCourt: 'Écrivez au moins 10 caractères.', eMail: 'Cette adresse e-mail n’est pas valide.',
    eAccord: 'Cochez la case pour envoyer.', eCalcul: 'Ce n’est pas le bon résultat.',
    attente: 'Envoi en cours…', ok: 'Message envoyé. Merci !', ouvert: 'Si rien ne s’ouvre, copiez le texte et envoyez-le à',
    refus: 'L’envoi a été refusé. Votre texte est gardé, réessayez dans un moment.',
    reseau: 'Nous ne savons pas si le message est arrivé. Vérifiez votre connexion avant de le renvoyer.',
    vite: 'Attendez deux ou trois secondes, puis réessayez.', copieKo: 'La copie a échoué. Sélectionnez le texte à la main.',
  },
  en: {
    legende: 'What is it about?', aide: 'No password, no real IP or MAC address.',
    email: 'Your email', facultatif: 'optional, so we can reply',
    accord: 'I agree that the AURA team uses this message to improve the project and reply to me.',
    calcul: 'Anti-robot: what is {a} + {b}?',
    envoyer: 'Send', preparer: 'Open in my email app', copier: 'Copy the text', copie: 'Text copied',
    note: 'Your email app opens with the text. Nothing is sent without you.',
    noteEnvoi: 'The message goes through Formspree.', confidentialite: 'Privacy',
    eCourt: 'Write at least 10 characters.', eMail: 'This email address is not valid.',
    eAccord: 'Tick the box to send.', eCalcul: 'That is not the right result.',
    attente: 'Sending…', ok: 'Message sent. Thank you!', ouvert: 'If nothing opens, copy the text and send it to',
    refus: 'Sending was refused. Your text is kept, try again in a moment.',
    reseau: 'We cannot tell whether the message arrived. Check your connection before sending it again.',
    vite: 'Wait two or three seconds, then try again.', copieKo: 'Copying failed. Select the text by hand.',
  },
};
