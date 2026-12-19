# Boyekoli

Application de cours, d'exercices et de préparation à l'ENAFEP et à l'Examen d'État pour la RDC, créée par **APSA (Actions pour la Promotion de la Santé en Afrique)**.

## Étape 1 (cette version)

- Comptes élève, parent (inscrit ses enfants, paie, suit les progrès), enseignant (profil, cours PDF/Word/audio/vidéo, exercices, cours en direct) et administrateur APSA.
- 12 leçons provisoires APSA (4 ENAFEP, 8 Examen d'État), marquées « en attente de validation par des enseignants ».
- Exercices corrigés, examens blancs chronométrés, fiches de résultats imprimables (date, heure, code de vérification).
- Abonnements en francs congolais (réglables dans `app/config.js`), paiement Mobile Money manuel : preuve envoyée par WhatsApp, puis code d'activation signé par APSA (ECDSA P-256).
- Hors ligne (service worker), installable sur téléphone, guide d'utilisation PDF et Word.
- Données enregistrées sur le téléphone (localStorage, IndexedDB). Le partage entre téléphones arrive à l'étape 2.

## Codes d'activation

APSA crée sa clé dans Administration > Codes d'activation > « Créer une nouvelle clé APSA ». La **clé privée reste sur le téléphone de l'administrateur** (avec une copie de secours à télécharger) et n'est jamais dans ce dépôt. La clé publique affichée s'ajoute dans `clesPubliques` de `app/config.js` pour que les codes marchent sur tous les téléphones.

## Mise en ligne (Cloudflare Workers)

Importer ce dépôt dans Cloudflare Workers, branche `claude/boyekoli`, dossier racine `boyekoli` (voir `wrangler.jsonc`).

## Outils

- `outils/export_lecons.py` : régénère `app/lecons.js` à partir des leçons.
- `outils/guide.py` : régénère le guide d'utilisation Word (puis PDF avec LibreOffice).
