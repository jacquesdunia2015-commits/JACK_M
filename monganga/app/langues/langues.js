/* Monganga — système des langues.
   AJOUTER UNE LANGUE sans refaire l'application :
   1. copier langues/en.js en langues/xx.js (xx = code de la langue, ex. rw pour kinyarwanda) ;
   2. traduire ce qui est entre guillemets (tout ce qui manque reste en français) ;
   3. ajouter une ligne <script src="langues/xx.js"></script> dans index.html et le fichier dans sw.js.
   Les termes médicaux de chaque langue DOIVENT être relus par des soignants de langue maternelle.
   reco : code de reconnaissance de la voix dans le navigateur (null si la langue n'est pas reconnue)
   voix : code de la voix de lecture (synthèse vocale), si le téléphone en a une */
"use strict";
window.MG_LANG = window.MG_LANG || {};
window.MG_LANG.fr = {
  nom: "Français", statut: "Langue de référence", reco: "fr-FR", voix: "fr-FR",
  ui: {
    nav_accueil: "Accueil", nav_consult: "Consultation", nav_dossiers: "Dossiers", nav_biblio: "Maladies", nav_reglages: "Réglages", verrouiller: "Verrouiller",
    continuer: "Continuer", valider: "Valider", oui: "Oui", non: "Non", nsp: "Je ne sais pas", aucun_signe: "Aucun de ces signes",
    t_qui: "Qui consulte ?", t_danger: "Signes de danger", danger_intro: "Avant tout, la personne a-t-elle un de ces signes en ce moment ? Cochez tout ce qui est vrai.",
    t_corps: "Où avez-vous mal ?", corps_intro: "Touchez l'endroit qui fait mal sur le dessin. Vous pouvez toucher plusieurs endroits. Touchez la tête pour l'agrandir.",
    de_face: "De face", de_dos: "De dos", agrandir_tete: "Agrandir la tête", agrandir_ventre: "Agrandir le ventre",
    t_problemes: "Qu'est-ce qui ne va pas ?", choisir_problemes: "Choisissez un ou plusieurs problèmes, ou dites-le avec votre voix.",
    parler: "🎤 Dire ce qui ne va pas", images: "Choisir avec des images",
    t_questions: "Quelques questions", questions_intro: "Répondez pour la personne malade. Si vous ne savez pas, choisissez « Je ne sais pas ».", questions_enfant: "Répondez pour l'enfant malade. Si vous ne savez pas, choisissez « Je ne sais pas ».",
    t_mesures: "Mesures", voir_pistes: "Voir les pistes", t_pistes: "Pistes possibles", pas_diagnostic: "Ce ne sont pas des diagnostics. Ce sont des pistes à vérifier par un soignant, avec un examen et parfois des tests.",
    t_que_faire: "Que faire maintenant ?", ecouter: "🔊 Écouter",
    voix_titre: "Dites ce qui ne va pas", voix_intro: "Appuyez sur le micro et parlez normalement : où vous avez mal, depuis quand, ce que vous ressentez. Vous pouvez aussi écrire.",
    voix_parler: "🎤 Appuyer pour parler", voix_ecoute: "J'écoute… parlez maintenant", voix_comprendre: "Comprendre", voix_compris: "Voici ce que j'ai compris. Décochez ce qui est faux.",
    voix_relire: "🔊 Me relire ce que j'ai compris", voix_confirmer: "C'est juste, continuer", voix_rien: "Je n'ai rien reconnu. Essayez avec d'autres mots, ou choisissez avec les images.",
    voix_indispo: "La reconnaissance de la voix n'est pas disponible pour cette langue sur ce téléphone. Écrivez, ou choisissez avec les images.",
    voix_lu: "J'ai compris :"
  },
  /* Lexique pour comprendre une plainte dite ou écrite (sans accents, en minuscules).
     Chaque ligne : [ [expressions], constat ]. Le français est aussi utilisé pour toutes les
     langues, car on mélange souvent les langues en parlant. */
  lexique: [
    [["fievre", "corps chaud", "j'ai chaud", "temperature", "chaleur dans le corps"], "fievre_declaree"],
    [["frisson", "je tremble", "tremble de froid"], "frissons"],
    [["transpire la nuit", "sueurs la nuit", "sueurs nocturnes", "mouille les draps"], "sueurs_nocturnes"],
    [["transpir", "sueur"], "sueurs"],
    [["mal a la tete", "mal de tete", "maux de tete", "la tete tape", "tete qui tape", "tete me fait mal", "cephal", "migraine"], "cephalees"],
    [["tousse", "toux"], "toux"],
    [["crache du sang", "sang dans les crachats"], "crachat_sang"],
    [["crachat", "glaire", "je crache"], "crachats"],
    [["respire mal", "mal a respirer", "du mal a respirer", "essouffl", "souffle court", "etouffe", "difficulte a respirer"], "diff_resp"],
    [["siffle", "sifflement"], "sifflement"],
    [["nez qui coule", "nez coule", "nez bouche", "rhume", "enrhum"], "nez_coule"],
    [["mal a la gorge", "gorge fait mal", "mal de gorge"], "mal_gorge"],
    [["diarrh", "selles liquides", "ventre qui coule", "la courante"], "diarrhee"],
    [["sang dans les selles", "selles avec du sang", "caca avec du sang"], "diarrhee_sang"],
    [["eau de riz"], "diarrhee_eau_riz"],
    [["vomi", "vomir", "vomiss"], "vomissements"],
    [["mal au ventre", "ventre fait mal", "douleur au ventre", "mal de ventre", "douleur abdominale"], "douleur_abdo"],
    [["estomac", "creux de l'estomac"], "douleur_epigastre"],
    [["brulure d'estomac", "brule dans l'estomac", "acidite", "aigreur"], "brulure_estomac"],
    [["en bas a droite", "fosse iliaque droite"], "douleur_fid"],
    [["bas du ventre", "bas-ventre"], "douleur_pelvienne"],
    [["poitrine", "thorax"], "douleur_thorax"],
    [["serre la poitrine", "poitrine serre", "comme un etau", "poids sur la poitrine"], "douleur_thoracique_serrement"],
    [["coeur bat vite", "palpitation", "coeur qui bat fort"], "palpitations"],
    [["vertige", "tete qui tourne", "la tete tourne", "etourdi"], "vertiges"],
    [["fatigu", "faible", "sans force", "pas de force"], "fatigue"],
    [["pale", "palit", "manque de sang"], "paleur"],
    [["yeux jaunes", "peau jaune", "jaunisse"], "ictere"],
    [["urine foncee", "urines foncees", "urine comme du coca", "urine couleur the", "urine rouge"], "urines_foncees"],
    [["brule en urinant", "brulure en urinant", "pipi brule", "mal en urinant", "ca brule quand j'urine"], "brulure_mictionnelle"],
    [["urine souvent", "pipi souvent", "envie d'uriner souvent"], "mictions_frequentes"],
    [["mal aux reins", "mal au rein", "mal au bas du dos", "lombes"], "douleur_lombaire"],
    [["coule du penis", "ecoulement du penis", "chaude-pisse", "chaude pisse", "pus au penis"], "ecoulement_uretral"],
    [["pertes blanches", "pertes vaginales", "ecoulement vaginal", "pertes qui sentent"], "ecoulement_vaginal"],
    [["saigne par le vagin", "saignement vaginal", "saigne en bas"], "saignement_vaginal"],
    [["retard de regles", "pas eu mes regles", "regles en retard", "pas vu mes regles"], "retard_regles"],
    [["bouton", "tache sur la peau", "taches sur la peau", "eruption"], "eruption"],
    [["boutons avec de l'eau", "boutons avec liquide", "cloques", "vesicule"], "eruption_vesicules"],
    [["demange", "gratte", "prurit", "ca me gratte"], "demangeaisons"],
    [["plaie", "blessure", "blesse"], "plaie"],
    [["mal a l'oreille", "oreille fait mal", "mal aux oreilles"], "otalgie"],
    [["pus dans l'oreille", "oreille coule"], "ecoulement_oreille"],
    [["yeux rouges", "oeil rouge", "oeil rouges"], "yeux_rouges"],
    [["convuls", "il tombe et tremble", "secousse", "crise d'epilepsie"], "convulsions"],
    [["nuque raide", "cou raide"], "raideur_nuque"],
    [["confus", "delire", "dit n'importe quoi", "ne reconnait plus"], "confusion"],
    [["toujours soif", "beaucoup soif", "soif tout le temps"], "soif_intense"],
    [["urine beaucoup", "pipi beaucoup", "urine la nuit"], "urines_abondantes"],
    [["maigri", "perdu du poids", "amaigr"], "perte_poids"],
    [["pieds gonfles", "jambes gonflees", "pieds enfles", "jambes enflees"], "oedemes_jambes"],
    [["articulation", "mal aux os", "courbature", "mal aux genoux"], "douleur_articulaire"],
    [["plus d'appetit", "pas faim", "ne mange plus", "pas d'appetit"], "perte_appetit"],
    [["constip", "pas de selles"], "constipation"],
    [["triste", "deprim", "sans espoir", "envie de rien"], "tristesse_2sem"],
    [["ne dors pas", "dors mal", "insomnie", "pas de sommeil"], "troubles_sommeil"],
    [["saigne du nez", "gencives qui saignent", "sang dans les urines"], "saignements"],
    [["paralys", "cote faible", "ne peut plus bouger le bras", "bouche de travers"], "faiblesse_un_cote"],
    [["parle mal", "ne peut plus parler", "parole bizarre"], "trouble_parole"],
    [["vue trouble", "voit flou", "voit mal"], "vision_trouble"],
    [["plaques blanches dans la bouche", "muguet"], "muguet"]
  ]
};
window.MG_LANGUE = "fr";
window.MG_T = function (k) { const L = window.MG_LANG[window.MG_LANGUE] || {}; return (L.ui && L.ui[k]) || window.MG_LANG.fr.ui[k] || k; };
window.MG_NORM = function (t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'").replace(/\s+/g, " "); };
/* Comprendre une plainte : renvoie la liste des constats reconnus */
window.MG_COMPRENDRE = function (texte, code) {
  const t = " " + window.MG_NORM(texte) + " ", trouves = [];
  const lex = (window.MG_LANG.fr.lexique || []).concat(code && code !== "fr" && window.MG_LANG[code] ? (window.MG_LANG[code].lexique || []) : []);
  for (const [exprs, k] of lex) {
    if (trouves.includes(k)) continue;
    for (const e of exprs) { const n = window.MG_NORM(e); if (n && t.includes(n)) { trouves.push(k); break; } }
  }
  /* Durées : « depuis 3 semaines », « for 10 days », « siku 10 », « wiki 3 » */
  const mots = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, dix: 10, quinze: 15, one: 1, two: 2, three: 3, four: 4, five: 5, ten: 10, moja: 1, mbili: 2, tatu: 3, nne: 4, tano: 5 };
  let jours = 0; const re = /(\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|dix|quinze|one|two|three|four|five|ten)\s*(jours?|semaines?|mois|days?|weeks?|months?)|(siku|wiki|mwezi|miezi)\s*(\d+|moja|mbili|tatu|nne|tano)/g; let m;
  while ((m = re.exec(t))) { const n = m[1] ? (mots[m[1]] || +m[1]) : (mots[m[4]] || +m[4]); const u = m[2] || m[3]; const j = /^(sem|week|wiki)/.test(u) ? n * 7 : /^(mois|month|mwezi|miezi)/.test(u) ? n * 30 : n; jours = Math.max(jours, j); }
  if (jours > 14 && trouves.includes("toux") && !trouves.includes("toux_plus2sem")) trouves.push("toux_plus2sem");
  if (jours > 7 && trouves.includes("fievre_declaree") && !trouves.includes("fievre_plus7j")) trouves.push("fievre_plus7j");
  if (jours > 14 && trouves.includes("diarrhee") && !trouves.includes("diarrhee_chronique")) trouves.push("diarrhee_chronique");
  return trouves;
};
