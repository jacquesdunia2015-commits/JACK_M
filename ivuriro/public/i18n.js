// Langues de l'interface : français (référence), anglais, kinyarwanda.
// Les clés sont les phrases françaises ; {repère} est remplacé par une valeur.
// Le serveur renvoie la clé et les valeurs de ses messages : ils se traduisent ici aussi.
// Traduction kinyarwanda à faire relire par un membre du personnel.

export const LANGUES = { rw: 'Kinyarwanda', en: 'English', fr: 'Français' };
const LOCALES = { fr: 'fr-FR', en: 'en-GB', rw: 'rw-RW' };

const en = {
  // --- Navigation et commun
  'Clinique — contrôle des recettes': 'Clinic — revenue control', 'Clinique · Recettes': 'Clinic · Revenue',
  'Sans assurance': 'No insurance', 'Autre assurance': 'Other insurance', 'Consultation': 'Consultation', 'Laboratoire': 'Laboratory', 'Pharmacie': 'Pharmacy', 'Soins infirmiers': 'Nursing', 'Déconnexion': 'Log out', 'Langue': 'Language',
  'Accueil': 'Reception', 'Soins': 'Care', 'Caisse': 'Cashier', 'Tableau de bord': 'Dashboard', 'Réglages': 'Settings',
  'Valider': 'OK', 'Annuler': 'Cancel', 'Erreur': 'Error', 'Session expirée : reconnectez-vous': 'Session expired: please log in again',
  ' (encore {n} essai(s))': ' ({n} attempt(s) left)',
  // --- Rôles et modes de paiement (envoyés par le serveur)
  'Direction': 'Management', 'Accueil (réception)': 'Reception', 'Soins (médecin, labo, pharmacie…)': 'Care (doctor, lab, pharmacy…)',
  'Espèces': 'Cash', 'MoMo de la clinique': "Clinic's MoMo", 'Banque / carte': 'Bank / card',
  // --- Connexion
  'Connexion': 'Log in', 'Nom': 'Name', 'Code PIN': 'PIN code', 'Se connecter': 'Log in',
  'Première utilisation': 'First use',
  'Créez le compte de la direction. Il servira à ajouter les agents et à régler les tarifs.': 'Create the management account. It is used to add staff and set prices.',
  "Code d'installation (fourni avec l'hébergement)": 'Installation code (provided with the hosting)',
  'Nom du responsable': 'Manager name', 'Code PIN (4 à 8 chiffres)': 'PIN code (4 to 8 digits)', 'Créer': 'Create',
  // --- Statuts et visites
  'Clôturée, impayé {montant}': 'Closed, unpaid {montant}', 'Clôturée': 'Closed', 'En attente de soins': 'Waiting for care',
  'Doit {montant}': 'Owes {montant}', 'Payé': 'Paid', "Aucune visite aujourd'hui.": 'No visits today.',
  'N°': 'No.', 'Patient': 'Patient', 'Arrivée': 'Arrival', 'Parcours': 'Path', 'Part patient': 'Patient share', 'Statut': 'Status',
  'Arrivé(e) à {heure}, accueilli(e) par {agent}.': 'Arrived at {heure}, received by {agent}.',
  '({taux} % pris en charge, n° {numero})': '({taux}% covered, no. {numero})', 'Tél.': 'Tel.',
  'Actes': 'Services given', 'Heure': 'Time', 'Service': 'Department', 'Prestation': 'Service', 'Agent': 'Staff', 'Montant': 'Amount',
  'Annulé par {par} : {motif}': 'Cancelled by {par}: {motif}', "Aucun acte pour l'instant.": 'No service recorded yet.',
  'Total des prestations': 'Total of services', "Part de l'assurance ({taux} %)": 'Insurance share ({taux}%)',
  'Part du patient': 'Patient share', 'Déjà payé': 'Already paid', 'Reste à payer': 'Left to pay', 'Paiements': 'Payments',
  'Reçu n° {n}': 'Receipt no. {n}', "Motif de l'annulation (visible sur le tableau de bord) :": 'Reason for cancelling (shown on the dashboard):',
  'Acte annulé': 'Service cancelled',
  // --- Accueil
  'Enregistrer un patient': 'Register a patient',
  "Toute personne qui entre doit être enregistrée ici. La caméra compte les entrées : un écart apparaît sur le tableau de bord.": 'Everyone who comes in must be registered here. The camera counts entries: any gap shows on the dashboard.',
  'Nom et prénom': 'Full name', 'Téléphone': 'Phone', 'Assurance': 'Insurance', "N° d'affiliation": 'Membership no.',
  'Enregistrer et donner un numéro': 'Register and give a number', 'Visites du jour': "Today's visits",
  'Numéro de visite à remettre au patient :': 'Visit number to give to the patient:',
  // --- Soins
  'N° de visite du patient': "Patient's visit number", 'ex. V261211-004': 'e.g. V261211-004', 'Ouvrir': 'Open',
  'Patients présents': 'Patients present', 'Ajouter un acte': 'Add a service', 'prix à saisir': 'enter price',
  'Quantité': 'Quantity', 'Prix unitaire (RWF)': 'Unit price (RWF)', 'Détail (médicaments délivrés…)': 'Details (medicines given…)',
  "Enregistrer l'acte": 'Save service', 'Le patient paie uniquement à la caisse de la clinique.': "The patient pays only at the clinic's cashier.",
  'Acte enregistré': 'Service saved',
  // --- Caisse
  'À encaisser ({n})': 'To collect ({n})', 'Toutes les visites du jour': "All of today's visits", '← Retour à la liste': '← Back to the list',
  'Visite clôturée.': 'Visit closed.', 'Encaisser': 'Collect payment', 'Montant reçu (RWF)': 'Amount received (RWF)',
  'Mode de paiement': 'Payment method', 'Référence de la transaction': 'Transaction reference', 'ID de transaction MoMo / banque': 'MoMo / bank transaction ID',
  'Encaisser et imprimer le reçu': 'Collect and print receipt', 'Clôturer la visite': 'Close the visit',
  "Le patient n'a pas tout payé : un motif est obligatoire et la clôture apparaîtra en alerte sur le tableau de bord.": 'The patient has not paid everything: a reason is required and the closing will show as an alert on the dashboard.',
  'Le patient a tout payé.': 'The patient has paid everything.', 'Motif': 'Reason', 'Clôturer': 'Close', 'Visite clôturée': 'Visit closed',
  // --- Reçu
  'Caissier : {agent}': 'Cashier: {agent}', 'Visite': 'Visit', 'Total': 'Total', "Pris en charge par l'assurance": 'Covered by insurance',
  'Payé ce jour ({mode})': 'Paid today ({mode})', 'Référence': 'Reference',
  'Payez uniquement à la caisse de la clinique et exigez ce reçu.': "Pay only at the clinic's cashier and ask for this receipt.",
  'Imprimer': 'Print', 'Terminé': 'Done',
  // --- Tableau de bord
  'Rien pour ce jour.': 'Nothing for this day.', 'Encaissé à la caisse': 'Collected at the cashier', 'Prestations réalisées': 'Services given',
  'À recevoir des assurances': 'Due from insurers', 'Part patient non encaissée': 'Patient share not collected',
  'Visites enregistrées': 'Registered visits', 'Entrées vues par la caméra': 'Entries seen by the camera', 'Alertes ({n})': 'Alerts ({n})',
  'Aucune anomalie.': 'No problems.', 'Encaissements par mode': 'Payments by method', 'Prestations par service': 'Services by department',
  'Encaissé par caissier': 'Collected by cashier', 'Entrées par heure : caméra / accueil': 'Entries per hour: camera / reception',
  'Caméra': 'Camera', 'Aucune entrée.': 'No entries.', 'Toutes les visites — parcours et paiements': 'All visits — path and payments',
  // --- Réglages
  'Agents': 'Staff', 'Actif': 'Active', 'Désactivé': 'Disabled', 'Désactiver': 'Disable', 'Réactiver': 'Enable again', 'PIN': 'PIN',
  'Ajouter un agent': 'Add a staff member', 'Rôle': 'Role', 'Service (pour les soins : Laboratoire, Pharmacie…)': 'Department (for care: Laboratory, Pharmacy…)',
  'Ajouter': 'Add', 'Tarifs': 'Prices',
  "Les tarifs de départ sont des exemples : corrigez-les. Un prix à 0 signifie « prix saisi à chaque fois » (médicaments).": 'The starting prices are examples: correct them. A price of 0 means "price entered each time" (medicines).',
  'variable': 'variable', 'Prix': 'Price', 'Retirer': 'Remove', 'Rétablir': 'Restore', 'Nouvelle prestation': 'New service', 'Prix (RWF)': 'Price (RWF)',
  'Assurances': 'Insurers', "Taux pris en charge par l'assurance. À vérifier avec vos conventions.": 'Share covered by the insurer. Check against your agreements.',
  'Assurance (nouvelle ou existante)': 'Insurer (new or existing)', 'Taux (%)': 'Rate (%)', 'Enregistrer': 'Save',
  "Caméra d'entrée": 'Entrance camera', 'Clé configurée': 'Key set', 'Pas encore configurée': 'Not set yet',
  "Générez une clé, puis ouvrez {page} sur l'ordinateur relié à la caméra de l'entrée et collez-y la clé. Générer une nouvelle clé désactive l'ancienne.": 'Generate a key, then open {page} on the computer linked to the entrance camera and paste the key there. Generating a new key disables the old one.',
  'Générer une clé': 'Generate a key', 'Clé (notez-la maintenant, elle ne sera plus affichée) :': 'Key (write it down now, it will not be shown again):',
  'Intégrité du registre': 'Register integrity', 'Intact': 'Intact', '{n} opérations, aucune modifiée ni supprimée.': '{n} operations, none changed or deleted.',
  'Registre altéré': 'Register tampered with', 'Sauvegarde': 'Backup',
  "Téléchargez chaque semaine une copie complète du registre et gardez-la hors de l'hébergement.": 'Each week, download a full copy of the register and keep it outside the hosting.',
  'Télécharger le registre complet': 'Download the full register', 'Export': 'Export', 'Télécharger le CSV du jour': "Download the day's CSV", 'Copier': 'Copy',
  'Agent ajouté': 'Staff member added', 'Prestation ajoutée': 'Service added', 'Assurance enregistrée': 'Insurer saved', 'Modifié': 'Changed',
  'Nouveau code PIN (4 à 8 chiffres) :': 'New PIN code (4 to 8 digits):', 'Nouveau prix (RWF) :': 'New price (RWF):',
  'Remplacer la clé actuelle ? La caméra devra recevoir la nouvelle.': 'Replace the current key? The camera will need the new one.', 'Remplacer': 'Replace',
  'Tableau copié : collez-le dans Excel': 'Table copied: paste it into Excel', 'Copie refusée par le navigateur': 'The browser refused to copy',
  // --- Messages du serveur
  "Connectez-vous d'abord": 'Please log in first', "Vous n'avez pas le droit de faire cette opération": 'You are not allowed to do this',
  "Indiquez le nom de l'agent": "Enter the staff member's name", 'Le code PIN doit compter 4 à 8 chiffres': 'The PIN must have 4 to 8 digits',
  'Rôle inconnu': 'Unknown role', 'Ce nom existe déjà': 'This name already exists', 'La clinique est déjà configurée': 'The clinic is already set up',
  "Nom inconnu : vérifiez l'orthographe": 'Unknown name: check the spelling', 'Ce compte est désactivé': 'This account is disabled',
  'Code PIN incorrect': 'Wrong PIN code', 'Agent introuvable': 'Staff member not found',
  'Vous ne pouvez pas désactiver votre propre compte': 'You cannot disable your own account', 'Prix invalide': 'Invalid price',
  'Indiquez le nom de la prestation et le service': 'Enter the service name and department', 'Prestation introuvable': 'Service not found',
  'Indiquez le nom et le taux de prise en charge (0 à 100)': 'Enter the name and the coverage rate (0 to 100)',
  'Indiquez le nom du patient': "Enter the patient's name", 'Assurance inconnue': 'Unknown insurer',
  "Indiquez le numéro d'affiliation à l'assurance": 'Enter the insurance membership number', 'Visite introuvable': 'Visit not found',
  "Cette visite est clôturée : on ne peut plus y ajouter d'acte": 'This visit is closed: no more services can be added',
  'Quantité invalide': 'Invalid quantity', 'Cette prestation demande un prix': 'This service needs a price',
  'Précisez le détail (par exemple, les médicaments délivrés)': 'Give the details (for example, the medicines given)',
  'Acte introuvable': 'Service not found', 'Cet acte est déjà annulé': 'This service is already cancelled',
  'Acte saisi par un autre agent : demandez à la direction': 'Recorded by another staff member: ask management',
  'Cette visite est clôturée': 'This visit is closed', "Indiquez le motif de l'annulation": 'Enter the reason for cancelling',
  'Indiquez le montant reçu': 'Enter the amount received', 'Choisissez le mode de paiement': 'Choose the payment method',
  'Indiquez la référence de la transaction (MoMo ou banque)': 'Enter the transaction reference (MoMo or bank)',
  'Cette référence de transaction a déjà servi pour un autre paiement': 'This transaction reference was already used for another payment',
  'Montant supérieur à ce que doit le patient ({montant} RWF)': 'Amount higher than what the patient owes ({montant} RWF)',
  'Cette visite est déjà clôturée': 'This visit is already closed',
  'Le patient doit encore {montant} RWF : indiquez pourquoi vous clôturez sans paiement complet': 'The patient still owes {montant} RWF: say why you are closing without full payment',
  'Clé de caméra invalide': 'Invalid camera key', 'Nombre invalide': 'Invalid number', 'Reçu introuvable': 'Receipt not found',
  "Trop d'essais incorrects : réessayez dans {n} secondes": 'Too many wrong attempts: try again in {n} seconds',
  "Trop d'essais incorrects : réessayez dans {n} minutes": 'Too many wrong attempts: try again in {n} minutes',
  "Code d'installation incorrect": 'Wrong installation code', 'Erreur interne': 'Internal error', 'Adresse inconnue': 'Unknown address',
  'Requête trop volumineuse': 'Request too large', 'JSON invalide': 'Invalid JSON',
  // --- Alertes du tableau de bord
  "La caméra a compté {camera} entrées, mais l'accueil n'a enregistré que {visites} visites : {ecart} personne(s) non enregistrée(s).": 'The camera counted {camera} entries, but reception registered only {visites} visits: {ecart} person(s) not registered.',
  '{id} ({nom}) clôturée avec {montant} RWF impayés. Motif : « {motif} » — {par}': '{id} ({nom}) closed with {montant} RWF unpaid. Reason: "{motif}" — {par}',
  '{id} ({nom}) : {montant} RWF de soins non payés depuis plus de 2 heures.': '{id} ({nom}): {montant} RWF of care unpaid for more than 2 hours.',
  "{id} ({nom}) enregistré(e) à l'accueil, mais aucun acte saisi depuis 2 heures.": '{id} ({nom}) registered at reception, but no service recorded for 2 hours.',
  '{id} ({nom}) a payé {montant} RWF de trop : à rembourser.': '{id} ({nom}) paid {montant} RWF too much: to be refunded.',
  '{par} a annulé « {acte} » ({montant} RWF) sur {id}. Motif : « {motif} »': '{par} cancelled "{acte}" ({montant} RWF) on {id}. Reason: "{motif}"',
  // --- Intégrité du registre
  'Ligne {n} illisible': 'Line {n} unreadable', 'Ligne {n} : numérotation rompue (ligne supprimée ?)': 'Line {n}: numbering broken (line deleted?)',
  'Ligne {n} : ne suit pas la ligne précédente': 'Line {n}: does not follow the previous line',
  'Ligne {n} : modifiée après son enregistrement': 'Line {n}: changed after it was saved', 'Sceau du registre illisible': 'Register seal unreadable',
  "Le registre devrait compter {attendu} opérations, il n'en compte que {dernier} : les dernières ont été supprimées": 'The register should have {attendu} operations but has only {dernier}: the last ones were deleted',
  'La dernière opération ne correspond pas au sceau': 'The last operation does not match the seal',
  // --- Démonstration
  'Démonstration, sans mot de passe.': 'Demo, no password.', 'Qui utilise ce poste ?': 'Who is using this computer?',
  '+1 entrée caméra': '+1 camera entry', 'Remettre à zéro': 'Reset',
  'Effacer toutes les données de la démonstration ?': 'Erase all demo data?', 'Effacer': 'Erase',
  'La clé de la caméra a été changée dans Réglages : remettez la démonstration à zéro.': 'The camera key was changed in Settings: reset the demo.', 'Compris': 'Got it',
  // --- Page caméra
  "Caméra d'entrée — comptage": 'Entrance camera — counting', "Caméra d'entrée — comptage des personnes": 'Entrance camera — people counting',
  "La caméra repère les personnes et compte celles qui franchissent la ligne dans le sens de l'entrée. Aucune image n'est enregistrée ni envoyée : seul le nombre d'entrées part au serveur.": 'The camera spots people and counts those who cross the line in the entry direction. No image is saved or sent: only the number of entries goes to the server.',
  "Entrées comptées depuis l'ouverture de cette page": 'Entries counted since this page was opened', 'Arrêtée.': 'Stopped.',
  "Clé de la caméra (Réglages → Caméra d'entrée)": 'Camera key (Settings → Entrance camera)', 'Position de la ligne (%)': 'Line position (%)',
  "Sens de l'entrée": 'Entry direction', "Du haut vers le bas de l'image": 'From top to bottom of the image', "Du bas vers le haut de l'image": 'From bottom to top of the image',
  'De gauche à droite': 'From left to right', 'De droite à gauche': 'From right to left', 'Démarrer': 'Start',
  'Le modèle de détection (COCO-SSD) est téléchargé une fois depuis Internet au démarrage.': 'The detection model (COCO-SSD) is downloaded once from the Internet at start.',
  'Caméra {n}': 'Camera {n}', "Collez d'abord la clé de la caméra.": 'Paste the camera key first.', 'Ouverture de la caméra…': 'Opening the camera…',
  'Chargement du modèle de détection…': 'Loading the detection model…', 'Modèle indisponible : vérifiez la connexion Internet.': 'Model unavailable: check the Internet connection.',
  'En marche.': 'Running.', 'Erreur : {message}': 'Error: {message}',
  'Clé refusée par le serveur : vérifiez-la.': 'Key refused by the server: check it.',
  'En marche. Dernier envoi : {heure}': 'Running. Last sent: {heure}',
  "Serveur injoignable : {n} entrée(s) en attente d'envoi.": 'Server unreachable: {n} entry(ies) waiting to be sent.',
};

