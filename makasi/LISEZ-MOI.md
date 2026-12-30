# Makasi, coach sportif (APSA)

Appli installée depuis https://apsasante.com/makasi/app/ (pas encore liée depuis le menu du site).
Paiement : Paddle seulement, en euros, par le programme de paiement du site (paiement/worker.js, APPS.makasi), code d'activation MK1.
Source et outils : dossier makasi/ de la branche claude/makasi-appli-sport (PR 110).

## À régler dans Paddle et Cloudflare (par Jacques)
1. Paddle > Catalogue > Produits : créer le produit « Makasi, coach sportif » (catégorie « Standard digital goods », logiciel). Pas besoin de créer de prix : le site envoie le prix.
2. Copier son identifiant (pro_…) et l'ajouter dans Cloudflare > Workers > apsasante > Paramètres > Variables : PADDLE_PRODUIT_MAKASI = pro_…
3. Le jour où les 6 mois de lancement se terminent, ajouter la variable HAUSSE_MAKASI = AAAA-MM-JJ (date de fin) : les nouveaux clients paient alors +25 % (37,49 € / 6,24 €), les anciens gardent leur prix.
4. Mettre la même date de lancement dans makasi/app/config.js (LANCEMENT) pour que l'appli affiche la bonne offre.
