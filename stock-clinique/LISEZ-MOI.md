# Stock Clinique — gestion des stocks d'une clinique médicale

Application web installable (PWA) : fonctionne sur **ordinateur** (Windows, Mac, Linux)
et sur **téléphone** (Android, iPhone), **sans internet** une fois ouverte une première fois.
Aucune installation de logiciel, aucun serveur : les données restent sur l'appareil.

## Fonctions

- **Articles** (médicaments, réactifs, consommables, produits) : prix d'achat, prix de vente au patient, seuil d'alerte de stock bas.
- **Entrées** : chaque livraison avec **numéro de lot**, **date d'expiration**, quantité, prix d'achat, fournisseur.
- **Sorties** : rattachées à un lot précis (le lot le plus proche de la péremption est proposé en premier),
  motif (vente au patient, usage interne, périmé, perte, retour), service, patient.
- **Péremptions** en couleurs :
  - 🟢 **vert** : expiration à plus de 3 mois (90 jours) ;
  - 🟠 **orange** : il reste 3 mois ou moins ;
  - 🔴 **rouge** : il reste 1 mois (30 jours) ou moins ;
  - ⚫ **périmé**. Les seuils sont modifiables dans *Réglages*.
- **Équipements, appareils, instruments** par service (dentisterie, laboratoire, infirmerie,
  cabinet médical, imagerie médicale, réception, pharmacie, maternité, autre) : marque, n° de série,
  état, coût d'achat, prix facturé par acte ; enregistrement des actes réalisés.
- **Finances** : pour chaque article, coût d'achat, recette encaissée, bénéfice, pertes, valeur du stock
  restant ; pour chaque équipement, recettes générées et part de l'achat déjà rentabilisée.
  Filtre par période (ce mois, cette année, dates libres).
- **Exports Excel (CSV)**, impression, **sauvegarde / restauration** (fichier JSON) — c'est aussi le moyen
  de transférer les données d'un ordinateur vers un téléphone.

## Langues

L'application est disponible en **français, anglais, kinyarwanda et kiswahili** : sélecteur en haut à droite,
ou *Réglages → Langue*. Le choix est mémorisé sur chaque appareil. Les traductions sont dans `langues.js`
(clé = texte français) ; les traductions kinyarwanda et kiswahili gagnent à être relues par un locuteur natif.

## Utilisation

- En ligne : une fois la branche fusionnée dans `main`, l'application est publiée à
  `https://jacquesdunia2015-commits.github.io/JACK_M/stock-clinique/`.
  Ouvrir ce lien, puis « Ajouter à l'écran d'accueil » (téléphone) ou l'icône d'installation (ordinateur).
- En local : `python3 -m http.server 8080` dans ce dossier, puis ouvrir `http://localhost:8080`.
  On peut aussi ouvrir `index.html` directement (double-clic) : tout fonctionne, sauf l'installation en icône.

⚠ Les données sont enregistrées dans le navigateur de chaque appareil : faites des sauvegardes régulières
(*Réglages & sauvegarde → Télécharger une sauvegarde*).

## Fichier unique

`StockClinique.html` contient toute l'application dans un seul fichier : il suffit de l'ouvrir par
double-clic, sur n'importe quel ordinateur, sans internet. Il est régénéré à partir de `index.html` et `app.js`.

Ouvert dans Claude (page publiée), il enregistre les données **en ligne** : le même lien donne les mêmes
données sur l'ordinateur et sur le téléphone.
