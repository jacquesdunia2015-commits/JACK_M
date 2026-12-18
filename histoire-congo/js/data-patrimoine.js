/* ==========================================================================
   PATRIMOINE & NATURE — monuments, chefs-d'œuvre, faune et richesses naturelles
   Chaque fiche : illustration originale (js/illustrations.js), lieu (carte),
   liens vers les histoires et les royaumes, références savantes.
   ========================================================================== */
window.CATEGORIES_PATRIMOINE = [
  { id: "monuments", icone: "🗽", couleur: "#007FFF", titre: "Statues, monuments et lieux de mémoire",
    intro: "Une nation se souvient avec des pierres et du bronze. Chaque statue, chaque mausolée raconte un moment où le Congo a souffert, résisté ou triomphé." },
  { id: "arts", icone: "🎭", couleur: "#9C27B0", titre: "Chefs-d'œuvre des ancêtres",
    intro: "Bien avant les musées d'Europe, nos sculpteurs, forgerons et tisserands créaient des œuvres que le monde entier admire aujourd'hui. Chaque objet est aussi un livre d'histoire." },
  { id: "faune", icone: "🦍", couleur: "#2E7D32", titre: "Faune unique au monde",
    intro: "Certains animaux n'existent nulle part ailleurs sur Terre qu'au Congo. Les protéger, c'est protéger une part de notre identité — et un trésor pour toute l'humanité." },
  { id: "nature", icone: "🌊", couleur: "#E65100", titre: "Richesses naturelles",
    intro: "Un fleuve géant, la deuxième forêt tropicale du monde, des volcans, des glaciers sous l'équateur et un sous-sol parmi les plus riches de la planète : le Congo est un « scandale géologique »… et une responsabilité." }
];

