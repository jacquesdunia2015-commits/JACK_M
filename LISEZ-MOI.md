# Site APSA Santé

Cette branche contient le site en ligne d'APSA et l'application APSA Clinique.

- `index.html` : page d'accueil de APSA Clinique.
- `app/` : l'application, installable sur téléphone et ordinateur.
- `apsa/` : le site de l'association APSA (page de gestion : `apsa/gestion.html`, demandes, ventes et création de codes d'activation).
- `kibo/` : le site et l'application Kibo, budget du foyer (`/kibo/app/`).
- `paiement/` : le programme de paiement des abonnements (voir son LISEZ-MOI).
- `wrangler.jsonc` : réglages du Worker Cloudflare `apsasante`, qui sert ces fichiers et le programme de paiement.

Adresse : https://apsasante.jacquesdunia2015.workers.dev (application : `/app/`).
Chaque envoi sur cette branche remet le site à jour automatiquement.
