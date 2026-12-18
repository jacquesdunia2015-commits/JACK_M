/* ==========================================================================
   GRANDS DOSSIERS : les Congolais dans les deux guerres mondiales,
   le Zaïre puissance des Grands Lacs, le Kivu et 30 ans de guerres (1993-2026).
   Ce fichier ajoute des histoires, des sources, des lieux et des personnalités
   aux données principales (chargé après data-references.js).
   ========================================================================== */
(function (W) {
  var E = W.EVENEMENTS, S = W.SOURCES_EVENEMENTS, A = W.ACCROCHES, V = W.VIDEOS, L = W.GEO.lieux, R = W.REFERENCES, RL = W.REFERENCES_LIENS;

  /* ---------------- Références nouvelles ---------------- */
  var refs = {
    strachan2004: "Strachan, Hew. The First World War in Africa. Oxford : Oxford University Press, 2004.",
    paice2007: "Paice, Edward. Tip and Run. The Untold Tragedy of the Great War in Africa. Londres : Weidenfeld & Nicolson, 2007.",
    brosens2014: "Brosens, Griet. « Congo sur Yser. Les 32 soldats congolais de l'armée belge dans la Première Guerre mondiale ». Cahiers bruxellois, n° 46, 2014 ; et Du Congo à l'Yser, Bruxelles : Luc Pire, 2016.",
    ngongo2018: "Ngongo, Enika. Article sur les soldats et porteurs congolais de la Grande Guerre (« The Forgotten… »). Journal of Belgian History / Revue belge d'histoire contemporaine, 2018, n° 1-2.",
    zana2015: "Zana Etambala, Mathieu. « La Grande Guerre et la campagne camerounaise de la Force publique (septembre 1914 – avril 1916) », 2015 (publication répertoriée par le Musée royal de l'Afrique centrale, Tervuren).",
    encyclo1418: "1914-1918-online. International Encyclopedia of the First World War, articles « Force Publique » et « Ruanda and Urundi ». Berlin : Freie Universität.",
    leroy2023: "Gouvernement fédéral belge (secrétaire d'État Marie-Colline Leroy). Communiqué sur la première participation fédérale à la commémoration de la bataille de Tabora au square Riga (Schaerbeek), 11 novembre ; repris par The Brussels Times.",
    weller1942: "Weller, George. The Belgian Campaign in Ethiopia. A Trek of 2,500 Miles Through Jungle Swamps and Desert Wastes. New York : Belgian Information Center, 1942.",
    killingray2010: "Killingray, David. Fighting for Britain. African Soldiers in the Second World War. Woodbridge : James Currey, 2010.",
    cepgl1976: "Convention portant création de la Communauté économique des pays des Grands Lacs (CEPGL), Gisenyi, 20 septembre 1976. Nations unies, Recueil des traités, vol. 1092, n° 16748.",
    schatzberg1991: "Schatzberg, Michael G. Mobutu or Chaos? The United States and Zaire, 1960-1990. Lanham : University Press of America, 1991.",
    callaghy1984: "Callaghy, Thomas M. The State-Society Struggle. Zaire in Comparative Perspective. New York : Columbia University Press, 1984.",
    prunier1995: "Prunier, Gérard. The Rwanda Crisis. History of a Genocide. Londres : Hurst, 1995.",
    hrw1995: "Human Rights Watch Arms Project. Rwanda/Zaire : Rearming with Impunity. International Support for the Perpetrators of the Rwandan Genocide. New York : HRW, mai 1995.",
    nsele1991: "Accord de cessez-le-feu de N'Sele entre le gouvernement de la République rwandaise et le Front patriotique rwandais, 29 mars 1991, amendé à Gbadolite (16 septembre 1991) et à Arusha (12 juillet 1992). Base PA-X, Université d'Édimbourg.",
    nolutshungu1996: "Nolutshungu, Sam C. Limits of Anarchy. Intervention and State Formation in Chad. Charlottesville : University Press of Virginia, 1996.",
    csm1989: "The Christian Science Monitor, articles sur la rencontre de Gbadolite (26 juin et 5 octobre 1989).",
    citizen_rumba: "The Citizen (Tanzanie). « The sonic river : How Congolese rumba became East Africa's most enduring sound ».",
    hrw1996: "Human Rights Watch. Zaire. Forced to Flee : Violence Against the Tutsis in Zaire. New York : HRW, juillet 1996.",
    mararo1997: "Mararo, Stanislas Bucyalimwe. Travaux sur le Masisi et le Nord-Kivu (1993-2002), L'Afrique des Grands Lacs. Annuaire, Anvers : Centre d'étude de la région des Grands Lacs (Université d'Anvers).",
    hrw1999: "Human Rights Watch. République démocratique du Congo. Rapport sur les violations des droits humains au Sud-Kivu (Kasika, Makobola…). New York : HRW, 1999.",
    pottier2002: "Pottier, Johan. Re-imagining Rwanda. Conflict, Survival and Disinformation in the Late Twentieth Century. Cambridge : Cambridge University Press, 2002.",
    vlassenroot2004: "Vlassenroot, Koen et Raeymaekers, Timothy (dir.). Conflict and Social Transformation in Eastern DR Congo. Gand : Academia Press, 2004.",
    autesserre2010: "Autesserre, Séverine. The Trouble with the Congo. Local Violence and the Failure of International Peacebuilding. Cambridge : Cambridge University Press, 2010.",
    hrw2009: "Human Rights Watch. « Vous serez punis » : attaques contre les civils dans l'Est du Congo. New York : HRW, 13 décembre 2009.",
    stearns2012: "Stearns, Jason. From CNDP to M23. The Evolution of an Armed Movement in Eastern Congo. Londres / Nairobi : Rift Valley Institute (Usalama Project), 2012.",
    cpi: "Cour pénale internationale. Affaires Le Procureur c. Thomas Lubanga Dyilo (jugement du 14 mars 2012), c. Germain Katanga (7 mars 2014), c. Bosco Ntaganda (jugement du 8 juillet 2019, peine de 30 ans du 7 novembre 2019). icc-cpi.int.",
    crisisgroup2025: "International Crisis Group. The M23 Offensive and the Great Lakes (rapport Afrique n° 320). Bruxelles : ICG, 2025.",
    experts2025: "Groupe d'experts des Nations unies sur la RDC. Rapports au Conseil de sécurité, 2022-2025 (dont S/2025/446).",
    hrw2026: "Human Rights Watch. « RD Congo : vague de meurtres perpétrés par un groupe armé islamiste », 2 décembre 2026.",
    justice2024: "Presse : verdict de la Cour militaire de Kinshasa-Gombe contre Corneille Nangaa et coaccusés de l'AFC/M23, 8 août 2024 (AP / Africanews, Al Jazeera, actualite.cd) ; arrêt de la Haute Cour militaire contre Joseph Kabila, 30 septembre 2025 (AFP, allAfrica, Paris Match).",
    doha2025: "Déclaration de principes de Doha (19 juillet 2025) et Accord-cadre de Doha pour une paix globale (15 novembre 2025) entre le gouvernement de la RDC et l'AFC/M23. Base PA-X ; ministère qatari des Affaires étrangères.",
    vatican2025: "Vatican News. « Floribert Bwana Chui désormais bienheureux », 15 juin 2025."
  };
  Object.keys(refs).forEach(function (k) { R[k] = refs[k]; });
  RL.brosens2014 = "https://horizon14-18.eu/wa_files/BRUX_046F_0251.pdf";
  RL.encyclo1418 = "https://encyclopedia.1914-1918-online.net/article/force-publique/";
  RL.leroy2023 = "https://www.brusselstimes.com/belgium/790568/belgium-to-pay-tribute-to-congolese-soldiers-of-1914-1918-for-the-first-time/";
  RL.weller1942 = "https://ibiblio.org/hyperwar/UN/Belgium/Ethiopia";
  RL.cepgl1976 = "https://treaties.un.org/doc/Publication/UNTS/Volume%201092/volume-1092-I-16748-French.pdf";
  RL.nsele1991 = "https://www.peaceagreements.org/view/469/";
  RL.citizen_rumba = "https://www.thecitizen.co.tz/tanzania/news/entertainment/the-sonic-river-how-congolese-rumba-became-east-africa-s-most-enduring-sound-5072830";
  RL.hrw1996 = "https://www.hrw.org/legacy/reports/1996/Zaire.htm";
  RL.hrw1999 = "https://www.hrw.org/legacy/french/reports/drc1999/congo1999c.htm";
  RL.hrw2009 = "https://www.hrw.org/fr/reports/2009/12/13/vous-serez-punis-0";
  RL.crisisgroup2025 = "https://www.crisisgroup.org/sites/default/files/2025-12/320-m23-offensive-great-lakes%20%281%29.pdf";
  RL.hrw2026 = "https://www.hrw.org/fr/news/2026/12/02/rd-congo-vague-de-meurtres-perpetres-par-un-groupe-arme-islamiste";
  RL.doha2025 = "https://www.peaceagreements.org/view/2857/";
  RL.vatican2025 = "https://www.vaticannews.va/fr/eglise/news/2025-06/floribert-bwana-chui-desormais-bienhereux.html";

  /* ---------------- Enrichir Tabora ---------------- */
  var tab = E.filter(function (e) { return e.id === "tabora"; })[0];
  if (tab) {
    tab.annee = 1916.7;
    tab.recit = [
      "Pendant la Première Guerre mondiale, l'Allemagne possède une grande colonie en Afrique de l'Est : l'« Afrique orientale allemande » (actuels Tanzanie, Rwanda et Burundi). En 1914 et 1915, ses troupes attaquent la frontière congolaise, sur le lac Tanganyika et au Kivu. Les soldats congolais de la Force publique tiennent bon, puis passent à l'offensive en avril 1916, sous le commandement du général Charles Tombeur, en deux brigades : la brigade Nord du colonel Philippe Molitor et la brigade Sud du colonel Frederik-Valdemar Olsen.",
      "La route est terrible : marais, montagnes, maladies, pluie. Kigali tombe le 6 mai 1916, Usumbura (Bujumbura) le 6 juin, Kitega (Gitega) le 16 juin, le port de Kigoma le 29 juillet. Puis les colonnes convergent vers Tabora, la capitale intérieure des Allemands, au cœur de la Tanzanie actuelle. Après une semaine de durs combats, les autorités allemandes de Tabora se rendent le 19 septembre 1916. Environ 200 prisonniers alliés sont libérés.",
      "Cette victoire, ce sont d'abord des soldats congolais qui l'ont arrachée — environ 12 000 hommes engagés dans l'offensive — et des porteurs par dizaines de milliers, réquisitionnés au Congo et au Ruanda-Urundi, qui portaient sur la tête vivres, munitions et blessés. Les chercheurs estiment qu'environ 29 000 personnes sont mortes du côté congolais pendant la campagne d'Afrique de l'Est, dont environ 1 900 soldats et des milliers de porteurs.",
      "En Belgique, Paul Panda Farnana, premier Congolais diplômé d'une école supérieure, s'était engagé comme volontaire dès 1914 (voir « Les volontaires congolais sur l'Yser »)."
    ];
    tab.pourquoi = "Le sang congolais a contribué à la victoire des Alliés en Afrique. Ces soldats et ces porteurs, longtemps effacés des livres, méritent la reconnaissance de la nation et du monde.";
    tab.saviez = "Grâce à cette victoire, la Belgique a obtenu de la Société des Nations le mandat sur le Rwanda et le Burundi (Ruanda-Urundi). À Bruxelles, le square Riga (Schaerbeek) abrite le seul monument belge dédié aux soldats congolais : on y commémore la bataille de Tabora.";
    tab.debat = "Les Alliés parlaient de « libérer » ces territoires de l'Allemagne. Pour les Rwandais et les Burundais, ce fut surtout un changement de puissance coloniale. L'historien honore le courage des soldats congolais, tout en rappelant qu'ils servaient une armée coloniale qui ne leur reconnaissait pas l'égalité.";
    tab.liens = ["kigali-1916", "lac-tanganyika-1916", "mahenge-1917", "volontaires-yser", "saio", "panda-farnana"];
    S.tabora = ["strachan2004", "paice2007", "encyclo1418", "leroy2023", "campagnes1927", "ndaywel1998"];
    L.tabora = [[-5.02, 32.8, "Tabora (Tanzanie)"], [-1.95, 30.06, "Kigali"], [-4.88, 29.63, "Kigoma"], [-2.5, 29, "Front du Kivu"]];
  }
  var sai = E.filter(function (e) { return e.id === "saio"; })[0];
  if (sai) {
    sai.recit[1] = "Après une marche de plus de 2 500 km à travers forêts, marais et déserts, les soldats congolais du général Auguste Gilliaert prennent Asosa et Gambela, puis assiègent les Italiens dans les montagnes de Saïo. Le 3 juillet 1941, le général Pietro Gazzera demande à capituler ; la reddition officielle a lieu le 6 juillet : neuf généraux et environ 6 000 à 7 000 soldats se rendent. Sur l'ensemble de la campagne d'Abyssinie, la Force publique fait environ 15 000 prisonniers.";
    sai.liens = ["fp-1940-1945", "tabora", "uranium"];
    S.saio = ["weller1942", "killingray2010", "arsom1983"];
  }
  var jk = (W.PERSONNAGES || []).filter(function (p) { return p.id === "j-kabila"; })[0];
  if (jk && jk.bio.indexOf("2025") < 0) { jk.bio += " Le 30 septembre 2025, la Haute Cour militaire, siégeant à Kinshasa, l'a condamné à mort par contumace pour trahison, crimes de guerre et participation au mouvement insurrectionnel AFC/M23, qu'elle a présenté comme dirigé par lui ; ses partisans contestent une procédure qu'ils jugent politique."; jk.refs = (jk.refs || []).concat(["justice2024"]); }

  /* ---------------- Nouvelles histoires ---------------- */
  var N = [
    /* ===== Première Guerre mondiale ===== */
    { id: "cameroun-1914", epoque: "congo-belge", annee: 1914.7, date: "Septembre 1914 – février 1916", titre: "Cameroun 1914-1916 : les soldats congolais dans la première campagne alliée", icone: "🪖", lieu: "Sud-Est du Cameroun",
      resume: "Dès les premières semaines de la Grande Guerre, des soldats congolais combattent l'Allemagne au Cameroun.",
      recit: ["En août 1914, la guerre éclate en Europe. L'Allemagne possède le Kamerun (Cameroun), voisin de l'Afrique équatoriale française. Les Français et les Britanniques l'attaquent ; un contingent de la Force publique congolaise est envoyé à leurs côtés par le fleuve et la Sangha.",
        "Les soldats congolais combattent dans la forêt du sud-est, où les chemins sont des sentiers et les rivières des routes. Le ravitaillement manque, les maladies frappent. Les hostilités au Cameroun prennent fin en février 1916, avec la défaite allemande.",
        "Ce premier engagement est le moins connu : l'historien congolais Mathieu Zana Etambala lui a consacré une étude. Il montre que, dès 1914, l'Afrique centrale tout entière était entrée dans la guerre mondiale — et que les Congolais en étaient."],
      enfants: "En 1914, une très grande guerre commence. Des soldats congolais partent au Cameroun pour combattre l'armée allemande dans la forêt.",
      pourquoi: "C'est le début d'une longue histoire : celle des soldats congolais qui ont combattu, sur plusieurs continents, pour la victoire des Alliés.",
      saviez: "La Force publique comptait alors environ 18 000 à 20 000 hommes pour tout le Congo, dont les meilleurs bataillons venaient du Katanga et de l'actuelle Province orientale.",
      debat: "Les archives signalent aussi des réquisitions et des violences contre les civils, comme dans beaucoup d'armées coloniales de l'époque. L'historien les mentionne : honorer les soldats n'empêche pas de dire toute la vérité.",
      liens: ["volontaires-yser", "kigali-1916", "tabora", "force-publique"] },
    { id: "volontaires-yser", epoque: "congo-belge", annee: 1914.8, date: "Août 1914 – 1918", titre: "Les volontaires congolais sur l'Yser : 32 héros dans les tranchées d'Europe", icone: "🎖️", lieu: "Namur, Anvers, l'Yser (Belgique)",
      resume: "Au moins 32 Congolais vivant en Belgique s'engagent dans l'armée belge et combattent l'Allemagne en Europe.",
      recit: ["Le 4 août 1914, l'Allemagne envahit la Belgique. Le 5 août, un décret royal crée un corps de volontaires. Parmi les jeunes gens qui s'engagent se trouvent au moins 32 Congolais vivant en Belgique : étudiants, domestiques, marins, ouvriers. Personne ne les y obligeait. Ils choisissent de se battre.",
        "Ils combattent à Namur, à Anvers, puis sur l'Yser, ce petit fleuve de Flandre où l'armée belge arrête l'avancée allemande en octobre 1914. Honoré Kulu et Eugène Bonkakou participent à une attaque belge pendant la bataille de l'Yser ; Joseph Adipanga se bat à Tervate et Stuivekenskerke.",
        "Paul Panda Farnana, l'agronome, et Albert Kudjabo sont faits prisonniers dès 1914 et passent la guerre dans des camps allemands. Environ un tiers de ces 32 volontaires meurent entre 1914 et 1918, au combat, de blessures ou de maladie.",
        "Après la guerre, ces hommes ne reçoivent ni la même pension ni la même reconnaissance que leurs camarades belges. C'est l'historienne Griet Brosens qui, en 2014, a retrouvé leurs noms et leurs parcours. Leur mémoire est désormais honorée lors des commémorations du square Riga, à Schaerbeek."],
      enfants: "En 1914, des Congolais qui vivaient en Belgique ont décidé de défendre ce pays attaqué. Ils se sont battus dans des tranchées pleines de boue, très loin de chez eux.",
      pourquoi: "Ils ont donné leur jeunesse pour la liberté d'un pays qui colonisait le leur. Leur courage oblige l'Europe à se souvenir que l'Afrique a aussi versé son sang pour elle.",
      saviez: "Captif en Allemagne, Panda Farnana en ressort encore plus déterminé : en 1919, il fonde l'Union congolaise et réclame des écoles et des droits pour ses compatriotes.",
      liens: ["panda-farnana", "volontaires-1914", "tabora", "cameroun-1914"] },
    { id: "kigali-1916", epoque: "congo-belge", annee: 1916.35, date: "Avril – juin 1916", titre: "Kigali, Usumbura, Kitega : la Force publique chasse l'armée allemande du Rwanda et du Burundi", icone: "⚔️", lieu: "Rwanda et Burundi actuels",
      resume: "En deux mois, les soldats congolais s'emparent des capitales allemandes du Rwanda et du Burundi.",
      recit: ["Au printemps 1916, après deux ans à défendre la frontière du Kivu et de la Ruzizi, la Force publique passe à l'attaque. La brigade Nord du colonel Molitor franchit la frontière au nord du lac Kivu ; la brigade Sud du colonel Olsen remonte par la Ruzizi.",
        "Le 6 mai 1916, les soldats congolais entrent dans Kigali. Le 6 juin, ils prennent Usumbura (aujourd'hui Bujumbura) et, le 16 juin, Kitega (Gitega), siège du pouvoir allemand au Burundi. En quelques semaines, l'armée allemande perd tout le Rwanda et le Burundi.",
        "Ces victoires ouvrent la route de Tabora. Après la guerre, la Société des Nations confie le Rwanda et le Burundi à la Belgique (mandat de 1922) : pendant quarante ans, ces deux pays seront administrés depuis Bruxelles et, pour certaines affaires, depuis Léopoldville, avec le Congo belge."],
      enfants: "En 1916, des soldats congolais ont traversé les collines du Rwanda et du Burundi et ont battu l'armée allemande à Kigali et à Bujumbura.",
      pourquoi: "C'est un moment où des soldats congolais ont pesé sur le destin de toute la région des Grands Lacs.",
      saviez: "De 1925 à 1960, le Ruanda-Urundi était uni administrativement au Congo belge, avec un vice-gouverneur général.",
      debat: "« Libérer » ou « conquérir » ? Pour les Alliés, il s'agissait de chasser l'Allemagne ; pour les Rwandais et les Burundais, ce fut le passage d'un colonisateur à un autre. Les deux regards sont vrais.",
      liens: ["tabora", "lac-tanganyika-1916", "mahenge-1917"] },
    { id: "lac-tanganyika-1916", epoque: "congo-belge", annee: 1916.5, date: "1915 – juillet 1916", titre: "La bataille du lac Tanganyika : hydravions, canonnières et la prise de Kigoma", icone: "🛩️", lieu: "Lac Tanganyika, Albertville (Kalemie), Kigoma",
      resume: "Sur le plus long lac d'Afrique, Congolais, Belges et Britanniques brisent la flotte allemande.",
      recit: ["En 1914, l'Allemagne domine le lac Tanganyika avec ses navires armés, dont le grand vapeur Graf von Götzen. Depuis Kigoma, elle menace la rive congolaise et Albertville (Kalemie).",
        "Les Alliés répondent par une aventure incroyable : deux vedettes britanniques, Mimi et Toutou, sont acheminées à travers l'Afrique australe et le Katanga par le rail, la route et la brousse, grâce au travail de centaines de porteurs et d'ouvriers. Elles capturent ou coulent des navires allemands avec l'aide de canonnières belges.",
        "Puis vient l'aviation : depuis une base installée près d'Albertville, des hydravions de la Force publique bombardent le port de Kigoma et le Graf von Götzen en juin 1916 — l'une des premières opérations aériennes de l'histoire de l'Afrique centrale. Le 26 juillet, les Allemands sabordent leur navire ; Kigoma tombe le 29 juillet 1916.",
        "Le Graf von Götzen a été renfloué après la guerre et rebaptisé Liemba : il a navigué sur le lac pendant près d'un siècle, comme un témoin flottant de cette histoire."],
      enfants: "Sur le grand lac Tanganyika, il y a eu une bataille avec des bateaux et même des avions qui se posaient sur l'eau ! Le port allemand de Kigoma a été pris.",
      pourquoi: "Le lac Tanganyika, frontière naturelle du Congo, a été un champ de bataille mondial : l'Est du Congo n'a jamais été « loin » de l'histoire du monde.",
      saviez: "Kalemie s'appelait Albertville : c'est de là que partaient les hydravions en 1916.",
      liens: ["kigali-1916", "tabora"] },
    { id: "mahenge-1917", epoque: "congo-belge", annee: 1917.75, date: "Juillet – 9 octobre 1917", titre: "Mahenge 1917 : la deuxième campagne victorieuse au cœur de la Tanzanie", icone: "🏔️", lieu: "Mahenge, Dodoma, Kilosa (Tanzanie)",
      resume: "À la demande des Britanniques, la Force publique repart en campagne et prend Mahenge.",
      recit: ["Après Tabora, l'armée allemande du général von Lettow-Vorbeck refuse de se rendre et se retire vers le sud de la Tanzanie. En juillet 1917, à la demande du gouvernement britannique, la Force publique repart en campagne vers la région de Dodoma et de Kilosa.",
        "Sous le commandement du colonel Armand Huyghé, les bataillons congolais montent à l'assaut du plateau de Mahenge à partir de la fin août. Le 9 octobre 1917, Mahenge tombe. À ce moment, l'armée belgo-congolaise contrôle environ un tiers de l'ancienne Afrique orientale allemande.",
        "Le prix humain est énorme, surtout pour les porteurs : sur environ 20 000 porteurs recrutés au Ruanda-Urundi pour cette campagne, deux sur trois ne sont jamais rentrés chez eux."],
      enfants: "En 1917, les soldats congolais ont encore marché très loin, jusqu'au milieu de la Tanzanie, et ont gagné à Mahenge. Beaucoup de porteurs sont morts de fatigue et de maladie.",
      pourquoi: "Ces victoires lointaines sont nées du courage d'hommes ordinaires. Les porteurs, sans armes et sans médailles, sont les héros les plus oubliés de cette guerre.",
      saviez: "En 1919, la Belgique rend aux Britanniques les régions de Tabora et de Kigoma, et garde le Rwanda et le Burundi.",
      liens: ["tabora", "porteurs-1914"] },
    /* ===== Seconde Guerre mondiale ===== */
    { id: "fp-1940-1945", epoque: "congo-belge", annee: 1942.5, date: "1940 – 1945", titre: "Du Nigeria à la Birmanie : le Congo porte la Belgique libre", icone: "🌍", lieu: "Congo, Nigeria, Égypte, Palestine, Madagascar, Birmanie",
      resume: "Pendant que la Belgique est occupée, les soldats, les mineurs et les paysans congolais soutiennent l'effort de guerre allié.",
      recit: ["En mai 1940, l'Allemagne nazie occupe la Belgique. Le gouvernement belge s'installe à Londres et, sans territoire, ne vit plus que par le Congo : son cuivre, son étain, son caoutchouc, son or, son uranium et ses soldats financent et nourrissent la Belgique libre.",
        "Après la victoire de Saïo en 1941, une brigade de la Force publique d'environ 13 000 hommes est envoyée au Nigeria en juillet 1942, pour parer à une menace venue du Dahomey contrôlé par Vichy. À partir de juin 1943, les troupes congolaises gardent la région du canal de Suez en Égypte, puis stationnent au Moyen-Orient. Une unité médicale congolaise, la 10ᵉ ambulance (Casualty Clearing Station), soigne les blessés à Madagascar puis en Birmanie, aux côtés des troupes d'Afrique de l'Est.",
        "Au Congo, l'« effort de guerre » se paie cher : travail obligatoire augmenté, cultures imposées, cadences épuisantes dans les mines. En 1944, la garnison de Luluabourg se mutine, et des grèves éclatent : les Congolais demandent que leurs sacrifices soient reconnus."],
      enfants: "Pendant la Deuxième Guerre mondiale, la Belgique était occupée. Le Congo l'a aidée avec ses soldats, ses mines et le travail très dur de ses habitants.",
      pourquoi: "Le Congo n'a pas seulement « participé » à la guerre : il a porté sur ses épaules un État européen en exil. Cette dette morale fait partie de notre histoire commune.",
      saviez: "Des infirmiers et brancardiers congolais ont soigné des soldats alliés jusqu'en Birmanie, en Asie !",
      liens: ["saio", "uranium", "tabora"] },
    /* ===== Le Zaïre, puissance régionale ===== */
    { id: "rumba-afrique-est", epoque: "zaire", annee: 1974.3, date: "Années 1960 – 1980", titre: "La rumba congolaise conquiert l'Afrique de l'Est", icone: "🎸", lieu: "Nairobi, Dar es Salaam, Kampala",
      resume: "Sans armée ni diplomates, les musiciens congolais deviennent les rois des nuits d'Afrique de l'Est.",
      recit: ["Dès les années 1960, des orchestres congolais partent vers la Tanzanie, puis vers le Kenya. Dans les années 1970, Nairobi devient une deuxième capitale de la musique congolaise : l'Orchestra Super Mazembe (arrivé en 1974), Les Mangelepa, puis Samba Mapangala, né à Matadi, avec son Orchestra Virunga.",
        "Ils chantent en lingala, mais aussi en swahili, et mélangent la rumba avec les rythmes locaux. Des chansons comme « Shauri Yako » ou « Vunja Mifupa » font danser l'Afrique de l'Est. Les Mangelepa sont célèbres de l'Ouganda au Malawi.",
        "C'est une autre forme de puissance : le « soft power » congolais. Aujourd'hui encore, dans les bars de Nairobi, de Kampala ou de Dar es Salaam, la rumba congolaise reste la musique des grandes occasions."],
      enfants: "Des musiciens congolais sont partis au Kenya et en Tanzanie. Là-bas, tout le monde dansait sur leur rumba, et beaucoup de gens ont appris des mots de lingala !",
      pourquoi: "Notre culture a conquis des cœurs bien au-delà de nos frontières. C'est une fierté et une richesse que personne ne peut piller.",
      saviez: "En 2021, l'UNESCO a inscrit la rumba congolaise au patrimoine culturel immatériel de l'humanité.",
      liens: ["rumba", "rumba-unesco", "cepgl-1976"] },
    { id: "cepgl-1976", epoque: "zaire", annee: 1976.7, date: "20 septembre 1976", titre: "La CEPGL : quand Kinshasa était le pivot des Grands Lacs", icone: "🤝", lieu: "Gisenyi (Rwanda), Goma, Bukavu, Bujumbura",
      resume: "Mobutu, Habyarimana et Bagaza créent la Communauté économique des pays des Grands Lacs, dominée par le géant zaïrois.",
      recit: ["Dans les années 1970, le Zaïre est le géant de l'Afrique centrale : 2 345 000 km², contre environ 26 000 km² pour le Rwanda et 28 000 km² pour le Burundi ; une population environ cinq fois plus nombreuse que celle de chacun de ses voisins ; le cuivre du Shaba, le fleuve, les barrages d'Inga. Mobutu est l'un des chefs d'État les plus influents du continent, et Kinshasa a accueilli dès 1967 le sommet de l'Organisation de l'unité africaine.",
        "Le 20 septembre 1976, à Gisenyi, au bord du lac Kivu, Mobutu signe avec Juvénal Habyarimana (Rwanda) et Jean-Baptiste Bagaza (Burundi) la convention qui crée la Communauté économique des pays des Grands Lacs (CEPGL). Objectifs : la sécurité commune, la libre circulation, des projets économiques partagés.",
        "La CEPGL se dote d'institutions communes : une banque de développement installée à Goma, un institut de recherche agronomique au Burundi, une société commune d'électricité qui exploite la centrale hydroélectrique Ruzizi II, partagée entre les trois pays. Dans cette communauté, le poids du Zaïre est écrasant : Mobutu y joue le rôle de « grand frère », d'arbitre et de protecteur des régimes voisins.",
        "Mais attention, dit le professeur : le Zaïre ne gouvernait ni le Rwanda ni le Burundi, qui étaient des États souverains. Sa puissance était surtout une influence — politique, économique, militaire et culturelle. Et elle reposait sur un homme et sur le soutien des puissances occidentales pendant la guerre froide, plus que sur des institutions solides. C'est pourquoi elle s'est effondrée si vite après 1994."],
      enfants: "En 1976, le Zaïre, le Rwanda et le Burundi ont créé une communauté pour travailler ensemble. Le Zaïre, beaucoup plus grand, était comme le grand frère de la famille.",
      pourquoi: "La géographie fait du Congo la puissance naturelle de l'Afrique centrale. La vraie question est : cette puissance sert-elle le peuple et la paix ?",
      saviez: "La CEPGL a été paralysée par les guerres à partir de 1996-1998 ; des efforts pour la relancer existent depuis les années 2000.",
      debat: "Mobutu, protecteur ou parrain ? Il a soutenu des régimes voisins et servi de médiateur, mais ce sont aussi ces voisins, devenus ses adversaires, qui ont envahi le Zaïre en 1996. Les historiens discutent encore de cette « puissance aux pieds d'argile ».",
      liens: ["rwanda-1990", "gbadolite-1989", "zaire-tchad-1983", "mobutu"] },
    { id: "zaire-tchad-1983", epoque: "zaire", annee: 1983.5, date: "Juillet 1983", titre: "Les paras zaïrois au Tchad : une armée africaine hors de ses frontières", icone: "🪂", lieu: "N'Djamena (Tchad)",
      resume: "Mobutu envoie jusqu'à environ 2 000 parachutistes soutenir le gouvernement tchadien face à l'offensive appuyée par la Libye.",
      recit: ["En 1983, le Tchad est déchiré par la guerre : le gouvernement de Hissène Habré affronte une rébellion soutenue par la Libye de Kadhafi. En juillet, Mobutu envoie d'abord 250 parachutistes à N'Djamena, puis environ 2 000 hommes, aux côtés de l'opération française Manta.",
        "Pour l'époque, c'est rare : une armée d'Afrique noire projetée à plus de 1 000 km de ses frontières. Le Zaïre se pose en gendarme et en allié indispensable de l'Occident en Afrique centrale.",
        "Le professeur nuance : cette même armée zaïroise avait eu besoin des troupes marocaines et françaises pour repousser les rebelles au Shaba en 1977 et 1978. La puissance de Mobutu était réelle à l'extérieur, mais fragile à l'intérieur."],
      enfants: "En 1983, des soldats parachutistes zaïrois sont allés aider le Tchad, un pays très loin au nord.",
      pourquoi: "Cela montre le rang qu'avait le Zaïre sur la scène africaine et internationale dans les années 1980.",
      saviez: "Mobutu a aussi soutenu des mouvements armés en Angola (FNLA, puis UNITA), ce qui faisait du Zaïre un acteur majeur de la guerre froide en Afrique australe.",
      liens: ["shaba", "gbadolite-1989", "cepgl-1976"] },
    { id: "gbadolite-1989", epoque: "zaire", annee: 1989.47, date: "22 juin 1989", titre: "Gbadolite : Mobutu, faiseur de paix pour l'Angola", icone: "🕊️", lieu: "Gbadolite (Nord-Ubangi)",
      resume: "Devant 18 chefs d'État africains, Mobutu fait se serrer la main José Eduardo dos Santos et Jonas Savimbi.",
      recit: ["Le 22 juin 1989, dans son palais de Gbadolite, au bord de l'Ubangi, Mobutu réunit 18 chefs d'État africains. Sous sa médiation, le président angolais José Eduardo dos Santos et le chef rebelle Jonas Savimbi (UNITA) se serrent la main et acceptent un cessez-le-feu. Les images font le tour du monde.",
        "Mais l'accord est fragile : les deux camps ne comprennent pas la même chose, Savimbi le rejette quelques semaines plus tard et la guerre reprend. La paix angolaise sera finalement signée à Bicesse, au Portugal, le 31 mai 1991.",
        "Gbadolite, surnommée le « Versailles de la jungle », symbolise alors la puissance diplomatique de Mobutu : c'est au Zaïre que l'Afrique vient négocier ses guerres."],
      enfants: "En 1989, Mobutu a invité les ennemis de la guerre en Angola dans son palais de Gbadolite et leur a fait se serrer la main pour essayer de faire la paix.",
      pourquoi: "Le Congo a souvent été un lieu de médiation pour toute l'Afrique : un rôle qu'il peut retrouver.",
      saviez: "En 1991, des négociations sur la guerre du Rwanda passeront aussi par N'Sele et Gbadolite.",
      debat: "Mobutu était-il un médiateur neutre ? Non : il soutenait l'UNITA de Savimbi. Il était à la fois arbitre et partie, ce qui explique en partie l'échec de Gbadolite.",
      liens: ["rwanda-1990", "cepgl-1976", "mobutu"] },
    { id: "rwanda-1990", epoque: "zaire", annee: 1990.75, date: "Octobre 1990 – 1991", titre: "1990 : les soldats de Mobutu au Rwanda, puis la médiation de N'Sele", icone: "🛡️", lieu: "Kigali, Gabiro (Rwanda), N'Sele (Kinshasa)",
      resume: "Quand le FPR attaque le Rwanda, Mobutu envoie sa garde d'élite sauver le régime d'Habyarimana, puis devient médiateur.",
      recit: ["Le 1ᵉʳ octobre 1990, le Front patriotique rwandais (FPR), venu d'Ouganda, envahit le nord-est du Rwanda. Le président Habyarimana, allié de Mobutu, appelle à l'aide. Mobutu envoie aussitôt des soldats d'élite, dont des unités de la Division spéciale présidentielle (DSP) : ils aident à repousser le FPR dans la région de Gabiro.",
        "Mais l'indiscipline des troupes zaïroises (pillages, exactions) provoque des plaintes, et elles quittent le Rwanda au bout de quelques semaines seulement. Mobutu se replace alors en médiateur : le 29 mars 1991, à N'Sele, près de Kinshasa, le gouvernement rwandais et le FPR signent, sous l'égide de l'OUA, un accord de cessez-le-feu, amendé à Gbadolite en septembre 1991, avant que les négociations ne se poursuivent à Arusha, en Tanzanie.",
        "Le professeur tire la leçon : en 1990, le sort du régime rwandais se décide en partie à Kinshasa. Quatre ans plus tard, tout bascule : génocide contre les Tutsi au Rwanda, fuite de plus d'un million de réfugiés et des génocidaires au Kivu, puis invasion du Zaïre en 1996 par le Rwanda, l'Ouganda et le Burundi. Une puissance qui n'a pas de bases solides peut s'écrouler en quelques mois."],
      enfants: "En 1990, Mobutu a envoyé des soldats aider le président du Rwanda. Puis il a organisé une réunion près de Kinshasa pour arrêter la guerre. Mais quelques années plus tard, la situation s'est retournée contre le Zaïre.",
      pourquoi: "Comprendre 1990, c'est comprendre pourquoi la guerre est arrivée chez nous en 1996 : l'histoire du Congo et celle de ses voisins sont liées.",
      saviez: "N'Sele, au bord du fleuve près de Kinshasa, était le domaine de Mobutu où fut fondé le MPR en 1967.",
      liens: ["cepgl-1976", "refugies-1994", "afdl", "masisi-1993"] },
    /* ===== Le Kivu : plus de 30 ans de guerres ===== */
    { id: "masisi-1993", epoque: "guerres", annee: 1993.2, date: "Mars – juillet 1993", titre: "Masisi 1993 : les premières flammes de la guerre du Kivu", icone: "🔥", lieu: "Ntoto (Walikale), Masisi, Bwito (Nord-Kivu)",
      resume: "Des conflits pour la terre et la nationalité dégénèrent en violences de masse au Nord-Kivu.",
      recit: ["Pour comprendre les guerres du Kivu, il faut remonter loin. À l'époque coloniale, la Belgique a déplacé des dizaines de milliers de paysans du Rwanda vers le Masisi pour travailler dans les plantations. D'autres migrations, plus anciennes ou plus récentes, ont suivi. Sur des collines fertiles mais surpeuplées, la terre devient l'objet de toutes les rivalités entre les communautés hunde, nyanga, nande, tembo et les populations rwandophones (hutu et tutsi).",
        "La question de la nationalité envenime tout : une loi de 1972 accorde la nationalité zaïroise aux personnes d'origine rwandaise ; celle de 1981 la leur retire en grande partie. Des milliers de familles ne savent plus si elles sont congolaises. Les politiciens locaux attisent ces peurs.",
        "En mars 1993, la violence explose au marché de Ntoto (Walikale), puis s'étend au Masisi et au Bwito. Des milices locales (Mai-Mai, Bangirima) et des groupes rwandophones s'affrontent. Des milliers de personnes sont tuées et des dizaines de milliers déplacées. Une paix précaire revient en juillet 1993. Mais la poudrière est prête : un an plus tard, le génocide au Rwanda y jettera une étincelle."],
      enfants: "En 1993, au Nord-Kivu, des voisins se sont disputés pour la terre et pour savoir qui était congolais. La dispute est devenue une guerre. C'est le début de longues souffrances.",
      pourquoi: "Les guerres du Kivu ne sont pas seulement venues de l'extérieur : elles ont aussi des racines locales — la terre, la nationalité, la mauvaise gouvernance — qu'il faut guérir pour avoir la paix.",
      saviez: "La Constitution de 2006 et la loi sur la nationalité de 2004 ont tenté de régler la question de la nationalité, sans la faire disparaître des débats.",
      debat: "Le nombre de morts de 1993 reste discuté (de quelques milliers à plus de 10 000 selon les sources), tout comme les responsabilités. Les historiens insistent sur une idée : aucune communauté du Kivu n'est « étrangère » à son histoire, mais certaines élites ont utilisé l'identité comme une arme.",
      liens: ["refugies-1994", "afdl", "rwanda-1990"] },
    { id: "kasika-1998", epoque: "guerres", annee: 1998.65, date: "24 août 1998", titre: "Kasika et Makobola : les massacres qui ont endeuillé le Sud-Kivu", icone: "🕯️", lieu: "Kasika (Mwenga), Makobola (Fizi), Sud-Kivu",
      resume: "Au début de la deuxième guerre, plus de mille civils sont massacrés à Kasika et dans les villages voisins.",
      recit: ["Trois semaines après le début de la deuxième guerre du Congo, le 24 août 1998, des soldats de la rébellion RCD et de l'armée rwandaise, attaqués par des Mai-Mai, se vengent sur les civils des villages de Kilungutwe, Kalama et Kasika, en territoire de Mwenga. Selon le rapport Mapping de l'ONU, plus de 1 000 personnes sont tuées : hommes, femmes, bébés, prêtres et religieuses.",
        "Parmi les victimes se trouve le mwami François Mubeza, chef coutumier des Nyindu, et son épouse enceinte de jumeaux. Ce massacre devient le symbole de la cruauté de cette guerre.",
        "Quelques mois plus tard, entre le 30 décembre 1998 et le 2 janvier 1999, à Makobola (territoire de Fizi), environ 800 personnes sont tuées dans des représailles semblables. Ces crimes, comme des centaines d'autres, n'ont jamais été jugés."],
      enfants: "En 1998, dans des villages du Sud-Kivu, des soldats ont tué beaucoup de gens innocents. On se souvient d'eux chaque année pour dire : plus jamais ça.",
      pourquoi: "Se souvenir des victimes est un devoir. Réclamer la justice est un droit. Le Dr Denis Mukwege répète que sans justice, il n'y aura pas de paix durable.",
      saviez: "En août 2026, pour le 28ᵉ anniversaire du massacre, le Dr Mukwege a de nouveau demandé une juridiction pénale spéciale pour juger les crimes documentés par le rapport Mapping.",
      liens: ["deuxieme-guerre", "genocost", "mukwege"] },
    { id: "kisangani-2000", epoque: "guerres", annee: 2000.45, date: "5 – 10 juin 2000", titre: "La guerre des Six Jours de Kisangani : deux armées étrangères se battent chez nous", icone: "💥", lieu: "Kisangani (Tshopo)",
      resume: "Les armées rwandaise et ougandaise, censées être alliées, se combattent au cœur d'une ville congolaise.",
      recit: ["En 1999 et 2000, Kisangani, la grande ville du fleuve, est occupée par des armées étrangères. Le Rwanda et l'Ouganda, alliés au départ, se disputent le contrôle de la ville et de ses diamants.",
        "Du 5 au 10 juin 2000, leurs soldats s'affrontent à l'arme lourde, en pleine ville. Des centaines de civils congolais sont tués, des milliers blessés, des quartiers entiers détruits, la cathédrale touchée.",
        "En 2005, la Cour internationale de justice condamne l'Ouganda pour l'occupation de l'Ituri, le pillage des ressources et les violations commises, notamment à Kisangani. En 2022, la Cour fixe les réparations dues par l'Ouganda à la RDC à 325 millions de dollars."],
      enfants: "En 2000, deux armées venues d'autres pays se sont battues dans la ville de Kisangani. Ce sont les Congolais qui en ont souffert.",
      pourquoi: "Cet épisode prouve que la guerre de l'Est était aussi une guerre d'occupation et de pillage menée par des armées étrangères.",
      saviez: "Kisangani est l'une des rares villes au monde où deux armées étrangères se sont affrontées sans qu'aucune des deux soit chez elle.",
      liens: ["deuxieme-guerre", "pillage", "ituri-2003"] },
    { id: "ituri-2003", epoque: "guerres", annee: 2003.4, date: "1999 – 2007", titre: "L'Ituri : la guerre oubliée, l'opération Artémis et les premiers procès de la CPI", icone: "⚖️", lieu: "Bunia, Ituri",
      resume: "Un conflit communautaire attisé par les armées étrangères et l'or fait des dizaines de milliers de morts en Ituri.",
      recit: ["En Ituri, région riche en or, les tensions entre agriculteurs lendu et éleveurs hema sont exploitées par l'armée ougandaise et par des chefs de milices. De 1999 à 2003, des massacres font des dizaines de milliers de morts.",
        "En mai 2003, Bunia sombre dans les tueries. L'Union européenne envoie l'opération Artémis (juin-septembre 2003), dirigée par la France, pour sécuriser la ville, avant le renforcement de la MONUC.",
        "Plusieurs chefs de milice de l'Ituri sont devenus les premiers accusés jugés par la Cour pénale internationale : Thomas Lubanga (UPC), condamné en 2012 pour l'enrôlement d'enfants soldats ; Germain Katanga (FRPI), condamné en 2014 ; Bosco Ntaganda, condamné en 2019 à 30 ans de prison pour crimes de guerre et crimes contre l'humanité."],
      enfants: "En Ituri, des chefs de guerre ont fait combattre des enfants et tué beaucoup de gens. Certains ont été jugés et punis par un grand tribunal international.",
      pourquoi: "L'Ituri a montré au monde que les chefs de guerre congolais pouvaient être jugés. La justice internationale est née en partie de nos souffrances.",
      saviez: "Le premier jugement de l'histoire de la Cour pénale internationale, en 2012, concernait un Congolais : Thomas Lubanga.",
      liens: ["kisangani-2000", "cndp-2006", "justice-trahison"] },
    { id: "bukavu-2004", epoque: "guerres", annee: 2004.45, date: "26 mai – 9 juin 2004", titre: "La crise de Bukavu (2004) : quand des officiers mutins défient la République", icone: "🚨", lieu: "Bukavu (Sud-Kivu)",
      resume: "Les officiers dissidents Jules Mutebusi et Laurent Nkunda s'emparent de Bukavu ; tout le pays se soulève.",
      recit: ["En 2004, la transition « 1 + 4 » est fragile. Fin mai, le colonel Jules Mutebusi et le général Laurent Nkunda, issus de l'ancienne rébellion RCD, refusent l'autorité de l'état-major et attaquent Bukavu. Le 2 juin, ils prennent la ville. Des civils sont tués, des femmes violées.",
        "Dans tout le pays, la colère éclate : des manifestations ont lieu à Kinshasa et dans d'autres villes, contre les mutins et contre l'inaction de la MONUC. Sous la pression nationale et internationale, les mutins se retirent de Bukavu une semaine plus tard.",
        "Pour beaucoup de Congolais, c'est une trahison : des officiers de l'armée nationale ont pris les armes contre leur propre pays, avec, selon les experts de l'ONU, des appuis venus du Rwanda. Un mandat d'arrêt est émis contre Nkunda en 2005."],
      enfants: "En 2004, des soldats révoltés ont pris la ville de Bukavu. Tout le Congo a protesté et ils ont dû partir.",
      pourquoi: "Bukavu 2004 a montré la force de l'unité nationale : quand le Congo est attaqué, le peuple tout entier se lève.",
      saviez: "Nkunda créera en 2006 le CNDP, ancêtre direct du M23.",
      liens: ["sun-city", "cndp-2006", "m23-2012"] },
    { id: "cndp-2006", epoque: "aujourdhui", annee: 2008.85, date: "2006 – 2009", titre: "Le CNDP de Laurent Nkunda, le massacre de Kiwanja et l'accord du 23 mars 2009", icone: "🔥", lieu: "Masisi, Rutshuru, Kiwanja (Nord-Kivu)",
      resume: "La rébellion du CNDP menace Goma ; en 2009, un accord intègre ses combattants dans l'armée… et prépare le M23.",
      recit: ["En 2006, Laurent Nkunda fonde le Congrès national pour la défense du peuple (CNDP). Il prétend protéger les Tutsi congolais contre les FDLR, les miliciens hutu rwandais présents au Kivu depuis 1994. Ses troupes contrôlent une grande partie du Masisi et du Rutshuru.",
        "En octobre-novembre 2008, le CNDP arrive aux portes de Goma. Le 5 novembre 2008, à Kiwanja, des dizaines de civils sont massacrés ; Human Rights Watch accuse les combattants de Nkunda, tandis que des Mai-Mai et des militaires en déroute commettent aussi des crimes.",
        "Coup de théâtre en janvier 2009 : le Rwanda, sous pression internationale, change d'alliance. Nkunda est évincé par son adjoint Bosco Ntaganda, puis arrêté au Rwanda le 22 janvier 2009 ; il n'a jamais été livré à la justice congolaise. Le 23 mars 2009, le CNDP signe un accord avec le gouvernement : ses combattants sont intégrés dans l'armée nationale, et Ntaganda, pourtant recherché par la CPI, devient général des FARDC.",
        "Ce « mixage » d'anciens rebelles dans l'armée, sans tri ni justice, est une erreur que les Congolais paieront cher : en 2012, les mêmes hommes se mutineront et créeront le M23, qui porte le nom de cet accord."],
      enfants: "Un chef rebelle, Laurent Nkunda, a fait la guerre au Nord-Kivu. Ensuite, ses soldats ont été mis dans l'armée congolaise sans être jugés. Plus tard, ils se sont encore révoltés.",
      pourquoi: "Leçon pour les dirigeants : récompenser les chefs de guerre au lieu de les juger, c'est préparer la guerre suivante.",
      saviez: "Le nom « M23 » vient de la date de l'accord du 23 mars 2009.",
      liens: ["bukavu-2004", "m23-2012", "justice-trahison"] },
    { id: "adf-beni", epoque: "aujourdhui", annee: 2014.8, date: "Depuis octobre 2014", titre: "Beni, Butembo, Ituri : les massacres des ADF", icone: "🕯️", lieu: "Beni, Butembo (Nord-Kivu), Ituri",
      resume: "Un groupe armé d'origine ougandaise, rallié à l'État islamique, tue des milliers de civils dans le Grand Nord.",
      recit: ["Les ADF (Forces démocratiques alliées) sont nées en Ouganda dans les années 1990 et se sont installées dans les forêts du territoire de Beni. À partir d'octobre 2014, une vague de massacres à la machette frappe Beni et ses environs : villages, champs, hôpitaux, églises.",
        "Depuis 2019, une partie de leurs attaques est revendiquée par l'État islamique. Les bilans varient selon les sources : plus de 1 000 civils tués en quatre ans selon Human Rights Watch dès 2018, au moins 6 000 morts depuis 2013 selon l'épiscopat congolais, et bien plus selon la société civile locale.",
        "L'armée congolaise mène des opérations, y compris conjointes avec l'armée ougandaise depuis 2021. Mais en décembre 2026, Human Rights Watch signale encore une nouvelle vague de meurtres autour de Beni. Le colonel Mamadou Ndala, héros de la victoire de 2013 contre le M23, est tué dans une embuscade près de Beni le 2 janvier 2014."],
      enfants: "Dans la région de Beni, un groupe armé très cruel attaque les villages depuis 2014. Les habitants sont très courageux et demandent la paix.",
      pourquoi: "Les victimes de Beni ne doivent pas être oubliées parce que les caméras regardent ailleurs.",
      saviez: "Les habitants de Beni et Butembo ont organisé des journées « ville morte » et des marches pour exiger la protection des civils.",
      debat: "Qui sont vraiment les ADF ? Les chercheurs (notamment le Groupe d'étude sur le Congo) montrent qu'ils mêlent un noyau islamiste, des complicités locales et des trafics ; certains massacres ont été attribués à d'autres acteurs. La vérité complète reste à établir.",
      liens: ["m23-2012", "m23-2022", "ndala"] },
    { id: "m23-2022", epoque: "aujourdhui", annee: 2022.45, date: "Novembre 2021 – 2024", titre: "Le retour du M23 (2021-2024) : Bunagana, Kishishe et la naissance de l'AFC", icone: "⚠️", lieu: "Rutshuru, Bunagana, Kishishe, Sake (Nord-Kivu)",
      resume: "Vaincu en 2013, le M23 reprend les armes fin 2021, avec, selon l'ONU, le soutien de l'armée rwandaise.",
      recit: ["Fin 2021, le M23 refait surface dans le territoire de Rutshuru. Entre mars et juin 2022, il s'empare de zones clés, dont la ville-frontière de Bunagana (juin 2022). Les experts de l'ONU documentent des interventions directes de l'armée rwandaise et des livraisons d'armes ; Kigali dément.",
        "Fin novembre 2022, à Kishishe et Bambo, des dizaines de civils sont massacrés ; l'ONU attribue ces tueries au M23. En novembre 2022, l'avancée rebelle pousse environ 180 000 personnes à fuir autour de Kibumba. Des groupes armés locaux, les « Wazalendo » (patriotes en swahili), se mobilisent aux côtés de l'armée.",
        "En décembre 2023, à Nairobi, l'ancien président de la commission électorale Corneille Nangaa annonce la création de l'Alliance Fleuve Congo (AFC), coalition politico-militaire alliée au M23. En 2024, les combats encerclent Sake et menacent Goma. Le processus de Luanda (médiation angolaise) obtient des cessez-le-feu qui ne tiennent pas."],
      enfants: "En 2021, le groupe rebelle M23 est revenu et a pris des villes du Nord-Kivu. Beaucoup de familles ont dû fuir leurs maisons.",
      pourquoi: "Comprendre 2021-2024, c'est comprendre comment Goma a pu tomber en 2025, et pourquoi la vigilance et l'unité sont indispensables.",
      saviez: "Les rapports du Groupe d'experts de l'ONU sont publics : ils sont l'une des meilleures sources pour suivre ce conflit.",
      liens: ["m23-2012", "m23-2025", "justice-trahison"] },
    { id: "justice-trahison", epoque: "aujourdhui", annee: 2025.75, date: "2012 – 2025", titre: "Trahison et justice : ce que les tribunaux ont décidé", icone: "⚖️", lieu: "Kinshasa, La Haye",
      resume: "Des chefs rebelles et des responsables politiques sont condamnés pour crimes de guerre ou pour trahison envers la nation.",
      recit: ["Le professeur commence par une précaution : « traître » est un mot fort. L'historien ne l'emploie pas à la légère ; il présente les faits établis et les décisions de justice, en rappelant que toute personne condamnée en son absence (par contumace) garde le droit d'être rejugée.",
        "Devant la Cour pénale internationale : Thomas Lubanga (2012, 14 ans de prison), Germain Katanga (2014, 12 ans) et Bosco Ntaganda (2019, 30 ans) ont été condamnés pour des crimes commis en Ituri. Ntaganda, ancien chef d'état-major du CNDP puis général des FARDC et cofondateur du M23, s'est rendu à l'ambassade américaine de Kigali en 2013.",
        "Devant la justice congolaise : le 8 août 2024, la Cour militaire de Kinshasa-Gombe condamne à mort, en leur absence, Corneille Nangaa, fondateur de l'AFC, et une vingtaine de coaccusés de l'AFC/M23, pour trahison, crimes de guerre et participation à un mouvement insurrectionnel. Le 30 septembre 2025, la Haute Cour militaire condamne à mort par contumace l'ancien président Joseph Kabila, qu'elle présente comme le chef de la coalition AFC/M23, pour trahison et crimes de guerre ; son camp dénonce un procès politique.",
        "D'autres chefs militaires du M23, comme Sultani Makenga, sont sous sanctions de l'ONU et des États-Unis. Laurent Nkunda, arrêté au Rwanda en 2009, n'a jamais été remis à la justice congolaise. Et des milliers de crimes documentés par le rapport Mapping attendent toujours leurs juges."],
      enfants: "Certains chefs de guerre ont été jugés par des tribunaux, au Congo et dans le monde, pour avoir fait du mal au peuple et pris les armes contre leur pays.",
      pourquoi: "Un peuple qui oublie ceux qui l'ont trahi se condamne à revivre la trahison. Mais un peuple juste juge selon le droit, pas selon la rumeur.",
      saviez: "La RDC a rétabli l'application de la peine de mort en 2024, mais aucune exécution de ces condamnés n'a eu lieu à ce jour ; les principaux condamnés de l'AFC/M23 sont hors de portée de la justice.",
      debat: "Pour certains, ces condamnations sont une réponse nécessaire à l'agression ; pour d'autres, elles risquent de compliquer les négociations de paix (Doha, Washington). Les historiens de demain jugeront avec le recul et les archives.",
      liens: ["m23-2022", "m23-2025", "ituri-2003", "cndp-2006", "j-kabila"] }
  ];
  N.forEach(function (e) { E.push(e); });

  /* Sources, accroches, vidéos et lieux des nouvelles histoires */
  var X = {
    "cameroun-1914": [["zana2015", "strachan2004", "encyclo1418"], "1914 : bien avant l'Yser et Tabora, des soldats congolais marchaient déjà vers le Cameroun.", "Force publique campagne du Cameroun 1914 1916", [[3.0, 14.5, "Front du Cameroun"], [-0.7, 17.6, "Vers la Sangha"]]],
    "volontaires-yser": [["brosens2014", "leroy2023", "ndaywel1998"], "Ils n'étaient que 32. Personne ne les obligeait. Ils sont allés mourir pour un pays qui colonisait le leur.", "soldats congolais Première Guerre mondiale Belgique Yser Panda Farnana", [[-4.32, 15.3, "Congo → Belgique (front de l'Yser)"]]],
    "kigali-1916": [["strachan2004", "encyclo1418", "paice2007"], "Mai 1916 : des soldats congolais entrent dans Kigali. Un mois plus tard, Bujumbura tombe.", "Force publique 1916 Kigali Rwanda Burundi campagne", [[-1.95, 30.06, "Kigali (6 mai 1916)"], [-3.38, 29.36, "Usumbura (6 juin)"], [-3.43, 29.93, "Kitega (16 juin)"]]],
    "lac-tanganyika-1916": [["strachan2004", "paice2007"], "Des hydravions au-dessus du lac Tanganyika en 1916 : l'Est du Congo dans la guerre du monde.", "bataille du lac Tanganyika 1916 Graf von Götzen Mimi Toutou", [[-5.94, 29.19, "Albertville (Kalemie)"], [-4.88, 29.63, "Kigoma (29 juillet 1916)"]]],
    "mahenge-1917": [["paice2007", "strachan2004", "encyclo1418"], "Deux porteurs sur trois ne sont jamais rentrés. Voici leur histoire.", "Mahenge 1917 Force publique", [[-8.68, 36.72, "Mahenge (9 octobre 1917)"], [-6.17, 35.75, "Dodoma"]]],
    "fp-1940-1945": [["killingray2010", "weller1942", "vanderstraeten1985"], "Sans le Congo, la Belgique libre n'aurait pas tenu. Et le monde ne le sait pas.", "Force publique Seconde Guerre mondiale Congo belge", [[-5.9, 22.42, "Luluabourg (mutinerie 1944)"], [-4.32, 15.3, "Léopoldville"], [-11.66, 27.48, "Élisabethville (mines)"]]],
    "rumba-afrique-est": [["stewart2000", "citizen_rumba"], "Ils n'avaient ni armée ni ambassade. Ils avaient des guitares. Et ils ont conquis l'Afrique de l'Est.", "Super Mazembe Shauri Yako Samba Mapangala Virunga rumba Kenya", [[-1.29, 36.82, "Nairobi"], [-6.79, 39.21, "Dar es Salaam"], [0.35, 32.58, "Kampala"], [-4.32, 15.3, "Kinshasa"]]],
    "cepgl-1976": [["cepgl1976", "callaghy1984", "youngturner1985", "schatzberg1991"], "En 1976, dans la région des Grands Lacs, tout passait par Kinshasa.", "CEPGL Communauté économique des pays des Grands Lacs Mobutu", [[-1.70, 29.26, "Gisenyi (siège)"], [-1.68, 29.22, "Goma (banque)"], [-2.65, 29.0, "Centrale Ruzizi II"], [-3.38, 29.36, "Bujumbura"]]],
    "zaire-tchad-1983": [["nolutshungu1996", "youngturner1985", "schatzberg1991"], "1983 : des paras zaïrois sautent sur le Tchad. Le Zaïre est alors l'une des armées qui comptent en Afrique.", "Zaïre troupes Tchad 1983 Mobutu Habré", [[12.11, 15.04, "N'Djamena (Tchad)"], [-4.32, 15.3, "Kinshasa"]]],
    "gbadolite-1989": [["csm1989", "schatzberg1991"], "Dix-huit chefs d'État dans un palais au bord de l'Ubangi : l'Afrique venait négocier chez Mobutu.", "Gbadolite 1989 Mobutu dos Santos Savimbi", [[4.28, 21.0, "Gbadolite"]]],
    "rwanda-1990": [["prunier1995", "hrw1995", "nsele1991"], "En 1990, le sort du régime rwandais se jouait en partie à Kinshasa. Quatre ans plus tard, tout bascule.", "Mobutu Rwanda 1990 DSP N'Sele cessez-le-feu", [[-1.95, 30.06, "Kigali"], [-1.55, 30.38, "Gabiro"], [-4.37, 15.5, "N'Sele (29 mars 1991)"]]],
    "masisi-1993": [["hrw1996", "mararo1997", "mapping2010", "vlassenroot2004"], "Avant les armées étrangères, il y eut une querelle de terre. Puis la terre a brûlé.", "guerre de Masisi 1993 Nord-Kivu histoire", [[-1.4, 28.8, "Masisi"], [-1.25, 28.55, "Ntoto (Walikale)"], [-1.2, 29.2, "Bwito (Rutshuru)"]]],
    "kasika-1998": [["mapping2010", "hrw1999", "mukwege2016"], "24 août 1998 : un village, un roi, des prêtres, des bébés. Plus de mille vies effacées en un jour.", "massacre de Kasika 1998 mémoire", [[-3.0, 28.5, "Kasika (Mwenga)"], [-3.9, 29.12, "Makobola (Fizi)"]]],
    "kisangani-2000": [["cij2005", "mapping2010", "prunier2009"], "Deux armées étrangères se sont fait la guerre au milieu d'une ville congolaise. Les morts étaient congolais.", "guerre des six jours Kisangani 2000", [[0.52, 25.2, "Kisangani"]]],
    "ituri-2003": [["cpi", "mapping2010", "autesserre2010"], "Le premier jugement de l'histoire de la Cour pénale internationale concernait un chef de guerre congolais.", "Ituri guerre 1999 2003 Artemis Bunia Lubanga", [[1.56, 30.25, "Bunia"], [2.1, 30.6, "Mines d'or (Mongbwalu)"]]],
    "bukavu-2004": [["stearns2011", "experts_onu", "autesserre2010"], "Juin 2004 : des officiers retournent leurs armes contre la République. Le peuple se lève.", "crise de Bukavu 2004 Mutebusi Nkunda", [[-2.5, 28.86, "Bukavu"]]],
    "cndp-2006": [["hrw2009", "stearns2012", "experts_onu"], "Le nom M23 est né d'un accord de paix. C'est toute la tragédie de l'Est.", "CNDP Laurent Nkunda 2008 Kiwanja Goma", [[-1.4, 28.8, "Masisi"], [-1.18, 29.44, "Kiwanja"], [-1.68, 29.22, "Goma"]]],
    "adf-beni": [["hrw2026", "experts_onu", "autesserre2010"], "À Beni, depuis 2014, on enterre trop souvent. Le monde regarde ailleurs ; pas nous.", "massacres de Beni ADF", [[0.49, 29.47, "Beni"], [0.13, 29.29, "Butembo"], [1.56, 30.25, "Bunia"]]],
    "m23-2022": [["experts2025", "crisisgroup2025", "presse2026"], "Vaincu en 2013, le M23 revient en 2021. Il faut comprendre comment, pour que cela n'arrive plus.", "M23 2022 Bunagana Rutshuru Kishishe", [[-1.29, 29.6, "Bunagana"], [-1.33, 29.07, "Kishishe"], [-1.55, 29.04, "Sake"], [-1.53, 29.3, "Kibumba"]]],
    "justice-trahison": [["cpi", "justice2024", "experts2025"], "Qui a trahi la nation ? Voici ce que les juges — et non la rumeur — ont décidé.", "condamnation Nangaa Kabila Ntaganda CPI", [[-4.32, 15.3, "Kinshasa"], [-1.68, 29.22, "Goma"]]]
  };
  Object.keys(X).forEach(function (k) { S[k] = X[k][0]; A[k] = X[k][1]; V[k] = X[k][2]; L[k] = X[k][3]; });
  S["m23-2025"] = (S["m23-2025"] || []).concat(["doha2025", "crisisgroup2025", "experts2025"]);

  /* ---------------- Nouvelles personnalités ---------------- */
  W.CATEGORIES_PERSONNAGES.militaires = "Soldats et anciens combattants";
  W.CATEGORIES_PERSONNAGES.justice = "Chefs de guerre condamnés ou poursuivis";
  [
    { id: "volontaires-1914", nom: "Les 32 volontaires congolais de 1914", dates: "1914 – 1918", cat: ["militaires", "temoins"], emoji: "🎖️", role: "Congolais engagés volontaires dans l'armée belge en Europe", bio: "Paul Panda Farnana, Albert Kudjabo, Joseph Adipanga, Honoré Kulu, Eugène Bonkakou et leurs camarades : au moins 32 Congolais vivant en Belgique s'engagent en 1914. Ils combattent à Namur, Anvers et sur l'Yser ; plusieurs sont faits prisonniers, environ un tiers meurent avant 1918. Oubliés pendant un siècle, ils ont été retrouvés par l'historienne Griet Brosens.", refs: ["brosens2014", "leroy2023"], liens: ["volontaires-yser", "panda-farnana"], meconnu: true },
    { id: "porteurs-1914", nom: "Les porteurs de la Grande Guerre", dates: "1914 – 1918", cat: ["militaires", "temoins"], emoji: "🧺", role: "Les héros sans armes des campagnes d'Afrique de l'Est", bio: "Des dizaines de milliers d'hommes du Congo et du Ruanda-Urundi ont été réquisitionnés pour porter vivres, munitions et blessés sur des centaines de kilomètres. Les chercheurs estiment qu'environ 29 000 personnes sont mortes du côté congolais pendant la campagne d'Afrique de l'Est, dont des milliers de porteurs. Ils n'ont ni tombe, ni médaille : cette page est leur monument.", refs: ["ngongo2018", "paice2007", "leroy2023"], liens: ["tabora", "mahenge-1917"], meconnu: true },
    { id: "soldats-saio", nom: "Les soldats de Tabora et de Saïo", dates: "1916 · 1941", cat: ["militaires"], emoji: "🪖", role: "Les vainqueurs congolais de l'Allemagne et de l'Italie fasciste", bio: "Soldats de la Force publique, souvent venus du Katanga, du Kasaï, du Maniema et de l'Uele, ils ont battu l'armée allemande à Kigali, Tabora et Mahenge (1916-1917), puis l'armée italienne à Asosa, Gambela et Saïo (1941). Leurs noms ont rarement été retenus par les livres ; leur victoire, si.", refs: ["strachan2004", "weller1942", "encyclo1418"], liens: ["tabora", "saio", "fp-1940-1945"], meconnu: true },
    { id: "cirimwami", nom: "Peter Cirimwami Nkuba", dates: "† janvier 2025", cat: ["militaires", "politique"], emoji: "🎖️", role: "Général, gouverneur militaire du Nord-Kivu, tombé au front", bio: "Gouverneur militaire du Nord-Kivu, le général-major Peter Cirimwami meurt des suites de blessures reçues au front, près de Sake, en janvier 2025, quelques jours avant la chute de Goma face à l'AFC/M23 appuyée par l'armée rwandaise. Il est inhumé à Kinshasa.", refs: ["experts2025", "crisisgroup2025"], liens: ["m23-2025", "m23-2022"], meconnu: false },
    { id: "nkunda", nom: "Laurent Nkunda", dates: "né en 1967", cat: ["justice"], emoji: "⚖️", role: "Chef du CNDP (2006-2009)", bio: "Officier issu de la rébellion RCD, il participe à la prise de Bukavu en 2004 avec Jules Mutebusi, puis fonde le CNDP en 2006. Ses troupes sont accusées de crimes graves, notamment à Kiwanja (2008). Un mandat d'arrêt congolais est émis contre lui en 2005. Arrêté au Rwanda en janvier 2009, il n'a jamais été remis à la justice congolaise.", refs: ["hrw2009", "stearns2012"], liens: ["bukavu-2004", "cndp-2006"], meconnu: false },
    { id: "ntaganda", nom: "Bosco Ntaganda", dates: "né en 1973", cat: ["justice"], emoji: "⚖️", role: "Chef de guerre condamné par la CPI à 30 ans de prison", bio: "Surnommé « Terminator », il est passé par les milices de l'Ituri (UPC), le CNDP, puis l'armée congolaise, dont il devient général en 2009 malgré un mandat de la CPI, avant de cofonder le M23 en 2012. Il se rend à l'ambassade des États-Unis à Kigali en 2013. En 2019, la CPI le condamne à 30 ans de prison pour crimes de guerre et crimes contre l'humanité.", refs: ["cpi", "stearns2012"], liens: ["ituri-2003", "cndp-2006", "m23-2012"], meconnu: false },
    { id: "lubanga", nom: "Thomas Lubanga", dates: "né en 1960", cat: ["justice"], emoji: "⚖️", role: "Chef de l'UPC (Ituri), premier condamné de l'histoire de la CPI", bio: "Fondateur de l'Union des patriotes congolais en Ituri, il est condamné en 2012 par la Cour pénale internationale à 14 ans de prison pour l'enrôlement et l'utilisation d'enfants soldats. C'est le tout premier jugement de la CPI.", refs: ["cpi"], liens: ["ituri-2003"], meconnu: false },
    { id: "nangaa", nom: "Corneille Nangaa", dates: "né en 1970", cat: ["justice"], emoji: "⚖️", role: "Ancien président de la CENI, fondateur de l'AFC (2023)", bio: "Président de la commission électorale lors des élections de 2018, il annonce en décembre 2023, à Nairobi, la création de l'Alliance Fleuve Congo (AFC), alliée au M23. Le 8 août 2024, la Cour militaire de Kinshasa-Gombe le condamne à mort par contumace pour trahison, crimes de guerre et participation à un mouvement insurrectionnel.", refs: ["justice2024", "experts2025"], liens: ["m23-2022", "m23-2025", "justice-trahison"], meconnu: false },
    { id: "makenga", nom: "Sultani Makenga", dates: "né en 1973", cat: ["justice"], emoji: "⚖️", role: "Chef militaire du M23", bio: "Ancien officier du CNDP intégré dans l'armée en 2009, il devient le chef militaire du M23 lors de la mutinerie de 2012 et dirige à nouveau ses opérations depuis 2021. Il est visé par des sanctions des Nations unies et des États-Unis pour les violences commises par ses troupes.", refs: ["experts2025", "stearns2012"], liens: ["m23-2012", "m23-2022", "m23-2025"], meconnu: false }
  ].forEach(function (p) { W.PERSONNAGES.push(p); });
  ["ndala", "bwana-chui", "mukwege"].forEach(function (id) {
    var p = W.PERSONNAGES.filter(function (x) { return x.id === id; })[0];
    if (p && p.cat.indexOf("militaires") < 0 && id === "ndala") p.cat.push("militaires");
    if (p && id === "bwana-chui" && p.bio.indexOf("2025") < 0) { p.bio += " Il a été béatifié par l'Église catholique le 15 juin 2025, à Rome."; p.refs = (p.refs || []).concat(["vatican2025"]); }
  });

  /* ---------------- Les grands dossiers ---------------- */
  W.DOSSIERS = [
    { id: "guerres-mondiales", icone: "🎖️", couleur: "#3B5B7A", illus: "campagne", titre: "Les Congolais dans les deux guerres mondiales",
      accroche: "Ils ont battu l'armée allemande en Afrique de l'Est, fait capituler une armée italienne en Éthiopie, combattu sur l'Yser et soigné des blessés jusqu'en Birmanie. Voici leur histoire.",
      intro: ["Chers élèves, chers lecteurs du monde entier : quand on raconte les deux guerres mondiales, on parle de Verdun, de la Normandie, de Stalingrad. On oublie presque toujours l'Afrique. Pourtant, des soldats congolais ont remporté des victoires décisives, et des centaines de milliers de Congolais — soldats, porteurs, mineurs, paysans — ont porté l'effort de guerre des Alliés.",
        "En 1914-1918, la Force publique combat au Cameroun, défend le Kivu et le lac Tanganyika, puis chasse l'armée allemande du Rwanda, du Burundi et d'une grande partie de la Tanzanie actuelle : Kigali, Usumbura, Kigoma, Tabora, Mahenge. En Europe, au moins 32 volontaires congolais se battent dans l'armée belge.",
        "En 1940-1945, alors que la Belgique est occupée, le Congo devient la base de la Belgique libre. Ses soldats triomphent à Saïo, servent au Nigeria, en Égypte et au Moyen-Orient ; ses infirmiers vont jusqu'en Birmanie ; son uranium sert au projet Manhattan.",
        "Le professeur vous demande deux choses : être fiers de ce courage, et être lucides. Ces hommes servaient une armée coloniale qui ne les traitait pas en égaux, et les porteurs ont payé le prix le plus lourd. La fierté vraie n'a pas peur de la vérité."],
      enfants: "Pendant les deux grandes guerres du monde, des soldats congolais très courageux ont gagné des batailles en Afrique et ont aidé à libérer la Belgique. Beaucoup de porteurs aussi ont souffert. Nous devons nous souvenir d'eux.",
      chiffres: [["≈ 12 000", "soldats congolais dans l'offensive de Tabora (1916)"], ["≈ 29 000", "morts côté congolais dans la campagne d'Afrique de l'Est"], ["32", "volontaires congolais dans l'armée belge en Europe"], ["9", "généraux italiens capturés à Saïo (1941)"]],
      evts: ["cameroun-1914", "volontaires-yser", "kigali-1916", "lac-tanganyika-1916", "tabora", "mahenge-1917", "saio", "fp-1940-1945", "uranium"],
      pers: ["volontaires-1914", "porteurs-1914", "soldats-saio", "panda-farnana"],
      refs: ["strachan2004", "paice2007", "brosens2014", "weller1942", "killingray2010", "encyclo1418"], yt: "Force publique Congo Première Guerre mondiale Tabora documentaire" },
    { id: "puissance-regionale", icone: "🌍", couleur: "#00843D", illus: "cepgl", titre: "Le Congo, puissance des Grands Lacs et de l'Afrique centrale",
      accroche: "Il fut un temps où, de Kigali à N'Djamena et de Luanda à Nairobi, tout le monde comptait avec Kinshasa. Comment ? Pourquoi ? Et pourquoi cette puissance s'est-elle effondrée ?",
      intro: ["Le Congo est un géant : plus de 2,3 millions de km², au cœur du continent, neuf pays voisins. Dans l'histoire, cette position a souvent fait de lui une puissance régionale : les empires Luba et Lunda étendaient leur influence jusqu'en Zambie et en Angola ; en 1916, des soldats congolais prenaient Kigali et Tabora.",
        "Sous Mobutu, de 1965 à 1990, le Zaïre devient le pivot de l'Afrique centrale : il fonde la CEPGL avec le Rwanda et le Burundi (1976), envoie ses parachutistes au Tchad (1983), accueille à Gbadolite la grande rencontre sur l'Angola (1989), protège militairement le régime rwandais (1990) puis abrite les négociations de N'Sele (1991). Sa musique conquiert l'Afrique de l'Est.",
        "Mais le professeur doit être précis : le Zaïre ne gouvernait pas le Rwanda ni le Burundi. Ces États étaient souverains. Le Zaïre était le « grand frère » dont l'avis pesait, l'arbitre des crises, le protecteur de certains régimes. Cette puissance reposait sur un homme, sur la guerre froide et sur l'argent du cuivre, pas sur des institutions solides, une armée bien payée et un peuple prospère.",
        "C'est pourquoi tout a basculé en quelques années : effondrement économique, fin de la guerre froide, génocide au Rwanda (1994), puis invasion du Zaïre par ses voisins (1996 et 1998). La leçon est claire : la vraie puissance d'un pays, c'est son peuple éduqué, son armée républicaine et ses institutions justes."],
      enfants: "Il y a longtemps, le Zaïre était le pays le plus puissant de la région. Il aidait et conseillait ses voisins. Mais comme il n'était pas bien organisé à l'intérieur, il est devenu faible. Pour être fort, un pays doit d'abord bien s'occuper de ses habitants.",
      chiffres: [["2 345 000 km²", "la superficie du Congo, 89 fois le Rwanda"], ["1976", "création de la CEPGL à Gisenyi"], ["18", "chefs d'État réunis à Gbadolite (1989)"], ["9", "pays voisins du Congo"]],
      evts: ["kigali-1916", "rumba-afrique-est", "cepgl-1976", "zaire-tchad-1983", "gbadolite-1989", "rwanda-1990", "refugies-1994", "afdl"],
      pers: ["mobutu"], refs: ["cepgl1976", "youngturner1985", "callaghy1984", "schatzberg1991", "prunier1995", "nzongola2002"], yt: "Mobutu Zaïre puissance régionale Grands Lacs histoire" },
    { id: "kivu", icone: "🔥", couleur: "#B71C1C", illus: "kivu", titre: "Le Kivu et l'Est du Congo : plus de 30 ans de guerres (1993-2026)",
      accroche: "Des collines du Masisi en 1993 à Goma en 2025, des millions de vies brisées. Voici toute l'histoire, expliquée avec méthode, pour comprendre, se souvenir et préparer la paix.",
      intro: ["Le Kivu est l'une des plus belles régions du monde : lacs, volcans, collines fertiles, gorilles, café. C'est aussi, depuis plus de trente ans, le cœur d'une des guerres les plus meurtrières depuis 1945. Le professeur vous propose de la comprendre en cinq questions.",
        "1. Les racines (avant 1993) : la pression sur la terre, les migrations de l'époque coloniale, les lois contradictoires sur la nationalité (1972, 1981), un État zaïrois qui s'effondre et des politiciens qui jouent avec les identités.",
        "2. L'étincelle (1993-1996) : la guerre du Masisi en 1993, puis le génocide contre les Tutsi au Rwanda en 1994 et l'arrivée au Kivu de plus d'un million de réfugiés, mêlés aux soldats et miliciens responsables du génocide.",
        "3. Les grandes guerres (1996-2003) : la guerre de l'AFDL soutenue par le Rwanda, l'Ouganda et le Burundi (1996-1997), puis la deuxième guerre (1998-2003), qui implique neuf armées africaines. Massacres de Kasika et Makobola, guerre de Kisangani, pillage des minerais, Ituri.",
        "4. Les rébellions sans fin (2004-2026) : Bukavu 2004, CNDP de Nkunda (2006-2009), M23 (2012-2013, puis depuis 2021), ADF à Beni (depuis 2014), centaines de groupes armés locaux. En 2025, Goma et Bukavu tombent aux mains de l'AFC/M23, appuyée selon l'ONU par l'armée rwandaise. Accords de Washington et de Doha en 2025, paix encore fragile fin 2026.",
        "5. Les causes profondes, selon les chercheurs : les ambitions sécuritaires et économiques de pays voisins, le pillage des minerais (or, coltan, étain), la faiblesse et la corruption de l'État congolais, l'impunité des chefs de guerre recyclés dans l'armée, les conflits fonciers et identitaires locaux. Aucune explication unique ne suffit : c'est leur combinaison qui rend cette guerre si longue."],
      enfants: "Depuis plus de trente ans, il y a des guerres dans l'Est du Congo, au Kivu et en Ituri. Des groupes armés et des armées d'autres pays veulent les richesses de la région. Beaucoup de gens ont souffert. Mais il y a aussi des héros : des médecins, des soldats, des jeunes qui disent non à la guerre et à la corruption.",
      chiffres: [["≈ 5,4 millions", "décès liés à la guerre de 1998 à 2007 (estimation IRC)"], ["617", "incidents graves recensés de 1993 à 2003 (rapport Mapping, ONU)"], ["≈ 7 millions", "déplacés internes en RDC au milieu des années 2020 (OIM, HCR)"], ["30 ans", "de prison pour Bosco Ntaganda (CPI, 2019)"]],
      sections: [
        { titre: "🎖️ Les héros de l'Est", texte: "Le Dr Denis Mukwege, prix Nobel de la paix 2018, qui soigne les femmes à Panzi ; le colonel Mamadou Ndala, vainqueur du M23 en 2013, tué en 2014 ; Floribert Bwana Chui, jeune douanier de Goma assassiné en 2007 pour avoir refusé la corruption, béatifié en 2025 ; le général Peter Cirimwami, gouverneur tombé au front en 2025 ; les rangers des Virunga ; les journalistes, les infirmières, les enseignants et les jeunes militants qui continuent de servir leur peuple." },
        { titre: "⚖️ Les trahisons et la justice", texte: "Des officiers et des responsables congolais ont pris les armes contre la République ou se sont alliés à des armées étrangères : Jules Mutebusi et Laurent Nkunda à Bukavu (2004), le CNDP, le M23, puis l'AFC de Corneille Nangaa. La justice internationale a condamné Lubanga, Katanga et Ntaganda ; la justice congolaise a condamné à mort par contumace Corneille Nangaa (2024) et l'ancien président Joseph Kabila (2025). Le professeur rappelle que ces jugements par contumace peuvent être contestés et rejugés, et que des milliers de crimes restent impunis." },
        { titre: "🕊️ Les chemins de la paix", texte: "Lusaka (1999), Sun City et Pretoria (2002), Goma (2008), le 23 mars 2009, Nairobi (2013), Luanda (2022-2024), Washington (juin et décembre 2025), Doha (juillet et novembre 2025) : beaucoup d'accords ont été signés. Les chercheurs retiennent trois conditions pour qu'une paix tienne : le retrait des armées étrangères, la fin de l'impunité, et un État congolais présent, juste et capable de protéger chaque citoyen, quelle que soit sa communauté." }
      ],
      evts: ["masisi-1993", "refugies-1994", "afdl", "deuxieme-guerre", "kasika-1998", "kisangani-2000", "pillage", "sun-city", "ituri-2003", "bukavu-2004", "cndp-2006", "m23-2012", "adf-beni", "m23-2022", "m23-2025", "justice-trahison", "actualite-2026", "mukwege", "genocost"],
      pers: ["mukwege", "ndala", "bwana-chui", "cirimwami", "nkunda", "ntaganda", "lubanga", "nangaa", "makenga"],
      refs: ["mapping2010", "stearns2011", "prunier2009", "reyntjens2009", "autesserre2010", "vlassenroot2004", "stearns2012", "experts2025", "crisisgroup2025", "irc2008"], yt: "histoire de la guerre à l'Est de la RDC Kivu documentaire" }
  ];

  /* Illustrations associées aux histoires (js/illustrations.js) */
  W.ILLUS_EVT = {
    ishango: "ishango", "kongo-fondation": "ruines", afonso: "ruines", "kuba-shyaam": "kuba", "luba-fondation": "lukasa", upemba: "croisette",
    "zande-mangbetu": "harpe", "lunda-fondation": "pwo", "independance-30-juin": "palais", "lumumba-assassinat": "lumumba", kimbangu: "mausolee",
    tabora: "askari", saio: "saio", uranium: "mineraux", gecamines: "mineraux", shaba: "mineraux", katanga: "mineraux", pillage: "mineraux",
    leopards: "stade", "leopards-2026": "stade", "jeux-francophonie": "stade", authenticite: "statues", "diogo-cao": "fleuve", "stanley-2": "chutes",
    batwa: "foret", "bantous-depart": "foret", rumba: "rumba", "rumba-unesco": "rumba", "kabila-ld": "palais", "refugies-1994": "volcan",
    "traite-swahilie": "elephant", "cameroun-1914": "askari", "volontaires-yser": "yser", "kigali-1916": "campagne", "lac-tanganyika-1916": "hydravion",
    "mahenge-1917": "porteurs", "fp-1940-1945": "askari", "rumba-afrique-est": "rumba", "cepgl-1976": "cepgl", "zaire-tchad-1983": "para",
    "gbadolite-1989": "gbadolite", "rwanda-1990": "cepgl", "masisi-1993": "kivu", "kasika-1998": "flamme", "kisangani-2000": "fleuve",
    "ituri-2003": "justice", "bukavu-2004": "lac", "cndp-2006": "kivu", "adf-beni": "flamme", "m23-2022": "kivu", "m23-2012": "kivu", "m23-2025": "kivu",
    "justice-trahison": "justice", genocost: "flamme", mukwege: "paix", "sun-city": "paix", "actualite-2026": "paix", "constitution-2006": "palais", "elections-2006": "palais"
  };
  /* Photos (Wikipédia / Wikimedia Commons) : requêtes « langue:titre » essayées dans l'ordre */
  W.PHOTOS_EVT = {
    ishango: "fr:Os d'Ishango;en:Ishango bone", "diogo-cao": "fr:Diogo Cão;en:Diogo Cão", afonso: "fr:Alphonse Ier du Kongo;en:Afonso I of Kongo",
    "kimpa-vita": "fr:Kimpa Vita;en:Kimpa Vita", "kuba-shyaam": "fr:Royaume Kuba;en:Kuba Kingdom", msiri: "en:Msiri", berlin: "fr:Conférence de Berlin;en:Berlin Conference",
    "stanley-1": "fr:Henry Morton Stanley;en:Henry Morton Stanley", casement: "fr:Roger Casement;en:Roger Casement", caoutchouc: "en:Atrocities in the Congo Free State",
    tabora: "en:Battle of Tabora;en:Tabora offensive", kimbangu: "fr:Simon Kimbangu;en:Simon Kimbangu", saio: "en:Siege of Saïo", uranium: "en:Shinkolobwe",
    "independance-30-juin": "fr:Patrice Lumumba;en:Patrice Lumumba", "lumumba-assassinat": "fr:Patrice Lumumba;en:Patrice Lumumba", "mobutu-coup": "fr:Mobutu Sese Seko;en:Mobutu Sese Seko",
    "ali-foreman": "en:The Rumble in the Jungle", rumba: "fr:Rumba congolaise;en:Congolese rumba", "kabila-ld": "fr:Laurent-Désiré Kabila;en:Laurent-Désiré Kabila",
    mukwege: "fr:Denis Mukwege;en:Denis Mukwege", "tshisekedi-2019": "fr:Félix Tshisekedi;en:Félix Tshisekedi", gecamines: "fr:Gécamines;en:Gécamines",
    "cameroun-1914": "en:Kamerun campaign", "volontaires-yser": "fr:Paul Panda Farnana;en:Paul Panda Farnana", "kigali-1916": "en:Tabora offensive",
    "lac-tanganyika-1916": "en:Battle for Lake Tanganyika;en:MV Liemba", "mahenge-1917": "en:Mahenge offensive", "fp-1940-1945": "en:Belgian Congo in World War II",
    "rumba-afrique-est": "en:Samba Mapangala", "cepgl-1976": "en:Economic Community of the Great Lakes Countries", "gbadolite-1989": "fr:Gbadolite;en:Gbadolite",
    "kisangani-2000": "en:Six-Day War (2000)", "ituri-2003": "en:Ituri conflict", "m23-2012": "en:M23 campaign (2012–2013)", "m23-2025": "en:Battle of Goma (2025)"
  };
})(window);
