/* ==========================================================================
   LE RAPPORT MAPPING DE L'ONU (1993-2003)
   Source principale : Haut-Commissariat des Nations unies aux droits de l'homme,
   « Rapport du Projet Mapping concernant les violations les plus graves des droits
   de l'homme et du droit international humanitaire commises entre mars 1993 et
   juin 2003 sur le territoire de la RDC », publié le 1er octobre 2010.
   Les chiffres des massacres sont repris du texte officiel du rapport (version
   française), sans les arrondir vers le haut. Le rapport parle d'incidents
   « allégués » : seul un tribunal peut établir une culpabilité individuelle.
   Chargé après data-memoire.js.
   ========================================================================== */
(function (W) {
  var R = W.REFERENCES, RL = W.REFERENCES_LIENS;

  var refs = {
    mapping_fr: "HCDH. Rapport du Projet Mapping (mars 1993 – juin 2003), version française intégrale, 550 pages, août 2010, publié le 1er octobre 2010.",
    hrw2010mapping: "Human Rights Watch. « RD Congo : Questions et réponses sur le rapport de mapping des Nations unies », 1er octobre 2010.",
    pomfret1997b: "Pomfret, John. « Rwandans Led Revolt in Congo ». The Washington Post, 9 juillet 1997 (entretien avec Paul Kagame, cité par le rapport Mapping).",
    espagne2008: "Audiencia Nacional (Espagne), Juzgado central de instrucción n° 4. Ordonnance et mandats d'arrêt contre 40 officiers de l'armée rwandaise, 6 février 2008 (cités par le rapport Mapping).",
    cij2002: "Cour internationale de justice. Mandat d'arrêt du 11 avril 2000 (RDC c. Belgique), arrêt du 14 février 2002.",
    cpi_rdc: "Cour pénale internationale. Situation en RDC : jugements Lubanga (14 mars 2012), Ngudjolo (acquittement, 18 décembre 2012), Katanga (7 mars 2014), Ntaganda (8 juillet 2019).",
    lumbala2025: "Cour d'assises de Paris. Verdict dans l'affaire Roger Lumbala, 15 décembre 2025 (analyse de TRIAL International).",
    ong2025: "AllAfrica. « Plus de 2 500 ONG de droits humains pour la mise en œuvre d'une justice transitionnelle au pays », juillet 2025.",
    panzi2025: "Fondation Panzi. Stratégie nationale holistique de justice transitionnelle pour la RDC, janvier 2025.",
    genocost2025: "AllAfrica / Agence congolaise de presse. Articles sur le Genocost (2 août) et l'appel du président Tshisekedi à une loi de reconnaissance, août 2025 et août 2026.",
    experts2010: "Nations unies. Rapport final du Groupe d'experts sur la RDC, S/2010/596, novembre 2010 (réseaux d'anciens officiers du CNDP dans l'armée et le commerce des minerais).",
    experts2025b: "Nations unies. Rapport final du Groupe d'experts sur la RDC, S/2025/446, juillet 2025 (Twirwaneho, AFC/M23 et armée rwandaise).",
    kabila2025: "AllAfrica, Paris Match, La Libre Belgique. Comptes rendus de la condamnation de Joseph Kabila par la Haute Cour militaire, 30 septembre – 1er octobre 2025.",
    crg2017: "Congo Research Group et Bloomberg News. All the President's Wealth: The Kabila Family Business, juillet 2017.",
    mukwege2018: "Mukwege, Denis. Discours de réception du prix Nobel de la paix, Oslo, 10 décembre 2018."
  };
  Object.keys(refs).forEach(function (k) { R[k] = refs[k]; });
  RL.mapping_fr = "https://digitallibrary.un.org/record/709895/files/DRC_MAPPING_REPORT_FINAL_FR.pdf";
  RL.hrw2010mapping = "https://www.hrw.org/fr/news/2010/10/01/rd-congo-questions-et-r-ponses-sur-le-rapport-de-mapping-des-nations-unies-sur-les-d";
  RL.lumbala2025 = "https://trialinternational.org/case/roger-lumbala-tshitenga/";
  RL.ong2025 = "https://fr.allafrica.com/stories/202507080567.html";
  RL.genocost2025 = "https://fr.allafrica.com/stories/202508040433.html";
  RL.kabila2025 = "https://fr.allafrica.com/stories/202510010164.html";
  RL.cpi_rdc = "https://www.icc-cpi.int/fr/drc";

  /* Sigles des forces citées par le rapport */
  var SIGLES = {
    "AFDL": "Alliance des forces démocratiques pour la libération du Congo, la rébellion menée par Laurent-Désiré Kabila (1996-1997)",
    "APR": "Armée patriotique rwandaise, l'armée du Rwanda",
    "FRD": "Forces rwandaises de défense, nouveau nom de l'armée rwandaise",
    "FAB": "Forces armées burundaises, l'armée du Burundi",
    "UPDF": "Forces de défense populaires de l'Ouganda, l'armée ougandaise",
    "FAZ": "Forces armées zaïroises, l'armée de Mobutu",
    "FAC": "Forces armées congolaises, l'armée nationale à partir de 1997",
    "ANC": "Armée nationale congolaise, la branche armée du RCD-Goma, rébellion soutenue par le Rwanda",
    "ALC": "Armée de libération du Congo, la branche armée du MLC de Jean-Pierre Bemba",
    "RCD-N": "RCD-National, petit mouvement de Roger Lumbala allié au MLC",
    "APC": "Armée populaire congolaise, la branche armée du RCD-ML de Mbusa Nyamwisi",
    "UPC": "Union des patriotes congolais, milice hema de Thomas Lubanga (Ituri)",
    "FNI": "Front des nationalistes et intégrationnistes, milice lendu (Ituri)",
    "FRPI": "Forces de résistance patriotiques en Ituri, milice ngiti",
    "Maï-Maï": "groupes armés locaux d'autodéfense, nombreux et divisés",
    "ex-FAR/Interahamwe": "ancienne armée et milices du régime responsable du génocide des Tutsi au Rwanda (1994)",
    "ADF/NALU": "rébellion ougandaise installée au Nord-Kivu",
    "JUFERI": "jeunesse du parti UFERI au Katanga, formée en milice",
    "MIBA": "gardes de la Minière de Bakwanga (société de diamants)"
  };

  var P = [
    { id: 1, nom: "Mars 1993 – juin 1996", couleur: "#8D6E63", titre: "La fin du régime Mobutu et l'onde de choc du génocide rwandais",
      texte: "Le Zaïre de Mobutu s'effondre. Au Katanga, des Kasaïens sont chassés par une milice politique. Au Nord-Kivu, la guerre de la terre éclate en 1993 au marché de Ntoto. En 1994, plus d'un million de réfugiés rwandais arrivent, parmi lesquels des soldats et des miliciens responsables du génocide des Tutsi." },
    { id: 2, nom: "Juillet 1996 – juillet 1998", couleur: "#C62828", titre: "La première guerre : l'AFDL, l'armée rwandaise et la traque des réfugiés",
      texte: "L'AFDL et les armées du Rwanda, de l'Ouganda et du Burundi renversent Mobutu. Sur leur chemin, de Goma à Mbandaka, des camps de réfugiés hutu sont détruits et des dizaines de milliers de réfugiés et de civils congolais sont tués. C'est la période la plus lourde du rapport." },
    { id: 3, nom: "Août 1998 – janvier 2001", couleur: "#6A1B9A", titre: "La deuxième guerre : l'agression, les représailles, Kasika et Makobola",
      texte: "Le Rwanda et l'Ouganda soutiennent de nouvelles rébellions contre Laurent-Désiré Kabila. L'Angola, le Zimbabwe et la Namibie défendent Kinshasa. Le pays est coupé en morceaux ; les civils subissent massacres de représailles, viols et pillages. À Kinshasa et ailleurs, des Tutsi sont tués par les forces du régime." },
    { id: 4, nom: "Janvier 2001 – juin 2003", couleur: "#00695C", titre: "Vers la transition : l'Ituri en feu et les derniers massacres",
      texte: "Joseph Kabila succède à son père. Les accords de paix se succèdent, mais l'Ituri s'embrase : des milices hema et lendu, soutenues tour à tour par l'Ouganda, le Rwanda ou Kinshasa, massacrent des civils pour leur appartenance ethnique. En juin 2003 naît le gouvernement de transition." }
  ];

  /* Massacres documentés par le rapport : n = nombre minimal de morts cité (0 si indéterminé). */
  var S = [
    { id: "katanga-1992", p: 1, date: "1992 – 1994", villages: "Gares et camps de transit de Likasi, Kolwezi et d'autres villes", terr: "Kolwezi, Likasi", prov: "Katanga", c: [-10.98, 26.73], n: 0, vict: "Nombre indéterminé ; des Kasaïens chassés en masse du Katanga", auteurs: "JUFERI, FAZ", cibles: "civils originaires des Kasaï",
      txt: "Après des discours de haine contre les Kasaïens, des miliciens de la JUFERI attaquent leurs maisons. Chassés, des Kasaïens s'entassent dans les gares en attendant des trains. Le 30 juin 1993, à la gare de Kolwezi, un officier des FAZ fait incendier leurs abris : une personne âgée et des handicapés meurent brûlés vifs." },
    { id: "ntoto-1993", p: 1, date: "20 – 21 mars 1993", villages: "Marché de Ntoto", terr: "Walikale (limite de Masisi)", prov: "Nord-Kivu", c: [-1.25, 28.55], n: 0, vict: "Des dizaines de paysans tués", auteurs: "Maï-Maï", cibles: "paysans banyarwanda hutu",
      txt: "Des Maï-Maï hunde et nyanga attaquent des paysans hutu au marché de Ntoto, à coups de fusils, de flèches et de lances. Ce massacre déclenche la guerre de Masisi ; le rapport commence à cette date pour cette raison." },
    { id: "kibirizi-1996", p: 1, date: "29 mai 1996", villages: "Kibirizi (collectivité de Bwito)", terr: "Rutshuru", prov: "Nord-Kivu", c: [-1.08, 29.03], n: 120, vict: "Plus de 120 civils", auteurs: "FAZ", cibles: "villageois",
      txt: "L'armée de Mobutu bombarde le village à l'arme lourde et incendie des maisons." },

    { id: "baraka-1996", p: 2, date: "26 septembre 1996", villages: "Baraka", terr: "Fizi", prov: "Sud-Kivu", c: [-4.1, 29.09], n: 300, vict: "Près de 300 civils", auteurs: "éléments armés bembe, avec l'aide des FAZ", cibles: "civils banyamulenge",
      txt: "Des hommes, des femmes et des enfants banyamulenge sont tués, surtout à l'arme blanche ; de nombreuses femmes sont violées. Le rapport documente donc aussi les crimes commis contre les Banyamulenge." },
    { id: "lemera-1996", p: 2, date: "6 octobre 1996", villages: "Kidoti et hôpital de Lemera", terr: "Uvira", prov: "Sud-Kivu", c: [-3.03, 28.98], n: 87, vict: "Plus de 50 à Kidoti et 37 à l'hôpital de Lemera", auteurs: "éléments armés banyamulenge/tutsi", cibles: "civils et blessés soignés à l'hôpital",
      txt: "Des victimes sont obligées de creuser des fosses avant d'être exécutées ; à Lemera, des malades sont tués dans leur lit d'hôpital. Ce massacre marque le début de la guerre de l'AFDL." },
    { id: "itara-1996", p: 2, date: "20 octobre 1996", villages: "Camps d'Itara I et II, près de Luvungi ; village de Katala", terr: "Uvira", prov: "Sud-Kivu", c: [-2.86, 29.03], n: 100, vict: "Au moins 100 réfugiés", auteurs: "AFDL, APR, FAB", cibles: "réfugiés burundais et rwandais",
      txt: "Les camps sont attaqués ; ceux qui fuient sont rattrapés et tués à bout portant." },
    { id: "luberizi-1996", p: 2, date: "21 et 29 octobre 1996", villages: "Camp de Luberizi ; église de la 8ᵉ CEPZA à Luberizi", terr: "Uvira", prov: "Sud-Kivu", c: [-2.93, 29.07], n: 590, vict: "Environ 370 réfugiés le 21 octobre, puis environ 220 hommes le 29 octobre", auteurs: "AFDL, APR, FAB", cibles: "réfugiés hutu",
      txt: "Le camp est attaqué à l'arme lourde ; les corps sont jetés dans les latrines. Huit jours plus tard, des hommes réfugiés sont séparés des autres près de l'église et tués." },
    { id: "rushima-1996", p: 2, date: "22 octobre 1996", villages: "Ravin de Rushima, entre Bwegera et Luberizi", terr: "Uvira", prov: "Sud-Kivu", c: [-2.89, 29.05], n: 550, vict: "Près de 550 réfugiés", auteurs: "AFDL, APR, FAB", cibles: "réfugiés hutu rwandais",
      txt: "Des réfugiés en fuite sont arrêtés aux barrières puis tués dans un ravin." },
    { id: "kibumba-1996", p: 2, date: "25 octobre – 30 novembre 1996", villages: "Camp de réfugiés de Kibumba et ses environs", terr: "Nyiragongo", prov: "Nord-Kivu", c: [-1.53, 29.33], n: 2087, vict: "2 087 corps inhumés par les habitants en novembre 1996", auteurs: "AFDL, APR", cibles: "réfugiés hutu rwandais",
      txt: "Le camp, qui abrite près de 195 000 personnes, est bombardé à l'artillerie lourde et son hôpital détruit. Les réfugiés fuient vers Mugunga ; ceux qui tentent de rentrer au Rwanda sont parfois enfermés puis tués." },
    { id: "bukavu-1996", p: 2, date: "29 – 30 octobre 1996", villages: "Ville de Bukavu", terr: "Bukavu", prov: "Sud-Kivu", c: [-2.5, 28.86], n: 450, vict: "Plus de 450 civils", auteurs: "AFDL, APR", cibles: "habitants de Bukavu",
      txt: "La ville est bombardée, puis des habitants qui fuient sont visés. Le 29 octobre, l'archevêque Christophe Munzihirwa, qui défendait les sans-défense, est assassiné." },
    { id: "rugari-1996", p: 2, date: "Vers le 30 octobre 1996", villages: "Bisoko, Mugwata, Ngugo et Kuri-Rugari (groupement de Rugari)", terr: "Rutshuru", prov: "Nord-Kivu", c: [-1.38, 29.36], n: 800, vict: "Plus de 800 personnes, dont des femmes et des enfants", auteurs: "AFDL, APR", cibles: "villageois",
      txt: "Après de durs combats, des villages entiers sont massacrés." },
    { id: "ndunda-1996", p: 2, date: "1er – 2 novembre 1996", villages: "Ndunda, près de la frontière du Burundi", terr: "Uvira", prov: "Sud-Kivu", c: [-3.12, 29.18], n: 250, vict: "Environ 250 personnes : plus de 200 réfugiés et une trentaine de Zaïrois", auteurs: "AFDL, APR, FAB", cibles: "réfugiés et villageois",
      txt: "Des réfugiés cachés dans le village sont découverts ; les militaires tuent sans faire de différence." },
    { id: "kabaraza-1996", p: 2, date: "Début novembre 1996", villages: "Ancien camp de l'IZCN de Kabaraza, à l'entrée du parc des Virunga", terr: "Rutshuru", prov: "Nord-Kivu", c: [-1.27, 29.37], n: 200, vict: "Plusieurs centaines de personnes", auteurs: "AFDL, APR", cibles: "Banyarwanda hutu",
      txt: "Des civils arrêtés sur les routes sont emmenés dans cet ancien camp et tués." },
    { id: "ngendo-1996", p: 2, date: "13 novembre 1996", villages: "Ngendo, à 7 km de Sange", terr: "Uvira", prov: "Sud-Kivu", c: [-3.05, 29.11], n: 100, vict: "Environ 100 réfugiés", auteurs: "AFDL, APR, FAB", cibles: "réfugiés burundais", txt: "Des réfugiés burundais sont tués dans le village." },
    { id: "mugunga-1996", p: 2, date: "Novembre 1996", villages: "Camps de Mugunga et du lac Vert, route de Sake", terr: "Nyiragongo et Masisi", prov: "Nord-Kivu", c: [-1.62, 29.14], n: 0, vict: "Nombre indéterminé", auteurs: "AFDL, APR", cibles: "réfugiés hutu rwandais",
      txt: "Le plus grand camp (plus de 150 000 personnes) est bombardé pendant six jours. Des centaines de milliers de réfugiés rentrent au Rwanda ; d'autres sont triés, exécutés ou fuient vers la forêt." },
    { id: "chimanga-1996", p: 2, date: "Vers le 22 novembre 1996", villages: "Camp de Chimanga, à 71 km à l'ouest de Bukavu", terr: "Kabare (route de Shabunda)", prov: "Sud-Kivu", c: [-2.45, 28.25], n: 200, vict: "Plusieurs centaines de réfugiés", auteurs: "AFDL, APR", cibles: "réfugiés hutu rwandais",
      txt: "Les militaires rassemblent les réfugiés en promettant une réunion, puis les tuent." },
    { id: "kinigi-1996", p: 2, date: "7 décembre 1996", villages: "Kinigi", terr: "Masisi", prov: "Nord-Kivu", c: [-1.43, 28.8], n: 310, vict: "Près de 310 civils, dont beaucoup de femmes et d'enfants", auteurs: "AFDL, APR", cibles: "Banyarwanda hutu", txt: "La population est accusée de cacher des miliciens ex-FAR/Interahamwe." },
    { id: "katoyi-1996", p: 2, date: "9 décembre 1996", villages: "Katoyi", terr: "Masisi", prov: "Nord-Kivu", c: [-1.58, 28.73], n: 280, vict: "Environ 280 civils", auteurs: "AFDL, APR", cibles: "villageois", txt: "Le chef coutumier doit réunir la population ; les civils sont encerclés, ligotés et tués." },
    { id: "bambu-1996", p: 2, date: "Novembre – décembre 1996", villages: "Musanza, Marangara, Kanyangili, Kagando, Kishishe (groupement de Bambu)", terr: "Rutshuru", prov: "Nord-Kivu", c: [-1.17, 29.17], n: 200, vict: "Au moins 200 civils", auteurs: "AFDL, APR", cibles: "surtout des Banyarwanda hutu", txt: "Les villageois sont regroupés sous un prétexte, puis tués." },
    { id: "ruzia-1996", p: 2, date: "22 décembre 1996", villages: "Ruzia, au bord de la Ruzizi", terr: "Uvira", prov: "Sud-Kivu", c: [-2.97, 29.08], n: 150, vict: "Au moins 150 personnes", auteurs: "AFDL, APR, FAB", cibles: "surtout des réfugiés rescapés du camp de Runingu", txt: "Découverts dans la forêt, les réfugiés sont tués et leurs corps brûlés." },
    { id: "kausa-1996", p: 2, date: "Vers le 23 décembre 1996", villages: "Kausa, près de Nyamitaba", terr: "Masisi", prov: "Nord-Kivu", c: [-1.36, 28.9], n: 460, vict: "Plus de 460 civils, surtout des hommes", auteurs: "AFDL, APR", cibles: "Banyarwanda hutu", txt: "Les militaires disent venir « réconcilier les communautés », puis massacrent les hommes." },
    { id: "nyakariba-1996", p: 2, date: "24 ou 25 décembre 1996", villages: "Paroisse de Nyakariba", terr: "Masisi", prov: "Nord-Kivu", c: [-1.39, 28.86], n: 160, vict: "Près de 160 civils", auteurs: "AFDL, APR", cibles: "habitants de Nyamitaba et Nyakariba", txt: "Le jour de Noël, la population est convoquée à la paroisse pour une réunion, puis tuée." },
    { id: "bukombo-1996", p: 2, date: "31 décembre 1996", villages: "Bukombo et Kazuba", terr: "Rutshuru", prov: "Nord-Kivu", c: [-1.2, 29.05], n: 300, vict: "Environ 300 civils, dont des femmes et des enfants", auteurs: "AFDL, APR", cibles: "surtout des Banyarwanda hutu", txt: "Les habitants sont rassemblés pour « une réunion » à l'église adventiste, puis tués ; d'autres brûlent dans leurs maisons." },
    { id: "shabunda-1997", p: 2, date: "5 février 1997", villages: "Pont métallique sur l'Ulindi, à 9 km de Shabunda-centre", terr: "Shabunda", prov: "Sud-Kivu", c: [-2.7, 27.33], n: 500, vict: "Environ 500 réfugiés", auteurs: "AFDL, APR", cibles: "réfugiés en fuite vers l'ouest", txt: "Sur la route de Bukavu à Kindu, la traque des réfugiés continue à travers la forêt." },
    { id: "kigulube-1997", p: 2, date: "15 février 1997", villages: "Deux sites près de Kigulube", terr: "Shabunda", prov: "Sud-Kivu", c: [-2.58, 28.05], n: 200, vict: "Près de 200 réfugiés", auteurs: "AFDL, APR", cibles: "réfugiés", txt: "Une soixantaine de réfugiés sont enfermés dans une maison à laquelle on met le feu." },
    { id: "tingi-1997", p: 2, date: "1er mars 1997", villages: "Camps de Tingi-Tingi (7 km de Lubutu) et d'Amisi", terr: "Lubutu", prov: "Maniema", c: [-0.78, 26.62], n: 216, vict: "Derniers occupants tués ; au moins 216 morts de faim et de maladie dans les trois semaines suivantes", auteurs: "AFDL, APR", cibles: "réfugiés (le camp en comptait environ 120 000)",
      txt: "Les militaires entrent dans le camp et tuent ses derniers occupants. Ensuite, l'aide humanitaire est bloquée : des rescapés meurent faute de soins." },
    { id: "wanie-1997", p: 2, date: "14 mars 1997", villages: "Deux camps près de Wanie Rukula", terr: "Ubundu", prov: "Province Orientale (Tshopo)", c: [0.22, 25.53], n: 470, vict: "Au moins 470 réfugiés", auteurs: "AFDL, APR", cibles: "réfugiés", txt: "La plupart des corps sont jetés dans la rivière Luboya." },
    { id: "pangi-1997", p: 2, date: "Mars 1997", villages: "Camp près de l'aéroport de Kalima ; Kasongo", terr: "Pangi et Kasongo", prov: "Maniema", c: [-2.57, 26.62], n: 200, vict: "Quelque 200 réfugiés", auteurs: "AFDL, APR", cibles: "rescapés des massacres de Shabunda", txt: "Les survivants de la forêt du Sud-Kivu sont rattrapés au Maniema." },
    { id: "kasese-1997", p: 2, date: "22 avril 1997", villages: "Camps de Kasese I et II (près de Kisesa) et de Biaro", terr: "Ubundu", prov: "Province Orientale (Tshopo)", c: [0.3, 25.17], n: 300, vict: "Au moins 200 réfugiés à Kasese et près de 100 à Biaro", auteurs: "AFDL, APR", cibles: "réfugiés (environ 80 000 au total dans ces camps)",
      txt: "Selon le rapport, la tuerie dure de 7 h à 12 h « en présence de plusieurs hauts responsables de l'APR ». Les fuyards sont traqués dans la forêt." },
    { id: "boende-1997", p: 2, date: "22 – 24 avril 1997", villages: "Port de l'ONATRA à Boende ; digue vers Lifomi", terr: "Boende", prov: "Équateur (Tshuapa)", c: [-0.28, 20.88], n: 0, vict: "Nombre indéterminé ; des réfugiés noyés en fuyant", auteurs: "AFDL, APR", cibles: "réfugiés attendant un bateau", txt: "Des réfugiés qui attendaient un bateau pour Mbandaka sont abattus ; d'autres se noient dans la Tshuapa." },
    { id: "chanzerwa-1997", p: 2, date: "7 mai 1997", villages: "Villages de Chanzerwa (groupement de Binja)", terr: "Rutshuru", prov: "Nord-Kivu", c: [-0.88, 29.55], n: 300, vict: "Plus de 300 civils", auteurs: "AFDL, APR", cibles: "villageois", txt: "Des habitants sont tués à coups de petite hache dans leurs maisons ; d'autres sont emmenés." },
    { id: "mbandaka-1997", p: 2, date: "13 mai 1997", villages: "Wendji et port de l'ONATRA à Mbandaka", terr: "Mbandaka", prov: "Équateur", c: [0.05, 18.26], n: 140, vict: "Au moins 140 réfugiés à Wendji ; un nombre indéterminé à Mbandaka", auteurs: "AFDL, APR", cibles: "réfugiés arrivés au bout du pays, à 1 500 km du Rwanda",
      txt: "« Zaïrois, n'aie pas peur, nous sommes ici pour les réfugiés », disent les militaires à Wendji. À Mbandaka, des réfugiés se jettent dans le fleuve ; d'autres sont triés et exécutés à la massue. Quatre jours plus tard, Kinshasa tombe." },

    { id: "kinshasa-1998", p: 3, date: "Août 1998", villages: "Camps Kokolo et Tshatshi, Palais de Marbre, GLM, Palais de la Nation, route de Matadi (Mont-Ngafula)", terr: "Kinshasa", prov: "Kinshasa", c: [-4.32, 15.31], n: 0, vict: "Nombre indéterminé ; une vingtaine de militaires fusillés près du cimetière de Mbenseke", auteurs: "FAC et forces de sécurité du régime", cibles: "Tutsi, personnes d'origine rwandaise ou qui « leur ressemblaient »",
      txt: "Après la rébellion du 2 août, des responsables du régime attisent la haine contre les Tutsi. Des détenus sont exécutés ou jetés dans le fleuve dans des sacs lestés de pierres. Le rapport documente ces crimes avec la même rigueur que les autres." },
    { id: "kitona-1998", p: 3, date: "4 – 31 août 1998", villages: "Base de Kitona, puis l'axe Moanda – Matadi – Inga", terr: "Moanda, Seke-Banza, Matadi", prov: "Bas-Congo (Kongo-Central)", c: [-5.92, 12.45], n: 0, vict: "Meurtres, viols et pillages en nombre indéterminé", auteurs: "APR, UPDF et militaires ralliés", cibles: "habitants du Bas-Congo",
      txt: "Des centaines de soldats rwandais et ougandais, placés sous les ordres de James Kabarebe selon le rapport, débarquent par avion à Kitona pour marcher sur Kinshasa. L'intervention de l'Angola et du Zimbabwe les arrête." },
    { id: "vyura-1998", p: 3, date: "15 – 16 août 1998", villages: "Région de Vyura, à 150 km de Moba ; camp de Kansalale", terr: "Moba", prov: "Katanga (Tanganyika)", c: [-7.25, 28.95], n: 10, vict: "Plus de 2 000 Tutsi arrêtés ; une dizaine de notables exécutés ; d'autres tués en nombre indéterminé", auteurs: "FAC", cibles: "Tutsi installés là depuis les années 1970", txt: "Des familles venues des hauts plateaux de Minembwe sont arrêtées en masse." },
    { id: "kalima-1998", p: 3, date: "18 août 1998", villages: "Environs de Kalima, centrale de Rushurukuru", terr: "Pangi", prov: "Maniema", c: [-2.52, 26.55], n: 133, vict: "Au moins 133 civils", auteurs: "FAC fidèles au président Kabila", cibles: "civils d'origine rwandaise, en majorité tutsi", txt: "La plupart sont exécutés par balle." },
    { id: "kasika-1998", p: 3, date: "24 août 1998", villages: "Kilungutwe, Kalama et Kasika", terr: "Mwenga", prov: "Sud-Kivu", c: [-2.98, 28.52], n: 1000, vict: "Plus d'un millier de civils, dont des bébés", auteurs: "ANC, APR", cibles: "villageois, le mwami (roi) de Kasika et sa famille, des prêtres et des religieuses",
      txt: "En représailles à une embuscade maï-maï qui avait tué une vingtaine d'officiers la veille, les villages sont massacrés. Avant d'être tuées, la plupart des femmes sont violées et mutilées." },
    { id: "makobola-1998", p: 3, date: "30 décembre 1998 – 2 janvier 1999", villages: "Makobola II, Bangwe, Katuta, Mikunga et Kashekezi", terr: "Fizi (24 km au sud d'Uvira)", prov: "Sud-Kivu", c: [-3.62, 29.15], n: 800, vict: "Plus de 800 personnes", auteurs: "ANC, APR, FAB", cibles: "villageois", txt: "Pendant trois jours, du Nouvel An, villages tués, pillés et détruits ; de nombreuses femmes violées." },
    { id: "kamituga-1999", p: 3, date: "5 mars 1999", villages: "Ville de Kamituga", terr: "Mwenga", prov: "Sud-Kivu", c: [-3.06, 28.18], n: 100, vict: "Plus de 100 personnes", auteurs: "ANC", cibles: "habitants accusés d'aider les Maï-Maï", txt: "Les victimes sont conduites au quartier général militaire sur une colline, puis tuées." },
    { id: "tubundu-1999", p: 3, date: "9 mai 1999", villages: "Tubundu, à 6 km de Makutano (collectivité de Mambwe)", terr: "Kongolo", prov: "Katanga (Tanganyika)", c: [-5.45, 27.1], n: 125, vict: "Au moins 125 civils, dont de nombreux enfants", auteurs: "ANC, APR", cibles: "villageois", txt: "Les militaires cherchaient le chef de la collectivité ; le village paie à sa place." },
    { id: "mwenga-1999", p: 3, date: "Novembre 1999", villages: "Mwenga-centre (victimes de Bulinzi, Ilinda, Mungombe, Ngando)", terr: "Mwenga", prov: "Sud-Kivu", c: [-3.05, 28.43], n: 15, vict: "15 femmes enterrées vivantes", auteurs: "ANC, APR", cibles: "femmes accusées d'aider les Maï-Maï", txt: "Torturées et violées, quinze femmes sont enterrées vivantes. Ce crime a bouleversé le monde entier." },
    { id: "kasongo-viols", p: 3, date: "1999 – 2003", villages: "Collectivités de Maringa, Mulu et Bakwange", terr: "Kasongo", prov: "Maniema", c: [-4.45, 26.66], n: 0, vict: "Plus de 2 500 femmes violées", auteurs: "Maï-Maï et ANC/APR/FRD", cibles: "femmes allant aux champs ou chercher de la nourriture", txt: "Le viol est utilisé comme arme de guerre par les deux camps." },
    { id: "katogota-2000", p: 3, date: "14 mai 2000", villages: "Katogota, entre Bukavu et Uvira", terr: "Uvira", prov: "Sud-Kivu", c: [-2.83, 29.03], n: 0, vict: "Plusieurs dizaines de civils ; bilan exact impossible", auteurs: "ANC", cibles: "villageois", txt: "Les militaires tuent maison par maison et brûlent des habitants vivants. Ils interdisent l'accès au village pendant plusieurs jours, ce qui empêche de compter les morts." },
    { id: "kisangani-2000", p: 3, date: "5 – 10 juin 2000", villages: "Ville de Kisangani (« guerre des Six Jours »)", terr: "Kisangani", prov: "Province Orientale (Tshopo)", c: [0.52, 25.2], n: 244, vict: "Entre 244 et 760 civils tués selon les sources ; plus de 1 000 blessés", auteurs: "APR et UPDF", cibles: "habitants de Kisangani",
      txt: "Deux armées étrangères, rwandaise et ougandaise, se battent au milieu d'une ville congolaise. Plus de 400 maisons sont détruites ; la cathédrale est touchée. La CIJ a condamné l'Ouganda pour ces faits en 2005." },

    { id: "beni-adf-2000", p: 4, date: "2000", villages: "Mutwanga et villages au nord de Beni", terr: "Beni", prov: "Nord-Kivu", c: [0.33, 29.75], n: 0, vict: "Des centaines de civils tués, enlevés ou réduits en esclavage ; plus de 100 enlevés à Mutwanga", auteurs: "ADF/NALU", cibles: "villageois et enfants enrôlés de force", txt: "Déjà, les ADF frappent la région de Beni, qu'elles ensanglanteront encore vingt ans plus tard." },
    { id: "miba-2001", p: 4, date: "2001 – 2003", villages: "Polygone minier de la MIBA", terr: "Mbuji-Mayi", prov: "Kasaï-Oriental", c: [-6.13, 23.6], n: 0, vict: "Plusieurs centaines de creuseurs tués ou blessés", auteurs: "MIBA (gardes) et forces de sécurité", cibles: "creuseurs entrés illégalement sur la concession", txt: "Des creuseurs sont abattus ou enterrés vivants dans les trous où ils se cachaient." },
    { id: "kisangani-2002", p: 4, date: "14 – 22 mai 2002", villages: "Commune de Mangobo, camp Ketele, aéroport de Bangoka, pont Tshopo", terr: "Kisangani", prov: "Province Orientale (Tshopo)", c: [0.55, 25.18], n: 276, vict: "Au moins 276 civils tués et des centaines de blessés", auteurs: "ANC, APR", cibles: "habitants et policiers soupçonnés d'avoir soutenu une mutinerie", txt: "Après une tentative de mutinerie, la répression frappe des quartiers entiers ; des corps sont jetés dans la Tshopo." },
    { id: "kailo-2002", p: 4, date: "28 août – début septembre 2002", villages: "Îles de Nyonga et Katangila, village de Keko (collectivité de Basongola)", terr: "Kailo", prov: "Maniema", c: [-2.63, 26.1], n: 100, vict: "Plus de 100 personnes, dont des femmes et des enfants", auteurs: "ANC, FRD", cibles: "villageois", txt: "Représailles après l'attaque d'une pirogue militaire." },
    { id: "nyakunde-2002", p: 4, date: "5 – 15 septembre 2002", villages: "Nyakunde et villages de la collectivité d'Andisoma ; Centre médical évangélique", terr: "Irumu", prov: "Ituri", c: [1.43, 30.03], n: 1000, vict: "Plus d'un millier de civils, dont de nombreux enfants", auteurs: "FRPI et APC", cibles: "civils hema-gegere et bira",
      txt: "Des barrages empêchent quiconque de fuir. À l'hôpital, les miliciens trient malades et soignants selon leur ethnie et tuent les Hema et les Bira. L'un des pires massacres de toute la période." },
    { id: "bandikado-2002", p: 4, date: "13 septembre 2002", villages: "Groupement lacustre de Bandikado (collectivité de Bahema-Sud)", terr: "Irumu", prov: "Ituri", c: [1.3, 30.42], n: 150, vict: "Environ 150 personnes", auteurs: "FRPI", cibles: "surtout des Hema", txt: "Des villageois sont tués et mutilés au bord du lac Albert." },
    { id: "zumbe-2002", p: 4, date: "15 – 16 octobre 2002", villages: "Zumbe (collectivité des Walendu Tatsi)", terr: "Djugu", prov: "Ituri", c: [1.5, 30.36], n: 180, vict: "Au moins 180 personnes ; au moins 50 femmes violées", auteurs: "UPC", cibles: "civils lendu", txt: "La plupart des victimes sont tuées à la machette ou à la lance." },
    { id: "mambasa-2002", p: 4, date: "12 – 29 octobre 2002", villages: "Mambasa ; Teturi, Mwemba, Byakato sur l'axe Mambasa – Beni", terr: "Mambasa", prov: "Ituri", c: [1.36, 29.05], n: 173, vict: "Au moins 173 civils", auteurs: "ALC et RCD-N (opération « Effacer le tableau »)", cibles: "civils nande et pygmées bambuti",
      txt: "L'opération visait à écraser l'APC et à prendre ses ressources. Viols, pillages, actes de cannibalisme dénoncés par les victimes bambuti. En 2025, Roger Lumbala a été condamné à Paris pour ces crimes." },
    { id: "ankoro-2002", p: 4, date: "10 – 20 novembre 2002", villages: "Ville d'Ankoro", terr: "Manono", prov: "Katanga (Tanganyika)", c: [-6.75, 26.95], n: 100, vict: "Plus de 100 civils ; plus de 4 000 maisons détruites", auteurs: "FAC", cibles: "habitants", txt: "Environ 245 obus sont tirés sur la ville ; écoles et hôpitaux brûlent. Les crimes de l'armée nationale figurent aussi dans le rapport." },
    { id: "bogoro-2003", p: 4, date: "24 février 2003", villages: "Bogoro (collectivité de Bahema-Sud)", terr: "Irumu", prov: "Ituri", c: [1.4, 30.27], n: 200, vict: "Entre 200 et 350 personnes, en majorité des civils hema", auteurs: "FNI et FRPI", cibles: "civils hema",
      txt: "Selon le rapport, l'attaque est menée sous le commandement de Mathieu Ngudjolo et de Germain Katanga. Des enfants soldats combattent. En 2014, la CPI condamne Germain Katanga comme complice." },
    { id: "kilo-2003", p: 4, date: "9 – 13 mars 2003", villages: "Itende, Kabakaba, Kilo-Missio (collectivité de Kilo-Banyari, route de Mongbwalu)", terr: "Djugu", prov: "Ituri", c: [1.86, 30.05], n: 113, vict: "Au moins 113 civils", auteurs: "FNI", cibles: "civils d'autres communautés, dans la zone des mines d'or", txt: "Dans la région de l'or de Kilo-Moto, les massacres suivent aussi la carte des mines." },
    { id: "drodro-2003", p: 4, date: "3 avril 2003", villages: "Groupement de Largu, hôpital de Drodro (collectivité de Bahema-Nord)", terr: "Djugu", prov: "Ituri", c: [1.72, 30.43], n: 200, vict: "Plusieurs centaines de personnes, dont au moins 27 à l'hôpital", auteurs: "FNI", cibles: "surtout des civils hema", txt: "Des malades sont tués dans l'hôpital ; des femmes sont enlevées et réduites en esclavage." },
    { id: "tchomia-2003", p: 4, date: "31 mai 2003", villages: "Tchomia, au bord du lac Albert", terr: "Djugu", prov: "Ituri", c: [1.45, 30.5], n: 300, vict: "Près de 300 personnes", auteurs: "FNI", cibles: "civils hema-sud", txt: "Des miliciens, accompagnés de membres de leurs familles, massacrent les habitants pour leur ethnie, à quelques semaines de la paix." }
  ];

  /* Forces et personnalités mises en cause */
  var F = [
    { sigle: "APR / FRD", nom: "L'armée du Rwanda", couleur: "#C62828", drapeau: "🇷🇼",
      faits: "Selon le rapport, elle a mené avec l'AFDL l'attaque des camps et la traque des réfugiés hutu de 1996-1997, de Kibumba à Mbandaka. Avec l'ANC (RCD-Goma), elle est citée pour Kasika, Makobola, Tubundu et Kisangani (2002). Elle a combattu l'armée ougandaise à Kisangani (2000).",
      chefs: [
        ["Paul Kagame", "fr:Paul Kagame", "Vice-président et ministre de la Défense (1994-2000), président depuis 2000", "En juillet 1997, il a reconnu dans le Washington Post que l'armée rwandaise avait planifié et dirigé la campagne de l'AFDL ; le rapport cite cet entretien. Il n'a jamais été poursuivi ; Kigali rejette le rapport."],
        ["James Kabarebe", "fr:James Kabarebe", "Général, commandant des opérations de l'AFDL (1996-1997), puis chef d'état-major de l'armée congolaise (1997-1998)", "Le rapport le présente comme l'officier rwandais qui a dirigé les opérations militaires de l'AFDL, et indique que les troupes débarquées à Kitona en août 1998 étaient sous ses ordres. En 2008, un juge espagnol a lancé contre lui et 39 autres officiers des mandats d'arrêt, qui n'ont jamais abouti. Il dément toute responsabilité."]
      ] },
    { sigle: "UPDF", nom: "L'armée de l'Ouganda", couleur: "#F9A825", drapeau: "🇺🇬",
      faits: "Elle occupe l'Ituri et une partie de l'Équateur (1998-2003) et y attise les conflits. Elle se bat contre l'armée rwandaise à Kisangani (2000). La Cour internationale de justice a condamné l'Ouganda en 2005 et fixé les réparations à 325 millions de dollars en 2022.",
      chefs: [
        ["Yoweri Museveni", "fr:Yoweri Museveni", "Président de l'Ouganda depuis 1986", "Chef de l'État dont l'armée occupait le nord-est du Congo. C'est l'État ougandais qui a été condamné par la CIJ ; lui-même n'a jamais été poursuivi."],
        ["James Kazini", "en:James Kazini", "Général, chef d'état-major de l'armée ougandaise, commandant au Congo", "Le rapport le décrit comme « le véritable homme fort de l'Ituri », qui a favorisé une communauté et ravivé les conflits fonciers. Les experts de l'ONU l'ont aussi cité pour l'exploitation des ressources. Il est mort en 2009."]
      ] },
    { sigle: "FAB", nom: "L'armée du Burundi", couleur: "#2E7D32", drapeau: "🇧🇮",
      faits: "Le rapport la cite aux côtés de l'AFDL/APR dans la plaine de la Ruzizi (Itara, Luberizi, Rushima, Ndunda, Ngendo, Ruzia en 1996) et avec l'ANC/APR à Makobola (1998-1999).",
      chefs: [["Pierre Buyoya", "fr:Pierre Buyoya", "Président du Burundi (1996-2003)", "Chef de l'État pendant ces opérations ; jamais poursuivi pour ces faits. Condamné par contumace au Burundi en 2020 pour une autre affaire (l'assassinat du président Ndadaye en 1993), il est mort la même année."]] },
    { sigle: "FAZ", nom: "L'armée de Mobutu", couleur: "#558B2F", drapeau: "🇨🇩",
      faits: "Indisciplinée et mal payée, elle pille et tue (Kibirizi, 1996), aide parfois des milices et laisse faire l'expulsion des Kasaïens du Katanga.",
      chefs: [["Mobutu Sese Seko", "fr:Mobutu Sese Seko", "Président du Zaïre (1965-1997)", "Son régime porte la responsabilité politique de la période 1993-1997. Il meurt en exil au Maroc en septembre 1997."]] },
    { sigle: "FAC", nom: "L'armée de Laurent-Désiré Kabila", couleur: "#1565C0", drapeau: "🇨🇩",
      faits: "Le rapport la cite pour les tueries et disparitions de Tutsi en août 1998 (Kinshasa, Vyura, Kalima) et pour le bombardement d'Ankoro (2002).",
      chefs: [
        ["Laurent-Désiré Kabila", "fr:Laurent-Désiré Kabila", "Porte-parole de l'AFDL (1996-1997), puis président (1997-2001)", "Il dirigeait l'AFDL, citée dans la plupart des massacres de réfugiés, et son régime a lancé la chasse aux Tutsi en 1998. Assassiné en janvier 2001, il n'a jamais été jugé."],
        ["Abdoulaye Yerodia Ndombasi", "fr:Abdoulaye Yerodia Ndombasi", "Directeur de cabinet du président (1998)", "Le rapport cite ses propos d'août 1998 comparant les Tutsi à « un virus, un moustique et une ordure ». Un juge belge a lancé contre lui un mandat d'arrêt en 2000 ; la CIJ l'a annulé en 2002 parce qu'il était alors ministre, sans se prononcer sur les faits. Il est mort en 2021."]
      ] },
    { sigle: "ANC (RCD-Goma)", nom: "La rébellion soutenue par le Rwanda", couleur: "#6A1B9A", drapeau: "⚔️",
      faits: "Le rapport la cite pour les massacres de Kasika, Makobola, Kamituga, Tubundu, Mwenga (femmes enterrées vivantes), Katogota, Kailo et Kisangani (2002), souvent avec l'armée rwandaise.",
      chefs: [
        ["Ernest Wamba dia Wamba, Émile Ilunga, Adolphe Onusumba", "", "Présidents successifs du RCD (1998-2003)", "Dirigeants politiques du mouvement au moment des massacres ; aucun n'a été jugé pour ces faits."],
        ["Laurent Nkunda", "fr:Laurent Nkunda", "Officier du RCD-Goma, puis chef du CNDP (2006-2009)", "Des enquêtes de Human Rights Watch l'ont placé parmi les commandants de la répression de Kisangani en 2002. Visé par la justice congolaise pour la prise de Bukavu (2004), arrêté au Rwanda en 2009, il n'a jamais été livré ni jugé."]
      ] },
    { sigle: "ALC (MLC) et RCD-N", nom: "Les rébellions soutenues par l'Ouganda dans le nord", couleur: "#AD1457", drapeau: "⚔️",
      faits: "Le rapport décrit l'opération « Effacer le tableau » (octobre – décembre 2002) contre les Nande et les Pygmées bambuti de Mambasa : meurtres, viols, pillages.",
      chefs: [
        ["Jean-Pierre Bemba", "fr:Jean-Pierre Bemba", "Président du MLC", "Il n'a jamais été jugé pour les crimes commis au Congo. La CPI l'a condamné en 2016 pour des crimes commis en Centrafrique, puis l'a acquitté en appel en 2018."],
        ["Roger Lumbala", "fr:Roger Lumbala", "Président du RCD-National", "Condamné le 15 décembre 2025 par la cour d'assises de Paris à 30 ans de réclusion pour complicité de crimes contre l'humanité commis en 2002-2003 ; ses avocats ont fait appel. C'est le premier ancien chef rebelle congolais jugé en France pour ces faits."]
      ] },
    { sigle: "Milices de l'Ituri", nom: "UPC, FNI, FRPI, APC", couleur: "#00695C", drapeau: "⚔️",
      faits: "Nyakunde, Bandikado, Zumbe, Bogoro, Kilo, Drodro, Tchomia : en Ituri, des milices hema et lendu massacrent des civils pour leur ethnie, avec des enfants soldats, souvent armées par l'Ouganda, le Rwanda ou Kinshasa.",
      chefs: [
        ["Thomas Lubanga", "fr:Thomas Lubanga", "Président de l'UPC", "Condamné par la CPI le 14 mars 2012 à 14 ans de prison pour l'enrôlement d'enfants soldats : le tout premier jugement de l'histoire de la CPI."],
        ["Bosco Ntaganda", "fr:Bosco Ntaganda", "Chef d'état-major adjoint des FPLC (branche armée de l'UPC)", "Condamné par la CPI le 8 juillet 2019 à 30 ans de prison pour 18 crimes de guerre et crimes contre l'humanité commis en Ituri en 2002-2003."],
        ["Germain Katanga", "fr:Germain Katanga", "Chef des FRPI", "Condamné par la CPI le 7 mars 2014 à 12 ans de prison comme complice de l'attaque de Bogoro."],
        ["Mathieu Ngudjolo Chui", "fr:Mathieu Ngudjolo Chui", "Chef du FNI", "Acquitté par la CPI en 2012 (confirmé en 2015), faute de preuves suffisantes de sa responsabilité."],
        ["Mbusa Nyamwisi", "fr:Mbusa Nyamwisi", "Président du RCD-ML, dont l'armée (APC) est citée pour Nyakunde", "Jamais jugé ; il a ensuite été plusieurs fois ministre à Kinshasa."]
      ] },
    { sigle: "Autres groupes", nom: "Maï-Maï, ex-FAR/Interahamwe, ADF, milices politiques", couleur: "#5D4037", drapeau: "⚠️",
      faits: "Le rapport n'épargne personne : des Maï-Maï ont tué (Ntoto, 1993) et violé (Kasongo) ; les ex-FAR/Interahamwe, responsables du génocide de 1994 au Rwanda, ont tué des Tutsi et des Congolais au Kivu ; les ADF ont frappé Beni ; la JUFERI a chassé les Kasaïens du Katanga.",
      chefs: [["Gabriel Kyungu wa Kumwanza", "fr:Gabriel Kyungu wa Kumwanza", "Gouverneur du Katanga (1991-1995), dirigeant de l'UFERI", "Le rapport décrit ses discours contre les Kasaïens et la formation de la JUFERI. Il n'a pas été jugé pour ces faits ; il est mort en 2021."]] }
  ];

  var J = [
    ["11 avril 2000", "Un juge belge lance un mandat d'arrêt contre Abdoulaye Yerodia pour ses appels à la haine de 1998. La CIJ l'annule le 14 février 2002 à cause de son immunité de ministre, sans juger les faits."],
    ["7 avril 2004", "Aux Pays-Bas, le tribunal de Rotterdam condamne le colonel Sébastien Nzapali, ancien officier des FAZ, pour torture : un exemple cité par le rapport."],
    ["19 décembre 2005", "La Cour internationale de justice condamne l'Ouganda pour l'occupation de l'Ituri, des violations des droits humains et le pillage des ressources."],
    ["3 février 2006", "La même Cour se déclare incompétente pour juger la plainte du Congo contre le Rwanda, faute d'accord du Rwanda sur sa compétence."],
    ["6 février 2008", "Un juge espagnol lance des mandats d'arrêt contre 40 officiers rwandais, dont James Kabarebe, pour des crimes commis au Rwanda et au Congo. Ils n'ont jamais été exécutés."],
    ["Fin août 2010", "Le journal Le Monde publie le projet de rapport. Le Rwanda proteste et menace de retirer ses Casques bleus des missions de l'ONU."],
    ["1er octobre 2010", "La Haut-Commissaire Navanethem Pillay publie le rapport officiel, avec les commentaires des pays mis en cause."],
    ["14 mars 2012", "Première condamnation de l'histoire de la CPI : Thomas Lubanga, pour les enfants soldats de l'Ituri."],
    ["7 mars 2014", "La CPI condamne Germain Katanga pour l'attaque de Bogoro."],
    ["10 décembre 2018", "Prix Nobel de la paix, le docteur Denis Mukwege dénonce à Oslo un rapport qui « moisit dans un tiroir » et demande sa mise en œuvre."],
    ["8 juillet 2019", "La CPI condamne Bosco Ntaganda à 30 ans de prison."],
    ["9 février 2022", "La CIJ fixe à 325 millions de dollars les réparations dues par l'Ouganda : 225 millions pour les personnes, 40 pour les biens, 60 pour les ressources naturelles. Le premier versement arrive en septembre 2022."],
    ["Depuis 2023", "La RDC commémore chaque 2 août le « Genocost », en mémoire des victimes des guerres et du pillage. En août 2025, le président Tshisekedi demande au Parlement une loi de reconnaissance."],
    ["Juillet 2025", "Plus de 2 500 organisations de défense des droits humains demandent des chambres spécialisées mixtes pour juger les crimes du rapport."],
    ["15 décembre 2025", "À Paris, Roger Lumbala est condamné à 30 ans de réclusion pour complicité de crimes contre l'humanité (opération « Effacer le tableau »). Il a fait appel."]
  ];

  var AF = [
    ["⚖️", "Juger les responsables", "Créer des chambres spécialisées mixtes dans les tribunaux congolais, ou un tribunal pénal international pour la RDC, avec des juges et des enquêteurs internationaux pour garantir leur indépendance : c'est la première recommandation du rapport."],
    ["🗂️", "Ouvrir la liste aux juges", "Le rapport ne publie aucun nom de suspect : une base de données confidentielle est gardée à l'ONU. Elle doit être confiée à des juges indépendants, et non rester dans un tiroir."],
    ["🗣️", "Dire la vérité", "Créer une Commission vérité qui écoute les victimes, les témoins et les auteurs dans chaque province, pour écrire une histoire partagée."],
    ["💚", "Réparer", "Un programme national de réparations : soins, écoles, aide aux femmes violées et aux orphelins, monuments. Le Fonds national des réparations des victimes (FONAREV), créé en 2022, est un premier pas."],
    ["🧹", "Écarter les suspects", "Retirer de l'armée, de la police et de l'administration les personnes soupçonnées de crimes graves, en attendant qu'elles soient jugées."],
    ["⛏️", "Protéger les fosses communes", "Recenser, protéger et fouiller scientifiquement les fosses communes (Kasika, Makobola, Tingi-Tingi, Kasese…), avec des tests ADN, pour rendre les corps aux familles et garder les preuves."],
    ["🏫", "Enseigner", "Mettre le rapport au programme des écoles et des universités, et le traduire en lingala, en swahili, en tshiluba et en kikongo."],
    ["🕯️", "Se souvenir", "Ériger des mémoriaux sur les lieux des massacres et faire du 2 août un jour de mémoire pour tous les Congolais."],
    ["🤝", "Ne jamais haïr un peuple", "Les auteurs sont des armées, des chefs et des miliciens, pas des peuples entiers. La justice vise des personnes ; la haine ethnique prépare les massacres de demain."]
  ];

  var D = [
    ["Génocide ou pas ?", "Le rapport dit que certaines attaques contre les réfugiés hutu « révèlent plusieurs éléments accablants qui, s'ils sont prouvés devant un tribunal compétent, pourraient être qualifiés de crimes de génocide ». Il donne aussi des arguments contraires, et rappelle que seul un tribunal peut trancher."],
    ["La réponse des pays mis en cause", "Le Rwanda a rejeté le rapport, qu'il juge partial ; l'Ouganda et le Burundi l'ont aussi contesté. Leurs commentaires ont été publiés en même temps que le rapport."],
    ["Combien de morts au total ?", "Le rapport ne donne pas de total : il décrit des incidents vérifiés. L'International Rescue Committee a estimé à 5,4 millions le nombre de morts en trop au Congo entre 1998 et 2007, surtout de faim et de maladie ; d'autres chercheurs jugent ce chiffre trop élevé. Une seule chose est sûre : des millions de vies ont été brisées."],
    ["Pourquoi s'arrêter en 2003 ?", "Le mandat couvrait mars 1993 – juin 2003. Les crimes commis depuis (CNDP, M23, ADF, CODECO…) font l'objet d'autres rapports de l'ONU, comme ceux du Groupe d'experts."]
  ];

  var G = [
    ["Kisangani, ville martyre de 2000 et 2002", "fr:Kisangani;en:Kisangani", "fleuve"],
    ["Bukavu, prise en octobre 1996", "fr:Bukavu;en:Bukavu", "lac"],
    ["Uvira et la plaine de la Ruzizi", "fr:Uvira;en:Uvira", "kivu"],
    ["Goma, près des anciens camps de réfugiés", "fr:Goma;en:Goma", "volcan"],
    ["Mbandaka, au bout de la traque de 1997", "fr:Mbandaka;en:Mbandaka", "fleuve"],
    ["Bunia, cœur de la guerre de l'Ituri", "fr:Bunia;en:Bunia", "flamme"],
    ["Le docteur Denis Mukwege, qui réclame justice", "fr:Denis Mukwege;en:Denis Mukwege", "paix"],
    ["Navanethem Pillay, qui a publié le rapport", "fr:Navanethem Pillay;en:Navi Pillay", "justice"]
  ];

  W.MAPPING = { periodes: P, sites: S, forces: F, justice: J, afaire: AF, debats: D, galerie: G, sigles: SIGLES,
    refs: ["mapping_fr", "mapping2010", "hrw2010mapping", "pomfret1997b", "espagne2008", "cij2002", "cij2005", "cij2006", "cij2022", "cpi_rdc", "lumbala2025", "irc2008", "ong2025", "panzi2025", "genocost2025", "mukwege2018", "experts_onu"] };

  /* Illustration : carte et bougies */
  var I = W.ILLUS || (W.ILLUS = {});
  I.mapping = function () {
    var pts = [[150, 60], [146, 72], [152, 80], [138, 96], [122, 52], [96, 64], [70, 46], [152, 40], [140, 30]];
    return '<svg class="illus" viewBox="0 0 200 150" role="img" aria-label="Carte des massacres du rapport Mapping"><defs><linearGradient id="mp1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#263238"/><stop offset="1" stop-color="#0b1215"/></linearGradient></defs>' +
      '<rect width="200" height="150" rx="14" fill="url(#mp1)"/>' +
      '<path d="M60 26 L100 18 L132 22 L156 30 L164 52 L160 78 L166 100 L150 118 L120 124 L96 112 L80 116 L70 100 L52 96 L40 82 L22 84 L24 70 L46 64 L54 46 Z" fill="#37474F" stroke="#90A4AE" stroke-width="1.5"/>' +
      pts.map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (3 + (i % 3)) + '" fill="#E53935" opacity=".85"/>'; }).join("") +
      '<g transform="translate(26 104)"><rect x="0" y="10" width="8" height="22" rx="2" fill="#ECEFF1"/><path d="M4 0 C8 5 7 9 4 10 C1 9 0 5 4 0 Z" fill="#FFB300"/></g>' +
      '<g transform="translate(40 108)"><rect x="0" y="10" width="8" height="18" rx="2" fill="#ECEFF1"/><path d="M4 0 C8 5 7 9 4 10 C1 9 0 5 4 0 Z" fill="#FFB300"/></g>' +
      '<text x="100" y="142" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="#FFCDD2">1993 – 2003 : 617 crimes documentés</text></svg>';
  };

  /* ===== Dossier Banyamulenge : l'instrumentalisation par des régimes ===== */
  ["experts2010", "experts2025b", "kabila2025", "crg2017"].forEach(function () {});
  var dos = (W.DOSSIERS || []).filter(function (d) { return d.id === "banyamulenge"; })[0];
  if (dos) {
    dos.sections = dos.sections || [];
    dos.sections.push(
      { titre: "🎭 Une communauté utilisée comme carte politique par Kigali (1996-2025)", texte: "En 1996, le Rwanda arme et entraîne des jeunes Banyamulenge et les engage dans l'AFDL ; le rapport Mapping souligne « la forte présence de militaires de l'APR parmi les troupes et les postes de commandement de l'AFDL ». En 1998, le RCD-Goma, créé avec l'appui de Kigali, met des officiers banyamulenge en première ligne. Résultat : beaucoup de Congolais finissent par voir toute la communauté comme « l'agent du Rwanda », et ce sont les familles des hauts plateaux qui subissent les représailles. Mais de nombreux Banyamulenge refusent ce rôle : dès 2002, le commandant Patrick Masunzu prend les armes contre le RCD et l'armée rwandaise, et des intellectuels banyamulenge dénoncent l'instrumentalisation de leur peuple. En 2025, après la mort de Makanika, Twirwaneho officialise son alliance avec l'AFC/M23 ; les experts de l'ONU (rapport S/2025/446) décrivent une présence de l'AFC/M23 et de l'armée rwandaise étendue au Sud-Kivu, avec un appui à Twirwaneho, tandis que le Haut-Commissariat aux droits de l'homme parle d'un soutien « allégué » du Rwanda." },
      { titre: "🏛️ Et Joseph Kabila ? Ce qui est établi", texte: "Sous Joseph Kabila (2001-2019), des décisions ont profité à des groupes armés soutenus par Kigali. En mars 2009, l'accord avec le CNDP intègre ses combattants dans l'armée, et Bosco Ntaganda, pourtant recherché par la CPI, devient général. Les experts de l'ONU décrivent ensuite des « chaînes de commandement parallèles » d'anciens officiers du CNDP, qui contrôlent des sites miniers et des trafics de minerais au Kivu (rapport de 2010). Le CNDP était surtout formé de Tutsi du Nord-Kivu, et non de Banyamulenge. En 2025, Kinshasa accuse Joseph Kabila d'être le vrai chef de l'AFC/M23 : son immunité de sénateur est levée en mai, il apparaît à Goma, ville tenue par le M23, puis la Haute Cour militaire le condamne à mort par contumace le 30 septembre 2025 pour trahison, crimes de guerre et organisation d'un mouvement insurrectionnel, avec des dommages et intérêts de plusieurs dizaines de milliards de dollars selon la presse. Il n'était ni présent ni représenté ; son camp dénonce un procès politique. Un condamné par contumace peut être rejugé." },
      { titre: "⚖️ L'accusation de pillage : ce qui est prouvé, et ce qui ne l'est pas encore", texte: "Certains accusent Joseph Kabila de s'être servi des Banyamulenge pour piller les minerais de l'Est. Le professeur doit être précis : à ce jour, aucun rapport de l'ONU et aucun jugement publié n'a établi un tel plan visant les Banyamulenge. Ce qui est documenté, c'est le pillage par des armées étrangères et des groupes armés (ONU, 2001 ; CIJ, 2005), les taxes du M23 sur le coltan de Rubaya (ONU, 2024-2025), et l'immense fortune de la famille Kabila dans les mines et les affaires, révélée par des enquêtes (Congo Research Group, 2017 ; « Congo Hold-up », 2021). Une accusation doit être prouvée devant un juge. Surtout, parler de la « naïveté » d'un peuple entier serait un préjugé : les Banyamulenge ne forment pas un bloc. Certains ont pris les armes, d'autres les ont combattues, et beaucoup veulent seulement vivre en paix avec leurs vaches et leurs voisins. Des chefs ont manipulé des communautés ; la justice doit viser ces chefs, jamais un peuple." }
    );
    dos.refs = (dos.refs || []).concat(["experts2010", "experts2025b", "kabila2025", "crg2017", "mapping_fr"]);
  }
})(window);
