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
| `JETON_ADMIN` | Un mot de passe long (24 caractères ou plus) pour ouvrir la page de gestion `/gestion.html` (ancienne adresse `/apsa/gestion.html`) : demandes d'adhésion, demandes de documents et ventes |

### Réglages Paddle qui ne sont pas secrets (type « Text »)

| Nom | Contenu |
|---|---|
| `PADDLE_CLIENT_TOKEN` | Jeton côté client (Developer tools > Authentication, « Client-side tokens »), commence par `live_` ou `test_` |
| `PADDLE_PRODUIT_STOCK` | Identifiant du produit « APSA Clinique » créé dans Paddle (Catalog > Products), commence par `pro_`. Le prix de chaque formule vient de `worker.js`, pas de Paddle |
| `PADDLE_SANDBOX` | `1` pour essayer avec le bac à sable Paddle (sandbox), à retirer pour les vrais paiements |

Dans Paddle, déclarez aussi le **lien de paiement par défaut** (Checkout > Checkout settings > Default payment link) : `https://apsasante.com/payer/`, et faites approuver le domaine du site. Tant que `PADDLE_API_KEY`, `PADDLE_CLIENT_TOKEN` et `PADDLE_PRODUIT_STOCK` ne sont pas enregistrés, l'édition internationale affiche « Le paiement en ligne n'est pas encore ouvert » et le reste du site ne change pas.

Avant l'ouverture au public : faire un vrai paiement avec la plus petite formule, pour chaque moyen.

Les prix sont dans `worker.js` (liste `APPS`). Ils doivent rester identiques à ceux du site.
