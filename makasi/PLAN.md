# Makasi : plan et état (30/12/2026)

## Ce que nous avons repris de FitAI (fonctions, pas la marque)
Plan personnalisé selon objectif/niveau/matériel ; journal séries/reps/kg en un geste ; bibliothèque d'exercices animés ; progrès et records ; carte de récupération ; mensurations ; maison et salle ; coach.
## Ce que nous améliorons (d'après les avis)
- Pas de prélèvement surprise : 14 jours sans carte, puis 1er mois gratuit en enregistrant le moyen de paiement, rappel 3 jours avant le premier prélèvement, résiliation en 2 clics.
- Nutrition simple gratuite, avec des plats courants d'Afrique centrale.
- Remplacement d'exercice en un geste (apprécié dans les avis).
- Plus simple : 5 onglets, bouton « Commencer ici », FR/EN, fonctionne hors ligne une fois installée.
## Prix (voulu par Jacques le 30/12)
Lancement : 4,99 €/mois, 29,99 €/an, soit 50 % sous les prix habituels de ce type d'appli (59,99 €/an, 9,99 €/mois). Le prix exact de FitAI n'est pas affiché sur sa fiche : à vérifier dans l'appli (écran d'abonnement) et ajuster `PRIX` dans app/config.js.
Après 6 mois : +25 % pour les nouveaux abonnés (6,24 € / 37,49 €), les premiers gardent leur prix. Mettre la date de lancement dans `LANCEMENT` (config.js).
## Revenus : ordre de grandeur honnête
Après les frais des boutiques (15 %), un abonné annuel rapporte environ 25 €. 10 000 € en un an = environ 400 abonnés annuels, soit 10 000 à 20 000 installations si 2 à 4 % s'abonnent. C'est possible, pas garanti : il faut de la publicité (TikTok, YouTube, salles de sport de Goma, Bukavu, Kinshasa) et de bonnes notes.
## Fait dans cette version 0.1 (aperçu)
app/ (PWA installable) ; data/exercices.js (223 exercices, free-exercise-db, domaine public) ; figures animées dessinées pour nous (les images de free-exercise-db ne sont pas reprises : leurs droits ne sont pas confirmés) ; guide PDF protégé ; worker/coach.js (coach IA, pas déployé) ; stores/fiches-boutiques.md.
## Reste à faire
1. Brancher le paiement : Paddle sur apsasante.com (international) et Google Play Billing dans l'appli Play (comme Kibo/QualiCode).
2. Vérifier l'abonnement côté serveur pour le coach IA et limiter les questions par jour ; déployer worker/coach.js (clé API payante).
3. Traduire en français les noms restants et les explications détaillées des exercices (en anglais pour l'instant).
4. Montre connectée (Wear OS) : plus tard.
