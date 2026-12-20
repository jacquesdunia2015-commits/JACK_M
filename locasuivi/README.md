# LocaSuivi — suivi des loyers (une application APSA)

Application installable (PWA) pour les bailleurs et les agences en RDC : logements, locataires, baux,
paiements (avances et paiements partiels), reçus, retards, calendrier de 60 jours, rapports, rappels
WhatsApp ou SMS, sauvegarde, comptes avec mot de passe, abonnement avec code d'activation APSA.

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

1. Cloudflare → **Workers et Pages** → **Créer** → **Importer un dépôt** → `JACK_M`.
2. Branche : `claude/locasuivi` (ou `main` après fusion) · Répertoire racine : `locasuivi`.
3. Commande de build : vide. Commande de déploiement : `npx wrangler deploy`.
4. Déployer. L'adresse ressemble à `https://locasuivi.<votre-compte>.workers.dev`.
5. Ouvrir l'adresse sur un téléphone → « Installer ». Mettre l'adresse sur le portail des applications APSA.

## Google Play (plus tard)

La PWA peut être emballée pour le Play Store sans réécrire l'app : **PWABuilder** (pwabuilder.com) ou
**Bubblewrap** créent un paquet Android (TWA) à partir de l'adresse en ligne. Il faut : l'adresse https
définitive, un fichier `/.well-known/assetlinks.json` (fourni par PWABuilder), le compte développeur Google Play
d'APSA, une politique de confidentialité, des captures d'écran. Pour un abonnement vendu dans le Play Store,
Google demande sa facturation (Play Billing) ; le paiement Mobile Money + code reste possible hors du Store.

## Développement

- `app/` : l'application (index.html, app.js, langues.js, abonnement.js, sw.js, manifeste, icônes, guides).
- `outils/` : `langues.py` (génère langues.js depuis les fichiers de traduction), `guide.py` (guides Word + PDF,
  LibreOffice), `icone.py`, `extraire.js` (liste les textes à traduire).
- `tests/` : `test.js` (69 vérifications : vues, 6 langues, calcul des loyers, reçu, rappel, formulaires, prix, comptes et
  mots de passe, code de secours, chiffrement, abonnement, code signé, installation) et `test-espace-apsa.js`. Lancer avec Node 22 et jsdom :
  `npm i jsdom@24` dans un dossier à part, puis `NODE_PATH=<dossier>/node_modules node tests/test.js`.

APSA — Actions pour la Promotion de la Santé en Afrique · Avenue Mulige n° 29, Kasika, Karisimbi, Goma ·
WhatsApp +243 999 870 833 · contact@apsasante.com