window.PATRIMOINE = [
  /* ---------------- Monuments et lieux de mémoire ---------------- */
  { id: "statue-lumumba", cat: "monuments", illus: "lumumba", wiki: "fr:Échangeur de Limete", titre: "La statue de Patrice Lumumba", lieu: "Échangeur de Limete, Kinshasa", c: [-4.353, 15.330], prov: "kinshasa", date: "2002",
    accroche: "Un bras levé vers le ciel, au milieu du trafic de Kinshasa : Lumumba salue toujours son peuple.",
    texte: "Érigée en 2002 au pied de la tour de l'Échangeur, la grande statue de Patrice Emery Lumumba le montre le bras droit levé, comme le jour où il défendait la dignité des Congolais. Elle rappelle le Premier ministre de l'indépendance, assassiné le 17 janvier 1961, et le combat pour une souveraineté véritable. Chaque 30 juin et chaque 17 janvier, des Congolais viennent y déposer des fleurs.",
    enfants: "C'est une très grande statue de Lumumba, le premier Premier ministre du Congo. Il lève le bras pour dire : « Soyez fiers d'être Congolais ! »",
    evts: ["independance-30-juin", "lumumba-assassinat"], pers: ["lumumba"], refs: ["dewitte1999", "commission2001", "ndaywel2008"], q: "Statue Patrice Lumumba Échangeur Limete Kinshasa" },
  { id: "mausolee-lumumba", cat: "monuments", illus: "mausolee", wiki: "fr:Mausolée de Patrice Lumumba", titre: "Le mausolée de Lumumba", lieu: "Échangeur de Limete, Kinshasa", c: [-4.354, 15.331], prov: "kinshasa", date: "30 juin 2022",
    accroche: "Soixante et un ans après sa mort, il ne restait de lui qu'une dent. Elle a fait le voyage du retour.",
    texte: "En 1961, les assassins de Lumumba ont fait disparaître son corps dans l'acide. Un policier belge, Gérard Soete, avait gardé une dent, confisquée par la justice belge en 2016. Restituée à sa famille en juin 2022 à Bruxelles, cette relique a traversé le pays (Onalua, son village natal, Kisangani, Lubumbashi) avant d'être inhumée le 30 juin 2022 dans un mausolée construit à l'Échangeur de Limete. Un lieu de deuil, de vérité et de réconciliation.",
    enfants: "Le corps de Lumumba avait été détruit par ses ennemis. Il ne restait qu'une dent : elle est revenue au Congo en 2022 et repose maintenant dans un beau monument à Kinshasa.",
    evts: ["lumumba-assassinat"], pers: ["lumumba"], refs: ["dewitte1999", "commission2001", "belgique2021"], q: "Mausolée Lumumba Kinshasa 2022" },
  { id: "tour-echangeur", cat: "monuments", illus: "tour", titre: "La tour de l'Échangeur", lieu: "Limete, Kinshasa", c: [-4.352, 15.332], prov: "kinshasa", date: "Années 1970",
    accroche: "Environ 210 mètres de béton : la plus haute construction du pays, rêvée comme un phare de la modernité africaine.",
    texte: "Élevée dans les années 1970, au temps du Zaïre de Mobutu, la tour de l'Échangeur domine le grand carrefour de Limete. Longtemps inachevée, elle est devenue un repère pour tous les Kinois et un symbole de l'ambition — et des inachèvements — de l'époque. Elle forme aujourd'hui, avec la statue et le mausolée de Lumumba, un espace de mémoire nationale.",
    enfants: "C'est la plus haute tour du Congo. Depuis ses étages, on voit tout Kinshasa et le fleuve.",
    evts: ["authenticite", "zairianisation"], refs: ["deboeck2004", "youngturner1985"], q: "Tour de l'Échangeur Limete Kinshasa" },
  { id: "palais-nation", cat: "monuments", illus: "palais", wiki: "fr:Palais de la Nation (Kinshasa)", titre: "Le Palais de la Nation et le mausolée de Laurent-Désiré Kabila", lieu: "Gombe, Kinshasa", c: [-4.303, 15.289], prov: "kinshasa", date: "30 juin 1960 · 2001",
    accroche: "C'est ici, le 30 juin 1960, qu'un discours a fait trembler un roi.",
    texte: "Construit à la fin des années 1950 au bord du fleuve, le Palais de la Nation a accueilli la cérémonie de l'indépendance du 30 juin 1960 : le roi Baudouin y vante « l'œuvre » de Léopold II, et Lumumba lui répond par un discours historique sur les souffrances et la dignité du peuple. Il abrite aujourd'hui la présidence de la République. Dans ses jardins repose le président Laurent-Désiré Kabila, assassiné le 16 janvier 2001.",
    enfants: "Dans ce palais blanc, le Congo est devenu libre le 30 juin 1960. Le président Laurent-Désiré Kabila y est enterré.",
    evts: ["independance-30-juin", "kabila-ld"], pers: ["lumumba"], refs: ["lumumba1963", "young1965", "ndaywel1998"], q: "Palais de la Nation Kinshasa" },
  { id: "nkamba", cat: "monuments", illus: "mausolee", wiki: "fr:Nkamba;en:Nkamba", titre: "Nkamba, la « Nouvelle Jérusalem » et le mausolée de Simon Kimbangu", lieu: "Nkamba, Kongo-Central", c: [-5.4, 14.75], prov: "kongo-central", date: "1921 · 1960",
    accroche: "Le prophète est mort en prison à 2 000 km de chez lui. Ses fidèles l'ont ramené à la maison.",
    texte: "En 1921, à Nkamba, Simon Kimbangu prêche, guérit et attire des foules immenses ; les autorités coloniales, effrayées, le condamnent et l'enferment à Élisabethville (Lubumbashi), où il meurt en 1951 après 30 ans de captivité. En 1960, ses restes sont ramenés à Nkamba, devenue la ville sainte de l'Église kimbanguiste, l'une des plus grandes Églises africaines indépendantes. Des centaines de milliers de pèlerins y viennent chaque année.",
    enfants: "Simon Kimbangu était un prophète congolais. Les colons l'ont mis en prison pendant 30 ans. Aujourd'hui, il repose dans son village, Nkamba, où viennent prier beaucoup de gens.",
    evts: ["kimbangu"], pers: ["kimbangu"], refs: ["asch1983", "macgaffey1983", "ndaywel1998"], q: "Nkamba Kimbangu mausolée" },
  { id: "stade-martyrs", cat: "monuments", illus: "stade", wiki: "fr:Stade des Martyrs;en:Stade des Martyrs", titre: "Le Stade des Martyrs de la Pentecôte", lieu: "Lingwala / Kinshasa", c: [-4.332, 15.302], prov: "kinshasa", date: "1994",
    accroche: "Un stade de 80 000 places porte le nom de quatre hommes pendus en public.",
    texte: "Le 2 juin 1966, jour de Pentecôte, quatre hommes politiques — Évariste Kimba, Jérôme Anany, Emmanuel Bamba et Alexandre Mahamba — sont pendus devant la foule sur ordre du nouveau régime de Mobutu. Le grand stade construit près de ce lieu et inauguré en 1994 porte le nom de ces « martyrs ». Il accueille les matchs des Léopards, les concerts géants et les Jeux de la Francophonie de 2023 : un lieu de fête bâti sur un lieu de mémoire.",
    enfants: "Dans ce grand stade, on regarde jouer les Léopards. Son nom rappelle quatre hommes tués injustement en 1966.",
    evts: ["mobutu-coup", "leopards", "jeux-francophonie", "leopards-2026"], refs: ["youngturner1985", "caf"], q: "Stade des Martyrs Kinshasa" },
  { id: "statues-coloniales", cat: "monuments", illus: "statues", titre: "Les statues coloniales déboulonnées", lieu: "Mont Ngaliema, Kinshasa", c: [-4.318, 15.253], prov: "kinshasa", date: "1967 · 2005",
    accroche: "Léopold II a régné sur la ville à cheval pendant des décennies. Un jour, il a été descendu de son socle.",
    texte: "L'époque coloniale avait couvert Léopoldville de statues : Léopold II à cheval, Albert Ier, Stanley regardant le fleuve. Avec la politique d'« authenticité », Mobutu les fait retirer à la fin des années 1960. En 2005, une tentative de réinstaller la statue de Léopold II en plein Kinshasa provoque l'indignation, et elle est retirée en quelques heures. Ces bronzes sont aujourd'hui conservés à l'écart, sur le Mont Ngaliema : un patrimoine qu'on garde pour se souvenir, sans le glorifier.",
    enfants: "Les colons avaient mis des statues de leur roi partout. Après l'indépendance, on les a enlevées : on ne fête pas celui qui a fait souffrir le peuple.",
    evts: ["authenticite", "eic-naissance", "caoutchouc"], refs: ["vanbeurden2015", "hochschild1998", "belgique2021"], q: "Statue Léopold II Kinshasa Mont Ngaliema" },
  { id: "musee-national", cat: "monuments", illus: "musee", wiki: "en:National Museum of the Democratic Republic of the Congo", titre: "Le Musée national de la RDC", lieu: "Boulevard Triomphal, Kinshasa", c: [-4.335, 15.300], prov: "kinshasa", date: "2019",
    accroche: "Des dizaines de milliers d'objets attendaient dans des réserves. En 2019, ils ont enfin trouvé une maison.",
    texte: "Inauguré en novembre 2019, le Musée national de la RDC expose des masques, statues, instruments de musique et objets royaux de toutes les régions du pays. Il prolonge le travail de l'Institut des musées nationaux créé à l'époque du Zaïre et prépare le retour d'œuvres parties en Europe pendant la colonisation : la question des restitutions est au cœur du dialogue avec la Belgique.",
    enfants: "C'est la grande maison des trésors du Congo : masques, statues, tambours… On peut y voir l'art de nos ancêtres.",
    evts: ["authenticite", "rumba-unesco", "jeux-francophonie"], refs: ["vanbeurden2015", "belgique2021"], q: "Musée national de la RDC Kinshasa" },
  { id: "mbanza-kongo", cat: "monuments", illus: "ruines", wiki: "fr:Mbanza Kongo;en:Mbanza-Kongo", titre: "Mbanza Kongo, capitale du royaume Kongo", lieu: "Mbanza Kongo (aujourd'hui en Angola)", c: [-6.267, 14.243], prov: "kongo-central", date: "XIVe siècle · UNESCO 2017",
    accroche: "Une capitale africaine où l'on écrivait au roi du Portugal et au pape… dès le XVIe siècle.",
    texte: "Mbanza Kongo fut la capitale du royaume Kongo, dont le peuple vit aujourd'hui de part et d'autre de la frontière entre la RDC, l'Angola et le Congo-Brazzaville. On y voit encore les ruines de la cathédrale (Kulumbimbi), le lieu de justice royal et l'arbre sacré. Inscrit au patrimoine mondial de l'UNESCO en 2017, le site rappelle qu'avant la colonisation, l'Afrique centrale avait des États organisés, une diplomatie et des archives écrites.",
    enfants: "C'était la capitale du grand royaume Kongo. On y voit encore les ruines d'une très vieille église. Le monde entier la protège.",
    evts: ["kongo-fondation", "afonso", "bapteme-kongo", "kimpa-vita"], roy: ["kongo"], refs: ["unesco_whc", "thornton1983", "hilton1985"], q: "Mbanza Kongo patrimoine mondial" },

  /* ---------------- Chefs-d'œuvre des ancêtres ---------------- */
  { id: "nkisi", cat: "arts", illus: "nkisi", wiki: "fr:Nkisi;en:Nkisi", titre: "Le nkisi nkondi, gardien des serments", lieu: "Pays kongo", c: [-5.9, 14.6], prov: "kongo-central", date: "XIXe siècle",
    accroche: "Chaque clou planté dans cette statue est une promesse. La briser, c'est s'attirer sa colère.",
    texte: "Les minkisi (pluriel de nkisi) sont des objets de puissance du monde kongo. Le nkisi nkondi, hérissé de clous et de lames, servait à sceller les serments, régler les conflits et chasser le mal : chaque clou planté par le nganga (spécialiste rituel) marquait un accord. Des centaines de minkisi ont été emportés en Europe à l'époque coloniale ; ils sont aujourd'hui des pièces majeures des musées du monde.",
    enfants: "C'est une statue magique des Kongo. Quand deux personnes faisaient une promesse, elles plantaient un clou dedans. Celui qui trichait avait peur du nkisi !",
    evts: ["kongo-fondation", "kimpa-vita"], roy: ["kongo"], refs: ["macgaffey1993", "macgaffey1983"], q: "Nkisi nkondi Kongo" },
  { id: "masque-kuba", cat: "arts", illus: "kuba", wiki: "en:Kuba art", titre: "Le masque royal kuba (Mwaash aMbooy)", lieu: "Nsheng (Mushenge), Kasaï", c: [-4.6, 21.6], prov: "kasai", date: "XVIIe siècle → aujourd'hui",
    accroche: "Perles, cauris, cuivre et velours de raphia : un masque si précieux qu'il incarne le fondateur du royaume.",
    texte: "Le royaume Kuba, fondé au XVIIe siècle par Shyaam aMbul aNgoong, est célèbre pour ses arts de cour : masques couverts de perles et de cauris, statues royales (ndop), tissus en velours de raphia aux motifs géométriques qui ont inspiré des peintres européens du XXe siècle. Le masque Mwaash aMbooy représente l'ancêtre fondateur ; il danse aux côtés du masque féminin Ngady aMwaash et du masque Bwoom.",
    enfants: "Ce masque couvert de perles et de coquillages représente le premier roi des Kuba. Les tisserands kuba font aussi des tissus magnifiques avec des feuilles de palmier.",
    evts: ["kuba-shyaam"], roy: ["kuba"], refs: ["cornet1982", "vansina1978"], q: "Masque Kuba Mwaash aMbooy" },
  { id: "lukasa", cat: "arts", illus: "lukasa", wiki: "en:Lukasa", titre: "Le lukasa, la planche de mémoire luba", lieu: "Pays luba, Katanga", c: [-7.9, 25.9], prov: "haut-lomami", date: "XVIIIe-XIXe siècle",
    accroche: "Un morceau de bois couvert de perles… qui contient la généalogie des rois et les lois de l'empire.",
    texte: "Le lukasa est un « livre » sans lettres. Les membres de la confrérie mbudye, gardiens de l'histoire de l'empire Luba, le lisaient du bout des doigts : chaque perle, chaque coquillage, chaque gravure rappelait un roi, un lieu, une migration, un interdit. Les historiens y voient un véritable système d'archives africain.",
    enfants: "Les sages luba touchaient les perles de cette planche pour se rappeler l'histoire de leurs rois, comme on lit un livre.",
    evts: ["luba-fondation"], roy: ["luba"], refs: ["roberts1996", "reefe1981"], q: "Lukasa Luba memory board" },
  { id: "siege-luba", cat: "arts", illus: "siege", titre: "Le siège à cariatide luba", lieu: "Pays luba, Katanga", c: [-8.1, 26.1], prov: "haut-lomami", date: "XIXe siècle",
    accroche: "Le trône du roi était porté… par une femme. Ce n'est pas un hasard.",
    texte: "Chez les Luba, le roi s'asseyait sur un siège soutenu par une figure féminine. Car les femmes jouaient un rôle central dans la royauté : médiums, gardiennes des secrets royaux, ambassadrices. Le siège n'était pas un simple meuble : il incarnait le pouvoir du roi et de ses ancêtres. L'atelier du « Maître de Buli » a produit certains des plus célèbres chefs-d'œuvre de l'art africain.",
    enfants: "Le roi luba s'asseyait sur un tabouret porté par une femme sculptée, pour montrer que les femmes protègent le royaume.",
    evts: ["luba-fondation"], roy: ["luba"], refs: ["roberts1996", "deheusch1972"], q: "Siège cariatide Luba" },
  { id: "mwana-pwo", cat: "arts", illus: "pwo", wiki: "en:Mwana Pwo", titre: "Le masque Mwana Pwo des Chokwe", lieu: "Kwango, Kasaï, Lualaba", c: [-7.6, 20.6], prov: "kwango", date: "XIXe siècle → aujourd'hui",
    accroche: "Le plus beau visage de femme de l'art africain… est dansé par un homme.",
    texte: "Le Mwana Pwo représente une jeune femme idéale et une ancêtre respectée. Lors des fêtes, un danseur masqué l'incarne avec grâce pour enseigner la beauté, la sagesse et le respect dû aux femmes. Les Chokwe, chasseurs et sculpteurs réputés, ont aussi créé des trônes et statues de héros comme Chibinda Ilunga, le chasseur civilisateur lié à l'empire Lunda.",
    enfants: "Ce masque montre le visage d'une belle jeune femme. Pendant les fêtes, un danseur le porte pour honorer les mamans et les grands-mères.",
    evts: ["lunda-fondation"], roy: ["chokwe", "lunda"], refs: ["bastin1982", "vansina1966"], q: "Mwana Pwo Chokwe mask" },
  { id: "harpe-mangbetu", cat: "arts", illus: "harpe", wiki: "en:Mangbetu people", titre: "La harpe mangbetu à tête sculptée", lieu: "Haut-Uele", c: [3.2, 27.7], prov: "haut-uele", date: "XIXe siècle",
    accroche: "Les voyageurs européens n'en revenaient pas : une cour royale aussi raffinée que celles d'Europe.",
    texte: "En 1870, l'explorateur Georg Schweinfurth décrit la cour du roi mangbetu Mbunza : grandes salles, musiciens, orfèvres et sculpteurs. Les harpes arquées surmontées d'une tête au crâne allongé — la coiffure élégante des nobles mangbetu — sont devenues des icônes de l'art du nord-est du Congo.",
    enfants: "Les Mangbetu jouaient de belles harpes dont le bout est une petite tête sculptée, avec la coiffure allongée des princes.",
    evts: ["zande-mangbetu"], roy: ["mangbetu", "zande"], refs: ["schildkrout1990", "schweinfurth1874"], q: "Mangbetu harp" },
  { id: "os-ishango", cat: "arts", illus: "ishango", wiki: "fr:Os d'Ishango;en:Ishango bone", titre: "L'os d'Ishango, le plus vieil outil mathématique ?", lieu: "Ishango, lac Édouard (Nord-Kivu)", c: [-0.12, 29.6], prov: "nord-kivu", date: "≈ 20 000 ans",
    accroche: "Des encoches gravées il y a 20 000 ans… qui alignent peut-être des nombres premiers.",
    texte: "Découvert en 1950 par le géologue Jean de Heinzelin au bord du lac Édouard, l'os d'Ishango porte des groupes d'entailles : 11, 13, 17, 19 sur une colonne, des doubles sur une autre. Calendrier lunaire ? Table de calcul ? Les savants débattent, mais une chose est sûre : nos lointains ancêtres comptaient. L'objet est conservé à l'Institut royal des sciences naturelles de Belgique, à Bruxelles.",
    enfants: "Il y a très, très longtemps, quelqu'un a fait des petites marques sur cet os pour compter. C'est peut-être le plus vieux « cahier de maths » du monde !",
    evts: ["ishango"], refs: ["heinzelin1962", "huylebrouck2019"], q: "Os d'Ishango" },
  { id: "croisettes", cat: "arts", illus: "croisette", titre: "Les croisettes de cuivre du Katanga", lieu: "Sanga, lac Kisale (Upemba)", c: [-8.35, 26.45], prov: "haut-lomami", date: "Xe-XVIIIe siècle",
    accroche: "Avant le franc et le zaïre, le Congo avait sa monnaie : une croix de cuivre.",
    texte: "Dans les tombes de Sanga, près du lac Kisale, les archéologues ont trouvé des petites croix de cuivre, les croisettes, déposées avec les défunts. Coulées par les métallurgistes katangais pendant des siècles, elles servaient de monnaie, de dot et de signe de richesse. Elles prouvent l'ancienneté du travail du cuivre au Katanga, mille ans avant les grandes mines modernes.",
    enfants: "Les anciens du Katanga fabriquaient des petites croix en cuivre. On les utilisait comme de l'argent pour acheter et pour se marier.",
    evts: ["upemba", "msiri"], roy: ["luba", "yeke"], refs: ["demaret1985", "nenquin1963"], q: "Croisette cuivre Katanga Sanga" },

  /* ---------------- Faune ---------------- */
  { id: "okapi", cat: "faune", illus: "okapi", wiki: "fr:Okapi;en:Okapi", titre: "L'okapi, la girafe de la forêt", lieu: "Réserve de faune à okapis, Ituri", c: [1.4, 28.6], prov: "ituri", date: "Décrit en 1901",
    accroche: "Rayé comme un zèbre, cousin de la girafe, il n'existe à l'état sauvage nulle part ailleurs qu'au Congo.",
    texte: "Les Mbuti de la forêt de l'Ituri le connaissaient depuis toujours ; la science occidentale ne l'a décrit qu'en 1901. L'okapi vit uniquement dans les forêts du nord-est de la RDC : c'est un animal endémique, emblème national de la conservation. La Réserve de faune à okapis (Epulu), créée en 1992, est inscrite au patrimoine mondial depuis 1996. Le braconnage et l'exploitation illégale de l'or le menacent.",
    enfants: "L'okapi a des rayures sur les pattes et un long cou comme sa cousine la girafe. Il ne vit qu'au Congo !",
    evts: ["batwa"], refs: ["unesco_whc", "kingdon1997"], q: "Okapi Okapia johnstoni" },
  { id: "bonobo", cat: "faune", illus: "bonobo", wiki: "fr:Bonobo;en:Bonobo", titre: "Le bonobo, notre plus proche cousin", lieu: "Parc national de la Salonga", c: [-2.0, 21.0], prov: "tshuapa", date: "Décrit en 1929",
    accroche: "Il partage près de 99 % de notre ADN… et il ne vit que sur la rive gauche du fleuve Congo.",
    texte: "Le bonobo est un grand singe endémique de la RDC, vivant au sud du fleuve Congo. Avec le chimpanzé, c'est le plus proche parent de l'être humain. Il est connu pour régler ses conflits par la douceur et la solidarité. Le parc national de la Salonga, l'un des plus grands parcs forestiers d'Afrique, protège ses forêts (patrimoine mondial depuis 1984).",
    enfants: "Le bonobo ressemble au chimpanzé. Il ne vit qu'au Congo et il préfère faire la paix plutôt que se battre.",
    evts: [], refs: ["unesco_whc", "kingdon1997"], q: "Bonobo Pan paniscus Congo" },
  { id: "gorilles", cat: "faune", illus: "gorille", wiki: "fr:Gorille des montagnes;en:Mountain gorilla", titre: "Les gorilles des montagnes et de Grauer", lieu: "Virunga et Kahuzi-Biega", c: [-1.45, 29.45], prov: "nord-kivu", date: "Virunga 1925",
    accroche: "Le premier parc national d'Afrique est né au Congo, en 1925, pour protéger des gorilles.",
    texte: "Le parc des Virunga (1925, patrimoine mondial depuis 1979) abrite des gorilles de montagne ; le parc de Kahuzi-Biega (Sud-Kivu) protège le gorille de Grauer, une sous-espèce qui n'existe qu'en RDC. Des gardes congolais risquent leur vie face aux groupes armés pour protéger ces géants pacifiques : plus de 200 rangers des Virunga ont été tués en service depuis les années 1990.",
    enfants: "Les gorilles sont très forts mais gentils. Des gardes courageux les protègent dans les parcs de l'Est du Congo.",
    evts: ["m23-2012", "m23-2025"], refs: ["unesco_whc", "languy2009"], q: "Gorille de montagne Virunga" },
  { id: "elephant", cat: "faune", illus: "elephant", wiki: "en:African forest elephant", titre: "L'éléphant de forêt", lieu: "Garamba, Salonga, Okapi", c: [4.0, 29.3], prov: "haut-uele", date: "Garamba 1938",
    accroche: "Pour son ivoire, on a vidé des forêts entières. C'est aussi une histoire de colonisation.",
    texte: "Plus petit que l'éléphant de savane, l'éléphant de forêt est le « jardinier » de la forêt : il disperse les graines des grands arbres. Au XIXe siècle, la traite de l'ivoire (marchands swahili-arabes, puis État indépendant du Congo) a décimé les troupeaux et ravagé les villages. Le braconnage reste aujourd'hui la menace principale.",
    enfants: "L'éléphant de forêt plante des arbres sans le savoir : il mange des fruits et sème leurs graines partout.",
    evts: ["traite-swahilie", "caoutchouc"], refs: ["unesco_whc", "hochschild1998"], q: "Éléphant de forêt Congo" },
  { id: "leopard", cat: "faune", illus: "leopard", wiki: "fr:Léopard;en:Leopard", titre: "Le léopard, symbole de la nation", lieu: "Toute la RDC", c: [-3.0, 23.5], prov: "sankuru", date: "Emblème",
    accroche: "Peau du chef, armoiries, équipe nationale : le léopard est partout dans notre histoire.",
    texte: "Dans de nombreux royaumes, la peau de léopard était réservée aux chefs et aux rois. Le léopard figure sur les armoiries de la République, a donné son nom à l'équipe nationale de football, les Léopards, et a orné la toque de Mobutu. Il symbolise la force, l'intelligence et la vigilance.",
    enfants: "Le léopard est l'animal du chef. Notre équipe de football s'appelle « les Léopards » !",
    evts: ["leopards", "leopards-2026", "authenticite"], refs: ["kingdon1997", "ndaywel1998"], q: "Léopard Panthera pardus Congo" },
  { id: "paon-congo", cat: "faune", illus: "paon", wiki: "fr:Paon du Congo;en:Congo peafowl", titre: "Le paon du Congo", lieu: "Forêts du centre et de l'est", c: [0.6, 25.0], prov: "tshopo", date: "Décrit en 1936",
    accroche: "Tout est parti d'une plume sur un chapeau… et d'une enquête de 23 ans.",
    texte: "En 1913, l'ornithologue américain James Chapin remarque une étrange plume sur la coiffure d'un habitant de l'Ituri. Il ne résout l'énigme qu'en 1936, en reconnaissant l'oiseau parmi des spécimens oubliés du musée de Tervuren. Le paon du Congo, seul vrai paon d'Afrique, ne vit que dans les forêts de la RDC.",
    enfants: "Ce bel oiseau bleu et vert ne vit qu'au Congo. Un savant a mis 23 ans à le trouver, en partant d'une seule plume !",
    evts: [], refs: ["chapin1936", "unesco_whc"], q: "Paon du Congo Afropavo congensis" },
  { id: "rhino-blanc", cat: "faune", illus: "rhino", wiki: "en:Northern white rhinoceros", titre: "Le rhinocéros blanc du Nord", lieu: "Parc national de la Garamba", c: [4.1, 29.4], prov: "haut-uele", date: "Disparu à l'état sauvage",
    accroche: "Les derniers rhinocéros blancs du Nord vivant en liberté ont été vus au Congo. Il n'en reste que deux au monde.",
    texte: "Le parc de la Garamba (créé en 1938, patrimoine mondial depuis 1980) fut le dernier refuge sauvage du rhinocéros blanc du Nord. Le braconnage, nourri par les guerres, l'a fait disparaître de la nature au milieu des années 2000. Il ne reste que deux femelles, gardées au Kenya, sur lesquelles les scientifiques tentent des techniques de reproduction assistée. Une leçon : la paix protège aussi la nature.",
    enfants: "Ce rhinocéros vivait au Congo. Les chasseurs l'ont fait disparaître. Il n'en reste plus que deux dans le monde : protégeons les animaux !",
    evts: ["deuxieme-guerre"], refs: ["unesco_whc", "kingdon1997"], q: "Rhinocéros blanc du Nord Garamba" },

  /* ---------------- Richesses naturelles ---------------- */
  { id: "fleuve-congo", cat: "nature", illus: "fleuve", wiki: "fr:Fleuve Congo;en:Congo River", titre: "Le fleuve Congo, colonne vertébrale du pays", lieu: "Du Katanga à l'Atlantique", c: [0.05, 18.26], prov: "equateur", date: "≈ 4 700 km",
    accroche: "Le fleuve le plus profond du monde traverse deux fois l'équateur. Il a donné son nom à deux pays.",
    texte: "Long d'environ 4 700 km, le fleuve Congo est le deuxième du monde par son débit (environ 40 000 m³ d'eau par seconde en moyenne) et le plus profond (plus de 200 m par endroits). Il coule des deux côtés de l'équateur, ce qui lui assure de l'eau toute l'année. Route des pirogues des royaumes, porte d'entrée des navigateurs portugais (1482), des explorateurs puis des colons, il reste l'autoroute naturelle du pays.",
    enfants: "Le fleuve Congo est immense et très profond. Il traverse tout le pays comme une grande route d'eau.",
    evts: ["diogo-cao", "stanley-2", "chemin-de-fer"], refs: ["alsdorf2016", "ndaywel1998"], q: "Fleuve Congo" },
  { id: "inga", cat: "nature", illus: "inga", wiki: "fr:Barrages d'Inga;en:Inga dams", titre: "Inga, l'énergie d'un continent", lieu: "Barrages d'Inga, Kongo-Central", c: [-5.52, 13.62], prov: "kongo-central", date: "1972 · 1982",
    accroche: "Un seul site pourrait éclairer une grande partie de l'Afrique.",
    texte: "Près de Matadi, le fleuve dévale une série de rapides : c'est le site d'Inga. Les barrages Inga I (1972) et Inga II (1982) y ont été construits sous le Zaïre. Le projet Grand Inga pourrait produire environ 40 000 mégawatts, soit l'un des plus grands potentiels hydroélectriques du monde. Pourtant, une grande partie des Congolais n'a toujours pas d'électricité : un défi pour la nouvelle génération.",
    enfants: "À Inga, la force de l'eau du fleuve fabrique de l'électricité. Un jour, elle pourrait éclairer beaucoup de maisons en Afrique.",
    evts: ["gecamines", "zairianisation"], refs: ["alsdorf2016", "youngturner1985"], q: "Barrage Inga" },
  { id: "nyiragongo", cat: "nature", illus: "volcan", wiki: "fr:Nyiragongo;en:Mount Nyiragongo", titre: "Le Nyiragongo et son lac de lave", lieu: "Près de Goma, Nord-Kivu", c: [-1.52, 29.25], prov: "nord-kivu", date: "1977 · 2002 · 2021",
    accroche: "Dans son cratère bouillonne le plus grand lac de lave du monde.",
    texte: "Le Nyiragongo, dans le parc des Virunga, abrite un lac de lave permanent. Sa lave très fluide peut couler à grande vitesse : en 1977, en 2002 (une partie de Goma détruite) et en mai 2021, ses éruptions ont forcé des centaines de milliers d'habitants à fuir. Le vulcanologue Haroun Tazieff l'a fait connaître au monde. L'Observatoire volcanologique de Goma le surveille jour et nuit.",
    enfants: "Le Nyiragongo est un volcan avec un lac de feu dans son cratère. Des savants congolais le surveillent pour protéger les habitants de Goma.",
    evts: ["refugies-1994"], refs: ["tazieff1975", "unesco_whc"], q: "Nyiragongo volcan lac de lave" },
  { id: "mineraux", cat: "nature", illus: "mineraux", wiki: "fr:Gécamines", titre: "Le « scandale géologique » : cobalt, cuivre, coltan, diamants, or, lithium", lieu: "Katanga, Kasaï, Kivu, Ituri", c: [-10.72, 25.47], prov: "lualaba", date: "Aujourd'hui",
    accroche: "Votre téléphone et les voitures électriques du monde entier fonctionnent en partie grâce au sous-sol congolais.",
    texte: "La RDC produit environ les trois quarts du cobalt mondial (indispensable aux batteries), elle est devenue l'un des premiers producteurs de cuivre du monde, et possède du coltan, de l'étain, des diamants (Kasaï), de l'or (Ituri, Kivu) et l'un des plus grands gisements de lithium connus, à Manono. L'uranium de Shinkolobwe a servi aux premières bombes atomiques. Cette richesse a souvent attiré les convoitises et financé les guerres : la transformer en écoles, routes et hôpitaux est le grand défi du Congo.",
    enfants: "Sous la terre du Congo, il y a beaucoup de trésors : cuivre, cobalt, diamants, or… On les utilise pour fabriquer les téléphones et les voitures. Ils doivent servir à construire des écoles et des hôpitaux pour tous.",
    evts: ["gecamines", "uranium", "katanga", "pillage", "shaba"], refs: ["usgs2025", "onu2001", "experts_onu"], q: "Mines cobalt cuivre Katanga" },
  { id: "foret", cat: "nature", illus: "foret", wiki: "en:Congo Rainforest", titre: "La forêt du bassin du Congo", lieu: "Cuvette centrale", c: [-0.5, 23.5], prov: "tshopo", date: "Deuxième poumon du monde",
    accroche: "Après l'Amazonie, c'est la plus grande forêt tropicale de la planète. Et la RDC en possède la plus grande part.",
    texte: "La forêt du bassin du Congo couvre plusieurs pays, mais la RDC en détient environ 60 %. Elle abrite des milliers d'espèces de plantes et d'animaux, nourrit des millions de personnes et régule le climat de toute l'Afrique. Les peuples autochtones (Batwa, Mbuti, Aka…) la connaissent mieux que quiconque. Elle est menacée par la déforestation : la protéger est un enjeu mondial.",
    enfants: "Notre grande forêt fabrique de l'air pur et de la pluie pour toute l'Afrique. Les Batwa la connaissent comme leur maison.",
    evts: ["batwa", "bantous-depart"], refs: ["ofac2022", "loi2022"], q: "Forêt du bassin du Congo" },
  { id: "chutes", cat: "nature", illus: "chutes", wiki: "fr:Chutes Boyoma;en:Boyoma Falls", titre: "Chutes et rapides : Boyoma, Zongo, Lofoi", lieu: "Kisangani, Kongo-Central, Katanga", c: [0.5, 25.2], prov: "tshopo", date: "Patrimoine naturel",
    accroche: "Le fleuve ne se laisse pas dompter : sept cataractes l'arrêtent près de Kisangani.",
    texte: "Les chutes Boyoma (anciennes « chutes Stanley ») forment sept cataractes sur une centaine de kilomètres en amont de Kisangani ; les pêcheurs wagenia y pêchent avec de grandes nasses accrochées à des perches. Les chutes de la Zongo (Kongo-Central) attirent les promeneurs de Kinshasa, et les chutes de la Lofoi, au Katanga, plongent de plus de 300 mètres : ce sont parmi les plus hautes d'Afrique.",
    enfants: "Près de Kisangani, l'eau du fleuve saute par-dessus les rochers. Les pêcheurs wagenia y attrapent les poissons avec de grands paniers.",
    evts: ["stanley-2"], refs: ["alsdorf2016"], q: "Chutes Boyoma Wagenia" },
  { id: "rwenzori", cat: "nature", illus: "rwenzori", wiki: "fr:Rwenzori;en:Rwenzori Mountains", titre: "Le Rwenzori, des glaciers sous l'équateur", lieu: "Frontière Nord-Kivu / Ouganda", c: [0.386, 29.872], prov: "nord-kivu", date: "Pic Marguerite 5 109 m",
    accroche: "De la neige au Congo ? Oui : au sommet des « montagnes de la Lune ».",
    texte: "Le massif du Rwenzori culmine au pic Marguerite (5 109 m), troisième sommet d'Afrique, sur la frontière avec l'Ouganda. Ses glaciers, situés presque sur l'équateur, fondent rapidement à cause du réchauffement climatique. Son versant congolais fait partie du parc des Virunga.",
    enfants: "Au Congo, il y a une montagne si haute qu'il y a de la neige et de la glace au sommet !",
    evts: [], refs: ["unesco_whc"], q: "Rwenzori pic Marguerite glaciers" },
  { id: "tourbieres", cat: "nature", illus: "tourbiere", titre: "Les tourbières de la Cuvette centrale", lieu: "Équateur, Mai-Ndombe", c: [-1.0, 18.0], prov: "equateur", date: "Découvertes en 2017",
    accroche: "Sous les marécages du Congo dort un trésor invisible : des milliards de tonnes de carbone.",
    texte: "En 2017, des scientifiques ont révélé dans la revue Nature que la Cuvette centrale (RDC et Congo-Brazzaville) abrite le plus grand complexe de tourbières tropicales connu : environ 145 000 km² qui stockent quelque 30 milliards de tonnes de carbone. Si on les détruisait, ce carbone partirait dans l'atmosphère. Les protéger, c'est protéger le climat de la planète entière.",
    enfants: "Sous la boue des marais du Congo, il y a une sorte d'éponge géante qui garde le carbone et aide à protéger le climat de la Terre.",
    evts: [], refs: ["dargie2017", "ofac2022"], q: "Tourbières Cuvette centrale Congo" }
];

