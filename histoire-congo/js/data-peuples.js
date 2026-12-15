/* ==========================================================================
   PEUPLES, LANGUES ET DÉCOUPAGE LOCAL (Édition 2026)
   1. Les principaux peuples de la RDC : langue, famille linguistique,
      provinces, territoires et berceau (seulement quand il est bien connu)
   2. Les langues véhiculaires par province (dominante approximative)
   3. Les communes des grandes villes
   4. Du pays à la parcelle : province, territoire, chefferie, groupement,
      village ; ville, commune, quartier, avenue, cellule (Nyumbakumi)
   Les noms de territoires sont ceux du découpage de geoBoundaries
   (js/data-territoires.js). Règle : aucune hiérarchie entre les peuples ;
   on présente des cultures, jamais un classement.
   Chargé après data-territoires.js, avant app.js.
   ========================================================================== */
(function (W) {
  var R = W.REFERENCES, RL = W.REFERENCES_LIENS;
  var refs = {
    geoboundaries: ["Runfola, Daniel et al. « geoBoundaries: A global database of political administrative boundaries ». PLoS ONE 15(4), e0231866, 2020. Données RDC (niveaux 1 et 2), licence CC BY 4.0.", "https://www.geoboundaries.org"],
    geonames: ["GeoNames. Base de données géographique mondiale (lieux habités de la RDC), licence CC BY 4.0, consultée en décembre 2026.", "https://www.geonames.org"],
    glottolog: ["Hammarström, Harald ; Forkel, Robert ; Haspelmath, Martin ; Bank, Sebastian. Glottolog. Leipzig : Institut Max-Planck d'anthropologie évolutionniste, données CLDF, licence CC BY 4.0, consulté en décembre 2026.", "https://glottolog.org"],
    vansina1966ethno: ["Vansina, Jan. Introduction à l'ethnographie du Congo. Kinshasa / Bruxelles : Éditions universitaires du Congo / CRISP, 1966.", ""],
    loi2022pygmees: ["Loi n° 22/030 du 15 juillet 2022 portant protection et promotion des droits des peuples autochtones pygmées.", ""],
    loi2008etd: ["Loi organique n° 08/016 du 7 octobre 2008 portant composition, organisation et fonctionnement des entités territoriales décentralisées (villes, communes, secteurs, chefferies) et leurs rapports avec l'État et les provinces.", ""],
    loi2015prov: ["Loi de programmation n° 15/004 du 28 février 2015 déterminant les modalités d'installation de nouvelles provinces (passage de 11 à 26 provinces).", ""],
    biebuyck1969: ["Biebuyck, Daniel P. et Mateene, Kahombo C. The Mwindo Epic from the Banyanga. Berkeley : University of California Press, 1969.", ""],
    carrington1949: ["Carrington, John F. Talking Drums of Africa. Londres : Carey Kingsgate Press, 1949 (étude du tambour parleur des Lokele).", ""]
  };
  Object.keys(refs).forEach(function (k) { R[k] = refs[k][0]; if (refs[k][1]) RL[k] = refs[k][1]; });

  /* ---------------- Les langues de la République ---------------- */
  W.LANGUES_RDC = {
    intro: "Le Congo parle plus de deux cents langues : Glottolog en situe environ deux cents sur notre sol, et l'on compte plusieurs centaines de peuples selon la façon de les regrouper. Ce n'est pas un désordre, c'est une richesse : presque tous les Congolais parlent au moins deux langues, celle de leurs parents et une grande langue de communication.",
    officielle: "Le français est la langue officielle (article 1ᵉʳ de la Constitution du 18 février 2006).",
    nationales: [
      ["Lingala", "#007FFF", "Kinshasa, l'Équateur, la Mongala, les Ubangi, la Tshuapa, les Uele, l'armée et la musique. Né au XIXᵉ siècle sur le fleuve, à partir notamment du bobangi des commerçants piroguiers."],
      ["Kiswahili", "#2E7D32", "Tout l'Est et le Sud-Est : Kivu, Ituri, Maniema, Tanganyika, Katanga. Arrivé par les routes commerciales de l'océan Indien ; au Congo on parle surtout le kingwana et le swahili de Lubumbashi."],
      ["Tshiluba", "#C62828", "Les deux Kasaï, le Kasaï-Oriental et la Lomami ; c'est la langue des Luba du Kasaï et des Lulua."],
      ["Kikongo ya leta (kituba)", "#F9A825", "Le Kongo-Central, le Kwango, le Kwilu et une partie du Mai-Ndombe. Le « kikongo de l'État » est né des chantiers et des postes coloniaux, à partir du kikongo."]
    ],
    note: "Une province n'a pas qu'une seule langue : à Kisangani, on parle lingala et swahili ; à Kinshasa, toutes les langues du pays se croisent. La couleur de la carte montre seulement la grande langue de communication la plus répandue.",
    signes: "Les sourds du Congo ont aussi leur langue : la langue des signes congolaise, issue de la langue des signes américaine apportée par l'enseignement spécialisé.",
    refs: ["constitution2006", "glottolog", "vansina1966ethno"]
  };
  /* Langue véhiculaire dominante par province (approximation) : l = lingala, s = swahili, t = tshiluba, k = kikongo ya leta, m = mélange */
  W.VEHICULAIRE = {
    kinshasa: "l", "kongo-central": "k", kwango: "k", kwilu: "k", "mai-ndombe": "m", kasai: "t", "kasai-central": "t", "kasai-oriental": "t",
    lomami: "t", sankuru: "m", maniema: "s", "sud-kivu": "s", "nord-kivu": "s", ituri: "s", "haut-uele": "l", "bas-uele": "l", tshopo: "m",
    tshuapa: "l", equateur: "l", mongala: "l", "nord-ubangi": "l", "sud-ubangi": "l", "haut-lomami": "s", lualaba: "s", "haut-katanga": "s", tanganyika: "s"
  };
  W.VEHICULAIRE_LEGENDE = { l: ["Lingala", "#007FFF"], s: ["Kiswahili", "#2E7D32"], t: ["Tshiluba", "#C62828"], k: ["Kikongo ya leta", "#F9A825"], m: ["Deux langues se partagent la province", "#8E6CBF"] };

  /* ---------------- Les peuples ----------------
     { id, nom, aussi, langue, famille, prov:[ids], terr:[noms de territoires ou de villes], berceau, txt, lien } */
  function P(id, nom, aussi, langue, famille, prov, terr, berceau, txt, lien) {
    return { id: id, nom: nom, aussi: aussi, langue: langue, famille: famille, prov: prov, terr: terr, berceau: berceau, txt: txt, lien: lien || "" };
  }
  var BA = "Bantou", OU = "Oubanguien", SC = "Soudanais central", NI = "Nilotique";
  W.PEUPLES = [
    /* --- Ouest : Kongo-Central, Kinshasa, Kwango, Kwilu, Mai-Ndombe --- */
    P("bakongo", "Bakongo (Kongo)", "Bayombe, Bawoyo, Basolongo, Bamanianga, Bantandu, Bandibu, Bampangu…", "Kikongo (kiyombe, kimanianga, kintandu, kisolongo…) ; kikongo ya leta pour communiquer", BA, ["kongo-central", "kinshasa"],
      ["Moanda", "Boma", "Tshela", "Lukula", "Seke-Banza", "Matadi", "Songololo", "Luozi", "Mbanza-Ngungu", "Madimba", "Kasangulu", "Kimvula", "Inkisi", "Bangu"],
      "Mbanza Kongo (aujourd'hui en Angola), capitale du royaume ; la tradition fait venir le fondateur, Lukeni lua Nimi, de Vungu, au nord du fleuve, dans l'actuel Kongo-Central.",
      "Le peuple du grand royaume Kongo. Kimpa Vita, Simon Kimbangu (né à Nkamba, territoire de Mbanza-Ngungu) et Joseph Kasa-Vubu (né à Dizi, territoire de Tshela) sont des enfants de cette terre.", "#/royaume/kongo"),
    P("bateke", "Bateke (Teke, Tio)", "", "Kiteke", BA, ["kinshasa", "mai-ndombe"], ["Kinshasa", "Kwamouth", "Bolobo"],
      "Les plateaux Batéké, sur les deux rives du fleuve ; le royaume Tio du Makoko avait son centre sur la rive nord.",
      "Avec les Bahumbu, ce sont les premiers maîtres du site de Kinshasa : Ntamo (Kintambo) et Nshasa étaient des villages teke, grands marchés du fleuve au XIXᵉ siècle.", "#/royaume/teke"),
    P("bahumbu", "Bahumbu (Humbu)", "", "Kihumbu", BA, ["kinshasa", "kongo-central"], ["Kinshasa", "Kasangulu"],
      "Le sud de l'actuelle Kinshasa (Mont-Ngafula, Kimwenza) et le territoire de Kasangulu.",
      "Premiers occupants, avec les Bateke, des terres où s'est bâtie Kinshasa."),
    P("bayaka", "Bayaka (Yaka)", "", "Kiyaka", BA, ["kwango", "kinshasa"], ["Kasongo-Lunda", "Popokabaka", "Kenge", "Feshi"],
      "Le royaume du Kiamfu, à Kasongo-Lunda, fondé par des chefs venus du monde lunda.",
      "Peuple de la vallée du Kwango, célèbre pour ses masques d'initiation et pour la puissance de son roi, le Kiamfu.", "#/royaume/yaka"),
    P("basuku", "Basuku (Suku)", "", "Kisuku", BA, ["kwango"], ["Feshi"], "", "Voisins des Yaka dans le Kwango, réputés pour leurs masques à heaume et leurs statues de pouvoir."),
    P("bambala", "Bambala (Mbala)", "", "Kimbala", BA, ["kwilu", "kwango"], ["Bagata", "Bulungu", "Masi-Manimba", "Kenge"], "", "L'un des grands peuples du Kwilu, cultivateurs de la savane entre le Kwango et le Kwilu."),
    P("bapende", "Bapende (Pende)", "", "Kipende", BA, ["kwilu", "kasai"], ["Gungu", "Idiofa", "Tshikapa", "Kamonia"], "",
      "Maîtres des célèbres masques mbuya. En 1931, ils se sont soulevés contre les abus de l'impôt et du travail forcé : la « révolte des Pende », durement réprimée."),
    P("bambunda", "Bambunda (Mbuun)", "", "Kimbuun", BA, ["kwilu"], ["Idiofa", "Gungu", "Bulungu"], "",
      "Peuple du Kwilu ; la rébellion du Kwilu de 1964, menée par Pierre Mulele, a recruté surtout chez les Mbunda et les Pende."),
    P("bayansi", "Bayansi (Yanzi)", "", "Kiyansi", BA, ["kwilu"], ["Bulungu", "Bagata", "Idiofa"], "", "Peuple de la Kwilu et de la Kamtsha, au carrefour des routes de Bandundu et de Kikwit."),
    P("badinga", "Badinga (Dinga)", "", "Kidinga", BA, ["kwilu"], ["Idiofa"], "", "Peuple du territoire d'Idiofa, voisin des Mbunda et des Pende."),
    P("basakata", "Basakata (Sakata)", "", "Kisakata", BA, ["mai-ndombe"], ["Kutu"], "", "Peuple des forêts et des savanes du Mai-Ndombe, entre la Lukenie et le Kasaï."),
    P("basengele", "Basengele (Sengele)", "", "Kisengele", BA, ["mai-ndombe"], ["Inongo"], "", "Riverains du lac Mai-Ndombe."),
    P("bobangi", "Bobangi (Bangi)", "", "Bobangi", BA, ["mai-ndombe", "equateur"], ["Bolobo", "Yumbi", "Mushie", "Lukolela", "Makanza"], "",
      "Grands commerçants piroguiers du fleuve et de l'Oubangui au XIXᵉ siècle. Leur langue, le bobangi, est l'une des sources du lingala."),
    /* --- Cuvette centrale et Équateur --- */
    P("mongo", "Mongo", "Nkundo, Ekonda, Ntomba, Bolia, Bakutu, Bosaka…", "Lomongo (lonkundo…)", BA, ["equateur", "tshuapa", "mai-ndombe"],
      ["Ingende", "Bikoro", "Basankusu", "Bolomba", "Boende", "Befale", "Bokungu", "Djolu", "Ikela", "Monkoto", "Inongo", "Kiri", "Oshwe"],
      "La cuvette centrale, au cœur de la grande forêt.",
      "L'un des plus vastes ensembles du pays. Leur langue a été décrite très tôt par les missionnaires de Bamanya, près de Mbandaka (Gustaaf Hulstaert)."),
    P("ngombe", "Ngombe", "", "Lingombe", BA, ["mongala", "equateur"], ["Lisala", "Bumba", "Bongandanga", "Basankusu", "Bomongo"], "", "Peuple de la forêt au nord du fleuve, dans la Mongala et l'Équateur."),
    P("budja", "Budja (Budza)", "", "Libudza", BA, ["mongala"], ["Bumba"], "", "Peuple du territoire de Bumba, sur la rive nord du fleuve."),
    P("ngbandi", "Ngbandi", "Yakoma", "Ngbandi", OU, ["nord-ubangi", "sud-ubangi"], ["Yakoma", "Mobayi-Mbongo", "Bosobolo", "Gbadolite", "Budjala"], "Les rives de l'Oubangui.",
      "Le président Mobutu était un Ngbandi ; Gbadolite fut sa ville."),
    P("ngbaka", "Ngbaka", "", "Ngbaka (minagende)", OU, ["sud-ubangi"], ["Gemena", "Kungu", "Budjala", "Libenge"], "", "Le grand peuple du Sud-Ubangi, autour de Gemena."),
    P("mbandja", "Mbandja (Mbanja)", "", "Mbandja", OU, ["nord-ubangi"], ["Bosobolo", "Businga"], "", "Peuple de la savane du Nord-Ubangi."),
    P("lokele", "Lokele (Kele)", "", "Lokele", BA, ["tshopo"], ["Isangi", "Yahuma", "Basoko"], "",
      "Pêcheurs et piroguiers du fleuve en amont de Kisangani, célèbres pour leur tambour parleur, étudié par John Carrington."),
    P("topoke", "Topoke (Poke)", "", "Lipoke", BA, ["tshopo"], ["Isangi"], "", "Peuple de la forêt au sud du fleuve, près d'Isangi."),
    P("mbole", "Mbole", "", "Lombole", BA, ["tshopo"], ["Opala"], "", "Peuple du territoire d'Opala, sur la Lomami."),
    P("wagenia", "Wagenia (Enya)", "", "Kienya", BA, ["tshopo", "maniema"], ["Kisangani", "Ubundu", "Kibombo"], "",
      "Les pêcheurs des chutes de la Tshopo et du fleuve à Kisangani, avec leurs nasses géantes accrochées aux perches."),
    P("bakumu", "Bakumu (Komo)", "", "Kikomo", BA, ["tshopo", "maniema", "nord-kivu"], ["Ubundu", "Lubutu", "Walikale", "Bafwasende"], "", "Peuple de la grande forêt entre Kisangani, Lubutu et Walikale."),
    /* --- Nord-Est : Uele et Ituri --- */
    P("azande", "Azande (Zande)", "", "Pazande", OU, ["haut-uele", "bas-uele"], ["Dungu", "Ango", "Bondo", "Poko", "Niangara"],
      "Les chefferies des Vungara, venues du bassin du Mbomou, au nord.", "Un grand peuple partagé avec la Centrafrique et le Soudan du Sud, organisé en puissants royaumes au XIXᵉ siècle.", "#/royaume/zande"),
    P("mangbetu", "Mangbetu", "", "Nemangbetu", SC, ["haut-uele", "bas-uele"], ["Rungu", "Niangara", "Poko", "Wamba"],
      "Le royaume fondé au début du XIXᵉ siècle par Nabiembali ; le roi Mbunza reçut l'explorateur Schweinfurth en 1870.", "Bâtisseurs de grandes salles de cour et artistes de la harpe et de la poterie.", "#/royaume/mangbetu"),
    P("babudu", "Babudu (Budu)", "", "Kibudu", BA, ["haut-uele"], ["Wamba"], "", "Peuple de la forêt du Haut-Uele, autour de Wamba."),
    P("mayogo", "Mayogo", "", "Mayogo", OU, ["haut-uele"], ["Rungu"], "", "Voisins des Mangbetu, autour d'Isiro."),
    P("babua", "Babua (Boa)", "", "Kibua", BA, ["bas-uele"], ["Buta", "Bambesa", "Aketi"], "", "Le grand peuple du Bas-Uele, autour de Buta."),
    P("logo", "Logo", "", "Logo", SC, ["haut-uele", "ituri"], ["Faradje", "Aru"], "", "Peuple des savanes du nord-est, à la frontière du Soudan du Sud."),
    P("alur", "Alur", "", "Dhu-Alur", NI, ["ituri"], ["Mahagi", "Aru"], "Les hauteurs à l'ouest du lac Albert, partagées avec l'Ouganda.", "Le principal peuple nilotique du Congo, organisé en chefferies sacrées."),
    P("lugbara", "Lugbara", "", "Lugbara", SC, ["ituri"], ["Aru"], "", "Peuple partagé avec l'Ouganda, autour d'Aru."),
    P("kakwa", "Kakwa", "", "Kakwa", NI, ["ituri"], ["Aru"], "", "Peuple nilotique partagé avec l'Ouganda et le Soudan du Sud."),
    P("ndo", "Ndo (Okebu)", "", "Ndo", SC, ["ituri"], ["Mahagi", "Aru"], "", "Peuple des hautes terres de l'Ituri."),
    P("bahema", "Bahema (Hema)", "", "Kihema (au sud) ; au nord, beaucoup parlent une langue soudanaise", BA, ["ituri"], ["Irumu", "Djugu"], "",
      "Éleveurs et cultivateurs de l'Ituri. Les crimes commis en Ituri ont été jugés comme ceux de chefs de milice nommés, jamais comme ceux d'un peuple."),
    P("balendu", "Balendu (Lendu) et Ngiti", "", "Lendu ; ngiti au sud", SC, ["ituri"], ["Djugu", "Mahagi", "Irumu"], "",
      "Cultivateurs des hautes terres de l'Ituri. Les crimes commis en Ituri ont été jugés comme ceux de chefs de milice nommés, jamais comme ceux d'un peuple."),
    P("babira", "Babira (Bira)", "", "Kibira", BA, ["ituri"], ["Irumu", "Mambasa"], "", "Peuple de la forêt et de la savane autour de Bunia."),
    P("balese", "Balese (Lese) et Mamvu", "", "Lese ; mamvu", SC, ["ituri", "haut-uele"], ["Mambasa", "Irumu", "Watsa"], "", "Cultivateurs de la forêt de l'Ituri, partenaires de longue date des Efe."),
    /* --- Kivu --- */
    P("banande", "Banande (Yira)", "", "Kinande", BA, ["nord-kivu"], ["Beni (territoire)", "Lubero", "Beni", "Butembo"], "Les versants du Rwenzori ; leurs cousins Konzo vivent en Ouganda.",
      "Peuple de grands commerçants et agriculteurs ; Butembo est leur capitale économique."),
    P("batalinga", "Batalinga (Talinga)", "", "Kitalinga (lubwisi)", BA, ["nord-kivu"], ["Beni (territoire)"], "La chefferie des Watalinga, à Kamango, au pied du Rwenzori.", "Peuple frontalier de l'Ouganda, au nord-est du territoire de Beni."),
    P("bahunde", "Bahunde (Hunde)", "", "Kihunde", BA, ["nord-kivu"], ["Masisi", "Rutshuru", "Walikale"], "La chefferie des Bahunde, dans le territoire de Masisi.", "Premiers organisateurs coutumiers des collines de Masisi."),
    P("banyanga", "Banyanga (Nyanga)", "", "Kinyanga", BA, ["nord-kivu"], ["Walikale"], "", "Gardiens de l'épopée de Mwindo, chef-d'œuvre de la littérature orale africaine publié par Daniel Biebuyck."),
    P("banyarwanda", "Banyarwanda congolais (Banyabwisha)", "Hutu et Tutsi congolais", "Kinyarwanda (kinyabwisha)", BA, ["nord-kivu"], ["Rutshuru", "Masisi", "Nyiragongo", "Goma"],
      "La chefferie de Bwisha (Rutshuru), rattachée au Congo par la convention frontalière de 1910 ; d'autres familles sont arrivées par les transplantations coloniales (Mission d'immigration des Banyarwanda, à partir de 1937) et les migrations qui ont suivi.",
      "Des Congolais du Nord-Kivu depuis des générations. La question de leur nationalité (lois de 1972 et 1981) a été manipulée par plusieurs pouvoirs : voir le dossier sur la nationalité.", "#/nationalite"),
    P("bashi", "Bashi (Shi)", "", "Mashi", BA, ["sud-kivu"], ["Kabare", "Walungu", "Bukavu"], "Les royaumes (bwami) de Kabare et de Ngweshe, et la chefferie de Kaziba.", "Le grand peuple des collines autour de Bukavu, organisé depuis des siècles en royaumes."),
    P("bahavu", "Bahavu (Havu)", "", "Kihavu", BA, ["sud-kivu"], ["Kalehe", "Idjwi"], "L'île d'Idjwi et la rive ouest du lac Kivu.", "Peuple du lac Kivu, avec ses royaumes insulaires."),
    P("batembo", "Batembo (Tembo)", "", "Kitembo", BA, ["sud-kivu", "nord-kivu"], ["Kalehe", "Walikale"], "", "Peuple des montagnes boisées entre Kalehe et Walikale."),
    P("bafuliiru", "Bafuliiru (Fuliiru)", "", "Kifuliiru", BA, ["sud-kivu"], ["Uvira"], "La chefferie des Bafuliiru, à Lemera.", "Peuple de la plaine de la Ruzizi et des moyens plateaux d'Uvira."),
    P("bavira", "Bavira (Vira)", "", "Kivira", BA, ["sud-kivu"], ["Uvira"], "", "Peuple de la côte du lac Tanganyika, autour d'Uvira."),
    P("babembe", "Babembe (Bembe)", "", "Kibembe", BA, ["sud-kivu"], ["Fizi", "Mwenga", "Uvira"], "Le territoire de Fizi, entre les montagnes et le lac Tanganyika.", "Peuple de Fizi, voisin des Barega dont il partage plusieurs institutions."),
    P("barega", "Barega (Lega)", "", "Kilega", BA, ["sud-kivu", "maniema"], ["Shabunda", "Mwenga", "Pangi", "Kabambare", "Fizi", "Kamituga"],
      "Les forêts entre l'Elila, l'Ulindi et la Lugulu ; voir la page consacrée au Bwami.", "Le peuple du Bwami, cette société d'initiation qui guidait la vie par la sagesse, et de l'art de l'ivoire.", "#/royaume/lega"),
    P("banyindu", "Banyindu (Nyindu)", "", "Kinyindu", BA, ["sud-kivu"], ["Mwenga"], "Le massif de l'Itombwe.", "Petit peuple des hauts plateaux de l'Itombwe."),
    P("banyamulenge", "Banyamulenge", "", "Kinyamulenge (variété du kinyarwanda)", BA, ["sud-kivu"], ["Uvira", "Fizi", "Mwenga"],
      "Le nom vient de la colline de Mulenge (Uvira). Leur présence sur les hauts plateaux est attestée au XIXᵉ siècle ; la date et les étapes de leur arrivée restent débattues par les historiens.",
      "Éleveurs des hauts plateaux (Itombwe, Minembwe). Leur histoire a été instrumentalisée par plusieurs pouvoirs : voir le dossier.", "#/dossier/banyamulenge"),
    /* --- Maniema, Sankuru, Kasaï --- */
    P("bakusu", "Bakusu (Kusu)", "", "Kikusu", BA, ["maniema"], ["Kibombo", "Kindu"], "", "Peuple du Maniema autour de Kindu, proche parent des Tetela."),
    P("bazimba", "Bazimba (Binja)", "", "Kizimba", BA, ["maniema"], ["Kasongo", "Kabambare"], "", "Peuple du sud du Maniema, autour de Kasongo."),
    P("bangubangu", "Bangubangu", "", "Kibangubangu", BA, ["maniema"], ["Kabambare"], "", "Peuple du territoire de Kabambare."),
    P("batetela", "Batetela (avec les Ankutshu)", "", "Otetela", BA, ["sankuru", "maniema"], ["Lodja", "Katako-Kombe", "Lubefu", "Kole", "Lomela", "Lusambo", "Kibombo"],
      "Les forêts et savanes entre le Sankuru et la Lomami.", "Patrice Lumumba est né en 1925 à Onalua, dans le territoire de Katako-Kombe, en pays tetela.", "#/personnage/lumumba"),
    P("basongye", "Basongye (Songye)", "", "Kisongye", BA, ["lomami", "tanganyika"], ["Kabinda", "Lubao", "Kongolo"], "La région de Kabinda.", "Célèbres pour leurs masques kifwebe et leurs statues de protection."),
    P("baluba-kasai", "Baluba du Kasaï", "", "Tshiluba", BA, ["kasai-oriental", "lomami", "kasai-central"], ["Mbuji-Mayi", "Tshilenge", "Katanda", "Lupatapata", "Miabi", "Kabeya-Kamwanga", "Ngandajika", "Kamiji"],
      "Selon leurs traditions, ils sont venus du monde luba du Katanga.", "Peuple de commerçants, d'enseignants et de diamantaires ; Mbuji-Mayi est leur grande ville."),
    P("lulua", "Bena Lulua (Lulua)", "", "Tshiluba", BA, ["kasai-central"], ["Kananga", "Demba", "Dibaya", "Kazumba", "Dimbelenge"], "Les rives de la Lulua.",
      "Le chef Kalamba Mukenge reçut l'explorateur Hermann von Wissmann en 1881 ; Luluabourg (Kananga) fut fondée en 1884."),
    P("bakuba", "Bakuba (Kuba)", "Bushoong, Bangendi, Bakete…", "Bushong (kikuba)", BA, ["kasai"], ["Mweka", "Ilebo", "Dekese"], "Nsheng (Mushenge), capitale du roi (nyim), dans le territoire de Mweka.",
      "Le royaume des tissus en raphia, des coupes sculptées et des statues de rois (ndop).", "#/royaume/kuba"),
    P("bashilele", "Bashilele (Lele)", "", "Lele", BA, ["kasai"], ["Ilebo"], "", "Voisins des Kuba, à l'ouest de la Kasaï ; l'anthropologue Mary Douglas les a rendus célèbres."),
    P("bakete", "Bakete (Kete)", "", "Kete", BA, ["kasai-central", "kasai"], ["Luiza", "Luebo"], "", "Peuple ancien du Kasaï, voisin des Kuba et des Luba."),
    P("basalampasu", "Basalampasu (Salampasu)", "", "Salampasu", BA, ["kasai-central"], ["Luiza", "Dimbelenge"], "", "Peuple du sud du Kasaï-Central, connu pour ses masques de guerriers."),
    P("batshokwe", "Batshokwe (Chokwe)", "", "Tshokwe", BA, ["kasai", "lualaba", "kwango"], ["Tshikapa", "Kamonia", "Dilolo", "Sandoa", "Kahemba"], "Les hautes terres de l'est de l'Angola.",
      "Chasseurs, forgerons et sculpteurs de génie ; leur figure de Tshibinda Ilunga est un chef-d'œuvre de l'art africain.", "#/royaume/chokwe"),
    P("bakanyok", "Bakanyok (Kanyok)", "", "Cikanyok", BA, ["lomami"], ["Luilu", "Mwene-Ditu"], "", "Peuple de la Lomami, au carrefour des mondes luba et lunda."),
    /* --- Katanga --- */
    P("aruund", "Aruund (Lunda)", "", "Uruund", BA, ["lualaba"], ["Kapanga", "Sandoa", "Dilolo"], "La Musumba, capitale du Mwant Yav, dans le territoire de Kapanga.", "Le peuple de l'empire lunda, qui a essaimé jusqu'en Angola et en Zambie.", "#/royaume/lunda"),
    P("baluba-katanga", "Baluba du Katanga", "", "Kiluba", BA, ["haut-lomami", "tanganyika"], ["Kamina", "Kabongo", "Malemba-Nkulu", "Bukama", "Kaniama", "Manono", "Kabalo", "Kongolo", "Nyunzu"],
      "La dépression de l'Upemba (lac Kisale), cœur ancien du royaume luba.", "Le peuple du grand royaume luba et de ses « hommes de mémoire » (mbudye) qui lisaient l'histoire sur la planchette lukasa.", "#/royaume/luba"),
    P("bahemba", "Bahemba (Hemba)", "", "Kihemba", BA, ["tanganyika", "haut-lomami"], ["Kongolo", "Nyunzu", "Malemba-Nkulu"], "", "Sculpteurs des célèbres statues d'ancêtres (singiti)."),
    P("batabwa", "Batabwa (Tabwa)", "", "Kitabwa", BA, ["tanganyika", "haut-katanga"], ["Moba", "Pweto", "Kalemie"], "", "Peuple du lac Tanganyika et du lac Moero."),
    P("baholoholo", "Baholoholo (Holoholo)", "", "Kiholoholo", BA, ["tanganyika"], ["Kalemie", "Nyunzu"], "", "Peuple de la côte du lac Tanganyika, au nord de Kalemie."),
    P("babemba", "Babemba et Aushi", "", "Kibemba", BA, ["haut-katanga"], ["Kasenga", "Pweto"], "Les plateaux de part et d'autre de la Luapula, partagés avec la Zambie.", "Le monde de la Luapula, où régnait aussi le Kazembe.", "#/royaume/kazembe"),
    P("balamba", "Balamba (Lamba)", "", "Kilamba", BA, ["haut-katanga"], ["Sakania", "Kipushi", "Lubumbashi"], "", "Peuple de la frontière zambienne, autour de Sakania et de Kipushi."),
    P("basanga", "Basanga (Sanga)", "", "Kisanga", BA, ["haut-katanga", "lualaba"], ["Lubudi", "Kambove", "Likasi"], "", "Peuple du cuivre : ils travaillaient le métal bien avant les compagnies minières."),
    P("bayeke", "Bayeke (Yeke)", "", "Kiyeke (d'origine nyamwezi)", BA, ["lualaba", "haut-katanga"], ["Lubudi"], "Venus du pays nyamwezi (actuelle Tanzanie) avec Msiri vers 1856 ; capitale Bunkeya (territoire de Lubudi).",
      "Le royaume du Garanganze de Msiri, puissance commerciale du cuivre et de l'ivoire, abattu en 1891.", "#/royaume/yeke"),
    P("bakaonde", "Bakaonde (Kaonde)", "", "Kikaonde", BA, ["lualaba"], ["Mutshatsha", "Lubudi"], "", "Peuple partagé avec la Zambie, à l'ouest du Katanga."),
    /* --- Peuples autochtones --- */
    P("autochtones", "Peuples autochtones pygmées", "Bambuti, Efe, Asua, Batwa (Twa, Cwa)…", "Souvent la langue de leurs voisins : les Efe parlent une langue proche du lese, les Bambuti le bila, les Asua une langue proche du mangbetu", "Plusieurs familles",
      ["ituri", "haut-uele", "nord-kivu", "sud-kivu", "tanganyika", "equateur", "mai-ndombe"],
      ["Mambasa", "Irumu", "Wamba", "Beni (territoire)", "Kalehe", "Kabare", "Nyunzu", "Kalemie", "Manono", "Kabalo", "Bikoro", "Lukolela", "Inongo", "Kiri"],
      "La grande forêt, dont ils sont les premiers habitants connus.",
      "Gardiens d'un savoir immense sur les plantes, les animaux et la musique polyphonique. La loi n° 22/030 du 15 juillet 2022 protège et promeut leurs droits.")
  ];
  W.PEUPLES_REFS = ["vansina1966ethno", "glottolog", "loi2022pygmees", "biebuyck1969", "carrington1949", "geoboundaries"];

  /* ---------------- Communes des grandes villes ---------------- */
  W.COMMUNES = {
    kinshasa: [
      ["Gombe", -4.305, 15.305], ["Barumbu", -4.316, 15.326], ["Kinshasa", -4.326, 15.312], ["Lingwala", -4.322, 15.297], ["Kintambo", -4.331, 15.272],
      ["Ngaliema", -4.368, 15.245], ["Bandalungwa", -4.345, 15.284], ["Kasa-Vubu", -4.337, 15.301], ["Kalamu", -4.346, 15.316], ["Ngiri-Ngiri", -4.356, 15.297],
      ["Bumbu", -4.371, 15.285], ["Selembao", -4.381, 15.272], ["Makala", -4.376, 15.305], ["Ngaba", -4.385, 15.321], ["Lemba", -4.403, 15.322],
      ["Limete", -4.357, 15.348], ["Matete", -4.386, 15.343], ["Kisenso", -4.417, 15.341], ["Mont-Ngafula", -4.452, 15.292], ["Ndjili", -4.383, 15.372],
      ["Masina", -4.382, 15.403], ["Kimbanseke", -4.432, 15.398], ["Nsele", -4.373, 15.502], ["Maluku", -4.065, 15.565]
    ],
    lubumbashi: ["Lubumbashi", "Kampemba", "Kenya", "Katuba", "Kamalondo", "Ruashi", "Annexe"],
    goma: ["Goma", "Karisimbi"],
    bukavu: ["Ibanda", "Kadutu", "Bagira"],
    kisangani: ["Makiso", "Tshopo", "Mangobo", "Kabondo", "Kisangani", "Lubunga"],
    "mbuji-mayi": ["Bipemba", "Dibindi", "Diulu", "Kanshi", "Muya"],
    kananga: ["Kananga", "Katoka", "Lukonga", "Ndesha", "Nganza"],
    matadi: ["Matadi", "Mvuzi", "Nzanza"],
    boma: ["Nzadi", "Kalamu", "Kabondo"],
    kolwezi: ["Dilala", "Manika"],
    likasi: ["Likasi", "Kikula", "Panda", "Shituru"],
    kindu: ["Kasuku", "Mikelenge", "Alunguli"],
    mbandaka: ["Mbandaka", "Wangata"],
    beni: ["Beu", "Bungulu", "Mulekera", "Ruwenzori"],
    butembo: ["Bulengera", "Kimemi", "Mususa", "Vulamba"],
    bunia: ["Mbunya", "Nyakasanza", "Shari"],
    kikwit: ["Kazamba", "Lukemi", "Lukolela", "Nzinda"]
  };

  /* ---------------- Du pays à la parcelle ---------------- */
  W.DECOUPAGE_LOCAL = {
    ville: [["Province", "26 depuis 2015"], ["Ville", "dirigée par un maire"], ["Commune", "bourgmestre"], ["Quartier", "chef de quartier"], ["Avenue ou rue", "chef d'avenue"], ["Cellule ou Nyumbakumi", "une dizaine de ménages"], ["Parcelle", "la maison de la famille"]],
    campagne: [["Province", "26 depuis 2015"], ["Territoire", "administrateur de territoire"], ["Secteur ou chefferie", "chef de secteur ou chef coutumier"], ["Groupement", "chef de groupement"], ["Village", "chef de village"], ["Famille, lignage", "les anciens"]],
    nyumbakumi: "« Nyumba kumi » veut dire « dix maisons » en swahili. Dans plusieurs villes de l'Est (Goma, Bukavu, Uvira, Beni, Butembo…), le Nyumbakumi est la plus petite cellule de voisinage : une dizaine de ménages, avec un responsable choisi parmi eux, sous l'autorité du chef d'avenue et du chef de quartier. L'idée vient de Tanzanie, où les « cellules de dix maisons » existent depuis les années 1960. Elle sert à l'entraide, à l'accueil des nouveaux habitants et à la sécurité. Ailleurs, on parle plutôt de chef de cellule, de chef de bloc ou de chef de rue.",
    limite: "Il n'existe pas de liste publique et complète des avenues, des rues et des cellules Nyumbakumi du Congo : ces registres sont tenus par les chefs de quartier et d'avenue. Pour voir les avenues et les rues, l'encyclopédie ouvre la carte libre OpenStreetMap, dessinée en grande partie par des volontaires congolais.",
    enfants: "Ta maison est dans une avenue, ton avenue dans un quartier, ton quartier dans une commune, ta commune dans une ville, et ta ville dans une province du grand Congo. Au village, c'est pareil : le village, le groupement, la chefferie, le territoire, la province. Partout, tu es chez toi.",
    refs: ["loi2008etd", "loi2015prov", "geoboundaries", "geonames"]
  };

  /* ---------------- Questions et réponses ---------------- */
  if (W.FAQ) W.FAQ.push(
    { q: "Combien de tribus et de langues compte la RDC ?", k: "combien tribus ethnies peuples langues rdc congo langues nationales lingala swahili tshiluba kikongo", r: "On compte plusieurs centaines de peuples au Congo (souvent « plus de 250 », davantage selon la façon de regrouper les clans) et plus de deux cents langues. Le français est la langue officielle ; le lingala, le kiswahili, le tshiluba et le kikongo sont les quatre langues nationales (article 1er de la Constitution). La page « Peuples et langues » montre sur la carte qui vit où et quelle langue on y parle.", h: "#/peuples", refs: ["constitution2006", "glottolog", "vansina1966ethno"] },
    { q: "Qu'est-ce qu'un Nyumbakumi ?", k: "nyumbakumi nyumba kumi cellule dix maisons chef avenue chef quartier rue", r: "« Nyumba kumi » veut dire « dix maisons » en swahili : dans plusieurs villes de l'Est (Goma, Bukavu, Beni, Butembo…), c'est la plus petite cellule de voisinage, une dizaine de ménages, sous le chef d'avenue et le chef de quartier. Il n'existe pas de liste publique de ces cellules ; l'explorateur de l'encyclopédie mène de la province jusqu'au quartier, puis ouvre OpenStreetMap pour les avenues et les rues.", h: "#/explorer", refs: ["loi2008etd"] },
    { q: "Combien de territoires et de communes compte la RDC ?", k: "combien territoires communes villes provinces 145 territoires 26 provinces kinshasa 24 communes", r: "La RDC compte 26 provinces (depuis 2015) et 145 territoires, ainsi que des villes divisées en communes ; Kinshasa, ville-province, a 24 communes. L'explorateur de l'encyclopédie permet de cliquer sur chaque province, puis sur chaque territoire ou ville.", h: "#/explorer", refs: ["loi2015prov", "loi2008etd", "geoboundaries"] }
  );
})(window);
