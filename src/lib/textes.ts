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

/* ---------- Accueil : le parcours en trois photos animées. Noms, heures et ports inventés. ---------- */
export const PARCOURS = {
  ecouter: {
    fr: { nom: 'Écouter le Wi-Fi', texte: 'La sonde relève le nom et la force de chaque borne 2,4 GHz autour d’elle. Elle n’émet rien.', repere: 'WiFi-Gratuit', detail: 'Borne jamais vue' },
    en: { nom: 'Listen to the Wi-Fi', texte: 'The probe records the name and strength of every 2.4 GHz access point around it. It transmits nothing.', repere: 'WiFi-Gratuit', detail: 'Access point never seen before' },
  },
  trouver: {
    fr: { nom: 'Trouver la prise', texte: 'NetAlertX note chaque appareil qui se branche. AURA interroge le switch pour savoir sur quel port chercher.', repere: 'Port 12', detail: 'Branché à 10:04' },
    en: { nom: 'Find the socket', texte: 'NetAlertX notes every device that gets plugged in. AURA asks the switch which port to look at.', repere: 'Port 12', detail: 'Plugged in at 10:04' },
  },
  prevenir: {
    fr: { nom: 'Prévenir la bonne personne', texte: 'AURA rapproche les deux et envoie une alerte expliquée, par mail ou sur Telegram. L’administrateur décide de la suite.', repere: 'Borne Wi-Fi inconnue', detail: 'Probablement sur le port 12' },
    en: { nom: 'Warn the right person', texte: 'AURA connects the two and sends an explained alert, by email or on Telegram. The administrator decides what happens next.', repere: 'Unknown Wi-Fi access point', detail: 'Probably on port 12' },
  },
};

