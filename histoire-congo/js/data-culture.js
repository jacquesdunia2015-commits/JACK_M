/* ==========================================================================
   CULTURE ET SPORTS : DES ROYAUMES À 2026
   Arts de cour, paroles et musiques des royaumes, rumba, peinture,
   lettres, cinéma, mode ; jeux traditionnels, football, boxe, basket.
   Règle : chaque fait daté vient d'une source citée ; les liens renvoient
   aux histoires, aux personnalités et aux trésors déjà présents.
   Chargé après data-peuples.js.
   ========================================================================== */
(function (W) {
  var R = W.REFERENCES, RL = W.REFERENCES_LIENS;

  var refs = {
    biebuyck_mwindo: "Biebuyck, Daniel et Mateene, Kahombo C. The Mwindo Epic from the Banyanga (Congo Republic). Berkeley : University of California Press, 1969 (récits recueillis en 1956).",
    white2008: "White, Bob W. Rumba Rules: The Politics of Dance Music in Mobutu's Zaire. Durham : Duke University Press, 2008.",
    fabian1996: "Fabian, Johannes. Remembering the Present: Painting and Popular History in Zaire (avec les tableaux de Tshibumba Kanda Matulu). Berkeley : University of California Press, 1996.",
    lomami1948: "Lomami-Tshibamba, Paul. Ngando (Le Crocodile). Bruxelles : Deny, 1948 — premier roman d'un écrivain congolais, primé à la Foire coloniale de Bruxelles.",
    abakin: "Académie des Beaux-Arts de Kinshasa : fondée en 1943 à Gombe-Matadi comme école Saint-Luc par le frère Marc Wallenda, transférée à Léopoldville en 1949, nom actuel depuis 1957.",
    hangar: "University Museum and Art Gallery, Université de Hong Kong. Exposition « Le Hangar » : l'atelier de Pierre Romain-Desfossés à Élisabethville, intégré en 1954 à l'Académie des Beaux-Arts d'Élisabethville.",
    kakuungu2022: "Brussels Times et VRT. « Belgium's King Philippe returns rare mask to DR Congo », 8 juin 2022 (masque suku kakuungu prêté pour une durée indéterminée au Musée national de Kinshasa) ; Irish Times, 8 juin 2022.",
    clubs_rsssf: "RSSSF (Rec.Sport.Soccer Statistics Foundation). Championnats et clubs du Congo-Kinshasa, du Zaïre et de la RDC : AS Vita Club (1935), Daring Club Motema Pembe (1936), TP Mazembe (FC Saint-Georges, 1939).",
    fifa2010: "FIFA. « TP Mazembe's moment of glory » ; finale de la Coupe du monde des clubs, Inter Milan – TP Mazembe (3-0), Abou Dhabi, 18 décembre 2010.",
    caf_palmares: "Confédération africaine de football (CAF). Palmarès de la Coupe d'Afrique des nations, du Championnat d'Afrique des nations (CHAN) et de la Ligue des champions de la CAF.",
    can2024geste: "Presse internationale (AFP, Al Jazeera, BBC), 7 février 2024 : avant la demi-finale de la CAN contre la Côte d'Ivoire, les Léopards dénoncent pendant l'hymne les violences dans l'Est du Congo.",
    kuminga_fiba: "FIBA. « Kuminga ready to help DR Congo basketball's rebuilding process », août 2022 (premier joueur de la NBA à porter le maillot des Léopards du basket).",
    makabu2020: "The Ring. « Ilunga Makabu outpoints Michal Cieslak, captures vacant WBC 200-pound title », 31 janvier 2020, Kinshasa.",
    moma2018: "Museum of Modern Art (New York). Exposition « Bodys Isek Kingelez: City Dreams », mai 2018 – janvier 2019.",
    magiciens1989: "Centre Georges-Pompidou et Grande Halle de la Villette. Exposition « Magiciens de la Terre », Paris, 1989 (avec Chéri Samba et Bodys Isek Kingelez).",
    bofane2014: "Bofane, In Koli Jean. Congo Inc. Le testament de Bismarck. Arles : Actes Sud, 2014.",
    mujila2014: "Mwanza Mujila, Fiston. Tram 83. Paris : Métailié, 2014.",
    lavieestbelle: "Ngangura, Mweze et Lamy, Benoît. La vie est belle, film, 1987, avec Papa Wemba.",
    tshala2022: "Radio Okapi et presse congolaise, 10 décembre 2022 : décès de Tshala Muana, « reine du mutuashi », à Kinshasa."
  };
  Object.keys(refs).forEach(function (k) { R[k] = refs[k]; });
  RL.biebuyck_mwindo = "https://www.ucpress.edu/books/the-mwindo-epic-from-the-banyanga/paper";
  RL.abakin = "https://en.wikipedia.org/wiki/Acad%C3%A9mie_des_Beaux-Arts_(Kinshasa)";
  RL.hangar = "https://virtual.umag.hku.hk/copy-of-le-hangar-works-1";
  RL.kakuungu2022 = "https://www.brusselstimes.com/belgium/235301/belgiums-king-philippe-returns-rare-mask-to-dr-congo/";
  RL.clubs_rsssf = "https://rsssf.org/tablesz/zairechamp.html";
  RL.fifa2010 = "https://inside.fifa.com/news/tp-mazembe-s-moment-of-glory";
  RL.kuminga_fiba = "https://www.fiba.basketball/basketballworldcup/2023/african-qualifiers/news/kuminga-ready-to-help-dr-congo-basketballs-rebuilding-process";
  RL.makabu2020 = "https://www.ringtv.com/590351-ilunga-makabu-outpoints-michal-cieslak-captures-vacant-wbc-200-pound-title/";

  /* ---------------- Deux nouvelles histoires ---------------- */
  var E = W.EVENEMENTS, S = W.SOURCES_EVENEMENTS, A = W.ACCROCHES, V = W.VIDEOS, L = W.GEO.lieux;
  [
    { id: "mazembe-2010", epoque: "aujourdhui", annee: 2010.96, date: "18 décembre 2010", titre: "TP Mazembe, premier club africain en finale de la Coupe du monde des clubs", icone: "⚽", lieu: "Abou Dhabi (Émirats arabes unis)",
      resume: "Le club de Lubumbashi bat Pachuca et l'Internacional de Porto Alegre, puis dispute la finale contre l'Inter Milan.",
      recit: ["Fondé en 1939 à Élisabethville sous le nom de FC Saint-Georges, le club devenu TP Englebert puis TP Mazembe a déjà gagné la Coupe des clubs champions africains en 1967 et 1968. Il la regagne en 2009 et 2010, ce qui l'envoie à la Coupe du monde des clubs de la FIFA.",
        "En décembre 2010, aux Émirats arabes unis, Mazembe bat les Mexicains de Pachuca (1-0), puis les Brésiliens de l'Internacional, champions d'Amérique du Sud (2-0). Pour la première fois, un club africain atteint la finale.",
        "Le 18 décembre 2010, l'Inter Milan l'emporte 3-0. Mais les « Corbeaux » de Lubumbashi ont montré au monde ce que vaut le football congolais. Ils remportent une nouvelle Ligue des champions africaine en 2015."],
      enfants: "En 2010, une équipe de Lubumbashi, le TP Mazembe, est allée jusqu'en finale de la Coupe du monde des clubs. C'était la première équipe d'Afrique à réussir cet exploit !",
      pourquoi: "Un club congolais au sommet du monde : la preuve que le talent congolais peut rivaliser avec les plus grands quand il est bien organisé.",
      saviez: "Les supporters de Mazembe sont surnommés les « Corbeaux », à cause des maillots noir et blanc du club.",
      liens: ["leopards", "leopards-2026"] },
    { id: "can-2024-geste", epoque: "aujourdhui", annee: 2024.1, date: "7 février 2024", titre: "Les Léopards crient la douleur de l'Est devant toute l'Afrique", icone: "🐆", lieu: "Abidjan (Côte d'Ivoire)",
      resume: "Pendant l'hymne national de la demi-finale de la CAN, les joueurs posent une main sur la bouche et deux doigts sur la tempe.",
      recit: ["Le 7 février 2024, à Abidjan, avant la demi-finale de la Coupe d'Afrique des nations contre la Côte d'Ivoire, les Léopards se tiennent alignés pour l'hymne. Ils posent la main droite sur la bouche et pointent deux doigts vers leur tempe, comme une arme.",
        "Ce geste dit le silence du monde face aux massacres et aux déplacés de l'Est du Congo. Le capitaine Chancel Mbemba et ses coéquipiers demandent que l'on parle enfin de la guerre qui frappe le Nord-Kivu.",
        "La RDC perd la demi-finale (1-0), puis le match pour la troisième place contre l'Afrique du Sud aux tirs au but. Mais le geste fait le tour du monde."],
      enfants: "En 2024, nos footballeurs ont fait un geste devant toute l'Afrique pour dire : « Il y a la guerre chez nous, ne l'oubliez pas ! »",
      pourquoi: "Le sport n'est pas seulement un jeu : il peut porter la voix d'un peuple que l'on n'écoute pas.",
      saviez: "En 2015, les Léopards avaient terminé troisièmes de la CAN, leur meilleur résultat depuis les titres de 1968 et 1974.",
      liens: ["m23-2025", "leopards", "leopards-2026", "wazalendo"] }
  ].forEach(function (e) { E.push(e); });
  S["mazembe-2010"] = ["fifa2010", "clubs_rsssf", "caf_palmares"];
  A["mazembe-2010"] = "Lubumbashi en finale de la Coupe du monde : le jour où un club congolais a fait trembler le football mondial.";
  V["mazembe-2010"] = "TP Mazembe Inter Milan finale Coupe du monde des clubs 2010";
  L["mazembe-2010"] = [[-11.66, 27.48, "Lubumbashi, la ville des « Corbeaux »"], [24.45, 54.38, "Abou Dhabi (finale)"]];
  S["can-2024-geste"] = ["can2024geste", "caf_palmares"];
  A["can-2024-geste"] = "Une main sur la bouche, deux doigts sur la tempe : 22 joueurs ont dit au monde ce que vit l'Est du Congo.";
  V["can-2024-geste"] = "Léopards geste hymne CAN 2024 demi-finale est RDC";
  L["can-2024-geste"] = [[5.35, -4.0, "Abidjan (stade Alassane-Ouattara)"]];

  /* ---------------- Deux nouvelles personnalités ---------------- */
  [
    { id: "tshala-muana", nom: "Tshala Muana", dates: "1958 – 2022", cat: ["culture", "femmes"], emoji: "💃", role: "Chanteuse, « reine du mutuashi »",
      bio: "Née à Élisabethville (Lubumbashi), elle fait connaître dans toute l'Afrique le mutuashi, danse et rythme des Luba du Kasaï, qu'elle modernise. Elle chante en tshiluba, en lingala et en français pendant plus de quarante ans. Elle meurt à Kinshasa le 10 décembre 2022.",
      refs: ["tshala2022", "stewart2000"], liens: ["rumba", "rumba-unesco"] },
    { id: "kuminga", nom: "Jonathan Kuminga", dates: "né en 2002", cat: ["sport"], emoji: "🏀", role: "Basketteur, champion de la NBA",
      bio: "Né à Goma le 6 octobre 2002, choisi en septième position de la draft 2021 par les Golden State Warriors, il devient champion de la NBA dès sa première saison, en 2022. La même année, il est le premier joueur de la NBA à porter le maillot des Léopards du basket.",
      refs: ["kuminga_fiba"], liens: ["mutombo"] }
  ].forEach(function (p) { W.PERSONNAGES.push(p); });

  /* ---------------- La rubrique ---------------- */
  W.CULTURE = {
    lecon: [
      "Chers élèves, on raconte souvent l'histoire du Congo avec des rois, des guerres et des présidents. Mais un peuple, c'est aussi ce qu'il crée : ses masques et ses statues, ses chants, ses danses, ses romans, ses tableaux, ses équipes et ses champions.",
      "Bien avant la colonisation, les royaumes kuba, luba, kongo, lunda et mangbetu avaient des artistes de cour dont les œuvres sont aujourd'hui exposées dans les plus grands musées du monde. Pendant la colonisation, on a emporté ces objets en Europe, on a méprisé nos langues et nos rythmes ; les Congolais ont répondu en inventant la rumba moderne et en créant leurs propres clubs de football.",
      "Depuis l'indépendance, malgré les dictatures et les guerres, la culture congolaise n'a jamais cessé de conquérir l'Afrique et le monde : la rumba est devenue patrimoine de l'humanité, nos peintres sont exposés à New York et à Paris, nos footballeurs et nos basketteurs portent haut le drapeau. Voilà une victoire que personne n'a pu nous prendre."
    ],
    enfants: "Le Congo, ce n'est pas seulement des rois et des guerres. C'est aussi des masques magnifiques, la rumba qui fait danser toute l'Afrique, des peintres célèbres et des champions de football, de boxe et de basket. Tout cela, c'est notre histoire !",
    chiffres: [["2021", "la rumba congolaise entre au patrimoine de l'humanité (UNESCO)"], ["1968 · 1974", "les deux Coupes d'Afrique des Léopards"], ["5", "Ligues des champions d'Afrique pour TP Mazembe (1967, 1968, 2009, 2010, 2015)"], ["1943", "fondation de l'école Saint-Luc, ancêtre de l'Académie des Beaux-Arts"], ["80 000+", "objets du Congo conservés au musée de Tervuren, en Belgique"], ["2026", "les Léopards gagnent leur premier match de Coupe du monde"]],
    periodes: [
      { id: "royaumes", ico: "👑", couleur: "#6D4C41", dates: "Des origines à 1885", titre: "Avant la colonisation : des royaumes d'artistes",
        texte: "Dans les cours royales comme dans les villages, l'art n'était pas un décor : il servait à gouverner, à soigner, à initier les jeunes et à garder la mémoire des ancêtres. Le sport, lui, se pratiquait dans les jeux, la lutte, la chasse et la danse.",
        culture: [
          ["Les arts de cour des Kuba", "Depuis le roi Shyaam aMbul aNgoong (XVIIᵉ siècle), les rois kuba font sculpter des statues royales (ndop) et des masques comme le Mwaash aMbooy ; les femmes brodent les célèbres tissus en raphia, appelés « velours du Kasaï ».", ["vansina1978", "cornet1982"], ["kuba", "kuba-shyaam"], ["masque-kuba"]],
          ["La mémoire luba", "Les spécialistes de la cour luba « lisent » la lukasa, une planche couverte de perles et de coquillages qui rappelle l'histoire du royaume ; les sièges à cariatide montrent la place des femmes dans le pouvoir.", ["vansina1966ethno"], [], ["lukasa", "siege-luba"]],
          ["Les minkisi kongo", "Au royaume Kongo, les minkisi, objets chargés de force, servent à protéger, à soigner et à rendre la justice ; on y plante des clous pour sceller un serment.", ["vansina1966ethno"], ["kongo"], ["nkisi"]],
          ["Masques, harpes et ivoires", "Le masque Mwana Pwo des Chokwe célèbre la beauté des femmes ; les harpes sculptées des Mangbetu émerveillent les voyageurs du XIXᵉ siècle ; chez les Lega, les ivoires et les masques du Bwami enseignent la sagesse.", ["biebuyck1969"], [], ["mwana-pwo", "harpe-mangbetu"]],
          ["La parole des ancêtres", "Contes, proverbes et épopées passent de bouche à oreille. L'épopée de Mwindo, chez les Nyanga du Nord-Kivu, raconte un enfant héros aux pouvoirs magiques ; recueillie en 1956, elle est publiée en 1969.", ["biebuyck_mwindo"], [], []],
          ["Les instruments de musique", "Le likembe (sanza), petit piano à lamelles, les xylophones, les harpes et les tambours rythment les fêtes, les deuils et les initiations ; dans la cuvette centrale, des tambours à fente transmettent des messages d'un village à l'autre.", ["vansina1966ethno"], [], ["harpe-mangbetu"]]
        ],
        sport: [
          ["La lutte traditionnelle", "Dans de nombreux villages, la lutte oppose les jeunes hommes lors des fêtes et des récoltes : on y gagne l'honneur de sa famille et de son clan.", ["vansina1966ethno"], [], []],
          ["Jeux de stratégie et d'adresse", "Les jeux de semailles de la famille du mancala, joués avec des graines dans des trous creusés, apprennent à compter et à prévoir ; le tir à l'arc et la lance s'apprennent à la chasse.", ["vansina1966ethno"], [], []],
          ["La pirogue et la danse", "Sur le fleuve et les lacs, les piroguiers se mesurent à la pagaie ; les danses d'initiation et de fête sont de véritables épreuves d'endurance.", ["vansina1966ethno"], [], []]
        ] },
      { id: "colonie", ico: "⛓️", couleur: "#455A64", dates: "1885 – 1960", titre: "La colonisation : on nous prend nos œuvres, nous inventons la rumba",
        texte: "Le pouvoir colonial emporte des dizaines de milliers d'objets et méprise les cultures africaines. Mais dans les cités indigènes de Léopoldville et d'Élisabethville, les Congolais inventent une culture urbaine nouvelle : la rumba, la peinture moderne, la presse et le football.",
        culture: [
          ["Des trésors partis pour l'Europe", "Des milliers de statues et de masques sont emportés en Belgique, notamment au musée de Tervuren (aujourd'hui AfricaMuseum), qui conserve plus de 80 000 objets venus du Congo. En juin 2022, le roi Philippe remet au Musée national de Kinshasa un grand masque suku, le kakuungu, sous la forme d'un prêt à durée indéterminée, en attendant un traité de restitution.", ["kakuungu2022"], ["jeux-francophonie"], []],
          ["La naissance de la rumba moderne", "Les guitares arrivent avec des marins et des travailleurs d'Afrique de l'Ouest ; des maisons de disques s'ouvrent à Léopoldville. En 1948, « Marie-Louise » de Wendo Kolosoy devient un immense succès. En 1953, Grand Kallé fonde l'African Jazz ; en 1956 naît l'OK Jazz de Franco. En 1960, « Indépendance Cha Cha » accompagne la Table ronde de Bruxelles.", ["stewart2000"], ["rumba", "wendo", "grand-kalle", "franco"], []],
          ["La peinture moderne", "En 1943, le frère Marc Wallenda fonde l'école Saint-Luc à Gombe-Matadi ; transférée à Léopoldville en 1949, elle devient l'Académie des Beaux-Arts en 1957. À Élisabethville, l'atelier du Hangar de Pierre Romain-Desfossés révèle des peintres comme Pilipili Mulongoy.", ["abakin", "hangar"], [], []],
          ["Les premiers écrivains et la presse", "En 1948, Paul Lomami-Tshibamba publie Ngando (Le Crocodile), le premier roman d'un écrivain congolais. La revue La Voix du Congolais (1945-1959) donne la parole aux « évolués », dont le jeune Patrice Lumumba.", ["lomami1948"], ["lumumba"], []]
        ],
        sport: [
          ["Les premiers clubs congolais", "Le football arrive avec les écoles des missions et les entreprises. Les Congolais fondent leurs clubs : l'AS Vita Club (1935, sous le nom de Renaissance), le Daring, futur DC Motema Pembe (1936), et le FC Saint-Georges d'Élisabethville (1939), futur TP Mazembe.", ["clubs_rsssf"], [], []],
          ["Un sport séparé", "Sous la colonie, Européens et Congolais jouent dans des équipes et des compétitions séparées. Le stade Roi-Baudouin de Léopoldville, futur stade Tata-Raphaël, ouvre en 1952 : c'est là que se jouera le combat Ali-Foreman en 1974.", ["clubs_rsssf"], ["ali-foreman"], []]
        ] },
      { id: "zaire", ico: "🎸", couleur: "#1565C0", dates: "1960 – 1997", titre: "De l'indépendance au Zaïre : l'âge d'or",
        texte: "Libéré de la colonie, le Congo devient la capitale musicale de l'Afrique et l'une de ses grandes puissances sportives. Le régime de Mobutu utilise la culture pour sa propagande, mais les artistes inventent sans cesse.",
        culture: [
          ["La rumba conquiert l'Afrique", "Franco et l'OK Jazz, Tabu Ley Rochereau, Zaïko Langa Langa (1969), Papa Wemba, M'bilia Bel, Abeti Masikini, Tshala Muana : la musique congolaise fait danser de Dakar à Nairobi.", ["stewart2000"], ["rumba", "franco", "tabu-ley", "papa-wemba", "mbilia-bel", "abeti", "tshala-muana", "rumba-afrique-est"], []],
          ["L'authenticité et l'animation politique", "À partir de 1971, Mobutu impose l'« authenticité » : noms africains, abacost, retour aux sources. Mais les musiciens et les danseurs sont aussi enrôlés dans l'« animation politique » à la gloire du chef : la culture devient un outil du pouvoir.", ["white2008"], [], []],
          ["Zaïre 74", "En septembre 1974, avant le combat Ali-Foreman, le festival Zaïre 74 réunit à Kinshasa James Brown, B.B. King, Miriam Makeba, Franco et Tabu Ley.", ["white2008"], ["ali-foreman"], []],
          ["La peinture populaire et le monde de l'art", "Chéri Samba, Moké, Tshibumba Kanda Matulu peignent la ville, la politique et l'histoire du Congo. En 1989, Chéri Samba et Bodys Isek Kingelez sont exposés à Paris dans « Magiciens de la Terre ».", ["fabian1996", "magiciens1989"], ["cheri-samba", "tshibumba", "kingelez"], []],
          ["Lettres et cinéma", "Valentin-Yves Mudimbe publie Entre les eaux (1973), puis L'Invention de l'Afrique (1988). Au cinéma, La vie est belle (1987), de Mweze Ngangura et Benoît Lamy, met en scène Papa Wemba à Kinshasa.", ["lavieestbelle"], ["mudimbe", "papa-wemba"], []],
          ["La Sape", "La Société des ambianceurs et des personnes élégantes fait de l'élégance un art de vivre ; Papa Wemba en est le « pape ».", ["white2008"], ["papa-wemba"], []]
        ],
        sport: [
          ["Les Léopards, rois d'Afrique", "Le Congo remporte la Coupe d'Afrique des nations en 1968 et, sous le nom de Zaïre, en 1974, avec les 9 buts de Ndaye Mulamba. En 1974, il est la première équipe d'Afrique subsaharienne en Coupe du monde.", ["caf_palmares"], ["leopards", "ndaye"], []],
          ["Les clubs champions d'Afrique", "Le TP Englebert (futur TP Mazembe) gagne la Coupe des clubs champions africains en 1967 et 1968, l'AS Vita Club en 1973.", ["caf_palmares", "clubs_rsssf"], ["leopards"], []],
          ["Le combat du siècle", "Le 30 octobre 1974, à Kinshasa, Mohamed Ali bat George Foreman devant un public qui crie « Ali, boma ye ! ».", [], ["ali-foreman"], []],
          ["Le géant du basket", "Dikembe Mutombo entre en NBA en 1991 ; il y joue jusqu'en 2009, entre au Hall of Fame en 2015 et construit un hôpital à Kinshasa.", [], ["mutombo"], []]
        ] },
      { id: "aujourdhui", ico: "🌍", couleur: "#2E7D32", dates: "1997 – 2026", titre: "Depuis 1997 : une culture plus forte que la guerre",
        texte: "Les guerres de l'Est n'ont pas éteint la création. Au contraire : musiciens, écrivains, peintres et sportifs deviennent les meilleurs ambassadeurs d'un pays que le monde connaît trop souvent par ses malheurs.",
        culture: [
          ["Le ndombolo et la nouvelle génération", "Koffi Olomide, Wenge Musica (Werrason, JB Mpiana), puis Ferre Gola et Fally Ipupa remplissent les salles d'Afrique et d'Europe.", [], ["rumba"], []],
          ["La rumba, patrimoine de l'humanité", "Le 14 décembre 2021, l'UNESCO inscrit la rumba congolaise sur la liste du patrimoine culturel immatériel de l'humanité, avec le Congo-Brazzaville.", [], ["rumba-unesco"], []],
          ["L'art contemporain", "Le Museum of Modern Art de New York consacre en 2018 une grande exposition aux villes imaginaires de Bodys Isek Kingelez ; Chéri Samba, le photographe Sammy Baloji et le sculpteur Freddy Tsimba, qui travaille avec des douilles de la guerre, sont exposés dans le monde entier.", ["moma2018"], ["kingelez", "cheri-samba"], []],
          ["Une littérature qui voyage", "In Koli Jean Bofane (Congo Inc., 2014) et Fiston Mwanza Mujila (Tram 83, 2014) racontent Kinshasa, Lubumbashi et le pillage des richesses.", ["bofane2014", "mujila2014"], [], []],
          ["La mémoire et la restitution", "La Belgique adopte en 2022 une loi permettant de rendre des biens culturels de l'époque coloniale ; le masque kakuungu revient à Kinshasa. Le Congo réclame aussi le retour des restes humains emportés.", ["kakuungu2022"], ["jeux-francophonie"], []]
        ],
        sport: [
          ["TP Mazembe au sommet", "Ligue des champions d'Afrique en 2009, 2010 et 2015 ; finale de la Coupe du monde des clubs en 2010, une première pour l'Afrique.", ["fifa2010", "caf_palmares"], ["mazembe-2010"], []],
          ["Les Léopards", "Champions d'Afrique des joueurs locaux (CHAN) en 2009 et 2016, troisièmes de la CAN en 2015, quatrièmes en 2024 après leur geste pour l'Est, puis enfin de retour en Coupe du monde en 2026, avec leur première victoire.", ["caf_palmares", "can2024geste"], ["can-2024-geste", "leopards-2026", "tuanzebe"], []],
          ["Basket et boxe", "Jonathan Kuminga, né à Goma, champion de la NBA en 2022 ; Bismack Biyombo, né à Lubumbashi, en NBA depuis 2011 ; Ilunga « Junior » Makabu, champion du monde WBC des lourds-légers le 31 janvier 2020 à Kinshasa.", ["kuminga_fiba", "makabu2020"], ["kuminga", "mutombo"], []],
          ["Le catch de Kinshasa", "Dans les quartiers de Kinshasa, le « catch » mêle lutte, spectacle et mise en scène mystique : héritier des luttes d'autrefois, il attire des foules chaque week-end.", [], [], []],
          ["Les Jeux de la Francophonie", "En juillet-août 2023, Kinshasa accueille les IXᵉ Jeux de la Francophonie : sport et culture réunis pour la jeunesse.", [], ["jeux-francophonie"], []]
        ] }
    ],
    lecons: [
      ["🎭", "La culture est une arme de paix", "La rumba a uni les Congolais de toutes les provinces même pendant les crises : on ne demande pas la tribu de celui qui danse avec nous."],
      ["🏛️", "Réclamer notre patrimoine", "Les masques et les statues partis en Europe sont la mémoire de nos ancêtres : leur retour se négocie avec des inventaires, des lois et des traités."],
      ["⚽", "Le sport est une école", "Discipline, travail d'équipe et fierté nationale : les clubs et les écoles de sport doivent être soutenus dans toutes les provinces."],
      ["📚", "Écrire notre propre histoire", "Nos écrivains, nos peintres et nos cinéastes racontent le Congo avec nos mots : les lire et les regarder, c'est déjà être patriote."]
    ],
    videos: [["La rumba congolaise à l'UNESCO", "rumba congolaise patrimoine UNESCO 2021"], ["L'épopée de Mwindo", "épopée de Mwindo Nyanga"], ["Wendo Kolosoy, Marie-Louise", "Wendo Kolosoy Marie-Louise 1948"], ["Franco et l'OK Jazz", "Franco Luambo OK Jazz"], ["Les Léopards 1974", "Léopards Zaïre 1974 CAN Coupe du monde"], ["TP Mazembe – Inter Milan 2010", "TP Mazembe Inter Milan 2010 finale"], ["Le geste des Léopards, CAN 2024", "Léopards geste CAN 2024 est RDC"], ["Bodys Isek Kingelez au MoMA", "Bodys Isek Kingelez City Dreams MoMA"]],
    refs: ["vansina1978", "cornet1982", "vansina1966ethno", "biebuyck1969", "biebuyck_mwindo", "stewart2000", "white2008", "fabian1996", "lomami1948", "abakin", "hangar", "kakuungu2022", "clubs_rsssf", "caf_palmares", "fifa2010", "can2024geste", "kuminga_fiba", "makabu2020", "moma2018", "magiciens1989", "bofane2014", "mujila2014", "lavieestbelle", "tshala2022"]
  };

  /* ------------------------------------------------------------------
     L'HISTOIRE DE LA MUSIQUE CONGOLAISE, DES ROYAUMES À 2026
     ------------------------------------------------------------------ */
  var refsM = {
    tchebwa1996: "Tchebwa, Manda. Terre de la chanson : la musique zaïroise hier et aujourd'hui. Louvain-la-Neuve : Duculot / Afrique Éditions, 1996.",
    mukuna1979: "Kazadi wa Mukuna. Contribution à l'histoire de la musique populaire du Zaïre (années 1900-1960). Bruxelles, 1979.",
    turnbull1961: "Turnbull, Colin. The Forest People. New York : Simon & Schuster, 1961 (la vie et les chants des Mbuti de la forêt de l'Ituri).",
    unesco_rumba: "UNESCO. « La rumba congolaise », inscrite en 2021 sur la Liste représentative du patrimoine culturel immatériel de l'humanité (RDC et République du Congo).",
    wemba2016: "France 24 et RFI, 24 avril 2016 : Papa Wemba meurt après un malaise sur scène au Festival des musiques urbaines d'Anoumabo (FEMUA), à Abidjan.",
    congotronics2004: "Konono Nº1. Congotronics, album, Bruxelles : Crammed Discs, 2004 (likembés électrifiés de Kinshasa).",
    bendabilili2010: "Barret, Renaud et de La Tullaye, Florent. Benda Bilili !, film documentaire sur le Staff Benda Bilili, Festival de Cannes (Quinzaine des réalisateurs), 2010."
  };
  Object.keys(refsM).forEach(function (k) { R[k] = refsM[k]; });
  RL.unesco_rumba = "https://ich.unesco.org/fr/RL/la-rumba-congolaise-01711";

  W.MUSIQUE = {
    accroche: "Des tambours parleurs des royaumes aux grandes scènes de Fally Ipupa : cinq siècles d'une musique qui a fait danser l'Afrique entière et que l'UNESCO a reconnue comme patrimoine de l'humanité.",
    lecon: [
      "Chers élèves, si l'on demandait à l'Afrique de choisir sa bande-son, elle choisirait sans doute la musique congolaise. De Dakar à Nairobi, de Luanda à Abidjan, on a dansé sur nos guitares. Mais cette musique n'est pas née en 1950 : elle plonge ses racines dans les tambours, les harpes et les chants de nos royaumes.",
      "Son histoire est aussi celle du pays : elle a accompagné la colonisation, chanté l'indépendance, servi la propagande de Mobutu, consolé le peuple pendant les guerres. Écouter la musique congolaise, c'est écouter l'histoire du Congo racontée par son peuple."
    ],
    enfants: "La musique congolaise est très ancienne. Autrefois, on jouait du tambour, de la harpe et du likembe dans les villages et chez les rois. Puis sont arrivées les guitares, et les Congolais ont inventé la rumba, qui fait danser le monde entier !",
    periodes: [
      { id: "racines", ico: "🥁", couleur: "#6D4C41", dates: "Avant 1885", titre: "Les racines : la musique des royaumes et des villages",
        texte: "Chaque peuple a ses instruments, ses rythmes et ses chants. La musique accompagne la naissance, l'initiation, le travail, la chasse, le deuil et le pouvoir des rois.",
        faits: [
          ["Les tambours", "Le tambour (ngoma en kikongo, en swahili et dans d'autres langues bantoues) est partout ; dans la cuvette centrale, les tambours à fente comme le lokole « parlent » et transmettent des messages d'un village à l'autre.", ["vansina1966ethno"]],
          ["Le likembe", "Ce petit « piano à pouces », fait de lamelles de métal ou de bambou fixées sur une caisse, accompagne les chanteurs ; on le retrouvera électrifié à Kinshasa au XXIᵉ siècle.", ["congotronics2004"]],
          ["Harpes et xylophones", "Les harpes sculptées des Mangbetu et des Zande, les xylophones des Luba et des Lunda, les trompes en ivoire de la cour kongo font partie des instruments royaux.", ["vansina1966ethno"]],
          ["Les polyphonies de la forêt", "Dans la forêt de l'Ituri, les Mbuti chantent à plusieurs voix entrelacées, sans chef de chœur : l'anthropologue Colin Turnbull a fait connaître ces chants au monde dans les années 1950.", ["turnbull1961"]],
          ["Les chants des épopées", "Les épopées comme celle de Mwindo, chez les Nyanga, sont racontées, chantées et dansées pendant plusieurs jours par un barde accompagné de percussions.", ["biebuyck_mwindo"]],
          ["Un voyage forcé vers les Amériques", "Des millions de captifs d'Afrique centrale, dont beaucoup venus du royaume Kongo et de ses voisins, ont emporté leurs rythmes aux Amériques ; ils ont nourri des musiques comme la rumba cubaine, qui reviendra au Congo par les disques au XXᵉ siècle.", ["stewart2000"]]
        ],
        figures: [], liens: ["kuba-shyaam", "traite-atlantique"], tresors: ["harpe-mangbetu"] },
      { id: "naissance", ico: "🎙️", couleur: "#455A64", dates: "1885 – 1960", titre: "La naissance de la musique moderne",
        texte: "Dans les villes nouvelles, des travailleurs venus de tout le pays, des marins d'Afrique de l'Ouest, les fanfares des missions et de l'armée coloniale mélangent leurs musiques. Les disques cubains arrivent par bateau. Une musique urbaine congolaise est en train de naître.",
        faits: [
          ["Fanfares, chorales et maringa", "Les missions forment des chorales, la Force publique a ses fanfares ; dans les années 1920-1930, la maringa, danse venue de la côte de Loango, fait fureur dans les bars de Léopoldville avec l'accordéon et la guitare.", ["mukuna1979", "stewart2000"]],
          ["Les disques cubains", "Les disques de la série GV de la firme britannique HMV diffusent la musique cubaine en Afrique ; les Congolais y reconnaissent des rythmes familiers et la reprennent à leur manière, d'où le nom de rumba.", ["stewart2000"]],
          ["Les premiers studios", "À partir de 1948, des commerçants installés à Léopoldville ouvrent des maisons de disques : Ngoma, puis Opika et Loningisa. Les radios diffusent les chansons dans tout le pays.", ["stewart2000"]],
          ["« Marie-Louise » (1948)", "La chanson de Wendo Kolosoy, ancien marin et boxeur, devient un succès immense : on dit qu'elle pouvait réveiller les morts. Wendo est considéré comme l'un des pères de la rumba congolaise.", ["stewart2000"]],
          ["L'African Jazz (1953) et l'OK Jazz (1956)", "Joseph Kabasele, « Grand Kallé », fonde l'African Jazz, avec le guitariste Docteur Nico ; Franco Luambo Makiadi et ses amis fondent l'OK Jazz. Ces deux écoles vont dominer la musique africaine pendant trente ans.", ["stewart2000", "tchebwa1996"]],
          ["« Indépendance Cha Cha » (1960)", "Pendant la Table ronde de Bruxelles, Grand Kallé et l'African Jazz enregistrent « Indépendance Cha Cha », qui devient l'hymne des indépendances africaines.", ["stewart2000"]]
        ],
        figures: ["wendo", "grand-kalle", "franco"], liens: ["rumba", "table-ronde"], tresors: [] },
      { id: "age-or", ico: "🎸", couleur: "#1565C0", dates: "1960 – 1985", titre: "L'âge d'or : la rumba conquiert l'Afrique",
        texte: "Kinshasa devient la capitale musicale de l'Afrique. Les orchestres se multiplient, les guitaristes inventent un style reconnaissable entre tous, et la jeunesse crée de nouvelles danses.",
        faits: [
          ["Franco, « le Grand Maître »", "Avec le TPOK Jazz, Franco enregistre des centaines de chansons qui racontent la vie quotidienne, l'amour, l'argent et la politique ; certaines lui valent la prison, d'autres la faveur du pouvoir.", ["stewart2000"]],
          ["Tabu Ley Rochereau", "Venu de l'African Jazz, il fonde l'African Fiesta, puis l'Afrisa, et se produit à l'Olympia de Paris en 1970. Il révèle M'bilia Bel dans les années 1980.", ["stewart2000", "tchebwa1996"]],
          ["Zaïko Langa Langa (1969) et la jeunesse", "Un orchestre de jeunes Kinois accélère le rythme, met les guitares et la batterie en avant et lance la génération de Papa Wemba : c'est la naissance de ce que l'Europe appellera le soukous.", ["stewart2000"]],
          ["Authenticité et animation politique", "À partir de 1971, le régime de Mobutu exige des musiciens qu'ils chantent la gloire du chef et du parti ; l'« animation politique » occupe chaque jour des milliers de chanteurs et de danseurs.", ["white2008"]],
          ["Zaïre 74", "En septembre 1974, avant le combat Ali-Foreman, Kinshasa accueille James Brown, B.B. King et Miriam Makeba aux côtés de Franco et de Tabu Ley.", ["white2008"]],
          ["Les femmes au micro", "Abeti Masikini, M'pongo Love, M'bilia Bel, Tshala Muana avec le mutuashi du Kasaï : les chanteuses imposent leur voix dans un monde d'hommes.", ["tchebwa1996"]],
          ["La rumba sur toute l'Afrique", "Des musiciens congolais s'installent au Kenya, en Tanzanie, au Cameroun, en Côte d'Ivoire : en Afrique de l'Est, des orchestres comme Super Mazembe font de la rumba la musique de toute une région.", ["stewart2000", "citizen_rumba"]]
        ],
        figures: ["franco", "tabu-ley", "papa-wemba", "abeti", "mbilia-bel", "tshala-muana"], liens: ["rumba", "ali-foreman", "rumba-afrique-est"], tresors: [] },
      { id: "ndombolo", ico: "💃", couleur: "#AD1457", dates: "1985 – 2005", titre: "Soukous, Paris et ndombolo",
        texte: "Pendant la crise économique et les guerres, beaucoup de musiciens partent pour Paris, Bruxelles ou Nairobi. À Kinshasa, une nouvelle génération invente le ndombolo, une danse que toute l'Afrique adopte.",
        faits: [
          ["La fin des géants", "Franco meurt en 1989, Grand Kallé était mort en 1983 : une époque se termine. Papa Wemba, à la fois à Kinshasa et à Paris, devient la grande star internationale.", ["stewart2000"]],
          ["Koffi Olomide et le Quartier Latin", "Avec son orchestre Quartier Latin, Koffi Olomide impose une rumba lente et poétique, puis des tubes dansants qui font de lui l'un des artistes les plus vendus d'Afrique.", ["tchebwa1996"]],
          ["Wenge Musica et la rivalité Werrason – JB Mpiana", "Né au début des années 1980, Wenge Musica se divise en 1997 : Werrason et JB Mpiana deviennent rivaux, et le ndombolo envahit les pistes de danse du continent.", ["white2008"]],
          ["La musique religieuse", "Dans les églises de réveil, la musique chrétienne en lingala, en swahili et en français devient l'un des genres les plus écoutés du pays.", []]
        ],
        figures: ["papa-wemba"], liens: ["rumba"], tresors: [] },
      { id: "aujourdhui", ico: "🌍", couleur: "#2E7D32", dates: "2005 – 2026", titre: "Aujourd'hui : patrimoine de l'humanité et nouvelle génération",
        texte: "La musique congolaise se renouvelle sans cesse : rumba, ndombolo, gospel, rap et sons électroniques se mélangent, et la diaspora fait rayonner le Congo sur toutes les scènes du monde.",
        faits: [
          ["Fally Ipupa et Ferre Gola", "Issus de l'école de Koffi Olomide et de Wenge, ils mêlent rumba, ndombolo et pop internationale et remplissent les grandes salles d'Afrique et d'Europe.", []],
          ["Papa Wemba meurt sur scène (2016)", "Le 24 avril 2016, Papa Wemba s'effondre sur scène à Abidjan, au Festival des musiques urbaines d'Anoumabo : toute l'Afrique pleure le « roi de la rumba rock ».", ["wemba2016"]],
          ["Les sons nouveaux de Kinshasa", "Konono Nº1 électrifie le likembe (Congotronics, 2004) ; le Staff Benda Bilili, groupe de musiciens handicapés des rues de Kinshasa, fait le tour du monde après un film présenté à Cannes en 2010.", ["congotronics2004", "bendabilili2010"]],
          ["La diaspora", "Des artistes nés au Congo ou de parents congolais, comme le rappeur Youssoupha, fils de Tabu Ley Rochereau, portent la culture congolaise dans le rap et la pop francophones.", []],
          ["La rumba, patrimoine de l'humanité", "Le 14 décembre 2021, l'UNESCO inscrit la rumba congolaise sur sa liste du patrimoine culturel immatériel, à la demande commune de Kinshasa et de Brazzaville.", ["unesco_rumba"]],
          ["Tshala Muana (1958-2022)", "La « reine du mutuashi » meurt à Kinshasa le 10 décembre 2022 ; elle avait fait danser l'Afrique sur les rythmes du Kasaï.", ["tshala2022"]]
        ],
        figures: ["tshala-muana", "papa-wemba"], liens: ["rumba-unesco"], tresors: [] }
    ],
    genres: [
      ["Maringa", "1920 – 1950", "Danse de la côte de Loango jouée à l'accordéon, à la guitare et à la bouteille : l'ancêtre de la rumba urbaine."],
      ["Rumba congolaise", "depuis les années 1940", "Rythmes congolais, influence cubaine, guitares entremêlées et chant en lingala : la base de tout."],
      ["Soukous", "années 1970 – 1990", "La rumba accélérée, avec une longue partie dansée appelée « sebene », où les guitares solistes s'envolent."],
      ["Ndombolo", "années 1990 – aujourd'hui", "Rythme rapide et danse des hanches, popularisés par Wenge Musica, Koffi Olomide, Werrason et JB Mpiana."],
      ["Mutuashi", "tradition luba, modernisée", "Rythme et danse des Luba du Kasaï, portés dans le monde entier par Tshala Muana."],
      ["Musique chrétienne", "depuis les années 1990", "Chants des églises de réveil et chorales, l'un des genres les plus écoutés du pays."]
    ],
    ecouter: [["Wendo Kolosoy – Marie-Louise", "Wendo Kolosoy Marie-Louise"], ["Grand Kallé – Indépendance Cha Cha", "Grand Kallé Indépendance Cha Cha 1960"], ["Franco & TPOK Jazz – Mario", "Franco TPOK Jazz Mario"], ["Tabu Ley Rochereau – Pitié", "Tabu Ley Rochereau Pitié"], ["M'bilia Bel – Nakei Nairobi", "Mbilia Bel Nakei Nairobi"], ["Zaïko Langa Langa", "Zaiko Langa Langa 1970s"], ["Papa Wemba – Yolele", "Papa Wemba Yolele"], ["Tshala Muana – Mutuashi", "Tshala Muana mutuashi"], ["Koffi Olomide", "Koffi Olomide concert"], ["Werrason et JB Mpiana", "Wenge Musica Werrason JB Mpiana"], ["Fally Ipupa", "Fally Ipupa"], ["Konono Nº1 – Congotronics", "Konono No 1 Congotronics"], ["Staff Benda Bilili", "Staff Benda Bilili"], ["Polyphonies des Mbuti de l'Ituri", "Mbuti pygmies polyphony Ituri"]],
    refs: ["vansina1966ethno", "turnbull1961", "biebuyck_mwindo", "mukuna1979", "stewart2000", "tchebwa1996", "white2008", "citizen_rumba", "congotronics2004", "bendabilili2010", "wemba2016", "unesco_rumba", "tshala2022"]
  };
  W.FAQ.push(
    { q: "Quelle est l'histoire de la musique congolaise ?", k: "histoire musique congolaise rumba origine soukous ndombolo wendo franco tabu ley papa wemba", r: "Elle commence avec les tambours, harpes, xylophones et likembés des royaumes. Sous la colonie, la maringa puis la rumba naissent à Léopoldville (« Marie-Louise » de Wendo, 1948 ; African Jazz, 1953 ; OK Jazz, 1956). Après 1960, Franco, Tabu Ley, Zaïko Langa Langa et Papa Wemba conquièrent l'Afrique ; puis viennent le ndombolo (Wenge Musica, Koffi Olomide), Fally Ipupa et Ferre Gola. En 2021, l'UNESCO a inscrit la rumba au patrimoine de l'humanité.", h: "#/musique", refs: ["stewart2000", "unesco_rumba"] },
    { q: "Pourquoi la musique congolaise s'appelle-t-elle rumba ?", k: "pourquoi rumba nom cuba cubaine origine disques gv", r: "Parce que, dans les années 1930-1940, les disques de musique cubaine diffusés en Afrique ont été adoptés par les musiciens congolais, qui y entendaient des rythmes venus d'Afrique centrale avec les captifs de la traite ; ils les ont transformés avec leurs langues et leurs guitares, et ont gardé le nom de rumba.", h: "#/musique?p=naissance", refs: ["stewart2000"] }
  );

  /* Liens depuis les histoires existantes */
  (W.EVENEMENTS || []).forEach(function (e) {
    if (["rumba", "rumba-unesco", "leopards", "ali-foreman", "leopards-2026", "rumba-afrique-est", "kuba-shyaam"].indexOf(e.id) >= 0 && e.liens.indexOf("culture") < 0) e.liens.push("culture", "musique");
  });

  W.FAQ.push(
    { q: "Quelle est l'histoire de la culture et du sport au Congo ?", k: "culture sport histoire arts musique rumba football masques peinture litterature", r: "Avant la colonisation, les royaumes kuba, luba, kongo, chokwe et mangbetu ont des artistes de cour ; la lutte et les jeux de stratégie sont pratiqués partout. Sous la colonie naissent la rumba moderne (Wendo, 1948), l'école Saint-Luc (1943) et les premiers clubs (Vita Club 1935, Daring 1936, futur Mazembe 1939). Après 1960, les Léopards gagnent deux CAN (1968, 1974) et la rumba conquiert l'Afrique ; en 2021, elle devient patrimoine de l'humanité.", h: "#/culture", refs: ["stewart2000", "clubs_rsssf", "caf_palmares"] },
    { q: "Quand les Léopards ont-ils gagné la Coupe d'Afrique ?", k: "leopards can coupe d afrique gagne 1968 1974 champions", r: "Deux fois : en 1968 en Éthiopie et en 1974 en Égypte (sous le nom de Zaïre). Ils ont aussi gagné le CHAN, réservé aux joueurs locaux, en 2009 et 2016.", h: "#/evenement/leopards", refs: ["caf_palmares"] },
    { q: "Qu'a fait le TP Mazembe ?", k: "tp mazembe corbeaux lubumbashi ligue des champions coupe du monde des clubs 2010 englebert", r: "Fondé en 1939 à Élisabethville (FC Saint-Georges), le club a gagné cinq fois la Coupe ou Ligue des champions d'Afrique (1967, 1968, 2009, 2010, 2015) et, en 2010, il est devenu le premier club africain à jouer la finale de la Coupe du monde des clubs (défaite 3-0 contre l'Inter Milan).", h: "#/evenement/mazembe-2010", refs: ["fifa2010", "clubs_rsssf"] },
    { q: "Où sont les masques et les statues du Congo emportés pendant la colonisation ?", k: "masques statues objets art tervuren africamuseum restitution belgique kakuungu", r: "Une grande partie se trouve en Belgique, notamment à l'AfricaMuseum de Tervuren, qui conserve plus de 80 000 objets venus du Congo. Une loi belge de 2022 ouvre la voie aux restitutions ; en juin 2022, le roi Philippe a remis au Musée national de Kinshasa le masque suku kakuungu, en prêt à durée indéterminée.", h: "#/culture?p=colonie", refs: ["kakuungu2022"] }
  );
})(window);
