# Paiement des abonnements de l'APSA

Le site vend les abonnements à l'adresse `/#abonnement` (ancienne adresse `/apsa/#abonnement`). Tant qu'aucune clé n'est enregistrée,
seul le paiement manuel par Airtel Money est proposé. Chaque moyen s'ouvre tout seul dès que ses clés sont en place.

## Moyens de paiement

| Prestataire | Ce qu'il ouvre | Ce qu'il faut |
|---|---|---|
| FlexPaie (RDC) | Airtel Money, M-Pesa, Orange Money, Afrimoney, Visa, Mastercard | Un compte marchand au nom de l'association |
| Stripe | Cartes internationales | Un compte Stripe : la RDC n'est pas dans la liste des pays acceptés (décembre 2026) |
| Paddle | Édition internationale de APSA Clinique (`/international/app/`) : carte, PayPal, Apple Pay, Google Pay selon le pays du client | Un compte vendeur Paddle (ouvert depuis le Rwanda : Paddle n'accepte pas les vendeurs qui opèrent depuis la RDC) |

## Clés à enregistrer

À saisir par l'administrateur dans Cloudflare : Workers, « apsasante », Settings, Variables and Secrets, type « Secret ».
Ne jamais écrire une clé dans ce dépôt, qui est public.

| Nom du secret | Contenu |
|---|---|
| `CLE_PRIVEE_JWK` | Le contenu du fichier de clé privée fournisseur de APSA Clinique (signe les codes d'activation) |
| `FLEXPAY_MARCHAND`, `FLEXPAY_JETON` | Code marchand et jeton remis par FlexPaie |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Clés Stripe ; adresse des avis : `https://apsasante.com/apsa/api/stripe`, événement `checkout.session.completed` |
| `PADDLE_API_KEY` | Clé d'API Paddle (Developer tools > Authentication), droits : transactions (lecture et écriture) |
| `PADDLE_WEBHOOK_SECRET` | Clé secrète de l'avis Paddle (Developer tools > Notifications). Adresse de l'avis : `https://apsasante.com/api/paddle`, événements `transaction.completed` et `transaction.paid` |
| `QUALICODE_CLE_PRIVEE_JWK` | Le contenu du fichier `CLE-PRIVEE-VENDEUR-QUALICODE.json` créé dans la page vendeur de QualiCode (`tools/vendeur.html` du dépôt, branche main). Signe les clés de licence QualiCode (format QC2). C'est une clé différente de `CLE_PRIVEE_JWK` |
| `JETON_ADMIN` | Un mot de passe long (24 caractères ou plus) pour ouvrir la page de gestion `/gestion.html` (ancienne adresse `/apsa/gestion.html`) : demandes d'adhésion, demandes de documents et ventes |
| `BREVO_API_KEY` | Clé d'API Brevo : envoie aux clients les liens « mot de passe oublié » des comptes utilisateurs (voir `comptes/LISEZ-MOI.md`) |
| `TURNSTILE_SECRET` | Facultatif. Clé secrète Cloudflare Turnstile (anti-robot du formulaire de l'annuaire). Avec `TURNSTILE_SITEKEY` (type « Text », clé publique du même widget) |

### Réglages Paddle qui ne sont pas secrets (type « Text »)

| Nom | Contenu |
|---|---|
| `PADDLE_CLIENT_TOKEN` | Jeton côté client (Developer tools > Authentication, « Client-side tokens »), commence par `live_` ou `test_` |
| `PADDLE_PRODUIT_STOCK` | Identifiant du produit « APSA Clinique » créé dans Paddle (Catalog > Products), commence par `pro_`. Le prix de chaque formule vient de `worker.js`, pas de Paddle |
| `PADDLE_PRODUIT_QUALICODE` | Identifiant du produit « QualiCode » créé dans Paddle (Catalog > Products), commence par `pro_`. Les prix viennent de `worker.js` (liste `APPS`, entrée `qualicode`) |
| `PADDLE_SANDBOX` | `1` pour essayer avec le bac à sable Paddle (sandbox), à retirer pour les vrais paiements |

Dans Paddle, déclarez aussi le **lien de paiement par défaut** (Checkout > Checkout settings > Default payment link) : `https://apsasante.com/payer/`, et faites approuver le domaine du site. Tant que `PADDLE_API_KEY`, `PADDLE_CLIENT_TOKEN` et `PADDLE_PRODUIT_STOCK` ne sont pas enregistrés, l'édition internationale affiche « Le paiement en ligne n'est pas encore ouvert » et le reste du site ne change pas.

Avant l'ouverture au public : faire un vrai paiement avec la plus petite formule, pour chaque moyen.

Les prix sont dans `worker.js` (liste `APPS`). Ils doivent rester identiques à ceux du site.

## QualiCode

QualiCode (logiciel d'analyse qualitative) est servi par GitHub Pages, mais il s'achète sur ce site, à l'adresse `/qualicode/` :
fiche du produit (prix, remboursement, confidentialité) et formulaire d'achat. L'acheteur donne son nom et le code appareil
affiché par QualiCode ; après le paiement Paddle, la page affiche la clé de licence QC2 et un bouton qui l'active dans QualiCode.

- La clé est signée avec `QUALICODE_CLE_PRIVEE_JWK` et verrouillée sur le code appareil. Un nouvel achat sur le même appareil
  et au même nom prolonge la licence au lieu de la remplacer.
- Le formulaire d'achat reste caché pendant l'accès libre (jusqu'au 31 décembre 2027) ; `?essai=1` l'affiche pour un essai
  en bac à sable Paddle. Il faut aussi `PADDLE_PRODUIT_QUALICODE` et `QUALICODE_CLE_PRIVEE_JWK` : sans eux, rien n'est en vente.
- Paiement reçu à la main (Mobile Money, espèces) : page vendeur de QualiCode, ou `/api/code` avec `"app": "qualicode"` et
  `"appareil"`.
