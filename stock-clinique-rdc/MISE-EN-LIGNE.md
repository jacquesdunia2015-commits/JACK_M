# Mettre Stock Clinique RDC en ligne (version installable)

Une fois en ligne, l'application s'ouvre sur n'importe quel téléphone ou ordinateur, s'installe avec
une icône comme une vraie application, et marche ensuite sans internet.

## Ce qu'il faut

1. Un site avec une adresse en **https** (par exemple apsasante.com). Sans https, l'installation
   et le fonctionnement sans internet ne marchent pas.
2. Le contenu du dossier `StockClinique-RDC-version-web` (dans le fichier zip).

## Les étapes

1. Ouvrez le zip et gardez le dossier tel quel, avec le sous-dossier `guide`.
2. Envoyez tout le dossier chez votre hébergeur, par exemple dans `apsasante.com/stockclinique/`.
3. Ouvrez cette adresse sur un téléphone : l'application s'affiche.
4. Pour l'installer :
   - **Android (Chrome)** : menu ⋮ puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».
   - **iPhone (Safari)** : bouton Partager puis « Sur l'écran d'accueil ».
   - **Ordinateur (Chrome ou Edge)** : l'icône d'installation à droite de la barre d'adresse.
5. Après la première ouverture avec internet, l'application marche sans connexion.

## Après la mise en ligne

L'application montre déjà l'adresse `https://apsasante.jacquesdunia2015.workers.dev/app/` et son code QR (écran Réglages
et bouton Installer). Si vous mettez l'application à une autre adresse, changez `ADRESSE_INSTALL`
et `QR_INSTALL` dans `app.js`. Claude peut le faire pour vous.

Chaque fois que vous changez un fichier, changez aussi le numéro dans `sw.js`
(`stock-clinique-rdc-v10` devient `v11`), pour que les téléphones prennent la nouvelle version.
