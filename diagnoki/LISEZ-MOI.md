# Diagnoki (version d'essai, non annoncée)

Application APSA d'aide au diagnostic pour les soignants : consultation, signes de danger, maladies possibles et examens proposés.

- Adresse : https://www.apsasante.com/diagnoki/app/ (installable en deux gestes : bouton « Installer » en haut de l'écran).
- Pas de lien depuis le menu ni la page d'accueil du site ; exclue des moteurs de recherche (robots.txt, _headers, balise noindex).
- Fonctionne sans internet après la première ouverture (sw.js, qui ne touche qu'aux copies « diagnoki-… »).
- Les consultations restent sur l'appareil (localStorage) ; aucune donnée n'est envoyée au serveur.
- Données : app/data/ (signes, examens, 184 maladies). Contenu médical à valider par le comité médical APSA avant tout usage réel.
- Source de travail : dossier appli-medicale/diagnoki du projet.
