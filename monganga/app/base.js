/* Monganga — base de connaissances médicales (PROTOTYPE).
   Contenu provisoire rédigé par APSA à partir des références de l'OMS (PCIME, paludisme,
   HEARTS, AWaRe) et des pratiques de soins de santé primaires en RD Congo.
   TOUT ce fichier doit être relu, corrigé et signé par le comité scientifique
   (médecins, pharmacien, infirmier) avant toute utilisation réelle auprès de malades.
   Les poids (points) servent seulement à classer les hypothèses : ce ne sont pas des
   probabilités validées. */
"use strict";
window.MG_BASE = (function () {

  /* ---------- Tranches d'âge ---------- */
  // nn : moins de 2 mois · enf : 2 à 59 mois · grand : 5 à 14 ans · adulte : 15 à 59 ans · age : 60 ans et plus
  function tranche(ageMois) {
    if (ageMois < 2) return "nn";
    if (ageMois < 60) return "enf";
    if (ageMois < 180) return "grand";
    if (ageMois < 720) return "adulte";
    return "age";
  }

  /* ---------- Niveaux d'urgence (5 niveaux) ---------- */
  const URGENCES = {
    1: { nom: "Urgence : tout de suite", couleur: "#b3261e", patient: "Allez TOUT DE SUITE à l'hôpital ou au centre de santé le plus proche. Ne restez pas seul : faites-vous accompagner.", pro: "Stabiliser, donner le traitement avant transfert, référer immédiatement." },
    2: { nom: "Aujourd'hui à l'hôpital", couleur: "#d9480f", patient: "Allez aujourd'hui même à l'hôpital (hôpital général de référence).", pro: "Prise en charge ou référence le jour même." },
    3: { nom: "Centre de santé dans les 24 heures", couleur: "#e88f1c", patient: "Allez au centre de santé dans les 24 heures pour un examen et des tests.", pro: "Examen et tests rapides aujourd'hui ou demain." },
    4: { nom: "Consultation à prévoir", couleur: "#2b6cb0", patient: "Prenez rendez-vous avec un soignant dans les prochains jours.", pro: "Consultation programmée, suivi." },
    5: { nom: "Soins à la maison", couleur: "#0c7a4e", patient: "Vous pouvez vous soigner à la maison, en surveillant les signes qui doivent faire consulter.", pro: "Conseils, soins à domicile, revoir si pas d'amélioration." }
  };

  /* ---------- Signes de danger (vérifiés en premier) ---------- */
  const DANGERS = {
    nn: [
      ["nn_tete", "Le bébé ne tète plus ou ne boit plus"],
      ["nn_conv", "Le bébé a eu des convulsions (secousses, raideur)"],
      ["nn_resp", "Le bébé respire très vite, ou avec difficulté (le bas de la poitrine se creuse)"],
      ["nn_temp", "Le bébé est très chaud, ou au contraire froid au toucher"],
      ["nn_mou", "Le bébé ne bouge que si on le stimule, ou ne bouge plus du tout"],
      ["nn_jaune", "Les paumes des mains ou la plante des pieds sont jaunes"],
      ["nn_ombilic", "Le nombril est rouge, gonflé ou coule du pus"]
    ],
    enf: [
      ["e_boire", "L'enfant ne peut pas boire ni téter du tout"],
      ["e_vomit", "L'enfant vomit tout ce qu'il prend"],
      ["e_conv", "L'enfant a eu des convulsions pendant cette maladie"],
      ["e_letha", "L'enfant est très endormi, difficile à réveiller, ou inconscient"],
      ["e_tirage", "Le bas de la poitrine se creuse quand l'enfant respire (tirage)"],
      ["e_stridor", "L'enfant fait un bruit aigu en respirant au repos (stridor)"]
    ],
    adulte: [
      ["a_thorax", "Forte douleur ou serrement dans la poitrine"],
      ["a_resp", "Très grande difficulté à respirer, ou lèvres bleues"],
      ["a_avc", "Paralysie d'un côté du corps, visage qui tombe, ou parole troublée, d'apparition soudaine"],
      ["a_conscience", "Confusion, perte de connaissance ou convulsions"],
      ["a_saign", "Saignement abondant qui ne s'arrête pas"],
      ["a_nuque", "Fièvre avec raideur de la nuque"],
      ["a_deshyd", "Ne peut plus boire, n'urine presque plus, très faible (déshydratation sévère)"],
      ["a_sang", "Vomit du sang ou selles noires comme du goudron"],
      ["a_suicide", "Pense à se faire du mal ou à mettre fin à sa vie"]
    ],
    grossesse: [
      ["g_saign", "Saignement par le vagin"],
      ["g_conv", "Convulsions"],
      ["g_tete", "Maux de tête très forts avec vision trouble"],
      ["g_fievre", "Forte fièvre, très faible"],
      ["g_ventre", "Forte douleur au ventre"],
      ["g_eaux", "Perte des eaux (liquide qui coule) avant le terme"],
      ["g_bebe", "Le bébé bouge beaucoup moins ou ne bouge plus"]
    ]
  };

  /* ---------- Zones de la silhouette ---------- */
  // f : constats ajoutés au dossier quand la zone est touchée
  const ZONES = {
    tete: { nom: "Tête", med: "Région crânienne", f: ["cephalees"] },
    front: { nom: "Front", med: "Région frontale", f: ["cephalees"] },
    tempe_d: { nom: "Tempe droite", med: "Région temporale droite", f: ["cephalees"] },
    tempe_g: { nom: "Tempe gauche", med: "Région temporale gauche", f: ["cephalees"] },
    oeil_d: { nom: "Œil droit", med: "Œil droit", f: ["douleur_oeil"] },
    oeil_g: { nom: "Œil gauche", med: "Œil gauche", f: ["douleur_oeil"] },
    oreille_d: { nom: "Oreille droite", med: "Oreille droite", f: ["otalgie"] },
    oreille_g: { nom: "Oreille gauche", med: "Oreille gauche", f: ["otalgie"] },
    nez: { nom: "Nez et sinus", med: "Région nasale et sinus", f: ["douleur_sinus"] },
    bouche: { nom: "Bouche et dents", med: "Cavité buccale", f: ["douleur_bouche"] },
    machoire: { nom: "Mâchoire", med: "Région mandibulaire", f: ["douleur_machoire"] },
    gorge: { nom: "Gorge", med: "Région cervicale antérieure (pharynx)", f: ["mal_gorge"] },
    nuque: { nom: "Nuque", med: "Région cervicale postérieure", f: ["douleur_nuque"] },
    epaule_d: { nom: "Épaule droite", med: "Épaule droite", f: ["douleur_articulaire"] },
    epaule_g: { nom: "Épaule gauche", med: "Épaule gauche", f: ["douleur_articulaire"] },
    poitrine_d: { nom: "Poitrine, côté droit", med: "Hémithorax droit", f: ["douleur_thorax"] },
    poitrine_c: { nom: "Milieu de la poitrine", med: "Région rétrosternale", f: ["douleur_thorax"] },
    poitrine_g: { nom: "Poitrine, côté gauche", med: "Hémithorax gauche (région précordiale)", f: ["douleur_thorax"] },
    hypocondre_d: { nom: "Haut du ventre à droite, sous les côtes", med: "Hypocondre droit", f: ["douleur_abdo", "douleur_hypocondre_droit"] },
    epigastre: { nom: "Creux de l'estomac", med: "Épigastre", f: ["douleur_abdo", "douleur_epigastre"] },
    hypocondre_g: { nom: "Haut du ventre à gauche, sous les côtes", med: "Hypocondre gauche", f: ["douleur_abdo"] },
    flanc_d: { nom: "Côté droit du ventre", med: "Flanc droit", f: ["douleur_abdo"] },
    ombilic: { nom: "Autour du nombril", med: "Région ombilicale (péri-ombilicale)", f: ["douleur_abdo"] },
    flanc_g: { nom: "Côté gauche du ventre", med: "Flanc gauche", f: ["douleur_abdo"] },
    fid: { nom: "Bas du ventre à droite", med: "Fosse iliaque droite", f: ["douleur_abdo", "douleur_fid"] },
    hypogastre: { nom: "Bas du ventre, au milieu", med: "Hypogastre (région sus-pubienne)", f: ["douleur_abdo", "douleur_pelvienne"] },
    fig: { nom: "Bas du ventre à gauche", med: "Fosse iliaque gauche", f: ["douleur_abdo"] },
    genital: { nom: "Parties intimes", med: "Région génitale et périnée", f: ["douleur_genitale"] },
    bras_d: { nom: "Bras droit", med: "Bras droit", f: ["douleur_membre"] },
    bras_g: { nom: "Bras gauche", med: "Bras gauche", f: ["douleur_membre", "douleur_bras_gauche"] },
    coude_d: { nom: "Coude droit", med: "Coude droit", f: ["douleur_articulaire"] },
    coude_g: { nom: "Coude gauche", med: "Coude gauche", f: ["douleur_articulaire"] },
    avantbras_d: { nom: "Avant-bras droit", med: "Avant-bras droit", f: ["douleur_membre"] },
    avantbras_g: { nom: "Avant-bras gauche", med: "Avant-bras gauche", f: ["douleur_membre"] },
    main_d: { nom: "Main et poignet droits", med: "Main et poignet droits", f: ["douleur_articulaire"] },
    main_g: { nom: "Main et poignet gauches", med: "Main et poignet gauches", f: ["douleur_articulaire"] },
    cuisse_d: { nom: "Cuisse droite", med: "Cuisse droite", f: ["douleur_membre"] },
    cuisse_g: { nom: "Cuisse gauche", med: "Cuisse gauche", f: ["douleur_membre"] },
    genou_d: { nom: "Genou droit", med: "Genou droit", f: ["douleur_articulaire"] },
    genou_g: { nom: "Genou gauche", med: "Genou gauche", f: ["douleur_articulaire"] },
    jambe_d: { nom: "Jambe droite", med: "Jambe droite", f: ["douleur_membre"] },
    jambe_g: { nom: "Jambe gauche", med: "Jambe gauche", f: ["douleur_membre"] },
    pied_d: { nom: "Pied et cheville droits", med: "Pied et cheville droits", f: ["douleur_articulaire"] },
    pied_g: { nom: "Pied et cheville gauches", med: "Pied et cheville gauches", f: ["douleur_articulaire"] },
    dos_haut_d: { nom: "Haut du dos, côté droit", med: "Région dorsale droite", f: ["douleur_dos"] },
    dos_haut_g: { nom: "Haut du dos, côté gauche", med: "Région dorsale gauche", f: ["douleur_dos"] },
    lombe_d: { nom: "Bas du dos à droite (rein droit)", med: "Fosse lombaire droite", f: ["douleur_lombaire"] },
    lombe_g: { nom: "Bas du dos à gauche (rein gauche)", med: "Fosse lombaire gauche", f: ["douleur_lombaire"] },
    sacrum: { nom: "Bas du dos, au milieu", med: "Région lombo-sacrée", f: ["douleur_dos"] },
    fesse_d: { nom: "Fesse droite", med: "Région fessière droite", f: ["douleur_membre"] },
    fesse_g: { nom: "Fesse gauche", med: "Région fessière gauche", f: ["douleur_membre"] }
  };

  const TYPES_DOULEUR = ["Brûlure", "Piqûre", "Coup de poignard", "Serrement ou pression", "Crampe", "Battement", "Lourdeur", "Autre"];
  const AGGRAVE = ["Le mouvement", "Les repas", "Respirer ou tousser", "L'effort", "Uriner", "La position couchée", "Rien de particulier"];
  const LOCAUX = ["Gonflement", "Rougeur", "Chaleur", "Plaie", "Démangeaison", "Écoulement"];

  /* ---------- Constats (questions posées) ---------- */
  // q : question au patient · p : libellé médical (version soignants)
  const F = {
    fievre_declaree: { q: "Avez-vous de la fièvre (corps chaud) ?", p: "Fièvre rapportée" },
    frissons: { q: "Avez-vous des frissons (vous tremblez de froid) ?", p: "Frissons" },
    sueurs: { q: "Transpirez-vous beaucoup ?", p: "Sueurs" },
    fievre_plus7j: { q: "La fièvre dure-t-elle depuis plus de 7 jours ?", p: "Fièvre prolongée (> 7 jours)" },
    cephalees: { q: "Avez-vous mal à la tête ?", p: "Céphalées" },
    cephalee_intense: { q: "Est-ce le pire mal de tête de votre vie, ou très fort ?", p: "Céphalée intense" },
    raideur_nuque: { q: "La nuque est-elle raide (impossible de pencher la tête en avant) ?", p: "Raideur de nuque" },
    confusion: { q: "La personne est-elle confuse, agitée ou dit-elle des choses bizarres ?", p: "Confusion, troubles de la conscience" },
    convulsions: { q: "Y a-t-il eu des convulsions (secousses, raideur, perte de connaissance) ?", p: "Convulsions" },
    convulsions_recurrentes: { q: "Les convulsions reviennent-elles plusieurs fois, même sans fièvre ?", p: "Crises convulsives récurrentes apyrétiques" },
    vision_trouble: { q: "La vue est-elle trouble ou voyez-vous des points lumineux ?", p: "Troubles visuels" },
    vertiges: { q: "Avez-vous des vertiges ou l'impression de vous évanouir ?", p: "Vertiges, lipothymie" },
    faiblesse_un_cote: { q: "Un bras, une jambe ou un côté du visage est-il soudain faible ou paralysé ?", p: "Déficit moteur unilatéral" },
    trouble_parole: { q: "La parole est-elle soudain difficile ou incompréhensible ?", p: "Trouble du langage" },
    toux: { q: "Toussez-vous ?", p: "Toux" },
    toux_plus2sem: { q: "La toux dure-t-elle depuis plus de 2 semaines ?", p: "Toux > 2 semaines" },
    crachats: { q: "Crachez-vous (crachats jaunes ou verts) ?", p: "Expectorations purulentes" },
    crachat_sang: { q: "Crachez-vous du sang ?", p: "Hémoptysie" },
    diff_resp: { q: "Avez-vous du mal à respirer, ou êtes-vous essoufflé au repos ?", p: "Dyspnée" },
    sifflement: { q: "Entendez-vous un sifflement quand vous respirez ?", p: "Sibilants (sifflement)" },
    asthme_antecedent: { q: "Avez-vous déjà eu des crises d'asthme ?", p: "Antécédent d'asthme" },
    nez_coule: { q: "Le nez coule-t-il ou est-il bouché ?", p: "Rhinorrhée, obstruction nasale" },
    mal_gorge: { q: "Avez-vous mal à la gorge ?", p: "Odynophagie" },
    ganglions: { q: "Sentez-vous des boules (ganglions) au cou, aux aisselles ou à l'aine ?", p: "Adénopathies" },
    sueurs_nocturnes: { q: "Transpirez-vous beaucoup la nuit au point de mouiller les draps ?", p: "Sueurs nocturnes" },
    perte_poids: { q: "Avez-vous maigri sans le vouloir ces dernières semaines ?", p: "Amaigrissement" },
    contact_tb: { q: "Vivez-vous avec une personne qui a la tuberculose ?", p: "Contact tuberculeux" },
    douleur_thorax: { q: "Avez-vous mal à la poitrine ?", p: "Douleur thoracique" },
    douleur_thoracique_serrement: { q: "La douleur de la poitrine serre-t-elle comme un étau ?", p: "Douleur thoracique constrictive" },
    douleur_bras_gauche: { q: "La douleur va-t-elle vers le bras gauche, le cou ou la mâchoire ?", p: "Irradiation au bras gauche / mâchoire" },
    palpitations: { q: "Sentez-vous votre cœur battre très vite ou de façon irrégulière ?", p: "Palpitations" },
    essoufflement_effort: { q: "Êtes-vous essoufflé au moindre effort (marcher, monter) ?", p: "Dyspnée d'effort" },
    orthopnee: { q: "Êtes-vous obligé de dormir assis ou avec plusieurs oreillers pour respirer ?", p: "Orthopnée" },
    oedemes_jambes: { q: "Les pieds ou les jambes sont-ils gonflés ?", p: "Œdèmes des membres inférieurs" },
    diarrhee: { q: "Avez-vous la diarrhée (au moins 3 selles liquides par jour) ?", p: "Diarrhée" },
    diarrhee_sang: { q: "Y a-t-il du sang dans les selles ?", p: "Diarrhée sanglante" },
    diarrhee_eau_riz: { q: "Les selles sont-elles très abondantes et liquides comme de l'eau de riz ?", p: "Selles « eau de riz »" },
    diarrhee_chronique: { q: "La diarrhée dure-t-elle depuis plus de 14 jours ?", p: "Diarrhée persistante (> 14 jours)" },
    vomissements: { q: "Vomissez-vous ?", p: "Vomissements" },
    deshydratation_signes: { q: "Yeux enfoncés, soif intense, ou la peau du ventre pincée revient lentement ?", p: "Signes de déshydratation" },
    douleur_abdo: { q: "Avez-vous mal au ventre ?", p: "Douleur abdominale" },
    douleur_migration: { q: "La douleur a-t-elle commencé autour du nombril puis est descendue en bas à droite ?", p: "Douleur péri-ombilicale migrant en FID" },
    perte_appetit: { q: "Avez-vous perdu l'appétit ?", p: "Anorexie" },
    brulure_estomac: { q: "Avez-vous des brûlures dans l'estomac ou qui remontent ?", p: "Pyrosis, épigastralgies" },
    douleur_repas: { q: "La douleur du ventre change-t-elle avec les repas ?", p: "Douleur rythmée par les repas" },
    vomit_sang: { q: "Avez-vous vomi du sang ou eu des selles noires ?", p: "Hématémèse / méléna" },
    constipation: { q: "Êtes-vous constipé ?", p: "Constipation" },
    ictere: { q: "Le blanc des yeux ou la peau sont-ils jaunes ?", p: "Ictère" },
    urines_foncees: { q: "Les urines sont-elles très foncées (couleur thé ou coca) ?", p: "Urines foncées" },
    vers_selles: { q: "Avez-vous vu des vers dans les selles ?", p: "Vers visibles dans les selles" },
    demangeaison_anale: { q: "Avez-vous des démangeaisons à l'anus, surtout la nuit ?", p: "Prurit anal" },
    brulure_mictionnelle: { q: "Avez-vous des brûlures en urinant ?", p: "Brûlures mictionnelles" },
    mictions_frequentes: { q: "Urinez-vous très souvent, par petites quantités ?", p: "Pollakiurie" },
    urines_troubles: { q: "Les urines sont-elles troubles ou sentent-elles mauvais ?", p: "Urines troubles" },
    douleur_lombaire: { q: "Avez-vous mal dans le bas du dos, sur le côté (au niveau des reins) ?", p: "Douleur lombaire" },
    ecoulement_uretral: { q: "Un liquide (pus) coule-t-il du pénis ?", p: "Écoulement urétral" },
    ecoulement_vaginal: { q: "Avez-vous des pertes vaginales anormales (couleur, odeur) ?", p: "Leucorrhées anormales" },
    ulcere_genital: { q: "Avez-vous une plaie ou des boutons sur les parties intimes ?", p: "Ulcération génitale" },
    douleur_pelvienne: { q: "Avez-vous mal dans le bas du ventre ?", p: "Douleur pelvienne" },
    retard_regles: { q: "Avez-vous un retard de règles ?", p: "Aménorrhée / retard de règles" },
    saignement_vaginal: { q: "Saignez-vous par le vagin en dehors des règles ?", p: "Métrorragies" },
    eruption: { q: "Avez-vous des boutons ou des taches sur la peau ?", p: "Éruption cutanée" },
    eruption_generalisee: { q: "Les taches rouges couvrent-elles tout le corps (en commençant par le visage) ?", p: "Éruption maculo-papuleuse généralisée" },
    eruption_vesicules: { q: "Les boutons contiennent-ils du liquide ou forment-ils des croûtes ?", p: "Éruption vésiculeuse / pustuleuse" },
    demangeaisons: { q: "La peau vous démange-t-elle ?", p: "Prurit" },
    demangeaison_nuit: { q: "Les démangeaisons sont-elles plus fortes la nuit ?", p: "Prurit à recrudescence nocturne" },
    proches_demangeaisons: { q: "D'autres personnes de la maison ont-elles aussi des démangeaisons ?", p: "Prurit familial" },
    plaie: { q: "Avez-vous une plaie ou une blessure ?", p: "Plaie" },
    rougeur_chaude_gonflee: { q: "Y a-t-il une zone rouge, chaude, gonflée et douloureuse sur la peau ?", p: "Placard inflammatoire / abcès" },
    contact_mpox: { q: "Avez-vous été en contact avec une personne qui a la variole simienne (Mpox) ?", p: "Contact Mpox" },
    otalgie: { q: "Avez-vous mal à l'oreille ?", p: "Otalgie" },
    ecoulement_oreille: { q: "Du pus coule-t-il de l'oreille ?", p: "Otorrhée" },
    yeux_rouges: { q: "Les yeux sont-ils rouges ?", p: "Œil rouge" },
    yeux_pus: { q: "Les yeux collent-ils ou coulent-ils du pus ?", p: "Sécrétions oculaires purulentes" },
    fatigue: { q: "Êtes-vous très fatigué ?", p: "Asthénie" },
    paleur: { q: "Les paumes des mains, les lèvres ou l'intérieur des paupières sont-ils pâles ?", p: "Pâleur palmaire et conjonctivale" },
    soif_intense: { q: "Avez-vous toujours très soif ?", p: "Polydipsie" },
    urines_abondantes: { q: "Urinez-vous beaucoup, y compris la nuit ?", p: "Polyurie" },
    douleur_articulaire: { q: "Avez-vous mal aux articulations ou aux os ?", p: "Arthralgies, douleurs osseuses" },
    drepano_connu: { q: "La personne a-t-elle la drépanocytose (SS) ?", p: "Drépanocytose connue" },
    saignements: { q: "Saignez-vous du nez, des gencives, ou avez-vous du sang dans les urines ou les vomissements ?", p: "Syndrome hémorragique" },
    contact_ebola: { q: "Avez-vous été en contact avec un malade d'Ebola, ou un mort suspect, ces 21 derniers jours ?", p: "Contact Ebola (21 jours)" },
    zone_cholera: { q: "Y a-t-il des cas de choléra dans votre quartier en ce moment ?", p: "Épidémie de choléra dans la zone" },
    vih_connu: { q: "La personne vit-elle avec le VIH ?", p: "Infection VIH connue" },
    muguet: { q: "Y a-t-il des plaques blanches dans la bouche ?", p: "Candidose buccale" },
    oedemes_visage: { q: "Le visage ou les mains sont-ils gonflés ?", p: "Œdèmes du visage et des mains" },
    tristesse_2sem: { q: "Vous sentez-vous triste ou sans espoir presque tous les jours depuis 2 semaines ?", p: "Humeur dépressive > 2 semaines" },
    perte_interet: { q: "Avez-vous perdu le goût ou le plaisir de faire les choses ?", p: "Anhédonie" },
    troubles_sommeil: { q: "Dormez-vous très mal ?", p: "Troubles du sommeil" },
    douleur_oeil: { q: "Avez-vous mal à l'œil ?", p: "Douleur oculaire" },
    douleur_sinus: { q: "Avez-vous mal au visage, au-dessus ou à côté du nez ?", p: "Douleur sinusienne" },
    douleur_bouche: { q: "Avez-vous mal aux dents ou dans la bouche ?", p: "Douleur buccodentaire" },
    douleur_machoire: { q: "Avez-vous mal à la mâchoire ?", p: "Douleur mandibulaire" },
    douleur_nuque: { q: "Avez-vous mal à la nuque ?", p: "Cervicalgie" },
    douleur_dos: { q: "Avez-vous mal au dos ?", p: "Rachialgie" },
    douleur_membre: { q: "Avez-vous mal à un membre ?", p: "Douleur d'un membre" },
    douleur_genitale: { q: "Avez-vous mal aux parties intimes ?", p: "Douleur génitale" },
    douleur_hypocondre_droit: { q: "Avez-vous mal sous les côtes à droite ?", p: "Douleur de l'hypocondre droit" },
    douleur_epigastre: { q: "Avez-vous mal au creux de l'estomac ?", p: "Épigastralgie" },
    douleur_fid: { q: "Avez-vous mal en bas du ventre à droite ?", p: "Douleur de la fosse iliaque droite" },
    // constats calculés à partir des mesures (pas posés comme questions)
    fievre: { p: "Fièvre mesurée (≥ 37,5 °C)", calc: true },
    fievre_elevee: { p: "Fièvre élevée (≥ 39 °C)", calc: true },
    hypothermie: { p: "Hypothermie (< 35,5 °C)", calc: true },
    resp_rapide: { p: "Respiration rapide pour l'âge", calc: true },
    spo2_bas: { p: "Saturation en oxygène < 90 %", calc: true },
    ta_elevee: { p: "Tension artérielle ≥ 140/90", calc: true },
    ta_tres_elevee: { p: "Tension artérielle ≥ 180/110", calc: true },
    hyperglycemie: { p: "Glycémie élevée", calc: true },
    hypoglycemie: { p: "Glycémie basse (< 0,7 g/L)", calc: true },
    pb_rouge: { p: "Périmètre brachial < 115 mm (malnutrition aiguë sévère)", calc: true },
    pb_jaune: { p: "Périmètre brachial 115 à 124 mm (malnutrition aiguë modérée)", calc: true },
    tirage: { p: "Tirage sous-costal", calc: true },
    stridor: { p: "Stridor au repos", calc: true },
    enceinte: { p: "Grossesse en cours", calc: true }
  };

  /* ---------- Motifs de consultation ---------- */
  const MOTIFS = [
    { id: "fievre", nom: "Fièvre, corps chaud", q: ["fievre_declaree", "frissons", "sueurs", "fievre_plus7j", "cephalees", "vomissements", "douleur_articulaire", "eruption_generalisee", "raideur_nuque", "confusion", "ictere", "urines_foncees", "saignements", "contact_ebola"] },
    { id: "resp", nom: "Toux, difficulté à respirer", q: ["toux", "toux_plus2sem", "crachats", "crachat_sang", "diff_resp", "sifflement", "asthme_antecedent", "nez_coule", "fievre_declaree", "sueurs_nocturnes", "perte_poids", "contact_tb", "douleur_thorax"] },
    { id: "orl", nom: "Gorge, nez, oreilles", q: ["mal_gorge", "nez_coule", "toux", "ganglions", "fievre_declaree", "otalgie", "ecoulement_oreille"] },
    { id: "diarrhee", nom: "Diarrhée, vomissements", q: ["diarrhee", "diarrhee_sang", "diarrhee_eau_riz", "diarrhee_chronique", "vomissements", "deshydratation_signes", "douleur_abdo", "fievre_declaree", "zone_cholera", "vers_selles"] },
    { id: "ventre", nom: "Mal au ventre", q: ["douleur_abdo", "douleur_migration", "vomissements", "perte_appetit", "fievre_declaree", "brulure_estomac", "douleur_repas", "vomit_sang", "constipation", "diarrhee", "ictere", "vers_selles", "demangeaison_anale", "retard_regles", "saignement_vaginal"] },
    { id: "tete", nom: "Mal de tête, vertiges", q: ["cephalees", "cephalee_intense", "fievre_declaree", "raideur_nuque", "vision_trouble", "vertiges", "confusion", "faiblesse_un_cote", "trouble_parole", "vomissements"] },
    { id: "poitrine", nom: "Douleur de poitrine, cœur", q: ["douleur_thorax", "douleur_thoracique_serrement", "douleur_bras_gauche", "sueurs", "diff_resp", "palpitations", "essoufflement_effort", "orthopnee", "oedemes_jambes", "toux"] },
    { id: "uro", nom: "Urines, parties intimes", q: ["brulure_mictionnelle", "mictions_frequentes", "urines_troubles", "douleur_lombaire", "fievre_declaree", "frissons", "ecoulement_uretral", "ecoulement_vaginal", "ulcere_genital", "douleur_pelvienne", "demangeaisons"] },
    { id: "peau", nom: "Peau, boutons, plaies", q: ["eruption", "eruption_generalisee", "eruption_vesicules", "demangeaisons", "demangeaison_nuit", "proches_demangeaisons", "plaie", "rougeur_chaude_gonflee", "ganglions", "fievre_declaree", "yeux_rouges", "contact_mpox"] },
    { id: "yeux", nom: "Yeux", q: ["yeux_rouges", "yeux_pus", "douleur_oeil", "vision_trouble", "demangeaisons"] },
    { id: "fatigue", nom: "Fatigue, pâleur, maigreur", q: ["fatigue", "paleur", "essoufflement_effort", "palpitations", "vertiges", "soif_intense", "urines_abondantes", "perte_poids", "sueurs_nocturnes", "oedemes_jambes", "drepano_connu", "muguet", "diarrhee_chronique"] },
    { id: "articulations", nom: "Douleurs des os et des articulations", q: ["douleur_articulaire", "drepano_connu", "fievre_declaree", "paleur", "ictere", "rougeur_chaude_gonflee"] },
    { id: "convulsions", nom: "Convulsions, perte de connaissance", q: ["convulsions", "convulsions_recurrentes", "fievre_declaree", "raideur_nuque", "confusion", "cephalee_intense"] },
    { id: "grossesse", nom: "Problème pendant la grossesse", q: ["saignement_vaginal", "cephalee_intense", "vision_trouble", "oedemes_visage", "douleur_abdo", "fievre_declaree", "brulure_mictionnelle", "vomissements"], grossesse: true },
    { id: "humeur", nom: "Tristesse, stress, sommeil", q: ["tristesse_2sem", "perte_interet", "troubles_sommeil", "fatigue"] }
  ];

  /* ---------- Examens ---------- */
  // niveau : 1 test rapide au centre de santé · 2 laboratoire · 3 imagerie ou hôpital ; cout : $ à $$$
  const EXAMENS = {
    tdr_palu: { nom: "Test de diagnostic rapide (TDR) du paludisme", niveau: 1, cout: "$", pourquoi: "Confirmer ou écarter le paludisme avant tout traitement antipaludique.", type: "choix", options: { pos: "Positif", neg: "Négatif" }, effets: { pos: { palu_simple: 5, palu_grave: 2.5 }, neg: { palu_simple: -6, palu_grave: -4 } } },
    ge: { nom: "Goutte épaisse (microscopie)", niveau: 2, cout: "$", pourquoi: "Voir et compter les parasites du paludisme.", type: "choix", options: { pos: "Parasites présents", neg: "Négative" }, effets: { pos: { palu_simple: 5, palu_grave: 2.5 }, neg: { palu_simple: -5, palu_grave: -3 } } },
    hb: { nom: "Hémoglobine (NFS ou test rapide)", niveau: 1, cout: "$", pourquoi: "Rechercher une anémie et mesurer sa gravité.", type: "nombre", unite: "g/dL" },
    gb: { nom: "Globules blancs (NFS)", niveau: 2, cout: "$$", pourquoi: "Orienter vers une infection bactérienne.", type: "nombre", unite: "/mm³" },
    crp: { nom: "CRP (protéine C réactive)", niveau: 1, cout: "$", pourquoi: "Aider à distinguer une infection bactérienne d'une infection virale (évite des antibiotiques inutiles).", type: "nombre", unite: "mg/L" },
    glycemie: { nom: "Glycémie capillaire", niveau: 1, cout: "$", pourquoi: "Rechercher un diabète, une hypoglycémie ou une hyperglycémie.", type: "nombre", unite: "g/L" },
    bandelette: { nom: "Bandelette urinaire", niveau: 1, cout: "$", pourquoi: "Rechercher une infection urinaire, des protéines (grossesse) ou du sucre.", type: "multi", options: { nitrites: "Nitrites positifs", leuco: "Leucocytes positifs", prot: "Protéines ++ ou plus", glucose: "Glucose positif", sang: "Sang positif" } },
    ecbu: { nom: "Examen des urines au laboratoire (ECBU)", niveau: 2, cout: "$$", pourquoi: "Confirmer une infection urinaire et choisir l'antibiotique.", type: "choix", options: { pos: "Infection confirmée", neg: "Normal" }, effets: { pos: { cystite: 4, pyelonephrite: 3 }, neg: { cystite: -4, pyelonephrite: -3 } } },
    test_grossesse: { nom: "Test de grossesse", niveau: 1, cout: "$", pourquoi: "Savoir s'il y a une grossesse (avant certains médicaments, ou si douleur du bas-ventre).", type: "choix", options: { pos: "Positif", neg: "Négatif" }, effets: { pos: { geu: 3 }, neg: { geu: -8 } } },
    vih: { nom: "Test de dépistage du VIH", niveau: 1, cout: "$", pourquoi: "Dépister l'infection à VIH (avec conseil et accord de la personne).", type: "choix", options: { pos: "Réactif (à confirmer)", neg: "Non réactif" }, effets: { pos: { vih: 6, tuberculose: 1.5 }, neg: { vih: -6 } } },
    syphilis: { nom: "Test rapide de la syphilis", niveau: 1, cout: "$", pourquoi: "Rechercher une syphilis (plaie génitale, grossesse).", type: "choix", options: { pos: "Positif", neg: "Négatif" }, effets: { pos: { ulcere_genital: 3 }, neg: {} } },
    hepatite_b: { nom: "Test rapide de l'hépatite B (AgHBs)", niveau: 1, cout: "$", pourquoi: "Rechercher une hépatite B.", type: "choix", options: { pos: "Positif", neg: "Négatif" }, effets: { pos: { hepatite: 4 }, neg: { hepatite: -1 } } },
    genexpert: { nom: "GeneXpert (recherche de tuberculose dans les crachats)", niveau: 2, cout: "$", pourquoi: "Confirmer la tuberculose et la résistance à la rifampicine.", type: "choix", options: { pos: "Tuberculose détectée", neg: "Non détectée" }, effets: { pos: { tuberculose: 7 }, neg: { tuberculose: -3 } } },
    hemoculture: { nom: "Hémoculture", niveau: 3, cout: "$$$", pourquoi: "Confirmer une fièvre typhoïde ou une infection du sang.", type: "choix", options: { typhi: "Salmonella Typhi", autre: "Autre germe", neg: "Négative" }, effets: { typhi: { typhoide: 7 }, autre: {}, neg: { typhoide: -2 } } },
    widal: { nom: "Test de Widal", niveau: 2, cout: "$", pourquoi: "ATTENTION : test peu fiable, beaucoup de faux positifs. Ne jamais l'utiliser seul pour décider d'un traitement.", type: "choix", options: { pos: "Positif", neg: "Négatif" }, effets: { pos: { typhoide: 0.5 }, neg: { typhoide: -0.5 } } },
    selles: { nom: "Examen des selles", niveau: 2, cout: "$", pourquoi: "Rechercher des parasites ou des amibes.", type: "choix", options: { pos: "Œufs ou parasites vus", neg: "Normal" }, effets: { pos: { helminthiase: 4 }, neg: { helminthiase: -1 } } },
    transaminases: { nom: "Transaminases (bilan du foie)", niveau: 2, cout: "$$", pourquoi: "Rechercher une atteinte du foie.", type: "choix", options: { hautes: "Élevées", normales: "Normales" }, effets: { hautes: { hepatite: 3 }, normales: { hepatite: -2 } } },
    creatinine: { nom: "Créatinine (bilan des reins)", niveau: 2, cout: "$$", pourquoi: "Vérifier les reins (hypertension, diabète, avant certains médicaments).", type: "choix", options: { haute: "Élevée", normale: "Normale" }, effets: { haute: {}, normale: {} } },
    radio_thorax: { nom: "Radiographie du thorax", niveau: 3, cout: "$$", pourquoi: "Voir une pneumonie, une tuberculose, un liquide autour du poumon ou un gros cœur.", type: "choix", options: { opacite: "Opacité (foyer)", cavite: "Cavité ou images de tuberculose", coeur: "Gros cœur", normale: "Normale" }, effets: { opacite: { pneumonie: 3, pneumonie_grave: 1 }, cavite: { tuberculose: 4 }, coeur: { insuffisance_cardiaque: 4 }, normale: { pneumonie: -2, tuberculose: -1 } } },
    echo_abdo: { nom: "Échographie abdominale et pelvienne", niveau: 3, cout: "$$", pourquoi: "Voir une appendicite, une grossesse extra-utérine, un liquide dans le ventre, le foie, les reins.", type: "choix", options: { geu: "Masse à côté de l'utérus ou sang dans le ventre", appendice: "Appendice inflammé", normale: "Normale" }, effets: { geu: { geu: 5 }, appendice: { appendicite: 5 }, normale: { appendicite: -1, geu: -2 } } },
    ecg: { nom: "Électrocardiogramme (ECG)", niveau: 3, cout: "$$", pourquoi: "Rechercher un infarctus ou un trouble du rythme du cœur.", type: "choix", options: { ischemie: "Signes d'infarctus ou d'ischémie", normal: "Normal" }, effets: { ischemie: { coronarien: 5 }, normal: { coronarien: -1 } } },
    pl: { nom: "Ponction lombaire (à l'hôpital)", niveau: 3, cout: "$$", pourquoi: "Confirmer une méningite.", type: "choix", options: { trouble: "Liquide trouble ou anormal", clair: "Liquide clair et normal" }, effets: { trouble: { meningite: 6 }, clair: { meningite: -3 } } },
    pb: { nom: "Périmètre brachial (enfant de 6 à 59 mois)", niveau: 1, cout: "Gratuit", pourquoi: "Dépister la malnutrition aiguë avec le ruban.", type: "info" },
    spo2: { nom: "Saturation en oxygène (oxymètre de pouls)", niveau: 1, cout: "Gratuit", pourquoi: "Rechercher un manque d'oxygène (pneumonie grave).", type: "info" },
    ta: { nom: "Tension artérielle (deux mesures)", niveau: 1, cout: "Gratuit", pourquoi: "Rechercher une hypertension ou une pré-éclampsie.", type: "info" }
  };

  /* ---------- Médicaments (version soignants uniquement) ---------- */
  // dose(p) reçoit { poids, ageMois, enceinte } et renvoie { texte, alerte?, bloque? }
  function arr(x, pas) { return Math.round(x / pas) * pas; }
  const MEDS = {
    al: { nom: "Artéméther-luméfantrine 20/120 mg (comprimés)", classe: "antipaludique", dose: p => {
      if (!p.poids) return { bloque: true, texte: "Poids nécessaire pour calculer la dose." };
      if (p.poids < 5) return { bloque: true, texte: "Moins de 5 kg : pas de dose standard, référer." };
      const n = p.poids < 15 ? 1 : p.poids < 25 ? 2 : p.poids < 35 ? 3 : 4;
      return { texte: n + " comprimé(s) par prise : à H0, H8, puis matin et soir le 2e et le 3e jour (6 prises au total), avec un repas ou du lait.", alerte: p.enceinte ? "Grossesse : vérifier le trimestre et suivre les directives nationales du PNLP." : null };
    } },
    artesunate_rectal: { nom: "Artésunate rectal (traitement avant transfert, enfant de moins de 6 ans)", classe: "antipaludique", dose: p => {
      if (p.ageMois >= 72) return { bloque: true, texte: "Réservé aux enfants de moins de 6 ans : utiliser l'artésunate injectable." };
      if (p.ageMois < 2) return { bloque: true, texte: "Moins de 2 mois : référer sans délai." };
      const mg = p.ageMois < 36 ? 100 : 200;
      return { texte: mg + " mg par voie rectale en une seule fois, puis transfert IMMÉDIAT vers l'hôpital." };
    } },
    artesunate_inj: { nom: "Artésunate injectable (IV ou IM)", classe: "antipaludique", dose: p => {
      if (!p.poids) return { bloque: true, texte: "Poids nécessaire pour calculer la dose." };
      const mgkg = p.poids < 20 ? 3 : 2.4; const mg = arr(p.poids * mgkg, 1);
      return { texte: mg + " mg (" + mgkg + " mg/kg) à H0, H12 et H24, puis une fois par jour jusqu'à ce que la voie orale soit possible ; relais par un traitement oral complet." };
    } },
    paracetamol: { nom: "Paracétamol", classe: "antalgique", dose: p => {
      if (!p.poids) return { bloque: true, texte: "Poids nécessaire pour calculer la dose." };
      if (p.poids >= 50) return { texte: "1 g (2 comprimés de 500 mg) par prise, toutes les 6 heures si besoin, sans dépasser 4 g (8 comprimés) par 24 heures." };
      if (p.poids >= 33) return { texte: "500 mg (1 comprimé de 500 mg) par prise, toutes les 6 heures si besoin, sans dépasser 4 prises par 24 heures." };
      const mg = arr(p.poids * 15, 10), ml = Math.round(mg / 24 * 2) / 2;
      return { texte: mg + " mg par prise (15 mg/kg), soit " + String(ml).replace(".", ",") + " ml de sirop 120 mg / 5 ml, toutes les 6 heures si besoin, sans dépasser 4 prises par 24 heures." };
    } },
    amox_enfant: { nom: "Amoxicilline (comprimés dispersibles ou sirop)", classe: "antibiotique", dose: p => {
      if (!p.poids) return { bloque: true, texte: "Poids nécessaire pour calculer la dose." };
      const mg = Math.min(1000, arr(p.poids * 40, 25));
      return { texte: mg + " mg par prise (40 mg/kg), 2 fois par jour pendant 5 jours (durée selon le protocole PCIME national)." };
    } },
    amox_adulte: { nom: "Amoxicilline 500 mg", classe: "antibiotique", dose: p => ({ texte: "1 g (2 gélules de 500 mg) 3 fois par jour pendant 5 jours." }) },
    sro: { nom: "Solution de réhydratation orale (SRO)", classe: "rehydratation", dose: p => {
      const plan = p.ageMois < 24 ? "50 à 100 ml" : p.ageMois < 120 ? "100 à 200 ml" : "autant que la personne veut boire";
      const b = p.poids ? " Si déshydratation modérée (plan B, au centre de santé) : " + arr(p.poids * 75, 10) + " ml en 4 heures." : "";
      return { texte: "Plan A : " + plan + " après chaque selle liquide, continuer l'alimentation." + b };
    } },
    zinc: { nom: "Zinc (comprimés 20 mg)", classe: "supplement", dose: p => {
      if (p.ageMois >= 180) return { bloque: true, texte: "Le zinc est recommandé chez l'enfant." };
      return { texte: (p.ageMois < 6 ? "10 mg (½ comprimé)" : "20 mg (1 comprimé)") + " une fois par jour pendant 10 à 14 jours." };
    } },
    cipro: { nom: "Ciprofloxacine", classe: "antibiotique", ciGrossesse: true, dose: p => {
      if (p.enceinte) return { bloque: true, texte: "Contre-indiquée pendant la grossesse : choisir un autre antibiotique selon le protocole." };
      if (p.ageMois >= 180) return { texte: "500 mg 2 fois par jour pendant 3 jours." };
      if (!p.poids) return { bloque: true, texte: "Poids nécessaire pour calculer la dose." };
      return { texte: Math.min(500, arr(p.poids * 15, 25)) + " mg par prise (15 mg/kg), 2 fois par jour pendant 3 jours." };
    } },
    nitrofurantoine: { nom: "Nitrofurantoïne 100 mg", classe: "antibiotique", dose: p => {
      if (p.ageMois < 180) return { bloque: true, texte: "Dose de l'enfant : selon le protocole et avis médical." };
      return { texte: "100 mg 2 fois par jour pendant 5 jours.", alerte: p.enceinte ? "Grossesse : éviter en fin de grossesse ; vérifier le protocole." : "Éviter si les reins fonctionnent mal (vérifier la créatinine si possible)." };
    } },
    amlodipine: { nom: "Amlodipine 5 mg", classe: "antihypertenseur", dose: p => {
      if (p.enceinte) return { bloque: true, texte: "Grossesse : protocole spécifique de l'hypertension de la grossesse, avis médical." };
      if (p.ageMois < 216) return { bloque: true, texte: "Hypertension de l'enfant : avis médical spécialisé." };
      return { texte: "5 mg une fois par jour. Revoir dans 4 semaines avec mesure de la tension, ajuster selon le protocole HEARTS." };
    } },
    metformine: { nom: "Metformine 500 mg", classe: "antidiabetique", dose: p => {
      if (p.enceinte) return { bloque: true, texte: "Diabète de la grossesse : avis médical." };
      if (p.ageMois < 216) return { bloque: true, texte: "Diabète de l'enfant : avis médical (souvent besoin d'insuline)." };
      return { texte: "500 mg une fois par jour au repas, augmenter progressivement selon le protocole.", alerte: "Vérifier la créatinine avant de commencer si possible." };
    } },
    albendazole: { nom: "Albendazole 400 mg", classe: "antiparasitaire", dose: p => {
      if (p.ageMois < 12) return { bloque: true, texte: "Pas avant 1 an." };
      if (p.enceinte) return { alerte: "Éviter au 1er trimestre de la grossesse.", texte: "400 mg en une seule prise (après le 1er trimestre)." };
      return { texte: (p.ageMois < 24 ? "200 mg" : "400 mg") + " en une seule prise." };
    } },
    permethrine: { nom: "Perméthrine 5 % crème", classe: "antiparasitaire", dose: p => ({ texte: "Appliquer sur tout le corps, du cou aux pieds, laisser 8 à 12 heures puis laver ; répéter après 7 jours. Traiter en même temps toutes les personnes de la maison et laver le linge." }) }
  };

  /* ---------- Maladies ---------- */
  // ages : poids de départ selon la tranche (0 = exclue) · poids : points ajoutés quand le constat est présent
  // cles : constats importants (s'ils sont absents, la maladie devient moins probable)
  // requis : groupes de constats, il en faut au moins un par groupe
  // urg : niveau d'urgence (1 à 5) · urgSi : urgence plus élevée si certains constats
  // pro : conduite pour les soignants · patient : conseils pour le grand public
  const MAL = [
    { id: "palu_simple", nom: "Paludisme simple", simple: "Paludisme (malaria)", groupe: "Transmissible", ages: { nn: 1, enf: 5, grand: 4, adulte: 4, age: 3 },
      poids: { fievre: 3, fievre_declaree: 2, frissons: 2, sueurs: 1, cephalees: 1, vomissements: 0.5, fatigue: 0.5, douleur_articulaire: 0.5, perte_appetit: 0.5 },
      cles: ["fievre_declaree"], requis: [["fievre", "fievre_declaree", "frissons"]], urg: 3, examens: ["tdr_palu", "ge", "hb"],
      pro: { traitements: [["al", "Seulement si TDR ou goutte épaisse positif"], ["paracetamol", "Contre la fièvre"]], conseils: "Tester avant de traiter. Moustiquaire imprégnée. Revoir dans 3 jours si la fièvre persiste, tout de suite si signe de danger." },
      patient: "Le paludisme se confirme par un test rapide (TDR) au centre de santé. Ne prenez pas d'antipaludique sans test. Dormez sous moustiquaire.", source: "OMS, directives paludisme ; PNLP RD Congo" },
    { id: "palu_grave", nom: "Paludisme grave", simple: "Paludisme grave", groupe: "Transmissible", nePasManquer: true, ages: { nn: 2, enf: 5, grand: 3, adulte: 3, age: 3 },
      poids: { fievre: 2, fievre_declaree: 1, convulsions: 3, confusion: 3, ictere: 2, urines_foncees: 2, paleur: 1.5, diff_resp: 1, vomissements: 1, hypoglycemie: 2 },
      requis: [["fievre", "fievre_declaree", "frissons"], ["convulsions", "confusion", "ictere", "urines_foncees", "paleur", "diff_resp", "hypoglycemie", "spo2_bas"]], urg: 1, examens: ["tdr_palu", "hb", "glycemie"],
      pro: { traitements: [["artesunate_rectal", "Enfant de moins de 6 ans, si le transfert est retardé"], ["artesunate_inj", "Dès que possible, à l'hôpital ou avant transfert"]], conseils: "Traiter l'hypoglycémie, mettre en position latérale si convulsions, référer IMMÉDIATEMENT.", referer: true },
      patient: "Ces signes peuvent être ceux d'un paludisme grave, qui peut tuer en quelques heures.", source: "OMS, directives paludisme" },
    { id: "pneumonie", nom: "Pneumonie", simple: "Infection des poumons (pneumonie)", groupe: "Transmissible", ages: { nn: 3, enf: 5, grand: 3, adulte: 3, age: 4 },
      poids: { toux: 2, diff_resp: 2.5, resp_rapide: 3, fievre: 1.5, fievre_declaree: 1, douleur_thorax: 1, crachats: 1.5, frissons: 0.5 },
      cles: ["toux"], requis: [["toux", "diff_resp", "resp_rapide"]], urg: 3, examens: ["spo2", "crp", "radio_thorax", "gb"],
      pro: { traitements: [["amox_enfant", "Enfant : pneumonie sans signe de danger"], ["amox_adulte", "Adulte : pneumonie non grave"], ["paracetamol", "Contre la fièvre"]], conseils: "Compter la respiration sur 60 secondes. Revoir après 2 à 3 jours, ou tout de suite si aggravation." },
      patient: "Une toux avec une respiration rapide peut être une pneumonie : il faut un examen par un soignant, qui compte la respiration.", source: "OMS, PCIME ; livre AWaRe des antibiotiques" },
    { id: "pneumonie_grave", nom: "Pneumonie grave", simple: "Pneumonie grave", groupe: "Transmissible", nePasManquer: true, ages: { nn: 4, enf: 5, grand: 3, adulte: 3, age: 4 },
      poids: { toux: 1.5, diff_resp: 2, resp_rapide: 2, tirage: 4, stridor: 3, spo2_bas: 4, confusion: 2, fievre: 1 },
      requis: [["toux", "diff_resp", "resp_rapide"], ["tirage", "stridor", "spo2_bas", "confusion"]], urg: 1, examens: ["spo2", "radio_thorax"],
      pro: { traitements: [], conseils: "Oxygène si disponible, première dose d'antibiotique selon le protocole PCIME, puis transfert immédiat.", referer: true },
      patient: "Une difficulté à respirer avec ces signes est une urgence.", source: "OMS, PCIME" },
    { id: "rhume", nom: "Infection des voies respiratoires hautes (rhume)", simple: "Rhume", groupe: "Transmissible", ages: { nn: 1, enf: 5, grand: 4, adulte: 4, age: 3 },
      poids: { nez_coule: 3, mal_gorge: 1, toux: 1, fievre: 0.3, fievre_declaree: 0.3, resp_rapide: -3, diff_resp: -2.5, tirage: -4 },
      cles: ["nez_coule"], requis: [["nez_coule", "toux", "mal_gorge"]], urg: 5, examens: [],
      pro: { traitements: [["paracetamol", "Si fièvre ou douleur"]], conseils: "Pas d'antibiotique. Désobstruction nasale, boire, revenir si respiration rapide ou fièvre > 3 jours." },
      patient: "Un rhume guérit seul en une semaine environ. Les antibiotiques ne servent à rien. Buvez, lavez le nez, reposez-vous.", source: "OMS, PCIME" },
    { id: "angine", nom: "Angine (pharyngite)", simple: "Angine", groupe: "Transmissible", ages: { nn: 0, enf: 2, grand: 4, adulte: 3, age: 1 },
      poids: { mal_gorge: 3, fievre: 1.5, fievre_declaree: 1, ganglions: 1, toux: -1, nez_coule: -0.5 },
      cles: ["mal_gorge"], requis: [["mal_gorge"]], urg: 4, examens: [],
      pro: { traitements: [["paracetamol", "Contre la douleur"]], conseils: "La plupart des angines sont virales. Antibiotique seulement selon les critères du protocole (amygdales avec pus, ganglions douloureux, fièvre, pas de toux)." },
      patient: "La plupart des maux de gorge guérissent seuls. Consultez si vous ne pouvez plus avaler ou si la fièvre dure.", source: "OMS, AWaRe" },
    { id: "asthme", nom: "Asthme (crise)", simple: "Crise d'asthme", groupe: "Non transmissible", ages: { nn: 0, enf: 2, grand: 3, adulte: 3, age: 2 },
      poids: { sifflement: 3.5, diff_resp: 2, asthme_antecedent: 3, toux: 1, fievre: -1 },
      requis: [["sifflement", "asthme_antecedent"]], urg: 3, urgSi: [[["spo2_bas", "confusion"], 1]], examens: ["spo2"],
      pro: { traitements: [], conseils: "Bronchodilatateur inhalé (salbutamol) selon le protocole, avec chambre d'inhalation ; corticoïde si crise modérée à sévère ; référer si pas d'amélioration ou saturation basse." },
      patient: "Un sifflement avec gêne respiratoire peut être une crise d'asthme. Consultez rapidement ; tout de suite si les lèvres bleuissent.", source: "OMS, PEN" },
    { id: "tuberculose", nom: "Tuberculose pulmonaire", simple: "Tuberculose (à dépister)", groupe: "Transmissible", ages: { nn: 0, enf: 1, grand: 2, adulte: 3, age: 3 },
      poids: { toux_plus2sem: 4, crachat_sang: 2, sueurs_nocturnes: 2, perte_poids: 2, fievre_plus7j: 1, contact_tb: 2, vih_connu: 1.5, fatigue: 0.5 },
      cles: ["toux_plus2sem"], requis: [["toux_plus2sem", "perte_poids", "sueurs_nocturnes", "crachat_sang"]], urg: 3, examens: ["genexpert", "radio_thorax", "vih"],
      pro: { traitements: [], conseils: "Recueillir les crachats pour GeneXpert, dépister le VIH, déclarer et traiter selon le PNLT (traitement gratuit)." },
      patient: "Une toux de plus de 2 semaines doit être examinée : la tuberculose se soigne gratuitement au centre de santé.", source: "OMS ; PNLT RD Congo" },
    { id: "gastroenterite", nom: "Diarrhée aiguë (gastro-entérite)", simple: "Diarrhée aiguë", groupe: "Transmissible", ages: { nn: 2, enf: 5, grand: 3, adulte: 3, age: 3 },
      poids: { diarrhee: 3, vomissements: 1, douleur_abdo: 0.5, fievre: 0.5, fievre_declaree: 0.3 },
      cles: ["diarrhee"], requis: [["diarrhee"]], urg: 5, urgSi: [[["deshydratation_signes"], 3], [["hypothermie"], 2]], examens: [],
      pro: { traitements: [["sro", "Réhydratation"], ["zinc", "Enfant"]], conseils: "Pas d'antibiotique sauf sang dans les selles ou choléra suspect. Continuer l'allaitement et l'alimentation." },
      patient: "Buvez des sels de réhydratation orale (SRO) après chaque selle, continuez à manger, et pour l'enfant, continuez l'allaitement. Consultez si le malade ne boit plus, si les yeux sont enfoncés ou s'il y a du sang.", source: "OMS, PCIME" },
    { id: "cholera", nom: "Choléra (suspect)", simple: "Choléra possible", groupe: "Transmissible", nePasManquer: true, ages: { nn: 0, enf: 2, grand: 3, adulte: 3, age: 3 },
      poids: { diarrhee_eau_riz: 4, diarrhee: 1, vomissements: 1.5, deshydratation_signes: 2, zone_cholera: 3 },
      requis: [["diarrhee_eau_riz"]], urg: 2, urgSi: [[["deshydratation_signes"], 1]], examens: [],
      pro: { traitements: [["sro", "Commencer immédiatement"]], conseils: "Réhydratation sans attendre (plan C par voie veineuse si déshydratation sévère), orienter vers le centre de traitement du choléra, déclaration immédiate à la zone de santé.", referer: true },
      patient: "Une diarrhée très abondante comme de l'eau de riz peut être le choléra : commencez les SRO tout de suite et allez au centre de traitement.", source: "OMS, choléra" },
    { id: "dysenterie", nom: "Dysenterie (diarrhée avec sang)", simple: "Diarrhée avec sang", groupe: "Transmissible", ages: { nn: 1, enf: 4, grand: 3, adulte: 3, age: 3 },
      poids: { diarrhee_sang: 5, fievre: 1, fievre_declaree: 0.5, douleur_abdo: 1 },
      requis: [["diarrhee_sang"]], urg: 3, examens: ["selles"],
      pro: { traitements: [["cipro", "Dysenterie"], ["sro", "Réhydratation"], ["zinc", "Enfant"]], conseils: "Revoir après 2 jours." },
      patient: "Du sang dans les selles demande un examen par un soignant aujourd'hui ou demain.", source: "OMS, PCIME" },
    { id: "typhoide", nom: "Fièvre typhoïde", simple: "Fièvre typhoïde possible", groupe: "Transmissible", ages: { nn: 0, enf: 1, grand: 3, adulte: 3, age: 2 },
      poids: { fievre_plus7j: 3, fievre: 1, fievre_declaree: 1, cephalees: 1, douleur_abdo: 1, constipation: 0.5, diarrhee: 0.5, fatigue: 0.5 },
      cles: ["fievre_plus7j"], requis: [["fievre", "fievre_declaree"]], urg: 3, examens: ["tdr_palu", "hemoculture", "widal"],
      pro: { traitements: [["paracetamol", "Contre la fièvre"]], conseils: "Écarter d'abord le paludisme. Antibiotique selon le protocole national si suspicion forte (idéalement après hémoculture). Le test de Widal seul ne suffit pas." },
      patient: "Une fièvre qui dure plus d'une semaine doit être examinée. Le test de Widal n'est pas fiable à lui seul.", source: "OMS, AWaRe" },
    { id: "meningite", nom: "Méningite", simple: "Méningite possible", groupe: "Transmissible", nePasManquer: true, ages: { nn: 3, enf: 3, grand: 3, adulte: 2, age: 2 },
      poids: { raideur_nuque: 4, fievre: 2, fievre_declaree: 1.5, cephalee_intense: 2, confusion: 2, convulsions: 2, vomissements: 1 },
      requis: [["fievre", "fievre_declaree"], ["raideur_nuque", "confusion", "convulsions", "cephalee_intense"]], urg: 1, examens: ["pl", "tdr_palu"],
      pro: { traitements: [], conseils: "Antibiotique en urgence selon le protocole (ne pas retarder), puis transfert immédiat ; déclaration.", referer: true },
      patient: "Fièvre avec nuque raide ou confusion : c'est une urgence.", source: "OMS, méningite" },
    { id: "rougeole", nom: "Rougeole", simple: "Rougeole possible", groupe: "Transmissible", ages: { nn: 1, enf: 4, grand: 3, adulte: 1, age: 0 },
      poids: { eruption_generalisee: 4, fievre: 2, fievre_declaree: 1.5, toux: 1, nez_coule: 1, yeux_rouges: 2 },
      requis: [["eruption_generalisee"]], urg: 3, examens: [],
      pro: { traitements: [["paracetamol", "Contre la fièvre"]], conseils: "Vitamine A selon le protocole, rechercher les complications (pneumonie, diarrhée, yeux), isoler, déclarer." },
      patient: "Fièvre avec taches rouges sur tout le corps et yeux rouges : cela peut être la rougeole. Consultez et éloignez les autres enfants.", source: "OMS, PCIME" },
    { id: "mpox", nom: "Variole simienne (Mpox)", simple: "Mpox possible", groupe: "Transmissible", ages: { nn: 1, enf: 2, grand: 2, adulte: 3, age: 2 },
      poids: { eruption_vesicules: 4, ganglions: 2.5, fievre: 1, fievre_declaree: 1, ulcere_genital: 1, contact_mpox: 3 },
      requis: [["eruption_vesicules"]], urg: 3, examens: [],
      pro: { traitements: [], conseils: "Isoler, prélèvement selon le protocole national, soins des lésions, déclarer à la zone de santé." },
      patient: "Des boutons avec liquide et des ganglions peuvent être la Mpox : évitez les contacts proches et consultez.", source: "OMS, Mpox" },
    { id: "varicelle", nom: "Varicelle", simple: "Varicelle", groupe: "Transmissible", ages: { nn: 1, enf: 4, grand: 3, adulte: 1, age: 0 },
      poids: { eruption_vesicules: 3, demangeaisons: 1.5, fievre: 1, fievre_declaree: 0.5, ganglions: -1 },
      requis: [["eruption_vesicules"]], urg: 4, examens: [],
      pro: { traitements: [["paracetamol", "Contre la fièvre"]], conseils: "Ne pas donner d'aspirine. Surveiller la surinfection." },
      patient: "Gardez les ongles courts, lavez la peau, pas d'aspirine.", source: "OMS" },
    { id: "gale", nom: "Gale", simple: "Gale", groupe: "Transmissible", ages: { nn: 1, enf: 3, grand: 3, adulte: 3, age: 2 },
      poids: { demangeaison_nuit: 4, demangeaisons: 1.5, proches_demangeaisons: 2.5, eruption: 1 },
      requis: [["demangeaison_nuit", "proches_demangeaisons"]], urg: 4, examens: [],
      pro: { traitements: [["permethrine", "Toute la famille"]], conseils: "Traiter tous les proches le même jour, laver le linge à l'eau chaude." },
      patient: "Des démangeaisons la nuit, chez plusieurs personnes de la maison, font penser à la gale : toute la famille doit être traitée en même temps.", source: "OMS" },
    { id: "infection_peau", nom: "Infection de la peau (abcès, cellulite)", simple: "Infection de la peau", groupe: "Transmissible", ages: { nn: 2, enf: 3, grand: 3, adulte: 3, age: 3 },
      poids: { rougeur_chaude_gonflee: 4, fievre: 1, fievre_declaree: 1, plaie: 1 },
      requis: [["rougeur_chaude_gonflee"]], urg: 3, examens: ["glycemie"],
      pro: { traitements: [["paracetamol", "Contre la douleur"]], conseils: "Drainer un abcès collecté ; antibiotique selon le protocole si cellulite ; rechercher un diabète si infections répétées." },
      patient: "Une zone rouge, chaude et gonflée doit être vue par un soignant.", source: "OMS, AWaRe" },
    { id: "otite", nom: "Otite moyenne aiguë", simple: "Infection de l'oreille", groupe: "Transmissible", ages: { nn: 1, enf: 4, grand: 3, adulte: 1, age: 1 },
      poids: { otalgie: 3, ecoulement_oreille: 2.5, fievre: 1, fievre_declaree: 0.5 },
      requis: [["otalgie", "ecoulement_oreille"]], urg: 4, examens: [],
      pro: { traitements: [["amox_enfant", "Otite aiguë de l'enfant"], ["paracetamol", "Contre la douleur"]], conseils: "Assécher l'oreille avec une mèche si écoulement. Référer si gonflement douloureux derrière l'oreille." },
      patient: "Une douleur d'oreille avec fièvre demande un examen. Ne mettez rien dans l'oreille.", source: "OMS, PCIME" },
    { id: "conjonctivite", nom: "Conjonctivite", simple: "Conjonctivite", groupe: "Transmissible", ages: { nn: 2, enf: 3, grand: 3, adulte: 3, age: 3 },
      poids: { yeux_rouges: 2, yeux_pus: 3, demangeaisons: 0.5, vision_trouble: -2, douleur_oeil: -1 },
      requis: [["yeux_rouges", "yeux_pus"]], urg: 5, urgSi: [[["vision_trouble", "douleur_oeil"], 3]], examens: [],
      pro: { traitements: [], conseils: "Lavage des yeux ; pommade ophtalmique antibiotique selon le protocole si pus. Référer si baisse de la vue, douleur forte ou nouveau-né." },
      patient: "Lavez les yeux à l'eau propre et lavez-vous les mains. Consultez si la vue baisse ou si l'œil fait très mal.", source: "OMS" },
    { id: "cystite", nom: "Infection urinaire basse (cystite)", simple: "Infection urinaire", groupe: "Transmissible", ages: { nn: 0, enf: 1, grand: 2, adulte: 4, age: 3 },
      poids: { brulure_mictionnelle: 4, mictions_frequentes: 2, urines_troubles: 1.5, douleur_pelvienne: 1, fievre: -1, douleur_lombaire: -1 },
      cles: ["brulure_mictionnelle"], requis: [["brulure_mictionnelle", "mictions_frequentes"]], urg: 4, examens: ["bandelette", "ecbu", "test_grossesse"],
      pro: { traitements: [["nitrofurantoine", "Femme adulte non enceinte, cystite simple"]], conseils: "Chez l'homme, l'enfant ou la femme enceinte : avis médical et examen des urines. Boire beaucoup." },
      patient: "Des brûlures en urinant font penser à une infection urinaire : buvez beaucoup d'eau et consultez pour un test d'urines.", source: "OMS, AWaRe" },
    { id: "pyelonephrite", nom: "Infection du rein (pyélonéphrite)", simple: "Infection du rein", groupe: "Transmissible", ages: { nn: 1, enf: 2, grand: 2, adulte: 3, age: 3 },
      poids: { douleur_lombaire: 3, fievre: 2, fievre_declaree: 1.5, frissons: 1, brulure_mictionnelle: 2, vomissements: 1 },
      requis: [["douleur_lombaire"], ["fievre", "fievre_declaree", "frissons"]], urg: 2, examens: ["bandelette", "ecbu", "tdr_palu", "creatinine"],
      pro: { traitements: [["paracetamol", "Contre la fièvre"]], conseils: "Antibiotique selon le protocole ; hospitaliser si vomissements, grossesse ou état général altéré." },
      patient: "Fièvre avec douleur du bas du dos sur le côté : consultez aujourd'hui.", source: "OMS, AWaRe" },
    { id: "uretrite", nom: "Écoulement urétral (IST)", simple: "Infection sexuellement transmissible", groupe: "Transmissible", sexe: "M", ages: { nn: 0, enf: 0, grand: 1, adulte: 4, age: 2 },
      poids: { ecoulement_uretral: 5, brulure_mictionnelle: 1.5 },
      requis: [["ecoulement_uretral"]], urg: 4, examens: ["vih", "syphilis"],
      pro: { traitements: [], conseils: "Traitement syndromique selon le guide national des IST (à paramétrer par le comité), traiter le ou la partenaire, préservatifs, dépistage VIH et syphilis." },
      patient: "Un écoulement du pénis est une infection qui se soigne : consultez, et votre partenaire doit être traité aussi.", source: "OMS, IST" },
    { id: "ist_vaginale", nom: "Pertes vaginales anormales (vaginite, IST)", simple: "Infection vaginale", groupe: "Transmissible", sexe: "F", ages: { nn: 0, enf: 0, grand: 1, adulte: 4, age: 2 },
      poids: { ecoulement_vaginal: 4, demangeaisons: 1, douleur_pelvienne: 1 },
      requis: [["ecoulement_vaginal"]], urg: 4, urgSi: [[["fievre"], 3]], examens: ["vih", "syphilis", "test_grossesse"],
      pro: { traitements: [], conseils: "Prise en charge syndromique selon le guide national ; si douleur pelvienne et fièvre, penser à une infection haute (référer)." },
      patient: "Des pertes anormales se soignent : consultez un soignant.", source: "OMS, IST" },
    { id: "ulcere_genital", nom: "Ulcération génitale (syphilis, herpès, chancre)", simple: "Plaie des parties intimes", groupe: "Transmissible", ages: { nn: 0, enf: 0, grand: 1, adulte: 3, age: 1 },
      poids: { ulcere_genital: 5, ganglions: 1 },
      requis: [["ulcere_genital"]], urg: 4, examens: ["syphilis", "vih"],
      pro: { traitements: [], conseils: "Traitement syndromique selon le guide national, partenaire, dépistage VIH et syphilis." },
      patient: "Une plaie sur les parties intimes doit être vue par un soignant.", source: "OMS, IST" },
    { id: "appendicite", nom: "Appendicite", simple: "Appendicite possible", groupe: "Chirurgical", nePasManquer: true, ages: { nn: 0, enf: 2, grand: 3, adulte: 3, age: 2 },
      poids: { douleur_fid: 4, douleur_migration: 3, fievre: 1, fievre_declaree: 0.5, vomissements: 1.5, perte_appetit: 1.5 },
      cles: ["douleur_fid"], requis: [["douleur_fid"]], urg: 2, examens: ["gb", "crp", "echo_abdo", "test_grossesse"],
      pro: { traitements: [], conseils: "Ne pas donner à manger, avis chirurgical le jour même.", referer: true },
      patient: "Une douleur en bas à droite du ventre, surtout avec fièvre ou vomissements, doit être vue aujourd'hui à l'hôpital.", source: "Chirurgie générale" },
    { id: "gastrite", nom: "Gastrite ou ulcère de l'estomac", simple: "Douleur de l'estomac (gastrite)", groupe: "Non transmissible", ages: { nn: 0, enf: 1, grand: 2, adulte: 4, age: 3 },
      poids: { douleur_epigastre: 3, brulure_estomac: 2.5, douleur_repas: 2, vomit_sang: 2 },
      requis: [["douleur_epigastre", "brulure_estomac"]], urg: 4, urgSi: [[["vomit_sang"], 2]], examens: ["hb"],
      pro: { traitements: [], conseils: "Antiacide ou traitement selon le protocole ; éviter les anti-inflammatoires (ibuprofène, diclofénac, aspirine) ; référer si sang ou amaigrissement." },
      patient: "Évitez les anti-inflammatoires, l'alcool et le tabac. Consultez si la douleur dure. Du sang dans les vomissements ou des selles noires : allez à l'hôpital.", source: "Médecine interne" },
    { id: "geu", nom: "Grossesse extra-utérine", simple: "Grossesse en dehors de l'utérus possible", groupe: "Gynécologie", nePasManquer: true, sexe: "F", ageMin: 120, ageMax: 660, ages: { nn: 0, enf: 0, grand: 1, adulte: 3, age: 0 },
      poids: { douleur_pelvienne: 3, retard_regles: 3, saignement_vaginal: 2, vertiges: 1.5, douleur_abdo: 0.5 },
      requis: [["douleur_pelvienne", "douleur_abdo"], ["retard_regles", "saignement_vaginal"]], urg: 1, examens: ["test_grossesse", "echo_abdo", "hb"],
      pro: { traitements: [], conseils: "Voie veineuse, surveiller la tension, transfert chirurgical immédiat.", referer: true },
      patient: "Douleur du bas du ventre avec retard de règles ou saignement : cela peut être une grossesse en dehors de l'utérus, qui peut saigner gravement.", source: "Gynécologie-obstétrique" },
    { id: "preeclampsie", nom: "Pré-éclampsie", simple: "Pré-éclampsie possible (tension de la grossesse)", groupe: "Grossesse", nePasManquer: true, grossesse: true, ages: { nn: 0, enf: 0, grand: 1, adulte: 4, age: 0 },
      poids: { ta_elevee: 4, ta_tres_elevee: 2, cephalee_intense: 2, cephalees: 1, vision_trouble: 3, oedemes_visage: 2, douleur_epigastre: 1.5, convulsions: 3 },
      requis: [["ta_elevee", "vision_trouble", "cephalee_intense", "convulsions", "oedemes_visage"]], urg: 2, urgSi: [[["convulsions", "ta_tres_elevee", "vision_trouble"], 1]], examens: ["ta", "bandelette"],
      pro: { traitements: [], conseils: "Mesurer la tension et les protéines urinaires ; sulfate de magnésium et antihypertenseur selon le protocole si pré-éclampsie sévère ; référer.", referer: true },
      patient: "Pendant la grossesse, maux de tête forts, vue trouble ou visage gonflé doivent être vus aujourd'hui.", source: "OMS, soins maternels" },
    { id: "hta", nom: "Hypertension artérielle", simple: "Tension élevée", groupe: "Non transmissible", ages: { nn: 0, enf: 0, grand: 1, adulte: 4, age: 5 },
      poids: { ta_elevee: 5, ta_tres_elevee: 1, cephalees: 0.5, vertiges: 0.5 },
      requis: [["ta_elevee"]], urg: 4, urgSi: [[["ta_tres_elevee"], 2]], examens: ["ta", "creatinine", "glycemie", "bandelette", "ecg"],
      pro: { traitements: [["amlodipine", "HTA confirmée par 2 mesures à des jours différents"]], conseils: "Confirmer par une 2e mesure. Moins de sel, activité physique, arrêt du tabac. Si ≥ 180/110 avec signes (douleur poitrine, paralysie, vue trouble) : urgence." },
      patient: "Votre tension est élevée. Il faut la recontrôler et voir un soignant. Mangez moins salé, bougez, évitez le tabac et l'alcool.", source: "OMS, HEARTS" },
    { id: "diabete", nom: "Diabète", simple: "Diabète possible", groupe: "Non transmissible", ages: { nn: 0, enf: 1, grand: 1, adulte: 3, age: 4 },
      poids: { hyperglycemie: 5, soif_intense: 3, urines_abondantes: 3, perte_poids: 1.5, fatigue: 0.5 },
      requis: [["hyperglycemie", "soif_intense", "urines_abondantes"]], urg: 4, examens: ["glycemie", "bandelette", "creatinine"],
      pro: { traitements: [["metformine", "Diabète de type 2 confirmé, adulte"]], conseils: "Confirmer par une 2e glycémie. Conseils alimentaires, activité physique, examen des pieds. Enfant ou jeune maigre : penser au diabète de type 1, avis médical." },
      patient: "Une soif intense et beaucoup d'urines peuvent être un diabète : faites une glycémie au centre de santé.", source: "OMS, PEN" },
    { id: "anemie", nom: "Anémie", simple: "Anémie (manque de sang)", groupe: "Non transmissible", ages: { nn: 1, enf: 4, grand: 3, adulte: 3, age: 3 },
      poids: { paleur: 3, fatigue: 1.5, essoufflement_effort: 1.5, palpitations: 1, vertiges: 1 },
      requis: [["paleur", "fatigue", "essoufflement_effort"]], urg: 4, examens: ["hb", "tdr_palu", "selles"],
      pro: { traitements: [], conseils: "Mesurer l'hémoglobine ; fer et acide folique selon le protocole ; rechercher et traiter la cause (paludisme, vers, saignements, alimentation) ; transfusion si anémie sévère mal tolérée." },
      patient: "La pâleur et la fatigue peuvent venir d'un manque de sang : faites mesurer l'hémoglobine au centre de santé.", source: "OMS" },
    { id: "coronarien", nom: "Syndrome coronarien aigu (infarctus)", simple: "Problème du cœur possible (infarctus)", groupe: "Non transmissible", nePasManquer: true, ages: { nn: 0, enf: 0, grand: 0, adulte: 2, age: 4 },
      poids: { douleur_thoracique_serrement: 4, douleur_bras_gauche: 2.5, douleur_thorax: 1.5, sueurs: 1.5, diff_resp: 1, ta_elevee: 0.5 },
      requis: [["douleur_thorax", "douleur_thoracique_serrement"]], urg: 1, examens: ["ecg", "ta"],
      pro: { traitements: [], conseils: "Repos strict, aspirine selon le protocole si pas de contre-indication, transfert immédiat vers un hôpital avec ECG.", referer: true },
      patient: "Une douleur qui serre la poitrine, surtout si elle va vers le bras gauche ou la mâchoire, est une urgence.", source: "OMS, PEN" },
    { id: "avc", nom: "Accident vasculaire cérébral (AVC)", simple: "AVC possible", groupe: "Non transmissible", nePasManquer: true, ages: { nn: 0, enf: 0, grand: 0, adulte: 2, age: 5 },
      poids: { faiblesse_un_cote: 5, trouble_parole: 4, confusion: 1.5, cephalee_intense: 1, ta_tres_elevee: 1 },
      requis: [["faiblesse_un_cote", "trouble_parole"]], urg: 1, examens: ["glycemie", "ta"],
      pro: { traitements: [], conseils: "Vérifier la glycémie, ne rien donner par la bouche, transfert immédiat (chaque minute compte).", referer: true },
      patient: "Visage qui tombe, bras faible, parole troublée : allez tout de suite à l'hôpital, chaque minute compte.", source: "OMS" },
    { id: "insuffisance_cardiaque", nom: "Insuffisance cardiaque", simple: "Faiblesse du cœur possible", groupe: "Non transmissible", ages: { nn: 0, enf: 0, grand: 1, adulte: 2, age: 4 },
      poids: { oedemes_jambes: 3, essoufflement_effort: 3, orthopnee: 3.5, toux: 0.5, palpitations: 1 },
      requis: [["oedemes_jambes", "orthopnee", "essoufflement_effort"]], urg: 3, urgSi: [[["diff_resp", "spo2_bas"], 2]], examens: ["radio_thorax", "ecg", "ta", "creatinine"],
      pro: { traitements: [], conseils: "Évaluation médicale ; diurétique et traitement de fond selon le protocole ; moins de sel." },
      patient: "Jambes gonflées et essoufflement couché demandent un examen du cœur.", source: "OMS, PEN" },
    { id: "vih", nom: "Infection à VIH (à dépister)", simple: "Infection à VIH à rechercher", groupe: "Transmissible", ages: { nn: 0, enf: 1, grand: 1, adulte: 3, age: 2 },
      poids: { perte_poids: 2, diarrhee_chronique: 2.5, muguet: 3, fievre_plus7j: 1, toux_plus2sem: 1, ulcere_genital: 1, ecoulement_uretral: 0.5, ganglions: 1 },
      requis: [["perte_poids", "diarrhee_chronique", "muguet", "ulcere_genital", "ecoulement_uretral", "ecoulement_vaginal"]], urg: 4, examens: ["vih"],
      pro: { traitements: [], conseils: "Proposer le dépistage avec conseil et consentement ; si positif, confirmer et commencer le traitement antirétroviral selon le PNLS (gratuit)." },
      patient: "Le dépistage du VIH est gratuit, confidentiel, et le traitement existe : parlez-en à un soignant.", source: "OMS ; PNLS RD Congo" },
    { id: "malnutrition", nom: "Malnutrition aiguë de l'enfant", simple: "Malnutrition", groupe: "Nutrition", ageMin: 6, ageMax: 59, ages: { nn: 0, enf: 5, grand: 0, adulte: 0, age: 0 },
      poids: { pb_rouge: 5, pb_jaune: 3, oedemes_jambes: 4, perte_poids: 2 },
      requis: [["pb_rouge", "pb_jaune", "oedemes_jambes", "perte_poids"]], urg: 3, urgSi: [[["pb_rouge", "oedemes_jambes"], 2]], examens: ["pb", "hb", "tdr_palu"],
      pro: { traitements: [], conseils: "Mesurer poids, taille et périmètre brachial, test de l'appétit ; prise en charge selon le protocole national PCIMA (ATPE en ambulatoire si appétit conservé et sans complication, sinon hospitalisation)." },
      patient: "Un enfant maigre ou avec les pieds gonflés doit être pesé et mesuré au centre de santé.", source: "OMS, PCIMA" },
    { id: "helminthiase", nom: "Vers intestinaux", simple: "Vers intestinaux", groupe: "Transmissible", ages: { nn: 0, enf: 4, grand: 4, adulte: 2, age: 1 },
      poids: { vers_selles: 4, demangeaison_anale: 2.5, douleur_abdo: 1, paleur: 0.5 },
      requis: [["vers_selles", "demangeaison_anale", "douleur_abdo"]], urg: 5, examens: ["selles"],
      pro: { traitements: [["albendazole", "Déparasitage"]], conseils: "Hygiène des mains, ongles courts, latrines." },
      patient: "Lavez-vous les mains, coupez les ongles, et demandez un déparasitant au centre de santé.", source: "OMS" },
    { id: "ebola", nom: "Maladie à virus Ebola (suspect)", simple: "Ebola possible", groupe: "Transmissible", nePasManquer: true, ages: { nn: 1, enf: 2, grand: 2, adulte: 2, age: 2 },
      poids: { contact_ebola: 6, saignements: 3, fievre: 2, fievre_declaree: 2, vomissements: 1, diarrhee: 1, fatigue: 1 },
      requis: [["contact_ebola", "saignements"], ["fievre", "fievre_declaree"]], urg: 1, examens: [],
      pro: { traitements: [], conseils: "ISOLER, ne pas toucher sans protection, alerter immédiatement l'équipe d'alerte de la zone de santé.", referer: true },
      patient: "Fièvre après contact avec un malade d'Ebola ou avec saignements : isolez la personne, ne la touchez pas, appelez l'équipe d'alerte de la zone de santé.", source: "OMS, Ebola ; Ministère de la Santé RD Congo" },
    { id: "hepatite", nom: "Hépatite", simple: "Maladie du foie possible (hépatite)", groupe: "Transmissible", ages: { nn: 1, enf: 2, grand: 3, adulte: 3, age: 2 },
      poids: { ictere: 4, urines_foncees: 2, douleur_hypocondre_droit: 2, fatigue: 1, perte_appetit: 1, fievre_declaree: 0.5 },
      requis: [["ictere", "urines_foncees", "douleur_hypocondre_droit"]], urg: 3, examens: ["hepatite_b", "transaminases", "tdr_palu", "hb"],
      pro: { traitements: [], conseils: "Écarter un paludisme grave et une crise de drépanocytose ; éviter le paracétamol à forte dose et l'alcool ; référer si confusion ou saignements." },
      patient: "Des yeux jaunes demandent un examen. Évitez l'alcool et les plantes ou médicaments non prescrits.", source: "OMS" },
    { id: "drepanocytose", nom: "Crise drépanocytaire", simple: "Crise de drépanocytose", groupe: "Non transmissible", ages: { nn: 0, enf: 4, grand: 4, adulte: 3, age: 1 },
      poids: { drepano_connu: 5, douleur_articulaire: 2, fievre: 1, fievre_declaree: 0.5, paleur: 1, ictere: 1 },
      requis: [["drepano_connu"]], urg: 2, examens: ["hb", "tdr_palu"],
      pro: { traitements: [["paracetamol", "Douleur légère"]], conseils: "Hydratation, antalgiques par paliers, rechercher une infection et le paludisme ; hospitaliser si douleur forte, fièvre, pâleur importante ou difficulté à respirer." },
      patient: "Chez une personne drépanocytaire, douleur forte, fièvre ou pâleur : consultez aujourd'hui. Buvez beaucoup.", source: "OMS, drépanocytose" },
    { id: "epilepsie", nom: "Épilepsie", simple: "Épilepsie possible", groupe: "Non transmissible", ages: { nn: 0, enf: 2, grand: 3, adulte: 3, age: 2 },
      poids: { convulsions_recurrentes: 4, convulsions: 2, fievre: -2, fievre_declaree: -1.5 },
      requis: [["convulsions_recurrentes"]], urg: 3, examens: ["glycemie"],
      pro: { traitements: [], conseils: "Évaluation médicale ; traitement de fond selon le guide mhGAP ; conseils de sécurité." },
      patient: "Pendant une crise : mettre la personne sur le côté, ne rien mettre dans la bouche. Une épilepsie se soigne : consultez.", source: "OMS, mhGAP" },
    { id: "depression", nom: "Dépression", simple: "Souffrance psychologique (dépression possible)", groupe: "Santé mentale", ages: { nn: 0, enf: 0, grand: 2, adulte: 3, age: 3 },
      poids: { tristesse_2sem: 4, perte_interet: 3, troubles_sommeil: 1.5, fatigue: 1 },
      requis: [["tristesse_2sem", "perte_interet"]], urg: 4, examens: [],
      pro: { traitements: [], conseils: "Évaluer selon le guide mhGAP, rechercher les idées de suicide, soutien psychologique, orienter vers un service de santé mentale." },
      patient: "Ce que vous ressentez compte. Parlez-en à un soignant ou à une personne de confiance : la dépression se soigne.", source: "OMS, mhGAP" }
  ];

  /* ---------- Valeurs normales ---------- */
  function seuilHb(p) {
    if (p.enceinte) return 11;
    if (p.ageMois < 60) return 11;
    if (p.ageMois < 144) return 11.5;
    if (p.ageMois < 180) return 12;
    return p.sexe === "M" ? 13 : 12;
  }
  function respRapide(ageMois, fr) {
    if (!fr) return false;
    if (ageMois < 2) return fr >= 60;
    if (ageMois < 12) return fr >= 50;
    if (ageMois < 60) return fr >= 40;
    if (ageMois < 144) return fr >= 30;
    return fr >= 24;
  }

  return { tranche, URGENCES, DANGERS, ZONES, TYPES_DOULEUR, AGGRAVE, LOCAUX, F, MOTIFS, EXAMENS, MEDS, MAL, seuilHb, respRapide,
    version: "0.1 prototype (19 décembre 2026)", statut: "Contenu provisoire rédigé par APSA, à valider par le comité scientifique avant toute utilisation réelle." };
})();

