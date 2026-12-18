# Stock Clinique RDC

Application créée par **APSA — Actions pour la Promotion de la Santé en Afrique** (Goma, RDC).
Contact, WhatsApp et Airtel Money : **+243 999 870 833**. Ces informations sont dans `abonnement.js`
(`fournisseur`, `adresse`, `whatsapp`, `telephone`, `site` à remplir quand le site web sera en ligne).
Elles s'affichent en bas de chaque écran, dans *Réglages → À propos* et dans la fenêtre *Abonnement*.

Version pour la **République démocratique du Congo** de Stock Clinique (copie de la v16 du dossier
`stock-clinique/`, qui reste la version de la clinique La Médicale au Rwanda et n'est pas modifiée).

Mêmes fonctions que la v16 : articles, entrées et sorties par lot, péremptions en couleurs,
équipements, réquisitions, rapports, guide, sauvegarde, fonctionnement sans internet.
La description complète est dans `../stock-clinique/LISEZ-MOI.md`.

## Ce qui change pour la RDC

- **Aucune marque d'une autre clinique** : pas de drapeau rwandais, pas de logo « La Médicale ».
  Icône neutre (croix et boîte de stock). Nom par défaut : « Ma clinique », à remplacer dans *Réglages*.
- **Langues** : 11 langues sur tous les écrans et dans les guides : français, anglais, kiswahili, lingala,
  tshiluba, kikongo, espagnol, hindi, mandarin, bambara et wolof (le kinyarwanda est retiré).
  Les traductions sont à faire relire par des personnes qui parlent chaque langue.
- **Abonnement en dollars** : 30 jours gratuits, puis 5 $ par mois pendant les 6 premiers mois (tarif de lancement), puis 10 $ par mois pour toutes les formations sanitaires. Formules avec réduction : 3 mois à 27 $ (−10 %), 6 mois à 48 $ (−20 %), 12 mois à 84 $ (−30 %), 2 ans à 156 $ (−35 %), 4 ans à 288 $ (−40 %) et 5 ans à 300 $ (−50 %). Réglable dans `abonnement.js`.
- **Mobile Money de RDC** : M-Pesa (Vodacom), Orange Money, Airtel Money. Il suffit d'écrire vos numéros
  dans `abonnement.js` (rubrique `mobileMoney`). Tant qu'ils sont vides, l'application dit au client
  de vous contacter.
- **Code d'activation** : le même système que la v16 (code signé, vérifié sans internet, lié au nom de la
  clinique). L'application rappelle d'écrire le vrai nom de la clinique avant de payer.
  Vous créez les codes avec le même outil (`fournisseur/index.html`) et la **même clé privée**.
- **Données séparées** : la version RDC enregistre ses données sous un autre nom que la v16,
  donc les deux peuvent être installées sur le même appareil sans se mélanger.
- Le serveur de paiement automatique (MTN Rwanda) n'est pas inclus : en RDC, le paiement est manuel
  (le client paie, envoie le n° de transaction par WhatsApp, vous envoyez le code).

## Fichier unique

`StockClinique.html` marche par double-clic, sans serveur ni internet, sur ordinateur (Chrome, Edge,
Firefox, Safari). Les données restent dans le navigateur de cet ordinateur. Les guides PDF et Word
sont dans le fichier. On peut l'envoyer par WhatsApp.
Pour le refaire après une modification : `python3 fabriquer-fichier-unique.py` dans ce dossier.

Sur téléphone, un fichier HTML ouvert depuis le dossier Téléchargements ne marche pas bien
(Android limite ces fichiers, l'iPhone les affiche sans les faire tourner). Pour les téléphones et
pour l'icône « Installer », il faut la version web ci-dessous.

## Version web installable (téléphones et ordinateurs)

Ce dossier est déjà une application web installable : `index.html`, `manifest.webmanifest`
(nom, icônes, couleurs) et `sw.js` (garde l'application et les guides pour marcher sans internet).
Voir `MISE-EN-LIGNE.md` pour la mettre sur apsasante.com.

## Adresse d'installation

L'écran *Réglages* montre une adresse et un code QR pour installer l'application sur un autre appareil.
Ils pointent pour l'instant vers `https://jacquesdunia2015-commits.github.io/JACK_M/stock-clinique-rdc/`.
Quand la version web sera sur apsasante.com, changer `ADRESSE_INSTALL` et `QR_INSTALL` dans `app.js`.
