# Publier Kibo (Budget du foyer) sur le web, Google Play et l'App Store

Ce dossier contient tout ce qu'il faut pour diffuser l'application de trois façons :

| Voie | Pour qui | Ce qu'il faut | Délai |
|---|---|---|---|
| **Web installable (PWA)** | Tous : Android, iPhone, iPad, ordinateur | Rien de plus : le site GitHub Pages suffit | Immédiat après fusion dans `main` |
| **Google Play** | Téléphones et tablettes Android | Compte Google Play Console (25 $ une fois), Android Studio | 1 à 7 jours (revue Google) |
| **App Store** | iPhone, iPad, Mac | Compte Apple Developer (99 $ par an), un Mac avec Xcode | 1 à 3 jours (revue Apple) |

## Contenu du dossier

```
budget-foyer/
  app/                     l'application (une seule page, fonctionne hors ligne)
    index.html             l'application
    guide*.html            guides d'utilisation en 20 langues (aussi en PDF)
    manifest.webmanifest   rend l'application installable
    sw.js                  fonctionnement sans internet
    i18n.js                traductions (généré par i18n/build.py)
    fonts/                 police incluse, pour fonctionner sans internet
  i18n/                    textes de chaque langue (20 langues)
  guide/                   textes des guides (20 langues) ; python3 guide/build.py
    icons/                 icônes
  android/                 projet Android Studio (généré par Capacitor)
  ios/                     projet Xcode (généré par Capacitor)
  assets/                  images sources des icônes et écrans de démarrage
  capacitor.config.json    identifiant et nom de l'application
  package.json             dépendances (Capacitor, achats intégrés)
```

## 1. Version web installable

Une fois la branche fusionnée dans `main`, le workflow GitHub Pages publie le dépôt. L'application est alors à l'adresse :

**https://jacquesdunia2015-commits.github.io/JACK_M/budget-foyer/app/**

Partagez ce lien. Sur Android et sur ordinateur, le bouton « Installer en un clic » (onglet Abonnement) installe l'application. Sur iPhone : Safari, Partager, « Sur l'écran d'accueil ».

## 2. Réglages de l'abonnement (à faire une fois)

Ouvrez `app/index.html` et cherchez `const ABO=`. Vous pouvez modifier :

| Réglage | Rôle | Valeur actuelle |
|---|---|---|
| `produit` | identifiant du produit d'abonnement, **identique** dans Google Play Console et App Store Connect | `budget_foyer_mensuel` |
| `prixAffiche` | prix affiché avant que la boutique donne le prix local | `2,99 $ / mois` |
| `essaiJours` | durée de l'essai gratuit, en jours | `98` (14 semaines) |
| `lienWeb` | lien de paiement pour la version navigateur (par exemple un lien de paiement Stripe ou Flutterwave) ; vide = abonnement uniquement via les boutiques | vide |
| `validateur` | adresse de vérification des reçus (RevenueCat, iaptic ou votre serveur) ; fortement conseillé en production | vide |

Fonctionnement :

- **Essai gratuit** : 14 semaines (98 jours), toutes les fonctions ouvertes. L'essai est géré par l'application elle-même ; l'abonnement payant commence quand la personne s'abonne, après les 14 semaines.
- **Après l'essai** : les données restent visibles, mais toute modification ouvre la fenêtre d'abonnement.
- **Dans l'application des boutiques** : le bouton « S'abonner » utilise Google Play Billing ou StoreKit (Apple) via `cordova-plugin-purchase`. « Restaurer mon abonnement » récupère l'achat sur un nouvel appareil.
- **Sur le web** : si `lienWeb` est rempli, le bouton ouvre ce lien de paiement. Sans serveur, l'activation web ne peut pas être vérifiée automatiquement. Pour cela, il faut un petit serveur, par exemple un webhook Stripe qui délivre un code d'activation.

> Règle des boutiques : un abonnement numérique vendu **dans** une application Google Play ou App Store doit obligatoirement passer par leur système de paiement. Commission : Google prend 15 % sur les abonnements. Apple prend 15 % avec le programme petites entreprises (moins de 1 million $ par an, inscription gratuite), sinon 30 % la première année d'un abonné puis 15 %.

## 3. Préparer l'ordinateur de publication

```bash
cd budget-foyer
npm install
npx cap sync
```

`npx cap sync` recopie `app/` dans les projets Android et iOS. **Relancez-le après chaque modification de l'application.**

## 4. Google Play (Android)

1. Créez un compte sur https://play.google.com/console (25 $, une seule fois). Un compte personnel récent doit faire tester l'application par 12 testeurs pendant 14 jours avant la mise en production.
2. Installez Android Studio, puis :
   ```bash
   npm run android
   ```
3. Dans Android Studio : **Build → Generate Signed App Bundle**. Créez une clé de signature (fichier `.jks`) et **gardez-la précieusement, hors du dépôt**. Vous obtenez un fichier `.aab`.
4. Dans Play Console : **Créer une application**, nom « Kibo : budget et tontine », langue français, application gratuite (avec achats intégrés).
5. **Monétiser → Produits → Abonnements** : créez l'abonnement avec l'identifiant `budget_foyer_mensuel`, une offre de base mensuelle à renouvellement automatique, et le prix par pays. Ne créez pas d'offre d'essai dans la boutique : les 14 semaines gratuites sont déjà données par l'application, et le paiement commence dès l'abonnement.
6. Remplissez la fiche : description, captures d'écran (téléphone et tablette), icône 512 px (`app/icons/icon-512.png`), règles de confidentialité, classification du contenu, section « Sécurité des données » (les données restent sur l'appareil, aucune collecte).
7. Envoyez le `.aab` en **test interne**, testez l'achat avec un compte testeur, puis passez en production.