/* ---------- Ordonnance : explications pour le patient, allergies, quantités, médicaments sous contrôle ---------- */
(function (B) {
  const nAL = p => (!p.poids || p.poids < 5) ? 0 : p.poids < 15 ? 1 : p.poids < 25 ? 2 : p.poids < 35 ? 3 : 4;
  const I = {
    al: { duree: "3 jours", qte: p => nAL(p) ? (nAL(p) * 6) + " comprimés" : "", allerg: ["artemether", "lumefantrine", "coartem"], expl: "Médicament contre le paludisme. Prenez toutes les prises, même si vous allez mieux, avec un repas ou du lait." },
    artesunate_rectal: { duree: "Une seule fois", qte: () => "1 suppositoire", allerg: ["artesunate"], expl: "Médicament contre le paludisme grave, donné par l'anus avant d'aller à l'hôpital. Allez tout de suite à l'hôpital." },
    artesunate_inj: { duree: "Jusqu'au relais par la bouche", qte: () => "", allerg: ["artesunate"], expl: "Médicament contre le paludisme grave, donné par piqûre à l'hôpital." },
    paracetamol: { duree: "Si besoin, 3 jours au plus", qte: p => !p.poids ? "" : p.poids >= 50 ? "24 comprimés de 500 mg" : p.poids >= 33 ? "12 comprimés de 500 mg" : "1 flacon de sirop 120 mg / 5 ml (100 ml)", formeP: p => p.poids >= 33 ? "comprimé 500 mg" : "sirop 120 mg / 5 ml", allerg: ["paracetamol", "doliprane", "efferalgan"], expl: "Contre la fièvre et la douleur. Ne dépassez jamais 4 prises par jour." },
    amox_enfant: { duree: "5 jours", qte: p => { if (!p.poids) return ""; const n = Math.max(0.5, Math.round(Math.min(40 * p.poids, 1000) / 125) / 2); return Math.ceil(n * 10) + " comprimés dispersibles de 250 mg (" + String(n).replace(".", ",") + " par prise, arrondi au demi-comprimé)"; }, allerg: ["penicill", "amoxi", "ampicil"], expl: "Antibiotique. Donnez-le jusqu'au bout, même si l'enfant va mieux." },
    amox_adulte: { duree: "5 jours", qte: () => "30 gélules de 500 mg", allerg: ["penicill", "amoxi", "ampicil"], expl: "Antibiotique. Prenez-le jusqu'au bout, même si vous allez mieux." },
    sro: { duree: "Tant que dure la diarrhée", qte: () => "4 sachets", allerg: [], expl: "Sels à mélanger dans de l'eau potable selon le sachet, pour remplacer l'eau perdue par la diarrhée." },
    zinc: { duree: "10 à 14 jours", qte: p => p.ageMois < 6 ? "7 comprimés de 20 mg" : "14 comprimés de 20 mg", allerg: ["zinc"], expl: "Aide l'enfant à guérir plus vite de la diarrhée. Faites fondre le comprimé dans un peu d'eau ou de lait." },
    cipro: { duree: "3 jours", qte: p => p.ageMois >= 180 ? "6 comprimés de 500 mg" : "", allerg: ["cipro", "quinolon", "floxacine"], expl: "Antibiotique contre la diarrhée avec du sang. Prenez-le jusqu'au bout." },
    nitrofurantoine: { duree: "5 jours", qte: () => "10 gélules de 100 mg", allerg: ["nitrofur"], expl: "Antibiotique contre l'infection urinaire. Buvez beaucoup d'eau." },
    amlodipine: { duree: "1 mois, à renouveler", qte: () => "30 comprimés de 5 mg", allerg: ["amlodipin"], expl: "Contre la tension élevée. À prendre chaque jour, sans arrêter sans l'avis du soignant." },
    metformine: { duree: "1 mois, à renouveler", qte: () => "30 comprimés de 500 mg", allerg: ["metformin"], expl: "Contre le diabète. À prendre au repas, chaque jour." },
    albendazole: { duree: "Une seule prise", qte: () => "1 comprimé", allerg: ["albendazol"], expl: "Contre les vers intestinaux." },
    permethrine: { duree: "2 applications à 7 jours d'intervalle", qte: () => "1 tube par adulte", allerg: ["permethrin"], expl: "Crème contre la gale. Toute la famille doit être traitée le même jour." }
  };
  for (const [k, v] of Object.entries(I)) Object.assign(B.MEDS[k], v);
  // Interactions connues entre médicaments de la table (liste courte, à compléter par le pharmacien du comité)
  B.INTERACTIONS = [[["cipro"], ["zinc"], "Le zinc diminue l'absorption de la ciprofloxacine : les donner à 2 heures d'intervalle."]];
  // Médicaments sous contrôle spécial : jamais prescrits avec Monganga
  B.CONTROLES = ["morphine", "tramadol", "codeine", "pethidine", "fentanyl", "diazepam", "lorazepam", "alprazolam", "bromazepam", "clonazepam", "midazolam", "phenobarbital", "ketamine", "methadone", "buprenorphine", "pentazocine", "oxycodone", "zolpidem", "methylphenidate", "nalbuphine"];
})(window.MG_BASE);

