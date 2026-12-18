/* ==========================================================================
   MÉMOIRE ET RESPONSABILITÉS
   - Les présidents de la République : ce qu'ils ont fait pour la nation, et contre elle.
   - Les agressions subies par le Congo : qui, quand, avec quelles preuves.
   - Dossier : les Banyamulenge (origines, nationalité, rébellions, souffrances).
   - Dossier : la résistance du peuple congolais (Maï-Maï, Wazalendo, citoyens).
   Chargé après data-dossiers.js. Chaque fait est daté et renvoie à des sources.
   ========================================================================== */
(function (W) {
  var E = W.EVENEMENTS, S = W.SOURCES_EVENEMENTS, A = W.ACCROCHES, V = W.VIDEOS, L = W.GEO.lieux, R = W.REFERENCES, RL = W.REFERENCES_LIENS;

  /* ---------------- Références ---------------- */
  var refs = {
    vlassenroot2002: "Vlassenroot, Koen. « Citizenship, Identity Formation & Conflict in South Kivu: The Case of the Banyamulenge ». Review of African Political Economy, vol. 29, n° 93-94, 2002, p. 499-516.",
    verweijen2015: "Verweijen, Judith et Vlassenroot, Koen. « Armed mobilisation and the nexus of territory, identity, and authority: the contested territorial aspirations of the Banyamulenge in eastern DR Congo ». Journal of Contemporary African Studies, vol. 33, n° 2, 2015.",
    rvi2013b: "Stearns, Jason, Verweijen, Judith et Eriksson Baaz, Maria. Banyamulenge. Insurgency and Exclusion in the Mountains of South Kivu. Londres et Nairobi : Rift Valley Institute (projet Usalama), 2013.",
    rvi2013y: "Verweijen, Judith (et al.). Mai-Mai Yakutumba. Resistance and Racketeering in Fizi, South Kivu. Londres et Nairobi : Rift Valley Institute (projet Usalama), 2013.",
    hiernaux1965: "Hiernaux, Jean. « Note sur les Tutsi de l'Itombwe ». Bulletins et Mémoires de la Société d'anthropologie de Paris, 1965.",
    newbury1997: "Newbury, David. « Irredentist Rwanda: Ethnic and Territorial Frontiers in Central Africa ». Africa Today, vol. 44, n° 2, 1997, p. 211-221.",
    ruhimbika2001: "Ruhimbika, Manassé Müller. Les Banyamulenge (Congo-Zaïre) entre deux guerres. Paris : L'Harmattan, 2001.",
    hrw2004: "Human Rights Watch. Burundi : le massacre de Gatumba. Crimes de guerre et ordres du jour politiques. Note d'information, septembre 2004.",
    onu2004: "Nations unies, Conseil de sécurité. Rapport conjoint ONUB-MONUC-HCDH sur le massacre de Gatumba du 13 août 2004, document S/2004/821, octobre 2004.",
    actualite2020: "Actualite.cd. Articles sur l'installation (28 septembre 2020) puis l'annulation (10 novembre 2020) de la commune rurale de Minembwe.",
    actualite2025: "Actualite.cd. « Fizi : après la mort de son leader Makanika dans une frappe de drone de l'armée… », 26 février 2025.",
    hrw2025a: "Human Rights Watch. « RD Congo : Des milices soutenues par l'armée commettent des abus contre des civils », 23 mai 2025.",
    hrw2025b: "Human Rights Watch. « RD Congo : Des milices et l'armée menacent des civils au Sud-Kivu », 15 septembre 2025.",
    crg2025: "Congo Research Group (Center on International Cooperation, Université de New York) et Ebuteli. The Wazalendo Phenomenon and the Outsourcing of Warfare ; Fighting Fire with Fire in Eastern Congo, 2025.",
    iss2025: "Institut d'études de sécurité (ISS). « Le dialogue intercongolais peut-il juguler les violences liées aux Wazalendo ? », ISS Today, 2025.",
    jourdan2011: "Jourdan, Luca. « Mayi-Mayi: Young Rebels in Kivu, DRC ». Africa Development, vol. 36, n° 3-4, 2011.",
    cij2022: "Cour internationale de justice. Activités armées sur le territoire du Congo (RDC c. Ouganda), arrêt sur les réparations, 9 février 2022.",
    cij2006: "Cour internationale de justice. Activités armées sur le territoire du Congo, nouvelle requête de 2002 (RDC c. Rwanda), arrêt sur la compétence, 3 février 2006.",
    pomfret1997: "Pomfret, John. « Rwandans Led Revolt in Congo » (entretien avec Paul Kagame). The Washington Post, 9 juillet 1997.",
    panel2001: "Nations unies. Rapport du Groupe d'experts sur l'exploitation illégale des ressources naturelles et autres formes de richesse de la RDC, S/2001/357, avril 2001.",
    belgique2020: "Roi Philippe de Belgique. Lettre au président Félix Tshisekedi, 30 juin 2020 (« plus profonds regrets ») ; discours à Kinshasa, 8 juin 2022.",
    metis2024: "Cour d'appel de Bruxelles. Arrêt du 2 décembre 2024 dans l'affaire des cinq femmes métisses enlevées au Congo belge (crimes contre l'humanité).",
    carter2011: "Centre Carter. Rapport final sur les élections présidentielle et législatives du 28 novembre 2011 en RDC. Atlanta, 2012.",
    kasai2018: "Nations unies, Conseil des droits de l'homme. Rapport de l'équipe d'experts internationaux sur la situation au Kasaï, A/HRC/38/31, 2018.",
    holdup2021: "Congo Hold-up. Enquête de la Plateforme de protection des lanceurs d'alerte en Afrique (PPLAAF), d'European Investigative Collaborations et de leurs partenaires, novembre 2021.",
    ppte2010: "Fonds monétaire international et Banque mondiale. République démocratique du Congo : point d'achèvement de l'initiative PPTE renforcée, juillet 2010.",
    cenco2023: "Mission d'observation électorale CENCO-ECC. Déclarations et rapport sur les élections du 20 décembre 2023. Kinshasa, 2024.",
    hrw_rm2019: "Human Rights Watch. Rapport mondial 2019, chapitre République démocratique du Congo (répression des manifestations et des militants). New York, 2019.",
    afrique_cadhp: "Cour africaine des droits de l'homme et des peuples. Requête de la République démocratique du Congo contre la République du Rwanda, introduite en 2023."
  };
  Object.keys(refs).forEach(function (k) { R[k] = refs[k]; });
  RL.hrw2004 = "https://www.hrw.org/legacy/french/backgrounder/2004/burundi0904/1.htm";
  RL.onu2004 = "https://digitallibrary.un.org/record/533714/files/S_2004_821-FR.pdf";
  RL.actualite2020 = "https://actualite.cd/2020/11/10/sud-kivu-le-ministre-provincial-de-linterieur-annule-la-decision-dinstallation-de";
  RL.actualite2025 = "https://actualite.cd/2025/02/26/rdc-fizi-apres-la-mort-de-son-leader-makanika-dans-une-frappe-de-drone-de-larmee-la";
  RL.hrw2025a = "https://www.hrw.org/fr/news/2025/05/23/rd-congo-des-milices-soutenues-par-larmee-commettent-des-abus-contre-des-civils";
  RL.hrw2025b = "https://www.hrw.org/fr/news/2025/09/15/rd-congo-des-milices-et-larmee-menacent-des-civils-au-sud-kivu";
  RL.crg2025 = "https://cic.nyu.edu/resources/the-wazalendo-phenomenon-and-the-outsourcing-of-warfare/";
  RL.iss2025 = "https://issafrica.org/fr/iss-today/le-dialogue-intercongolais-peut-il-juguler-les-violences-liees-aux-wazalendo";
  RL.cij2022 = "https://news.un.org/en/story/2022/02/1111612";
  RL.rvi2013b = "https://riftvalley.net/publication/banyamulenge-insurgency-and-exclusion-mountains-south-kivu/";
  RL.vlassenroot2002 = "https://grandslacs.graduateinstitute.ch/files_on_st7210/0255.pdf";

  /* ---------------- Nouvelles histoires ---------------- */
  var N = [
    /* ===== Les Banyamulenge ===== */
    { id: "banyamulenge-origines", epoque: "royaumes", annee: 1850, date: "XVIIIᵉ – XIXᵉ siècle", titre: "Des éleveurs s'installent sur les hauts plateaux de l'Itombwe", icone: "🐄", lieu: "Plaine de la Ruzizi et hauts plateaux de l'Itombwe (Sud-Kivu)",
      resume: "Des familles d'éleveurs parlant le kinyarwanda quittent l'actuel Rwanda et l'actuel Burundi et s'installent avec leurs vaches dans la plaine de la Ruzizi, puis sur les hauts plateaux du Sud-Kivu.",
      recit: ["Au-dessus de la ville d'Uvira, les hauts plateaux de l'Itombwe montent jusqu'à plus de 3 000 mètres. L'herbe y est abondante et le climat frais : un paradis pour les vaches. Les Bafuliiru, les Bavira, les Babembe et les Banyindu vivent depuis longtemps dans les vallées et les forêts de la région.",
        "À une date encore discutée — dès le XVIIIᵉ siècle pour l'anthropologue Jean Hiernaux, au milieu ou à la fin du XIXᵉ siècle pour l'historien David Newbury —, des familles d'éleveurs tutsi, avec quelques familles hutu, arrivent de l'ouest du Rwanda (le Kinyaga) et du Burundi. Elles fuient les impôts et les guerres du royaume rwandais, notamment sous le mwami Kigeri IV Rwabugiri (vers 1867-1895), et cherchent des pâturages.",
        "Elles s'installent d'abord dans la plaine de la Ruzizi, sous l'autorité des chefs locaux, puis montent sur les hauts plateaux. Le village de Mulenge, dans le territoire d'Uvira, devient l'un de leurs centres. Dans les années 1970, elles choisiront elles-mêmes le nom de « Banyamulenge », « les gens de Mulenge », pour se distinguer des réfugiés rwandais arrivés après 1959.",
        "Le professeur insiste sur une différence importante : les Banyamulenge du Sud-Kivu ne doivent pas être confondus avec les Banyarwanda du Nord-Kivu, dont une partie a été déplacée du Rwanda par l'administration coloniale belge entre 1937 et 1955 (la « Mission d'immigration des Banyarwanda »), ni avec les réfugiés tutsi de 1959-1962. Ce sont trois histoires différentes, souvent mélangées dans les débats."],
      enfants: "Il y a plus de cent ans, des familles d'éleveurs de vaches sont venues de l'Est et se sont installées sur les hautes collines du Sud-Kivu, au-dessus d'Uvira. On les appelle aujourd'hui les Banyamulenge.",
      pourquoi: "Toute la querelle sur la nationalité des Banyamulenge tourne autour d'une question de dates : étaient-ils au Congo avant la colonisation (1885) et avant l'indépendance (1960) ? Les historiens répondent que leur présence est ancienne, même si son début exact est discuté.",
      saviez: "Les Banyamulenge vivent surtout autour de Minembwe, Mikenke, Bijombo et Itombwe, dans les territoires de Fizi, Mwenga et Uvira. Leur nombre exact est inconnu : il n'y a pas eu de recensement depuis des décennies, et les estimations varient beaucoup.",
      debat: "Des responsables des communautés voisines contestent l'ancienneté de cette présence et le nom même de « Banyamulenge », qu'ils considèrent comme une revendication sur leurs terres coutumières. Le rôle de l'historien est de présenter les sources et les arguments, sans mépris pour aucune communauté.",
      liens: ["nationalite-banyamulenge", "banyamulenge-1964", "masisi-1993"] },

    { id: "banyamulenge-1964", epoque: "independance", annee: 1964.55, date: "1964 – 1966", titre: "La rébellion de 1964 et la première fracture des hauts plateaux", icone: "⚔️", lieu: "Fizi, Mwenga, Uvira (Sud-Kivu)",
      resume: "La rébellion lumumbiste atteint le Sud-Kivu. Les rebelles prennent les vaches des éleveurs ; la plupart des Banyamulenge se rangent du côté de l'armée nationale. Les voisins se retrouvent dans des camps opposés.",
      recit: ["En 1964, la rébellion lumumbiste — les partisans de Pierre Mulele au Kwilu, les « Simba » de Gaston Soumialot et de Laurent-Désiré Kabila à l'Est — s'étend au Sud-Kivu. Beaucoup de jeunes Babembe et Bafuliiru la rejoignent.",
        "Les rebelles prennent des vaches aux éleveurs banyamulenge pour nourrir leurs troupes. La plupart des Banyamulenge se rangent alors du côté de l'Armée nationale congolaise (ANC) et l'aident à combattre la rébellion.",
        "Pour la première fois, les communautés des hauts plateaux se retrouvent dans des camps armés opposés. Le chercheur Koen Vlassenroot y voit le début d'une méfiance qui va s'aggraver pendant des décennies."],
      enfants: "En 1964, une guerre a éclaté au Sud-Kivu. Les voisins des hauts plateaux se sont retrouvés dans des camps opposés, et la méfiance entre eux a commencé.",
      pourquoi: "Les guerres laissent des blessures qui se transmettent aux enfants. Comprendre 1964 aide à comprendre pourquoi les hauts plateaux s'enflamment encore aujourd'hui.",
      saviez: "C'est dans ces mêmes montagnes de Fizi-Baraka que Laurent-Désiré Kabila tient un maquis pendant près de vingt ans, et que le révolutionnaire cubain Che Guevara combat quelques mois en 1965.",
      debat: "Pour les uns, les Banyamulenge ont défendu leurs biens et la République ; pour les autres, ils se sont alliés au pouvoir contre leurs voisins. Les deux mémoires existent et doivent être écoutées.",
      liens: ["mulele", "banyamulenge-origines", "ld-kabila"] },

    { id: "nationalite-banyamulenge", epoque: "zaire", annee: 1981.5, date: "1972 – 1995", titre: "Congolais ou étrangers ? Les lois qui changent d'avis", icone: "📜", lieu: "Kinshasa et Kivu",
      resume: "En 1972, une loi reconnaît la nationalité zaïroise aux Kinyarwandophones établis au Kivu ; en 1981, une autre la remet en cause ; en 1995, le Parlement de transition demande leur départ. La peur s'installe.",
      recit: ["Le 5 janvier 1972, une loi sur la nationalité déclare zaïroises les personnes originaires du Ruanda-Urundi établies au Kivu avant le 1ᵉʳ janvier 1950. Elle est inspirée par Barthélemy Bisengimana, Tutsi d'origine rwandaise devenu directeur du bureau du président Mobutu.",
        "Le 29 juin 1981, une nouvelle loi revient en arrière : n'est zaïrois d'origine que celui dont un ancêtre appartenait à une tribu établie sur le territoire en 1885. Des centaines de milliers de Banyarwanda et de Banyamulenge deviennent, du jour au lendemain, des citoyens au statut incertain. La loi est peu appliquée, mais elle crée la peur.",
        "En 1991-1992, à la Conférence nationale souveraine, la nationalité des Kinyarwandophones est contestée. Le 28 avril 1995, une résolution du Parlement de transition (HCR-PT) assimile les Banyamulenge à des réfugiés rwandais et demande leur rapatriement.",
        "Dans le même temps, les Banyamulenge n'ont pas d'entité administrative propre : ils dépendent des chefferies des peuples voisins. La question de la terre et du pouvoir local s'ajoute à celle de la nationalité."],
      enfants: "Pendant des années, les lois ont changé : un jour on disait que les Banyamulenge étaient Congolais, un autre jour qu'ils étaient étrangers. Cela a créé beaucoup de peur et de colère.",
      pourquoi: "Quand l'État change d'avis sur qui est citoyen, il fabrique de la peur, et la peur fabrique des armées. Les chercheurs voient dans ces lois l'une des racines des guerres du Kivu.",
      saviez: "La question a été tranchée par la loi sur la nationalité du 12 novembre 2004 et par la Constitution de 2006 (article 10) : est Congolais d'origine toute personne appartenant aux groupes ethniques dont les personnes et le territoire constituaient le Congo à l'indépendance, en 1960.",
      debat: "Certains estiment que la loi de 1972 était une faveur politique accordée par Mobutu ; d'autres répondent que retirer à des gens une nationalité dont ils jouissaient depuis des générations est une injustice. La Constitution de 2006 a choisi une règle simple : la présence en 1960.",
      liens: ["banyamulenge-origines", "cns", "masisi-1993", "constitution-2006"] },

    { id: "uvira-1996", epoque: "guerres", annee: 1996.72, date: "Septembre – octobre 1996", titre: "Uvira 1996 : l'ultimatum, l'insurrection et le début de la guerre", icone: "🔥", lieu: "Uvira, Lemera, Baraka et Bukavu (Sud-Kivu)",
      resume: "Les autorités du Sud-Kivu ordonnent aux Banyamulenge de partir. Des combattants banyamulenge, entraînés et appuyés par l'armée rwandaise, prennent les armes : c'est la porte d'entrée de la première guerre du Congo.",
      recit: ["Après le génocide de 1994 au Rwanda, la tension monte au Kivu. Depuis 1995, des jeunes Banyamulenge partent se former militairement au Rwanda, dont la nouvelle armée prépare une offensive contre les camps de réfugiés où se trouvent les responsables du génocide.",
        "En septembre 1996, des combats éclatent sur les hauts plateaux. Début octobre, le vice-gouverneur du Sud-Kivu, Lwasi Ngabo Lwabanji, ordonne aux Banyamulenge de quitter la province dans un délai de quelques jours. Des Banyamulenge sont arrêtés, tués ou chassés à Uvira, Baraka et Bukavu.",
        "La réponse est une guerre : les combattants banyamulenge, appuyés par l'armée rwandaise, s'emparent de la plaine de la Ruzizi. Le 6 octobre 1996, l'hôpital de Lemera est attaqué ; des malades et des soignants sont tués. Le 18 octobre, à Lemera, naît l'AFDL de Laurent-Désiré Kabila : c'est le début de la première guerre du Congo.",
        "Le rapport Mapping de l'ONU (2010) documente des crimes commis contre des Banyamulenge, contre des Bafuliiru, des Babembe et des Bavira, et contre les réfugiés hutu. Le 29 octobre 1996, l'archevêque de Bukavu, Mgr Christophe Munzihirwa, qui dénonçait l'invasion et les massacres, est assassiné."],
      enfants: "En 1996, on a ordonné aux Banyamulenge de quitter le Sud-Kivu. Une guerre a commencé, avec l'aide de l'armée du Rwanda. Beaucoup d'innocents de toutes les communautés ont été tués.",
      pourquoi: "La « rébellion des Banyamulenge » a servi de porte d'entrée à l'invasion du Zaïre par le Rwanda. Elle s'explique aussi par les menaces bien réelles qui pesaient sur cette communauté. Le professeur montre les deux faces, car la vérité est rarement d'un seul côté.",
      saviez: "AFDL signifie Alliance des forces démocratiques pour la libération du Congo-Zaïre. Elle a été créée à Lemera, au Sud-Kivu, en octobre 1996, par quatre mouvements, dont le Parti de la révolution populaire de Laurent-Désiré Kabila.",
      debat: "Pour les uns, l'ultimatum a provoqué la guerre ; pour d'autres, la guerre était déjà décidée à Kigali et l'ultimatum en a été le prétexte. Les deux faits sont établis : la menace contre les Banyamulenge, et la préparation rwandaise de l'invasion.",
      liens: ["afdl", "refugies-1994", "nationalite-banyamulenge", "munzihirwa"] },

    { id: "masunzu-2002", epoque: "guerres", annee: 2002.15, date: "2002 – 2003", titre: "Masunzu : des Banyamulenge disent non à l'armée rwandaise", icone: "🛡️", lieu: "Hauts plateaux de Minembwe (Sud-Kivu)",
      resume: "Un officier munyamulenge, Patrick Masunzu, rompt avec le RCD et Kigali. L'armée rwandaise attaque les hauts plateaux pour l'écraser, sans y parvenir.",
      recit: ["Pendant la deuxième guerre (1998-2003), le RCD, soutenu par le Rwanda, contrôle le Sud-Kivu. Des Banyamulenge occupent des postes importants dans ce mouvement. Mais beaucoup, sur les hauts plateaux, sont fatigués d'être utilisés dans une guerre décidée à Kigali, qui les rend suspects aux yeux des autres Congolais.",
        "Au début de 2002, le commandant Patrick Masunzu, un Munyamulenge, rompt avec le RCD et l'armée rwandaise. Il s'allie à des groupes maï-maï et se tourne vers Kinshasa. L'armée rwandaise attaque les hauts plateaux pour le vaincre, avec des combats autour de Minembwe ; elle n'y parvient pas.",
        "Cet épisode est très important : il montre que les Banyamulenge ne forment pas un bloc. Une partie d'entre eux a combattu pour la souveraineté congolaise, contre une armée étrangère. Masunzu deviendra général de l'armée nationale (FARDC)."],
      enfants: "En 2002, un officier munyamulenge, Patrick Masunzu, a refusé d'obéir à l'armée du Rwanda. Avec ses hommes, il a résisté sur les hauts plateaux. Cela montre qu'il ne faut jamais juger tout un peuple.",
      pourquoi: "Pour combattre les préjugés : on entend souvent dire que « les Banyamulenge » sont tous alliés du Rwanda. L'histoire de Masunzu prouve le contraire.",
      saviez: "Un autre mouvement, les Forces républicaines fédéralistes (FRF), créé en 1998 par des Banyamulenge opposés au RCD et à Kigali, est resté actif jusqu'à son intégration dans l'armée congolaise en 2011.",
      debat: "Les chercheurs rappellent que les combats de 2002 ont aussi fait souffrir les civils, et que les alliances changent souvent sur les hauts plateaux : un même groupe peut servir la République un jour et la combattre un autre. Le professeur juge les actes, pas les identités.",
      liens: ["deuxieme-guerre", "uvira-1996", "sun-city", "masunzu"] },

    { id: "gatumba-2004", epoque: "aujourdhui", annee: 2004.62, date: "13 août 2004", titre: "Gatumba : le massacre des réfugiés banyamulenge", icone: "🕯️", lieu: "Camp de réfugiés de Gatumba (Burundi), près de la frontière congolaise",
      resume: "Dans la nuit du 13 août 2004, des combattants, en grande partie des rebelles burundais des FNL, massacrent au moins 152 réfugiés congolais, en majorité banyamulenge.",
      recit: ["Après la crise de Bukavu de juin 2004, des milliers de Banyamulenge, craignant des représailles, fuient le Sud-Kivu et s'installent dans le camp du HCR de Gatumba, au Burundi, à quelques kilomètres de la frontière.",
        "Dans la nuit du 13 août 2004, des combattants armés, en grande partie des rebelles burundais des Forces nationales de libération (FNL), attaquent le camp. Ils épargnent d'autres réfugiés et visent les Banyamulenge. Au moins 152 personnes sont tuées, dont beaucoup de femmes et d'enfants, et plus d'une centaine blessées, selon Human Rights Watch ; d'autres sources parlent de 166 morts.",
        "Les FNL revendiquent le massacre. Les mandats d'arrêt émis au Burundi contre leurs chefs n'ont jamais abouti. Vingt ans plus tard, en 2024, Human Rights Watch appelait encore à rendre justice aux victimes."],
      enfants: "En 2004, des réfugiés banyamulenge qui avaient fui la guerre ont été tués la nuit dans un camp au Burundi. C'était un crime horrible contre des innocents. Nous nous souvenons d'eux.",
      pourquoi: "Les Banyamulenge ont été, eux aussi, victimes de massacres ciblés. Un patriote congolais pleure tous les innocents congolais, quelle que soit leur communauté.",
      saviez: "Chaque 13 août, la communauté banyamulenge commémore le massacre de Gatumba, au Congo et dans la diaspora.",
      debat: "Les FNL ont prétendu que le camp abritait des combattants. Human Rights Watch n'a trouvé aucune preuve de cette affirmation : rien ne justifie le massacre de réfugiés.",
      liens: ["bukavu-2004", "nationalite-banyamulenge", "hauts-plateaux-2017"] },

    { id: "hauts-plateaux-2017", epoque: "aujourdhui", annee: 2019.5, date: "2017 – 2024", titre: "La guerre des hauts plateaux : villages brûlés et vaches volées", icone: "⛰️", lieu: "Minembwe, Bijombo, Itombwe (Fizi, Mwenga, Uvira)",
      resume: "Des groupes d'autodéfense banyamulenge et des coalitions maï-maï des communautés voisines s'affrontent. Des centaines de villages sont brûlés ; toutes les communautés souffrent.",
      recit: ["À partir de 2017, et surtout de 2019, les hauts plateaux du Sud-Kivu s'embrasent. D'un côté, des groupes d'autodéfense banyamulenge : Twirwaneho (« défendons-nous ») et Ngumino. De l'autre, des coalitions maï-maï bembe, fuliiru et nyindu, comme Biloze Bishambuke et les groupes de William Amuri Yakutumba. Des rebelles burundais se mêlent aux combats.",
        "Selon les Nations unies, des centaines de villages sont brûlés, des dizaines de milliers de vaches volées, et plus de 200 000 personnes de toutes les communautés doivent fuir entre 2019 et 2020.",
        "En septembre 2020, l'installation du bourgmestre de la commune rurale de Minembwe, créée par décret en 2013, met le feu aux poudres : les communautés voisines y voient une prise de leurs terres coutumières ; les Banyamulenge, un droit à l'administration locale. Le président Tshisekedi promet de surseoir, et l'installation est annulée en novembre 2020.",
        "En 2020, un colonel munyamulenge de l'armée, Michel Rukunda, dit Makanika, déserte et prend la tête de Twirwaneho. Des discours de haine circulent contre les Banyamulenge, et la conseillère spéciale de l'ONU pour la prévention du génocide alerte en 2022 sur les discours visant les populations rwandophones. Les groupes maï-maï dénoncent, eux, les attaques de Twirwaneho contre leurs villages."],
      enfants: "Sur les hautes collines du Sud-Kivu, des groupes armés de communautés voisines se battent. Des villages ont été brûlés et des vaches volées. Tous les habitants souffrent : les voisins doivent se parler et se pardonner.",
      pourquoi: "Ce conflit local, autour de la terre, du bétail et du pouvoir coutumier, est récupéré par les grandes guerres régionales. Sans le régler, il n'y aura pas de paix durable au Sud-Kivu.",
      saviez: "La commune rurale de Minembwe a été créée par un décret du gouvernement en 2013, avec d'autres communes rurales du pays ; c'est son installation en 2020 qui a provoqué la crise.",
      debat: "Les Banyamulenge parlent de tentative d'extermination ; leurs voisins parlent d'invasion de leurs terres. Les experts de l'ONU décrivent des violences commises par tous les camps et des soutiens venus de l'extérieur. Le professeur demande à chacun d'écouter la douleur de l'autre.",
      liens: ["uvira-1996", "nationalite-banyamulenge", "uvira-2025", "gatumba-2004"] },

    { id: "uvira-2025", epoque: "aujourdhui", annee: 2025.7, date: "2025 – 2026", titre: "Twirwaneho rejoint l'AFC/M23, Uvira dans la tourmente", icone: "⚠️", lieu: "Minembwe, Uvira, Fizi (Sud-Kivu)",
      resume: "Après la mort de son chef, Twirwaneho rejoint l'AFC/M23. À Uvira, des Wazalendo s'opposent à un général munyamulenge ; en décembre 2025, l'AFC/M23 prend la ville, puis annonce s'en retirer.",
      recit: ["En février 2025, après la chute de Bukavu, Makanika est tué par une frappe de drone de l'armée congolaise près de Minembwe. Twirwaneho annonce ensuite son adhésion à l'AFC, la coalition politico-militaire alliée au M23. Une partie des hauts plateaux échappe au contrôle de Kinshasa.",
        "Le 1ᵉʳ septembre 2025, le général Olivier Gasita, officier munyamulenge, est nommé commandant adjoint de la région militaire à Uvira. Des Wazalendo et une partie de la société civile l'accusent de collusion avec le M23 et paralysent la ville pendant huit jours ; des manifestants sont tués. Le général quitte Uvira le 9 septembre. Human Rights Watch dénonce des menaces contre les civils banyamulenge.",
        "Le 10 décembre 2025, l'AFC/M23 s'empare d'Uvira, puis annonce, sous la pression des États-Unis, qu'elle se retire de la ville ; la réalité de ce retrait reste discutée au début de 2026.",
        "En décembre 2026, la question banyamulenge reste au cœur de la paix : comment garantir la sécurité de tous les habitants des hauts plateaux, sans que cette sécurité serve de prétexte à des armées étrangères ?"],
      enfants: "En 2025, la guerre est revenue près d'Uvira. Des groupes armés banyamulenge se sont alliés aux rebelles du M23, tandis que d'autres Banyamulenge servent l'armée congolaise. La paix doit protéger tout le monde.",
      pourquoi: "Quand une communauté se sent menacée et qu'un voisin puissant lui offre des armes, la guerre se nourrit d'elle-même. La seule issue durable est un État qui protège tous ses citoyens de la même façon.",
      saviez: "Des officiers et des soldats banyamulenge servent toujours dans l'armée congolaise, et des responsables banyamulenge ont siégé au sommet de l'État, comme Azarias Ruberwa, vice-président de la République de 2003 à 2006 puis ministre.",
      debat: "Pour Kinshasa, l'alliance de Twirwaneho avec l'AFC/M23 est une trahison ; pour ses partisans, c'est de l'autodéfense face aux massacres. Ce sont les juges, et non les foules, qui doivent établir les responsabilités de chacun.",
      liens: ["m23-2025", "hauts-plateaux-2017", "justice-trahison", "wazalendo-2022"] },

    /* ===== La résistance ===== */
    { id: "mai-mai-origines", epoque: "independance", annee: 1964.35, date: "1964 – 1993", titre: "D'où vient le nom « Maï-Maï » ?", icone: "💧", lieu: "Kwilu, Kivu, Maniema",
      resume: "« Maï » vient de maji, l'eau en swahili : une eau sacrée censée protéger des balles. Le nom, né des rébellions de 1964, est repris par les milices d'autodéfense du Kivu au début des années 1990.",
      recit: ["« Maï » vient du mot swahili maji, l'eau. En 1905-1907, dans l'Afrique orientale allemande (la Tanzanie actuelle), la révolte « Maji Maji » s'appuyait déjà sur une eau sacrée censée transformer les balles en eau.",
        "En 1964, les combattants des rébellions lumumbistes — les partisans de Pierre Mulele au Kwilu, les « Simba » à l'Est — reçoivent à leur tour une eau sacrée qui devait les protéger. L'image d'un combattant populaire, protégé par les ancêtres et défendant sa terre, est née.",
        "Au début des années 1990, au Nord-Kivu (Masisi, Walikale) et au Sud-Kivu, des jeunes des communautés locales forment des milices d'autodéfense qui reprennent ce nom : les Maï-Maï. Ils disent défendre la terre des ancêtres contre les « étrangers » et contre un État absent."],
      enfants: "« Maï » veut dire « eau ». Les combattants maï-maï croyaient qu'une eau sacrée les protégeait des balles. Ce sont des jeunes des villages qui ont pris les armes pour défendre leur terre.",
      pourquoi: "Les Maï-Maï sont nés d'un mélange de patriotisme, de croyances traditionnelles et d'absence de l'État. Ce mélange explique leur force, et parfois leurs dérives.",
      saviez: "Les rituels de protection (le dawa) existent encore dans de nombreux groupes : ils donnent du courage, mais ont aussi poussé des jeunes à affronter des armes modernes sans véritable protection.",
      debat: "Héros de la résistance ou milices ethniques ? Les Maï-Maï ont été l'un et l'autre selon les lieux et les époques. Le professeur refuse les jugements en bloc.",
      liens: ["mulele", "masisi-1993", "maimai-1998"] },

    { id: "maimai-1998", epoque: "guerres", annee: 1999.2, date: "1998 – 2003", titre: "Les Maï-Maï contre l'occupation : la résistance des villages", icone: "🛡️", lieu: "Sud-Kivu, Nord-Kivu, Maniema",
      resume: "Pendant la deuxième guerre, le Kivu est occupé par le RCD et l'armée rwandaise. Dans les forêts et les collines, des groupes maï-maï prennent les armes contre l'occupant.",
      recit: ["Quand la deuxième guerre éclate en août 1998, le Kivu passe sous le contrôle du RCD et de l'armée rwandaise. Dans les forêts et les collines, des groupes maï-maï prennent les armes contre l'occupant. Kinshasa, coupé de l'Est, les ravitaille et les reconnaît comme une force de résistance.",
        "Leurs chefs deviennent célèbres : le général Padiri Bulenda à Bunyakiri et Walikale, le général Dunia à Fizi et Mwenga, le groupe Mudundu 40 à Walungu, Kakule Sikuli « La Fontaine » au Nord-Kivu. Ils tendent des embuscades, coupent les routes et empêchent l'occupant de contrôler les campagnes.",
        "En 2002, à Sun City, les Maï-Maï sont reconnus comme une composante du dialogue intercongolais. Plusieurs de leurs chefs entrent dans l'armée unifiée (FARDC) et dans les institutions de la transition (2003-2006).",
        "Le rapport Mapping de l'ONU attribue la plupart des massacres de cette période au Kivu aux forces d'occupation, le RCD-Goma et l'armée rwandaise. Le professeur doit pourtant dire toute la vérité : il documente aussi des crimes commis par certains groupes maï-maï contre des civils, comme des pillages, des viols, l'enrôlement d'enfants et des violences contre les communautés rwandophones."],
      enfants: "Quand des armées étrangères ont occupé l'Est du Congo, des jeunes des villages, les Maï-Maï, ont résisté. Un vrai défenseur protège toujours tous les habitants.",
      pourquoi: "Sans la résistance des campagnes, l'occupation de l'Est aurait pu devenir permanente. C'est une page de fierté — mais une fierté lucide.",
      saviez: "Après 2003, Padiri Bulenda est devenu général de l'armée nationale, et d'autres chefs maï-maï ont siégé au Parlement de transition.",
      debat: "Des chefs maï-maï ont été condamnés par la justice congolaise pour des crimes graves, comme Gédéon Kyungu au Katanga (2009) ou Ntabo Ntaberi Cheka au Nord-Kivu (2020, prison à perpétuité). La résistance n'excuse jamais les crimes.",
      liens: ["deuxieme-guerre", "kasika-1998", "sun-city", "padiri"] },

    { id: "lucha-2012", epoque: "aujourdhui", annee: 2012.5, date: "1996 – 2026", titre: "Évêques, jeunes et médecins : la résistance sans armes", icone: "📣", lieu: "Goma, Bukavu, Kinshasa",
      resume: "La résistance ne se fait pas seulement avec des fusils : un archevêque assassiné en 1996, des jeunes avec des sifflets, des laïcs qui marchent, des médecins qui soignent.",
      recit: ["En 1996, Mgr Christophe Munzihirwa, archevêque de Bukavu, dénonce à la fois les miliciens armés dans les camps de réfugiés, les projets d'invasion et les massacres. Il le paie de sa vie le 29 octobre 1996.",
        "En 2012, à Goma, des jeunes fondent la LUCHA (Lutte pour le changement), un mouvement citoyen non violent : ils réclament de l'eau, de l'électricité, la fin de la corruption et la paix. En 2015 naît à Kinshasa le mouvement Filimbi (« sifflet »). Leurs militants sont souvent arrêtés ; Luc Nkulula, figure de la LUCHA, meurt en 2018 dans l'incendie suspect de sa maison à Goma.",
        "En 2017-2018, le Comité laïc de coordination organise les marches des chrétiens pour exiger des élections ; la répression fait des morts, dont Thérèse Kapangala et Rossy Mukendi. Les Églises (CENCO, ECC) observent les élections et défendent la vérité des urnes.",
        "Et chaque jour, des médecins comme le Dr Denis Mukwege, des journalistes, des enseignants et des mamans du marché tiennent debout la société congolaise au milieu de la guerre. C'est aussi cela, la résistance."],
      enfants: "On peut défendre son pays sans arme : en disant la vérité, en soignant les malades, en allant à l'école, en refusant la corruption. Des jeunes de Goma l'ont fait avec des sifflets.",
      pourquoi: "Les armes peuvent gagner une bataille ; seules la justice, l'éducation et l'honnêteté gagnent la paix.",
      saviez: "La LUCHA a pour règle la non-violence : ses militants manifestent souvent avec des sifflets, des balais ou de simples pancartes.",
      debat: "Les autorités ont souvent accusé ces mouvements de faire de la politique ; eux répondent que réclamer l'eau, la paix et des élections est le devoir de tout citoyen.",
      liens: ["munzihirwa", "bwana-chui", "mukwege", "kapangala"] },

    { id: "wazalendo-2022", epoque: "aujourdhui", annee: 2022.36, date: "9 mai 2022 – 2024", titre: "Pinga 2022 : la naissance des Wazalendo", icone: "🇨🇩", lieu: "Pinga (Walikale), Masisi, Rutshuru (Nord-Kivu)",
      resume: "Face au retour du M23, des groupes armés congolais, longtemps rivaux, s'unissent à Pinga le 9 mai 2022. On les appelle les Wazalendo, « les patriotes ».",
      recit: ["Fin 2021, le M23 reprend les armes au Nord-Kivu, appuyé selon l'ONU par l'armée rwandaise. L'armée congolaise recule. Le 9 mai 2022, à Pinga, dans le territoire de Walikale, des responsables militaires et des chefs de nombreux groupes armés congolais se réunissent en secret : ils décident d'arrêter de se combattre et de s'unir contre le M23.",
        "On les appelle les Wazalendo, un mot swahili qui veut dire « les patriotes ». On y trouve d'anciens groupes maï-maï, des milices de différentes communautés et des milliers de jeunes volontaires. Fin 2022, le président Tshisekedi appelle les jeunes à s'enrôler ; une loi de 2023 crée une réserve armée de la défense pour encadrer les volontaires.",
        "Les Wazalendo combattent le M23 autour de Kitshanga, Sake, Masisi et Rutshuru. Beaucoup de jeunes y meurent pour défendre leurs villages ; leur courage ralentit l'avancée des rebelles. Parmi les chefs les plus connus figurent Janvier Karairi (APCLS), Kakule Sikuli « La Fontaine », Guidon Shimiray (NDC-R, sous sanctions de l'ONU) et, au Sud-Kivu, William Amuri Yakutumba.",
        "Les experts de l'ONU, qui établissent le soutien de l'armée rwandaise au M23, signalent aussi des abus de certains groupes wazalendo : collaboration avec les FDLR, fondées par des auteurs du génocide de 1994 au Rwanda ; taxes illégales ; enrôlement d'enfants ; violences contre des civils, notamment rwandophones. Human Rights Watch fait le même constat."],
      enfants: "En 2022, beaucoup de jeunes Congolais se sont unis pour défendre leur pays contre les rebelles du M23. On les appelle les Wazalendo, « les patriotes ». Beaucoup ont donné leur vie pour protéger leur village.",
      pourquoi: "Les Wazalendo montrent l'amour des Congolais pour leur terre. Ils montrent aussi le danger de confier la défense d'un pays à des milices plutôt qu'à une armée bien formée, bien payée et disciplinée.",
      saviez: "« Mzalendo » veut dire « patriote » en swahili ; « wazalendo » est son pluriel. Le mot est aussi employé en Tanzanie et au Kenya.",
      debat: "Pour beaucoup de Congolais, les Wazalendo sont des héros qui ont fait ce que l'armée ne faisait pas. Pour des chercheurs (Congo Research Group, 2025), leur emploi est une « sous-traitance de la guerre » qui renforce les milices et prolonge les violences. Les deux idées peuvent être vraies en même temps.",
      liens: ["m23-2022", "maimai-1998", "wazalendo-2025", "cirimwami"] },

    { id: "wazalendo-2025", epoque: "aujourdhui", annee: 2025.3, date: "2025 – 2026", titre: "Après la chute de Goma : résister, et rester des patriotes", icone: "✊", lieu: "Masisi, Walikale, Kalehe, Mwenga, Uvira",
      resume: "Goma et Bukavu sont tombées, mais dans les campagnes les Wazalendo continuent le combat. Leur combat pose aussi une question grave : qui commande la défense de la patrie ?",
      recit: ["Le 27 janvier 2025, Goma tombe ; le 16 février, Bukavu. Une partie de l'armée se replie ou se disperse. Dans les territoires de Masisi, Walikale, Kalehe, Mwenga, Shabunda et Uvira, les Wazalendo continuent de combattre l'AFC/M23, souvent avec très peu de moyens.",
        "Déjà, le 30 août 2023 à Goma, des membres d'une secte qui se faisait appeler « Wazalendo » avaient été massacrés par la Garde républicaine alors qu'ils préparaient une manifestation contre l'ONU : plus de 50 morts. Le nom est populaire, et chacun veut s'en servir.",
        "En septembre 2025, à Uvira, des Wazalendo s'opposent à la nomination d'un général munyamulenge, Olivier Gasita, qu'ils accusent de collusion avec le M23 : la ville est paralysée pendant huit jours et des manifestants sont tués. L'armée déclare que « les Wazalendo ne sont pas des militaires des FARDC ». Human Rights Watch dénonce des abus des milices et de l'armée contre les civils.",
        "En mars 2026, l'armée arrête à Walikale deux chefs wazalendo accusés d'exactions. Fin 2026, la question reste posée : comment honorer ceux qui ont résisté, désarmer ceux qui abusent, et bâtir une armée nationale capable de défendre seule la patrie ?"],
      enfants: "Après 2025, les Wazalendo ont continué à se battre contre le M23. Le Congo a besoin d'une armée forte et juste, qui protège tous ses enfants avec ceux qui ont résisté.",
      pourquoi: "Un patriote se reconnaît à deux choses : il défend son pays, et il respecte tous ses concitoyens.",
      saviez: "Les accords de Washington et le cadre de Doha, signés en 2025, prévoient le désarmement de tous les groupes armés, y compris, à terme, des milices alliées à l'armée.",
      debat: "Faut-il intégrer les Wazalendo dans l'armée ? Les uns disent oui, pour récompenser leur courage ; d'autres rappellent que les intégrations de chefs de guerre sans tri, en 2003 et en 2009, ont souvent préparé les rébellions suivantes.",
      liens: ["m23-2025", "wazalendo-2022", "uvira-2025", "actualite-2026"] }
  ];
  N.forEach(function (e) { E.push(e); });

  var X = {
    "banyamulenge-origines": [["hiernaux1965", "newbury1997", "vlassenroot2002", "ruhimbika2001", "rvi2013b"], "Ils sont arrivés avec leurs vaches, il y a plus d'un siècle. Leur histoire est au cœur des guerres du Kivu : voici les faits.", "Banyamulenge histoire origine hauts plateaux Itombwe", [[-3.1, 28.95, "Mulenge (Uvira)"], [-3.72, 28.69, "Minembwe"], [-3.0, 29.15, "Plaine de la Ruzizi"]]],
    "banyamulenge-1964": [["vlassenroot2002", "young1965", "verweijen2015"], "1964 : la rébellion monte sur les hauts plateaux. Les voisins d'hier se retrouvent dans des camps opposés.", "rébellion 1964 Fizi Uvira Simba hauts plateaux", [[-4.3, 28.94, "Fizi"], [-4.1, 29.09, "Baraka"], [-3.4, 29.14, "Uvira"]]],
    "nationalite-banyamulenge": [["vlassenroot2002", "mararo1997", "mapping2010", "hrw1996"], "1972 : Zaïrois. 1981 : on n'en est plus sûr. 1995 : on demande leur départ. Comment une loi peut préparer une guerre.", "loi nationalité 1981 Zaïre Banyamulenge Banyarwanda", [[-4.32, 15.3, "Kinshasa (lois de 1972 et 1981)"], [-3.4, 29.14, "Uvira"]]],
    "uvira-1996": [["mapping2010", "hrw1996", "stearns2011", "prunier2009", "reyntjens2009"], "Octobre 1996 : un ordre d'expulsion, une insurrection, une invasion. En trois semaines, l'histoire du Congo bascule.", "Uvira octobre 1996 Banyamulenge AFDL Lemera", [[-3.4, 29.14, "Uvira"], [-3.03, 28.98, "Lemera"], [-4.1, 29.09, "Baraka"], [-2.5, 28.86, "Bukavu"]]],
    "masunzu-2002": [["rvi2013b", "stearns2011", "verweijen2015"], "2002 : sur les hauts plateaux, des Banyamulenge prennent les armes… contre l'armée rwandaise.", "Patrick Masunzu Minembwe 2002", [[-3.72, 28.69, "Minembwe"], [-3.5, 28.6, "Itombwe"]]],
    "gatumba-2004": [["hrw2004", "onu2004"], "13 août 2004 : une nuit de terreur dans un camp de réfugiés. Les victimes étaient congolaises.", "massacre de Gatumba 2004 mémoire", [[-3.33, 29.25, "Gatumba (Burundi)"], [-3.4, 29.14, "Uvira"]]],
    "hauts-plateaux-2017": [["experts_onu", "verweijen2015", "rvi2013y", "actualite2020"], "Des vaches volées, des villages en cendres, une commune qui divise : la guerre oubliée des hauts plateaux.", "Minembwe hauts plateaux conflit Twirwaneho Maï-Maï", [[-3.72, 28.69, "Minembwe"], [-3.33, 28.88, "Bijombo"], [-3.5, 28.6, "Itombwe"]]],
    "uvira-2025": [["experts2025", "hrw2025b", "crisisgroup2025", "actualite2025"], "Un chef tué par un drone, un général chassé par la rue, une ville prise puis quittée : l'année 2025 à Uvira.", "Uvira 2025 Wazalendo Gasita Twirwaneho M23", [[-3.4, 29.14, "Uvira"], [-3.72, 28.69, "Minembwe"]]],
    "mai-mai-origines": [["jourdan2011", "vlassenroot2004", "young1965"], "Une eau sacrée contre les balles : l'histoire d'un nom que tout le Congo connaît.", "origine Maï-Maï Mulele eau sacrée histoire", [[-5.04, 18.82, "Kwilu (1964)"], [-1.4, 28.8, "Masisi (années 1990)"], [-1.42, 28.05, "Walikale"]]],
    "maimai-1998": [["mapping2010", "stearns2011", "jourdan2011", "prunier2009"], "1998 : l'armée nationale est loin, l'occupant est là. Alors les villages se lèvent.", "Maï-Maï résistance 1998 2003 Kivu Padiri", [[-2.08, 28.53, "Bunyakiri (Padiri)"], [-3.0, 28.45, "Mwenga"], [-2.63, 28.67, "Walungu (Mudundu 40)"]]],
    "lucha-2012": [["hrw_rm2019", "stearns2011", "mukwege2016"], "Un archevêque, des sifflets, des chapelets et un bistouri : la résistance a aussi des armes de paix.", "LUCHA Goma mouvement citoyen Munzihirwa", [[-1.68, 29.22, "Goma (LUCHA, 2012)"], [-4.32, 15.3, "Kinshasa (marches des chrétiens)"], [-2.5, 28.86, "Bukavu (Mgr Munzihirwa)"]]],
    "wazalendo-2022": [["crg2025", "hrw2025a", "experts2025", "iss2025"], "Pinga, 9 mai 2022 : des ennemis d'hier jurent de combattre ensemble. Ils se font appeler « les patriotes ».", "Wazalendo RDC patriotes M23 Nord-Kivu", [[-0.98, 28.69, "Pinga (9 mai 2022)"], [-1.43, 28.98, "Kitshanga"], [-1.57, 29.04, "Sake"]]],
    "wazalendo-2025": [["hrw2025b", "hrw2025a", "crg2025", "presse2026"], "« Les Wazalendo ne sont pas des militaires. » Alors, qui sont-ils ? Des héros, des miliciens, ou les deux ?", "Wazalendo 2025 Uvira Masisi résistance", [[-1.42, 28.05, "Walikale"], [-2.1, 28.92, "Kalehe"], [-3.4, 29.14, "Uvira"]]]
  };
  Object.keys(X).forEach(function (k) { S[k] = X[k][0]; A[k] = X[k][1]; V[k] = X[k][2]; L[k] = X[k][3]; });

  /* ---------------- Personnalités ---------------- */
  [
    { id: "munzihirwa", nom: "Christophe Munzihirwa Mwene Ngabo", dates: "1926 – 1996", cat: ["foi", "resistance"], emoji: "✝️", meconnu: true, role: "Archevêque de Bukavu, assassiné pour avoir défendu les sans-défense", bio: "Prêtre jésuite, devenu archevêque de Bukavu, il dénonce en 1995-1996 à la fois la présence de miliciens armés dans les camps de réfugiés rwandais, les projets d'invasion du Zaïre et les massacres de civils. On l'appelle la « sentinelle » du Kivu. Il est tué par balles à Bukavu le 29 octobre 1996, au moment où les troupes de l'AFDL et de l'armée rwandaise entrent dans la ville. Pour beaucoup de Congolais, il est le symbole d'une résistance par la parole et la foi.", refs: ["stearns2011", "mapping2010"], liens: ["uvira-1996", "lucha-2012", "afdl"] },
    { id: "padiri", nom: "Padiri Bulenda", dates: "maquis 1998 – 2003", cat: ["resistance", "militaires"], emoji: "🛡️", role: "Général maï-maï, figure de la résistance contre l'occupation du Kivu", bio: "Pendant la deuxième guerre, il dirige l'un des plus grands groupes maï-maï, implanté à Bunyakiri et dans les forêts de Walikale. Ses combattants harcèlent le RCD et l'armée rwandaise et empêchent l'occupant de contrôler les campagnes. Reconnu par Kinshasa, il devient après 2003 général de l'armée nationale (FARDC). Comme pour d'autres groupes de cette époque, des abus contre des civils ont aussi été reprochés à ses troupes.", refs: ["stearns2011", "mapping2010", "jourdan2011"], liens: ["maimai-1998", "deuxieme-guerre", "sun-city"] },
    { id: "bahuma", nom: "Lucien Bahuma Ambamba", dates: "† 30 août 2014", cat: ["militaires"], emoji: "🎖️", role: "Général, commandant du Nord-Kivu lors de la victoire contre le M23 (2013)", bio: "Commandant de la 8ᵉ région militaire (Nord-Kivu), il conduit avec le colonel Mamadou Ndala les opérations qui chassent le M23 en novembre 2013, avec l'appui de la Brigade d'intervention de l'ONU, puis lance l'offensive contre les ADF. Il meurt le 30 août 2014 en Afrique du Sud, où il avait été évacué pour raisons médicales. Il reste le symbole d'une armée congolaise capable de vaincre quand elle est bien commandée.", refs: ["stearns2012", "experts_onu"], liens: ["m23-2012", "ndala", "adf-beni"] },
    { id: "masunzu", nom: "Patrick Masunzu", dates: "rébellion de 2002", cat: ["militaires", "resistance"], emoji: "🛡️", meconnu: true, role: "Officier munyamulenge qui a combattu l'armée rwandaise sur les hauts plateaux", bio: "Ancien combattant de l'AFDL puis du RCD, il rompt au début de 2002 avec le RCD et Kigali et prend la tête d'une résistance sur les hauts plateaux de Minembwe, alliée à des groupes maï-maï et soutenue par Kinshasa. L'armée rwandaise ne parvient pas à le vaincre. Intégré dans l'armée nationale, il devient général des FARDC. Son parcours rappelle que les Banyamulenge ne forment pas un bloc.", refs: ["rvi2013b", "stearns2011"], liens: ["masunzu-2002", "deuxieme-guerre"] },
    { id: "ruberwa", nom: "Azarias Ruberwa Manywa", dates: "né en 1964", cat: ["politique"], emoji: "🏛️", role: "Ancien président du RCD, vice-président de la République (2003-2006)", bio: "Avocat munyamulenge, il devient secrétaire général puis président du RCD, la rébellion soutenue par le Rwanda pendant la deuxième guerre. Après l'accord de Pretoria, il est l'un des quatre vice-présidents de la transition (2003-2006), puis candidat à l'élection présidentielle de 2006. Il revient ensuite au gouvernement comme ministre sous la présidence de Félix Tshisekedi. Son parcours illustre l'entrée des anciens rebelles dans les institutions, avec ses espoirs et ses controverses.", refs: ["stearns2011", "reyntjens2009"], liens: ["deuxieme-guerre", "sun-city", "uvira-2025"] },
    { id: "mutebusi", nom: "Jules Mutebusi", dates: "† 2014", cat: ["justice"], emoji: "⚖️", role: "Officier munyamulenge, auteur de la prise de Bukavu en 2004", bio: "Colonel de l'armée unifiée issu du RCD, il s'empare de Bukavu en juin 2004 avec les troupes de Laurent Nkunda, en prétendant protéger les Banyamulenge. Dans tout le Congo, la population manifeste contre cette attaque et contre l'impuissance de la MONUC. Chassé de Bukavu, recherché par la justice congolaise, il se réfugie au Rwanda, où il meurt en 2014 sans avoir été jugé.", refs: ["stearns2011", "experts_onu"], liens: ["bukavu-2004", "gatumba-2004", "nkunda"] },
    { id: "wazalendo", nom: "Les Wazalendo", dates: "depuis 2022", cat: ["militaires", "resistance"], emoji: "✊", role: "Les « patriotes » volontaires qui combattent l'AFC/M23", bio: "Anciens combattants maï-maï, miliciens de différentes communautés et jeunes volontaires, ils s'unissent à Pinga en mai 2022 contre le M23. Beaucoup sont morts en défendant leurs villages au Nord et au Sud-Kivu. Mais l'ONU et Human Rights Watch documentent aussi des abus de certains groupes contre les civils et des collaborations avec les FDLR. Leur histoire pose une question centrale : honorer le courage des volontaires tout en bâtissant une armée nationale disciplinée.", refs: ["crg2025", "hrw2025a", "hrw2025b"], liens: ["wazalendo-2022", "wazalendo-2025"] }
  ].forEach(function (p) { W.PERSONNAGES.push(p); });

  /* ---------------- Deux nouveaux grands dossiers ---------------- */
  W.DOSSIERS.push(
    { id: "banyamulenge", icone: "⛰️", couleur: "#6D4C41", illus: "hautsplateaux", titre: "Les Banyamulenge : origines, droits, rébellions et souffrances",
      accroche: "Qui sont les Banyamulenge ? D'où viennent-ils ? Pourquoi leur histoire est-elle au cœur des guerres du Kivu ? Le professeur répond avec des faits, des dates et des sources, sans haine et sans tabou.",
      intro: ["Chers élèves, voici l'un des sujets les plus sensibles de notre histoire. On en parle souvent avec colère, rarement avec des sources. Le professeur va donc procéder comme un juge d'instruction : les faits, les dates, les preuves, et la parole de toutes les parties.",
        "Les Banyamulenge sont des Congolais de langue kinyarwanda, tutsi pour la plupart, éleveurs à l'origine, installés surtout sur les hauts plateaux du Sud-Kivu, au-dessus d'Uvira et de Fizi. Leurs ancêtres sont arrivés de l'actuel Rwanda et de l'actuel Burundi, au XVIIIᵉ ou au XIXᵉ siècle selon les historiens, donc avant la colonisation.",
        "Leur histoire congolaise est faite de contradictions : des lois sur la nationalité qui changent d'avis (1972, 1981, 1995) ; des moments où une partie d'entre eux s'allie à l'armée rwandaise (1996, 1998, 2004, 2025) ; d'autres où des Banyamulenge combattent cette même armée (Masunzu, 2002) ; et des massacres dont ils sont les victimes (Gatumba, 2004) ou qu'ils subissent dans les guerres des hauts plateaux.",
        "Le professeur vous demande de retenir une règle d'or : on juge des actes et des responsables, jamais un peuple entier. Il y a eu des Banyamulenge rebelles et des Banyamulenge loyalistes, des Banyamulenge bourreaux et des Banyamulenge victimes — comme dans toutes les communautés du Kivu. Depuis 2006, la Constitution est claire : sont Congolais d'origine tous ceux dont le groupe faisait partie du Congo à l'indépendance."],
      enfants: "Les Banyamulenge sont des Congolais qui vivent surtout sur les hautes collines du Sud-Kivu. Leurs ancêtres sont venus avec leurs vaches il y a longtemps. Certains ont fait la guerre, d'autres ont défendu le Congo, et beaucoup ont souffert. Il ne faut jamais détester tout un peuple.",
      chiffres: [["3 000 m", "l'altitude des hauts plateaux de l'Itombwe"], ["1981", "la loi qui remet en cause leur nationalité"], ["≥ 152", "réfugiés tués à Gatumba le 13 août 2004 (HRW)"], ["art. 10", "de la Constitution de 2006, qui règle la nationalité"]],
      sections: [
        { titre: "🧭 Qui sont les Banyamulenge ?", texte: "Des Congolais de langue kinyarwanda (ils parlent aussi le swahili), éleveurs à l'origine, vivant surtout autour de Minembwe, Bijombo, Mikenke et Itombwe, dans les territoires de Fizi, Mwenga et Uvira. Leur nom, adopté dans les années 1970, signifie « les gens de Mulenge ». Ils ne doivent pas être confondus avec les Banyarwanda du Nord-Kivu ni avec les réfugiés rwandais arrivés après 1959." },
        { titre: "⚖️ Ce que dit la loi aujourd'hui", texte: "La loi sur la nationalité du 12 novembre 2004 et l'article 10 de la Constitution de 2006 disent : « Est Congolais d'origine toute personne appartenant aux groupes ethniques dont les personnes et le territoire constituaient ce qui est devenu le Congo à l'indépendance. » Les Banyamulenge, présents bien avant 1960, sont donc congolais. Ceux d'entre eux qui ont pris les armes contre la République relèvent de la justice, comme tout autre citoyen." },
        { titre: "🔁 Rébellions et milices : les faits", texte: "Des Banyamulenge ont combattu dans l'AFDL (1996-1997) et dans le RCD (1998-2003), aux côtés de l'armée rwandaise ; d'autres ont combattu contre elle (Patrick Masunzu en 2002, les FRF de 1998 à 2011). En 2004, le colonel Jules Mutebusi s'empare de Bukavu avec Laurent Nkunda. Depuis 2017-2020, Twirwaneho et Ngumino se présentent comme des groupes d'autodéfense ; en 2025, Twirwaneho rejoint l'AFC/M23. En face, des coalitions maï-maï des communautés voisines ont attaqué des villages banyamulenge. Toutes les communautés comptent des victimes." },
        { titre: "🕊️ Le chemin de la paix", texte: "Les chercheurs (Rift Valley Institute, Congo Research Group) retiennent quatre conditions : la justice pour tous les crimes, quels que soient les auteurs ; la sécurité de tous les villages par une armée républicaine ; des règles claires et acceptées sur la terre, le bétail et le pouvoir local ; et le refus absolu des discours de haine, d'où qu'ils viennent." }
      ],
      evts: ["banyamulenge-origines", "banyamulenge-1964", "nationalite-banyamulenge", "masisi-1993", "refugies-1994", "uvira-1996", "afdl", "deuxieme-guerre", "masunzu-2002", "bukavu-2004", "gatumba-2004", "constitution-2006", "hauts-plateaux-2017", "uvira-2025"],
      pers: ["masunzu", "ruberwa", "mutebusi", "munzihirwa"],
      refs: ["vlassenroot2002", "rvi2013b", "verweijen2015", "hiernaux1965", "newbury1997", "ruhimbika2001", "mapping2010", "hrw2004", "hrw2025b", "experts2025"], yt: "Banyamulenge histoire hauts plateaux Minembwe documentaire" },
    { id: "resistance", icone: "✊", couleur: "#2E7D32", illus: "resistance", titre: "La résistance du peuple congolais : Maï-Maï, Wazalendo et défenseurs sans armes",
      accroche: "Quand l'État était absent et que des armées étrangères occupaient l'Est, des Congolais se sont levés : villageois en armes, soldats héroïques, évêques, jeunes avec des sifflets. Voici leur histoire, avec leur gloire et leurs fautes.",
      intro: ["Chers élèves, le Congo a souvent été attaqué. Mais il n'a jamais été un pays sans défenseurs. Des royaumes qui résistaient aux négriers jusqu'aux volontaires de 2025, chaque génération a eu ses résistants.",
        "Depuis 1993, à l'Est, la résistance a pris plusieurs visages : les Maï-Maï, groupes d'autodéfense des villages, qui ont combattu l'occupation de 1998 à 2003 ; des soldats de l'armée nationale qui ont remporté de vraies victoires, comme contre le M23 en 2013 ; les Wazalendo, « les patriotes », unis à Pinga en mai 2022 contre le retour du M23.",
        "Il y a aussi la résistance sans armes : Mgr Munzihirwa, assassiné à Bukavu en 1996 ; Floribert Bwana Chui, tué à Goma en 2007 parce qu'il refusait la corruption ; les jeunes de la LUCHA et de Filimbi ; les laïcs des marches de 2017-2018 ; le Dr Denis Mukwege, prix Nobel de la paix 2018.",
        "La responsabilité première des guerres de l'Est revient aux agresseurs et à leurs alliés. Le professeur vous doit pourtant la vérité entière : certains groupes maï-maï et wazalendo ont aussi commis des crimes, collaboré avec les FDLR ou rançonné les habitants, et des chefs ont été condamnés. Un vrai patriote défend son pays et respecte tous ses concitoyens : c'est la seule définition qui vaille."],
      enfants: "Quand le Congo a été attaqué, beaucoup de Congolais l'ont défendu : des soldats, des jeunes des villages, des évêques, des médecins et des étudiants. Certains ont donné leur vie. Être un vrai patriote, c'est défendre son pays et protéger tous ses habitants.",
      chiffres: [["1964", "naissance de l'idée maï-maï (l'eau sacrée)"], ["2002", "les Maï-Maï reconnus au dialogue de Sun City"], ["Nov. 2013", "victoire de l'armée sur le M23"], ["9 mai 2022", "naissance des Wazalendo à Pinga"]],
      sections: [
        { titre: "🎖️ Les grands noms de la résistance", texte: "Les armes à la main : le général Padiri Bulenda et le général Dunia (Maï-Maï, 1998-2003) ; Patrick Masunzu, officier munyamulenge qui tient tête à l'armée rwandaise (2002) ; le colonel Mamadou Ndala et le général Lucien Bahuma, vainqueurs du M23 (2013) ; le général Peter Cirimwami, gouverneur tombé au front (2025) ; et des milliers de soldats et de jeunes wazalendo anonymes. Sans armes : Mgr Christophe Munzihirwa (1996), Floribert Bwana Chui (2007), Floribert Chebeya (2010), Luc Nkulula (2018), Thérèse Kapangala et Rossy Mukendi (2018), le Dr Denis Mukwege." },
        { titre: "⚖️ Ce que la justice et l'ONU reprochent à certains groupes", texte: "Le rapport Mapping de l'ONU (2010) et les experts de l'ONU documentent des crimes commis par certains groupes maï-maï : pillages, viols, enrôlement d'enfants, attaques contre des communautés rwandophones. La justice congolaise a condamné Gédéon Kyungu (2009) et Ntabo Ntaberi Cheka (2020). Depuis 2022, Human Rights Watch dénonce des abus de certains groupes wazalendo et la collaboration de certains d'entre eux avec les FDLR. La résistance n'excuse jamais le crime." },
        { titre: "🕊️ Les leçons pour demain", texte: "Première leçon : un pays ne peut pas sous-traiter sa défense à des milices ; il lui faut une armée bien formée, bien payée, bien commandée et sans traîtres. Deuxième leçon : intégrer des chefs de guerre sans les juger prépare les guerres suivantes. Troisième leçon : la résistance la plus durable est celle de l'école, de la justice et de l'honnêteté." }
      ],
      evts: ["mai-mai-origines", "maimai-1998", "uvira-1996", "bukavu-2004", "m23-2012", "lucha-2012", "wazalendo-2022", "m23-2025", "wazalendo-2025", "mukwege"],
      pers: ["padiri", "bahuma", "ndala", "cirimwami", "masunzu", "wazalendo", "munzihirwa", "bwana-chui", "mukwege", "chebeya"],
      refs: ["jourdan2011", "mapping2010", "stearns2011", "crg2025", "hrw2025a", "hrw2025b", "iss2025", "rvi2013y", "experts2025"], yt: "résistance Maï-Maï Wazalendo Congo histoire" }
  );
  if (W.ILLUS_EVT) { ["uvira-1996", "uvira-2025", "wazalendo-2025"].forEach(function (k) { W.ILLUS_EVT[k] = "kivu"; }); W.ILLUS_EVT["gatumba-2004"] = "flamme"; W.ILLUS_EVT["banyamulenge-origines"] = "hautsplateaux"; W.ILLUS_EVT["hauts-plateaux-2017"] = "hautsplateaux"; W.ILLUS_EVT["wazalendo-2022"] = "resistance"; W.ILLUS_EVT["maimai-1998"] = "resistance"; W.ILLUS_EVT["lucha-2012"] = "paix"; }

  /* ================================================================
     LES PRÉSIDENTS : le bilan, le bon et le mauvais
     Chaque ligne : [date, fait]. Les faits viennent des sources citées.
     ================================================================ */
  W.PRESIDENTS = [
    { id: "kasavubu", pers: "kasavubu", nom: "Joseph Kasa-Vubu", mandat: "1960 – 1965", debut: 1960.47, fin: 1965.9, couleur: "#1565C0", initiales: "JKV", wiki: "fr:Joseph Kasa-Vubu;en:Joseph Kasa-Vubu",
      titre: "Le premier président, l'homme de l'indépendance immédiate",
      resume: "Premier chef de l'État, élu le 24 juin 1960. Il a réclamé l'indépendance avant tout le monde, mais sa rupture avec Lumumba a plongé le jeune pays dans la crise.",
      contexte: "Joseph Kasa-Vubu, chef de l'ABAKO, est élu président de la République par le Parlement le 24 juin 1960. Il partage le pouvoir avec le Premier ministre Patrice Lumumba, dans un pays immédiatement secoué par la mutinerie de l'armée, l'intervention belge et les sécessions du Katanga et du Sud-Kasaï. Il est renversé par le coup d'État de Mobutu le 24 novembre 1965.",
      positif: [["23 août 1956", "Avec l'ABAKO, il répond au Manifeste de Conscience africaine en réclamant l'indépendance immédiate : il est l'un des premiers Congolais à oser l'exiger publiquement."],
        ["Décembre 1957", "Élu bourgmestre de la commune de Dendale à Léopoldville, il fait partie des premiers Congolais élus à la tête d'une commune."],
        ["Janvier – février 1960", "À la Table ronde de Bruxelles, le front commun des partis congolais, dont il fait partie, obtient l'indépendance pour le 30 juin 1960."],
        ["24 juin 1960", "Élu premier chef de l'État, il incarne la continuité de l'État au milieu de la tempête."],
        ["1ᵉʳ août 1964", "Il promulgue la Constitution de Luluabourg, adoptée par référendum, qui donne plus de place aux provinces."]],
      negatif: [["5 septembre 1960", "Il révoque le Premier ministre Lumumba à la radio ; Lumumba le révoque à son tour. Cette double révocation paralyse l'État et ouvre la voie au premier coup de force du colonel Mobutu, le 14 septembre 1960."],
        ["Janvier 1961", "Les autorités de Léopoldville, dont il est le chef, livrent Lumumba, Mpolo et Okito à leurs ennemis du Katanga, où ils sont assassinés le 17 janvier 1961 ; la commission d'enquête belge (2001) décrit une décision prise avec l'appui de responsables belges."],
        ["1960 – 1965", "Il ne parvient ni à empêcher les sécessions ni à prévenir les rébellions de 1964, qui font des dizaines de milliers de morts."],
        ["13 octobre 1965", "Il renvoie le Premier ministre Moïse Tshombe, dont la coalition vient de remporter les législatives ; la crise qui suit sert de prétexte au coup d'État de Mobutu."]],
      verdict: "Kasa-Vubu est un vrai père de l'indépendance : il a réclamé la liberté parmi les premiers et a défendu l'idée d'un Congo respectueux de ses provinces. Mais, dans la crise de 1960-1961, il a choisi la rupture avec Lumumba plutôt que l'entente, et la division des pères fondateurs a coûté très cher au pays. Leçon : un pays jeune a besoin que ses dirigeants restent unis face aux ingérences étrangères.",
      enfants: "Joseph Kasa-Vubu a été le premier président du Congo. Il a demandé très tôt l'indépendance. Mais il s'est disputé avec Patrice Lumumba, et cette dispute a beaucoup affaibli le jeune pays.",
      chiffres: [["5 ans", "au pouvoir (1960-1965)"], ["1956", "premier appel public à l'indépendance immédiate"], ["5", "Premiers ministres successifs, de Lumumba à Kimba"]],
      refs: ["ndaywel1998", "young1965", "commission2001", "nzongola2002"], evts: ["manifestes", "table-ronde", "independance-30-juin", "lumumba-assassinat", "luluabourg", "mobutu-coup"] },

    { id: "mobutu", pers: "mobutu", nom: "Mobutu Sese Seko", mandat: "1965 – 1997", debut: 1965.9, fin: 1997.38, couleur: "#2E7D32", initiales: "MSS", wiki: "fr:Mobutu Sese Seko;en:Mobutu Sese Seko",
      titre: "Le maréchal : unité et fierté, dictature et ruine",
      resume: "Au pouvoir pendant 32 ans, il a donné aux Zaïrois une fierté nationale et une voix en Afrique, mais il a gouverné seul, réprimé ses opposants et laissé un pays ruiné par la corruption.",
      contexte: "Le lieutenant-général Joseph-Désiré Mobutu prend le pouvoir par un coup d'État le 24 novembre 1965. Il instaure un régime de parti unique, le MPR, rebaptise le pays Zaïre en 1971 et prend le nom de Mobutu Sese Seko. Soutenu par les puissances occidentales pendant la guerre froide, il est contesté à partir de 1990 et chassé par l'AFDL le 17 mai 1997. Il meurt en exil au Maroc le 7 septembre 1997.",
      positif: [["1965 – 1967", "Il met fin à cinq années de chaos politique et rétablit l'autorité de l'État ; les révoltes de mercenaires de 1966-1967 sont vaincues."],
        ["1966 – 1967", "La loi Bakajika (1966) affirme que le sol et le sous-sol appartiennent à l'État ; en 1967, l'Union minière belge est nationalisée et devient la Gécamines."],
        ["1971 – 1972", "Le « recours à l'authenticité » : le pays devient le Zaïre, les Zaïrois reprennent des noms africains, et la fierté culturelle devient une politique d'État."],
        ["1972 – 1982", "Construction des barrages d'Inga I et II et de la ligne à très haute tension Inga-Shaba, l'une des plus longues du monde."],
        ["1974", "Les Léopards gagnent la Coupe d'Afrique et sont la première équipe d'Afrique subsaharienne à jouer une Coupe du monde ; Kinshasa accueille le combat Ali-Foreman, suivi dans le monde entier."],
        ["1965 – 1990", "Le Zaïre devient une puissance diplomatique régionale (CEPGL, médiations, sommet de Gbadolite en 1989), et un fort sentiment d'unité nationale s'enracine."]],
      negatif: [["2 juin 1966", "Pendaison publique de quatre anciens ministres accusés de complot — Évariste Kimba, Jérôme Anany, Emmanuel Bamba et Alexandre Mahamba : les « martyrs de la Pentecôte »."],
        ["Octobre 1968", "Pierre Mulele, rentré au pays sur promesse d'amnistie, est torturé et exécuté."],
        ["1967 – 1990", "Parti unique : l'opposition est interdite, des opposants sont emprisonnés ou relégués, comme Étienne Tshisekedi et les fondateurs de l'UDPS (1982)."],
        ["30 novembre 1973", "La « zaïrianisation » remet les entreprises étrangères à des proches du régime : en quelques mois, l'économie s'effondre."],
        ["1973 – 1997", "Corruption à grande échelle — que Mobutu lui-même appelait « le mal zaïrois » : sa fortune personnelle est estimée à plusieurs milliards de dollars, tandis que les enseignants et les soldats ne sont plus payés."],
        ["11 – 12 mai 1990", "Massacre d'étudiants sur le campus de Lubumbashi."],
        ["16 février 1992", "La « marche de l'espoir » des chrétiens, qui réclame la réouverture de la Conférence nationale, est réprimée dans le sang à Kinshasa."],
        ["1991 – 1994", "Pillages de 1991 et 1993 par des soldats impayés, inflation de plusieurs milliers de pour cent : la classe moyenne est ruinée."],
        ["1994", "L'armée et les miliciens responsables du génocide au Rwanda s'installent en armes dans les camps du Kivu : le régime laisse faire, ce qui prépare les guerres à venir."]],
      verdict: "Mobutu a construit un sentiment national fort et a fait du Zaïre une voix respectée en Afrique. Mais il a confondu l'État avec sa propre personne : les richesses du pays ont servi un régime plutôt qu'un peuple, et une armée mal payée n'a pas pu défendre le pays en 1996. Son règne montre qu'il n'y a pas de grandeur durable sans institutions justes.",
      enfants: "Mobutu a dirigé le pays pendant 32 ans. Il a rendu les Zaïrois fiers de leur culture et de leur pays. Mais il a gardé tout le pouvoir pour lui, il a mis des opposants en prison, et beaucoup d'argent du pays a été volé. À la fin, le pays était très pauvre.",
      chiffres: [["32 ans", "au pouvoir (1965-1997)"], ["1971", "le pays devient le Zaïre"], ["1973", "zaïrianisation : début de l'effondrement économique"], ["24 avril 1990", "annonce de la fin du parti unique"]],
      refs: ["youngturner1985", "callaghy1984", "schatzberg1991", "wrong2000", "ndaywel1998", "nzongola2002"], evts: ["mobutu-coup", "gecamines", "authenticite", "zairianisation", "leopards", "ali-foreman", "cepgl-1976", "shaba", "udps", "cns", "refugies-1994"] },

    { id: "ld-kabila", pers: "ld-kabila", nom: "Laurent-Désiré Kabila", mandat: "1997 – 2001", debut: 1997.38, fin: 2001.04, couleur: "#0277BD", initiales: "LDK", wiki: "fr:Laurent-Désiré Kabila;en:Laurent-Désiré Kabila",
      titre: "Mzee : le libérateur qui a dit non à la tutelle",
      resume: "Il a chassé Mobutu en 1997 et refusé en 1998 que le Congo reste sous tutelle étrangère. Mais il est arrivé au pouvoir avec des armées étrangères, a gouverné sans élections, et sa guerre a été entachée de crimes graves.",
      contexte: "Opposant à Mobutu depuis les années 1960, Laurent-Désiré Kabila devient le porte-parole de l'AFDL en octobre 1996. Le 17 mai 1997, ses troupes, appuyées par le Rwanda, l'Ouganda et l'Angola, entrent à Kinshasa. Le 2 août 1998, ses anciens alliés rwandais et ougandais lancent une nouvelle guerre contre lui. Il est assassiné dans son bureau à Kinshasa le 16 janvier 2001.",
      positif: [["1964 – 1986", "Résistant de longue date, il tient le maquis de Fizi-Baraka avec son Parti de la révolution populaire (fondé en 1967) et refuse pendant trente ans de se rallier à Mobutu."],
        ["17 mai 1997", "Ses troupes entrent dans Kinshasa : c'est la fin de 32 ans de dictature mobutiste, et le pays reprend le nom de République démocratique du Congo."],
        ["30 juin 1998", "Lancement du franc congolais, nouvelle monnaie nationale."],
        ["27 juillet 1998", "Il ordonne le départ des troupes rwandaises et des autres troupes étrangères : il refuse que le Congo reste sous tutelle."],
        ["Août 1998", "Face à l'invasion, il obtient l'aide de l'Angola, du Zimbabwe et de la Namibie : Kinshasa est sauvée, et le pays n'est pas partagé."],
        ["1998 – 2001", "La phrase qui lui est attribuée, « Ne jamais trahir le Congo », reste une référence du patriotisme congolais."]],
      negatif: [["1996 – 1997", "Sa guerre est conduite avec les armées du Rwanda, de l'Ouganda et du Burundi ; le rapport Mapping de l'ONU (2010) documente des massacres de réfugiés hutu rwandais et de civils congolais, dont certains pourraient constituer des crimes contre l'humanité."],
        ["1997 – 1998", "Il nomme un officier rwandais, James Kabarebe, chef d'état-major de l'armée congolaise : une dépendance que le pays paiera très cher."],
        ["1997 – 1998", "Les activités des partis politiques sont suspendues ; des opposants sont arrêtés, et Étienne Tshisekedi est relégué dans son village du Kasaï en 1998."],
        ["Août 1998", "Des appels à la haine contre les Tutsi sont lancés par des membres de son entourage, dont le ministre Abdoulaye Yerodia ; des Tutsi et des personnes prises pour tels sont tués à Kinshasa."],
        ["1997 – 2001", "Une Cour d'ordre militaire prononce des condamnations à mort expéditives ; les élections promises n'ont jamais lieu."]],
      verdict: "Mzee Laurent-Désiré Kabila a libéré le pays de Mobutu et, surtout, il a dit non à la tutelle étrangère en 1998, au risque de sa vie : c'est son grand titre de gloire patriotique. Mais il est arrivé au pouvoir par les armes, avec des armées étrangères ; il a gouverné sans élections ni opposition ; et sa guerre de 1996-1997 a été entachée de crimes graves.",
      enfants: "Laurent-Désiré Kabila a chassé Mobutu en 1997. Ensuite, il a demandé aux armées étrangères de quitter le Congo et il a défendu le pays. Mais il a dirigé sans élections, et pendant sa guerre des innocents ont été tués. Il a été assassiné en 2001.",
      chiffres: [["3 ans et 8 mois", "au pouvoir (1997-2001)"], ["30 ans", "de lutte contre Mobutu"], ["1998", "naissance du franc congolais"], ["16 janvier 2001", "assassiné dans son bureau"]],
      refs: ["mapping2010", "nzongola2002", "prunier2009", "stearns2011", "reyntjens2009", "ndaywel2008"], evts: ["afdl", "deuxieme-guerre", "kasika-1998", "pillage", "kabila-ld", "uvira-1996"] },

    { id: "j-kabila", pers: "j-kabila", nom: "Joseph Kabila Kabange", mandat: "2001 – 2019", debut: 2001.04, fin: 2019.07, couleur: "#00838F", initiales: "JK", wiki: "fr:Joseph Kabila;en:Joseph Kabila",
      titre: "Le réunificateur qui ne voulait pas partir",
      resume: "Il a réunifié le pays, donné au Congo sa Constitution de 2006 et ses premières élections libres, puis quitté le pouvoir sans guerre. Mais il a retardé les élections, la répression a fait de nombreux morts et la corruption a prospéré.",
      contexte: "Âgé de 29 ans, le général-major Joseph Kabila succède à son père assassiné le 26 janvier 2001. Il négocie la fin de la guerre, préside la transition (2003-2006), est élu en 2006 puis réélu en 2011 lors d'un scrutin contesté. Son second mandat devait s'achever en décembre 2016 ; les élections n'ont lieu qu'en décembre 2018. Il transmet le pouvoir à Félix Tshisekedi le 24 janvier 2019.",
      positif: [["2002 – 2003", "Il négocie la fin de la grande guerre : accords de Sun City et de Pretoria, retrait des armées étrangères et réunification du pays (gouvernement de transition, 30 juin 2003)."],
        ["18 février 2006", "Promulgation de la Constitution adoptée par référendum ; le 30 juillet 2006, premières élections libres et pluralistes depuis 1960."],
        ["Juillet 2010", "Le Congo atteint le point d'achèvement de l'initiative PPTE : environ 12 milliards de dollars de dette extérieure sont effacés."],
        ["Novembre 2013", "L'armée congolaise, appuyée par la Brigade d'intervention de l'ONU, bat le M23."],
        ["2010 – 2018", "Forte croissance économique pendant plusieurs années ; le nouveau Code minier de 2018 augmente la part de l'État sur le cobalt et le cuivre."],
        ["24 janvier 2019", "Il remet le pouvoir à son successeur sans guerre : première passation pacifique entre un président sortant et un président élu."]],
      negatif: [["1ᵉʳ juin 2010", "Assassinat du défenseur des droits humains Floribert Chebeya et de son chauffeur Fidèle Bazana par des policiers."],
        ["28 novembre 2011", "Sa réélection est jugée « sans crédibilité » par le Centre Carter, et contestée par l'Église catholique et l'opposition."],
        ["2015 – 2018", "Le « glissement » : les élections prévues en 2016 sont reportées de deux ans ; les manifestations de janvier 2015, de septembre et décembre 2016, puis les marches des chrétiens de 2017-2018 sont réprimées, avec des dizaines de morts."],
        ["2016 – 2017", "Crise du Kasaï (Kamuina Nsapu) : des milliers de morts et des dizaines de fosses communes ; deux experts de l'ONU, Zaida Catalán et Michael Sharp, sont assassinés le 12 mars 2017."],
        ["2001 – 2019", "Corruption et enrichissement de proches dénoncés par des enquêtes internationales (notamment « Congo Hold-up », 2021) ; des chefs de guerre sont intégrés dans l'armée sans être jugés."],
        ["30 septembre 2025", "Accusé par Kinshasa de soutenir l'AFC/M23, il est condamné à mort par contumace par la Haute Cour militaire. Ses partisans dénoncent un procès politique ; un condamné par contumace peut être rejugé s'il se présente."]],
      verdict: "Joseph Kabila a réunifié un pays en lambeaux, donné au Congo sa Constitution et ses premières élections libres, et accepté de partir sans guerre. Mais il a voulu prolonger son pouvoir au-delà de la Constitution, la répression a fait de nombreux morts, et la corruption a privé le peuple des fruits de la croissance. Les juges ont aujourd'hui à trancher une autre question : son rôle supposé auprès de l'AFC/M23.",
      enfants: "Joseph Kabila a été président pendant 18 ans. Il a aidé à faire la paix, à réunir le pays et à organiser des élections. Mais il est resté au pouvoir plus longtemps que prévu, et des manifestants ont été tués. En 2025, un tribunal congolais l'a condamné sans qu'il soit présent.",
      chiffres: [["18 ans", "au pouvoir (2001-2019)"], ["2006", "Constitution et premières élections libres"], ["≈ 12 milliards $", "de dette effacés en 2010 (PPTE)"], ["2019", "première passation pacifique"]],
      refs: ["stearns2011", "reyntjens2009", "carter2011", "kasai2018", "holdup2021", "ppte2010", "justice2024", "presse2026"], evts: ["sun-city", "constitution-2006", "elections-2006", "m23-2012", "tshisekedi-2019", "justice-trahison"] },

    { id: "f-tshisekedi", pers: "f-tshisekedi", nom: "Félix Antoine Tshisekedi Tshilombo", mandat: "depuis 2019", debut: 2019.07, fin: 2026.96, couleur: "#1E88E5", initiales: "FT", wiki: "fr:Félix Tshisekedi;en:Félix Tshisekedi", enCours: true,
      titre: "L'alternance pacifique, l'école gratuite… et la guerre de l'Est",
      resume: "Premier président arrivé au pouvoir par une alternance pacifique, il a rendu l'école primaire gratuite et porté la voix du Congo dans le monde. Mais Goma et Bukavu sont tombées en 2025, et ses élections ont été contestées. Son mandat n'est pas terminé.",
      contexte: "Fils de l'opposant historique Étienne Tshisekedi, Félix Tshisekedi est proclamé vainqueur de l'élection présidentielle du 30 décembre 2018 et investi le 24 janvier 2019. Il est réélu le 20 décembre 2023. Son second mandat court jusqu'en 2028. Le bilan présenté ici est donc provisoire, arrêté au 15 décembre 2026.",
      positif: [["24 janvier 2019", "Première alternance pacifique de l'histoire du pays : un opposant succède au président sortant sans guerre."],
        ["2019", "Libération de prisonniers politiques et retour d'exilés au début du mandat."],
        ["Septembre 2019", "Gratuité de l'enseignement primaire public : des millions d'enfants supplémentaires entrent à l'école."],
        ["Mars 2022", "Le Congo devient membre de la Communauté d'Afrique de l'Est (EAC)."],
        ["Juillet – août 2023", "Kinshasa accueille les IXᵉ Jeux de la Francophonie."],
        ["2022 – 2025", "Une campagne diplomatique fait reconnaître dans le monde le soutien du Rwanda au M23 : sanctions américaines et européennes contre des responsables rwandais et du M23."],
        ["2025", "Accord de paix de Washington avec le Rwanda (27 juin 2025), accords de Washington (4 décembre 2025) et cadre de Doha avec l'AFC/M23."],
        ["Juin 2025", "Le Congo est élu membre non permanent du Conseil de sécurité de l'ONU pour 2026-2027."]],
      negatif: [["Janvier 2019", "Sa première élection est contestée : les observateurs de l'Église catholique (CENCO) donnaient un autre vainqueur, Martin Fayulu."],
        ["Décembre 2023", "Il est réélu avec environ 73 % des voix lors d'élections marquées par de graves irrégularités : la commission électorale elle-même annule les voix de 82 candidats pour fraude, et les observateurs CENCO-ECC dénoncent de nombreux incidents."],
        ["Depuis mai 2021", "L'« état de siège » au Nord-Kivu et en Ituri remplace les gouverneurs civils par des militaires, sans ramener la paix ; les massacres des ADF continuent."],
        ["30 août 2023", "À Goma, la Garde républicaine tire sur des membres d'une secte qui préparaient une manifestation contre l'ONU : plus de 50 morts. Un colonel est condamné à mort par la justice militaire."],
        ["Janvier – février 2025", "Goma (27 janvier) et Bukavu (16 février) tombent aux mains de l'AFC/M23, appuyée par l'armée rwandaise : une armée minée, selon de nombreux analystes, par la corruption et la désorganisation n'a pas tenu."],
        ["2022 – 2026", "Le recours à des milices sans encadrement suffisant : l'ONU et Human Rights Watch accusent certaines d'entre elles d'abus contre les civils et de collaboration avec les FDLR."],
        ["Mars 2024", "Levée du moratoire sur la peine de mort ; arrestations d'opposants et de journalistes, comme Stanis Bujakera, détenu six mois en 2023-2024."],
        ["2024 – 2026", "Le projet de changer la Constitution divise le pays : l'opposition et les Églises craignent la fin de la limitation des mandats."]],
      verdict: "Le bilan de Félix Tshisekedi n'est pas terminé : son mandat court jusqu'en 2028. Il restera comme le premier président arrivé au pouvoir par une alternance pacifique, l'homme de l'école gratuite et d'une diplomatie qui a fait entendre la voix du Congo. Mais l'insécurité dans l'Est, la chute de Goma et de Bukavu, les élections contestées et la corruption pèsent lourd. L'histoire le jugera sur une question : la paix et la souveraineté seront-elles rétablies en 2028 ?",
      enfants: "Félix Tshisekedi est le président actuel. Il a rendu l'école primaire gratuite et a signé des accords de paix. Mais la guerre continue dans l'Est, et les villes de Goma et de Bukavu ont été prises par des rebelles en 2025.",
      chiffres: [["depuis 2019", "au pouvoir (réélu en 2023)"], ["2019", "école primaire gratuite"], ["2025", "accords de Washington et de Doha"], ["2026-2027", "siège au Conseil de sécurité de l'ONU"]],
      refs: ["cenco2023", "experts2025", "crisisgroup2025", "doha2025", "washington2025", "hrw2025a", "presse2026"], evts: ["tshisekedi-2019", "jeux-francophonie", "m23-2022", "m23-2025", "wazalendo-2022", "actualite-2026"] }
  ];

  /* ================================================================
     LES AGRESSIONS SUBIES PAR LE CONGO
     ================================================================ */
  W.AGRESSIONS = [
    { id: "negriers", icone: "⛓️", nom: "Le Portugal et les négriers européens", periode: "XVIᵉ – XIXᵉ siècle", couleur: "#5D4037",
      resume: "Pendant plus de trois siècles, des navires européens ont emporté des millions de captifs d'Afrique centrale vers les Amériques.",
      faits: [["1526", "Le roi du Kongo Afonso Iᵉʳ écrit au roi du Portugal pour se plaindre des marchands qui enlèvent ses sujets, « même des nobles et des fils de nobles »."],
        ["29 octobre 1665", "Bataille de Mbwila : une armée venue de la colonie portugaise de Luanda tue le roi du Kongo António Iᵉʳ ; le royaume se divise."],
        ["XVIᵉ – XIXᵉ siècle", "L'Afrique centrale de l'Ouest (Kongo, Angola) est la région d'Afrique d'où sont partis le plus de captifs : environ 5,7 millions de personnes embarquées, selon la base de données Slave Voyages. Négriers portugais, néerlandais, français, anglais et brésiliens y ont participé, avec la complicité de chefs et de marchands africains."]],
      reconnu: "Aucune réparation à ce jour. En avril 2024, le président portugais a déclaré que son pays devait assumer le coût de son passé colonial et esclavagiste, sans mesure concrète depuis.",
      refs: ["slavevoyages", "thornton1983", "thornton1998", "eltis2010"], evts: ["traite-atlantique", "afonso", "mbwila"] },
    { id: "zanzibar", icone: "🐘", nom: "Les marchands d'esclaves et d'ivoire de Zanzibar", periode: "1860 – 1894", couleur: "#8D6E63",
      resume: "Des caravanes armées venues de la côte swahilie et de Zanzibar ravagent l'Est du Congo pour l'ivoire et les captifs.",
      faits: [["1860 – 1890", "Des caravanes armées, comme celles de Tippu Tip, ravagent le Maniema, le Lomami, le Kivu et l'Ituri pour l'ivoire et les captifs."],
        ["15 juillet 1871", "Massacre du marché de Nyangwe : des hommes armés au service de traitants tirent sur la foule, faisant des centaines de morts. L'explorateur Livingstone, témoin, fait connaître l'horreur au monde."],
        ["1892 – 1894", "Guerre entre l'État indépendant du Congo et les traitants arabo-swahilis : leur domination prend fin, mais une autre oppression commence."]],
      reconnu: "Ces violences sont l'œuvre de marchands et de chefs de guerre de l'époque, pas d'un peuple d'aujourd'hui : la Tanzanie actuelle n'en est pas responsable.",
      refs: ["livingstone1874", "brode1907", "ceulemans1959", "ndaywel1998"], evts: ["traite-swahilie"] },
    { id: "leopold", icone: "👑", nom: "Léopold II et l'État indépendant du Congo", periode: "1885 – 1908", couleur: "#4A148C",
      resume: "Le Congo devient la propriété personnelle du roi des Belges. Le régime du « caoutchouc rouge » fait des victimes innombrables.",
      faits: [["1885", "À la conférence de Berlin, les puissances reconnaissent l'État indépendant du Congo, propriété personnelle du roi Léopold II."],
        ["1891 – 1908", "Régime du « caoutchouc rouge » : travail forcé, prises d'otages, villages brûlés, mains coupées par des soldats de la Force publique."],
        ["1904", "Le rapport du consul britannique Roger Casement révèle ces crimes au monde ; une campagne internationale oblige le roi à céder le Congo à la Belgique en 1908."],
        ["1880 – 1920", "La population diminue fortement ; les historiens débattent des chiffres, qui vont de plusieurs millions de victimes à la perte d'une grande partie de la population selon les régions."]],
      reconnu: "Le 30 juin 2020, le roi Philippe a exprimé ses « plus profonds regrets » pour les actes de violence et de cruauté commis sous l'État indépendant du Congo, puis les a répétés à Kinshasa en juin 2022.",
      refs: ["hochschild1998", "casement1904", "vansina2010", "belgique2020"], evts: ["berlin", "caoutchouc"] },
    { id: "belgique", icone: "🇧🇪", nom: "La Belgique coloniale et la crise de 1960-1961", periode: "1908 – 1961", couleur: "#37474F",
      resume: "Pendant 52 ans de colonisation, puis au moment de l'indépendance, l'État belge a imposé le travail forcé, la ségrégation, et a participé à la crise qui a coûté la vie à Lumumba.",
      faits: [["1908 – 1960", "Travail forcé et cultures obligatoires, chicotte, ségrégation dans les villes ; aucune université pour les Congolais avant 1954."],
        ["Janvier 1959", "Répression des émeutes de Léopoldville : au moins des dizaines de morts."],
        ["Juillet 1960", "Intervention militaire belge sans l'accord du gouvernement congolais, puis appui à la sécession du Katanga de Moïse Tshombe."],
        ["17 janvier 1961", "Lumumba, Mpolo et Okito sont assassinés au Katanga en présence d'officiers belges ; la commission d'enquête du Parlement belge (2001) conclut à la « responsabilité morale » de membres du gouvernement belge."],
        ["1948 – 1962", "Des milliers d'enfants métis sont retirés à leur mère congolaise et placés dans des institutions ; en décembre 2024, la cour d'appel de Bruxelles qualifie ces enlèvements de crimes contre l'humanité."]],
      reconnu: "Excuses officielles pour l'assassinat de Lumumba (2002 ; puis 2022, quand le Premier ministre Alexander De Croo remet à sa famille la dent de Lumumba) ; excuses pour les enfants métis (2019) ; « profonds regrets » du roi Philippe (2020, 2022).",
      refs: ["commission2001", "dewitte1999", "metis2024", "belgique2020", "young1965"], evts: ["emeutes-1959", "mutinerie", "katanga", "lumumba-assassinat"] },
    { id: "etats-unis", icone: "🇺🇸", nom: "Les États-Unis de la guerre froide", periode: "1960 – 1990", couleur: "#283593",
      resume: "Au nom de la lutte contre le communisme, Washington a voulu éliminer Lumumba puis a soutenu Mobutu pendant des décennies.",
      faits: [["Septembre 1960", "La CIA prépare l'empoisonnement de Lumumba, jugé trop proche de l'Union soviétique ; le plan échoue, mais Washington soutient ses adversaires (commission Church du Sénat américain, 1975)."],
        ["1965 – 1990", "Soutien politique, militaire et financier à Mobutu, présenté comme un rempart contre le communisme, malgré la dictature et la corruption."]],
      reconnu: "Les documents américains (commission Church, 1975 ; archives déclassifiées) ont établi ces faits. Depuis 2025, les États-Unis jouent un rôle de médiateur pour la paix entre le Congo et le Rwanda.",
      refs: ["church1975", "schatzberg1991", "wrong2000"], evts: ["lumumba-assassinat", "mobutu-coup"] },
    { id: "mercenaires", icone: "🪖", nom: "Les mercenaires étrangers", periode: "1960 – 1967", couleur: "#455A64",
      resume: "Des soldats de fortune européens et sud-africains ont combattu au Katanga et contre les rébellions, et se sont parfois retournés contre l'État.",
      faits: [["1960 – 1963", "Des mercenaires belges, français, sud-africains et rhodésiens servent la sécession du Katanga."],
        ["1964 – 1965", "D'autres mercenaires, comme Mike Hoare et Bob Denard, combattent les rebelles « simba » ; des civils sont tués des deux côtés. Le 24 novembre 1964, l'opération belgo-américaine « Dragon rouge » sur Stanleyville libère des otages, mais n'empêche ni les massacres ni les représailles."],
        ["Juillet – novembre 1967", "Révolte des mercenaires de Jean Schramme, qui occupent Bukavu d'août à début novembre 1967 avant d'être chassés."]],
      reconnu: "En 1977, l'Organisation de l'unité africaine adopte une convention contre le mercenariat, en partie à cause de l'expérience congolaise.",
      refs: ["young1965", "ndaywel1998", "gondola1997"], evts: ["katanga", "mulele"] },
    { id: "rwanda", icone: "🇷🇼", nom: "Le Rwanda (gouvernements successifs depuis 1996)", periode: "1996 – 2026", couleur: "#B71C1C",
      resume: "Trois fois — en 1996, en 1998 et depuis 2012 —, l'armée rwandaise a envahi le Congo ou appuyé des rébellions, selon les Nations unies.",
      faits: [["Octobre 1996", "L'armée rwandaise envahit le Zaïre avec l'AFDL ; en juillet 1997, Paul Kagame reconnaît publiquement que son armée a planifié et dirigé la campagne."],
        ["1996 – 1997", "Le rapport Mapping de l'ONU (2010) décrit des massacres de dizaines de milliers de réfugiés hutu rwandais et de civils congolais, qui pourraient être qualifiés de crimes contre l'humanité, voire de génocide si un tribunal le confirmait."],
        ["2 août 1998", "Début de la deuxième guerre : le Rwanda soutient la rébellion du RCD ; massacres de Kasika (24 août 1998) et de Makobola (fin décembre 1998 – début janvier 1999)."],
        ["Juin 2000", "À Kisangani, les armées rwandaise et ougandaise s'affrontent au cœur de la ville : des centaines de civils congolais sont tués."],
        ["2001 – 2002", "Le groupe d'experts de l'ONU dénonce le pillage des minerais du Congo (coltan, or, diamants) par des réseaux liés aux armées étrangères."],
        ["2012 – 2013", "Les experts de l'ONU documentent le soutien du Rwanda à la rébellion du M23."],
        ["2021 – 2025", "Retour du M23 ; selon les experts de l'ONU, 3 000 à 4 000 soldats rwandais combattent au Congo en 2024 et Kigali exerce un contrôle de fait sur les opérations du M23. Goma tombe le 27 janvier 2025, Bukavu le 16 février."]],
      reconnu: "Le gouvernement rwandais dément ou justifie son action par la menace des FDLR, groupe armé fondé par des auteurs du génocide de 1994, dont l'ONU a aussi documenté la collaboration avec certaines unités congolaises. Aucun tribunal n'a encore condamné le Rwanda : la Cour internationale de justice s'est déclarée incompétente en 2006, et le Congo a saisi la Cour africaine des droits de l'homme et des peuples en 2023. L'accord de Washington (27 juin 2025) prévoit le retrait des forces rwandaises et la neutralisation des FDLR.",
      refs: ["mapping2010", "pomfret1997", "panel2001", "experts_onu", "experts2025", "cij2006", "afrique_cadhp", "washington2025"], evts: ["afdl", "deuxieme-guerre", "kasika-1998", "kisangani-2000", "pillage", "m23-2012", "m23-2022", "m23-2025"] },
    { id: "ouganda", icone: "🇺🇬", nom: "L'Ouganda (1998-2003)", periode: "1998 – 2003", couleur: "#E65100",
      resume: "Le seul pays condamné par la plus haute juridiction du monde pour son agression contre le Congo.",
      faits: [["Août 1998", "L'armée ougandaise entre au Congo et soutient des rébellions (MLC, RCD-ML) ; elle occupe l'Ituri et une partie du Nord."],
        ["1999 – 2003", "En Ituri, la puissance occupante ougandaise attise les conflits entre communautés au lieu de protéger la population ; la guerre fait des dizaines de milliers de morts."],
        ["1999 – 2000", "Guerres de Kisangani contre l'armée rwandaise, au milieu des civils congolais."],
        ["19 décembre 2005", "La Cour internationale de justice juge que l'Ouganda a violé la souveraineté du Congo, commis des tueries et pillé ses ressources."],
        ["9 février 2022", "La Cour condamne l'Ouganda à verser 325 millions de dollars de réparations en cinq tranches annuelles ; la première est payée en septembre 2022."]],
      reconnu: "Une condamnation internationale définitive. Depuis novembre 2021, les armées ougandaise et congolaise combattent ensemble les ADF (opération Shujaa).",
      refs: ["cij2005", "cij2022", "mapping2010", "prunier2009"], evts: ["deuxieme-guerre", "kisangani-2000", "ituri-2003", "pillage"] },
    { id: "burundi", icone: "🇧🇮", nom: "Le Burundi (1996-2003)", periode: "1996 – 2003", couleur: "#C62828",
      resume: "L'armée burundaise a participé aux deux guerres, surtout au Sud-Kivu ; aujourd'hui, elle combat aux côtés de l'armée congolaise.",
      faits: [["1996 – 1997", "L'armée burundaise participe à la guerre de l'AFDL dans la plaine de la Ruzizi."],
        ["1998 – 2003", "Elle soutient le RCD au Sud-Kivu (Uvira, Fizi) pour y poursuivre les rebelles burundais ; le Congo saisit la Cour internationale de justice en 1999, puis retire sa plainte en 2001."],
        ["13 août 2004", "Au Burundi, des rebelles burundais des FNL massacrent au moins 152 réfugiés congolais, en majorité banyamulenge, au camp de Gatumba."]],
      reconnu: "Les relations ont changé : depuis 2023, des milliers de soldats burundais combattent aux côtés de l'armée congolaise contre le M23.",
      refs: ["mapping2010", "prunier2009", "hrw2004"], evts: ["afdl", "deuxieme-guerre", "gatumba-2004"] }
  ];

  W.ALLIES = [
    ["🇺🇳", "L'ONU et ses Casques bleus (1960-1964)", "Des soldats du Ghana, de Guinée, d'Éthiopie, du Maroc, de Tunisie, d'Inde, d'Irlande, de Suède et d'autres pays mettent fin à la sécession du Katanga en janvier 1963. Le secrétaire général Dag Hammarskjöld meurt en 1961 en mission de paix."],
    ["🤝", "L'Angola, le Zimbabwe et la Namibie (1998)", "En août 1998, leurs armées viennent au secours de Kinshasa, attaquée par les rebelles et leurs alliés étrangers : le Congo n'est pas partagé."],
    ["🇿🇦", "L'Afrique du Sud, la Tanzanie et le Malawi (2013-2025)", "Leurs soldats forment la Brigade d'intervention de l'ONU qui aide à battre le M23 en 2013, puis la mission de la SADC (2023-2025) : plus d'une dizaine d'entre eux meurent en défendant Goma en janvier 2025."],
    ["🌍", "Les Casques bleus de la MONUC et de la MONUSCO (depuis 1999)", "Des soldats et policiers venus d'Inde, du Pakistan, du Bangladesh, du Népal, d'Uruguay et de dizaines d'autres pays ont servi au Congo ; beaucoup y sont morts. La mission a aussi été critiquée pour son incapacité à protéger des civils."],
    ["🇧🇮", "Le Burundi (depuis 2023)", "Ancien adversaire, il envoie des milliers de soldats combattre le M23 aux côtés de l'armée congolaise."],
    ["✍️", "Les défenseurs du Congo dans le monde", "George Washington Williams, William Sheppard, Edmund Dene Morel, Roger Casement et Alice Seeley Harris ont dénoncé les crimes de Léopold II ; aujourd'hui, des chercheurs, des journalistes et des ONG documentent les crimes de l'Est."]
  ];

  /* ---------------- Illustrations ---------------- */
  var I = W.ILLUS || (W.ILLUS = {});
  function svg(c, t) { return '<svg class="illus" viewBox="0 0 200 150" role="img" aria-label="' + t + '">' + c + "</svg>"; }
  function grad(id, a, b) { return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs>'; }
  /* Médaillon (pas de portrait inventé) : initiales, années et drapeau de l'époque */
  var DRAP = {
    "1960": '<rect x="18" y="16" width="44" height="30" fill="#007FFF"/><path d="M40 21l2 6h6l-5 4 2 6-5-4-5 4 2-6-5-4h6z" fill="#F7D618"/>',
    "zaire": '<rect x="18" y="16" width="44" height="30" fill="#00843D"/><circle cx="40" cy="31" r="10" fill="#F7D618"/><path d="M38 36h4l-1-9h-2z M40 23c-3 3 0 5 0 5s3-2 0-5z" fill="#CE1021"/>',
    "1997": '<rect x="18" y="16" width="44" height="30" fill="#007FFF"/><path d="M40 22l2 6h6l-5 4 2 6-5-4-5 4 2-6-5-4h6z" fill="#F7D618"/><g fill="#F7D618"><circle cx="22" cy="20" r="1.6"/><circle cx="22" cy="25" r="1.6"/><circle cx="22" cy="30" r="1.6"/><circle cx="22" cy="35" r="1.6"/><circle cx="22" cy="40" r="1.6"/><circle cx="22" cy="44" r="1.6"/></g>',
    "2006": '<rect x="18" y="16" width="44" height="30" fill="#007FFF"/><path d="M18 42 L56 16 L62 16 L62 20 L24 46 L18 46 Z" fill="#F7D618"/><path d="M18 44 L59 16 L62 16 L62 18 L21 46 L18 46 Z" fill="#CE1021"/><path d="M26 19l1.5 4.5h4.5l-3.6 2.8 1.4 4.4-3.8-2.7-3.8 2.7 1.4-4.4-3.6-2.8h4.5z" fill="#F7D618"/>'
  };
  function medaillon(ini, annees, coul, drap, nom) {
    var id = "m" + ini.toLowerCase();
    return svg(grad(id, coul, "#0b1d33") + '<rect width="200" height="150" rx="14" fill="url(#' + id + ')"/>' + DRAP[drap] +
      '<circle cx="100" cy="72" r="44" fill="none" stroke="#F7D618" stroke-width="3"/><circle cx="100" cy="72" r="38" fill="rgba(255,255,255,.08)"/>' +
      '<text x="100" y="86" text-anchor="middle" font-family="Georgia,serif" font-size="' + (ini.length > 2 ? 30 : 38) + '" font-weight="700" fill="#fff">' + ini + "</text>" +
      '<text x="100" y="136" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="#F7D618">' + annees + "</text>", nom);
  }
  I["pres-kasavubu"] = function () { return medaillon("JKV", "1960 – 1965", "#1565C0", "1960", "Joseph Kasa-Vubu"); };
  I["pres-mobutu"] = function () { return medaillon("MSS", "1965 – 1997", "#2E7D32", "zaire", "Mobutu Sese Seko"); };
  I["pres-ld-kabila"] = function () { return medaillon("LDK", "1997 – 2001", "#0277BD", "1997", "Laurent-Désiré Kabila"); };
  I["pres-j-kabila"] = function () { return medaillon("JK", "2001 – 2019", "#00838F", "2006", "Joseph Kabila"); };
  I["pres-f-tshisekedi"] = function () { return medaillon("FT", "depuis 2019", "#1E88E5", "2006", "Félix Tshisekedi"); };
  I.presidents = function () {
    var l = [["JKV", "#1565C0"], ["MSS", "#2E7D32"], ["LDK", "#0277BD"], ["JK", "#00838F"], ["FT", "#1E88E5"]];
    return svg(grad("pz1", "#0b3d91", "#071a33") + '<rect width="200" height="150" rx="14" fill="url(#pz1)"/>' + DRAP["2006"].replace(/x="18" y="16"/, 'x="78" y="14"').replace(/M18 42 L56 16 L62 16 L62 20 L24 46 L18 46 Z/, "M78 40 L116 14 L122 14 L122 18 L84 44 L78 44 Z").replace(/M18 44 L59 16 L62 16 L62 18 L21 46 L18 46 Z/, "M78 42 L119 14 L122 14 L122 16 L81 44 L78 44 Z").replace(/M26 19l/, "M86 17l") +
      l.map(function (x, i) { var cx = 24 + i * 38; return '<circle cx="' + cx + '" cy="86" r="17" fill="' + x[1] + '" stroke="#F7D618" stroke-width="2.5"/><text x="' + cx + '" y="' + (x[0].length > 2 ? 90 : 91) + '" text-anchor="middle" font-family="Georgia,serif" font-size="' + (x[0].length > 2 ? 10 : 12) + '" font-weight="700" fill="#fff">' + x[0] + "</text>"; }).join("") +
      '<path d="M8 114 H192" stroke="#F7D618" stroke-width="2"/><text x="100" y="134" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#F7D618">1960 → 2026 : cinq présidents</text>', "Les cinq présidents");
  };
  I.hautsplateaux = function () {
    return svg(grad("hp1", "#9fd3f5", "#eaf6ff") + '<rect width="200" height="150" rx="14" fill="url(#hp1)"/>' +
      '<path d="M0 92 L40 52 L70 76 L104 38 L140 70 L170 48 L200 70 L200 150 L0 150 Z" fill="#5b8c4a"/>' +
      '<path d="M0 112 Q50 96 100 108 T200 104 L200 150 L0 150 Z" fill="#79a85a"/>' +
      '<g fill="#5a3a22"><ellipse cx="70" cy="122" rx="13" ry="7"/><rect x="60" y="124" width="3" height="10"/><rect x="77" y="124" width="3" height="10"/><circle cx="84" cy="116" r="5"/><path d="M84 110 q-6 -6 -10 -2 M86 110 q6 -6 10 -2" stroke="#e8dcc4" stroke-width="2" fill="none"/></g>' +
      '<g fill="#3e2a1a"><ellipse cx="130" cy="128" rx="11" ry="6"/><rect x="122" y="130" width="3" height="9"/><rect x="135" y="130" width="3" height="9"/><circle cx="141" cy="123" r="4.5"/></g>' +
      '<path d="M152 112 l10 -14 l10 14 z" fill="#c9a26b"/><rect x="155" y="112" width="14" height="10" fill="#e6d3ad"/>' +
      '<text x="100" y="24" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="#1b3a5c">Hauts plateaux de l\'Itombwe</text>', "Hauts plateaux du Sud-Kivu");
  };
  I.resistance = function () {
    return svg(grad("rs1", "#1b5e20", "#0b2b10") + '<rect width="200" height="150" rx="14" fill="url(#rs1)"/>' +
      '<path d="M100 20 L140 34 L140 74 Q140 108 100 128 Q60 108 60 74 L60 34 Z" fill="#007FFF" stroke="#F7D618" stroke-width="4"/>' +
      '<path d="M62 100 L138 44 L140 54 L68 108 Z" fill="#F7D618"/><path d="M64 104 L139 48 L140 52 L66 106 Z" fill="#CE1021"/>' +
      '<path d="M84 40l3 9h9l-7 5 3 9-8-6-8 6 3-9-7-5h9z" fill="#F7D618"/>' +
      '<g fill="#F7D618" font-family="system-ui,sans-serif" font-size="9.5" font-weight="700" text-anchor="middle"><text x="100" y="143">Défendre la patrie, protéger le peuple</text></g>', "Bouclier de la résistance");
  };
})(window);
