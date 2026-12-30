# LaboPrép : préparation aux examens de biologie médicale (version internationale)

- Application : `/laboprep/app/` (installable, hors ligne, français et anglais). Aucun numéro de téléphone : seulement contact@apsasante.com et www.apsasante.com.
- Programme du serveur : `laboprep/serveur.js`, appelé par `paiement/worker.js` pour `/laboprep/api/essai` et `/laboprep/api/questions`.

## Les questions ne sont pas dans ce dépôt
Le dépôt est public : les questions restent dans Cloudflare.
1. Ouvrir `/apsa/gestion.html`, se connecter avec le mot de passe administrateur.
2. Rubrique **Documents confidentiels** : déposer le fichier `laboprep-questions.txt` (fourni à part par Claude, à ne jamais mettre sur GitHub).
3. Pour une nouvelle version des questions : déposer un fichier du même nom, il remplace l'ancien.

Le serveur envoie les questions seulement à un code LP1 valable (essai de 14 jours ou abonnement), signé avec le secret `CLE_PRIVEE_JWK` (le même que pour APSA Clinique et Kibo). Une même connexion peut ouvrir au plus 3 essais par heure.
Quand toutes les questions sont relues, mettre `QUESTIONS_VALIDEES = true` dans `laboprep/serveur.js` : le bandeau « en cours de validation » disparaît.

## Pas encore branché
- Paiement (Paddle) : `app/config.js > paiementUrl` vide, l'appli propose « Demander un code par e-mail ».
- Tuteur IA : `app/config.js > tuteurApi` vide.
- Achats intégrés Google Play et App Store : `app/store-achats.js`, actif seulement dans l'appli emballée.