/* Parcs nationaux et aires protégées (pour la carte « Patrimoine ») */
window.PARCS = [
  { nom: "Parc national des Virunga", c: [-0.9, 29.5], date: "1925 · UNESCO 1979" },
  { nom: "Parc national de la Garamba", c: [4.1, 29.4], date: "1938 · UNESCO 1980" },
  { nom: "Parc national de Kahuzi-Biega", c: [-2.3, 28.75], date: "1970 · UNESCO 1980" },
  { nom: "Parc national de la Salonga", c: [-2.0, 21.0], date: "1970 · UNESCO 1984" },
  { nom: "Réserve de faune à okapis", c: [1.4, 28.6], date: "1992 · UNESCO 1996" },
  { nom: "Parc national de l'Upemba", c: [-9.0, 26.6], date: "1939" },
  { nom: "Parc national de la Maïko", c: [-0.6, 27.6], date: "1970" },
  { nom: "Parc national de Kundelungu", c: [-10.4, 28.0], date: "1970" }
];

/* Références complémentaires pour le patrimoine et la nature */
(function (R, L) {
  R.unesco_whc = "UNESCO, Centre du patrimoine mondial. Liste du patrimoine mondial : Parc national des Virunga (1979), Parc national de la Garamba (1980), Parc national de Kahuzi-Biega (1980), Parc national de la Salonga (1984), Réserve de faune à okapis (1996) ; Mbanza Kongo, vestiges de la capitale de l'ancien royaume du Kongo (2017). whc.unesco.org.";
  R.usgs2025 = "U.S. Geological Survey. Mineral Commodity Summaries 2025 (cobalt, cuivre, tantale, lithium, diamants industriels). Reston (Virginie) : USGS, 2025.";
  R.dargie2017 = "Dargie, Greta C. et al. « Age, extent and carbon storage of the central Congo Basin peatland complex ». Nature, vol. 542, 2017, p. 86-90.";
  R.kingdon1997 = "Kingdon, Jonathan. The Kingdon Field Guide to African Mammals. Londres : Academic Press, 1997.";
  R.chapin1936 = "Chapin, James P. « A new peacock-like bird from the Belgian Congo ». Revue de zoologie et de botanique africaines, vol. 29, 1936.";
  R.languy2009 = "Languy, Marc et de Merode, Emmanuel (dir.). Virunga : The Survival of Africa's First National Park. Tielt : Lannoo, 2009.";
  R.macgaffey1993 = "MacGaffey, Wyatt et Harris, Michael D. Astonishment and Power : Kongo Minkisi and the Art of Renée Stout. Washington : Smithsonian Institution Press, 1993.";
  R.cornet1982 = "Cornet, Joseph. Art royal kuba. Milan : Edizioni Sipiel, 1982.";
  R.bastin1982 = "Bastin, Marie-Louise. La sculpture tshokwe. Meudon : Alain et Françoise Chaffin, 1982.";
  R.nenquin1963 = "Nenquin, Jacques. Excavations at Sanga, 1957. The Protohistoric Necropolis. Tervuren : Musée royal de l'Afrique centrale, 1963.";
  R.vanbeurden2015 = "Van Beurden, Sarah. Authentically African : Arts and the Transnational Politics of Congolese Culture. Athens : Ohio University Press, 2015.";
  R.deboeck2004 = "De Boeck, Filip et Plissart, Marie-Françoise. Kinshasa. Récits de la ville invisible. Bruxelles : La Renaissance du Livre / Ludion, 2004.";
  R.alsdorf2016 = "Alsdorf, Douglas et al. « Opportunities for hydrologic research in the Congo Basin ». Reviews of Geophysics, vol. 54, 2016.";
  R.tazieff1975 = "Tazieff, Haroun. Niragongo ou le volcan interdit. Paris : Flammarion, 1975.";
  R.ofac2022 = "Observatoire des forêts d'Afrique centrale (OFAC). Les forêts du bassin du Congo : état des forêts 2021. Bogor : CIFOR, 2022.";
  L.unesco_whc = "https://whc.unesco.org/fr/etatsparties/cd";
  L.dargie2017 = "https://doi.org/10.1038/nature21048";
  L.usgs2025 = "https://www.usgs.gov/centers/national-minerals-information-center/mineral-commodity-summaries";
})(window.REFERENCES, window.REFERENCES_LIENS);

