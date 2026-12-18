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
- **Langues** : français, **lingala**, kiswahili, anglais (le kinyarwanda est retiré).
  Le lingala couvre les écrans principaux (`langues-ln.js`) ; le reste s'affiche en français.
  À faire relire par un locuteur de Kinshasa. Le kiswahili est celui de la v16 (standard) :
  à faire relire par quelqu'un de Goma ou Bukavu.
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

`StockClinique.html` marche par double-clic, sans serveur ni internet. On peut l'envoyer par WhatsApp.
Pour le refaire après une modification : `python3 fabriquer-fichier-unique.py` dans ce dossier.

## Adresse d'installation

`https://jacquesdunia2015-commits.github.io/JACK_M/stock-clinique-rdc/` (active une fois publiée).
