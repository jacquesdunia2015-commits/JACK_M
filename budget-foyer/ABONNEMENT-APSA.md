# Kibo : abonnement, paiement et installation (version APSA)

Kibo est publiée par **APSA (Actions pour la Promotion de la Santé en Afrique)**, sur le même site que APSA Clinique :

| Page | Adresse (une fois la branche fusionnée dans `site-apsasante`) |
|---|---|
| Site de Kibo | https://apsasante.jacquesdunia2015.workers.dev/kibo/ |
| Application | https://apsasante.jacquesdunia2015.workers.dev/kibo/app/ |
| Gestion APSA (codes, ventes) | https://apsasante.jacquesdunia2015.workers.dev/apsa/gestion.html |

## Comment un client s'abonne

1. **30 jours d'essai gratuit**, toutes les fonctions ouvertes, sans carte.
2. Onglet **Abonnement** > **Payer en ligne** : nom du titulaire, formule, moyen de paiement.
   - Mobile money (Airtel Money, M-Pesa, Orange Money, Afrimoney, via FlexPay) : une demande arrive sur le téléphone du client, il confirme avec son code secret.
   - Carte (Visa, Mastercard via FlexPay, ou Stripe) : la page de paiement s'ouvre dans un nouvel onglet.
3. Kibo interroge le programme de paiement toutes les 4 secondes. Dès que le paiement est confirmé, il reçoit un **code d'activation signé par APSA** (préfixe `KB1`) et s'active tout seul, avec la date de fin. Le code reste valable sans internet.
4. **Payer par Mobile Money** (à la main) : l'onglet Abonnement affiche les numéros réglés dans `app/config.js` (`mobileMoney`) : Airtel Money +243 999 870 833, et MTN Mobile Money dès que son numéro y est écrit (une ligne sans numéro n'est pas affichée). Le client envoie le montant avec son nom comme motif, puis la preuve à APSA sur WhatsApp (bouton prêt). Sous le numéro, une ligne dit que les autres moyens de paiement (Visa, Mastercard, M-Pesa, Orange Money, MTN Mobile Money, PayPal et d'autres) seront disponibles plus tard et qu'un communiqué informera les abonnés (`bientot: false` pour la cacher). Les noms sont écrits en texte, sans logos : les règles de Visa et de Mastercard réservent leurs logos aux partenaires et aux commerçants qui acceptent déjà ces cartes, et celles de MTN MoMo réservent le logo à l'étape de paiement.
5. **Paiement reçu autrement** (WhatsApp, espèces, mobile money hors FlexPay) : APSA vérifie le paiement, puis crée le code dans **Gestion APSA > Créer un code d'activation** et l'envoie par WhatsApp. Le client le colle dans **J'ai un code d'activation** > **Activer**.
6. Renouvellement : même chemin ; la nouvelle période commence à la fin de l'ancienne.

Dans l'application installée depuis **Google Play** ou l'**App Store**, le paiement en ligne APSA est caché : la règle des boutiques impose leur propre système d'abonnement (déjà prévu, voir PUBLICATION.md). Le champ du code reste visible.

## Sécurité des codes

- Les codes sont signés avec la **clé privée APSA** (secret Cloudflare `CLE_PRIVEE_JWK`, la même que pour APSA Clinique). Kibo les vérifie avec la clé publique de `app/config.js`. Personne ne peut fabriquer un code ni changer sa date sans la clé privée.
- Chaque code porte le nom de l'application (`a: "kibo"`) : un code APSA Clinique ne marche pas dans Kibo, et inversement.
- Un code n'est pas lié à un appareil : il marche sur tous les appareils du titulaire. Kibo affiche le nom du titulaire.

## Réglages

| Où | Quoi |
|---|---|
| `app/config.js` | `apsa` (coordonnées affichées), `api` (adresse du programme de paiement), `formules` (même ordre et mêmes prix que le serveur), `clePublique` |
| `paiement/worker.js` (branche `site-apsasante`) | Liste `APPS.kibo` : formules et prix qui font foi ; route `/api/code` (création manuelle, mot de passe administrateur) ; route `/api/applications` |
| `wrangler.jsonc` | `/kibo/api/*` passe par le programme de paiement |

Prix actuel : **2,99 $ par mois**. Pour ajouter une formule (par exemple 12 mois), l'ajouter au même rang dans `APPS.kibo.formules` (worker) et dans `formules` (config.js).

## Mise en ligne (à faire par vous)

1. Sur GitHub, fusionner la demande de fusion « Kibo sur le site APSA » dans la branche `site-apsasante`. Cloudflare met le site à jour tout seul (une à deux minutes).
2. Dans Cloudflare > Workers > `apsasante` > Settings > Variables and Secrets, vérifier que ces secrets existent (déjà utilisés par APSA Clinique) :
   - `CLE_PRIVEE_JWK` : sans elle, aucun code ne peut être créé et le paiement en ligne reste fermé (Kibo propose alors seulement WhatsApp et le code) ;
   - `JETON_ADMIN` : mot de passe de la page de gestion ;
   - `FLEXPAY_MARCHAND` et `FLEXPAY_JETON`, ou `STRIPE_SECRET_KEY` et `STRIPE_WEBHOOK_SECRET` : sans eux, pas de paiement en ligne.
3. Faire un vrai paiement de 2,99 $ avec chaque moyen ouvert, et vérifier que Kibo s'active.

## Installation sur tous les appareils

- **Android** : ouvrir l'adresse de l'application dans Chrome > onglet Abonnement > **Installer en un clic** (ou menu ⋮ > Installer l'application). Fichier APK de test : publié par GitHub Actions (`Kibo-test.apk`).
- **iPhone, iPad** : Safari > Partager > **Sur l'écran d'accueil**.
- **Ordinateur Windows, Mac, Linux** : Chrome ou Edge > icône d'installation dans la barre d'adresse.
- Une fois installée, Kibo fonctionne sans internet (service worker).
- **Google Play** : le projet Android Capacitor est dans `android/`. Une autre voie, plus légère, est une application « TWA » (Bubblewrap) qui ouvre `https://…/kibo/app/` ; elle demande un fichier `/.well-known/assetlinks.json` sur le site. Dans les deux cas, l'abonnement vendu dans l'application Google Play doit passer par Google Play Billing.
- **App Store** : projet `ios/` (Capacitor), compte Apple Developer et un Mac.

## Guides

Guides en 28 langues (`app/guide*.html`, PDF et bouton Word), avec en haut le logo APSA, les coordonnées d'APSA et le nom de l'application. Après une modification : `python3 guide/build.py`, puis refaire les PDF (outil Word de la page, puis LibreOffice). Les traductions ajoutées en décembre 2026 (paiement, codes) ont été faites par IA : à faire relire par des locuteurs natifs.
