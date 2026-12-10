# Le site web de Kibo

Le site présente Kibo, contient l'application elle-même, propose le téléchargement sur tous les appareils, l'abonnement et un formulaire de contact.

| Page | Adresse (après fusion dans `main`) |
|---|---|
| Site | https://jacquesdunia2015-commits.github.io/JACK_M/budget-foyer/ |
| Application (dans le navigateur) | https://jacquesdunia2015-commits.github.io/JACK_M/budget-foyer/app/ |
| Fichier Android (APK de test) | https://github.com/jacquesdunia2015-commits/JACK_M/releases/download/kibo-test/Kibo-test.apk |

## Comment le site et l'application ne font qu'un

- Le site et l'application ont la même adresse. Ils partagent donc les mêmes données, la même langue et le même compte sur un appareil donné.
- Sur Android et sur ordinateur (Chrome, Edge), l'application installée et le navigateur partagent ces données.
- Sur iPhone, l'application ajoutée à l'écran d'accueil garde ses propres données, séparées de Safari.
- Les boutons « Installer » ouvrent l'application avec `?installer=1`, ce qui affiche un bouton d'installation en bas de l'écran. Sur iPhone, ce bouton est remplacé par les instructions Safari.
- Pour passer d'un appareil à un autre, utilisez Épargne › Sauvegarde : copiez les données sur un appareil, collez-les sur l'autre.

**Limite actuelle :** un compte créé sur un téléphone n'existe pas sur un autre appareil. Pour se connecter partout avec le même nom d'utilisateur, il faut un serveur de comptes, par exemple Firebase ou Supabase, dont l'offre gratuite suffit pour commencer. C'est l'étape suivante possible.

## Les réglages, au même endroit : `app/config.js`

Le site et l'application lisent tous les deux ce fichier. Après chaque modification, changez `VERSION` dans `app/sw.js` (par exemple `v11` → `v12`) pour que les téléphones reçoivent la mise à jour.

| Champ | À mettre | Effet |
|---|---|---|
| `lienPaiement` | Lien de paiement mensuel | Les boutons « S'abonner » du site et de l'application l'ouvrent. |
| `email` | Votre adresse professionnelle | Elle s'affiche sur la page Contact ; le formulaire ouvre la messagerie du visiteur. |
| `formulaire` | Adresse Formspree, par exemple `https://formspree.io/f/abcd1234` | Les messages arrivent directement dans votre boîte, sans que le visiteur ouvre sa messagerie. |
| `playStore`, `appStore` | Liens des fiches, une fois publiées | Les badges « bientôt » deviennent des liens. |
| `prix` | Prix affiché, par exemple `2,99 $` | Affiché sur le site et dans l'application. |

## 1. Recevoir les paiements d'abonnement

Kibo ne peut pas encaisser d'argent tout seul : il faut un compte chez un prestataire de paiement à votre nom, avec une pièce d'identité et un compte bancaire ou mobile money. Le prestataire vous donne un lien d'abonnement mensuel, que vous collez dans `lienPaiement`.

| Prestataire | Pays | Moyens de paiement |
|---|---|---|
| Flutterwave (Payment Links, Plans) | Rwanda, Kenya, Ouganda, Afrique de l'Ouest, etc. | Cartes, MTN MoMo, Airtel Money, M-Pesa |
| Paystack (Payment Pages, Plans) | Nigeria, Ghana, Kenya, Afrique du Sud, Côte d'Ivoire | Cartes, mobile money |
| Stripe (Payment Links) | Europe, Amérique du Nord, etc. | Cartes, Apple Pay, Google Pay |
| PayPal (Subscriptions) | Presque partout | PayPal, cartes |

Sur Google Play et l'App Store, l'abonnement passe par la boutique : c'est déjà prévu dans l'application (voir PUBLICATION.md).

À noter :
- Un paiement web ne débloque pas encore l'application automatiquement.
- Pour cela, il faut un petit serveur qui reçoit la confirmation du prestataire, par exemple un webhook avec RevenueCat ou Firebase.
- En attendant, vous pouvez confirmer les abonnés à la main.

## 2. L'adresse e-mail professionnelle

**Ce que je ne peux pas faire :** je ne peux ni acheter un nom de domaine ni ouvrir une boîte mail à votre place. Ces deux étapes demandent votre identité et un paiement. Elles prennent environ 30 minutes.

1. **Acheter un nom de domaine**, par exemple `kibo-budget.com` ou `kibo.africa`, chez Cloudflare Registrar, Namecheap ou OVH. Comptez 10 à 15 $ par an pour un `.com`. Vérifiez d'abord qu'il est libre.
2. **Créer la boîte mail**, avec l'une de ces options. Toutes envoient et reçoivent vers et depuis n'importe quelle adresse : Gmail, Outlook, Yahoo, etc.
   - **Zoho Mail**, offre gratuite « Forever Free » : jusqu'à 5 adresses comme `contact@kibo-budget.com`, avec webmail et application mobile Zoho Mail. Gratuit.
   - **Google Workspace** : Gmail avec votre domaine. Le prix dépend du pays, environ 7 $ par mois et par adresse. Le plus simple si vous utilisez déjà Gmail.
   - **Cloudflare Email Routing**, gratuit, plus Gmail : les messages envoyés à `contact@…` arrivent dans votre Gmail actuel. Pour répondre depuis `contact@…`, ajoutez l'adresse dans Gmail › Paramètres › Comptes › « Envoyer des e-mails en tant que », avec un serveur SMTP comme celui de Zoho ou Brevo.
3. **Ajouter les enregistrements DNS** indiqués par le service (MX, SPF, DKIM) chez votre registrar. Le service vérifie et active la boîte.
4. **Mettre l'adresse dans `app/config.js`**, au champ `email`.

## 3. Mettre le site sur votre domaine (facultatif)

1. Créez un fichier `CNAME` à la racine du dépôt (branche `main`) contenant `www.kibo-budget.com`.
2. Chez le registrar, ajoutez un enregistrement CNAME `www` qui pointe vers `jacquesdunia2015-commits.github.io`.
3. Dans GitHub › Settings › Pages, saisissez le domaine et cochez « Enforce HTTPS ».

Le site sera alors à `https://www.kibo-budget.com/JACK_M/budget-foyer/`. Pour une adresse plus courte, il faudra placer le site dans un dépôt dédié.