/* Données de rédaction des ordonnances (provisoire, à valider par le comité scientifique APSA) :
   DCI (nom générique), forme et dosage, voie d'administration. */
(function (B) {
  const D = {
    al: ["Artéméther + luméfantrine", "comprimé 20 mg / 120 mg", "orale"],
    artesunate_rectal: ["Artésunate", "suppositoire 100 mg (dose avant transfert)", "rectale"],
    artesunate_inj: ["Artésunate", "poudre pour injection 60 mg", "intraveineuse ou intramusculaire"],
    paracetamol: ["Paracétamol", "comprimé 500 mg ou sirop 120 mg / 5 ml", "orale"],
    amox_enfant: ["Amoxicilline", "comprimé dispersible 250 mg ou sirop 125 mg / 5 ml", "orale"],
    amox_adulte: ["Amoxicilline", "gélule 500 mg", "orale"],
    sro: ["Sels de réhydratation orale (SRO, faible osmolarité)", "sachet pour 1 litre d'eau", "orale"],
    zinc: ["Sulfate de zinc", "comprimé dispersible 20 mg", "orale"],
    cipro: ["Ciprofloxacine", "comprimé 500 mg", "orale"],
    nitrofurantoine: ["Nitrofurantoïne", "gélule 100 mg", "orale"],
    amlodipine: ["Amlodipine", "comprimé 5 mg", "orale"],
    metformine: ["Metformine", "comprimé 500 mg", "orale"],
    albendazole: ["Albendazole", "comprimé 400 mg", "orale"],
    permethrine: ["Perméthrine", "crème 5 %", "cutanée"]
  };
  for (const [k, v] of Object.entries(D)) if (B.MEDS[k]) Object.assign(B.MEDS[k], { dci: v[0], forme: v[1], voie: v[2] });
})(window.MG_BASE);
