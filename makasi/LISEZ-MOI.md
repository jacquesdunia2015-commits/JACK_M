# Makasi, coach sportif (APSA)

Appli installée depuis https://apsasante.com/makasi/app/ (pas encore liée depuis le menu du site).
Paiement : Paddle seulement, en euros, par le programme de paiement du site (paiement/worker.js, APPS.makasi), code d'activation MK1.
Source et outils : dossier makasi/ de la branche claude/makasi-appli-sport (PR 110).

## À régler dans Paddle et Cloudflare (par Jacques)
1. Paddle > Catalogue > Produits : créer le produit « Makasi, coach sportif » (catégorie « Standard digital goods », logiciel). Pas besoin de créer de prix : le site envoie le prix.
2. Copier son identifiant (pro_…) et l'ajouter dans Cloudflare > Workers > apsasante > Paramètres > Variables : PADDLE_PRODUIT_MAKASI = pro_…
3. Le jour où les 6 mois de lancement se terminent, ajouter la variable HAUSSE_MAKASI = AAAA-MM-JJ (date de fin) : les nouveaux clients paient alors +25 % (37,49 € / 6,24 €), les anciens gardent leur prix.
4. Mettre la même date de lancement dans makasi/app/config.js (LANCEMENT) pour que l'appli affiche la bonne offre.

## Coach IA par Google Gemini (clé gratuite pour commencer)

1. Ouvrez https://aistudio.google.com avec votre compte Google, puis « Get API key » (Obtenir une clé API) et « Create API key ». Copiez la clé.
2. Cloudflare > Workers et Pages > apsasante > Paramètres > Variables et secrets > Ajouter : type **Secret**, nom `GEMINI_API_KEY`, valeur = la clé. Enregistrez et déployez.
3. C'est tout : le coach de Makasi répond alors avec Gemini, dans la langue de l'utilisateur. Sans clé, l'application garde ses réponses intégrées.

Réglages facultatifs (variables texte) : `GEMINI_MODELE` (par défaut `gemini-flash-latest`), `COACH_ABONNE` (30 questions par jour et par abonné), `COACH_ESSAI` (5 par jour pendant l'essai), `COACH_MAX_JOUR` (200 par jour pour toute l'application, pour rester dans le quota gratuit de Google).
La clé n'est jamais dans le code public : elle reste un secret de Cloudflare. Avec l'offre gratuite, Google peut utiliser les questions pour améliorer ses services (c'est écrit dans la page Confidentialité de l'application). Quand les abonnements rapportent, activez la facturation sur Google AI Studio pour une clé payante.