Pour mettre à jour : augmentez `versionCode` et `versionName` dans `android/app/build.gradle`, puis générez un nouveau `.aab`.

## 5. App Store (iPhone, iPad)

1. Inscrivez-vous sur https://developer.apple.com/programs/ (99 $ par an).
2. Sur un **Mac** avec Xcode et CocoaPods (`sudo gem install cocoapods`) :
   ```bash
   npm install
   npm run ios
   ```
3. Dans Xcode : onglet **Signing & Capabilities**, choisissez votre équipe, puis ajoutez la capacité **In-App Purchase**. L'identifiant `com.budgetfoyer.app` peut être changé, à condition de le changer aussi dans `capacitor.config.json`.
4. Sur https://appstoreconnect.apple.com : **Mes apps → +**, puis **Abonnements** : créez un groupe et l'abonnement `budget_foyer_mensuel` (durée 1 mois, prix, sans offre d'essai : les 14 semaines gratuites sont gérées par l'application). Signez l'accord **Paid Apps** et remplissez les informations bancaires et fiscales.
5. Dans Xcode : **Product → Archive → Distribute App → App Store Connect**.
6. Remplissez la fiche : captures iPhone 6,9" et iPad 13", description, mots-clés, URL de politique de confidentialité, et **conditions d'utilisation (EULA)**, obligatoires pour un abonnement. Testez dans TestFlight, puis soumettez à la revue.

## 6. Textes prêts pour les fiches des boutiques

**Nom** : Kibo : budget, épargne, tontine

> Avant de publier, vérifiez que le nom « Kibo » est libre dans les boutiques et comme marque (INPI, OMPI / WIPO Global Brand Database, EUIPO, USPTO) dans vos pays cibles. Si ce n'est pas le cas, autres noms proposés : **Kuza** (« grandir » en kiswahili) ou **Akiba** (« épargne » en kiswahili).

**Description courte (80 caractères)** : Gérez l'argent de la maison, épargnez pour vos projets, conseils inclus.

**Description complète** :

> Kibo est l'application simple pour gérer l'argent de toute la famille.
>
> • Notez vos revenus (salaire, loyers perçus, business) et vos dépenses (nourriture, eau, électricité, communication, loyer, domestiques, frais scolaires, voyages, aide à la famille), par jour, mois, trimestre ou année.
> • L'application calcule automatiquement vos totaux et ce que vous pouvez épargner.
> • Elle vous dit quel pourcentage épargner et sur quelles dépenses économiser.
> • Elle répartit votre épargne entre vos projets : business, études, véhicule, maison, fonds d'urgence. Elle vous dit quand chacun sera atteint.
> • Elle projette votre épargne sur 1, 3 et 5 ans.
> • Score de santé financière sur 100.
> • Budget à deux : partage équitable des dépenses selon les revenus.
> • Suivi des dettes et des prêts en famille, avec rappels d'échéance.
> • Plus de 40 conseils de gestion de l'argent : couple, enfants, famille, business.
> • En français, anglais, kinyarwanda, kiswahili, lingala et kirundi.
> • Fonctionne sans internet. Vos données restent sur votre téléphone.
>
> 14 semaines d'utilisation gratuite, puis abonnement mensuel, résiliable à tout moment.

**Catégorie** : Finance.

## 7. Avant la mise en ligne

- [ ] Choisir le prix définitif et la durée d'essai (`ABO` dans `app/index.html`).
- [ ] Vérifier auprès d'Apple que la période gratuite de 14 semaines gérée par l'application est acceptée à la revue. Si Apple demande d'utiliser sa propre « offre d'introduction », choisir l'essai de 3 mois (Apple propose 3 jours, 1 ou 2 semaines, 1, 2, 3 ou 6 mois, ou 1 an, mais pas 14 semaines).
- [ ] Publier une politique de confidentialité, par exemple une page `confidentialite.html` : aucune donnée collectée, données stockées sur l'appareil, paiements gérés par Google et Apple.
- [ ] Brancher un validateur de reçus (`ABO.validateur`), par exemple RevenueCat (gratuit jusqu'à un certain chiffre d'affaires) ou iaptic.
- [ ] Faire un achat test sur Android (compte testeur) et sur iPhone (Sandbox ou TestFlight).
- [ ] Changer `VERSION` dans `app/sw.js` à chaque mise à jour web.
- [ ] Faire relire les traductions par une personne de langue maternelle, surtout kinyarwanda, kirundi, lingala, kiswahili, hindi, arabe, japonais, coréen et les langues nordiques (fichiers `i18n/*.txt` puis `python3 i18n/build.py` ; guides `guide/*.html` puis `python3 guide/build.py`).
- [ ] Choisir un prix par pays dans Play Console et App Store Connect (voir MARKETING.md, partie 5).
- [ ] Déclarer dans la fiche « Sécurité des données » que l'application contacte open.er-api.com pour les taux de change (aucune donnée personnelle envoyée).
- [ ] Dans Play Console et App Store Connect, ajouter les fiches en anglais et en kiswahili, au minimum.
