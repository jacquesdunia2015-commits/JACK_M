# Site APSA Santé

Cette branche contient le site en ligne d'APSA et l'application APSA Clinique.

- `index.html` : page d'accueil de APSA Clinique.
- `app/` : l'application, installable sur téléphone et ordinateur. Deux éditions, même code :
  - **RDC** à `/app/` : drapeau et couleurs de la RDC, Mobile Money (Airtel Money), rapport mensuel du ministère (SIGL).
  - **Internationale** à `/international/app/` : couleurs APSA (vert et orange), sans drapeau, paiement par Paddle, sans rapport SIGL ni adresse en RDC. Le Worker sert les fichiers de `app/` à cette adresse ; `app/edition.js` choisit l'édition d'après l'adresse.
- `international/` : page d'accueil de l'édition internationale (anglais et français).
- `payer/` : page de paiement Paddle (lien de paiement par défaut à déclarer chez Paddle).
- `apsa/` : le site de l’association APSA (page de gestion : `apsa/gestion.html`, demandes, ventes, codes d’activation et documents confidentiels, avec le mot de passe administrateur). Les statuts, le ROI, le code de conduite et l’organigramme ne sont plus dans ce dépôt : ils sont gardés dans Cloudflare.
- `kibo/` : le site et l'application Kibo, budget du foyer (`/kibo/app/`).
- `paiement/` : le programme de paiement des abonnements (voir son LISEZ-MOI).
- `wrangler.jsonc` : réglages du Worker Cloudflare `apsasante`, qui sert ces fichiers et le programme de paiement.

Adresse : https://apsasante.jacquesdunia2015.workers.dev (application : `/app/`).
Chaque envoi sur cette branche remet le site à jour automatiquement.
