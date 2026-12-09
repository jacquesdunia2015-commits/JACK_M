# Stock Clinique — CLINIQUE LA MEDICALE / NGOMA BRANCH

Application web installable (PWA) : fonctionne sur **ordinateur** (Windows, Mac, Linux)
et sur **téléphone** (Android, iPhone), **sans internet** une fois ouverte une première fois.
Aucune installation de logiciel, aucun serveur : les données restent sur l'appareil.

## Fonctions

- **Articles** (médicaments, réactifs, consommables, produits) : quantité en stock, péremption la plus proche, seuil d'alerte de stock bas.
- **Liste du laboratoire** (*Réglages → Liste du laboratoire*) : ajoute en un clic 71 intrants et matériels
  (biochimie, hormonologie, sérologie, microbiologie, phlébotomie, hématologie), avec leur section, leur forme
  et la quantité demandée. Chaque article peut être filtré par **section**.
- **Entrées** : chaque livraison avec **numéro de lot**, **date de fabrication**, **date d'expiration**, quantité, fournisseur.
- **Sorties** : rattachées à un lot précis (le lot le plus proche de la péremption est proposé en premier),
  motif (délivré au patient, usage interne, périmé, perte, retour), service, patient.
- **Péremptions** en couleurs :
  - 🟢 **vert** : expiration à plus de 3 mois (90 jours) ;
  - 🟠 **orange** : il reste 3 mois ou moins ;
  - 🔴 **rouge** : il reste 1 mois (30 jours) ou moins ;
  - ⚫ **périmé**. Les seuils sont modifiables dans *Réglages*.
- **Équipements, appareils, instruments** par service (dentisterie, laboratoire, infirmerie,
  cabinet médical, imagerie médicale, réception, pharmacie, maternité, autre) : marque, n° de série,
  état, quantité, prochaine maintenance ; nombre d'actes réalisés avec chaque appareil.
- **Aucun montant d'argent** : l'application ne gère que les quantités, les lots et les dates de péremption.
  Les prix et coûts saisis dans une ancienne version sont effacés automatiquement à l'ouverture.
- **Réquisitions** (onglet *Réquisitions*) : cocher les articles de l'application et écrire la quantité demandée,
  et/ou ajouter des articles qui ne sont pas encore dans l'application. Chaque réquisition reçoit un numéro
  (REQ-2026-001…) et se télécharge en **Word (.docx, modifiable)**, en **PDF**, ou s'imprime directement.
  Le document contient : nom de la clinique, service, demandeur, tableau (stock actuel, quantité demandée,
  quantité accordée à remplir, observation) et cases de signature (demandé par, approuvé par, reçu par).
- **Rapports** (onglet *Rapports*), calculés automatiquement à partir des entrées et des sorties :
  - **Consommation** par semaine, mois, trimestre ou année, pour toute la clinique avec un résumé par service,
    ou pour un seul service (consommation = délivré au patient + usage interne ; périmés, pertes et retours à part) ;
  - **Entrées reçues** des dépôts pharmaceutiques et fournisseurs, par période et par fournisseur ;
  - **Entrées et sorties** : stock au début, entrées, consommé, périmés/pertes, stock à la fin ;
  - **Réquisition mensuelle proposée** : moyenne des 3 derniers mois complets × mois à couvrir
    (moins le stock utilisable quand on commande au dépôt) ; le bouton *Créer la réquisition* ouvre le formulaire déjà rempli ;
  - chaque rapport se télécharge en Excel, Word, PDF, ou s'imprime.
- **Guide d'utilisation** : onglet *Guide* dans l'application (dans la langue choisie, imprimable), et fichiers
  `guide/GUIDE-UTILISATION.docx`, `.pdf` et `.md` en français, kinyarwanda, anglais et kiswahili.
- **Abonnement** : essai gratuit, puis paiement (MTN MoMo, Airtel Money, carte Visa / Mastercard) et
  **code d'activation signé** par le fournisseur, vérifié par l'application même sans internet.
  À la fin de l'abonnement : rappel, quelques jours de grâce, puis lecture seule (aucune donnée effacée).
  Réglages du fournisseur : `abonnement.js` ; outil pour créer les codes : `fournisseur/index.html` ;
  explications : `ABONNEMENT-FOURNISSEUR.md`.
