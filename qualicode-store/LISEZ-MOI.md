# QualiCode pour Google Play (et autres boutiques Android)

Application Android de **QualiCode**, publiée par **APSA (Actions pour la Promotion de la Santé en Afrique)**.
Même méthode que Kibo (`kibo-store/`) : Capacitor emballe l'application web dans une application Android.

- Identifiant proposé : `com.apsasante.qualicode` (dans `capacitor.config.json` et `android/app/build.gradle`).
  **Il devient définitif dès le premier envoi sur Google Play** : à confirmer avant.
- Contenu : copié au moment de la fabrication depuis la racine du dépôt (`index.html`, `css/`, `js/`, `assets/`, `docs/`).
  Les autres applications du dépôt, les outils du vendeur et les tests ne partent pas dans le paquet.
- `boutique/` : réglages propres aux boutiques. Mode `"code"` (le seul prévu) : **rien n'est vendu dans l'application** ;
  ni prix, ni lien, ni numéro de paiement (règle Google Play). Le champ « clé de licence » reste, avec un texte neutre,
  pour une licence déjà achetée chez APSA. Les boutons « Installer l'application » sont cachés.
- QualiCode est gratuit jusqu'au 31 décembre 2027. Pour vendre ensuite **dans** l'application Google Play, il faudra
  Google Play Billing (comme Kibo, mode « les deux ») : à décider avant 2028.
- Politique de confidentialité (adresse à donner à Google Play) :
  https://jacquesdunia2015-commits.github.io/JACK_M/confidentialite.html
- Textes de la fiche Google Play : `boutique/fiche-play.md`.
- Icônes et écrans de démarrage : `python3 outils/dessin_qualicode.py` (à partir de `assets/logo/` du dépôt).
- Cible Android : API 37 (Google Play exige au moins API 36 depuis le 31 août 2026).

## Fabriquer

GitHub Actions (`.github/workflows/qualicode-play.yml`) fabrique tout seul, à chaque modification de `qualicode-store/`
ou à la demande (onglet Actions > « QualiCode – Google Play (AAB) » > Run workflow) :

- `QualiCode-play-aab` : le fichier `.aab` pour Google Play Console (signé si les secrets `QC_KEYSTORE_BASE64`,
  `QC_KEYSTORE_PASSWORD`, `QC_KEY_ALIAS`, `QC_KEY_PASSWORD` existent) ;
- `QualiCode-test-apk` : un `.apk` à installer sur un téléphone pour essayer.

Sur un ordinateur (Node 24, Java 21, Android Studio) :

```bash
cd qualicode-store
npm ci
node outils/preparer-web.mjs ..
npx cap sync android
npx cap open android
```
