# LocaSuivi — suivi des loyers (une application APSA)

Application installable (PWA) pour les bailleurs et les agences en RDC : logements, locataires, baux,
paiements (avances et paiements partiels), reçus, retards, calendrier de 60 jours, rapports, rappels
WhatsApp ou SMS, sauvegarde, comptes avec mot de passe, abonnement avec code d'activation APSA,
**espace Annonces** en ligne (bailleurs, locataires, administrateur APSA), historiques exportables en Excel, Word et PDF,
bouton **Partager** vers les réseaux sociaux.

- **Hors ligne** : tout marche sans internet après la première ouverture. Les données restent sur l'appareil
  (localStorage). Sauvegarde/restauration par fichier (Réglages → Sauvegarde), aussi pour changer d'appareil.
- **Installable partout** : Android (Chrome → Installer), iPhone/iPad (Safari → Partager → Sur l'écran d'accueil),
  Windows, Mac, Linux (Chrome ou Edge → icône d'installation dans la barre d'adresse).
- **Langues** : français, English, Kiswahili, Lingála (complètes) ; Tshiluba et Kikongo (partielles, le reste en
  français). Les traductions africaines sont automatiques : à faire relire par des locuteurs natifs (marque ✎).
- **Comptes (comme Kibo)** : nom d'utilisateur (3 à 30 caractères) et mot de passe d'au moins 8 caractères avec un
  chiffre et un signe (* # @ ! …). Les données de chaque compte sont chiffrées sur l'appareil (AES-GCM, clé protégée par
  PBKDF2 210 000 tours). Code de secours donné à la création (« Mot de passe oublié ? »). Verrouillage après 5 minutes
  d'absence, bouton 🔒. Plusieurs comptes possibles sur un même appareil ; l'essai gratuit ne recommence pas.
- **Rappels** : LocaSuivi prépare le message dans la langue du locataire ; il part par WhatsApp ou SMS **depuis le
  téléphone du bailleur**. Aucun SMS automatique (pas de Twilio ni d'Africa's Talking dans cette version).

## Espace Annonces (en ligne, serveur `src/worker.js`)

- **Bailleurs abonnés** : « Déposer une annonce » (type, chambres, loyer, adresse complète : pays, province, ville,
  territoire ou village, commune, quartier, avenue, n° d'avenue, n° de maison, repères ; coordonnées du bailleur),
  puis jusqu'à **8 photos** (5 Mo chacune, réduites à 1600 px sur le téléphone) et **2 vidéos** (20 Mo chacune, ou
  50 Mo si le compartiment R2 est branché). APSA vérifie et publie.
- **Locataires abonnés** : chercher (lieu, type, loyer, chambres), voir photos et vidéos, « Contacter l'administrateur »
  (nom, téléphone, WhatsApp, e-mail, adresse actuelle même temporaire, jours et heures pour être contacté).
- **Administrateur (APSA)** : annonces à vérifier (publier, refuser avec une note, retirer, supprimer), demandes de
  contact avec les coordonnées des deux côtés et des boutons WhatsApp, comptes (régler l'abonnement à la main,
  suspendre), paiements de tous les comptes.
- **Vie privée** : les bailleurs et les locataires ne voient jamais les coordonnées ni l'adresse exacte les uns des
  autres ; seul l'administrateur les voit. Case de consentement à l'inscription, au dépôt et à la demande. Suppression du
  compte par la personne (Mon compte), avec ses annonces, fichiers et demandes. Rien n'est vendu.
- **Historiques** : chaque compte voit ses abonnements, ses annonces ou ses demandes (date et heure, état). Exports
  **Excel (.xlsx), Word (.docx), PDF** et impression, avec le logo APSA en haut. Mêmes exports pour toutes les listes de
  l'administrateur, et pour les paiements et rapports du suivi des loyers.
- **Prix locataires** : 1 mois gratuit à l'inscription, puis à partir de 2 $ par mois (code « Locataire » créé dans
  l'Espace APSA ; il marche seulement dans les Annonces). Les codes bailleur marchent dans les deux.
- Sécurité : mots de passe hachés (PBKDF2), session par cookie HttpOnly, 10 essais au plus par 15 minutes,
  en-tête `X-LocaSuivi` exigé pour toute écriture, fichiers servis avec une politique de sécurité stricte.

## Bouton Partager

