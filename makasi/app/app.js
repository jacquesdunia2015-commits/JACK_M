/* Makasi : application d'entraînement sportif. APSA, Actions pour la Promotion de la Santé en Afrique (www.apsasante.com). */
(function () {
  'use strict';
  var C = window.MAKASI || {}, EX = window.EXOS || [], PAR_ID = {};
  EX.forEach(function (e) { PAR_ID[e.id] = e; });
  var CLE = 'makasi.v1', JOUR = 864e5;

  /* ---------- Textes FR / EN ---------- */
  var L = {
    fr: {
      sous: 'Coach sportif', aujourdhui: "Aujourd'hui", exercices: 'Exercices', progres: 'Progrès', nutrition: 'Nutrition', coach: 'Coach',
      commencer: 'Commencer ici', commencerTxt: 'Répondez à 5 questions et Makasi prépare votre programme.', bienvenue: 'Bienvenue sur Makasi',
      intro: 'Votre programme sportif personnalisé, à la maison ou en salle. Journal de séances, progrès, récupération et nutrition simple.',
      q1: 'Quel est votre objectif ?', q2: 'Votre niveau ?', q3: 'Quel matériel avez-vous ?', q4: 'Combien de séances par semaine ?', q5: 'Pour la nutrition (facultatif)', q6: 'Avant de commencer',
      o_muscle: 'Prendre du muscle', o_muscleT: 'Volume et tonicité', o_force: 'Devenir plus fort', o_forceT: 'Charges plus lourdes', o_perte: 'Perdre du poids', o_perteT: 'Brûler et s’affiner', o_forme: 'Être en forme', o_formeT: 'Santé et énergie',
      n1: 'Débutant', n1T: 'Je commence ou reprends', n2: 'Intermédiaire', n2T: 'Je m’entraîne depuis 6 mois+', n3: 'Avancé', n3T: 'Plus de 2 ans',
      m_maison: 'Rien (poids du corps)', m_maisonT: 'À la maison, partout', m_elast: 'Élastiques', m_elastT: 'Bandes de résistance', m_halt: 'Haltères / kettlebell', m_haltT: 'À la maison', m_salle: 'Salle de sport', m_salleT: 'Barres, machines, poulies',
      jours: 'séances / semaine', duree: 'Durée d’une séance', min: 'min', poids: 'Poids (kg)', taille: 'Taille (cm)', age: 'Âge', sexe: 'Sexe', homme: 'Homme', femme: 'Femme', passer: 'Passer',
      avert: 'Makasi donne des conseils généraux de sport. Ce n’est pas un avis médical. Consultez un médecin avant de commencer si vous avez une maladie, une douleur, une grossesse, ou si vous n’avez pas fait de sport depuis longtemps. Arrêtez l’exercice en cas de douleur, de vertige ou d’essoufflement anormal.',
      jaiLu: 'J’ai lu ces conseils', creer: 'Créer mon programme', suivant: 'Suivant', retour: 'Retour', essai: 'Essai gratuit', joursRestants: 'jours d’essai gratuit restants',
      finEssai: 'Votre essai gratuit se termine dans', finEssai2: 'Rien n’est prélevé automatiquement : vous choisissez de continuer ou non.', essaiFini: 'Essai gratuit terminé. Les fonctions de base restent gratuites.', voirOffres: 'Voir les offres',
      seanceJour: 'Séance du jour', demarrer: 'Démarrer la séance', reprendre: 'Reprendre la séance', libre: 'Séance libre', changerPlan: 'Refaire mon programme', semaine: 'cette semaine', seances: 'séances', serie: 'semaines d’affilée', volume: 'kg soulevés (7 j)',
      recup: 'Récupération des muscles', pret: 'Prêt', moyen: 'Presque prêt', fatigue: 'En récupération', face: 'Face', dos: 'Dos',
      series: 'Séries', reps: 'Reps', kg: 'kg', avant: 'Avant', repos: 'Repos', passerRepos: 'Passer', ajSerie: '+ Série', remplacer: 'Remplacer', voir: 'Voir', retirer: 'Retirer', ajExo: '+ Ajouter un exercice', terminer: 'Terminer la séance', annuler: 'Abandonner',
      bravo: 'Bravo, séance terminée !', duree2: 'Durée', records: 'Nouveaux records', fermer: 'Fermer', essayez: 'Conseil : essayez', placeAuto: 'progression automatique',
      chercher: 'Chercher un exercice…', tous: 'Tous', materiel: 'Matériel', consignes: 'Consignes clés', detail: 'Explication détaillée (en anglais pour l’instant)', muscles: 'Muscles', ajouter: 'Ajouter à la séance',
      volSem: 'Volume par semaine (kg)', histo: 'Historique', aucune: 'Aucune séance pour l’instant.', mesures: 'Mensurations', ajMesure: 'Ajouter', tourTaille: 'Tour de taille (cm)', bras: 'Tour de bras (cm)', meilleurs: 'Records personnels',
      objJour: 'Objectif du jour', kcal: 'kcal', prot: 'g de protéines', eau: 'Eau', verres: 'verres', repas: 'Repas du jour', ajRepas: 'Ajouter un aliment', approx: 'Valeurs approximatives, pour se repérer. Pas un régime médical.', autre: 'Autre aliment', nom: 'Nom',
      coachIntro: 'Posez une question sur votre entraînement, la récupération ou l’alimentation.', ecrire: 'Votre question…', envoyer: 'Envoyer', confid: 'Confidentialité et mentions légales', coachIA: 'Coach IA complet bientôt disponible (réponses intégrées pour l’instant).', quotaVous: 'Vous avez posé toutes vos questions au coach IA pour aujourd’hui. Voici une réponse intégrée :', quotaTous: 'Le coach IA est très demandé aujourd’hui. Voici une réponse intégrée :',
      premium: 'Makasi Premium', premiumT: 'Programme qui s’adapte à vos progrès, coach IA, statistiques et records, carte de récupération.', gratuitT: 'Toujours gratuit : journal de séances, 220+ exercices, nutrition simple, mensurations.',
      mensuel: 'Mensuel', annuel: 'Annuel', parMois: '/ mois', parAn: '/ an', soit: 'soit', continuer: 'Continuer', garanties: '1er mois gratuit en enregistrant votre moyen de paiement. Rappel 3 jours avant le premier prélèvement. Résiliation en 2 clics, à tout moment.', moisGratuit: 'Essayer 1 mois gratuit', payerWeb: 'Payer', garantiesWeb: 'Paiement unique, sans renouvellement automatique : rien n’est prélevé après la période payée. Paiement sécurisé par Paddle.', courriel: 'Votre e-mail (pour retrouver votre abonnement et garder votre prix)', ouverture: 'Ouverture du paiement…', pageOuverte: 'La page de paiement s’est ouverte. Une fois le paiement confirmé, Premium s’active ici tout seul.', merci: 'Merci ! Premium est actif jusqu’au', gardeCode: 'Gardez ce code pour vos autres appareils :', echec: 'Le paiement n’a pas abouti.', jaiCode: 'J’ai un code d’activation', activer: 'Activer', codeKo: 'Ce code n’est pas valable.', ecrireCode: 'Vous pouvez écrire à contact@apsasante.com pour recevoir un code d’activation.', courrielKo: 'Indiquez une adresse e-mail valable.',
      bientot: 'Le paiement sera ouvert au lancement (site apsasante.com et Google Play). Merci de votre patience !', debloquer: 'Débloquer avec Premium', reserve: 'Réservé à Premium',
      lancement: 'Prix de lancement : -50 %.', lancementT: 'Abonnez-vous pendant les 6 premiers mois et gardez ce prix tant que vous restez abonné. Ensuite, le prix augmentera de 25 % pour les nouveaux abonnés.', jusqua: 'Offre valable jusqu’au', menu: 'Menu', profil: 'Mon profil', abonnement: 'Abonnement', aide: 'Aide et contact', installer: 'Installer l’appli', guide: 'Guide d’utilisation (PDF)', apercu: 'Outils d’aperçu', simFin: 'Simuler la fin de l’essai', simAbo: 'Simuler un abonnement', raz: 'Tout effacer',
      contactT: 'Une question, une idée ? Écrivez-nous.', message: 'Message', envoyerMail: 'Envoyer par e-mail', mailManuel: 'Si votre messagerie ne s’ouvre pas, écrivez à', site: 'Site', qr: 'Scannez pour ouvrir le site de l’association',
      installT: 'Sur Android : bouton ci-dessous ou menu ⋮ puis « Installer l’application ». Sur iPhone : bouton Partager puis « Sur l’écran d’accueil ».', confirmer: 'Confirmer', oui: 'Oui', non: 'Non', enregistre: 'Enregistré',
      langue: 'Langue', credit: 'Exercices : free-exercise-db (domaine public). Figures : APSA.', echauffe: 'Échauffez-vous 5 minutes avant de commencer.', semaineLettre: 'S'
    },
    en: {
      sous: 'Fitness coach', aujourdhui: 'Today', exercices: 'Exercises', progres: 'Progress', nutrition: 'Nutrition', coach: 'Coach',
      commencer: 'Start here', commencerTxt: 'Answer 5 questions and Makasi builds your plan.', bienvenue: 'Welcome to Makasi',
      intro: 'Your personal workout plan, at home or at the gym. Workout log, progress, recovery and simple nutrition.',
      q1: 'What is your goal?', q2: 'Your level?', q3: 'What equipment do you have?', q4: 'How many workouts per week?', q5: 'For nutrition (optional)', q6: 'Before you start',
      o_muscle: 'Build muscle', o_muscleT: 'Size and tone', o_force: 'Get stronger', o_forceT: 'Lift heavier', o_perte: 'Lose weight', o_perteT: 'Burn and slim down', o_forme: 'Get fit', o_formeT: 'Health and energy',
      n1: 'Beginner', n1T: 'Starting or coming back', n2: 'Intermediate', n2T: 'Training 6+ months', n3: 'Advanced', n3T: '2+ years',
      m_maison: 'Nothing (bodyweight)', m_maisonT: 'At home, anywhere', m_elast: 'Resistance bands', m_elastT: 'Bands', m_halt: 'Dumbbells / kettlebell', m_haltT: 'At home', m_salle: 'Gym', m_salleT: 'Barbells, machines, cables',
      jours: 'workouts / week', duree: 'Workout length', min: 'min', poids: 'Weight (kg)', taille: 'Height (cm)', age: 'Age', sexe: 'Sex', homme: 'Male', femme: 'Female', passer: 'Skip',
      avert: 'Makasi gives general fitness tips. It is not medical advice. See a doctor before starting if you have an illness, pain, are pregnant, or have not exercised for a long time. Stop if you feel pain, dizziness or unusual shortness of breath.',
      jaiLu: 'I have read this advice', creer: 'Create my plan', suivant: 'Next', retour: 'Back', essai: 'Free trial', joursRestants: 'free trial days left',
      finEssai: 'Your free trial ends in', finEssai2: 'Nothing is charged automatically: you decide whether to continue.', essaiFini: 'Free trial over. The basic features stay free.', voirOffres: 'See plans',
      seanceJour: "Today's workout", demarrer: 'Start workout', reprendre: 'Resume workout', libre: 'Free workout', changerPlan: 'Rebuild my plan', semaine: 'this week', seances: 'workouts', serie: 'weeks in a row', volume: 'kg lifted (7 d)',
      recup: 'Muscle recovery', pret: 'Ready', moyen: 'Almost ready', fatigue: 'Recovering', face: 'Front', dos: 'Back',
      series: 'Sets', reps: 'Reps', kg: 'kg', avant: 'Last', repos: 'Rest', passerRepos: 'Skip', ajSerie: '+ Set', remplacer: 'Swap', voir: 'View', retirer: 'Remove', ajExo: '+ Add exercise', terminer: 'Finish workout', annuler: 'Discard',
      bravo: 'Well done, workout finished!', duree2: 'Duration', records: 'New records', fermer: 'Close', essayez: 'Tip: try', placeAuto: 'auto progression',
      chercher: 'Search exercises…', tous: 'All', materiel: 'Equipment', consignes: 'Key cues', detail: 'Detailed instructions', muscles: 'Muscles', ajouter: 'Add to workout',
      volSem: 'Volume per week (kg)', histo: 'History', aucune: 'No workouts yet.', mesures: 'Body measurements', ajMesure: 'Add', tourTaille: 'Waist (cm)', bras: 'Arm (cm)', meilleurs: 'Personal records',
      objJour: 'Daily target', kcal: 'kcal', prot: 'g protein', eau: 'Water', verres: 'glasses', repas: "Today's meals", ajRepas: 'Add food', approx: 'Approximate values, as a guide. Not a medical diet.', autre: 'Other food', nom: 'Name',
      coachIntro: 'Ask about your training, recovery or food.', ecrire: 'Your question…', envoyer: 'Send', confid: 'Privacy and legal notice', coachIA: 'Full AI coach coming soon (built-in answers for now).', quotaVous: 'You have used all your AI coach questions for today. Here is a built-in answer:', quotaTous: 'The AI coach is very busy today. Here is a built-in answer:',
      premium: 'Makasi Premium', premiumT: 'Plan that adapts to your progress, AI coach, stats and records, recovery map.', gratuitT: 'Always free: workout log, 220+ exercises, simple nutrition, measurements.',
      mensuel: 'Monthly', annuel: 'Yearly', parMois: '/ month', parAn: '/ year', soit: 'only', continuer: 'Continue', garanties: 'First month free when you add your payment method. Reminder 3 days before the first charge. Cancel in 2 taps, anytime.', moisGratuit: 'Try 1 month free', payerWeb: 'Pay', garantiesWeb: 'One-time payment, no automatic renewal: nothing is charged after the paid period. Secure payment by Paddle.', courriel: 'Your email (to find your subscription and keep your price)', ouverture: 'Opening payment…', pageOuverte: 'The payment page has opened. Once payment is confirmed, Premium turns on here by itself.', merci: 'Thank you! Premium is active until', gardeCode: 'Keep this code for your other devices:', echec: 'The payment did not go through.', jaiCode: 'I have an activation code', activer: 'Activate', codeKo: 'This code is not valid.', ecrireCode: 'You can write to contact@apsasante.com to get an activation code.', courrielKo: 'Enter a valid email address.',
      bientot: 'Payment opens at launch (apsasante.com and Google Play). Thank you for your patience!', debloquer: 'Unlock with Premium', reserve: 'Premium only',
      lancement: 'Launch price: 50% off.', lancementT: 'Subscribe during the first 6 months and keep this price as long as you stay subscribed. After that, the price goes up 25% for new subscribers.', jusqua: 'Offer valid until', menu: 'Menu', profil: 'My profile', abonnement: 'Subscription', aide: 'Help and contact', installer: 'Install the app', guide: 'User guide (PDF)', apercu: 'Preview tools', simFin: 'Simulate end of trial', simAbo: 'Simulate a subscription', raz: 'Erase everything',
      contactT: 'A question or an idea? Write to us.', message: 'Message', envoyerMail: 'Send by email', mailManuel: 'If your mail app does not open, write to', site: 'Website', qr: 'Scan to open the association website',
      installT: 'Android: button below, or menu ⋮ then “Install app”. iPhone: Share button then “Add to Home Screen”.', confirmer: 'Confirm', oui: 'Yes', non: 'No', enregistre: 'Saved',
      langue: 'Language', credit: 'Exercises: free-exercise-db (public domain). Figures: APSA.', echauffe: 'Warm up for 5 minutes before you start.', semaineLettre: 'W'
    }
  };
  var MUS = { fr: { abdos: 'Abdos', pectoraux: 'Pectoraux', epaules: 'Épaules', biceps: 'Biceps', triceps: 'Triceps', avantbras: 'Avant-bras', quadriceps: 'Quadriceps', ischios: 'Ischios', fessiers: 'Fessiers', mollets: 'Mollets', dos: 'Dos', lombaires: 'Lombaires', trapezes: 'Trapèzes', adducteurs: 'Adducteurs', abducteurs: 'Abducteurs' },
    en: { abdos: 'Abs', pectoraux: 'Chest', epaules: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', avantbras: 'Forearms', quadriceps: 'Quads', ischios: 'Hamstrings', fessiers: 'Glutes', mollets: 'Calves', dos: 'Back', lombaires: 'Lower back', trapezes: 'Traps', adducteurs: 'Adductors', abducteurs: 'Abductors' } };
  var EQN = { fr: { corps: 'Poids du corps', halteres: 'Haltères', barre: 'Barre', kettlebell: 'Kettlebell', elastique: 'Élastique', poulie: 'Poulie', machine: 'Machine' },
    en: { corps: 'Bodyweight', halteres: 'Dumbbells', barre: 'Barbell', kettlebell: 'Kettlebell', elastique: 'Band', poulie: 'Cable', machine: 'Machine' } };
  // Consignes clés par mouvement (écrites pour Makasi).
  var CUE = {
    fr: { squat: 'Pieds largeur d’épaules, dos droit. Descendez comme pour vous asseoir, genoux dans l’axe des pieds, talons au sol.', fente: 'Grand pas, buste droit. Descendez jusqu’à ce que les deux genoux fassent un angle droit. Le genou avant ne rentre pas vers l’intérieur.',
      charniere: 'Poussez les hanches en arrière, dos bien plat, charge près des jambes. Remontez en serrant les fessiers.', pompe: 'Corps gainé de la tête aux pieds, mains sous les épaules. Descendez la poitrine près du sol, coudes à 45°.',
      couche: 'Omoplates serrées sur le banc, pieds au sol. Descendez la charge vers la poitrine sous contrôle, poussez sans décoller les fesses.', rowing: 'Dos plat, buste penché. Tirez les coudes vers les hanches et serrez les omoplates.',
      traction: 'Bras tendus au départ, épaules basses. Tirez jusqu’au menton au-dessus de la barre, redescendez lentement.', presse: 'Abdos serrés, ne cambrez pas. Poussez au-dessus de la tête jusqu’aux bras tendus.',
      curl: 'Coudes collés au corps. Montez sans balancer le buste, redescendez lentement.', triceps: 'Coudes fixes, seul l’avant-bras bouge. Tendez complètement les bras.', dips: 'Épaules basses, descendez jusqu’à 90° aux coudes, remontez en poussant.',
      laterale: 'Coudes légèrement fléchis. Montez les bras sur les côtés jusqu’à hauteur d’épaules, sans élan.', hausse: 'Bras tendus, montez les épaules vers les oreilles, tenez 1 seconde.', mollet: 'Montez sur la pointe des pieds le plus haut possible, redescendez lentement.',
      gainage: 'Coudes sous les épaules, corps droit, ventre rentré. Respirez normalement.', crunch: 'Bas du dos au sol, enroulez le buste en soufflant. Ne tirez pas sur la nuque.', jambes: 'Bas du dos collé au sol, montez les jambes sans élan, redescendez lentement.',
      pont: 'Pieds à plat, poussez dans les talons et montez le bassin en serrant les fessiers.', saut: 'Atterrissez en douceur, genoux souples. Gardez un rythme que vous pouvez tenir.', etirement: 'Étirez sans douleur, respirez lentement, tenez 20 à 30 secondes.',
      swing: 'Le mouvement vient des hanches, pas des bras. Dos plat, serrez les fessiers en haut.' },
    en: { squat: 'Feet shoulder-width, back straight. Sit down and back, knees over toes, heels down.', fente: 'Long step, upright torso. Lower until both knees are at 90°. Do not let the front knee cave in.',
      charniere: 'Push hips back, flat back, keep the weight close. Stand up squeezing your glutes.', pompe: 'Body tight head to toe, hands under shoulders. Lower your chest near the floor, elbows at 45°.',
      couche: 'Shoulder blades squeezed, feet on the floor. Lower to the chest under control, press without lifting your hips.', rowing: 'Flat back, hinged over. Pull elbows to hips and squeeze your shoulder blades.',
      traction: 'Start with straight arms, shoulders down. Pull chin over the bar, lower slowly.', presse: 'Brace your abs, do not arch. Press overhead to straight arms.',
      curl: 'Elbows tucked. Curl without swinging, lower slowly.', triceps: 'Elbows still, only the forearm moves. Fully straighten your arms.', dips: 'Shoulders down, lower to 90° at the elbows, press up.',
      laterale: 'Slightly bent elbows. Raise arms to shoulder height, no swinging.', hausse: 'Straight arms, lift shoulders to ears, hold 1 second.', mollet: 'Rise as high as you can on your toes, lower slowly.',
      gainage: 'Elbows under shoulders, straight body, belly tight. Breathe normally.', crunch: 'Lower back down, curl up as you breathe out. Do not pull on your neck.', jambes: 'Lower back pressed down, raise legs without swinging, lower slowly.',
      pont: 'Feet flat, drive through your heels and lift your hips, squeezing your glutes.', saut: 'Land softly with bent knees. Keep a pace you can hold.', etirement: 'Stretch without pain, breathe slowly, hold 20 to 30 seconds.',
      swing: 'Power comes from the hips, not the arms. Flat back, squeeze glutes at the top.' }
  };
  // Aliments : portion courante, kcal et protéines approximatives.
  var ALI = [['Fufu / ugali (1 boule)', 'Fufu / ugali (1 ball)', 350, 4], ['Chikwangue (1 bâton)', 'Chikwangue (1 stick)', 300, 1], ['Riz cuit (1 assiette)', 'Cooked rice (1 plate)', 260, 5],
    ['Haricots (1 louche)', 'Beans (1 ladle)', 190, 13], ['Pondu (1 portion)', 'Cassava leaves (1 serving)', 200, 6], ['Poisson grillé (1 morceau)', 'Grilled fish (1 piece)', 220, 32],
    ['Poulet (1 morceau)', 'Chicken (1 piece)', 250, 30], ['Viande de bœuf (1 portion)', 'Beef (1 serving)', 280, 28], ['Œuf (1)', 'Egg (1)', 75, 6], ['Banane plantain (1)', 'Plantain (1)', 220, 2],
    ['Patate douce (1)', 'Sweet potato (1)', 180, 3], ['Pain (1 petit)', 'Bread (1 small)', 200, 7], ['Arachides (1 poignée)', 'Peanuts (1 handful)', 170, 7], ['Lait (1 verre)', 'Milk (1 glass)', 150, 8],
    ['Avocat (½)', 'Avocado (½)', 160, 2], ['Banane (1)', 'Banana (1)', 105, 1], ['Mangue (1)', 'Mango (1)', 150, 1], ['Spaghetti (1 assiette)', 'Spaghetti (1 plate)', 350, 12],
    ['Soda (1 canette)', 'Soda (1 can)', 140, 0], ['Bière (1 grande)', 'Beer (1 large)', 280, 2]];

  /* ---------- Données enregistrées ---------- */
  var S;
  function charger() { try { S = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { S = {}; } }
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { } }
  charger();
  if (!S.lang) { var NAV = (navigator.language || 'fr').toLowerCase().slice(0, 2); NAV = { no: 'nb', nn: 'nb' }[NAV] || NAV;
    S.lang = ['fr', 'en', 'es', 'pt', 'de', 'nb', 'sw', 'zh', 'hi', 'ln', 'ar'].indexOf(NAV) >= 0 ? NAV : 'fr'; }
  S.seances = S.seances || []; S.mesures = S.mesures || []; S.repas = S.repas || {}; S.eau = S.eau || {}; S.coach = S.coach || [];
  /* Autres langues (langues.js) : textes rangés dans l'ordre des clés K. */
  var LX = window.MAKASI_LANGUES || { noms: { fr: 'Français', en: 'English' }, rtl: [], versFr: [], extra: {} };
  Object.keys(LX).forEach(function (l) {
    if (!Array.isArray(LX[l]) || l === 'K' || l === 'rtl' || l === 'versFr' || LX[l].length !== LX.K.length) return;
    var d = {}; LX.K.forEach(function (k, i) { if (LX[l][i]) d[k] = LX[l][i]; }); L[l] = d;
  });
  if (!LX.noms[S.lang]) S.lang = 'fr';
  function repli() { return (LX.versFr || []).indexOf(S.lang) >= 0 || S.lang === 'fr' ? 'fr' : 'en'; }
  function X(champ) { return (LX.extra && LX.extra[S.lang] && LX.extra[S.lang][champ]) || null; }
  function T(k) { return (L[S.lang] && L[S.lang][k]) || L[repli()][k] || L.fr[k] || k; }
  function mus(k) { var x = X('mus'); return (x && x[k]) || (MUS[S.lang] || MUS[repli()])[k] || k; }
  function eqn(k) { var x = X('eq'); return (x && x[k]) || (EQN[S.lang] || EQN[repli()])[k] || k; }
  function cue(p) { var x = X('cue'); return (x && x[p]) || (CUE[S.lang] || CUE[repli()])[p] || ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function auj(d) { d = d ? new Date(d) : new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function nomEx(e) { return S.lang === 'fr' ? e.n : e.en; }
  function $(id) { return document.getElementById(id); }

  /* ---------- Essai et abonnement ---------- */
  function joursEssai() { if (!S.debut) return C.ESSAI_JOURS || 14; return Math.max(0, Math.ceil(((C.ESSAI_JOURS || 14) * JOUR - (Date.now() - S.debut)) / JOUR)); }
  function abonne() { return S.abo && S.abo.jusqu > Date.now(); }
  function premium() { return abonne() || joursEssai() > 0; }

  /* ---------- Programme ---------- */
  var ALLOW = { maison: ['corps'], elastique: ['corps', 'elastique'], halteres: ['corps', 'halteres', 'kettlebell'], salle: ['corps', 'halteres', 'kettlebell', 'barre', 'poulie', 'machine', 'elastique'] };
  function matOK(e) { var ok = ['corps']; (S.profil.materiel || ['maison']).forEach(function (m) { ok = ok.concat(ALLOW[m] || []); }); return ok.indexOf(e.eq) >= 0; }
  var SPLIT = {
    full: [['squat|fente', 'couche|pompe', 'rowing|traction', 'charniere|pont', 'presse|laterale', 'crunch|gainage|jambes', 'curl', 'triceps|dips']],
    hb: [['couche|pompe', 'rowing|traction', 'presse', 'laterale|hausse', 'curl', 'triceps|dips', 'crunch|gainage'], ['squat', 'charniere', 'fente', 'pont', 'mollet', 'jambes|gainage|crunch']],
    ppl: [['couche|pompe', 'presse', 'pompe|couche', 'laterale', 'triceps|dips', 'crunch|gainage'], ['traction|rowing', 'rowing', 'charniere', 'hausse|rowing', 'curl', 'curl'], ['squat', 'fente', 'charniere|pont', 'pont', 'mollet', 'jambes|gainage']]
  };
  var TITRES = { fr: { full: ['Corps entier A', 'Corps entier B', 'Corps entier C'], hb: ['Haut du corps', 'Bas du corps'], ppl: ['Poussée', 'Tirage', 'Jambes'] },
    en: { full: ['Full body A', 'Full body B', 'Full body C'], hb: ['Upper body', 'Lower body'], ppl: ['Push', 'Pull', 'Legs'] } };
  function dosage(e, idx) {
    var o = S.profil.objectif, n = S.profil.niveau, d;
    if (o === 'force') d = e.cx ? { s: 4, r: [4, 6], rep: 150 } : { s: 3, r: [8, 10], rep: 90 };
    else if (o === 'perte') d = { s: 3, r: [12, 15], rep: 45 };
    else if (o === 'forme') d = { s: 2, r: [10, 15], rep: 60 };
    else d = { s: idx < 3 ? 4 : 3, r: [8, 12], rep: 75 };
    if (n === 1) d.s = Math.max(2, d.s - 1);
    if (e.p === 'gainage') d.r = [20, 45]; // secondes
    if (e.p === 'saut') d.r = [20, 30];
    return { id: e.id, s: d.s, r: d.r, rep: d.rep };
  }
  function choisir(motifs, pris, decal, compose) {
    var lv = Math.min(2, S.profil.niveau || 1);
    var barre = (S.profil.materiel || []).indexOf('salle') >= 0;
    var liste = EX.filter(function (e) { return e.c !== 'etirement' && (e.c !== 'cardio' || motifs.indexOf('saut') >= 0) && (barre || e.p !== 'traction') && motifs.indexOf(e.p) >= 0 && matOK(e) && e.lv <= lv && pris.indexOf(e.id) < 0; });
    if (compose) { var c = liste.filter(function (e) { return e.cx; }); if (c.length) liste = c; }
    liste.sort(function (a, b) { return (a.eq === 'corps' ? 1 : 0) - (b.eq === 'corps' ? 1 : 0) || a.lv - b.lv; });
    if (!liste.length) return null;
    return liste[decal % Math.min(liste.length, 4)];
  }
  function creerPlan() {
    var j = S.profil.jours || 3, type = j <= 3 ? 'full' : j === 4 ? 'hb' : 'ppl';
    var nb = { 20: 4, 30: 5, 45: 6, 60: 7 }[S.profil.duree || 45] || 6, jours = [];
    for (var i = 0; i < j; i++) {
      var modele = SPLIT[type][i % SPLIT[type].length], tour = type === 'full' ? i : Math.floor(i / SPLIT[type].length), pris = [], exos = [];
      for (var k = 0; k < modele.length && exos.length < nb; k++) {
        var e = choisir(modele[k].split('|'), pris, tour, k < 2);
        if (e) { pris.push(e.id); exos.push(dosage(e, exos.length)); }
      }
      if (S.profil.objectif === 'perte') { var s = choisir(['saut'], pris, i, false); if (s) exos.push(dosage(s, 9)); }
      jours.push({ t: type + ':' + (i % SPLIT[type].length), exos: exos });
    }
    S.plan = { cree: Date.now(), jours: jours }; S.prochain = 0; sauver();
  }
  function titreJour(j) {
    var p = j.t.split(':'), x = X('titres'), pos = { full: 0, hb: 3, ppl: 5 }[p[0]] + (+p[1]);
    return (x && x[pos]) || (TITRES[S.lang] || TITRES[repli()])[p[0]][+p[1]];
  }

  /* ---------- Historique, records, récupération ---------- */
  function derniere(id) { for (var i = S.seances.length - 1; i >= 0; i--) { var x = S.seances[i].exos.filter(function (e) { return e.id === id; })[0]; if (x) return x; } return null; }
  function e1rm(kg, r) { return kg > 0 ? kg * (1 + r / 30) : r; }
  function meilleur(id, avantIdx) {
    var m = 0, lim = avantIdx == null ? S.seances.length : avantIdx;
    for (var i = 0; i < lim; i++) S.seances[i].exos.forEach(function (e) { if (e.id === id) e.series.forEach(function (s) { if (s.ok) m = Math.max(m, e1rm(+s.kg || 0, +s.r || 0)); }); });
    return m;
  }
  function couleursRecup() {
    var h = {}, now = Date.now();
    S.seances.forEach(function (s) {
      s.exos.forEach(function (x) {
        var e = PAR_ID[x.id]; if (!e || !x.series.some(function (y) { return y.ok; })) return;
        var age = (now - s.fin) / 36e5;
        h[e.m] = Math.min(h[e.m] == null ? 1e9 : h[e.m], age);
        e.m2.forEach(function (m) { h[m] = Math.min(h[m] == null ? 1e9 : h[m], age + 24); });
      });
    });
    var c = {};
    for (var k in h) c[k] = h[k] < 36 ? 'var(--rouge)' : h[k] < 60 ? 'var(--orange)' : h[k] < 84 ? 'var(--jaune)' : 'var(--libre)';
    return c;
  }
  function blocRecup() {
    var t = { titre: T('recup'), face: T('face'), dos: T('dos') }; for (var k in MUS[S.lang]) t[k] = mus(k);
    return '<div class="carte"><h3>' + T('recup') + '</h3>' + window.carteMuscles(couleursRecup(), t) +
      '<div class="leg"><span><i style="background:var(--rouge)"></i>' + T('fatigue') + '</span><span><i style="background:var(--orange)"></i>' + T('moyen') + '</span><span><i style="background:var(--libre)"></i>' + T('pret') + '</span></div></div>';
  }
  function semaineDe(ts) { var d = new Date(ts); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }
  function volume(s) { var v = 0; s.exos.forEach(function (e) { e.series.forEach(function (x) { if (x.ok) v += (+x.kg || 0) * (+x.r || 0); }); }); return Math.round(v); }

  /* ---------- Rendu ---------- */
  var VUE = /[?&]commencer=1/.test(location.search) && !S.profil ? 'depart' : 'accueil', ARG = null;
  var ICO = {
    accueil: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    exercices: '<path d="M2 12h3M19 12h3M5 8v8M19 8v8M8 6v12M16 6v12M8 12h8"/>',
    progres: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    nutrition: '<path d="M12 21c-4.5 0-7-3.5-7-8 0-3 2-5 4.5-5 1.2 0 1.8.5 2.5.5s1.3-.5 2.5-.5C17 8 19 10 19 13c0 4.5-2.5 8-7 8zM12 8c0-2 1-4 3-5"/>',
    coach: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>'
  };
  function nav() {
    $('nav').innerHTML = ['accueil', 'exercices', 'progres', 'nutrition', 'coach'].map(function (v) {
      return '<button type="button" data-nav="' + v + '"' + (VUE === v || (v === 'accueil' && VUE === 'seance') ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24">' + ICO[v] + '</svg>' + T(v === 'accueil' ? 'aujourdhui' : v) + '</button>';
    }).join('');
  }
  function aller(v, arg) { VUE = v; ARG = arg == null ? null : arg; rendre(); window.scrollTo(0, 0); }
  function rendre() {
    document.documentElement.lang = S.lang; document.documentElement.dir = (LX.rtl || []).indexOf(S.lang) >= 0 ? 'rtl' : 'ltr'; $('b-langue').textContent = S.lang.toUpperCase(); $('sous-titre').textContent = T('sous');
    if (!S.profil && VUE !== 'depart' && VUE !== 'aide') VUE = 'bienvenue';
    var f = { bienvenue: vBienvenue, depart: vDepart, accueil: vAccueil, seance: vSeance, exercices: vExercices, exo: vExo, progres: vProgres, nutrition: vNutrition, coach: vCoach, offres: vOffres, aide: vAide, profil: vDepart }[VUE] || vAccueil;
    $('vue').innerHTML = f() + pied(); nav(); apres();
  }
  function pied() { return '<p class="pied">Makasi ' + esc(C.version || '') + ' · <a href="' + C.SITE + '" target="_blank" rel="noopener">www.apsasante.com</a> · ' + esc(C.CONTACT) + '<br>' + T('credit') + '</p>'; }
  function vign(e) { return '<div class="vign">' + window.figure(e.p) + '</div>'; }
  function bandeauEssai() {
    if (abonne() || !S.debut) return '';
    var j = joursEssai();
    if (j <= 0) return '<div class="bandeau alerte"><span style="flex:1">' + T('essaiFini') + '</span><button class="btn" data-go="offres">' + T('voirOffres') + '</button></div>';
    if (j <= 3) return '<div class="bandeau alerte"><span style="flex:1"><b>' + T('finEssai') + ' ' + j + ' j.</b> ' + T('finEssai2') + '</span><button class="btn" data-go="offres">' + T('voirOffres') + '</button></div>';
    return '<div class="bandeau"><span style="flex:1">⏳ ' + j + ' ' + T('joursRestants') + '</span><button class="btn sec" data-go="offres">' + T('premium') + '</button></div>';
  }
  function verrou() { return '<div class="carte verrou"><p>🔒 <b>' + T('reserve') + '</b></p><p class="doux">' + T('premiumT') + '</p><button class="btn" data-go="offres">' + T('debloquer') + '</button></div>'; }

  function vBienvenue() {
    return '<h1>' + T('bienvenue') + '</h1><div class="grandfig">' + window.figure('squat') + '</div><p>' + T('intro') + '</p>' +
      '<button class="btn accent gros plein" data-go="depart" style="margin-top:14px">▶ ' + T('commencer') + '</button><p class="doux" style="text-align:center">' + T('commencerTxt') + '</p>' +
      '<p class="doux" style="text-align:center">' + (C.ESSAI_JOURS || 14) + ' ' + T('joursRestants') + ' · ' + T('finEssai2') + '</p>';
  }

  /* Questionnaire « Commencer ici » */
  var Q = null;
  function vDepart() {
    if (!Q) Q = { e: 1, p: S.profil ? JSON.parse(JSON.stringify(S.profil)) : { objectif: '', niveau: 0, materiel: [], jours: 3, duree: 45 } };
    var p = Q.p, e = Q.e, h = '<div class="etapes">' + [1, 2, 3, 4, 5, 6].map(function (i) { return '<i class="' + (i <= e ? 'ok' : '') + '"></i>'; }).join('') + '</div>';
    function carte(champ, val, t, st, multi) {
      var sel = multi ? p[champ].indexOf(val) >= 0 : p[champ] === val;
      return '<button type="button" class="choix" data-q="' + champ + '" data-v="' + val + '"' + (multi ? ' data-multi="1"' : '') + ' aria-pressed="' + sel + '"><b>' + T(t) + '</b><span>' + T(st) + '</span></button>';
    }
    if (e === 1) h += '<h1>' + T('q1') + '</h1><div class="grille">' + carte('objectif', 'muscle', 'o_muscle', 'o_muscleT') + carte('objectif', 'force', 'o_force', 'o_forceT') + carte('objectif', 'perte', 'o_perte', 'o_perteT') + carte('objectif', 'forme', 'o_forme', 'o_formeT') + '</div>';
    if (e === 2) h += '<h1>' + T('q2') + '</h1><div class="grille">' + carte('niveau', 1, 'n1', 'n1T') + carte('niveau', 2, 'n2', 'n2T') + carte('niveau', 3, 'n3', 'n3T') + '</div>';
    if (e === 3) h += '<h1>' + T('q3') + '</h1><div class="grille">' + carte('materiel', 'maison', 'm_maison', 'm_maisonT', 1) + carte('materiel', 'elastique', 'm_elast', 'm_elastT', 1) + carte('materiel', 'halteres', 'm_halt', 'm_haltT', 1) + carte('materiel', 'salle', 'm_salle', 'm_salleT', 1) + '</div>';
    if (e === 4) h += '<h1>' + T('q4') + '</h1><div class="grille">' + [2, 3, 4, 5, 6].map(function (n) { return '<button type="button" class="choix" data-q="jours" data-v="' + n + '" aria-pressed="' + (p.jours === n) + '"><b>' + n + '</b><span>' + T('jours') + '</span></button>'; }).join('') +
      '</div><h2>' + T('duree') + '</h2><div class="grille">' + [20, 30, 45, 60].map(function (n) { return '<button type="button" class="choix" data-q="duree" data-v="' + n + '" aria-pressed="' + (p.duree === n) + '"><b>' + n + ' ' + T('min') + '</b></button>'; }).join('') + '</div>';
    if (e === 5) h += '<h1>' + T('q5') + '</h1><div class="grille"><div><label class="lab" for="f-poids">' + T('poids') + '</label><input class="champ" id="f-poids" type="number" inputmode="decimal" min="25" max="300" value="' + esc(p.poids || '') + '"></div>' +
      '<div><label class="lab" for="f-taille">' + T('taille') + '</label><input class="champ" id="f-taille" type="number" inputmode="numeric" min="100" max="230" value="' + esc(p.taille || '') + '"></div>' +
      '<div><label class="lab" for="f-age">' + T('age') + '</label><input class="champ" id="f-age" type="number" inputmode="numeric" min="13" max="100" value="' + esc(p.age || '') + '"></div>' +
      '<div><label class="lab" for="f-sexe">' + T('sexe') + '</label><select class="champ" id="f-sexe"><option value=""></option><option value="h"' + (p.sexe === 'h' ? ' selected' : '') + '>' + T('homme') + '</option><option value="f"' + (p.sexe === 'f' ? ' selected' : '') + '>' + T('femme') + '</option></select></div></div>';
    if (e === 6) h += '<h1>' + T('q6') + '</h1><div class="carte"><p>⚠️ ' + T('avert') + '</p><label class="ligne" style="margin-top:10px"><input type="checkbox" id="f-lu" style="flex:none;width:26px;height:26px"' + (Q.lu ? ' checked' : '') + '><span>' + T('jaiLu') + '</span></label></div><p class="doux">' + T('echauffe') + '</p>';
    var peut = (e === 1 && p.objectif) || (e === 2 && p.niveau) || (e === 3 && p.materiel.length) || e === 4 || e === 5 || (e === 6 && Q.lu);
    h += '<div class="ligne" style="margin-top:18px">' + (e > 1 ? '<button class="btn sec" data-q-nav="-1">' + T('retour') + '</button>' : '') +
      '<button class="btn" data-q-nav="1"' + (peut ? '' : ' disabled') + '>' + (e === 6 ? T('creer') : e === 5 ? T('suivant') + ' / ' + T('passer') : T('suivant')) + '</button></div>';
    return h;
  }
  function lireQ5() { if (Q.e !== 5) return; ['poids', 'taille', 'age'].forEach(function (k) { var v = parseFloat($('f-' + k).value); Q.p[k] = v > 0 ? v : null; }); Q.p.sexe = $('f-sexe').value || null; }

  function vAccueil() {
    var h = bandeauEssai(), sem = semaineDe(Date.now()), nSem = S.seances.filter(function (s) { return s.fin >= sem; }).length;
    var v7 = S.seances.filter(function (s) { return s.fin > Date.now() - 7 * JOUR; }).reduce(function (a, s) { return a + volume(s); }, 0);
    var serie = 0, w = sem; while (S.seances.some(function (s) { return s.fin >= w && s.fin < w + 7 * JOUR; })) { serie++; w -= 7 * JOUR; }
    h += '<div class="stat"><div><b>' + nSem + '/' + (S.profil.jours || 3) + '</b><span>' + T('seances') + ' ' + T('semaine') + '</span></div><div><b>' + serie + '</b><span>' + T('serie') + '</span></div><div><b>' + v7.toLocaleString(S.lang) + '</b><span>' + T('volume') + '</span></div></div>';
    if (S.encours) h += '<button class="btn accent plein gros" data-go="seance" style="margin-top:12px">▶ ' + T('reprendre') + '</button>';
    var j = S.plan && S.plan.jours[S.prochain % S.plan.jours.length];
    if (j) {
      h += '<div class="carte"><div class="ligne"><h2 style="margin:0">' + T('seanceJour') + '</h2><span class="doux" style="flex:none">' + esc(titreJour(j)) + '</span></div>';
      j.exos.forEach(function (x) { var e = PAR_ID[x.id]; if (e) h += '<div class="exo">' + vign(e) + '<div class="txt"><b>' + esc(nomEx(e)) + '</b><small>' + x.s + ' × ' + x.r[0] + '–' + x.r[1] + (e.p === 'gainage' ? ' s' : '') + ' · ' + mus(e.m) + '</small></div></div>'; });
      if (!S.encours) h += '<button class="btn plein gros" data-act="demarrer" style="margin-top:10px">▶ ' + T('demarrer') + '</button>';
      h += '</div>';
    }
    h += '<div class="ligne"><button class="btn sec" data-act="libre">' + T('libre') + '</button><button class="btn sec" data-act="refaire">' + T('changerPlan') + '</button></div>';
    h += premium() ? blocRecup() : '<h2>' + T('recup') + '</h2>' + verrou();
    return h;
  }

  /* Séance en cours */
  function nouvelleSeance(jour) {
    S.encours = { debut: Date.now(), titre: jour ? titreJour(jour) : T('libre'), jour: jour ? S.prochain : null, exos: [] };
    (jour ? jour.exos : []).forEach(function (x) { ajouterExo(x.id, x); });
    sauver(); aller('seance');
  }
  function ajouterExo(id, x) {
    var e = PAR_ID[id], d = derniere(id), n = x ? x.s : 3, rr = x ? x.r : [8, 12], rows = [];
    for (var i = 0; i < n; i++) { var ds = d && d.series[i]; rows.push({ r: ds ? ds.r : rr[1], kg: ds ? ds.kg : '', ok: false }); }
    S.encours.exos.push({ id: id, cible: rr, repos: x ? x.rep : 75, series: rows });
  }
  function conseilProgression(x, e) {
    var d = derniere(x.id); if (!d || !premium()) return '';
    var top = x.cible[1], ok = d.series.length && d.series.every(function (s) { return s.ok && +s.r >= top; });
    if (!ok) return '';
    var kg = +d.series[0].kg || 0;
    if (!kg) return '<div class="conseil">📈 ' + T('essayez') + ' ' + (top + 2) + ' ' + T('reps').toLowerCase() + ' (' + T('placeAuto') + ')</div>';
    var pas = e.eq === 'barre' || e.eq === 'machine' || e.eq === 'poulie' ? 2.5 : 2;
    return '<div class="conseil">📈 ' + T('essayez') + ' ' + (kg + pas) + ' kg (' + T('placeAuto') + ')</div>';
  }
  function vSeance() {
    var s = S.encours; if (!s) { VUE = 'accueil'; return vAccueil(); }
    var h = '<h1>' + esc(s.titre) + '</h1><p class="doux">' + T('echauffe') + '</p>';
    s.exos.forEach(function (x, i) {
      var e = PAR_ID[x.id]; if (!e) return; var d = derniere(x.id), sec = e.p === 'gainage';
      h += '<div class="carte"><div class="exo" style="border:0;padding-top:0">' + vign(e) + '<div class="txt"><b>' + esc(nomEx(e)) + '</b><small>' + x.cible[0] + '–' + x.cible[1] + (sec ? ' s' : ' ' + T('reps').toLowerCase()) + ' · ' + T('repos') + ' ' + x.repos + ' s</small></div></div>' +
        conseilProgression(x, e) + '<table class="series"><tr><th>#</th><th>' + T('avant') + '</th><th>' + (e.eq === 'corps' ? '+kg' : T('kg')) + '</th><th>' + (sec ? 's' : T('reps')) + '</th><th>✓</th></tr>';
      x.series.forEach(function (r, j) {
        var av = d && d.series[j] ? (d.series[j].kg ? d.series[j].kg + '×' : '') + d.series[j].r : '–';
        h += '<tr class="' + (r.ok ? 'fait' : '') + '"><td>' + (j + 1) + '</td><td class="doux">' + esc(av) + '</td><td><input type="number" inputmode="decimal" step="0.5" min="0" id="kg-' + i + '-' + j + '" data-s="' + i + ',' + j + ',kg" value="' + esc(r.kg) + '"></td>' +
          '<td><input type="number" inputmode="numeric" min="0" id="r-' + i + '-' + j + '" data-s="' + i + ',' + j + ',r" value="' + esc(r.r) + '"></td><td><button class="ok" type="button" data-ok="' + i + ',' + j + '" aria-label="' + T('confirmer') + '">✓</button></td></tr>';
      });
      h += '</table><div class="outils"><button data-serie="' + i + '">' + T('ajSerie') + '</button><button data-rempl="' + i + '">⇄ ' + T('remplacer') + '</button><button data-voir="' + x.id + '">' + T('voir') + '</button><button data-retire="' + i + '">' + T('retirer') + '</button></div></div>';
    });
    h += '<button class="btn sec plein" data-go="exercices" data-ajout="1">' + T('ajExo') + '</button>' +
      '<button class="btn plein gros" data-act="terminer" style="margin-top:12px">✓ ' + T('terminer') + '</button><button class="btn sec plein" data-act="abandon" style="margin-top:8px;border-color:var(--rouge);color:var(--rouge)">' + T('annuler') + '</button>';
    return h;
  }
  function remplacant(id) {
    var e = PAR_ID[id], pris = S.encours.exos.map(function (x) { return x.id; });
    var l = EX.filter(function (x) { return x.m === e.m && x.c !== 'etirement' && matOK(x) && pris.indexOf(x.id) < 0; });
    var meme = l.filter(function (x) { return x.p === e.p; }); if (meme.length) l = meme.concat(l.filter(function (x) { return x.p !== e.p; }));
    return l.slice(0, 6);
  }
  var MINU = null;
  function minuteur(sec) {
    clearInterval(MINU); var fin = Date.now() + sec * 1000, m = $('minuteur'); m.hidden = false;
    function tic() {
      var r = Math.max(0, Math.round((fin - Date.now()) / 1000));
      m.innerHTML = '<span>' + T('repos') + '</span><b>' + Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0') + '</b><button type="button" data-min="-15">−15</button><button type="button" data-min="15">+15</button><button type="button" data-min="0">' + T('passerRepos') + '</button>';
      if (r <= 0) { clearInterval(MINU); m.hidden = true; try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { } }
    }
    m.onclick = function (ev) { var b = ev.target.closest('[data-min]'); if (!b) return; var d = +b.dataset.min; if (!d) { fin = 0; } else fin += d * 1000; tic(); };
    tic(); MINU = setInterval(tic, 500);
  }
  function terminer() {
    var s = S.encours; clearInterval(MINU); $('minuteur').hidden = true;
    s.exos = s.exos.filter(function (x) { return x.series.some(function (r) { return r.ok; }); });
    if (!s.exos.length) { S.encours = null; sauver(); aller('accueil'); return; }
    s.fin = Date.now(); var idx = S.seances.length, recs = [];
    s.exos.forEach(function (x) { var avant = meilleur(x.id, idx), now = 0; x.series.forEach(function (r) { if (r.ok) now = Math.max(now, e1rm(+r.kg || 0, +r.r || 0)); }); if (avant && now > avant) recs.push(PAR_ID[x.id]); });
    S.seances.push({ debut: s.debut, fin: s.fin, titre: s.titre, exos: s.exos.map(function (x) { return { id: x.id, series: x.series }; }) });
    if (s.jour != null) S.prochain = (S.prochain || 0) + 1;
    S.encours = null; sauver();
    var min = Math.round((s.fin - s.debut) / 6e4);
    dialogue('<h1>🎉 ' + T('bravo') + '</h1><div class="stat"><div><b>' + min + '</b><span>' + T('duree2') + ' (' + T('min') + ')</span></div><div><b>' + volume(S.seances[idx]).toLocaleString(S.lang) + '</b><span>kg</span></div><div><b>' + recs.length + '</b><span>' + T('records') + '</span></div></div>' +
      (recs.length ? '<p>🏆 ' + recs.map(function (e) { return esc(nomEx(e)); }).join(', ') + '</p>' : '') + '<button class="btn plein" data-fermer="1" style="margin-top:12px">' + T('fermer') + '</button>');
    aller('accueil');
  }

  /* Exercices */
  var FIL = { q: '', m: '', eq: '' };
  function vExercices() {
    var h = '<h1>' + T('exercices') + ' <span class="doux">(' + EX.length + ')</span></h1><input class="champ" id="f-q" type="search" placeholder="' + T('chercher') + '" value="' + esc(FIL.q) + '">';
    h += '<div class="filtres" style="margin-top:10px"><button data-fm="" aria-pressed="' + (!FIL.m) + '">' + T('tous') + '</button>' + Object.keys(MUS.fr).map(function (k) { return '<button data-fm="' + k + '" aria-pressed="' + (FIL.m === k) + '">' + mus(k) + '</button>'; }).join('') + '</div>';
    h += '<div class="filtres"><button data-fe="" aria-pressed="' + (!FIL.eq) + '">' + T('materiel') + ' : ' + T('tous') + '</button>' + Object.keys(EQN.fr).map(function (k) { return '<button data-fe="' + k + '" aria-pressed="' + (FIL.eq === k) + '">' + eqn(k) + '</button>'; }).join('') + '</div><div id="liste-ex">' + listeEx() + '</div>';
    return h;
  }
  function listeEx() {
    var q = FIL.q.toLowerCase(), l = EX.filter(function (e) { return (!FIL.m || e.m === FIL.m) && (!FIL.eq || e.eq === FIL.eq) && (!q || (e.n + ' ' + e.en).toLowerCase().indexOf(q) >= 0); });
    return '<div class="carte">' + (l.slice(0, 80).map(function (e) {
      return '<div class="exo">' + vign(e) + '<div class="txt"><b>' + esc(nomEx(e)) + '</b><small>' + mus(e.m) + ' · ' + eqn(e.eq) + '</small></div>' +
        (S.encours ? '<button class="btn sec" data-ajoute="' + e.id + '" style="flex:none;min-height:40px;padding:4px 12px">+</button>' : '') + '<button class="btn sec" data-voir="' + e.id + '" style="flex:none;min-height:40px;padding:4px 12px">' + T('voir') + '</button></div>';
    }).join('') || '<p class="doux">—</p>') + '</div>' + (l.length > 80 ? '<p class="doux">+' + (l.length - 80) + '…</p>' : '');
  }
  function vExo() {
    var e = PAR_ID[ARG]; if (!e) return vExercices();
    return '<button class="btn sec" data-go="' + (S.encours ? 'seance' : 'exercices') + '">← ' + T('retour') + '</button><h1>' + esc(nomEx(e)) + '</h1>' + (S.lang === 'fr' ? '<p class="doux">' + esc(e.en) + '</p>' : '') +
      '<div class="grandfig">' + window.figure(e.p) + '</div><p><b>' + T('muscles') + ' :</b> ' + mus(e.m) + (e.m2.length ? ' (+ ' + e.m2.map(mus).join(', ') + ')' : '') + ' · ' + eqn(e.eq) + '</p>' +
      '<div class="carte"><h3>' + T('consignes') + '</h3><p>' + cue(e.p) + '</p></div><details class="carte"><summary>' + T('detail') + '</summary><ol class="ins">' + e.ins.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ol></details>' +
      (S.encours ? '<button class="btn plein" data-ajoute="' + e.id + '">' + T('ajouter') + '</button>' : '');
  }

  /* Progrès */
  function vProgres() {
    var h = '<h1>' + T('progres') + '</h1>';
    if (premium()) {
      var sems = [], w = semaineDe(Date.now());
      for (var i = 7; i >= 0; i--) { var d = w - i * 7 * JOUR; sems.push(S.seances.filter(function (s) { return s.fin >= d && s.fin < d + 7 * JOUR; }).reduce(function (a, s) { return a + volume(s); }, 0)); }
      var mx = Math.max.apply(null, sems.concat([1]));
      h += '<div class="carte"><h3>' + T('volSem') + '</h3><div class="barres">' + sems.map(function (v, i) { return '<div><span>' + (v ? Math.round(v / 100) / 10 + 'k' : '') + '</span><i style="height:' + Math.round(v / mx * 100) + '%"></i>' + T('semaineLettre') + (i - 7 || '') + '</div>'; }).join('') + '</div></div>';
      var rec = {}; S.seances.forEach(function (s) { s.exos.forEach(function (x) { x.series.forEach(function (r) { if (r.ok) { var v = e1rm(+r.kg || 0, +r.r || 0); if (!rec[x.id] || v > rec[x.id].v) rec[x.id] = { v: v, kg: r.kg, r: r.r }; } }); }); });
      var ids = Object.keys(rec).sort(function (a, b) { return rec[b].v - rec[a].v; }).slice(0, 8);
      h += '<div class="carte"><h3>🏆 ' + T('meilleurs') + '</h3>' + (ids.length ? ids.map(function (id) { var e = PAR_ID[id]; return e ? '<div class="exo"><div class="txt"><b>' + esc(nomEx(e)) + '</b></div><span>' + (rec[id].kg ? esc(rec[id].kg) + ' kg × ' : '') + esc(rec[id].r) + '</span></div>' : ''; }).join('') : '<p class="doux">' + T('aucune') + '</p>') + '</div>';
    } else h += verrou();
    h += '<div class="carte"><h3>' + T('mesures') + '</h3>' + courbePoids() + '<div class="grille"><div><label class="lab" for="m-poids">' + T('poids') + '</label><input class="champ" id="m-poids" type="number" inputmode="decimal" step="0.1"></div>' +
      '<div><label class="lab" for="m-taille">' + T('tourTaille') + '</label><input class="champ" id="m-taille" type="number" inputmode="decimal" step="0.5"></div><div><label class="lab" for="m-bras">' + T('bras') + '</label><input class="champ" id="m-bras" type="number" inputmode="decimal" step="0.5"></div></div>' +
      '<button class="btn" data-act="mesure" style="margin-top:10px">' + T('ajMesure') + '</button>' +
      (S.mesures.length ? '<p class="doux">' + S.mesures.slice(-3).reverse().map(function (m) { return esc(m.d) + ' : ' + [m.poids && m.poids + ' kg', m.taille && m.taille + ' cm', m.bras && m.bras + ' cm'].filter(Boolean).join(' · '); }).join('<br>') + '</p>' : '') + '</div>';
    h += '<h2>' + T('histo') + '</h2>' + (S.seances.length ? '<div class="carte">' + S.seances.slice(-15).reverse().map(function (s) {
      return '<div class="exo"><div class="txt"><b>' + esc(s.titre) + '</b><small>' + new Date(s.fin).toLocaleDateString(S.lang) + ' · ' + Math.round((s.fin - s.debut) / 6e4) + ' ' + T('min') + ' · ' + volume(s).toLocaleString(S.lang) + ' kg</small></div></div>';
    }).join('') + '</div>' : '<p class="doux">' + T('aucune') + '</p>');
    return h;
  }
  function courbePoids() {
    var p = S.mesures.filter(function (m) { return m.poids; }); if (p.length < 2) return '';
    var v = p.map(function (m) { return m.poids; }), mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), W = 300, H = 90;
    var pts = v.map(function (x, i) { return (10 + i * (W - 20) / (v.length - 1)).toFixed(1) + ',' + (H - 10 - (x - mn) / ((mx - mn) || 1) * (H - 25)).toFixed(1); }).join(' ');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:110px"><polyline points="' + pts + '" fill="none" stroke="var(--vert)" stroke-width="3" stroke-linejoin="round"/><text x="10" y="12" font-size="11" fill="currentColor">' + mx + ' kg</text><text x="10" y="' + (H - 1) + '" font-size="11" fill="currentColor">' + mn + ' kg</text></svg>';
  }

  /* Nutrition (gratuite) */
  function cibles() {
    var p = S.profil, kg = p.poids || (S.mesures.length && S.mesures[S.mesures.length - 1].poids) || null; if (!kg) return null;
    var r = { prot: Math.round(kg * (p.objectif === 'muscle' || p.objectif === 'force' ? 1.6 : 1.3)), eau: Math.round(kg * 35 / 250) };
    if (p.taille && p.age && p.sexe) {
      var bmr = 10 * kg + 6.25 * p.taille - 5 * p.age + (p.sexe === 'h' ? 5 : -161), k = bmr * 1.45;
      k *= { muscle: 1.1, perte: 0.85, force: 1.05, forme: 1 }[p.objectif] || 1;
      r.kcal = Math.round(Math.max(k, bmr * 1.1) / 10) * 10;
    }
    return r;
  }
  function vNutrition() {
    var d = auj(), rep = S.repas[d] || [], tk = rep.reduce(function (a, x) { return a + x.k; }, 0), tp = rep.reduce(function (a, x) { return a + x.p; }, 0), c = cibles(), eau = S.eau[d] || 0;
    var h = '<h1>' + T('nutrition') + '</h1>';
    h += '<div class="carte"><h3>' + T('objJour') + '</h3>';
    if (c && c.kcal) h += '<p><b>' + tk + '</b> / ' + c.kcal + ' ' + T('kcal') + '</p><div class="jauge"><i style="width:' + Math.min(100, tk / c.kcal * 100) + '%"></i></div>';
    else h += '<p><b>' + tk + '</b> ' + T('kcal') + '</p>';
    if (c) h += '<p style="margin-top:10px"><b>' + tp + '</b> / ' + c.prot + ' ' + T('prot') + '</p><div class="jauge"><i style="width:' + Math.min(100, tp / c.prot * 100) + '%"></i></div>';
    else h += '<p class="doux"><a href="#" data-go="profil">' + T('profil') + '</a> → ' + T('poids') + '</p>';
    h += '<p style="margin-top:12px">💧 ' + T('eau') + ' : <b>' + eau + '</b>' + (c ? ' / ' + c.eau : '') + ' ' + T('verres') + '</p><div class="ligne"><button class="btn sec" data-eau="-1">−</button><button class="btn" data-eau="1">+ 1</button></div></div>';
    h += '<div class="carte"><h3>' + T('repas') + '</h3>' + (rep.length ? rep.map(function (x, i) { return '<div class="exo"><div class="txt"><b>' + esc(x.n) + '</b><small>' + x.k + ' ' + T('kcal') + ' · ' + x.p + ' g</small></div><button class="btn sec" data-suppr="' + i + '" style="flex:none;min-height:40px;padding:4px 12px">×</button></div>'; }).join('') : '<p class="doux">—</p>') + '</div>';
    h += '<h2>' + T('ajRepas') + '</h2><div class="puces">' + ALI.map(function (a, i) { return '<button data-ali="' + i + '">' + esc(repli() === 'fr' ? a[0] : a[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="carte"><h3>' + T('autre') + '</h3><div class="grille"><div><label class="lab" for="a-n">' + T('nom') + '</label><input class="champ" id="a-n"></div><div><label class="lab" for="a-k">' + T('kcal') + '</label><input class="champ" id="a-k" type="number" inputmode="numeric"></div><div><label class="lab" for="a-p">' + T('prot') + '</label><input class="champ" id="a-p" type="number" inputmode="numeric"></div></div><button class="btn" data-act="aliment" style="margin-top:10px">' + T('ajouter') + '</button></div><p class="doux">' + T('approx') + '</p>';
    return h;
  }

  /* Coach */
  var BASE = [
    [/douleur|mal |blessure|pain|hurt|injur/, { fr: 'Arrêtez l’exercice qui fait mal. Une douleur vive, qui dure ou qui gonfle doit être vue par un médecin ou un kinésithérapeute. Une courbature (muscle sensible 1 à 3 jours après) est normale : bougez doucement et reprenez quand elle diminue.', en: 'Stop the exercise that hurts. Sharp, lasting or swollen pain should be checked by a doctor or physiotherapist. Soreness 1 to 3 days after training is normal: move gently and resume as it fades.' }],
    [/courbature|sore/, { fr: 'Les courbatures sont normales au début. Dormez bien, buvez de l’eau, marchez un peu. Elles diminuent après 2 ou 3 semaines d’entraînement régulier.', en: 'Soreness is normal at first. Sleep well, drink water, walk a little. It fades after 2 or 3 weeks of regular training.' }],
    [/prot[eé]in/, { fr: 'Pour progresser, visez des protéines à chaque repas : œufs, haricots, poisson, poulet, lait, arachides. L’onglet Nutrition vous montre un repère pour la journée.', en: 'To progress, include protein at every meal: eggs, beans, fish, chicken, milk, peanuts. The Nutrition tab shows a daily guide.' }],
    [/maigrir|perdre|poids|graisse|ventre|lose|fat|belly|weight/, { fr: 'On perd du poids surtout par l’alimentation : moins de sucres et de boissons sucrées, plus de légumes et de protéines. Le sport aide à garder le muscle. On ne choisit pas l’endroit où l’on perd (le ventre part avec le reste). Visez une perte lente et régulière.', en: 'Weight loss comes mostly from food: fewer sugars and sweet drinks, more vegetables and protein. Training keeps your muscle. You cannot choose where fat goes (belly fat goes with the rest). Aim for slow, steady loss.' }],
    [/muscle|masse|grossir|gain|bulk/, { fr: 'Pour prendre du muscle : entraînez chaque muscle 2 fois par semaine, ajoutez un peu de charge ou de répétitions quand c’est facile (Makasi vous le propose), mangez assez et dormez 7 à 9 heures.', en: 'To build muscle: train each muscle twice a week, add a little weight or reps when it gets easy (Makasi suggests it), eat enough and sleep 7 to 9 hours.' }],
    [/repos|r[eé]cup|dormir|sommeil|rest|recover|sleep/, { fr: 'Laissez 48 heures à un muscle avant de le retravailler fort. La carte de récupération (onglet Aujourd’hui) montre ce qui est prêt. Le sommeil est votre meilleur allié.', en: 'Give a muscle 48 hours before training it hard again. The recovery map (Today tab) shows what is ready. Sleep is your best ally.' }],
    [/[ée]chauff|warm/, { fr: 'Échauffement de 5 minutes : marche rapide ou jumping jacks, cercles de bras et de hanches, puis une série légère du premier exercice.', en: '5-minute warm-up: brisk walk or jumping jacks, arm and hip circles, then a light set of your first exercise.' }],
    [/d[ée]butant|commencer|begin|start/, { fr: 'Pour bien commencer : 2 à 3 séances par semaine, des mouvements simples bien faits, et la régularité avant l’intensité. Notez chaque séance : voir vos progrès motive.', en: 'To start well: 2 to 3 workouts a week, simple moves done well, consistency before intensity. Log every workout: seeing progress keeps you going.' }],
    [/aujourd|today|faire|quoi|what/, null],
    [/remplac|swap|pas de mat|no equip/, { fr: 'Pendant une séance, touchez « Remplacer » sous un exercice : Makasi propose un mouvement pour le même muscle avec votre matériel.', en: 'During a workout, tap “Swap” under an exercise: Makasi suggests a move for the same muscle with your equipment.' }],
    [/eau|boire|water|drink/, { fr: 'Buvez régulièrement, un peu plus quand il fait chaud et pendant le sport. L’onglet Nutrition compte vos verres.', en: 'Drink regularly, a bit more when it is hot and during exercise. The Nutrition tab counts your glasses.' }]
  ];
  function repondre(q) {
    q = q.toLowerCase();
    for (var i = 0; i < BASE.length; i++) if (BASE[i][0].test(q)) {
      if (!BASE[i][1]) { var j = S.plan && S.plan.jours[S.prochain % S.plan.jours.length]; return j ? T('seanceJour') + ' : ' + titreJour(j) + ' — ' + ( j.exos.map(function (x) { return PAR_ID[x.id] ? nomEx(PAR_ID[x.id]) : ''; }).join(', ') + '.') : T('commencerTxt'); }
      return BASE[i][1][S.lang] || BASE[i][1][repli()];
    }
    return repli() === 'fr' ? 'Je n’ai pas encore de réponse précise à cette question. Essayez une des suggestions ci-dessous, ou écrivez-nous à ' + C.CONTACT + '.' : 'I do not have a precise answer yet. Try one of the suggestions below, or write to ' + C.CONTACT + '.';
  }
  function vCoach() {
    var sug = X('sug') || (repli() === 'fr' ? ['Que faire aujourd’hui ?', 'Combien de protéines ?', 'J’ai des courbatures', 'Comment perdre du ventre ?', 'Comment m’échauffer ?'] : ['What should I do today?', 'How much protein?', 'I am sore', 'How to lose belly fat?', 'How to warm up?']);
    var h = '<h1>' + T('coach') + '</h1>';
    if (!premium()) return h + verrou();
    h += '<p class="doux">' + T('coachIntro') + (C.COACH_URL ? '' : ' ' + T('coachIA')) + '</p><div class="chat" id="chat">' + S.coach.slice(-20).map(function (m) { return '<div class="bulle' + (m.moi ? ' moi' : '') + '">' + esc(m.t) + '</div>'; }).join('') + '</div>' +
      '<div class="puces" style="margin:12px 0">' + sug.map(function (s, i) { return '<button data-sug="' + esc(s) + '" data-sug-i="' + i + '">' + esc(s) + '</button>'; }).join('') + '</div>' +
      '<form id="f-coach" class="ligne"><input class="champ" id="c-q" placeholder="' + T('ecrire') + '" autocomplete="off"><button class="btn" style="flex:none">' + T('envoyer') + '</button></form>' +
      '<p class="doux" style="margin-top:8px">⚠️ ' + T('avert').split('. ').slice(0, 2).join('. ') + '.</p>';
    return h;
  }
  function demander(q, ref) {
    if (!q) return; S.coach.push({ moi: 1, t: q });
    function fini(t) { S.coach.push({ t: t }); sauver(); rendre(); var c = $('chat'); try { c.lastElementChild.scrollIntoView({ block: "end" }); } catch (e) { } }
    if (C.COACH_URL) {
      fini('…'); S.coach.pop();
      if (!S.appareil) { S.appareil = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); sauver(); }
      fetch(C.COACH_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: q, lang: S.lang, profil: S.profil, historique: S.coach.slice(-8), code: S.code || '', appareil: S.appareil }) })
        .then(function (r) { return r.json(); }).then(function (d) {
          fini(d.reponse || (d.quota ? T(d.quota === 'tous' ? 'quotaTous' : 'quotaVous') + ' ' : '') + repondre(ref || q));
        }).catch(function () { fini(repondre(ref || q)); });
    } else fini(repondre(ref || q));
  }

  /* Offres */
  var CHOIX = 'annuel';
  function lancementEnCours() { if (!C.LANCEMENT) return true; var d = new Date(C.LANCEMENT + 'T00:00:00'); d.setMonth(d.getMonth() + 6); return Date.now() < d.getTime(); }
  function finLancement() { if (!C.LANCEMENT) return ''; var d = new Date(C.LANCEMENT + 'T00:00:00'); d.setMonth(d.getMonth() + 6); return d.toLocaleDateString(S.lang); }
  function vOffres() {
    var lanc = lancementEnCours(), P = (lanc ? C.PRIX : C.PRIX_APRES) || {};
    return '<h1>' + T('premium') + '</h1><p>' + T('premiumT') + '</p><p class="doux">' + T('gratuitT') + '</p>' +
      '<button class="offre" data-offre="annuel" aria-pressed="' + (CHOIX === 'annuel') + '"><b>' + T('annuel') + '</b><span class="badge">' + esc(P.economie) + '</span><br>' + esc(P.annuel) + ' ' + T('parAn') + ' <span class="doux">(' + T('soit') + ' ' + esc(P.annuelParMois) + ' ' + T('parMois') + ')</span></button>' +
      '<button class="offre" data-offre="mensuel" aria-pressed="' + (CHOIX === 'mensuel') + '"><b>' + T('mensuel') + '</b><br>' + esc(P.mensuel) + ' ' + T('parMois') + '</button>' +
      (lanc ? '<div class="bandeau">🎁 <span><b>' + T('lancement') + '</b> ' + T('lancementT') + (finLancement() ? ' ' + T('jusqua') + ' ' + finLancement() + '.' : '') + '</span></div>' : '') +
      (C.BOUTIQUE ? '' : '<label class="lab" for="o-mail">' + T('courriel') + '</label><input class="champ" id="o-mail" type="email" autocomplete="email" value="' + esc(S.mail || '') + '">') +
      '<button class="btn plein gros" data-act="payer" style="margin-top:12px">' + (C.BOUTIQUE ? T('moisGratuit') : T('payerWeb')) + '</button><p class="doux" style="text-align:center">✓ ' + T(C.BOUTIQUE ? 'garanties' : 'garantiesWeb') + '</p><div id="p-res"></div>' +
      '<details class="carte"><summary>' + T('jaiCode') + '</summary><input class="champ" id="o-code" placeholder="MK1.…" autocomplete="off" spellcheck="false"><button class="btn sec" data-act="code" style="margin-top:8px">' + T('activer') + '</button><div id="c-res"></div></details>' +
      (abonne() ? '<p class="bandeau">✓ ' + T('premium') + ' : ' + new Date(S.abo.jusqu).toLocaleDateString(S.lang) + '</p>' : S.debut ? '<p class="doux">⏳ ' + joursEssai() + ' ' + T('joursRestants') + '</p>' : '');
  }

  /* Paiement Paddle (programme de paiement APSA) et codes d'activation MK1 */
  function b64u(t) { return Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)), function (c) { return c.charCodeAt(0); }); }
  function verifierCode(code) {
    var m = /^MK1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(String(code || '').trim());
    if (!m || !window.crypto || !crypto.subtle || !C.CLE_PUBLIQUE) return Promise.resolve(null);
    return crypto.subtle.importKey('jwk', C.CLE_PUBLIQUE, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
      .then(function (k) { return crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, b64u(m[2]), new TextEncoder().encode(m[1])); })
      .then(function (ok) {
        if (!ok) return null; var p = JSON.parse(new TextDecoder().decode(b64u(m[1])));
        return p.a === 'makasi' && /^\d{4}-\d{2}-\d{2}$/.test(p.d) ? { fin: p.d, formule: p.f || '' } : null;
      }).catch(function () { return null; });
  }
  function activerCode(code) {
    return verifierCode(code).then(function (l) {
      if (!l) return false;
      S.code = String(code).trim(); S.abo = { type: l.formule, jusqu: new Date(l.fin + 'T23:59:59').getTime() }; sauver(); return true;
    });
  }
  if (S.code) verifierCode(S.code).then(function (l) { if (!l) { S.abo = null; sauver(); } });
  function payer() {
    var box = $('p-res'), mail = ($('o-mail') && $('o-mail').value.trim()) || '';
    if (C.BOUTIQUE) { box.innerHTML = '<p class="bandeau">' + T('bientot') + '</p>'; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { box.innerHTML = '<p class="bandeau alerte">' + T('courrielKo') + '</p>'; return; }
    S.mail = mail; sauver();
    var ferme = function (msg) { box.innerHTML = '<p class="bandeau alerte">' + esc(msg || T('bientot')) + ' ' + T('ecrireCode') + '</p>'; };
    if (!C.API) { ferme(); return; }
    box.innerHTML = '<p class="doux">' + T('ouverture') + '</p>';
    var idx = CHOIX === 'annuel' ? 0 : 1;
    fetch(C.API + 'moyens?app=makasi').then(function (r) { return r.json(); }).then(function (m) {
      if ((m.moyens || []).indexOf('paddle') < 0) throw new Error('');
      return fetch(C.API + 'payer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ app: 'makasi', formule: idx, structure: mail, nom: mail, moyen: 'paddle' }) });
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok || !d.ref) throw new Error(d.erreur || ''); return d; }); }).then(function (d) {
      if (d.url) window.open(d.url, '_blank', 'noopener');
      box.innerHTML = '<p class="bandeau">' + T('pageOuverte') + '</p>';
      var k = 0;
      (function attendre() {
        if (++k > 150) return;
        setTimeout(function () {
          fetch(C.API + 'statut/' + d.ref).then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (s) {
            if (s.statut === 'echec') { ferme(T('echec')); return; }
            if (!s.code) { attendre(); return; }
            activerCode(s.code).then(function (ok) {
              if (!ok) { attendre(); return; }
              rendre(); var b = $('p-res');
              if (b) b.innerHTML = '<div class="bandeau">✓ ' + T('merci') + ' ' + new Date(S.abo.jusqu).toLocaleDateString(S.lang) + '. ' + T('gardeCode') + '<br><code style="word-break:break-all">' + esc(s.code) + '</code></div>';
            });
          });
        }, 4000);
      })();
    }).catch(function (e) { ferme(e && e.message); });
  }
  // Retour depuis la page de paiement (…/?paiement=<ref>) : récupère le code.
  try {
    var refRetour = new URLSearchParams(location.search).get('paiement');
    if (refRetour && /^[0-9a-f-]{36}$/.test(refRetour) && C.API) fetch(C.API + 'statut/' + refRetour).then(function (r) { return r.json(); }).then(function (s) { if (s.code) activerCode(s.code).then(function (ok) { if (ok) rendre(); }); }).catch(function () { });
  } catch (e) { }

  /* Aide, contact, menu */
  function vAide() {
    return '<h1>' + T('aide') + '</h1><div class="carte contact"><a href="' + C.SITE + '" target="_blank" rel="noopener"><img src="logo-apsa.png" alt="APSA" style="max-width:260px;width:100%"></a>' +
      '<p>✉️ <a href="mailto:' + C.CONTACT + '">' + C.CONTACT + '</a><br>🌐 <a href="' + C.SITE + '" target="_blank" rel="noopener">www.apsasante.com</a></p><img class="qr" src="qr-apsasante.png" alt="QR code www.apsasante.com"><p class="doux">' + T('qr') + '</p></div>' +
      '<div class="carte"><h3>' + T('contactT') + '</h3><form id="f-contact"><label class="lab" for="ct-nom">' + T('nom') + '</label><input class="champ" id="ct-nom">' +
      '<label class="lab" for="ct-msg">' + T('message') + '</label><textarea class="champ" id="ct-msg" rows="4"></textarea><button class="btn" style="margin-top:10px">✉️ ' + T('envoyerMail') + '</button></form><p class="doux">' + T('mailManuel') + ' ' + C.CONTACT + '</p></div>' +
      '<div class="carte"><h3>' + T('installer') + '</h3><p class="doux">' + T('installT') + '</p><button class="btn" data-act="installer" id="b-install"' + (INST ? '' : ' hidden') + '>' + T('installer') + '</button></div>' +
      '<a class="btn sec plein" href="guide/Guide-utilisation-Makasi.pdf" target="_blank" rel="noopener">📄 ' + T('guide') + '</a>' +
      '<a class="btn sec plein" href="confidentialite.html" target="_blank" rel="noopener" style="margin-top:10px">🔒 ' + T('confid') + '</a>' +
      (S.profil ? '' : '<button class="btn plein" data-go="bienvenue" style="margin-top:10px">← ' + T('retour') + '</button>');
  }
  function menu() {
    dialogue('<h2 style="margin-top:0">' + T('menu') + '</h2><div class="grille">' +
      (S.profil ? '<button class="choix" data-go="depart" data-fermer="1"><b>' + T('profil') + '</b></button><button class="choix" data-go="offres" data-fermer="1"><b>' + T('abonnement') + '</b></button>' : '') +
      '<button class="choix" data-go="aide" data-fermer="1"><b>' + T('aide') + '</b><span>' + T('installer') + ' · ' + T('guide') + '</span></button></div>' +
      (C.APERCU ? '<h3 style="margin-top:18px">' + T('apercu') + '</h3><div class="outils"><button data-test="fin" data-fermer="1">' + T('simFin') + '</button><button data-test="abo" data-fermer="1">' + T('simAbo') + '</button><button data-test="raz">' + T('raz') + '</button></div>' : '') +
      '<button class="btn sec plein" data-fermer="1" style="margin-top:16px">' + T('fermer') + '</button>');
  }
  function dialogue(html) { $('dlg-corps').innerHTML = html; $('dlg').hidden = false; }
  function fermer() { $('dlg').hidden = true; }

  /* ---------- Événements ---------- */
  function apres() {
    var q = $('f-q'); if (q) q.oninput = function () { FIL.q = q.value; $('liste-ex').innerHTML = listeEx(); };
    var lu = $('f-lu'); if (lu) lu.onchange = function () { Q.lu = lu.checked; rendre(); };
    var fc = $('f-coach'); if (fc) fc.onsubmit = function (ev) { ev.preventDefault(); demander($('c-q').value.trim()); };
    var ct = $('f-contact'); if (ct) ct.onsubmit = function (ev) {
      ev.preventDefault(); var b = 'Nom : ' + $('ct-nom').value + '\n\n' + $('ct-msg').value;
      location.href = 'mailto:' + C.CONTACT + '?subject=' + encodeURIComponent('Makasi : message') + '&body=' + encodeURIComponent(b);
    };
  }
  document.addEventListener('input', function (ev) {
    var t = ev.target; if (!t.dataset.s || !S.encours) return; var a = t.dataset.s.split(','), r = S.encours.exos[+a[0]].series[+a[1]];
    r[a[2]] = t.value; sauver();
  });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button,a[data-go]'); if (!b) return; var d = b.dataset;
    if (d.fermer) fermer();
    if (d.lang && LX.noms[d.lang]) { S.lang = d.lang; sauver(); rendre(); return; }
    if (d.ajout) FIL.m = FIL.m;
    if (d.nav) { aller(d.nav); return; }
    if (d.go) { ev.preventDefault(); if (d.go === 'depart') Q = null; aller(d.go); return; }
    if (d.q) {
      var v = isNaN(+d.v) ? d.v : +d.v;
      if (d.multi) { var l = Q.p[d.q], i = l.indexOf(v); if (i >= 0) l.splice(i, 1); else l.push(v); } else Q.p[d.q] = v;
      rendre(); return;
    }
    if (d.qNav) {
      lireQ5();
      if (+d.qNav > 0 && Q.e === 6) { S.profil = Q.p; if (!S.debut) S.debut = Date.now(); creerPlan(); Q = null; aller('accueil'); return; }
      Q.e += +d.qNav; rendre(); return;
    }
    if (d.act === 'demarrer') { nouvelleSeance(S.plan.jours[S.prochain % S.plan.jours.length]); return; }
    if (d.act === 'libre') { nouvelleSeance(null); aller('exercices'); return; }
    if (d.act === 'refaire') { if (!premium() && S.plan) { aller('offres'); return; } Q = null; aller('depart'); return; }
    if (d.act === 'terminer') { terminer(); return; }
    if (d.act === 'abandon') { dialogue('<p>' + T('annuler') + ' ?</p><div class="ligne"><button class="btn sec" data-fermer="1">' + T('non') + '</button><button class="btn" data-act="abandon2" data-fermer="1">' + T('oui') + '</button></div>'); return; }
    if (d.act === 'abandon2') { S.encours = null; clearInterval(MINU); $('minuteur').hidden = true; sauver(); aller('accueil'); return; }
    if (d.ok) {
      var a = d.ok.split(','), x = S.encours.exos[+a[0]], r = x.series[+a[1]];
      r.kg = $('kg-' + a[0] + '-' + a[1]).value; r.r = $('r-' + a[0] + '-' + a[1]).value; r.ok = !r.ok; sauver(); rendre();
      if (r.ok) minuteur(x.repos);
      return;
    }
    if (d.serie) { var xs = S.encours.exos[+d.serie], last = xs.series[xs.series.length - 1] || { r: 10, kg: '' }; xs.series.push({ r: last.r, kg: last.kg, ok: false }); sauver(); rendre(); return; }
    if (d.retire) { S.encours.exos.splice(+d.retire, 1); sauver(); rendre(); return; }
    if (d.rempl) {
      var ix = +d.rempl, l2 = remplacant(S.encours.exos[ix].id);
      dialogue('<h2 style="margin-top:0">⇄ ' + T('remplacer') + '</h2>' + (l2.map(function (e) { return '<div class="exo">' + vign(e) + '<div class="txt"><b>' + esc(nomEx(e)) + '</b><small>' + eqn(e.eq) + '</small></div><button class="btn" data-choix-rempl="' + ix + ',' + e.id + '" data-fermer="1" style="flex:none">✓</button></div>'; }).join('') || '<p>—</p>') + '<button class="btn sec plein" data-fermer="1">' + T('fermer') + '</button>');
      return;
    }
    if (d.choixRempl) { var c = d.choixRempl.split(','), old = S.encours.exos[+c[0]]; S.encours.exos.splice(+c[0], 1); ajouterExo(c[1], { s: old.series.length, r: old.cible, rep: old.repos }); S.encours.exos.splice(+c[0], 0, S.encours.exos.pop()); sauver(); rendre(); return; }
    if (d.voir) { aller('exo', d.voir); return; }
    if (d.ajoute) { ajouterExo(d.ajoute, null); sauver(); aller('seance'); return; }
    if (d.fm != null) { FIL.m = d.fm; rendre(); return; }
    if (d.fe != null) { FIL.eq = d.fe; rendre(); return; }
    if (d.act === 'mesure') {
      var m = { d: auj() }; ['poids', 'taille', 'bras'].forEach(function (k) { var v = parseFloat($('m-' + k).value); if (v > 0) m[k] = v; });
      if (m.poids || m.taille || m.bras) { S.mesures.push(m); if (m.poids) S.profil.poids = m.poids; sauver(); rendre(); }
      return;
    }
    if (d.eau) { var j = auj(); S.eau[j] = Math.max(0, (S.eau[j] || 0) + +d.eau); sauver(); rendre(); return; }
    if (d.ali) { var al = ALI[+d.ali], k = auj(); (S.repas[k] = S.repas[k] || []).push({ n: repli() === 'fr' ? al[0] : al[1], k: al[2], p: al[3] }); sauver(); rendre(); return; }
    if (d.act === 'aliment') { var n = $('a-n').value.trim(); if (!n) return; var k2 = auj(); (S.repas[k2] = S.repas[k2] || []).push({ n: n, k: parseInt($('a-k').value, 10) || 0, p: parseInt($('a-p').value, 10) || 0 }); sauver(); rendre(); return; }
    if (d.suppr) { S.repas[auj()].splice(+d.suppr, 1); sauver(); rendre(); return; }
    if (d.sug) { var REF = repli() === 'fr' ? ['Que faire aujourd’hui ?', 'Combien de protéines ?', 'J’ai des courbatures', 'Comment perdre du ventre ?', 'Comment m’échauffer ?'] : ['What should I do today?', 'How much protein?', 'I am sore', 'How to lose belly fat?', 'How to warm up?'];
      demander(d.sug, REF[+d.sugI]); return; }
    if (d.offre) { CHOIX = d.offre; rendre(); return; }
    if (d.act === 'payer') { payer(); return; }
    if (d.act === 'code') { var cv = $('o-code').value; activerCode(cv).then(function (ok) { if (ok) rendre(); else $('c-res').innerHTML = '<p class="bandeau alerte">' + T('codeKo') + '</p>'; }); return; }
    if (d.test === 'fin') { S.debut = Date.now() - ((C.ESSAI_JOURS || 14) + 1) * JOUR; S.abo = null; sauver(); rendre(); return; }
    if (d.test === 'abo') { S.abo = { type: 'annuel', jusqu: Date.now() + 365 * JOUR }; sauver(); rendre(); return; }
    if (d.test === 'raz') { dialogue('<p>' + T('raz') + ' ?</p><div class="ligne"><button class="btn sec" data-fermer="1">' + T('non') + '</button><button class="btn" data-test="raz2" data-fermer="1">' + T('oui') + '</button></div>'); return; }
    if (d.test === 'raz2') { var lg = S.lang; S = { lang: lg, seances: [], mesures: [], repas: {}, eau: {}, coach: [] }; sauver(); VUE = 'bienvenue'; rendre(); return; }
    if (d.act === 'installer' && INST) { INST.prompt(); INST = null; return; }
  });
  $('dlg').addEventListener('click', function (ev) { if (ev.target.id === 'dlg') fermer(); });
  $('b-menu').onclick = menu;
  $('b-langue').onclick = function () {
    dialogue('<h2 style="margin-top:0">🌐 ' + T('langue') + '</h2><div class="grille">' + Object.keys(LX.noms).map(function (l) {
      return '<button class="choix" data-lang="' + l + '" data-fermer="1" aria-pressed="' + (l === S.lang) + '" lang="' + l + '"><b>' + esc(LX.noms[l]) + '</b></button>';
    }).join('') + '</div>');
  };

  /* ---------- Installation (PWA) ---------- */
  var INST = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); INST = e; var b = $('b-install'); if (b) b.hidden = false; });
  try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () { }); } catch (e) { }

  VUE = S.encours ? 'seance' : /[?&]commencer=1/.test(location.search) && !S.profil ? 'depart' : 'accueil';
  rendre();
})();