const rw = {
  // --- Navigation et commun
  'Clinique — contrôle des recettes': "Ivuriro — kugenzura amafaranga yinjiye", 'Clinique · Recettes': "Ivuriro · Amafaranga yinjiye",
  'Sans assurance': 'Nta bwishingizi', 'Autre assurance': 'Ubundi bwishingizi', 'Mutuelle de santé': 'Mituweli', 'Consultation': 'Isuzuma', 'Laboratoire': 'Laboratwari', 'Pharmacie': 'Farumasi', 'Soins infirmiers': 'Ubuforomo', 'Déconnexion': 'Sohoka', 'Langue': 'Ururimi',
  'Accueil': 'Kwakira', 'Soins': 'Ubuvuzi', 'Caisse': 'Kwishyura', 'Tableau de bord': 'Incamake', 'Réglages': 'Igenamiterere',
  'Valider': 'Emeza', 'Annuler': 'Reka', 'Erreur': 'Ikosa', 'Session expirée : reconnectez-vous': 'Igihe cyarangiye: ongera winjire',
  ' (encore {n} essai(s))': ' (usigaranye amahirwe {n})',
  // --- Rôles et modes de paiement
  'Direction': 'Ubuyobozi', 'Accueil (réception)': 'Kwakira abarwayi', 'Soins (médecin, labo, pharmacie…)': 'Ubuvuzi (muganga, laboratwari, farumasi…)',
  'Espèces': 'Amafaranga mu ntoki', 'MoMo de la clinique': "MoMo y'ivuriro", 'Banque / carte': 'Banki / ikarita',
  // --- Connexion
  'Connexion': 'Kwinjira', 'Nom': 'Izina', 'Code PIN': "Umubare w'ibanga (PIN)", 'Se connecter': 'Injira',
  'Première utilisation': 'Gukoresha bwa mbere',
  'Créez le compte de la direction. Il servira à ajouter les agents et à régler les tarifs.': "Fungura konti y'ubuyobozi. Izakoreshwa mu kongeramo abakozi no gushyiraho ibiciro.",
  "Code d'installation (fourni avec l'hébergement)": "Kode yo gutangiza (itangwa n'ababika porogaramu)",
  'Nom du responsable': "Izina ry'umuyobozi", 'Code PIN (4 à 8 chiffres)': "Umubare w'ibanga (imibare 4 kugeza ku 8)", 'Créer': 'Fungura',
  // --- Statuts et visites
  'Clôturée, impayé {montant}': 'Yasojwe, hasigaye {montant} bitishyuwe', 'Clôturée': 'Yasojwe', 'En attente de soins': 'Ategereje kuvurwa',
  'Doit {montant}': 'Abereyemo {montant}', 'Payé': 'Yishyuye', "Aucune visite aujourd'hui.": 'Nta murwayi uraza uyu munsi.',
  'N°': 'No', 'Patient': 'Umurwayi', 'Arrivée': 'Yageze', 'Parcours': 'Aho yanyuze', 'Part patient': "Umugabane w'umurwayi", 'Statut': 'Uko bihagaze',
  'Arrivé(e) à {heure}, accueilli(e) par {agent}.': 'Yageze saa {heure}, yakiriwe na {agent}.',
  '({taux} % pris en charge, n° {numero})': "({taux} % byishyurwa n'ubwishingizi, no {numero})", 'Tél.': 'Tel.',
  'Actes': 'Serivisi yahawe', 'Heure': 'Isaha', 'Service': 'Serivisi', 'Prestation': 'Igikorwa', 'Agent': 'Umukozi', 'Montant': 'Amafaranga',
  'Annulé par {par} : {motif}': 'Byavanyweho na {par}: {motif}', "Aucun acte pour l'instant.": 'Nta gikorwa kirandikwa.',
  'Total des prestations': "Igiteranyo cy'ibikorwa", "Part de l'assurance ({taux} %)": "Umugabane w'ubwishingizi ({taux} %)",
  'Part du patient': "Umugabane w'umurwayi", 'Déjà payé': 'Ibyamaze kwishyurwa', 'Reste à payer': 'Ibisigaye kwishyurwa', 'Paiements': 'Ubwishyu',
  'Reçu n° {n}': 'Inyemezabwishyu no {n}', "Motif de l'annulation (visible sur le tableau de bord) :": "Impamvu yo kuvanaho (izagaragara ku incamake):",
  'Acte annulé': 'Igikorwa cyavanyweho',
  // --- Accueil
  'Enregistrer un patient': 'Kwandika umurwayi',
  "Toute personne qui entre doit être enregistrée ici. La caméra compte les entrées : un écart apparaît sur le tableau de bord.": "Umuntu wese winjiye agomba kwandikwa hano. Kamera ibara abinjiye: itandukaniro rigaragara ku incamake.",
  'Nom et prénom': "Amazina yombi", 'Téléphone': 'Telefoni', 'Assurance': 'Ubwishingizi', "N° d'affiliation": "Nomero y'ubunyamuryango",
  'Enregistrer et donner un numéro': 'Andika kandi utange nomero', 'Visites du jour': "Abarwayi b'uyu munsi",
  'Numéro de visite à remettre au patient :': 'Nomero yo guha umurwayi:',
  // --- Soins
  'N° de visite du patient': "Nomero y'umurwayi", 'ex. V261211-004': 'urugero: V261211-004', 'Ouvrir': 'Fungura',
  'Patients présents': 'Abarwayi bahari', 'Ajouter un acte': 'Ongeraho igikorwa', 'prix à saisir': 'andika igiciro',
  'Quantité': 'Ingano', 'Prix unitaire (RWF)': 'Igiciro kimwe (RWF)', 'Détail (médicaments délivrés…)': 'Ibisobanuro (imiti yatanzwe…)',
  "Enregistrer l'acte": 'Bika igikorwa', 'Le patient paie uniquement à la caisse de la clinique.': "Umurwayi yishyura gusa aho ivuriro ryakirira amafaranga.",
  'Acte enregistré': 'Igikorwa cyabitswe',
  // --- Caisse
  'À encaisser ({n})': 'Abo kwishyuza ({n})', 'Toutes les visites du jour': "Abarwayi bose b'uyu munsi", '← Retour à la liste': '← Subira ku rutonde',
  'Visite clôturée.': 'Byasojwe.', 'Encaisser': 'Kwishyuza', 'Montant reçu (RWF)': 'Amafaranga yakiriwe (RWF)',
  'Mode de paiement': 'Uburyo bwo kwishyura', 'Référence de la transaction': "Nomero y'igikorwa cyo kwishyura", 'ID de transaction MoMo / banque': "ID y'igikorwa cya MoMo / banki",
  'Encaisser et imprimer le reçu': 'Akira amafaranga kandi usohore inyemezabwishyu', 'Clôturer la visite': 'Soza',
  "Le patient n'a pas tout payé : un motif est obligatoire et la clôture apparaîtra en alerte sur le tableau de bord.": "Umurwayi ntiyishyuye byose: impamvu irakenewe kandi bizagaragara nk'imenyesha ku incamake.",
  'Le patient a tout payé.': 'Umurwayi yishyuye byose.', 'Motif': 'Impamvu', 'Clôturer': 'Soza', 'Visite clôturée': 'Byasojwe',
  // --- Reçu
  'Caissier : {agent}': 'Uwakiriye amafaranga: {agent}', 'Visite': 'Nomero', 'Total': 'Igiteranyo', "Pris en charge par l'assurance": "Byishyurwa n'ubwishingizi",
  'Payé ce jour ({mode})': 'Byishyuwe uyu munsi ({mode})', 'Référence': 'Nomero y\'ubwishyu',
  'Payez uniquement à la caisse de la clinique et exigez ce reçu.': "Ishyurira gusa aho ivuriro ryakirira amafaranga kandi usabe iyi nyemezabwishyu.",
  'Imprimer': 'Sohora (print)', 'Terminé': 'Birarangiye',
  // --- Tableau de bord
  'Rien pour ce jour.': 'Nta kintu kuri uyu munsi.', 'Encaissé à la caisse': 'Amafaranga yakiriwe', 'Prestations réalisées': 'Ibikorwa byakozwe',
  'À recevoir des assurances': 'Ayo kwakira ku bwishingizi', 'Part patient non encaissée': "Umugabane w'abarwayi utarishyurwa",
  'Visites enregistrées': 'Abarwayi banditswe', 'Entrées vues par la caméra': 'Abinjiye kamera yabonye', 'Alertes ({n})': 'Imenyesha ({n})',
  'Aucune anomalie.': 'Nta kibazo.', 'Encaissements par mode': "Amafaranga ukurikije uburyo bwo kwishyura", 'Prestations par service': 'Ibikorwa kuri buri serivisi',
  'Encaissé par caissier': 'Amafaranga kuri buri wakiriye', 'Entrées par heure : caméra / accueil': 'Abinjiye kuri buri saha: kamera / kwakira',
  'Caméra': 'Kamera', 'Aucune entrée.': 'Nta winjiye.', 'Toutes les visites — parcours et paiements': 'Abarwayi bose — aho banyuze n\'ubwishyu',
  // --- Réglages
  'Agents': 'Abakozi', 'Actif': 'Arakora', 'Désactivé': 'Yahagaritswe', 'Désactiver': 'Hagarika', 'Réactiver': 'Subizaho', 'PIN': 'PIN',
  'Ajouter un agent': 'Ongeramo umukozi', 'Rôle': 'Inshingano', 'Service (pour les soins : Laboratoire, Pharmacie…)': 'Serivisi (ku buvuzi: Laboratwari, Farumasi…)',
  'Ajouter': 'Ongeraho', 'Tarifs': 'Ibiciro',
  "Les tarifs de départ sont des exemples : corrigez-les. Un prix à 0 signifie « prix saisi à chaque fois » (médicaments).": "Ibiciro bya mbere ni ingero: bikosore. Igiciro cya 0 bivuga ko « igiciro cyandikwa buri gihe » (imiti).",
  'variable': 'gihinduka', 'Prix': 'Igiciro', 'Retirer': 'Kuramo', 'Rétablir': 'Subizaho', 'Nouvelle prestation': 'Igikorwa gishya', 'Prix (RWF)': 'Igiciro (RWF)',
  'Assurances': 'Ubwishingizi', "Taux pris en charge par l'assurance. À vérifier avec vos conventions.": "Ijanisha ryishyurwa n'ubwishingizi. Bigenzure mu masezerano yanyu.",
  'Assurance (nouvelle ou existante)': 'Ubwishingizi (bushya cyangwa busanzwe)', 'Taux (%)': 'Ijanisha (%)', 'Enregistrer': 'Bika',
  "Caméra d'entrée": "Kamera y'umuryango", 'Clé configurée': 'Urufunguzo rwashyizweho', 'Pas encore configurée': 'Ntirashyirwaho',
  "Générez une clé, puis ouvrez {page} sur l'ordinateur relié à la caméra de l'entrée et collez-y la clé. Générer une nouvelle clé désactive l'ancienne.": "Kora urufunguzo, hanyuma ufungure {page} kuri mudasobwa ifite kamera y'umuryango maze uhashyire urwo rufunguzo. Gukora urufunguzo rushya bihagarika urwa kera.",
  'Générer une clé': 'Kora urufunguzo', 'Clé (notez-la maintenant, elle ne sera plus affichée) :': 'Urufunguzo (rwandike ubu, ntiruzongera kugaragara):',
  'Intégrité du registre': "Ubuziranenge bw'igitabo", 'Intact': 'Ni kizima', '{n} opérations, aucune modifiée ni supprimée.': "Ibikorwa {n}, nta na kimwe cyahinduwe cyangwa cyasibwe.",
  'Registre altéré': 'Igitabo cyahinduwe', 'Sauvegarde': 'Kubika kopi',
  "Téléchargez chaque semaine une copie complète du registre et gardez-la hors de l'hébergement.": "Buri cyumweru, kuramo kopi yuzuye y'igitabo maze uyibike ahandi.",
  'Télécharger le registre complet': 'Kuramo igitabo cyose', 'Export': 'Kohereza hanze', 'Télécharger le CSV du jour': "Kuramo CSV y'uyu munsi", 'Copier': 'Koporora',
  'Agent ajouté': 'Umukozi yongeweho', 'Prestation ajoutée': 'Igikorwa cyongeweho', 'Assurance enregistrée': 'Ubwishingizi bwabitswe', 'Modifié': 'Byahinduwe',
  'Nouveau code PIN (4 à 8 chiffres) :': "Umubare w'ibanga mushya (imibare 4 kugeza ku 8):", 'Nouveau prix (RWF) :': 'Igiciro gishya (RWF):',
  'Remplacer la clé actuelle ? La caméra devra recevoir la nouvelle.': 'Gusimbuza urufunguzo ruriho? Kamera izakenera urushya.', 'Remplacer': 'Simbuza',
  'Tableau copié : collez-le dans Excel': 'Imbonerahamwe yakoporowe: yishyire muri Excel', 'Copie refusée par le navigateur': 'Mushakisha yanze gukoporora',
  // --- Messages du serveur
  "Connectez-vous d'abord": 'Banza winjire', "Vous n'avez pas le droit de faire cette opération": 'Ntiwemerewe gukora iki gikorwa',
  "Indiquez le nom de l'agent": "Andika izina ry'umukozi", 'Le code PIN doit compter 4 à 8 chiffres': "Umubare w'ibanga ugomba kugira imibare 4 kugeza ku 8",
  'Rôle inconnu': 'Inshingano itazwi', 'Ce nom existe déjà': 'Iri zina rirasanzwe', 'La clinique est déjà configurée': 'Ivuriro ryamaze gutunganywa',
  "Nom inconnu : vérifiez l'orthographe": 'Izina ntirizwi: reba uko ryanditse', 'Ce compte est désactivé': 'Iyi konti yarahagaritswe',
  'Code PIN incorrect': "Umubare w'ibanga si wo", 'Agent introuvable': 'Umukozi ntabonetse',
  'Vous ne pouvez pas désactiver votre propre compte': 'Ntushobora guhagarika konti yawe', 'Prix invalide': 'Igiciro si cyo',
  'Indiquez le nom de la prestation et le service': "Andika izina ry'igikorwa na serivisi", 'Prestation introuvable': 'Igikorwa ntikibonetse',
  'Indiquez le nom et le taux de prise en charge (0 à 100)': 'Andika izina n\'ijanisha ryishyurwa (0 kugeza 100)',
  'Indiquez le nom du patient': "Andika izina ry'umurwayi", 'Assurance inconnue': 'Ubwishingizi butazwi',
  "Indiquez le numéro d'affiliation à l'assurance": "Andika nomero y'ubunyamuryango mu bwishingizi", 'Visite introuvable': 'Nomero ntibonetse',
  "Cette visite est clôturée : on ne peut plus y ajouter d'acte": 'Byarasojwe: ntushobora kongeraho igikorwa',
  'Quantité invalide': 'Ingano si yo', 'Cette prestation demande un prix': 'Iki gikorwa gikeneye igiciro',
  'Précisez le détail (par exemple, les médicaments délivrés)': 'Sobanura (urugero: imiti yatanzwe)',
  'Acte introuvable': 'Igikorwa ntikibonetse', 'Cet acte est déjà annulé': 'Iki gikorwa cyamaze kuvanwaho',
  'Acte saisi par un autre agent : demandez à la direction': 'Cyanditswe n\'undi mukozi: baza ubuyobozi',
  'Cette visite est clôturée': 'Byarasojwe', "Indiquez le motif de l'annulation": 'Andika impamvu yo kuvanaho',
  'Indiquez le montant reçu': 'Andika amafaranga yakiriwe', 'Choisissez le mode de paiement': 'Hitamo uburyo bwo kwishyura',
  'Indiquez la référence de la transaction (MoMo ou banque)': "Andika nomero y'igikorwa cyo kwishyura (MoMo cyangwa banki)",
  'Cette référence de transaction a déjà servi pour un autre paiement': 'Iyi nomero yamaze gukoreshwa ku bundi bwishyu',
  'Montant supérieur à ce que doit le patient ({montant} RWF)': 'Amafaranga arenze ayo umurwayi abereyemo ({montant} RWF)',
  'Cette visite est déjà clôturée': 'Byamaze gusozwa',
  'Le patient doit encore {montant} RWF : indiquez pourquoi vous clôturez sans paiement complet': 'Umurwayi aracyabereyemo {montant} RWF: andika impamvu usoza atishyuye byose',
  'Clé de caméra invalide': 'Urufunguzo rwa kamera si rwo', 'Nombre invalide': 'Umubare si wo', 'Reçu introuvable': 'Inyemezabwishyu ntibonetse',
  "Trop d'essais incorrects : réessayez dans {n} secondes": 'Wagerageje kenshi ukibeshya: ongera ugerageze nyuma y\'amasegonda {n}',
  "Trop d'essais incorrects : réessayez dans {n} minutes": 'Wagerageje kenshi ukibeshya: ongera ugerageze nyuma y\'iminota {n}',
  "Code d'installation incorrect": 'Kode yo gutangiza si yo', 'Erreur interne': 'Ikosa rya porogaramu', 'Adresse inconnue': 'Aderesi itazwi',
  'Requête trop volumineuse': 'Ibyoherejwe ni byinshi cyane', 'JSON invalide': 'JSON si yo',
  // --- Alertes du tableau de bord
  "La caméra a compté {camera} entrées, mais l'accueil n'a enregistré que {visites} visites : {ecart} personne(s) non enregistrée(s).": "Kamera yabaze abinjiye {camera}, ariko kwakira kwanditse abarwayi {visites} gusa: abantu {ecart} ntibanditswe.",
  '{id} ({nom}) clôturée avec {montant} RWF impayés. Motif : « {motif} » — {par}': '{id} ({nom}) yasojwe hasigaye {montant} RWF bitishyuwe. Impamvu: « {motif} » — {par}',
  '{id} ({nom}) : {montant} RWF de soins non payés depuis plus de 2 heures.': '{id} ({nom}): {montant} RWF z\'ubuvuzi zitishyuwe mu masaha arenga 2.',
  "{id} ({nom}) enregistré(e) à l'accueil, mais aucun acte saisi depuis 2 heures.": '{id} ({nom}) yanditswe ku kwakira, ariko nta gikorwa cyanditswe mu masaha 2.',
  '{id} ({nom}) a payé {montant} RWF de trop : à rembourser.': '{id} ({nom}) yishyuye {montant} RWF z\'ikirenga: agomba gusubizwa.',
  '{par} a annulé « {acte} » ({montant} RWF) sur {id}. Motif : « {motif} »': '{par} yavanyeho « {acte} » ({montant} RWF) kuri {id}. Impamvu: « {motif} »',
  // --- Intégrité du registre
  'Ligne {n} illisible': 'Umurongo wa {n} ntusomeka', 'Ligne {n} : numérotation rompue (ligne supprimée ?)': 'Umurongo wa {n}: nomero zasimbutse (umurongo wasibwe?)',
  'Ligne {n} : ne suit pas la ligne précédente': 'Umurongo wa {n}: ntukurikira uwawubanjirije',
  'Ligne {n} : modifiée après son enregistrement': 'Umurongo wa {n}: wahinduwe nyuma yo kubikwa', 'Sceau du registre illisible': "Ikimenyetso cy'igitabo ntigisomeka",
  "Le registre devrait compter {attendu} opérations, il n'en compte que {dernier} : les dernières ont été supprimées": 'Igitabo cyagombye kugira ibikorwa {attendu}, ariko gifite {dernier} gusa: ibya nyuma byasibwe',
  'La dernière opération ne correspond pas au sceau': "Igikorwa cya nyuma ntikihuye n'ikimenyetso",
  // --- Démonstration
  'Démonstration, sans mot de passe.': "Igerageza, nta jambo ry'ibanga.", 'Qui utilise ce poste ?': 'Ni nde ukoresha iyi mudasobwa?',
  '+1 entrée caméra': '+1 winjiye (kamera)', 'Remettre à zéro': 'Siba byose',
  'Effacer toutes les données de la démonstration ?': "Gusiba amakuru yose y'igerageza?", 'Effacer': 'Siba',
  'La clé de la caméra a été changée dans Réglages : remettez la démonstration à zéro.': "Urufunguzo rwa kamera rwahinduwe mu Igenamiterere: siba byose wongere utangire igerageza.", 'Compris': 'Ndabyumvise',
  // --- Page caméra
  "Caméra d'entrée — comptage": "Kamera y'umuryango — kubara", "Caméra d'entrée — comptage des personnes": "Kamera y'umuryango — kubara abinjiye",
  "La caméra repère les personnes et compte celles qui franchissent la ligne dans le sens de l'entrée. Aucune image n'est enregistrée ni envoyée : seul le nombre d'entrées part au serveur.": "Kamera ibona abantu ikabara abarenga umurongo binjira. Nta foto ibikwa cyangwa yoherezwa: umubare w'abinjiye gusa ni wo woherezwa.",
  "Entrées comptées depuis l'ouverture de cette page": 'Abinjiye kuva iyi paji ifunguwe', 'Arrêtée.': 'Irahagaze.',
  "Clé de la caméra (Réglages → Caméra d'entrée)": "Urufunguzo rwa kamera (Igenamiterere → Kamera y'umuryango)", 'Position de la ligne (%)': "Aho umurongo uri (%)",
  "Sens de l'entrée": 'Icyerekezo cyo kwinjira', "Du haut vers le bas de l'image": "Kuva hejuru ujya hasi ku ifoto", "Du bas vers le haut de l'image": 'Kuva hasi ujya hejuru ku ifoto',
  'De gauche à droite': 'Kuva ibumoso ujya iburyo', 'De droite à gauche': 'Kuva iburyo ujya ibumoso', 'Démarrer': 'Tangira',
  'Le modèle de détection (COCO-SSD) est téléchargé une fois depuis Internet au démarrage.': 'Porogaramu ibona abantu (COCO-SSD) ikurwa kuri interineti rimwe gusa mu gutangira.',
  'Caméra {n}': 'Kamera {n}', "Collez d'abord la clé de la caméra.": 'Banza ushyiremo urufunguzo rwa kamera.', 'Ouverture de la caméra…': 'Kamera irafunguka…',
  'Chargement du modèle de détection…': 'Porogaramu ibona abantu iri gutangira…', 'Modèle indisponible : vérifiez la connexion Internet.': 'Porogaramu ntibonetse: reba interineti.',
  'En marche.': 'Irakora.', 'Erreur : {message}': 'Ikosa: {message}',
  'Clé refusée par le serveur : vérifiez-la.': 'Seriveri yanze urufunguzo: rugenzure.',
  'En marche. Dernier envoi : {heure}': 'Irakora. Iheruka koherezwa: {heure}',
  "Serveur injoignable : {n} entrée(s) en attente d'envoi.": 'Seriveri ntigerwaho: abinjiye {n} bategereje koherezwa.',
};