- **Exports Excel (CSV)**, impression, **sauvegarde / restauration** (fichier JSON) — c'est aussi le moyen
  de transférer les données d'un ordinateur vers un téléphone.

## Guide d'utilisation dans l'application

Le bouton **📘 Guide**, en haut de l'écran (visible même avant la connexion), ouvre le guide :
choix de la langue (français, kinyarwanda, anglais, swahili), sommaire cliquable, et boutons pour
**télécharger le guide complet en PDF ou en Word** (les 4 langues). Dans `StockClinique.html`, ces fichiers
sont intégrés : le téléchargement marche aussi sans internet. Le fichier unique se refait avec
`python3 fabriquer-fichier-unique.py`.

## Langues

L'application est disponible en **français, anglais, kinyarwanda et kiswahili** : sélecteur en haut à droite,
ou *Réglages → Langue*. Le choix est mémorisé sur chaque appareil. Les traductions sont dans `langues.js`
(clé = texte français) ; les traductions kinyarwanda et kiswahili gagnent à être relues par un locuteur natif.

## Sans internet

Une fois installée (ou ouverte une première fois depuis son adresse), l'application fonctionne **sans internet** :
tout est enregistré dans l'appareil. Le fichier `StockClinique.html` marche aussi sans internet.
Seule la version ouverte dans Claude a besoin d'internet (elle partage les données entre appareils).

## Installer en 2 clics

Adresse (active une fois la branche fusionnée dans `main`) :
`https://jacquesdunia2015-commits.github.io/JACK_M/stock-clinique/`

- **Ordinateur (Chrome, Edge) et téléphone Android** : ouvrir l'adresse, cliquer sur **📲 Installer** en haut,
  puis confirmer. L'application a ensuite son icône et s'ouvre sans internet.
- **iPhone / iPad (Safari)** : Apple impose *Partager → Sur l'écran d'accueil* (le bouton 📲 Installer l'explique).
- **Mac (Safari)** : *Fichier → Ajouter au Dock*.
- *Réglages → Installer l'application* affiche aussi un **QR code** à scanner avec le téléphone.

En local : `python3 -m http.server 8080` dans ce dossier, puis `http://localhost:8080`.
On peut aussi ouvrir `index.html` ou `StockClinique.html` par double-clic : tout fonctionne, sauf l'installation en icône.

⚠ Sur la version installée, les données sont enregistrées sur chaque appareil : faites des sauvegardes régulières
(*Réglages → Télécharger une sauvegarde*) ; elles servent aussi à passer les données d'un appareil à l'autre.

## Nom d'utilisateur et mot de passe

À la première ouverture, l'application demande de **créer un compte** (nom d'utilisateur d'au moins 3 caractères,
mot de passe d'au moins 6). Ensuite, ils sont demandés **à chaque ouverture** et après **30 minutes sans activité** ;
le bouton 🔒 en haut verrouille tout de suite. *Réglages → Compte* permet de changer le nom ou le mot de passe.

- Le mot de passe n'est jamais enregistré en clair (empreinte PBKDF2-SHA-256, 150 000 itérations, sel aléatoire).
- C'est une protection d'accès sur l'appareil, pas un chiffrement des données : une personne experte ayant
  l'appareil en main pourrait lire les données du navigateur.
- **Mot de passe oublié** : la seule solution est d'effacer le compte et les données de l'appareil, puis de
  restaurer une sauvegarde. Dans la version en ligne (Claude), seules les informations du compte de l'appareil
  sont effacées, les données partagées sont conservées.
- Chaque appareil a son propre compte.

## Fichier unique

`StockClinique.html` contient toute l'application (avec le guide) dans un seul fichier : il suffit de l'ouvrir par
double-clic, sur n'importe quel ordinateur, sans internet. Il est régénéré à partir de `index.html` et `app.js`.

Ouvert dans Claude (page publiée), il enregistre les données **en ligne** : le même lien donne les mêmes
données sur l'ordinateur et sur le téléphone.
