# Monganga

Application d'**aide à la consultation médicale** pour l'Afrique, d'abord la RD Congo, créée par **APSA (Actions pour la Promotion de la Santé en Afrique)**. « Monganga » veut dire « médecin » en lingala.

> **Prototype non autorisé.** Monganga ne remplace pas un médecin ni un infirmier. Le contenu médical (`app/base.js`) est provisoire et doit être relu et validé par le comité scientifique d'APSA avant toute utilisation auprès de malades. Les autorisations (Ministère de la Santé, ACOREP, Ordre des médecins) ne sont pas encore obtenues.

## Deux versions dans la même application

- **Patients** : signes de danger vérifiés en premier, plainte dite à la voix ou choisie avec des images, silhouette du corps à toucher, questions, mesures, niveau d'urgence sur 5, pistes expliquées, examens sobres, lecture des résultats, résumé à montrer au soignant. Jamais d'ordonnance sans médecin.
- **Soignants** : hypothèses à retenir ou écarter, examens, interprétation, traitement et posologie calculés selon le poids et l'âge à accepter ou refuser, filet de sécurité vert / jaune / rouge, ordonnance, lettre de référence, journal horodaté.

## Points techniques

- Application web installable, **hors ligne** (service worker), sans serveur : rien n'est envoyé sur internet.
- Dossiers **chiffrés sur le téléphone** (AES-GCM 256, clé tirée du code secret par PBKDF2, 150 000 itérations), verrouillage après 10 minutes, mode anonyme.
- Moteur : constats (réponses, zones de douleur, mesures, résultats) → points par maladie, règles « requis », urgence sur 5 niveaux, examens classés par apport ÷ coût.
- **Langues** : un fichier par langue dans `app/langues/` (français, anglais, kiswahili, lingala en partie ; tshiluba et kikongo à traduire). Pour en ajouter une : copier `en.js`, traduire, ajouter une ligne dans `index.html` et dans `sw.js`.
- **Voix** : reconnaissance du navigateur (Web Speech API) quand la langue est prise en charge, compréhension par lexique, relecture à voix haute, pictogrammes en secours.

## Mise en ligne de test (Cloudflare Workers)

Cloudflare > Workers > Créer > Importer un dépôt GitHub > `JACK_M`, branche `claude/monganga`, dossier racine `monganga`. Aucun secret n'est nécessaire.

## Outils

- `outils/guide.py` : régénère le guide d'utilisation Word (puis PDF avec LibreOffice).

## Ordonnance (19 décembre 2026)
- Version soignants : ordonnance pré-remplie avec les traitements acceptés, modifiable (posologie, voie, durée, quantité, non substituable), contrôles (allergies, grossesse, créatinine, interactions, doublons, poids de l'enfant, stupéfiants refusés), signature, numéro unique, code QR, impression ou PDF.
- Version patients : « Demander une ordonnance à un médecin » prépare un code `MGD1:` (JSON compressé deflate-raw, base64url). Le médecin l'ouvre dans « Téléconsultations », valide ou corrige, et renvoie un code `MGR1:` signé (ECDSA P-256, clé gardée dans le coffre chiffré). Le patient voit l'ordonnance seulement si la signature est valide.
- Mentions de l'ordonnance : en-tête de la structure, numéro, date et heure, prescripteur (qualité, n° d'Ordre), patient (âge, sexe, poids, grossesse, allergies), DCI, forme, posologie, voie, durée, quantité, fin d'ordonnance barrée, cadre signature et cachet, code QR. Aucun modèle officiel RDC trouvé : à confirmer avec le CNOM et l'ACOREP.
- Code QR : bibliothèque `vendor/qrcode.js` (qrcode-generator de Kazuhiko Arase, licence MIT).
- Les doses viennent de `base.js` (table provisoire), jamais générées par l'IA.
