# Prières de la Foi : versions Google Play et App Store

Projet Capacitor qui emballe l'application web `priere/app` (branche `site-apsasante`) avec :
- l'**achat intégré** de la boutique (`cordova-plugin-purchase`) : Google Play Billing sur Android, StoreKit sur iPhone ;
- les **notifications locales** (`@capacitor/local-notifications`) : rappel de prière quotidien et avis 2 jours avant la fin de l'essai.

Le pont est dans `boutique/natif.js` (objet `window.PF_NATIF`, lu par `app.js`). Dans les boutiques, le paiement web APSA est caché ; seul un code PF1 déjà acheté peut être saisi.
Aucun compte RevenueCat ni serveur n'est nécessaire : la boutique garde l'abonnement.

## Fabriquer les fichiers
GitHub > Actions > « Prières de la Foi – boutiques » > Run workflow (ou un envoi sur cette branche). Résultats :
- `Prieres-play-aab` : fichier pour Google Play Console (signé si les secrets existent) ;
- `Prieres-test-apk` : à installer sur un téléphone pour essayer ;
- `Prieres-captures` : captures d'écran des fiches ;
- iOS : vérification de la compilation. L'envoi à Apple se fait depuis un Mac avec Xcode (`npm run ios`), ou un service comme Codemagic ou Xcode Cloud, avec le compte Apple Developer.

## Clé de signature Android (une fois)
1. Sur un ordinateur avec Java : `keytool -genkeypair -v -keystore priere-envoi.jks -alias priere -keyalg RSA -keysize 2048 -validity 10000`
2. GitHub > Settings > Secrets and variables > Actions : `PRIERE_KEYSTORE_BASE64` (contenu du fichier en base64), `PRIERE_KEYSTORE_PASSWORD`, `PRIERE_KEY_ALIAS` (`priere`), `PRIERE_KEY_PASSWORD`.
3. Garder le fichier `.jks` et les mots de passe en lieu sûr, hors du dépôt. Google Play garde la vraie clé de l'application (« signature d'application par Google Play »).

## Fiches boutiques
Tout est dans `fiches/` : textes français et anglais, identifiants et prix des 3 abonnements, réponses « Sécurité des données », icônes, image de présentation.
