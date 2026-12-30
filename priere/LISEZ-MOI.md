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

## Langues (9) et voix
- Langue de l'appli : choix dans « Commencer ici » (étape 1) et dans Plus > Langue. Par défaut, la langue du téléphone.
- `app/i18n.js` : textes de l'interface (fr, en, es, pt, de, sw, ln, rw, lua). Une clé absente garde le texte français.
- `app/contenu-xx.js` : prières, méditations, titres et mots-clés des thèmes, défi de 21 jours, mots d'alerte. Traduits par IA depuis le texte APSA : **kiswahili, lingala, kinyarwanda et tshiluba à faire relire** par des locuteurs (l'appli l'indique) ; les autres sont aussi à relire.
- Bibles libres de droits, `app/bible/xx/` (corpus BibleNLP/ebible) :
  - en : World English Bible (domaine public) ; es : Reina-Valera 1909 (domaine public) ; pt : Bíblia Portuguesa Mundial (domaine public) ; de : Lutherbibel 1912 (domaine public)
  - sw : Biblica Toleo Wazi Neno, CC BY-SA 4.0 ; ln : Biblica Mokanda na Bomoi, CC BY-SA 4.0 (attribution affichée en bas de chaque écran)
  - Kinyarwanda et tshiluba : aucune Bible libre trouvée ; l'appli montre la Bible swahili (rw) ou française (lua), et l'utilisateur peut choisir une autre Bible dans Plus.
  - Les références de l'appli suivent la Louis Segond : pour les Psaumes, l'appli décale d'un ou deux versets quand la Bible choisie numérote autrement.
- Voix : l'utilisateur choisit **Femme** ou **Homme** (étape 2 de « Commencer ici » et Plus > Lecture). L'appli prend une voix du téléphone de ce genre dans la langue choisie ; pour lingala, kinyarwanda et tshiluba, souvent absentes des téléphones, elle prend une voix swahili ou française.
- Voix enregistrées (plus naturelles) : déposer `app/audio/<langue>/<femme|homme>/<thème>.mp3` (un fichier par thème de `contenu.js`, ex. `audio/fr/femme/peur.mp3`), puis déclarer dans `app/config.js` : `audio: { fr: ['femme', 'homme'] }`. La prière du jour est alors lue avec l'enregistrement ; sinon, voix du téléphone.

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