export const DICOS = { en, rw };
const stock = (() => { try { localStorage.getItem('x'); return localStorage; } catch { return null; } })();
const racine = globalThis.document?.documentElement;

function langueDeDepart() {
  const choisie = stock?.getItem('clinique.langue');
  if (LANGUES[choisie]) return choisie;
  const nav = (globalThis.navigator?.language || '').slice(0, 2).toLowerCase();
  return nav === 'rw' ? 'rw' : nav === 'en' ? 'en' : 'fr';
}
let langue = langueDeDepart();
if (racine) racine.lang = langue;

export const langueActuelle = () => langue;
export const remplir = (m, p = {}) => String(m).replace(/\{(\w+)\}/g, (x, k) => (k in p ? p[k] : x));
/** Traduit une phrase française (clé) dans la langue choisie. */
export const t = (cle, params) => remplir(DICOS[langue]?.[cle] ?? cle, params);

/** Paramètres régionaux pour les nombres et les dates, avec repli si le navigateur ne connaît pas la langue. */
export function locale() {
  const l = LOCALES[langue];
  try { return Intl.NumberFormat.supportedLocalesOf([l]).length ? l : 'en-GB'; } catch { return 'en-GB'; }
}

export function changerLangue(l) {
  if (!LANGUES[l] || l === langue) return;
  langue = l;
  stock?.setItem('clinique.langue', l);
  racine.lang = l;
  document.dispatchEvent(new CustomEvent('langue', { detail: l }));
}

/** Boutons de choix de la langue, à placer dans un élément. */
export function choixLangue(el) {
  const dessiner = () => {
    el.innerHTML = Object.entries(LANGUES).map(([k, nom]) =>
      `<button type="button" data-langue="${k}" class="${k === langue ? 'actif' : ''}" aria-pressed="${k === langue}" title="${nom}">${k.toUpperCase()}</button>`).join('');
    el.querySelectorAll('[data-langue]').forEach(b => (b.onclick = () => changerLangue(b.dataset.langue)));
  };
  el.classList.add('langues');
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', t('Langue'));
  dessiner();
  document.addEventListener('langue', dessiner);
}

/** Traduit les éléments statiques marqués data-t (texte) et data-t-placeholder. */
export function traduirePage(racine = document) {
  racine.querySelectorAll('[data-t]').forEach(e => (e.textContent = t(e.dataset.t)));
  racine.querySelectorAll('[data-t-placeholder]').forEach(e => (e.placeholder = t(e.dataset.tPlaceholder)));
  racine.querySelectorAll('[data-t-title]').forEach(e => (document.title = t(e.dataset.tTitle)));
}
