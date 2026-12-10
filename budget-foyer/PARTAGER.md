# Partager Kibo avec des testeurs

## L'adresse à envoyer

Une fois la demande de fusion acceptée dans `main`, Kibo est en ligne ici :

**https://jacquesdunia2015-commits.github.io/JACK_M/budget-foyer/app/**

La mise en ligne se fait toute seule, environ 2 minutes après la fusion (action « Déploiement GitHub Pages »).

## Message prêt à envoyer (WhatsApp, SMS, e-mail)

> Bonjour ! Je teste **Kibo**, une application pour gérer le budget de la maison, l'épargne et les tontines. Elle marche sans internet et dans 20 langues.
> Ouvre ce lien : https://jacquesdunia2015-commits.github.io/JACK_M/budget-foyer/app/
> Puis installe-la :
> • **Android** (Chrome) : menu ⋮ → « Installer l'application » (ou « Ajouter à l'écran d'accueil »).
> • **iPhone / iPad** (Safari) : bouton Partager (carré avec une flèche) → « Sur l'écran d'accueil » → « Ajouter ».
> • **Ordinateur** (Chrome ou Edge) : icône d'installation à droite de la barre d'adresse.
> Dis-moi ce qui te plaît et ce qui ne marche pas. Merci !

## Version Android à installer (APK)

Pour les testeurs Android qui préfèrent un fichier :

1. Sur GitHub, onglet **Actions** → « Kibo – APK Android de test » → dernière exécution réussie.
2. En bas, rubrique **Artifacts** : télécharger **Kibo-android-test** (un fichier .zip qui contient `Kibo-test.apk`).
3. Envoyer `Kibo-test.apk` au testeur. Sur son téléphone, il ouvre le fichier et accepte « installer des applications de sources inconnues ».

C'est une version de test : elle n'est pas signée pour le Play Store. L'iPhone n'accepte pas ce type de fichier. Les testeurs iPhone utilisent le lien ci-dessus (ou TestFlight plus tard, voir `PUBLICATION.md`).

## Ce que les testeurs doivent savoir

- Les données restent **sur leur appareil**. Rien n'est envoyé à un serveur.
- S'ils créent un compte (onglet Abonnement → Mon compte), ils doivent **noter le code de secours**. Sans mot de passe ni code, les données chiffrées ne peuvent pas être récupérées.
- L'essai gratuit dure 14 semaines. Le paiement n'est actif que dans les versions des stores.
