# Boyekoli

Application de cours, d'exercices et de préparation à l'ENAFEP et à l'Examen d'État pour la RDC, créée par **APSA (Actions pour la Promotion de la Santé en Afrique)**.

## Ce que fait Boyekoli

- Comptes élève, parent (inscrit ses enfants, paie, suit les progrès), enseignant et administrateur APSA.
- 12 leçons provisoires APSA (4 ENAFEP, 8 Examen d'État), marquées « en attente de validation par des enseignants ».
- Exercices corrigés, examens blancs chronométrés, fiches de résultats imprimables (date, heure, code de vérification).
- Abonnements en francs congolais (réglables dans `app/config.js` ou dans Administration > Tarifs), paiement Mobile Money manuel : preuve envoyée depuis l'application, puis activation par APSA (bouton « Paiement vérifié : activer » ou code signé ECDSA P-256).
- **Étape 2 : serveur partagé** (`src/worker.js`, Cloudflare Worker + base D1) : comptes, cours, résultats, paiements et directs visibles sur tous les téléphones.
- **Cours des enseignants** en PDF, Word, PowerPoint, audio et vidéo : envoi par parties de 6 Mo avec reprise, lecture en continu (vidéo et audio par plages), accès réservé aux abonnés, validation par APSA.
- **Cours en direct** dans l'application (Cloudflare Realtime) : vidéo et son de l'enseignant, mode « son seulement » pour les petites connexions, questions écrites, main levée et parole donnée par l'enseignant, enregistrement pour les absents. Accès réservé aux élèves de la classe abonnés à une formule `direct: true` (formule Plus, et l'essai gratuit). L'enseignant peut aussi donner un lien de salle externe.
- Hors ligne (service worker, sans jamais mettre en cache `/api/`), installable sur téléphone, guide d'utilisation PDF et Word.
- Sans serveur (page d'essai), l'application garde le mode de l'étape 1 : tout reste sur le téléphone.

## Mise en ligne (Cloudflare Workers)

1. Cloudflare > Workers > Créer > Importer un dépôt GitHub > `JACK_M`, branche `claude/boyekoli`, dossier racine `boyekoli`. La base D1 `boyekoli` est créée au premier déploiement.
2. Dans le Worker > Paramètres > Variables et secrets, ajouter en **secret** :
   - `CODE_INSTALLATION` : un code choisi par APSA, demandé une seule fois pour créer le premier administrateur.
   - `SFU_APP_ID` et `SFU_APP_SECRET` : Realtime > Serverless SFU > créer une application (pour la salle vidéo intégrée).
   - Facultatif : `TURN_KEY_ID` et `TURN_KEY_TOKEN` (Realtime > TURN) pour les réseaux très fermés.
3. Grosses vidéos (plus de 80 Mo) : activer R2 dans Cloudflare, puis décommenter `r2_buckets` dans `wrangler.jsonc`. Sans R2, les fichiers sont rangés dans D1 (80 Mo au plus par fichier).

Aucun mot de passe, aucune clé privée et aucun secret ne sont dans ce dépôt.

## Codes d'activation

APSA crée sa clé dans Administration > Codes d'activation > « Créer une nouvelle clé APSA ». La **clé privée reste sur le téléphone de l'administrateur** (avec une copie de secours à télécharger). En ligne, la clé publique est envoyée au serveur automatiquement.

## Outils

- `outils/export_lecons.py` : régénère `app/lecons.js` à partir des leçons.
- `outils/guide.py` : régénère le guide d'utilisation Word (puis PDF avec LibreOffice).
