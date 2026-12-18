# Paiement des abonnements de l'APSA

Le site vend les abonnements à l'adresse `/apsa/#abonnement`. Tant qu'aucune clé n'est enregistrée,
seul le paiement manuel par Airtel Money est proposé. Chaque moyen s'ouvre tout seul dès que ses clés sont en place.

## Moyens de paiement

| Prestataire | Ce qu'il ouvre | Ce qu'il faut |
|---|---|---|
| FlexPaie (RDC) | Airtel Money, M-Pesa, Orange Money, Afrimoney, Visa, Mastercard | Un compte marchand au nom de l'association |
| Stripe | Cartes internationales | Un compte Stripe : la RDC n'est pas dans la liste des pays acceptés (décembre 2026) |

## Clés à enregistrer

À saisir par l'administrateur dans Cloudflare : Workers, « apsasante », Settings, Variables and Secrets, type « Secret ».
Ne jamais écrire une clé dans ce dépôt, qui est public.

| Nom du secret | Contenu |
|---|---|
| `CLE_PRIVEE_JWK` | Le contenu du fichier de clé privée fournisseur de Stock Clinique (signe les codes d'activation) |
| `FLEXPAY_MARCHAND`, `FLEXPAY_JETON` | Code marchand et jeton remis par FlexPaie |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Clés Stripe ; adresse des avis : `https://<site>/apsa/api/stripe`, événement `checkout.session.completed` |
| `JETON_ADMIN` | Un mot de passe long (24 caractères ou plus) pour ouvrir la page de gestion `/apsa/gestion.html` : demandes d'adhésion, demandes de documents et ventes |

Avant l'ouverture au public : faire un vrai paiement avec la plus petite formule, pour chaque moyen.

Les prix sont dans `worker.js` (liste `APPS`). Ils doivent rester identiques à ceux du site.