En haut de l'application, dans Réglages et dans les Annonces : le partage du téléphone (toutes les applications
installées), puis des liens directs WhatsApp, Facebook, X, Telegram, LinkedIn, Threads, Reddit, e-mail, SMS et
« Copier le lien ». TikTok, Instagram, YouTube, Snapchat et Yahoo n'ont pas de lien de partage pour le web : leur
bouton ouvre le partage du téléphone, ou copie le lien à coller dans l'application. Logos : Simple Icons (CC0), dans
les couleurs des marques ; LinkedIn et Yahoo ont demandé leur retrait de Simple Icons, ils sont donc écrits en lettres.
Le lien partagé est `lienApp` dans `app/abonnement.js` (à changer si l'adresse change). Le module `app/partage.js`
peut servir tel quel aux autres applications APSA.

## Abonnement (prix fixés par APSA le 20 décembre 2026)

| Formule | Logements | Prix |
|---|---|---|
| Essai | sans limite | 30 jours gratuits dès l'ouverture du compte |
| Bailleur | 15 | 3 $/mois pendant les 6 premiers mois, puis 5 $/mois |
| Agence (grandes agences) | 60 | 5 $/mois pendant les 6 premiers mois, puis 10 $/mois |

Les « 6 premiers mois » comptent à partir de la fin des 30 jours gratuits. Le nombre de logements de chaque formule
(15 et 60) se change dans `app/abonnement.js`. Un code d'activation donne 1 mois (31 jours) ; l'Espace APSA permet
aussi une autre date de fin ou un autre nombre de logements.

Les prix et le numéro Airtel Money se changent dans `app/abonnement.js`. Sous Airtel Money, l'écran d'abonnement et le
guide annoncent les autres moyens (Visa, Mastercard, M-Pesa, Orange Money, MTN Mobile Money, PayPal) sous « Bientôt
disponibles », en noms grisés, sans logos : Mastercard réserve ses marques aux marchands qui l'acceptent et Visa aux
partenaires et marchands approuvés. Les logos officiels s'ajouteront quand un contrat de paiement sera signé.
À la fin de l'essai ou de l'abonnement, 7 jours de plus, puis **lecture seule** (consulter, imprimer, sauvegarder) ;
de même si le nombre de logements dépasse la formule. Rien n'est effacé.

**Codes d'activation** : `LS1.<données>.<signature>`, signés avec la **clé privée APSA** (la même que pour
APSA Clinique, fichier `CLE-PRIVEE-FOURNISSEUR-stock-clinique.json`). L'application vérifie la signature
avec la clé publique, même sans internet. Un code est lié au nom du bailleur et à un nombre de logements.
APSA crée les codes dans l'**Espace APSA** : `app/apsa/` (adresse de l'application + `/apsa/`).
Si la clé privée est perdue : Espace APSA → « Nouvelle paire de clés », puis remplacer `clePublique`
dans `app/abonnement.js` (et dans APSA Clinique), republier, et redonner un code à chaque client.

## Mise en ligne sur Cloudflare (à faire par APSA)

1. Cloudflare → **Stockage et bases de données** → **D1** → **Créer** une base nommée `locasuivi`. Copier son
   identifiant et le coller dans `wrangler.jsonc` (`"database_id"`) si Cloudflare le demande au déploiement.
2. Cloudflare → **Workers et Pages** → **Créer** → **Importer un dépôt** → `JACK_M`.
   Branche : `claude/locasuivi` (ou `main` après fusion) · Répertoire racine : `locasuivi` ·
   Commande de build : vide · Commande de déploiement : `npx wrangler deploy`.
3. Dans le Worker `locasuivi` → **Paramètres** → **Variables et secrets** → ajouter un **secret** `CODE_INSTALLATION`
   (un code que vous choisissez ; ne le donnez à personne). Redéployer.
4. Ouvrir l'adresse (`https://locasuivi.<votre-compte>.workers.dev`) → 🏡 Annonces → « Installation (APSA seulement) » :
   code d'installation + votre nom, nom d'utilisateur et mot de passe. C'est votre compte administrateur (un seul).
5. Facultatif, pour des vidéos de 50 Mo : **R2** → créer le compartiment `locasuivi-medias`, puis ajouter dans
   `wrangler.jsonc` la ligne `r2_buckets` indiquée en commentaire. Sans R2, les vidéos vont dans D1 (20 Mo au plus).
6. Ouvrir l'adresse sur un téléphone → « Installer ». Mettre l'adresse sur le portail des applications APSA. Si elle
   n'est pas `https://locasuivi.jacquesdunia2015.workers.dev`, changer `lienApp` dans `app/abonnement.js`.

Le suivi des loyers marche sans le serveur ; seul l'espace Annonces a besoin de D1.

## Google Play (plus tard)

La PWA peut être emballée pour le Play Store sans réécrire l'app : **PWABuilder** (pwabuilder.com) ou
**Bubblewrap** créent un paquet Android (TWA) à partir de l'adresse en ligne. Il faut : l'adresse https
définitive, un fichier `/.well-known/assetlinks.json` (fourni par PWABuilder), le compte développeur Google Play
d'APSA, une politique de confidentialité, des captures d'écran. Pour un abonnement vendu dans le Play Store,
Google demande sa facturation (Play Billing) ; le paiement Mobile Money + code reste possible hors du Store.

## Développement

- `app/` : l'application (index.html, app.js, annonces.js, exports.js, partage.js, langues.js, abonnement.js, sw.js,
  manifeste, icônes, guides, `vendor/jspdf` pour les PDF, licence MIT).
- `src/worker.js` : le serveur des annonces (Cloudflare Worker + D1, R2 facultatif).
- `outils/` : `langues.py` (génère langues.js depuis les fichiers de traduction), `guide.py` (guides Word + PDF,
  LibreOffice), `icone.py`, `extraire.js` (liste les textes à traduire).
- `tests/` : `test.js` (69 vérifications : vues, 6 langues, calcul des loyers, reçu, rappel, formulaires, prix, comptes et
  mots de passe, code de secours, chiffrement, abonnement, code signé, installation), `test-serveur.mjs` (131 vérifications
  du serveur avec une fausse base D1 et un faux R2), `test-annonces.mjs` (42 vérifications de l'espace Annonces branché
  sur le serveur, exports Excel/Word/PDF, partage) et `test-espace-apsa.js`. Lancer avec Node 22 et jsdom :
  `npm i jsdom@24` dans un dossier à part, puis `NODE_PATH=<dossier>/node_modules node tests/test.js`.

APSA — Actions pour la Promotion de la Santé en Afrique · Avenue Mulige n° 29, Kasika, Karisimbi, Goma ·
WhatsApp +243 999 870 833 · contact@apsasante.com