/* ==========================================================================
   TOURISME — sites à visiter, province par province (carte cliquable)
   type : parc (nature et parcs), faune, culture (culture et histoire),
          ville (villes et fêtes), eau (fleuve, lacs, plages, chutes)
   ========================================================================== */
window.TYPES_TOURISME = {
  parc: { nom: "Parcs et nature", icone: "🌳", couleur: "#2E7D32" },
  faune: { nom: "Rencontres avec la faune", icone: "🦍", couleur: "#6D4C41" },
  culture: { nom: "Culture et mémoire", icone: "🏛️", couleur: "#7B1FA2" },
  ville: { nom: "Villes, musique et fêtes", icone: "🎶", couleur: "#C62828" },
  eau: { nom: "Fleuve, lacs, chutes et plages", icone: "🌊", couleur: "#1565C0" }
};
window.SITES = [
  { id: "lola-ya-bonobo", nom: "Lola ya Bonobo, le sanctuaire des bonobos", type: "faune", prov: "kinshasa", lieu: "Petites chutes de la Lukaya, Mont-Ngafula (Kinshasa)", c: [-4.49, 15.25], illus: "bonobo", wiki: "fr:Lola ya Bonobo;en:Lola ya Bonobo",
    texte: "À moins d'une heure du centre de Kinshasa, ce sanctuaire accueille de jeunes bonobos orphelins sauvés du braconnage, avant de les relâcher dans la forêt. On y découvre de près notre plus proche cousin, qui ne vit qu'au Congo.", yt: "Lola ya Bonobo Kinshasa" },
  { id: "kinshasa-memoire", nom: "Kinshasa, parcours de mémoire", type: "culture", prov: "kinshasa", lieu: "Limete, Gombe, Lingwala (Kinshasa)", c: [-4.33, 15.31], illus: "lumumba", wiki: "fr:Kinshasa;en:Kinshasa",
    texte: "Statue et mausolée de Lumumba à l'Échangeur, tour de l'Échangeur, Palais de la Nation où fut proclamée l'indépendance, Musée national, Stade des Martyrs, Académie des Beaux-Arts : une journée pour traverser toute l'histoire du pays.", yt: "Kinshasa visite monuments" },
  { id: "kinshasa-rumba", nom: "Kinshasa la nuit : Matonge et la rumba", type: "ville", prov: "kinshasa", lieu: "Matonge (Kalamu), Kinshasa", c: [-4.34, 15.32], illus: "rumba", wiki: "fr:Rumba congolaise;en:Congolese rumba",
    texte: "Kinshasa est la capitale mondiale de la rumba, inscrite au patrimoine de l'humanité par l'UNESCO. Bars dansants, orchestres en live, élégance des « sapeurs » : la ville la plus francophone du monde ne dort jamais.", yt: "Kinshasa nuit rumba Matonge" },
  { id: "kisantu", nom: "Le jardin botanique de Kisantu", type: "parc", prov: "kongo-central", lieu: "Kisantu (Inkisi), Kongo-Central", c: [-5.13, 15.08], illus: "foret", wiki: "fr:Jardin botanique de Kisantu;en:Kisantu Botanical Garden",
    texte: "Fondé vers 1900, c'est l'un des plus anciens et des plus beaux jardins botaniques d'Afrique centrale : allées d'arbres géants, orchidées, plantes médicinales, au bord de la rivière Inkisi.", yt: "jardin botanique Kisantu" },
  { id: "zongo", nom: "Les chutes de la Zongo", type: "eau", prov: "kongo-central", lieu: "Rivière Inkisi, Kongo-Central", c: [-4.78, 14.91], illus: "chutes", wiki: "fr:Chutes de Zongo;en:Zongo Falls",
    texte: "Un rideau d'eau puissant au milieu de la forêt, à quelques heures de route de Kinshasa : baignade, pique-nique et randonnée pour les familles.", yt: "chutes de Zongo RDC" },
  { id: "mbanza-ngungu", nom: "Les grottes de Mbanza-Ngungu", type: "parc", prov: "kongo-central", lieu: "Mbanza-Ngungu, Kongo-Central", c: [-5.25, 14.86], illus: "grotte", wiki: "fr:Mbanza-Ngungu;en:Mbanza-Ngungu",
    texte: "Dans les collines calcaires du Kongo-Central, des grottes aux concrétions spectaculaires se visitent à la lampe. La ville, l'ancienne Thysville, garde aussi le souvenir de la prison où Lumumba fut détenu en 1960-1961.", yt: "grottes Mbanza-Ngungu" },
  { id: "matadi", nom: "Matadi, le pont Maréchal et les pierres de Diogo Cão", type: "culture", prov: "kongo-central", lieu: "Matadi, Kongo-Central", c: [-5.82, 13.46], illus: "fleuve", wiki: "fr:Matadi;en:Matadi",
    texte: "Port du fleuve, ville bâtie sur la roche, Matadi offre le majestueux pont suspendu sur le fleuve, la gare du chemin de fer de 1898 et, non loin, les inscriptions gravées en 1485 par les navigateurs portugais près des chutes de Yelala.", yt: "Matadi pont Maréchal" },
  { id: "muanda", nom: "Muanda : plages et Parc marin des Mangroves", type: "eau", prov: "kongo-central", lieu: "Muanda et Banana, côte atlantique", c: [-5.93, 12.35], illus: "plage", wiki: "fr:Parc marin des Mangroves;en:Mangroves National Park",
    texte: "Les quelque 40 kilomètres de côte du Congo ! Plages de sable, embouchure du fleuve à Banana, et le Parc marin des Mangroves où vivent des lamantins et nichent des tortues marines.", yt: "Muanda plage Parc marin des Mangroves" },
  { id: "nkamba-site", nom: "Nkamba, ville sainte kimbanguiste", type: "culture", prov: "kongo-central", lieu: "Nkamba, Kongo-Central", c: [-5.4, 14.75], illus: "mausolee", wiki: "fr:Nkamba;en:Nkamba",
    texte: "Lieu de pèlerinage où reposent Simon Kimbangu et sa famille. Le site, ses bassins et son temple accueillent des foules immenses lors des grandes fêtes religieuses.", yt: "Nkamba Nouvelle Jérusalem" },
  { id: "inga-site", nom: "Les barrages d'Inga", type: "eau", prov: "kongo-central", lieu: "Inga, près de Matadi", c: [-5.52, 13.62], illus: "inga", wiki: "fr:Barrages d'Inga;en:Inga dams",
    texte: "Le spectacle des rapides du fleuve et des barrages Inga I et II : l'un des plus grands potentiels hydroélectriques du monde. Visites sur autorisation.", yt: "barrage Inga fleuve Congo" },
  { id: "virunga", nom: "Parc national des Virunga : gorilles et volcans", type: "parc", prov: "nord-kivu", lieu: "Rumangabo, Bukima (Rutshuru), Nord-Kivu", c: [-1.37, 29.43], illus: "gorille", wiki: "fr:Parc national des Virunga;en:Virunga National Park",
    texte: "Le premier parc national d'Afrique (1925), patrimoine mondial : gorilles de montagne, savanes à éléphants et hippopotames, volcans, glaciers du Rwenzori. Un des lieux les plus extraordinaires de la planète.", yt: "Virunga National Park gorilles" },
  { id: "nyiragongo-site", nom: "L'ascension du Nyiragongo", type: "parc", prov: "nord-kivu", lieu: "Kibati, près de Goma", c: [-1.52, 29.25], illus: "volcan", wiki: "fr:Nyiragongo;en:Mount Nyiragongo",
    texte: "Une montée de plusieurs heures, une nuit au sommet, et sous vos pieds le plus grand lac de lave du monde, rougeoyant dans l'obscurité. Une expérience inoubliable.", yt: "Nyiragongo ascension lac de lave" },
  { id: "goma-kivu", nom: "Goma et le lac Kivu", type: "eau", prov: "nord-kivu", lieu: "Goma, Nord-Kivu", c: [-1.68, 29.22], illus: "lac", wiki: "fr:Lac Kivu;en:Lake Kivu",
    texte: "Un des plus beaux lacs d'Afrique, entouré de collines et de volcans : promenades en bateau, plages de sable noir volcanique, poissons frais et cafés du Kivu.", yt: "Goma lac Kivu" },
  { id: "rwenzori-site", nom: "Le Rwenzori, trek vers les glaciers", type: "parc", prov: "nord-kivu", lieu: "Mutwanga (Beni), Nord-Kivu", c: [0.33, 29.75], illus: "rwenzori", wiki: "fr:Rwenzori;en:Rwenzori Mountains",
    texte: "Des forêts de bruyères géantes et de séneçons jusqu'aux neiges du pic Marguerite (5 109 m) : les « montagnes de la Lune » se découvrent en plusieurs jours de marche.", yt: "Rwenzori Congo trek" },
  { id: "ishango-site", nom: "Ishango et le lac Édouard", type: "culture", prov: "nord-kivu", lieu: "Ishango, Nord-Kivu", c: [-0.12, 29.6], illus: "ishango", wiki: "fr:Ishango;en:Ishango",
    texte: "Là où le lac Édouard donne naissance à la Semliki, au milieu des hippopotames, fut découvert l'os d'Ishango, peut-être le plus ancien témoignage du calcul humain.", yt: "lac Édouard Ishango hippopotames" },
  { id: "kahuzi", nom: "Parc national de Kahuzi-Biega", type: "faune", prov: "sud-kivu", lieu: "Tshivanga, près de Bukavu", c: [-2.31, 28.76], illus: "gorille", wiki: "fr:Parc national de Kahuzi-Biega;en:Kahuzi-Biega National Park",
    texte: "Le royaume du gorille de Grauer, le plus grand gorille du monde, qui n'existe qu'au Congo. Randonnées en forêt de montagne, patrimoine mondial depuis 1980.", yt: "Kahuzi-Biega gorilles de Grauer" },
  { id: "bukavu-idjwi", nom: "Bukavu et l'île d'Idjwi", type: "eau", prov: "sud-kivu", lieu: "Bukavu, Idjwi, Sud-Kivu", c: [-2.5, 28.86], illus: "lac", wiki: "fr:Idjwi;en:Idjwi",
    texte: "Bukavu s'étend sur des presqu'îles comme les doigts d'une main posée sur le lac Kivu, avec ses villas Art déco. En face, Idjwi, la plus grande île du lac, et ses plantations d'ananas et de café.", yt: "Bukavu lac Kivu Idjwi" },
  { id: "epulu", nom: "Epulu, la Réserve de faune à okapis", type: "faune", prov: "ituri", lieu: "Epulu, Ituri", c: [1.39, 28.58], illus: "okapi", wiki: "fr:Réserve de faune à okapis;en:Okapi Wildlife Reserve",
    texte: "Au cœur de la forêt de l'Ituri, la station d'Epulu étudie et protège l'okapi. Les peuples mbuti, gardiens de la forêt, y partagent leur connaissance des plantes et des animaux.", yt: "Okapi Wildlife Reserve Epulu" },
  { id: "garamba-site", nom: "Parc national de la Garamba", type: "parc", prov: "haut-uele", lieu: "Nagero, Haut-Uele", c: [4.1, 29.4], illus: "elephant", wiki: "fr:Parc national de la Garamba;en:Garamba National Park",
    texte: "Savanes et forêts-galeries, éléphants, girafes du Kordofan et buffles : l'un des plus anciens parcs d'Afrique (1938), patrimoine mondial. Non loin, Gangala-na-Bodio fut une célèbre station de domestication d'éléphants africains.", yt: "Garamba National Park" },
  { id: "mangbetu-site", nom: "Pays mangbetu : arts et palais", type: "culture", prov: "haut-uele", lieu: "Isiro, Rungu, Haut-Uele", c: [2.77, 27.62], illus: "harpe", wiki: "fr:Mangbetu;en:Mangbetu people",
    texte: "Les Mangbetu sont célèbres pour leurs harpes, leurs sculptures, leurs coiffures et leurs maisons décorées. Une région à découvrir pour les amoureux des arts africains.", yt: "Mangbetu culture art" },
  { id: "kisangani-site", nom: "Kisangani, les chutes Boyoma et les pêcheurs wagenia", type: "eau", prov: "tshopo", lieu: "Kisangani, Tshopo", c: [0.5, 25.2], illus: "chutes", wiki: "fr:Chutes Boyoma;en:Boyoma Falls",
    texte: "Au bout de la grande navigation du fleuve, les pêcheurs wagenia pêchent dans les rapides avec de grandes nasses suspendues à des échafaudages de perches : un savoir-faire unique au monde.", yt: "Wagenia pêcheurs Kisangani" },
  { id: "yangambi", nom: "Yangambi, la forêt laboratoire", type: "parc", prov: "tshopo", lieu: "Yangambi, Tshopo", c: [0.77, 24.45], illus: "foret", wiki: "fr:Yangambi;en:Yangambi",
    texte: "Réserve de biosphère de l'UNESCO et ancien grand centre de recherche agronomique, Yangambi abrite une tour de mesure du climat au-dessus de la canopée et des herbiers précieux.", yt: "Yangambi forêt recherche" },
  { id: "eala", nom: "Le jardin botanique d'Eala", type: "parc", prov: "equateur", lieu: "Eala, près de Mbandaka", c: [0.06, 18.32], illus: "foret", wiki: "fr:Jardin botanique d'Eala;en:Eala Botanical Garden",
    texte: "Créé en 1900 sur l'équateur, au bord de la Ruki, ce jardin rassemble des milliers d'espèces de la forêt congolaise. Mbandaka est la ville où le fleuve croise l'équateur.", yt: "jardin botanique Eala Mbandaka" },
  { id: "salonga-site", nom: "Parc national de la Salonga", type: "faune", prov: "tshuapa", lieu: "Monkoto, Tshuapa", c: [-2.0, 21.0], illus: "bonobo", wiki: "fr:Parc national de la Salonga;en:Salonga National Park",
    texte: "Le plus grand parc de forêt tropicale d'Afrique, accessible surtout par les rivières : bonobos, éléphants de forêt, paons du Congo. Une aventure pour les vrais explorateurs.", yt: "Salonga National Park bonobos" },
  { id: "mushenge", nom: "Nsheng (Mushenge), capitale du royaume Kuba", type: "culture", prov: "kasai", lieu: "Mushenge, Kasaï", c: [-4.6, 21.6], illus: "kuba", wiki: "fr:Royaume Kuba;en:Kuba Kingdom",
    texte: "Le palais du nyim (roi) des Kuba, les danses masquées, les célèbres velours de raphia : un royaume vivant, où les traditions de cour se transmettent depuis le XVIIe siècle.", yt: "royaume Kuba Mushenge" },
  { id: "munkamba", nom: "Le lac Munkamba", type: "eau", prov: "kasai-central", lieu: "Près de Kananga, Kasaï-Central", c: [-5.75, 23.05], illus: "lac", wiki: "fr:Lac Munkamba;en:Lake Munkamba",
    texte: "Un lac aux eaux calmes entouré de savane, lieu de détente prisé des habitants de Kananga et de Mbuji-Mayi (position approximative).", yt: "lac Munkamba Kasaï" },
  { id: "lubumbashi-site", nom: "Lubumbashi, ville du cuivre", type: "ville", prov: "haut-katanga", lieu: "Lubumbashi, Haut-Katanga", c: [-11.66, 27.48], illus: "musee", wiki: "fr:Lubumbashi;en:Lubumbashi",
    texte: "Le Musée national de Lubumbashi et ses collections archéologiques, le grand terril des mines, la cathédrale, le zoo, et la ferveur du TP Mazembe, l'un des plus grands clubs de football d'Afrique.", yt: "Lubumbashi ville visite" },
  { id: "lofoi", nom: "Kundelungu et les chutes de la Lofoi", type: "eau", prov: "haut-katanga", lieu: "Parc national de Kundelungu, Haut-Katanga", c: [-10.05, 27.65], illus: "chutes", wiki: "fr:Chutes de la Lofoi;en:Lofoi Falls",
    texte: "Sur le haut plateau de Kundelungu, la rivière Lofoi plonge de plus de 300 mètres : l'une des plus hautes chutes d'Afrique (position approximative).", yt: "chutes de la Lofoi Kundelungu" },
  { id: "upemba-site", nom: "Parc de l'Upemba et la nécropole de Sanga", type: "culture", prov: "haut-lomami", lieu: "Lac Kisale, Haut-Lomami", c: [-8.35, 26.45], illus: "croisette", wiki: "fr:Parc national de l'Upemba;en:Upemba National Park",
    texte: "Lacs, marais et savanes du parc de l'Upemba (1939), et, au bord du lac Kisale, le site archéologique de Sanga, où dorment les ancêtres de l'empire Luba avec leurs croisettes de cuivre.", yt: "Upemba National Park" },
  { id: "kalemie-site", nom: "Kalemie et le lac Tanganyika", type: "eau", prov: "tanganyika", lieu: "Kalemie, Tanganyika", c: [-5.94, 29.19], illus: "hydravion", wiki: "fr:Kalemie;en:Kalemie",
    texte: "Le plus long lac d'eau douce du monde, aux eaux transparentes peuplées de centaines d'espèces de poissons cichlidés. Kalemie, l'ancienne Albertville, fut la base des hydravions de 1916.", yt: "Kalemie lac Tanganyika" },
  { id: "gbadolite-site", nom: "Gbadolite, les palais de Mobutu", type: "culture", prov: "nord-ubangi", lieu: "Gbadolite, Nord-Ubangi", c: [4.28, 21.0], illus: "gbadolite", wiki: "fr:Gbadolite;en:Gbadolite",
    texte: "Les ruines des palais du « Versailles de la jungle » racontent la démesure du Zaïre de Mobutu, au bord de l'Ubangi. Un lieu d'histoire pour réfléchir au pouvoir.", yt: "Gbadolite palais Mobutu ruines" }
];

