# Diagnoki (version d'essai, non annoncée)

Application APSA d'aide au diagnostic pour les soignants : consultation, signes de danger, maladies possibles et examens proposés.

- Adresse : https://www.apsasante.com/diagnoki/app/ (installable en deux gestes : bouton « Installer » en haut de l'écran).
- Pas de lien depuis le menu ni la page d'accueil du site ; exclue des moteurs de recherche (robots.txt, _headers, balise noindex).
- Fonctionne sans internet après la première ouverture (sw.js, qui ne touche qu'aux copies « diagnoki-… »).
- Les consultations restent sur l'appareil (localStorage) ; aucune donnée n'est envoyée au serveur.
- Données : app/data/ (signes, examens, 184 maladies). Contenu médical à valider par le comité médical APSA avant tout usage réel.
- Source de travail : dossier appli-medicale/diagnoki du projet.

## Outils ajoutés (2 janvier 2027)

- Scores médicaux : Glasgow, Blantyre (enfant de moins de 5 ans), qSOFA, CURB-65, remplis avec les constantes de la consultation.
- Croissance de l'enfant : poids pour l'âge et poids pour la taille selon les normes OMS 2006 (`data/growth.js`, tables OMS simplifiées), courbe avec les visites précédentes du même code, PB.
- Photo d'un résultat : lecture du texte sur l'appareil (Tesseract.js, chargé depuis cdn.jsdelivr.net la première fois), valeurs à vérifier par le soignant.
- Lettre de référence à imprimer ou partager (WhatsApp, e-mail).
- Carte QR du malade (`lib/qrcode.js`, bibliothèque qrcode-generator de Kazuhiko Arase, licence MIT).
- Rendez-vous : liste, rappel à l'ouverture, notification, fichier calendrier (.ics) avec rappel la veille et 1 h avant.
- Alertes d'épidémie par aire de santé, calculées sur les consultations de l'appareil (seuils indicatifs, à vérifier avec le guide SIMR national).

Textes des outils en français et en anglais pour l'instant.

## Étape 2 : résultats et traitement (2 janvier 2027)

- `data/treatments.js` : 44 médicaments (formes, posologie, contre-indications), traitements de 61 maladies fréquentes, interactions, règles d'interprétation des analyses.
- `treat.js` : écran Traitement (depuis les résultats), doses calculées selon le poids, allergies (pénicilline, sulfamides), grossesse, insuffisance rénale, interactions, ordonnance à imprimer ou partager ; calculateur de doses depuis l'accueil ; interprétation des résultats d'analyses sur la page des résultats.
- Contenus à valider par le comité médical : document « Protocoles de traitement Diagnoki à valider » (Word).

## Étape 3 : laboratoire (2 janvier 2027)

- `data/sops.js` : 26 modes opératoires (prélèvements, parasitologie, hématologie, banque de sang, biochimie, sérologie, bactériologie, urines, biosécurité), rédigés par APSA, à valider.
- `lab.js` : module Laboratoire (accueil → Laboratoire) : modes opératoires en 1 clic (lecture à voix haute, impression, partage), contrôle qualité interne (carte de Levey-Jennings, règles de Westgard), relevé des températures, banque de sang (stock par groupe, péremptions, compatibilité, aptitude du donneur, réaction transfusionnelle), réactifs et stocks (méthode min-max avec stock tampon, mouvements, bon de commande, export CSV).
- Document de validation : « Modes opératoires du laboratoire Diagnoki à valider » (Word).
