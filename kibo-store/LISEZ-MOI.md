# Kibo pour Google Play (et autres boutiques Android)

Application Android de **Kibo, budget du foyer**, publiée par **APSA (Actions pour la Promotion de la Santé en Afrique)**.

- Identifiant proposé : `com.apsasante.kibo` (dans `capacitor.config.json` et `android/app/build.gradle`).
  **Il devient définitif dès le premier envoi sur Google Play** : à confirmer avant.
- Contenu : copié au moment de la fabrication depuis la branche `site-apsasante`, dossier `kibo/app`
  (la version en ligne de Kibo). Rien n'est modifié dans `kibo/app`.
- `boutique/` : réglages propres aux boutiques, ajoutés par `outils/preparer-web.mjs` :
  le paiement APSA (mobile money, WhatsApp, lien de paiement) et le bouton « Installer » sont cachés,
  car Google Play interdit dans l'application tout chemin vers un paiement hors Google Play.
- `boutique/boutique.json`, champ `paiement` (réglé sur `"les-deux"`, choix de Jacques le 20 décembre 2026) :
  - `"les-deux"` : abonnement vendu dans l'application par Google Play Billing (produit `budget_foyer_mensuel`), et champ pour coller un code d'activation APSA déjà acheté, avec un texte neutre sans lien ni numéro.
  - `"code"` : la version Play ne vend rien ; après les 30 jours d'essai, le client colle un code d'activation APSA acheté hors de l'application. Aucune commission Google.
  - `"play"` : l'abonnement est vendu dans l'application par Google Play Billing (produit `budget_foyer_mensuel`, déjà prévu dans Kibo). Commission Google sur chaque paiement ; en RDC, Google Play n'accepte que les cartes bancaires.
- Cible Android : API 37 (Google Play exige au moins API 36 depuis le 31 août 2026).

## Fabriquer

GitHub Actions (`.github/workflows/kibo-play.yml`) fabrique tout seul, à chaque modification de `kibo-store/` ou à la demande (onglet Actions > « Kibo – Google Play (AAB) » > Run workflow) :

- `Kibo-play-aab` : le fichier `.aab` pour Google Play Console (signé si les secrets `KIBO_KEYSTORE_BASE64`, `KIBO_KEYSTORE_PASSWORD`, `KIBO_KEY_ALIAS`, `KIBO_KEY_PASSWORD` existent) ;
- `Kibo-test-apk` : un `.apk` à installer sur un téléphone pour essayer.

Sur un ordinateur (Node 24, Java 21, Android Studio) :

```bash
cd kibo-store
npm ci
node outils/preparer-web.mjs CHEMIN/VERS/kibo/app
npx cap sync android
npx cap open android
```

Le guide complet de publication (Word et PDF) est dans le dossier du projet APSA : `kibo/store/`.