/* Visages et cultures du Congo (photos Wikipédia) */
window.VISAGES = [
  { titre: "La Sape, l'élégance congolaise", texte: "Les « sapeurs » de Kinshasa et de Brazzaville font de l'élégance un art de vivre et une fierté.", wiki: "fr:Société des ambianceurs et des personnes élégantes;en:La Sape", illus: "rumba" },
  { titre: "Les pêcheurs wagenia", texte: "À Kisangani, un savoir-faire transmis de génération en génération dans les rapides du fleuve.", wiki: "fr:Wagenia;en:Wagenia", illus: "chutes" },
  { titre: "Les tisserands kuba", texte: "Les velours de raphia du Kasaï, aux motifs géométriques admirés par les plus grands peintres.", wiki: "fr:Kuba (peuple);en:Kuba people", illus: "kuba" },
  { titre: "Les peuples de la forêt", texte: "Batwa et Mbuti, premiers habitants et gardiens de la forêt, dont les droits sont protégés par la loi de 2022.", wiki: "fr:Mbuti;en:Mbuti people", illus: "foret" },
  { titre: "La rumba et ses géants", texte: "Franco, Tabu Ley Rochereau, Papa Wemba, Koffi Olomide, Fally Ipupa… la voix du Congo dans le monde.", wiki: "fr:Papa Wemba;en:Papa Wemba", illus: "rumba" },
  { titre: "Les Léopards", texte: "Champions d'Afrique 1968 et 1974, premiers d'Afrique subsaharienne en Coupe du monde, de retour au Mondial en 2026.", wiki: "fr:Équipe de république démocratique du Congo de football;en:DR Congo national football team", illus: "stade" }
];