/* ---------- Accueil : démonstration du tableau de bord. Réseau, noms et mesures inventés. ---------- */
export const DEMO = {
  fr: {
    nom: 'Démonstration du tableau de bord', menu: 'Écrans de la démonstration', mention: 'Démonstration, données inventées',
    reseau: 'Supervision', appareils: 'Appareils', alertes: 'Alertes', systeme: 'Système',
    presents: 'Présents', aTraiter: 'À traiter', inconnus: 'Inconnus', sonde: 'Sonde',
    brancher: 'Brancher un appareil inconnu', recommencer: 'Recommencer',
    plan: 'Plan du réseau',
    filaire: 'Câble', wifi: 'Wi-Fi 2,4 GHz', inconnuLegende: 'Inconnu',
    marque: 'Marque', type: 'Type', adresse: 'Adresse', relie: 'Relié à', etat: 'État',
    connu: 'Connu', inconnu: 'Inconnu', equipe: 'Installé par AURA', fermer: 'Fermer la fiche',
    declarer: 'Je le connais', voirAlerte: 'Voir l’alerte', retour: 'Toutes les alertes',
    gravite: 'Gravité moyenne', passe: 'Ce qui s’est passé', quoi: 'Que faire',
    prendre: 'Je m’en occupe', resoudre: 'C’est réglé', faux: 'Fausse alerte',
    nouvelle: 'À traiter', prise: 'Prise en compte', resolue: 'Résolue', fausse: 'Faux positif',
    rien: 'Plus rien à traiter.', arrivee: 'Nouvel appareil sur le port 7',
    temperature: 'Température de la sonde', limite: 'Limite', normal: 'Sous la limite. Rien à signaler.', trop: 'Limite dépassée : AURA prévient l’administrateur.',
    processeur: 'Processeur', memoire: 'Mémoire', carte: 'Carte microSD', essayer: 'Déplacez la limite pour voir l’alerte se déclencher.',
  },
  en: {
    nom: 'Dashboard demonstration', menu: 'Demonstration screens', mention: 'Demonstration, made-up data',
    reseau: 'Overview', appareils: 'Devices', alertes: 'Alerts', systeme: 'System',
    presents: 'Present', aTraiter: 'To handle', inconnus: 'Unknown', sonde: 'Probe',
    brancher: 'Plug in an unknown device', recommencer: 'Start over',
    plan: 'Network map',
    filaire: 'Cable', wifi: '2.4 GHz Wi-Fi', inconnuLegende: 'Unknown',
    marque: 'Brand', type: 'Type', adresse: 'Address', relie: 'Connected to', etat: 'Status',
    connu: 'Known', inconnu: 'Unknown', equipe: 'Installed by AURA', fermer: 'Close the details',
    declarer: 'I know this one', voirAlerte: 'See the alert', retour: 'All alerts',
    gravite: 'Medium severity', passe: 'What happened', quoi: 'What to do',
    prendre: 'I’m on it', resoudre: 'It’s sorted', faux: 'False alarm',
    nouvelle: 'To handle', prise: 'Acknowledged', resolue: 'Resolved', fausse: 'False positive',
    rien: 'Nothing left to handle.', arrivee: 'New device on port 7',
    temperature: 'Probe temperature', limite: 'Limit', normal: 'Below the limit. Nothing to report.', trop: 'Limit exceeded: AURA warns the administrator.',
    processeur: 'Processor', memoire: 'Memory', carte: 'microSD card', essayer: 'Move the limit to see the alert go off.',
  },
};
export const DEMO_TYPES = {
  serveur: { fr: 'Serveur', en: 'Server' },
  sonde: { fr: 'Sonde Wi-Fi', en: 'Wi-Fi probe' },
  commutateur: { fr: 'Commutateur', en: 'Switch' },
  ordinateur: { fr: 'Ordinateur', en: 'Computer' },
  telephone: { fr: 'Téléphone', en: 'Phone' },
  imprimante: { fr: 'Imprimante', en: 'Printer' },
  stockage: { fr: 'Stockage', en: 'Storage' },
  borne: { fr: 'Borne Wi-Fi', en: 'Wi-Fi access point' },
  inconnu: { fr: 'Pas encore identifié', en: 'Not identified yet' },
};
export const DEMO_ALERTES = {
  borne: {
    fr: { nom: 'Borne Wi-Fi inconnue', passe: 'La sonde capte une borne « WiFi-Gratuit » absente de la liste. Au même moment, un appareil est apparu sur le port 12 du commutateur. C’est probablement elle.', quoi: 'Suivez le câble du port 12. Si personne ne connaît cette borne, débranchez-la.' },
    en: { nom: 'Unknown Wi-Fi access point', passe: 'The probe picks up an access point called “WiFi-Gratuit” that is not on the list. At the same moment, a device appeared on port 12 of the switch. It is probably this one.', quoi: 'Follow the cable from port 12. If nobody knows this access point, unplug it.' },
  },
  appareil: {
    fr: { nom: 'Appareil inconnu sur le câble', passe: 'Un appareil jamais vu vient d’être branché sur le port 7. Son adresse n’est pas dans la liste des appareils connus.', quoi: 'Demandez à qui il appartient. S’il a sa place ici, ajoutez-le aux appareils connus.' },
    en: { nom: 'Unknown device on the cable', passe: 'A device never seen before has just been plugged into port 7. Its address is not on the list of known devices.', quoi: 'Ask who it belongs to. If it should be here, add it to the known devices.' },
  },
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
    attente: 'Envoi en cours… Cela peut prendre une à deux minutes. Gardez cette page ouverte.', ok: 'Message envoyé. Merci !', autre: 'Écrire une autre demande', secours: 'Vous pouvez aussi copier le texte et l’envoyer à',
    refus: 'L’envoi n’a pas marché. Votre texte est gardé, réessayez dans un moment.',
    reseau: 'Nous ne savons pas si le message est arrivé. Vérifiez votre connexion avant de le renvoyer.',
    tard: 'Le service d’envoi n’a pas encore répondu. Votre demande est probablement partie : ne la renvoyez pas tout de suite.',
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
    attente: 'Sending… This can take one or two minutes. Keep this page open.', ok: 'Message sent. Thank you!', autre: 'Write another request', secours: 'You can also copy the text and send it to',
    refus: 'Sending did not work. Your text is kept, try again in a moment.',
    reseau: 'We cannot tell whether the message arrived. Check your connection before sending it again.',
    tard: 'The sending service has not answered yet. Your request has probably been sent: do not send it again right away.',
    vite: 'Wait two or three seconds, then try again.', copieKo: 'Copying failed. Select the text by hand.',
  },
};
