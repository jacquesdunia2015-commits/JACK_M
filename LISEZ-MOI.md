# Site APSA Santé

Cette branche contient le site en ligne de l'APSA (https://apsasante.com) et ses applications.

- `index.html` : **page d'accueil du site de l'association APSA** (présentation, programmes, toutes les applications, adhésion, abonnements). Ses images et données sont dans `apps/`, `carte/`, `vendor/` ; page de gestion : `gestion.html` (demandes, ventes, codes d'activation et documents confidentiels, avec le mot de passe administrateur). Les statuts, le ROI, le code de conduite et l'organigramme ne sont pas dans ce dépôt : ils sont gardés dans Cloudflare.
- L'ancienne adresse `/apsa/…` sert toujours les mêmes fichiers (le Worker la relie à la racine), pour les liens déjà envoyés.
- `annuaire/` : **annuaire des spécialistes en promotion de la santé** (une seule entrée dans le menu du site, page chargée seulement quand on l'ouvre). Liste consultable (recherche, pays, diplôme) et inscription en ligne ouverte à tous ; l'annuaire public ne montre que les fiches publiées de personnes qui exercent en Afrique. Il démarre vide : seules les inscriptions volontaires y entrent.
  - Chaque inscription attend la validation dans la page de gestion (rubrique « Annuaire des spécialistes » : publier, modifier, refuser, retirer, supprimer). Les fiches sont gardées dans Cloudflare (même registre que les demandes), jamais dans ce dépôt.
  - Téléphone et e-mail sont obligatoires, mais affichés au public seulement si la personne coche la case qui l'accepte, et seulement au clic (pas dans la liste lue par les robots). Sinon, les visiteurs écrivent par l'APSA : leur message arrive dans les demandes de la page de gestion.
  - Protection contre les robots : champ piège, délai minimal, 5 inscriptions par heure et par connexion. Cloudflare Turnstile en plus si les réglages `TURNSTILE_SITEKEY` (texte) et `TURNSTILE_SECRET` (secret) sont enregistrés (facultatif).
  - Traductions : `annuaire/outils/traductions.json`, puis `node annuaire/outils/textes.js . <chemin de jsdom>` refait `annuaire/langues/*.json` (lus par `i18n/i18n.js` grâce à l'attribut `data-i18n-sup`). Lingala, swahili, kinyarwanda, haoussa, yoruba et créole haïtien sont complets ; tshiluba, kikongo, bambara, wolof, pulaar, twi, créole mauricien et capverdien ont les libellés, le reste s'affiche en français. Traductions faites par IA, à faire relire.
- `clinique/` : page de présentation d'APSA Clinique (édition RDC).
- `app/` : l'application APSA Clinique, installable sur téléphone et ordinateur. Deux éditions, même code :
  - **RDC** à `/app/` : drapeau et couleurs de la RDC, Mobile Money (Airtel Money), rapport mensuel du ministère (SIGL).
  - **Internationale** à `/international/app/` : couleurs APSA (vert et orange), sans drapeau, paiement par Paddle, sans rapport SIGL ni adresse en RDC. Le Worker sert les fichiers de `app/` à cette adresse ; `app/edition.js` choisit l'édition d'après l'adresse.
- `international/` : page d'accueil de l'édition internationale (anglais et français).
- `payer/` : page de paiement Paddle (lien de paiement par défaut à déclarer chez Paddle).
- `kibo/` : le site et l'application Kibo, budget du foyer (`/kibo/app/`).
- `paiement/` : le programme de paiement des abonnements (voir son LISEZ-MOI).
- `i18n/` : **le site en 23 langues**. `i18n.js` ajoute le bouton de langue (globe), propose toutes les langues au premier passage, retient le choix et traduit chaque texte de la page (y compris ceux que la page ajoute ensuite) à partir de `i18n/<langue>.json`. Le français de la page reste la source.
  - Quand vous changez un texte français : `node i18n/outils/catalogue.js . <chemin de jsdom>` refait `i18n/fr.json` ; les textes nouveaux sont à traduire dans chaque `i18n/<langue>.json` (même empreinte). Un texte sans traduction reste en français.
  - Vérifier une langue : `node i18n/outils/verifier.js . <chemin de jsdom> <langue>` liste les textes restés en français.
  - Pages concernées : accueil, `clinique/`, `international/` (anglais = version anglaise d'origine), `payer/`, `kibo/confidentialite.html`. Le site Kibo a son propre système (`kibo/site-i18n*.js`, 34 langues).
- `apsa-installer.js` : **bouton « Installer »** du site et des pages de présentation (accueil, annuaire, APSA Clinique, édition internationale, QualiCode). Android et ordinateurs (Chrome, Edge, Opera, Samsung Internet) : la fenêtre d'installation du navigateur s'ouvre directement. iPhone, iPad, Safari sur Mac, Firefox, liens ouverts dans WhatsApp ou Facebook : de courtes étapes illustrées s'affichent. Textes en 23 langues (traduits par IA, à faire relire). Sur une page de présentation, `data-app` mène à l'application, ouverte avec `?installer=1` pour qu'elle propose aussitôt son installation. Le site s'installe grâce à `manifest.webmanifest`, aux icônes `icone-*.png` et `apple-touch-icon.png`, et au service `sw.js`.
- Téléphones et tablettes : sous 1400 px de large, le menu de l'accueil (et sous 860 px celui d'APSA Clinique) passe derrière un bouton « Menu ». Sous 900 px, le bouton « Partager » devient une petite pastille ronde pour ne plus cacher les titres. Une page sans emplacement pour le bouton de langue le reçoit dans une petite barre en haut, au lieu d'un bouton flottant posé sur le logo.
- `wrangler.jsonc` : réglages du Worker Cloudflare `apsasante`, qui sert ces fichiers et le programme de paiement.

Chaque envoi sur cette branche remet le site à jour automatiquement.