/* Richesses du sous-sol, de l'énergie et de l'agriculture (carte) */
window.RESSOURCES = [
  { id: "cobalt", nom: "Cobalt", emoji: "🔋", couleur: "#1565C0", lieux: [[-10.72, 25.47, "Kolwezi"], [-10.98, 26.73, "Likasi"]], prov: "lualaba", texte: "Indispensable aux batteries des téléphones et des voitures électriques. La RDC en produit environ les trois quarts du total mondial (USGS).", refs: ["usgs2025"] },
  { id: "cuivre", nom: "Cuivre", emoji: "🟠", couleur: "#BF360C", lieux: [[-11.66, 27.48, "Lubumbashi"], [-10.72, 25.47, "Kolwezi"], [-10.83, 25.27, "Kamoa-Kakula"]], prov: "haut-katanga", texte: "Exploité depuis plus de mille ans (croisettes), le cuivre du Katanga place la RDC parmi les tout premiers producteurs mondiaux.", refs: ["usgs2025", "demaret1985"] },
  { id: "coltan", nom: "Coltan (tantale) et étain", emoji: "📱", couleur: "#455A64", lieux: [[-1.6, 28.98, "Rubaya (Masisi)"], [-1.0, 28.0, "Bisie (Walikale)"], [-7.3, 27.42, "Manono"]], prov: "nord-kivu", texte: "Le tantale du coltan est présent dans presque tous les appareils électroniques. Ces « minerais de conflit » ont financé des groupes armés : la traçabilité est un enjeu majeur.", refs: ["usgs2025", "onu2001", "experts_onu"] },
  { id: "or", nom: "Or", emoji: "🥇", couleur: "#F9A825", lieux: [[3.12, 29.6, "Kibali (Haut-Uele)"], [1.95, 30.05, "Kilo-Moto (Ituri)"], [-2.9, 28.7, "Twangiza (Sud-Kivu)"]], prov: "haut-uele", texte: "Exploité à Kilo-Moto depuis 1905, l'or congolais est aussi extrait par des centaines de milliers de creuseurs artisanaux, souvent dans des conditions dangereuses.", refs: ["usgs2025", "experts_onu"] },
  { id: "diamant", nom: "Diamants", emoji: "💎", couleur: "#00ACC1", lieux: [[-6.13, 23.6, "Mbuji-Mayi"], [-6.42, 20.8, "Tshikapa"]], prov: "kasai-oriental", texte: "Le Kasaï est l'une des grandes régions diamantifères du monde, surtout pour les diamants industriels.", refs: ["usgs2025"] },
  { id: "lithium", nom: "Lithium", emoji: "⚡", couleur: "#7CB342", lieux: [[-7.3, 27.42, "Manono"]], prov: "tanganyika", texte: "Manono abrite l'un des plus grands gisements de lithium en roche dure connus au monde : une richesse stratégique pour la transition énergétique.", refs: ["usgs2025"] },
  { id: "uranium", nom: "Uranium (historique)", emoji: "☢️", couleur: "#6A1B9A", lieux: [[-11.05, 26.6, "Shinkolobwe"]], prov: "haut-katanga", texte: "L'uranium de Shinkolobwe a servi au projet Manhattan (1942-1945). La mine est officiellement fermée.", refs: ["williams2016"] },
  { id: "zinc", nom: "Zinc, germanium, manganèse", emoji: "⚙️", couleur: "#757575", lieux: [[-11.77, 27.25, "Kipushi"], [-10.68, 23.2, "Kisenge"]], prov: "haut-katanga", texte: "Le Katanga possède aussi du zinc (Kipushi), du germanium et du manganèse (Kisenge), utilisés dans l'industrie et l'électronique.", refs: ["usgs2025"] },
  { id: "petrole", nom: "Pétrole et gaz", emoji: "🛢️", couleur: "#212121", lieux: [[-5.93, 12.35, "Muanda (pétrole)"], [-2.0, 29.1, "Lac Kivu (méthane)"]], prov: "kongo-central", texte: "Le pétrole est exploité au large de Muanda. Le lac Kivu contient d'énormes quantités de méthane dissous, qui peuvent produire de l'électricité… à condition d'être extraites prudemment.", refs: ["alsdorf2016"] },
  { id: "hydro", nom: "Énergie hydroélectrique", emoji: "💧", couleur: "#0277BD", lieux: [[-5.52, 13.62, "Inga"], [-2.65, 29.0, "Ruzizi"]], prov: "kongo-central", texte: "On estime souvent le potentiel hydroélectrique du pays à environ 100 000 mégawatts, dont près de 40 000 sur le seul site d'Inga.", refs: ["alsdorf2016"] },
  { id: "foret-bois", nom: "Forêts et tourbières", emoji: "🌳", couleur: "#2E7D32", lieux: [[-0.5, 23.5, "Cuvette centrale"], [-1.0, 18.0, "Tourbières"]], prov: "tshopo", texte: "Environ 60 % de la forêt du bassin du Congo et le plus grand complexe de tourbières tropicales connu : un trésor pour le climat mondial.", refs: ["ofac2022", "dargie2017"] },
  { id: "agriculture", nom: "Terres et cultures", emoji: "☕", couleur: "#795548", lieux: [[-2.0, 28.9, "Café arabica du Kivu"], [0.49, 29.47, "Cacao de Beni"], [-4.95, 18.8, "Palmiers à huile (Kwilu)"]], prov: "sud-kivu", texte: "On cite souvent le chiffre de 80 millions d'hectares de terres arables. Café du Kivu, cacao, huile de palme, manioc : le Congo pourrait nourrir une grande partie de l'Afrique.", refs: ["ndaywel2008"] },
  { id: "eau-douce", nom: "Eau douce", emoji: "🌊", couleur: "#0288D1", lieux: [[0.05, 18.26, "Fleuve Congo"], [-6.0, 29.5, "Lac Tanganyika"]], prov: "equateur", texte: "Avec son fleuve, ses rivières et ses grands lacs, la RDC détient une part considérable des eaux douces de surface de l'Afrique.", refs: ["alsdorf2016"] }
];
