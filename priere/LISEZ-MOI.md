# Prières de la Foi (APSA) : prière et Bible audio

| Page | Adresse (après fusion dans `site-apsasante`) |
|---|---|
| Présentation | https://apsasante.com/priere/ |
| Application | https://apsasante.com/priere/app/ |
| Confidentialité | https://apsasante.com/priere/confidentialite.html |

## Contenu
- `app/bible/` : Bible Louis Segond 1910, **domaine public** (texte FRA-B-LSG1910-PD-UBS de l'Alliance biblique, marqué « Public Domain »). Versets et titres de sections seulement ; introductions modernes et renvois retirés. Un fichier JSON par livre : `[[numéro, texte, titre?], …]` par chapitre.
- `app/contenu.js` : prières, méditations, thèmes, défis (21 jours, 40 jours, Avent). Textes écrits pour l'application : **à relire par Jacques ou un pasteur**. Les versets n'y sont jamais écrits, seulement leurs références.
- `app/config.js` : prix, essai (21 jours), clé publique APSA, lien YouTube (à remplir).

## Abonnement
- Essai de 21 jours sur l'appareil, puis la Bible reste gratuite et le reste demande un code **PF1** signé par APSA.
- Prix (font foi) : `paiement/worker.js`, liste `APPS.priere` : 1 an 39,99 $, 1 mois 6,99 $, Famille 1 an 59,99 $. Même ordre dans `app/config.js`.
- Paiement en ligne : le programme APSA existant (`/priere/api/…`). Pour Paddle, créer le produit « Prières de la Foi » et la variable `PADDLE_PRODUIT_PRIERE` (type Text) dans Cloudflare.
- Code envoyé à la main : `/gestion.html` > Créer un code d'activation, application « priere ».
- Pas de renouvellement automatique sur le web. Dans Google Play et l'App Store : achat intégré de la boutique (projet `priere-store`, autre branche).

## Compagnon de prière (IA, facultatif)
- Adresse `/priere/api/compagnon`. Sans le secret `ANTHROPIC_API_KEY` dans Cloudflare, l'application cherche seule dans ses 40 thèmes (aucun frais).
- Avec la clé : modèle `PRIERE_MODELE` (variable Text) ou, par défaut, `claude-opus-5-6`. L'IA ne renvoie que des références ; l'application affiche le texte exact de sa Bible.
- Le texte de l'utilisateur n'est ni gardé ni journalisé.

## Mise à jour
Changer `VERSION` dans `app/sw.js` à chaque modification, pour que les téléphones reçoivent la nouvelle version.
