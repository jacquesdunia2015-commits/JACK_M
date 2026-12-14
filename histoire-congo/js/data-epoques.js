/* ==========================================================================
   KONGO MUNTU — Les grandes époques et les événements de l'histoire du Congo
   Chaque événement possède :
     id, epoque, annee (pour le tri), date (affichée), titre, icone, lieu,
     resume (une phrase), recit (paragraphes), enfants (version primaire),
     pourquoi (pourquoi c'est important), saviez (le saviez-vous ?),
     debat (facultatif : ce que les historiens discutent encore), liens (ids)
   ========================================================================== */

window.EPOQUES = [
  {
    id: "origines", num: 1, icone: "🦴", couleur: "#C8873A",
    titre: "Aux origines de l'humanité",
    periode: "Il y a 300 000 ans – 3000 av. J.-C.",
    accroche: "Bien avant les rois, bien avant les empires, notre terre portait déjà des femmes et des hommes qui inventaient, comptaient et pêchaient.",
    professeur: [
      "Mes chers élèves, mes chers lecteurs du monde entier : l'histoire du Congo ne commence pas avec l'arrivée des Européens, ni même avec les premiers rois. Elle commence il y a des centaines de milliers d'années, dans la vallée de la Semliki, au bord du lac Édouard, dans les grottes de l'Ituri, sur les plateaux du Katanga.",
      "Les archéologues, ces détectives du passé, ont retrouvé sur notre sol des outils taillés dans la pierre, des harpons en os parmi les plus anciens du monde, et un petit os gravé qui fait réfléchir les mathématiciens : l'os d'Ishango. Ces objets nous disent une chose simple et fière : l'intelligence humaine a fleuri ici très tôt.",
      "Les premiers habitants connus de la grande forêt sont les ancêtres des peuples que l'on appelle aujourd'hui Batwa, Mbuti, Efe ou Aka. Ils sont les aînés de la nation congolaise. Leur savoir sur les plantes, les animaux et la forêt est un trésor que le monde entier commence seulement à reconnaître."
    ],
    enfants: "Il y a très, très longtemps, bien avant les voitures, les téléphones et même l'écriture, des gens vivaient déjà au Congo. Ils fabriquaient des outils en pierre, pêchaient avec des harpons en os et comptaient en faisant des petits traits sur des os !",
    retenir: [
      "Le Congo est habité depuis des centaines de milliers d'années.",
      "Les harpons de Katanda (environ 90 000 ans) comptent parmi les plus anciens outils en os du monde.",
      "L'os d'Ishango (environ 20 000 ans) porte des encoches que certains chercheurs lisent comme un système de comptage.",
      "Les peuples autochtones de la forêt (Batwa, Mbuti…) sont les premiers habitants connus."
    ]
  },
  {
    id: "bantous", num: 2, icone: "🔥", couleur: "#B5522B",
    titre: "Les grandes migrations et l'âge du fer",
    periode: "3000 av. J.-C. – 1000 apr. J.-C.",
    accroche: "Des agriculteurs, des potiers et des forgerons traversent la plus grande forêt d'Afrique et donnent naissance à la mosaïque des peuples congolais.",
    professeur: [
      "D'où viennent les peuples du Congo ? Voici l'une des plus belles aventures humaines. Il y a environ cinq mille ans, dans la région qui se trouve aujourd'hui à la frontière du Nigeria et du Cameroun, vivaient des communautés qui parlaient une langue ancêtre : le proto-bantou.",
      "Pendant des siècles, génération après génération, ces communautés se sont déplacées lentement vers le sud et vers l'est. Pas en une seule marche, mais village après village, rivière après rivière. Elles ont emporté leurs langues, leurs techniques de poterie, l'agriculture de l'igname et du palmier à huile, puis, plus tard, le secret du fer.",
      "Elles ont rencontré les peuples autochtones de la forêt, échangé avec eux, appris d'eux. Au nord et au nord-est, d'autres familles de peuples — oubanguiens, soudanais centraux, nilotiques — sont arrivées par d'autres chemins. C'est de ce grand mélange qu'est née la richesse du Congo : plus de 200 langues, plus de 250 groupes ethniques, mais un seul pays.",
      "Et avant la naissance de Jésus-Christ ? Au moment où Rome bâtissait son empire, nos ancêtres fondaient des villages au bord des fleuves, fabriquaient des poteries décorées (la tradition d'Imbonga, vers 400 av. J.-C.) et commençaient à travailler le fer. Ils n'écrivaient pas avec des lettres : ils gardaient leur histoire dans la mémoire, les chants, les proverbes et les généalogies."
    ],
    enfants: "Il y a 5 000 ans, des familles ont commencé un très long voyage. Elles marchaient un peu, construisaient un village, plantaient des champs, puis leurs enfants allaient un peu plus loin. Elles parlaient des langues de la même famille : les langues bantoues. Le lingala, le kikongo, le tshiluba et le swahili sont des langues bantoues !",
    retenir: [
      "Les langues bantoues viennent de la région Nigeria–Cameroun, il y a environ 5 000 ans.",
      "Leur expansion s'est faite lentement, sur des milliers d'années.",
      "Le fer est travaillé dans la région des Grands Lacs dès le milieu du Ier millénaire av. J.-C.",
      "Lingala, kikongo, tshiluba et swahili sont des langues bantoues : les quatre langues nationales de la RDC.",
      "La civilisation de l'Upemba (Sanga) prépare la naissance du royaume Luba."
    ]
  },
  {
    id: "royaumes", num: 3, icone: "👑", couleur: "#D4A017",
    titre: "Le temps des royaumes et des empires",
    periode: "XIIIᵉ siècle – 1880",
    accroche: "Rois, reines, diplomates et artistes : le Congo précolonial était un monde organisé, riche et puissant.",
    professeur: [
      "Il faut le dire haut et fort, car on l'a longtemps caché : avant la colonisation, le Congo n'était pas un « vide ». C'était un monde de royaumes organisés, avec des capitales, des impôts, des ambassadeurs, des tribunaux, des monnaies et des œuvres d'art que les plus grands musées du monde exposent aujourd'hui.",
      "Le royaume Kongo échangeait des ambassadeurs avec le Portugal et avec le pape à Rome. Le royaume Luba gardait son histoire sur des planches de mémoire appelées lukasa. L'empire Lunda contrôlait un territoire immense du Kasaï à la Zambie. Le royaume Kuba produisait des tissus de raphia si beaux qu'ils ont inspiré des artistes européens du XXᵉ siècle.",
      "Mais cette époque est aussi celle d'une immense blessure : la traite des esclaves. Par l'Atlantique d'abord, puis par l'océan Indien et les routes arabo-swahilies au XIXᵉ siècle, des millions d'Africains de notre région ont été arrachés à leur terre. Des rois ont résisté, comme Afonso Iᵉʳ du Kongo, qui écrivait dès 1526 au roi du Portugal pour dénoncer ce commerce."
    ],
    enfants: "Avant l'arrivée des Belges, le Congo avait des rois et des reines ! Ils avaient des palais, des conseillers, des soldats et des artistes. Le roi du Kongo envoyait même des messagers jusqu'en Europe, chez le pape.",
    retenir: [
      "Royaume Kongo (fin XIVᵉ s.), capitale Mbanza Kongo.",
      "Royaume Luba (XVIᵉ s.) et Empire Lunda (XVIIᵉ s.) dans le sud de la savane.",
      "Royaume Kuba (XVIIᵉ s.), célèbre pour ses arts.",
      "La traite atlantique a déporté environ 5,7 millions de personnes depuis l'Afrique centrale de l'Ouest.",
      "Afonso Iᵉʳ, Kimpa Vita, Msiri : des figures de souveraineté et de résistance."
    ]
  },
  {
    id: "conquete", num: 4, icone: "🧭", couleur: "#6E7F80",
    titre: "Les explorateurs et le partage de l'Afrique",
    periode: "1870 – 1885",
    accroche: "Un roi européen rêve d'une colonie. Des puissances se partagent l'Afrique autour d'une table… sans aucun Africain.",
    professeur: [
      "Au XIXᵉ siècle, l'Europe industrielle a faim : faim de matières premières, de marchés, de prestige. Un homme, Léopold II, roi des Belges, veut à tout prix une colonie. Il la cache derrière de beaux mots : « science », « civilisation », « lutte contre l'esclavage ».",
      "Il engage l'explorateur Henry Morton Stanley qui, entre 1879 et 1884, fait signer à des centaines de chefs congolais des « traités » qu'ils ne pouvaient pas lire, rédigés dans une langue étrangère, et qui cédaient en réalité leurs terres.",
      "Puis, à la Conférence de Berlin (1884-1885), quatorze puissances se réunissent pour fixer les règles du partage de l'Afrique. Aucun Africain n'y est invité. Le 1ᵉʳ août 1885, Léopold II notifie la naissance de l'« État indépendant du Congo » : un territoire de 2,3 millions de km², 80 fois la Belgique, devenu la propriété personnelle d'un seul homme."
    ],
    enfants: "Un roi d'Europe, Léopold II, voulait le Congo pour lui tout seul. Il a envoyé un explorateur, Stanley, faire signer des papiers aux chefs congolais. Mais ces papiers étaient écrits dans une langue qu'ils ne comprenaient pas. C'était une tromperie.",
    retenir: [
      "1876 : Conférence géographique de Bruxelles, création de l'Association internationale africaine.",
      "1879-1884 : Stanley fait signer des « traités » au nom de Léopold II.",
      "1884-1885 : Conférence de Berlin, sans aucun représentant africain.",
      "1885 : naissance de l'État indépendant du Congo, propriété privée de Léopold II."
    ]
  },
  {
    id: "eic", num: 5, icone: "⛓️", couleur: "#7A1F1F",
    titre: "L'État indépendant du Congo : le temps de la terreur",
    periode: "1885 – 1908",
    accroche: "Le caoutchouc rouge, les mains coupées, les otages : le crime qui a révolté le monde entier.",
    professeur: [
      "Ce chapitre est douloureux, mais un peuple qui oublie ses blessures ne peut pas guérir. Sous Léopold II, l'État indépendant du Congo n'avait d'« indépendant » que le nom. Toutes les terres dites « vacantes » sont déclarées propriété de l'État. Les Congolais sont obligés de récolter de l'ivoire puis, surtout, du caoutchouc sauvage.",
      "Pour forcer les villages, l'armée coloniale — la Force publique — prend des femmes en otage, brûle des villages, fouette avec la chicotte. Les soldats doivent justifier chaque cartouche utilisée ; des mains sont coupées, parfois sur des personnes vivantes, y compris des enfants. La photo du père Nsala de Wala, regardant la main et le pied de sa fille de cinq ans, prise en 1904 par la missionnaire Alice Seeley Harris, a fait le tour du monde.",
      "Mais les Congolais n'ont pas subi en silence : soldats batetela révoltés, guerriers budja, chefs yaka, sanga et luba ont résisté les armes à la main. Et à l'étranger, des journalistes, des missionnaires et un diplomate — Edmund Dene Morel, William Sheppard, George Washington Williams, Roger Casement — ont mené la première grande campagne internationale pour les droits humains. En 1908, Léopold II est forcé de céder le Congo à la Belgique."
    ],
    enfants: "Le roi Léopold II voulait devenir très riche avec le caoutchouc du Congo. Ses soldats faisaient travailler les gens de force et les punissaient très durement. Beaucoup de personnes sont mortes. Des gens courageux, au Congo et dans le monde, ont dénoncé ces crimes, et le roi a dû rendre le Congo.",
    retenir: [
      "Régime du travail forcé pour l'ivoire et le caoutchouc.",
      "Violences massives : otages, villages brûlés, mains coupées.",
      "Résistances congolaises : révoltes batetela (1895, 1897), Budja, Yaka…",
      "Rapport Casement (1904) et campagne de la Congo Reform Association.",
      "15 novembre 1908 : le Congo devient colonie belge."
    ]
  },
  {
    id: "congo-belge", num: 6, icone: "🏭", couleur: "#3B5B7A",
    titre: "Le Congo belge",
    periode: "1908 – 1960",
    accroche: "Mines, missions et chicotte… mais aussi prophètes, soldats héroïques et éveil de la conscience nationale.",
    professeur: [
      "En 1908, le Congo devient une colonie de la Belgique. Les violences les plus extrêmes reculent, mais le système reste fondé sur l'exploitation. On parle de « trilogie coloniale » : l'État, l'Église et les grandes sociétés (comme l'Union minière du Haut-Katanga) dirigent ensemble la vie des Congolais.",
      "Le travail forcé continue sous d'autres formes, les cultures obligatoires sont imposées, et les Congolais vivent sous une ségrégation stricte : quartiers séparés, couvre-feu, interdiction d'accès à l'enseignement supérieur jusqu'en 1954. Pourtant, nos ancêtres ont tout donné : ce sont les soldats congolais qui ont remporté les victoires de Tabora (1916) et de Saïo (1941) ; c'est l'uranium congolais de Shinkolobwe qui a nourri le projet Manhattan.",
      "Face à cela, l'esprit congolais se réveille : le prophète Simon Kimbangu (1921), la révolte des Pende (1931), les grèves des mineurs, puis les « évolués », les associations culturelles et les partis politiques. En quelques années, de 1956 à 1960, le rêve d'indépendance devient une exigence que plus rien ne peut arrêter."
    ],
    enfants: "Après Léopold II, c'est la Belgique qui a dirigé le Congo. Les Congolais devaient beaucoup travailler pour les entreprises belges et n'avaient pas les mêmes droits que les Blancs. Mais ils ont commencé à s'organiser, et à dire : « Nous voulons être libres ! »",
    retenir: [
      "Trilogie coloniale : État, Église, grandes entreprises.",
      "Simon Kimbangu (1921) : un prophète devenu symbole de résistance.",
      "Victoires de la Force publique à Tabora (1916) et Saïo (1941).",
      "4 janvier 1959 : émeutes de Léopoldville, tournant décisif.",
      "Janvier-février 1960 : Table ronde de Bruxelles, la date du 30 juin est fixée."
    ]
  },
  {
    id: "independance", num: 7, icone: "🕊️", couleur: "#1E88E5",
    titre: "L'indépendance et ses épreuves",
    periode: "1960 – 1965",
    accroche: "Le 30 juin 1960, le Congo se lève. Quelques mois plus tard, son premier Premier ministre est assassiné.",
    professeur: [
      "Le 30 juin 1960, à Léopoldville, le Congo devient indépendant. Ce jour-là, Patrice Emery Lumumba prononce un discours qui fait trembler l'ordre colonial : il rappelle les humiliations, les coups, les injustices, et promet un Congo libre, digne et uni. Le monde entier découvre un leader africain qui parle d'égal à égal.",
      "Mais le jeune État est immédiatement attaqué : mutinerie de l'armée, intervention de troupes belges, sécession du Katanga (soutenue par des intérêts miniers et belges) puis du Sud-Kasaï. En pleine guerre froide, Lumumba devient la cible de Bruxelles, de Washington et de ses adversaires congolais.",
      "Le 17 janvier 1961, Lumumba est assassiné au Katanga avec ses compagnons Maurice Mpolo et Joseph Okito, avec la participation d'officiers belges. Il n'avait que 35 ans. Les années suivantes sont marquées par des rébellions (Mulele, Simba) et des crises politiques. Mais l'unité du pays, elle, a été sauvée : la sécession katangaise prend fin en 1963."
    ],
    enfants: "Le 30 juin 1960, le Congo est devenu libre ! Tout le monde a dansé sur la chanson « Indépendance Cha Cha ». Mais très vite, il y a eu des disputes et des guerres. Patrice Lumumba, le héros de l'indépendance, a été tué. Il est devenu un symbole pour toute l'Afrique.",
    retenir: [
      "30 juin 1960 : indépendance ; Kasa-Vubu président, Lumumba Premier ministre.",
      "11 juillet 1960 : sécession du Katanga (fin en janvier 1963).",
      "17 janvier 1961 : assassinat de Lumumba, Mpolo et Okito.",
      "1964 : la Constitution de Luluabourg crée le nom « République démocratique du Congo ».",
      "1964 : rébellions Mulele (Kwilu) et Simba (Est)."
    ]
  },
  {
    id: "zaire", num: 8, icone: "🐆", couleur: "#2E7D32",
    titre: "Mobutu et le Zaïre",
    periode: "1965 – 1997",
    accroche: "Authenticité, rumba, Léopards et Ali–Foreman… puis la ruine, la dictature et le combat pour la démocratie.",
    professeur: [
      "Le 24 novembre 1965, le général Joseph-Désiré Mobutu prend le pouvoir. Il promet l'ordre et la grandeur. Pendant quelques années, le pays connaît une certaine stabilité, la Gécamines nationalisée rapporte des richesses, et la politique de l'« authenticité » rend aux Congolais la fierté de leurs noms, de leurs habits et de leurs cultures. En 1971, le pays devient le Zaïre.",
      "C'est aussi l'âge d'or culturel : la rumba congolaise conquiert l'Afrique, les Léopards gagnent la Coupe d'Afrique en 1968 et 1974 et vont à la Coupe du monde, Kinshasa accueille le combat du siècle entre Mohamed Ali et George Foreman.",
      "Mais le régime devient une dictature à parti unique, la corruption s'installe, la zaïrianisation de 1973 ruine l'économie. Des Congolais courageux — les 13 parlementaires fondateurs de l'UDPS en 1982, Étienne Tshisekedi, les chrétiens de la marche du 16 février 1992, les délégués de la Conférence nationale souveraine — se lèvent pour exiger la démocratie."
    ],
    enfants: "Mobutu a dirigé le pays pendant 32 ans. Il a changé le nom du pays en « Zaïre ». Il y avait de la belle musique, et notre équipe de football a gagné deux fois la Coupe d'Afrique ! Mais beaucoup de gens étaient pauvres, et personne n'avait le droit de critiquer le chef.",
    retenir: [
      "24 novembre 1965 : coup d'État de Mobutu.",
      "27 octobre 1971 : le pays devient le Zaïre.",
      "1974 : Léopards champions d'Afrique et Coupe du monde ; combat Ali–Foreman.",
      "1982 : création de l'UDPS, opposition non violente.",
      "1991-1992 : Conférence nationale souveraine."
    ]
  },
  {
    id: "guerres", num: 9, icone: "🌋", couleur: "#8E3B1F",
    titre: "Libération et guerres du Congo",
    periode: "1996 – 2003",
    accroche: "La chute de Mobutu, puis la guerre la plus meurtrière depuis 1945 : l'Afrique entière se bat sur le sol congolais.",
    professeur: [
      "En 1994, le génocide des Tutsi au Rwanda bouleverse toute la région. Plus d'un million de réfugiés, parmi lesquels des génocidaires armés, s'installent dans l'Est du Zaïre. En octobre 1996, une rébellion, l'AFDL, menée par Laurent-Désiré Kabila et soutenue par le Rwanda et l'Ouganda, part de l'Est. Le 17 mai 1997, elle entre à Kinshasa : le Zaïre redevient la République démocratique du Congo.",
      "Mais dès le 2 août 1998, les anciens alliés se retournent contre Kinshasa. C'est la deuxième guerre du Congo, que l'on a appelée la « Grande Guerre africaine » : neuf pays et des dizaines de groupes armés s'affrontent. Nos richesses — coltan, or, diamants, bois — sont pillées, comme l'a documenté l'ONU.",
      "Le bilan humain est immense : plusieurs millions de morts, surtout de faim et de maladies, selon les estimations. Les Congolais commémorent aujourd'hui ces victimes chaque 2 août, lors de la Journée du Génocost. Les accords de Lusaka (1999), de Sun City et de Pretoria (2002) ouvrent enfin la voie à une transition politique."
    ],
    enfants: "Après Mobutu, il y a eu une grande guerre au Congo. Des armées de plusieurs pays voisins sont venues se battre chez nous, notamment pour voler nos richesses. Beaucoup de familles ont souffert. Chaque 2 août, on se souvient des victimes.",
    retenir: [
      "18 octobre 1996 : début de la rébellion de l'AFDL.",
      "17 mai 1997 : Kabila à Kinshasa ; retour au nom « République démocratique du Congo ».",
      "2 août 1998 : début de la deuxième guerre du Congo.",
      "16 janvier 2001 : assassinat de Laurent-Désiré Kabila.",
      "Décembre 2002 : accord global et inclusif de Pretoria."
    ]
  },
  {
    id: "aujourdhui", num: 10, icone: "🌍", couleur: "#007FFF",
    titre: "La Troisième République, jusqu'à nos jours",
    periode: "2003 – aujourd'hui",
    accroche: "Élections, alternance pacifique, combats dans l'Est, Nobel de la paix, rumba au patrimoine mondial et Léopards au Mondial.",
    professeur: [
      "Depuis 2003, le Congo reconstruit son État. Une nouvelle Constitution est adoptée par référendum et promulguée le 18 février 2006. Les élections de 2006 sont les premières élections libres et pluralistes depuis 1960. En janvier 2019, pour la première fois de notre histoire, un président sortant remet pacifiquement le pouvoir à son successeur, Félix Tshisekedi.",
      "Mais l'Est du pays souffre toujours : groupes armés, rébellions soutenues par des voisins (CNDP, M23), massacres et déplacements de millions de personnes. En 2025, le M23, soutenu par le Rwanda selon les experts de l'ONU, s'empare de Goma et de Bukavu. Des accords de paix sont signés à Washington et à Doha, mais leur application reste difficile.",
      "Pourtant, le Congo rayonne : le docteur Denis Mukwege reçoit le prix Nobel de la paix en 2018, la rumba congolaise est inscrite au patrimoine culturel immatériel de l'UNESCO en 2021, la RDC siège au Conseil de sécurité de l'ONU en 2026-2027, et les Léopards retrouvent la Coupe du monde en 2026, 52 ans après 1974. L'histoire continue — et c'est vous, jeunes Congolais, qui allez l'écrire."
    ],
    enfants: "Aujourd'hui, le Congo choisit ses présidents par des élections. Il y a encore la guerre dans l'Est, mais beaucoup de Congolais travaillent pour la paix. Un médecin congolais, le docteur Mukwege, a reçu le prix Nobel de la paix, et notre rumba est devenue un trésor du monde entier !",
    retenir: [
      "18 février 2006 : Constitution de la Troisième République.",
      "24 janvier 2019 : première alternance pacifique au sommet de l'État.",
      "2018 : prix Nobel de la paix pour le Dr Denis Mukwege.",
      "2021 : la rumba congolaise au patrimoine immatériel de l'UNESCO.",
      "2025-2026 : accords de Washington et de Doha ; la RDC au Conseil de sécurité ; les Léopards au Mondial."
    ]
  }
];

window.EVENEMENTS = [
  /* ============================ 1. ORIGINES ============================ */
  {
    id: "premiers-outils", epoque: "origines", annee: -300000, date: "Il y a plus de 300 000 ans",
    titre: "Les premiers outils taillés", icone: "🪨", lieu: "Katanga, Kasaï, Kinshasa, Ituri",
    resume: "Des outils de pierre prouvent que des humains vivent au Congo depuis des centaines de milliers d'années.",
    recit: [
      "Sur les plateaux du Katanga, dans les vallées du Kasaï et même sur les collines de Kinshasa (sur le site de la Gombe, l'ancienne pointe de Kalina), les archéologues ont découvert des milliers d'outils de pierre taillée : bifaces, pics, haches, pointes.",
      "Ils les classent en grandes « traditions » : l'Acheuléen (les plus anciens bifaces), puis le Sangoen et le Lupembien, des cultures propres à l'Afrique centrale, adaptées aux milieux de forêt et de savane boisée. Les outils lupembiens, longs et finement taillés, sont parmi les plus beaux de la préhistoire africaine.",
      "Ces humains ne laissaient pas d'écrits, mais leurs outils racontent leur vie : ils coupaient le bois, creusaient le sol pour chercher des racines, chassaient et travaillaient les peaux."
    ],
    enfants: "Les tout premiers habitants du Congo fabriquaient leurs outils en tapant des pierres les unes contre les autres pour les rendre pointues et coupantes.",
    pourquoi: "L'Afrique centrale fait pleinement partie du grand récit de l'humanité. Le Congo n'est pas une terre « sans histoire » : c'est une des terres les plus anciennement habitées du monde.",
    saviez: "Le nom « Lupembien » vient de Lupemba, un site du Kasaï où ces outils ont été décrits.",
    liens: ["katanda", "ishango"]
  },
  {
    id: "katanda", epoque: "origines", annee: -90000, date: "Il y a environ 90 000 ans",
    titre: "Katanda : des harpons parmi les plus anciens du monde", icone: "🎣", lieu: "Vallée de la Semliki (Nord-Kivu)",
    resume: "Des harpons en os finement barbelés révèlent une technologie très avancée pour l'époque.",
    recit: [
      "Dans la vallée de la Semliki, près du lac Édouard, des chercheurs ont mis au jour au début des années 1990 des harpons en os sculptés, avec des barbelures régulières. Les datations publiées en 1995 dans la revue Science les situent autour de 90 000 ans.",
      "À l'époque, beaucoup pensaient que ce type d'outils sophistiqués n'était apparu qu'en Europe, environ 40 000 ans plus tard. Les harpons de Katanda ont bousculé cette idée : des pêcheurs congolais maîtrisaient déjà le travail de l'os et l'organisation de pêches saisonnières, notamment du poisson-chat.",
      "Les datations de ce site restent discutées par certains spécialistes, mais Katanda demeure l'un des témoignages les plus étonnants de l'ingéniosité humaine en Afrique."
    ],
    enfants: "Il y a 90 000 ans, au bord d'une rivière du Congo, des pêcheurs fabriquaient des harpons en os avec des petites dents pour attraper les gros poissons. C'est une invention super ancienne !",
    pourquoi: "Ces harpons montrent que l'innovation technique de l'humanité moderne s'est développée en Afrique, y compris au cœur du Congo.",
    saviez: "Les fouilles ont été dirigées par les archéologues Alison Brooks et John Yellen, en collaboration avec des chercheurs travaillant dans la région.",
    debat: "Les âges très anciens obtenus à Katanda sont débattus : certains chercheurs pensent qu'ils pourraient être un peu plus récents. Tous reconnaissent cependant leur caractère exceptionnel.",
    liens: ["ishango", "premiers-outils"]
  },
  {
    id: "ishango", epoque: "origines", annee: -20000, date: "Il y a environ 20 000 ans",
    titre: "L'os d'Ishango : les premiers calculs ?", icone: "🦴", lieu: "Ishango, lac Édouard (Nord-Kivu)",
    resume: "Un petit os gravé d'encoches, considéré par beaucoup comme l'un des plus anciens objets mathématiques du monde.",
    recit: [
      "En 1950, le géologue belge Jean de Heinzelin découvre, à Ishango, au bord du lac Édouard, un petit os de babouin long d'une dizaine de centimètres. À une extrémité est fixé un éclat de quartz. Sur sa surface : des encoches regroupées en trois colonnes.",
      "Quand on compte ces encoches, on trouve des séries étonnantes : une colonne contient 11, 13, 17 et 19 (tous des nombres premiers entre 10 et 20) ; une autre semble jouer avec les doublements (3 puis 6, 4 puis 8, 10 puis 5). Les deux premières colonnes totalisent chacune 60.",
      "Certains chercheurs y voient un outil de calcul, d'autres un calendrier lunaire, d'autres encore de simples marques pour mieux tenir l'outil. Mais une chose est sûre : l'os d'Ishango est devenu un symbole mondial de l'ancienneté de la pensée mathématique en Afrique. Il est aujourd'hui conservé à l'Institut royal des sciences naturelles de Belgique, à Bruxelles."
    ],
    enfants: "Un monsieur a trouvé un petit os avec plein de traits gravés. Quand on les compte, on trouve des nombres spéciaux ! Peut-être que nos ancêtres faisaient déjà des mathématiques il y a 20 000 ans !",
    pourquoi: "Ishango rappelle au monde que la science et les mathématiques ont aussi des racines africaines et congolaises.",
    saviez: "Un deuxième os, plus petit, a été trouvé sur le même site. Les deux objets sont parfois appelés « les bâtons d'Ishango ».",
    debat: "L'interprétation mathématique (nombres premiers, base 12 ou 10) est fascinante mais ne fait pas l'unanimité. La datation a aussi été révisée : on parle aujourd'hui d'environ 20 000 à 25 000 ans.",
    liens: ["katanda", "batwa"]
  },
  {
    id: "batwa", epoque: "origines", annee: -10000, date: "Depuis des dizaines de millénaires",
    titre: "Les peuples autochtones, aînés de la forêt", icone: "🌳", lieu: "Grande forêt équatoriale, Ituri, Équateur, Kivu",
    resume: "Batwa, Mbuti, Efe, Aka : les premiers habitants connus de la forêt congolaise.",
    recit: [
      "Les généticiens montrent que les ancêtres des peuples autochtones de la forêt d'Afrique centrale se sont séparés des autres populations africaines il y a très longtemps, peut-être plus de 60 000 ans. Ils vivent dans la forêt depuis des temps immémoriaux.",
      "Chasseurs, cueilleurs, connaisseurs incomparables des plantes médicinales, du miel sauvage et des animaux, les Batwa (appelés autrefois « Pygmées », un mot aujourd'hui jugé péjoratif), les Mbuti et les Efe de l'Ituri ou les Aka ont développé une culture musicale polyphonique d'une richesse exceptionnelle.",
      "Lorsque les agriculteurs bantous sont arrivés, de nombreux échanges se sont créés : produits de la forêt contre produits agricoles et outils en fer. Dans beaucoup de traditions congolaises, les Batwa sont reconnus comme les « premiers maîtres de la terre ». En 2022, la RDC a adopté une loi pour protéger et promouvoir les droits des peuples autochtones pygmées."
    ],
    enfants: "Les Batwa et les Mbuti vivent dans la forêt depuis très, très longtemps. Ils connaissent tous les arbres, toutes les plantes qui soignent et tous les animaux. Ils chantent avec plusieurs voix en même temps, c'est magnifique !",
    pourquoi: "Reconnaître les peuples autochtones comme les aînés de la nation, c'est respecter toute l'histoire du Congo et lutter contre les discriminations qu'ils subissent encore.",
    saviez: "Les chants polyphoniques des peuples de la forêt d'Afrique centrale (Aka) ont été inscrits au patrimoine culturel immatériel de l'UNESCO.",
    liens: ["bantous-depart", "ishango"]
  },

  /* ============================ 2. BANTOUS ============================ */
  {
    id: "bantous-depart", epoque: "bantous", annee: -3000, date: "Vers 3000 av. J.-C.",
    titre: "Le grand voyage des peuples bantous commence", icone: "🚶🏾", lieu: "Frontière Nigeria–Cameroun → Afrique centrale",
    resume: "Une lente expansion de plusieurs millénaires donne naissance à la plupart des peuples du Congo.",
    recit: [
      "Les linguistes ont remarqué que des centaines de langues d'Afrique centrale, orientale et australe se ressemblent énormément : le mot pour « personne » est muntu (pluriel bantu) dans beaucoup d'entre elles. En comparant ces langues, ils ont reconstitué leur foyer d'origine : la région des Grassfields, à la frontière du Nigeria et du Cameroun.",
      "À partir de 3000 av. J.-C. environ, des communautés de langue bantoue commencent à se déplacer. Une branche longe la côte atlantique et la forêt vers le sud (vers le Bas-Congo et l'Angola), une autre contourne ou traverse la forêt vers la région des Grands Lacs. La génétique moderne confirme ce grand mouvement.",
      "Ce n'est pas une invasion, ni une marche rapide : c'est une expansion de village en village, sur plus de 3 000 ans, faite de rencontres, de mariages et d'échanges avec les peuples déjà présents."
    ],
    enfants: "« Muntu » veut dire « une personne » et « Bantu » veut dire « des personnes ». Les peuples bantous sont partis il y a 5 000 ans d'un endroit près du Cameroun, et ils ont avancé petit à petit jusqu'au Congo.",
    pourquoi: "C'est l'histoire de l'origine de la majorité des Congolais d'aujourd'hui : Bakongo, Baluba, Bateke, Bamongo, Banande, Bashi et tant d'autres.",
    saviez: "Il existe plus de 500 langues bantoues. Le swahili, parlé par plus de 100 millions de personnes, en fait partie.",
    liens: ["imbonga", "fer", "mosaique"]
  },
  {
    id: "imbonga", epoque: "bantous", annee: -400, date: "Vers 400 av. J.-C.",
    titre: "Les premiers villages de potiers au cœur de la forêt", icone: "🏺", lieu: "Lac Mai-Ndombe, région de l'Équateur",
    resume: "La tradition céramique d'Imbonga témoigne des premiers villages sédentaires dans la cuvette centrale.",
    recit: [
      "Dans la cuvette centrale du Congo, autour du lac Mai-Ndombe et des rivières de l'Équateur, les archéologues (notamment Manfred Eggert) ont découvert des poteries décorées appelées « tradition d'Imbonga », datées d'environ 400 av. J.-C.",
      "Ces poteries indiquent des communautés qui vivent dans des villages, cuisinent, conservent les aliments et utilisent les rivières comme des routes. Elles cultivent probablement l'igname et exploitent le palmier à huile.",
      "Ainsi, à l'époque où Alexandre le Grand traversait l'Asie, au cœur du Congo, des villages de potiers prospéraient déjà au bord de l'eau."
    ],
    enfants: "Il y a plus de 2 000 ans, au bord d'un grand lac du Congo, des gens fabriquaient de jolis pots en argile décorés de dessins.",
    pourquoi: "C'est la preuve que la forêt équatoriale n'a jamais été un « désert humain » mais un espace habité et organisé.",
    saviez: "Les fleuves et rivières du bassin du Congo forment plus de 14 000 km de voies navigables : nos ancêtres les utilisaient déjà en pirogue.",
    liens: ["bantous-depart", "an-zero"]
  },
  {
    id: "fer", epoque: "bantous", annee: -500, date: "À partir de 500 av. J.-C.",
    titre: "Le secret du fer : les forgerons, maîtres du feu", icone: "⚒️", lieu: "Grands Lacs, Kivu, puis tout le bassin du Congo",
    resume: "La métallurgie du fer transforme l'agriculture, la guerre et la vie sociale.",
    recit: [
      "Dans la région des Grands Lacs, à l'est du Congo actuel, la culture archéologique d'Urewe montre que le fer est travaillé dès le milieu du Iᵉʳ millénaire av. J.-C. De là, et d'autres foyers, la technique se répand dans tout le bassin du Congo au cours des siècles suivants.",
      "Les forgerons construisent des fourneaux en argile, utilisent des soufflets en peau et du charbon de bois pour atteindre des températures très élevées. Avec le fer, on fabrique des houes pour cultiver, des haches pour défricher, des lances et des couteaux.",
      "Dans de nombreuses cultures congolaises, le forgeron est un personnage sacré, presque royal. Plusieurs traditions racontent que des rois fondateurs étaient aussi des forgerons : on disait du roi Kongo qu'il était « roi forgeron »."
    ],
    enfants: "Nos ancêtres ont découvert comment transformer des pierres spéciales en fer, grâce à un très grand feu ! Avec le fer, ils fabriquaient des houes pour cultiver et des outils pour construire.",
    pourquoi: "La maîtrise du fer est à la base des royaumes qui apparaîtront plus tard : plus de nourriture, plus de villages, plus de pouvoir.",
    saviez: "En Afrique, la métallurgie du fer s'est développée de manière ancienne et originale : c'est un savoir africain, et non un simple emprunt.",
    liens: ["upemba", "kongo-fondation"]
  },
  {
    id: "an-zero", epoque: "bantous", annee: 1, date: "Autour de l'an 1",
    titre: "Que se passait-il au Congo à la naissance de Jésus-Christ ?", icone: "🌅", lieu: "Tout le bassin du Congo",
    resume: "Un voyage dans le temps pour imaginer la vie de nos ancêtres il y a 2 000 ans.",
    recit: [
      "À la naissance de Jésus-Christ, l'Empire romain domine la Méditerranée, la Chine est gouvernée par la dynastie Han et, en Afrique, le royaume de Méroé (Soudan) et le royaume d'Aksoum (Éthiopie) sont puissants.",
      "Au Congo, la vie est rythmée par les saisons. Les peuples autochtones vivent de la chasse et de la cueillette dans la forêt. Les communautés de langue bantoue cultivent l'igname, le palmier à huile, les légumineuses ; certaines commencent à connaître la banane plantain, venue d'Asie par l'océan Indien. Dans l'Est, on forge déjà le fer, et l'on élève peut-être quelques animaux.",
      "On n'écrit pas avec un alphabet, mais on transmet tout oralement : les généalogies, les lois, les contes, les proverbes. Les anciens sont les « bibliothèques vivantes ». Comme le dira plus tard l'écrivain malien Amadou Hampâté Bâ : « En Afrique, un vieillard qui meurt, c'est une bibliothèque qui brûle. »"
    ],
    enfants: "Quand Jésus est né, au Congo, les gens vivaient dans des villages. Ils cultivaient leurs champs, pêchaient dans les rivières, et le soir, les grands-parents racontaient des histoires autour du feu.",
    pourquoi: "Cette page répond à une grande question : l'Afrique centrale a une histoire très ancienne, même si elle a été conservée par la parole plutôt que par l'écriture.",
    saviez: "Des grains de pollen et des phytolithes (minuscules restes de plantes) de banane très anciens ont été retrouvés au Cameroun : la banane est arrivée en Afrique centrale il y a peut-être plus de 2 000 ans.",
    liens: ["imbonga", "fer", "mosaique"]
  },
  {
    id: "mosaique", epoque: "bantous", annee: 500, date: "Iᵉʳ millénaire apr. J.-C.",
    titre: "Une mosaïque de peuples : Bantous, Oubanguiens, Soudanais, Nilotiques", icone: "🧩", lieu: "Nord et Nord-Est du Congo",
    resume: "Le Congo devient le carrefour de quatre grandes familles de langues africaines.",
    recit: [
      "Si la majorité des Congolais parlent des langues bantoues, le nord du pays raconte une autre histoire. Les peuples de langues oubanguiennes (comme les Ngbandi, les Ngbaka ou les Zande) sont venus du nord-ouest. Les peuples soudanais centraux (comme les Mangbetu, les Lugbara, les Lendu, les Logo) occupent le nord-est. Des peuples nilotiques, comme les Alur, vivent près du lac Albert.",
      "Ces familles ont interagi pendant des siècles : mariages, alliances, commerce, mais aussi rivalités. Les Mangbetu, par exemple, ont adopté des éléments bantous, tandis que des groupes bantous ont adopté des usages venus du nord.",
      "C'est cette diversité extraordinaire — plus de 250 groupes ethniques — qui fait du Congo un « résumé de l'Afrique »."
    ],
    enfants: "Au Congo, il y a des centaines de peuples différents, avec des langues différentes. C'est comme un grand puzzle : chaque pièce est différente, mais ensemble, elles forment une seule belle image : la RDC !",
    pourquoi: "Comprendre cette diversité, c'est comprendre que l'unité nationale congolaise est une richesse construite, à protéger contre ceux qui veulent diviser.",
    saviez: "La devise de la RDC, « Justice – Paix – Travail », s'adresse à tous ces peuples réunis en une seule nation.",
    liens: ["bantous-depart", "zande-mangbetu"]
  },
  {
    id: "upemba", epoque: "bantous", annee: 800, date: "VIIIᵉ – XIVᵉ siècle",
    titre: "La civilisation de l'Upemba et la nécropole de Sanga", icone: "✝️", lieu: "Dépression de l'Upemba, lac Kisale (Haut-Lomami)",
    resume: "Des tombes riches en cuivre et en céramiques annoncent la naissance du royaume Luba.",
    recit: [
      "Au bord du lac Kisale, dans la dépression de l'Upemba (Katanga), les archéologues belges, dont Jacques Nenquin puis Pierre de Maret, ont fouillé à partir de 1957 de grands cimetières, comme celui de Sanga. Ils y ont trouvé des centaines de tombes datant du VIIIᵉ au XIVᵉ siècle environ.",
      "On y découvre des céramiques raffinées, des bijoux en ivoire, des objets en fer et surtout du cuivre, notamment des croisettes : de petites croix de cuivre qui servaient de monnaie ! Certaines tombes sont beaucoup plus riches que d'autres, signe qu'une élite, peut-être des chefs, existait déjà.",
      "Cette culture, appelée « kisalienne » puis « kabambienne », est considérée par les historiens comme l'ancêtre direct de la civilisation luba. Les traditions orales luba placent d'ailleurs leurs origines dans cette région."
    ],
    enfants: "Il y a plus de 1 000 ans, au bord d'un lac du Katanga, les gens enterraient leurs chefs avec de beaux bijoux et des petites croix en cuivre. Ces croix servaient d'argent pour acheter des choses !",
    pourquoi: "Sanga prouve l'existence d'une société complexe, avec monnaie et hiérarchie, des siècles avant tout contact européen.",
    saviez: "Les croisettes de cuivre du Katanga ont circulé comme monnaie jusqu'au début du XXᵉ siècle. Le cuivre katangais est donc riche… depuis plus de 1 000 ans !",
    liens: ["luba", "fer"]
  },

  /* ============================ 3. ROYAUMES ============================ */
  {
    id: "kongo-fondation", epoque: "royaumes", annee: 1390, date: "Vers 1390",
    titre: "Naissance du royaume Kongo", icone: "👑", lieu: "Mbanza Kongo (nord de l'Angola actuel) — Kongo Central",
    resume: "Lukeni lua Nimi fonde un royaume qui deviendra l'un des plus puissants d'Afrique centrale.",
    recit: [
      "Selon la tradition, un jeune chef nommé Lukeni lua Nimi (ou Nimi a Lukeni), venu de la région de Vungu, au nord du fleuve, traverse le fleuve Congo et conquiert le plateau de Mbanza Kongo vers la fin du XIVᵉ siècle. Il s'allie au prêtre de la terre, le Kabunga, et fonde le royaume.",
      "Le roi porte le titre de Mwene Kongo ou Ntotila (« celui qui rassemble »). Le royaume est divisé en provinces — Soyo, Mbamba, Mpangu, Mbata, Nsundi, Mpemba — dirigées par des gouverneurs nommés par le roi. Les impôts sont payés en nzimbu, de petits coquillages pêchés près de Luanda, qui servent de monnaie royale.",
      "À son apogée, le royaume compte plusieurs centaines de milliers d'habitants, peut-être davantage selon les estimations des historiens. Il exerce aussi une influence sur des royaumes voisins comme le Loango, le Kakongo, le Ngoyo et les Teke. Les Bakongo de la RDC, du Congo-Brazzaville et de l'Angola sont les héritiers de cette grande civilisation."
    ],
    enfants: "Il y a plus de 600 ans, un jeune chef courageux, Lukeni lua Nimi, a fondé le royaume Kongo. Le roi s'appelait le « Ntotila ». On payait avec des petits coquillages appelés nzimbu !",
    pourquoi: "Le royaume Kongo est la preuve éclatante que l'Afrique centrale avait des États organisés, avec une administration, une monnaie et une diplomatie.",
    saviez: "Le nom même de notre pays et de notre fleuve, « Congo », vient du royaume Kongo.",
    liens: ["diogo-cao", "afonso", "kongo"]
  },
  {
    id: "diogo-cao", epoque: "royaumes", annee: 1482, date: "1482",
    titre: "Diogo Cão atteint l'embouchure du fleuve Congo", icone: "⛵", lieu: "Embouchure du fleuve (Banana, Soyo)",
    resume: "Premier contact entre le royaume Kongo et le Portugal.",
    recit: [
      "En 1482, le navigateur portugais Diogo Cão atteint l'embouchure d'un fleuve si puissant que son eau douce se mélange à l'océan à des dizaines de kilomètres au large. Il plante un padrão, une colonne de pierre marquée de la croix portugaise.",
      "Les Portugais appellent d'abord le fleuve « Rio Poderoso » (le fleuve puissant) puis « Zaire », d'après le mot kikongo nzadi ou nzere, qui signifie « le fleuve qui avale tous les fleuves ».",
      "Cão envoie des messagers vers la capitale du Ntotila. C'est le début de relations diplomatiques, commerciales et religieuses entre deux royaumes souverains… des relations qui tourneront plus tard au drame avec la traite."
    ],
    enfants: "En 1482, des marins venus du Portugal sont arrivés avec de grands bateaux à l'endroit où notre fleuve rejoint la mer. Ils ont été très impressionnés : le fleuve était si fort qu'il poussait l'eau douce très loin dans l'océan !",
    pourquoi: "Ce contact ouvre une nouvelle ère : l'Afrique centrale entre dans les échanges mondiaux, pour le meilleur (diplomatie, écriture) et pour le pire (la traite).",
    saviez: "Le mot « Zaïre », que Mobutu choisira en 1971 pour le pays, vient donc d'un mot kikongo vieux de plus de cinq siècles.",
    liens: ["kongo-fondation", "bapteme-kongo"]
  },
  {
    id: "bapteme-kongo", epoque: "royaumes", annee: 1491, date: "3 mai 1491",
    titre: "Le roi Nzinga a Nkuwu se fait baptiser", icone: "⛪", lieu: "Mbanza Kongo",
    resume: "Le Ntotila devient João Iᵉʳ : le Kongo devient un royaume chrétien africain.",
    recit: [
      "En 1491, une ambassade portugaise arrive à Mbanza Kongo. Le roi Nzinga a Nkuwu accepte le baptême et prend le nom de João Iᵉʳ, comme le roi du Portugal. Ce choix est diplomatique : il permet d'obtenir des alliés, des artisans, des savoirs techniques.",
      "Le christianisme kongo devient une religion africaine à part entière, mêlant la foi chrétienne aux conceptions kongo du monde. Des écoles sont ouvertes ; une élite apprend à lire et à écrire le portugais.",
      "Le royaume Kongo devient ainsi l'un des premiers États d'Afrique subsaharienne à entretenir des relations écrites avec l'Europe, d'égal à égal."
    ],
    enfants: "Le roi du Kongo a décidé de devenir chrétien. Il a pris un nouveau nom : João. Grâce à cela, il a pu parler et écrire au roi du Portugal comme un ami.",
    pourquoi: "Le Kongo n'a pas été « découvert » : il a choisi et négocié ses relations avec l'Europe en tant que puissance souveraine.",
    saviez: "La capitale Mbanza Kongo prend ensuite le nom de São Salvador. Ses ruines sont inscrites au patrimoine mondial de l'UNESCO depuis 2017.",
    liens: ["diogo-cao", "afonso"]
  },
  {
    id: "afonso", epoque: "royaumes", annee: 1526, date: "1509 – 1542 (lettres de 1526)",
    titre: "Afonso Iᵉʳ, le roi qui écrivait contre l'esclavage", icone: "✍🏾", lieu: "Mbanza Kongo",
    resume: "Mvemba a Nzinga règne plus de 30 ans et dénonce la traite dans des lettres au roi du Portugal.",
    recit: [
      "Mvemba a Nzinga, fils de Nzinga a Nkuwu, devient roi vers 1509 sous le nom d'Afonso Iᵉʳ. C'est un souverain cultivé, qui lit et écrit le portugais, organise une Église kongo et envoie de jeunes Kongo étudier au Portugal.",
      "Son fils Henrique est envoyé à Rome et devient, en 1518, le premier évêque d'Afrique subsaharienne nommé par le pape.",
      "Mais les marchands portugais, notamment ceux de l'île de São Tomé, enlèvent des sujets du roi pour les vendre comme esclaves. En 1526, Afonso écrit au roi João III du Portugal : il se plaint que « chaque jour, les marchands emmènent nos gens, enfants de ce pays, fils de nos nobles et vassaux, et même des gens de notre propre famille » et demande qu'on lui envoie des prêtres et des maîtres d'école, pas des marchands. Il crée un contrôle royal du commerce pour tenter de limiter les abus."
    ],
    enfants: "Le roi Afonso savait lire et écrire. Il a écrit des lettres au roi du Portugal pour lui dire : « Arrêtez de prendre mon peuple pour en faire des esclaves ! » C'était un roi très courageux.",
    pourquoi: "Les lettres d'Afonso Iᵉʳ sont parmi les plus anciens documents écrits par un Africain pour dénoncer la traite. Un trésor de notre mémoire.",
    saviez: "On conserve aujourd'hui plusieurs dizaines de lettres écrites au nom d'Afonso Iᵉʳ dans les archives portugaises.",
    liens: ["bapteme-kongo", "traite-atlantique", "kongo"]
  },
  {
    id: "luba-fondation", epoque: "royaumes", annee: 1500, date: "XVIᵉ siècle",
    titre: "Kalala Ilunga et la naissance de l'empire Luba", icone: "🛡️", lieu: "Dépression de l'Upemba, Katanga",
    resume: "Une épopée fondatrice donne naissance à la royauté sacrée luba (balopwe).",
    recit: [
      "L'épopée luba raconte qu'un premier roi, Nkongolo Mwamba, « l'arc-en-ciel », régnait avec cruauté. Un chasseur venu de l'est, Mbidi Kiluwe, au comportement raffiné, arrive à sa cour et épouse ses sœurs. De cette union naît Kalala Ilunga, un héros brillant.",
      "Jaloux, Nkongolo veut tuer Kalala Ilunga, qui s'enfuit, revient avec une armée et renverse son oncle. Kalala Ilunga fonde la royauté sacrée luba : le roi, le Mulopwe, possède le bulopwe, une essence royale transmise par le sang.",
      "Ce récit fondateur — que les historiens situent autour du XVIᵉ siècle — explique l'organisation du royaume : un roi sacré, entouré de dignitaires, de sociétés savantes (le Mbudye) et de femmes de haut rang qui jouent un rôle politique et spirituel essentiel."
    ],
    enfants: "Il y avait un roi méchant, Nkongolo, et un héros gentil et intelligent, Kalala Ilunga. Kalala a gagné, il est devenu roi et a créé le grand royaume Luba.",
    pourquoi: "Le modèle politique luba (le bulopwe) a été repris par de nombreux peuples d'Afrique centrale, jusqu'en Zambie et en Angola.",
    saviez: "Les Luba utilisaient les lukasa, des planches de mémoire couvertes de perles et de coquillages, pour « lire » l'histoire du royaume.",
    liens: ["upemba", "lunda-fondation", "luba"]
  },
  {
    id: "traite-atlantique", epoque: "royaumes", annee: 1550, date: "XVIᵉ – XIXᵉ siècle",
    titre: "La traite atlantique : la grande déchirure", icone: "⛓️", lieu: "Côte atlantique : Mpinda, Loango, Luanda, Cabinda",
    resume: "Environ 5,7 millions d'Africains sont déportés depuis l'Afrique centrale de l'Ouest vers les Amériques.",
    recit: [
      "Entre le XVIᵉ et le XIXᵉ siècle, plus de 12 millions d'Africains sont embarqués de force vers les Amériques. Selon la base de données de référence des historiens (Slave Voyages), près de la moitié — environ 5,7 millions — partent de la région que l'on appelle « Afrique centrale de l'Ouest » : la côte du Kongo, du Loango et de l'Angola.",
      "Des captifs venus de l'intérieur du bassin du Congo sont conduits vers la côte par des routes commerciales, enchaînés. Des marchands européens et des intermédiaires africains participent à ce commerce, qui détruit des familles, vide des régions entières et provoque des guerres.",
      "Mais les déportés ont emporté leur culture : au Brésil, à Cuba, en Haïti, aux États-Unis, les rythmes, les mots, les croyances kongo ont survécu et ont donné naissance à la samba, à la rumba cubaine, au jazz… La rumba congolaise moderne est en partie un « retour » de ces musiques nées de la diaspora kongo."
    ],
    enfants: "Pendant très longtemps, des méchants ont capturé des Africains pour les vendre comme esclaves de l'autre côté de l'océan. Mais ces personnes ont gardé leurs chants et leurs danses, et cela a donné naissance à de belles musiques en Amérique !",
    pourquoi: "La traite a affaibli durablement l'Afrique centrale. Se souvenir des victimes est un devoir de mémoire.",
    saviez: "Au Brésil et à Cuba, on trouve encore des communautés religieuses qui chantent en mots d'origine kikongo, comme le Palo Monte à Cuba.",
    liens: ["afonso", "traite-swahilie"]
  },
  {
    id: "kuba-shyaam", epoque: "royaumes", annee: 1625, date: "Vers 1625",
    titre: "Shyaam a Mbul a Ngoong unifie le royaume Kuba", icone: "🧵", lieu: "Entre le Kasaï et le Sankuru (Kasaï)",
    resume: "Un roi réformateur et inventif fonde un royaume célèbre pour ses arts.",
    recit: [
      "Vers 1625, selon les traditions bushoong recueillies par l'historien Jan Vansina, un homme nommé Shyaam a Mbul a Ngoong prend le pouvoir et unifie plusieurs chefferies. Il devient le premier grand roi (nyim) du royaume Kuba.",
      "La tradition lui attribue l'introduction de nouvelles plantes (maïs, manioc, tabac, venues des Amériques par le commerce), de nouvelles techniques et d'un art de gouverner raffiné, avec de nombreux titres de cour et des conseils.",
      "Les Kuba sont célèbres pour leurs tissus de raphia brodés aux motifs géométriques, leurs masques royaux et les ndop, des statues représentant chaque roi avec un objet symbolique. Ces œuvres sont exposées dans les plus grands musées du monde."
    ],
    enfants: "Le roi Shyaam était très intelligent. Les Kuba fabriquent des tissus en raphia avec des dessins géométriques magnifiques, comme des labyrinthes !",
    pourquoi: "Le royaume Kuba montre le génie artistique et politique congolais.",
    saviez: "Des artistes célèbres comme Henri Matisse collectionnaient des tissus kuba, qui ont influencé l'art moderne européen.",
    liens: ["kuba", "luba-fondation"]
  },
  {
    id: "lunda-fondation", epoque: "royaumes", annee: 1650, date: "XVIIᵉ siècle",
    titre: "Lueji et Chibinda Ilunga : naissance de l'empire Lunda", icone: "🏹", lieu: "Musumba (Lualaba, près de Kapanga)",
    resume: "D'un mariage entre une reine lunda et un chasseur luba naît un empire immense.",
    recit: [
      "La tradition raconte que la reine lunda Lueji (Rweej) épouse un prince chasseur luba, Chibinda Ilunga. Elle lui transmet le lukano, le bracelet du pouvoir. Leurs descendants fondent une royauté nouvelle, dont le souverain porte le titre de Mwant Yav (« seigneur des vipères »).",
      "Au XVIIᵉ et au XVIIIᵉ siècle, l'empire Lunda s'étend énormément, de l'actuel Kwango jusqu'au Luapula, en Zambie. Sa capitale, la Musumba, est une grande ville organisée.",
      "Les Lunda inventent un système politique ingénieux : la « succession positionnelle » et la « parenté perpétuelle ». Chaque nouveau chef hérite du nom et des liens de parenté de son prédécesseur, ce qui permet d'intégrer de nombreux peuples sans les détruire. Le royaume du Kazembe, sur le Luapula, est une branche de cet empire."
    ],
    enfants: "La reine Lueji a épousé Chibinda Ilunga, un grand chasseur. Elle lui a donné son bracelet magique de roi. Ensemble, ils ont créé l'empire Lunda, qui était immense !",
    pourquoi: "La Lunda montre une idée politique très moderne : unir des peuples différents par des liens de parenté symboliques plutôt que par la force seule.",
    saviez: "Le Mwant Yav existe toujours aujourd'hui : il est l'une des autorités coutumières les plus respectées de la RDC.",
    liens: ["luba-fondation", "lunda", "msiri"]
  },
  {
    id: "mbwila", epoque: "royaumes", annee: 1665, date: "29 octobre 1665",
    titre: "La bataille d'Ambuila (Mbwila)", icone: "⚔️", lieu: "Mbwila (nord de l'Angola actuel)",
    resume: "Le roi António Iᵉʳ meurt au combat contre les Portugais : le royaume Kongo entre dans une longue crise.",
    recit: [
      "Au XVIIᵉ siècle, les relations entre le Kongo et les Portugais installés en Angola se dégradent. Le roi Garcia II (1641-1661) s'allie même aux Néerlandais contre le Portugal.",
      "Le 29 octobre 1665, à Mbwila, l'armée du roi António Iᵉʳ (Vita a Nkanga) affronte une armée portugaise et ses alliés. Le roi est tué ; sa tête est emportée à Luanda.",
      "Après cette défaite, le royaume Kongo se divise : plusieurs prétendants se disputent le trône, la capitale Mbanza Kongo est abandonnée. Commence une période de guerres civiles, durant laquelle la traite fait encore plus de victimes."
    ],
    enfants: "Le roi du Kongo a perdu une grande bataille contre les Portugais. Après, le royaume s'est divisé en morceaux et les gens se disputaient pour savoir qui serait le roi.",
    pourquoi: "Mbwila marque la fin de la grande puissance kongo et montre comment la traite et l'ingérence étrangère peuvent diviser un pays.",
    saviez: "Les Kongo ont résisté plus d'un siècle aux ambitions portugaises avant cette défaite.",
    liens: ["afonso", "kimpa-vita"]
  },
  {
    id: "kimpa-vita", epoque: "royaumes", annee: 1704, date: "1704 – 2 juillet 1706",
    titre: "Kimpa Vita, la prophétesse qui voulait réunifier le Kongo", icone: "🔥", lieu: "Mbanza Kongo, Evululu",
    resume: "Une jeune femme lance un mouvement religieux et politique pour reconstruire le royaume. Elle est brûlée vive.",
    recit: [
      "En 1704, une jeune noble kongo d'une vingtaine d'années, Kimpa Vita, baptisée Dona Beatriz, affirme être habitée par l'esprit de saint Antoine. Elle prêche un christianisme africain : Jésus, Marie et les saints seraient nés au Kongo, et Mbanza Kongo serait la vraie Bethléem.",
      "Son mouvement, l'antonianisme, appelle à la réunification du royaume déchiré par les guerres civiles et à la réoccupation de la capitale abandonnée. Des milliers de Kongo la suivent et repeuplent Mbanza Kongo.",
      "Considérée comme une menace par le roi Pedro IV et par les missionnaires capucins, elle est arrêtée, jugée pour hérésie et brûlée vive le 2 juillet 1706, avec, selon les sources, son compagnon. Elle avait environ 22 ans. Le Kongo sera finalement réunifié par Pedro IV, en partie grâce à l'élan qu'elle avait créé."
    ],
    enfants: "Kimpa Vita était une jeune femme très courageuse. Elle voulait que le royaume Kongo redevienne uni et fort. Les chefs de l'époque ont eu peur d'elle et l'ont tuée, mais on se souvient toujours d'elle comme d'une héroïne.",
    pourquoi: "Kimpa Vita est une des premières grandes figures africaines d'un christianisme africain et de la résistance. Elle annonce Simon Kimbangu deux siècles plus tard.",
    saviez: "Elle est aujourd'hui honorée comme une héroïne en RDC, au Congo-Brazzaville et en Angola, et symbolise le courage des femmes africaines.",
    liens: ["mbwila", "kimbangu"]
  },
  {
    id: "teke-makoko", epoque: "royaumes", annee: 1700, date: "XVIIᵉ – XIXᵉ siècle",
    titre: "Le royaume Teke et le Makoko, maîtres du Pool", icone: "🛶", lieu: "Pool Malebo (Kinshasa – Brazzaville)",
    resume: "Les Teke contrôlent le grand marché du Pool Malebo, carrefour du commerce fluvial.",
    recit: [
      "Le royaume Teke (ou Tio), dirigé par un roi sacré appelé le Makoko, s'étend sur les plateaux des deux rives du fleuve, autour du Pool Malebo. Les sources portugaises le mentionnent dès le XVIᵉ siècle sous le nom d'« Anziku ».",
      "Le Pool Malebo est un lieu stratégique : c'est là que s'arrête la navigation sur le fleuve avant les grandes chutes. Tout le commerce de l'intérieur — ivoire, cuivre, esclaves, tissus — y transite. Les Teke et leurs voisins, comme les Bobangi, grands commerçants du fleuve, y font prospérer des marchés.",
      "En 1880, le Makoko Iloo Iᵉʳ signe un traité avec l'explorateur Savorgnan de Brazza (au nord du fleuve). Sur la rive sud, les villages teke de Kintambo et Kinshasa deviendront… la ville de Kinshasa."
    ],
    enfants: "Avant que Kinshasa soit une grande ville, il y avait des villages teke au bord du fleuve. C'était un grand marché où les commerçants arrivaient en pirogue de tout le Congo.",
    pourquoi: "Kinshasa n'est pas née avec la colonisation : elle s'est construite sur un ancien carrefour commercial africain.",
    saviez: "Le nom de la ville vient du village de « Nshasa », un marché teke de la rive sud.",
    liens: ["stanley-2", "teke"]
  },
  {
    id: "zande-mangbetu", epoque: "royaumes", annee: 1800, date: "XVIIIᵉ – XIXᵉ siècle",
    titre: "Les royaumes Zande et Mangbetu du Nord", icone: "🎺", lieu: "Uele (Haut-Uele, Bas-Uele)",
    resume: "Au nord, des royaumes guerriers et brillants impressionnent les voyageurs du XIXᵉ siècle.",
    recit: [
      "Dans les savanes de l'Uele, les Zande (Azande), dirigés par la dynastie des Avongara, construisent au XVIIIᵉ et au XIXᵉ siècle des royaumes conquérants et bien organisés. Leurs souverains, comme Gbudwe ou Zemio, résistent longtemps aux marchands d'esclaves soudanais puis aux colonisateurs.",
      "Plus au sud, le royaume Mangbetu atteint son apogée au XIXᵉ siècle sous le roi Mbunza. En 1870, le botaniste allemand Georg Schweinfurth visite sa cour et décrit avec émerveillement une grande salle de réception, des musiciens, des ouvrages en métal et en ivoire d'un raffinement extraordinaire.",
      "Les Mangbetu sont célèbres pour leur art (harpes, statuettes, poteries anthropomorphes) et pour la coutume de l'allongement du crâne (lipombo), symbole de beauté et de noblesse."
    ],
    enfants: "Dans le nord du Congo, le roi Mbunza des Mangbetu avait un palais immense, avec des musiciens et des objets en ivoire magnifiques. Les visiteurs étrangers étaient émerveillés !",
    pourquoi: "Ces royaumes rappellent que la grandeur congolaise se trouvait dans toutes les régions du pays.",
    saviez: "Les harpes mangbetu, sculptées en forme de personnage, sont parmi les instruments africains les plus recherchés des musées.",
    liens: ["mosaique", "zande", "mangbetu"]
  },
  {
    id: "traite-swahilie", epoque: "royaumes", annee: 1860, date: "1840 – 1892",
    titre: "La traite arabo-swahilie à l'Est", icone: "🐘", lieu: "Maniema, Kivu, Tanganyika, Lomami",
    resume: "Des marchands venus de Zanzibar, comme Tippu Tip, ravagent l'Est pour l'ivoire et les esclaves.",
    recit: [
      "Au XIXᵉ siècle, des marchands arabo-swahilis venus de Zanzibar et de la côte de l'océan Indien traversent le lac Tanganyika. Armés de fusils, ils cherchent l'ivoire, très demandé en Europe et en Inde, et capturent des esclaves pour le porter.",
      "Le plus célèbre d'entre eux, Hamed bin Mohammed el-Murjebi, surnommé Tippu Tip, se taille un véritable État dans le Maniema, autour de Kasongo et de Nyangwe. Des villages entiers sont brûlés, des populations décimées.",
      "Le 15 juillet 1871, l'explorateur écossais David Livingstone assiste, horrifié, au massacre du marché de Nyangwe : des hommes armés tirent sur la foule, tuant des centaines de personnes, des femmes surtout. Son témoignage bouleverse l'opinion britannique. Cependant, cette traite laissa aussi la langue swahilie et l'islam dans l'Est du Congo."
    ],
    enfants: "Dans l'Est du Congo, des marchands venus de loin capturaient des gens et volaient l'ivoire des éléphants. Un explorateur, Livingstone, a vu un terrible massacre au marché de Nyangwe et l'a raconté au monde.",
    pourquoi: "Léopold II utilisera ensuite la « lutte contre la traite arabe » comme prétexte pour conquérir le Congo.",
    saviez: "Le swahili, aujourd'hui langue nationale de la RDC et langue de travail de l'Union africaine, s'est répandu dans l'Est en partie par ces routes commerciales.",
    liens: ["traite-atlantique", "campagne-arabe"]
  },
  {
    id: "msiri", epoque: "royaumes", annee: 1856, date: "1856 – 20 décembre 1891",
    titre: "Msiri et le royaume Yeke de Garenganze", icone: "🏰", lieu: "Bunkeya (Katanga)",
    resume: "Un souverain redoutable contrôle le cuivre du Katanga et refuse de se soumettre au drapeau de Léopold II.",
    recit: [
      "Vers 1856, Msiri (Mwenda Msiri Ngelengwa Shitambi), un commerçant nyamwezi venu de l'actuelle Tanzanie, s'installe au Katanga. Par des alliances et la force, il fonde le royaume Yeke (ou Garenganze), avec pour capitale Bunkeya.",
      "Msiri contrôle les mines de cuivre et le commerce entre l'océan Indien et l'Atlantique. Son royaume devient l'un des plus puissants de la région.",
      "En 1891, Léopold II envoie plusieurs expéditions pour s'emparer du Katanga et de ses richesses. Msiri refuse de signer un traité et de hisser le drapeau de l'État indépendant du Congo. Le 20 décembre 1891, il est abattu par le capitaine Omer Bodson, membre de l'expédition Stairs, qui est lui-même tué aussitôt par un garde de Msiri. Le Katanga passe sous contrôle léopoldien."
    ],
    enfants: "Msiri était un roi puissant du Katanga. Quand les envoyés de Léopold II lui ont demandé d'obéir, il a dit « Non ! ». Ils l'ont tué, et ils ont pris le Katanga et son cuivre.",
    pourquoi: "La mort de Msiri montre que le Katanga a été conquis par la violence, à cause de ses richesses minières.",
    saviez: "Les descendants de Msiri, les Mwami Mwenda, règnent encore aujourd'hui à Bunkeya comme autorités coutumières.",
    liens: ["eic-naissance", "yeke"]
  },

  /* ============================ 4. CONQUÊTE ============================ */
  {
    id: "conf-bruxelles", epoque: "conquete", annee: 1876, date: "Septembre 1876",
    titre: "La Conférence géographique de Bruxelles", icone: "🗺️", lieu: "Palais royal de Bruxelles",
    resume: "Léopold II se présente comme un philanthrope… pour préparer la conquête.",
    recit: [
      "En septembre 1876, Léopold II réunit à Bruxelles des explorateurs et géographes européens. Officiellement, il s'agit de « science » et de lutte contre l'esclavage. Il crée l'Association internationale africaine (AIA).",
      "En réalité, le roi veut une colonie. La Belgique, petit pays, ne s'y intéresse pas : il agit donc en son nom propre, en cachant ses véritables intentions derrière des organisations aux noms trompeurs (Comité d'études du Haut-Congo, puis Association internationale du Congo).",
      "Cette stratégie de communication sera l'une des plus grandes manipulations diplomatiques du XIXᵉ siècle."
    ],
    enfants: "Le roi Léopold II a invité des savants et leur a dit : « Je veux aider l'Afrique ! » Mais en vrai, il voulait le Congo pour devenir très riche.",
    pourquoi: "Il faut apprendre à reconnaître les beaux discours qui cachent le pillage : c'est une leçon toujours actuelle.",
    saviez: "Léopold II n'a jamais mis les pieds au Congo de toute sa vie.",
    liens: ["stanley-1", "berlin"]
  },
  {
    id: "stanley-1", epoque: "conquete", annee: 1877, date: "1874 – 1877",
    titre: "Stanley traverse l'Afrique et descend le fleuve", icone: "🧭", lieu: "De Zanzibar à Boma",
    resume: "Une expédition violente révèle à l'Europe le cours du fleuve Congo.",
    recit: [
      "Henry Morton Stanley, journaliste et explorateur, célèbre pour avoir « retrouvé » Livingstone en 1871, part de Zanzibar en 1874. Il traverse le continent, descend le Lualaba puis le fleuve Congo et atteint Boma, sur l'Atlantique, le 9 août 1877, après 999 jours.",
      "Son expédition est marquée par de nombreux combats contre des populations riveraines qui refusent son passage : Stanley lui-même se vante d'avoir livré des dizaines d'affrontements. Des centaines de porteurs africains meurent en chemin.",
      "En Europe, son récit « À travers le continent mystérieux » révèle que le fleuve est navigable sur des milliers de kilomètres au-dessus des chutes. Léopold II comprend immédiatement l'intérêt économique et engage Stanley."
    ],
    enfants: "Stanley a traversé toute l'Afrique à pied et en bateau. Il a suivi notre fleuve jusqu'à la mer. Mais il était souvent violent avec les gens qu'il rencontrait.",
    pourquoi: "Ce voyage ouvre la porte à la conquête coloniale.",
    saviez: "Les Congolais surnommaient Stanley « Bula Matari » (« celui qui casse les pierres »), un nom qui désignera ensuite l'État colonial tout entier.",
    liens: ["stanley-2", "conf-bruxelles"]
  },
  {
    id: "stanley-2", epoque: "conquete", annee: 1881, date: "1879 – 1884",
    titre: "Les « traités » de Stanley et la fondation de Léopoldville", icone: "📜", lieu: "Vivi, Léopoldville, le long du fleuve",
    resume: "Des centaines de chefs signent des papiers qu'ils ne peuvent pas lire.",
    recit: [
      "De 1879 à 1884, Stanley, au service de Léopold II, construit une route et des postes le long du fleuve : Vivi, Isangila, Manyanga… En décembre 1881, il fonde un poste près des villages teke de Kintambo, qu'il nomme Léopoldville.",
      "Il fait signer à des centaines de chefs locaux des « traités » écrits en anglais ou en français. En échange de quelques tissus, bouteilles de gin ou uniformes, les chefs cèdent, sans le savoir, leurs terres et leur souveraineté. Beaucoup croyaient conclure une simple alliance d'amitié.",
      "Ces traités, juridiquement et moralement contestables, serviront de base à Léopold II pour réclamer le Congo devant les puissances européennes."
    ],
    enfants: "Stanley donnait des cadeaux aux chefs et leur faisait signer des papiers. Les chefs pensaient signer un papier d'amitié, mais en vrai, ils donnaient leur terre au roi Léopold !",
    pourquoi: "C'est l'acte de naissance frauduleux de la colonisation du Congo.",
    saviez: "Léopoldville est devenue Kinshasa en 1966. C'est aujourd'hui l'une des plus grandes villes d'Afrique, avec plus de 17 millions d'habitants selon les estimations.",
    liens: ["teke-makoko", "berlin"]
  },
  {
    id: "berlin", epoque: "conquete", annee: 1885, date: "15 novembre 1884 – 26 février 1885",
    titre: "La Conférence de Berlin : l'Afrique partagée sans les Africains", icone: "✂️", lieu: "Berlin (Allemagne)",
    resume: "Quatorze États fixent les règles du partage de l'Afrique. Aucun Africain n'est présent.",
    recit: [
      "À l'invitation du chancelier allemand Otto von Bismarck, quatorze États (dont l'Allemagne, la France, la Grande-Bretagne, le Portugal, la Belgique et les États-Unis) se réunissent à Berlin. L'Association internationale du Congo de Léopold II n'y siège pas officiellement, mais obtient en marge la reconnaissance de la plupart des puissances.",
      "L'Acte général du 26 février 1885 proclame la liberté de commerce et de navigation dans le bassin du Congo et la « lutte contre la traite ». Il fixe une règle : pour revendiquer un territoire, il faut l'« occuper effectivement ». C'est le signal de la course à la conquête.",
      "Contrairement à une idée répandue, la conférence n'a pas tracé toutes les frontières de l'Afrique, mais elle a donné un cadre et une légitimité au partage. Léopold II, par des accords bilatéraux, obtient la reconnaissance de son immense territoire."
    ],
    enfants: "Des chefs d'Europe se sont réunis autour d'une table à Berlin et ont décidé comment se partager l'Afrique, comme on partage un gâteau. Aucun Africain n'était invité !",
    pourquoi: "Berlin symbolise le mépris de la souveraineté africaine. Les frontières héritées de cette époque pèsent encore sur l'Afrique.",
    saviez: "Les frontières de la RDC d'aujourd'hui sont, pour l'essentiel, celles qui ont été négociées entre 1884 et 1894.",
    liens: ["eic-naissance", "stanley-2"]
  },
  {
    id: "eic-naissance", epoque: "conquete", annee: 1885.5, date: "1ᵉʳ juillet – 1ᵉʳ août 1885",
    titre: "Naissance de l'État indépendant du Congo", icone: "⭐", lieu: "Boma (capitale), Bruxelles",
    resume: "Un pays de 2,3 millions de km² devient la propriété privée d'un roi.",
    recit: [
      "Le 1ᵉʳ juillet 1885, l'État indépendant du Congo est proclamé dans le Bas-Congo. Le 1ᵉʳ août, Léopold II notifie aux puissances qu'il en est le souverain, à titre personnel. Le Parlement belge l'a autorisé à être roi de deux États distincts.",
      "Le nouvel État adopte le drapeau bleu à étoile d'or de l'Association internationale africaine. Sa capitale est d'abord Vivi, puis Boma à partir de 1886 ; Léopoldville ne deviendra capitale qu'en 1929.",
      "Pour les Congolais, rien n'est « indépendant » : ils n'ont jamais été consultés. Une période de conquête militaire et d'exploitation commence."
    ],
    enfants: "Le roi Léopold II a dit : « Le Congo est à moi ! » Il l'a appelé « État indépendant du Congo », mais ce n'était pas du tout indépendant pour les Congolais.",
    pourquoi: "C'est un cas unique dans l'histoire : un territoire immense appartenant à un seul homme.",
    saviez: "L'étoile d'or sur fond bleu de ce drapeau a été reprise et réinterprétée dans tous les drapeaux du Congo indépendant, comme symbole d'espoir.",
    liens: ["berlin", "force-publique"]
  },

  /* ============================ 5. EIC ============================ */
  {
    id: "force-publique", epoque: "eic", annee: 1888, date: "1888",
    titre: "Création de la Force publique", icone: "🪖", lieu: "Tout le territoire",
    resume: "Une armée coloniale, avec des officiers européens et des soldats africains, pour conquérir et contraindre.",
    recit: [
      "En 1888, l'EIC crée la Force publique : une armée commandée par des officiers européens (belges, scandinaves, italiens…) et composée de soldats africains, d'abord recrutés à Zanzibar, en Afrique de l'Ouest, puis de plus en plus au Congo, souvent de force.",
      "Elle sert à conquérir le territoire, à combattre les résistances et à faire respecter les quotas de caoutchouc. Elle utilise la chicotte, un fouet en peau d'hippopotame séchée, symbole de toute la période coloniale.",
      "Ironie de l'histoire : cette même armée, formée de soldats congolais, deviendra l'armée nationale à l'indépendance, puis les FARDC d'aujourd'hui en sont les lointaines héritières."
    ],
    enfants: "Léopold II a créé une armée, la Force publique. Les chefs étaient des Blancs et les soldats des Africains. Ils frappaient les gens avec un fouet très dur, la chicotte.",
    pourquoi: "La Force publique est l'outil principal de la terreur coloniale, mais aussi un lieu où des soldats congolais ont développé courage et compétences militaires.",
    saviez: "La chicotte n'a été supprimée que dans les toutes dernières années de la colonisation, dans les années 1950.",
    liens: ["caoutchouc", "resistances-eic"]
  },
  {
    id: "chemin-de-fer", epoque: "eic", annee: 1898, date: "1890 – 1898",
    titre: "Le chemin de fer Matadi–Léopoldville", icone: "🚂", lieu: "Matadi → Léopoldville",
    resume: "Près de 400 km de voie ferrée construits au prix de milliers de vies.",
    recit: [
      "Les chutes du fleuve entre Matadi et Léopoldville empêchent la navigation. Il faut donc construire une voie ferrée pour transporter les marchandises de l'intérieur vers l'océan. Les travaux commencent en 1890.",
      "Les conditions sont terribles : relief montagneux, maladies, accidents, mauvais traitements. Des milliers de travailleurs, venus du Congo mais aussi d'Afrique de l'Ouest, des Caraïbes et de Chine, y laissent la vie.",
      "La ligne est inaugurée en 1898. Elle permet d'exporter l'ivoire et surtout le caoutchouc en grande quantité."
    ],
    enfants: "Pour transporter les richesses du Congo jusqu'à la mer, les colons ont fait construire un train. Beaucoup d'ouvriers sont morts en le construisant.",
    pourquoi: "Chaque infrastructure coloniale a été construite avec le sang et la sueur des Africains.",
    saviez: "Un dicton disait qu'« un mort par traverse » avait été nécessaire pour construire la ligne. C'est une image, mais elle traduit l'ampleur du drame.",
    liens: ["caoutchouc", "force-publique"]
  },
  {
    id: "campagne-arabe", epoque: "eic", annee: 1893, date: "1892 – 1894",
    titre: "La « campagne arabe » et la conquête de l'Est", icone: "🏹", lieu: "Maniema, Lomami",
    resume: "L'EIC combat les marchands arabo-swahilis… pour prendre leur place.",
    recit: [
      "Entre 1892 et 1894, la Force publique affronte les marchands arabo-swahilis de l'Est. Léopold II présente cette guerre comme une croisade antiesclavagiste. En réalité, il s'agit surtout de contrôler l'ivoire et les territoires de l'Est.",
      "Un acteur clé est le chef songye-tetela Ngongo Lutete, ancien allié des Arabo-Swahilis, qui passe du côté de l'EIC en 1892. Malgré son rôle décisif, il est accusé de trahison et exécuté par les officiers de l'EIC en septembre 1893, sans véritable procès. Cette exécution provoquera la colère de ses soldats batetela.",
      "La conquête de l'Est est achevée en 1894. Mais la fin de la traite arabe ne libère pas les Congolais : un nouveau système d'exploitation commence."
    ],
    enfants: "Léopold II a fait la guerre aux marchands d'esclaves de l'Est. Il disait qu'il voulait libérer les gens. Mais en vrai, il voulait prendre leur place et l'ivoire.",
    pourquoi: "Cette guerre montre comment l'antiesclavagisme a servi de justification à la conquête coloniale.",
    saviez: "La ville de Kasongo, au Maniema, était l'un des plus grands centres urbains de l'Est avant la guerre.",
    liens: ["traite-swahilie", "resistances-eic"]
  },
  {
    id: "caoutchouc", epoque: "eic", annee: 1895, date: "1895 – 1908",
    titre: "Le caoutchouc rouge : le crime de Léopold II", icone: "🩸", lieu: "Équateur, Lulonga, Kasaï, Uele, Ituri…",
    resume: "Travail forcé, otages, villages brûlés, mains coupées : un système de terreur pour le profit.",
    recit: [
      "Dans les années 1890, l'invention du pneu gonflable et l'essor de l'automobile et de la bicyclette font exploser la demande mondiale de caoutchouc. Le Congo possède des lianes sauvages qui en produisent. Léopold II impose un système : chaque village doit livrer un quota de caoutchouc.",
      "Pour atteindre les quotas, les agents de l'État et des sociétés concessionnaires (comme l'Abir ou la Société anversoise) prennent des femmes et des enfants en otage, fouettent, brûlent des villages, tuent. Les soldats doivent rendre compte de chaque balle : des mains sont coupées comme « preuves », parfois sur des vivants. Les hommes passent des semaines en forêt pour récolter le caoutchouc, les champs sont abandonnés, la famine et les maladies (comme la maladie du sommeil) se répandent.",
      "Le 15 mai 1904, à Baringa, le père Nsala de Wala apporte à la missionnaire Alice Seeley Harris la main et le pied de sa fille Boali, âgée de 5 ans, tuée par des miliciens de l'Abir. La photographie qu'elle prend devient une icône mondiale de la dénonciation des crimes coloniaux.",
      "Léopold II amasse une fortune colossale, qui finance des monuments et des palais en Belgique."
    ],
    enfants: "Léopold II forçait les Congolais à ramasser du caoutchouc dans la forêt. Ceux qui n'en ramassaient pas assez étaient punis très méchamment, parfois on leur coupait les mains. C'était terrible et très injuste.",
    pourquoi: "C'est l'un des crimes coloniaux les plus graves de l'histoire. Les Congolais ont le droit à la vérité, à la mémoire et à la reconnaissance.",
    saviez: "Les arcades du Cinquantenaire à Bruxelles et d'autres monuments ont été financés en partie par les profits du Congo.",
    debat: "Le nombre de victimes reste débattu : certains auteurs parlent d'une diminution de la population de plusieurs millions (le chiffre de 10 millions, popularisé par Adam Hochschild, s'appuie sur des estimations très incertaines). Les historiens s'accordent sur une catastrophe démographique majeure, causée par les violences, la famine, la fuite et les maladies.",
    liens: ["resistances-eic", "casement", "force-publique"]
  },
  {
    id: "resistances-eic", epoque: "eic", annee: 1897, date: "1895 – 1908",
    titre: "Les Congolais résistent : révoltes batetela, Budja, Yaka…", icone: "✊🏾", lieu: "Luluabourg, Ituri, Uele, Kwango…",
    resume: "Partout, des Congolais prennent les armes contre l'oppression.",
    recit: [
      "En juillet 1895, à Luluabourg, des soldats batetela de la Force publique, révoltés notamment par l'exécution de leur chef Ngongo Lutete, se mutinent. Ils résistent pendant des années dans le Kasaï et le Lomami.",
      "En 1897, lors de l'expédition du baron Dhanis vers le Nil, une deuxième grande révolte éclate parmi les soldats batetela. Pendant près de dix ans, ces révoltés mènent une guérilla dans l'Est.",
      "Les Budja de l'Équateur (1903-1905), les Yaka du Kwango, les Luba, les Sanga, les Chokwe et bien d'autres organisent aussi des résistances. Ils ont souvent été vaincus par les fusils modernes, mais ils n'ont jamais accepté la domination. Ces combattants sont les premiers héros de la libération congolaise."
    ],
    enfants: "Les Congolais n'étaient pas d'accord avec Léopold II ! Beaucoup se sont battus pour se défendre, même avec des armes plus faibles. Ce sont nos premiers héros de la liberté.",
    pourquoi: "On présente souvent les Congolais comme des victimes passives. C'est faux : ils ont résisté, partout et longtemps.",
    saviez: "Certains révoltés batetela n'ont été vaincus qu'au début du XXᵉ siècle, plus de 10 ans après le début de leur révolte.",
    liens: ["caoutchouc", "campagne-arabe"]
  },
  {
    id: "casement", epoque: "eic", annee: 1904, date: "1890 – 1905",
    titre: "Le monde découvre la vérité : Williams, Sheppard, Morel, Casement", icone: "📰", lieu: "Congo, Londres, États-Unis",
    resume: "La première grande campagne internationale pour les droits humains.",
    recit: [
      "Dès 1890, l'Afro-Américain George Washington Williams écrit une « Lettre ouverte » à Léopold II dénonçant les crimes de l'EIC : il emploie l'une des premières fois l'expression « crimes contre l'humanité ». Le missionnaire afro-américain William Sheppard documente les atrocités au Kasaï.",
      "Le journaliste britannique Edmund Dene Morel, employé d'une compagnie maritime, remarque que les bateaux vont au Congo chargés d'armes et reviennent chargés de caoutchouc et d'ivoire, sans marchandises pour payer les Congolais : la preuve d'un système de travail forcé. En 1904, il fonde la Congo Reform Association.",
      "Le diplomate britannique Roger Casement enquête sur place et publie son rapport en 1904. Mark Twain écrit « Le Soliloque du roi Léopold » (1905), Arthur Conan Doyle « Le Crime du Congo » (1909). Sous la pression, une commission d'enquête de l'EIC confirme les abus en 1905."
    ],
    enfants: "Des journalistes et des missionnaires ont pris des photos et écrit des livres pour dire au monde entier : « Au Congo, il se passe des choses horribles ! » Grâce à eux, le monde s'est réveillé.",
    pourquoi: "Cette mobilisation est l'ancêtre des grandes campagnes humanitaires modernes, et elle est née du drame congolais.",
    saviez: "Le romancier Joseph Conrad, qui a remonté le fleuve en 1890, s'est inspiré de ce qu'il a vu pour écrire « Au cœur des ténèbres ».",
    liens: ["caoutchouc", "reprise-belge"]
  },
  {
    id: "reprise-belge", epoque: "eic", annee: 1908, date: "15 novembre 1908",
    titre: "Léopold II cède le Congo à la Belgique", icone: "🔁", lieu: "Bruxelles",
    resume: "Sous la pression internationale, le Congo devient une colonie belge.",
    recit: [
      "Face au scandale international, la Belgique accepte de reprendre le Congo. Le Parlement belge vote la reprise à la fin de l'été, la loi est promulguée le 18 octobre 1908, et le 15 novembre 1908, l'État indépendant du Congo devient le Congo belge.",
      "Avant de céder, Léopold II fait brûler une grande partie des archives de l'EIC : selon un témoin, les fours de ses bureaux brûlèrent pendant huit jours. Il aurait déclaré : « Je leur donnerai mon Congo, mais ils n'ont pas le droit de savoir ce que j'y ai fait. »",
      "Léopold II meurt en décembre 1909. La Belgique hérite d'une colonie, mais aussi d'une immense responsabilité morale qu'elle mettra plus d'un siècle à reconnaître."
    ],
    enfants: "Le monde était tellement en colère contre Léopold II qu'il a dû donner le Congo à la Belgique. Avant, il a brûlé ses papiers secrets pour cacher ses crimes.",
    pourquoi: "C'est la fin du régime personnel de Léopold II, mais pas la fin de la colonisation.",
    saviez: "En juin 2020, le roi Philippe de Belgique a exprimé pour la première fois ses « plus profonds regrets » pour les blessures du passé colonial, dans une lettre adressée au président Tshisekedi.",
    liens: ["casement", "trilogie"]
  },

  /* ============================ 6. CONGO BELGE ============================ */
  {
    id: "trilogie", epoque: "congo-belge", annee: 1909, date: "1908 – 1950",
    titre: "La « trilogie coloniale » : l'État, l'Église et les entreprises", icone: "🏭", lieu: "Katanga, Kasaï, Kwilu, partout",
    resume: "Un système de domination totale de la vie des Congolais.",
    recit: [
      "La Charte coloniale de 1908 organise le Congo belge. Trois forces s'allient : l'administration coloniale, les missions chrétiennes (qui contrôlent l'éducation et la santé) et les grandes sociétés : l'Union minière du Haut-Katanga (1906) pour le cuivre, la Forminière pour les diamants du Kasaï, les Huileries du Congo belge (Lever, 1911) pour l'huile de palme.",
      "Les Congolais doivent payer un impôt, ce qui les oblige à travailler pour les entreprises. À partir de 1917, les cultures obligatoires (coton, riz, manioc…) sont imposées dans les campagnes. Le paternalisme colonial considère les Congolais comme de « grands enfants ».",
      "Le Congo devient l'une des colonies les plus rentables du monde. Le système scolaire primaire est assez développé, mais l'enseignement supérieur est refusé aux Congolais : à l'indépendance, le pays ne compte qu'une poignée de diplômés universitaires."
    ],
    enfants: "Pendant la colonisation belge, les Congolais devaient travailler dans les mines et les plantations, payer des impôts et obéir. Les enfants pouvaient aller à l'école primaire, mais presque jamais à l'université.",
    pourquoi: "Le manque de cadres formés à l'indépendance n'était pas un accident, mais le résultat d'une politique délibérée.",
    saviez: "En 1960, on comptait selon les sources entre 15 et 30 diplômés universitaires congolais pour un pays de près de 15 millions d'habitants.",
    liens: ["reprise-belge", "kimbangu", "uranium"]
  },
  {
    id: "tabora", epoque: "congo-belge", annee: 1916, date: "19 septembre 1916",
    titre: "Les héros congolais de Tabora (Première Guerre mondiale)", icone: "🎖️", lieu: "Tabora (Tanzanie actuelle)",
    resume: "La Force publique remporte une victoire décisive contre l'armée allemande en Afrique de l'Est.",
    recit: [
      "Pendant la Première Guerre mondiale, l'Allemagne possède une colonie en Afrique de l'Est (actuelles Tanzanie, Rwanda, Burundi). Les soldats congolais de la Force publique défendent d'abord la frontière du Kivu puis passent à l'offensive.",
      "Le 19 septembre 1916, après de durs combats, ils prennent la ville de Tabora, un centre stratégique allemand. Des dizaines de milliers de porteurs congolais, réquisitionnés, ont aussi souffert et sont morts pendant ces campagnes.",
      "Paul Panda Farnana, premier Congolais diplômé d'une école supérieure en Europe (agronome), s'engage comme volontaire en Belgique en 1914 et est fait prisonnier par les Allemands. Il deviendra un pionnier du nationalisme congolais."
    ],
    enfants: "Pendant une grande guerre en 1916, des soldats congolais très courageux ont gagné une bataille importante à Tabora. Ce sont des héros oubliés !",
    pourquoi: "Le sang congolais a contribué à la victoire des Alliés. Ces soldats méritent notre reconnaissance.",
    saviez: "Grâce à cette victoire, la Belgique a obtenu l'administration du Rwanda et du Burundi après la guerre.",
    liens: ["saio", "panda-farnana"]
  },
  {
    id: "kimbangu", epoque: "congo-belge", annee: 1921, date: "6 avril 1921 – 12 octobre 1951",
    titre: "Simon Kimbangu, le prophète de Nkamba", icone: "🕊️", lieu: "Nkamba (Kongo Central) – Élisabethville",
    resume: "Un prédicateur kongo attire des foules immenses ; la colonie le condamne à mort.",
    recit: [
      "Le 6 avril 1921, à Nkamba, un catéchiste baptiste nommé Simon Kimbangu commence à prêcher et, selon ses fidèles, à guérir des malades. En quelques semaines, des milliers de personnes accourent. Il prêche la foi, la morale, l'abandon des fétiches… et redonne aux Congolais une immense fierté : Dieu parle aussi par un Noir.",
      "Les autorités coloniales et certaines missions y voient une menace. Kimbangu est arrêté en septembre 1921, jugé par un conseil de guerre et condamné à mort. Sa peine est commuée en prison à vie. Il est enfermé à Élisabethville (Lubumbashi), à plus de 2 000 km de chez lui, pendant 30 ans, jusqu'à sa mort le 12 octobre 1951. Des milliers de ses fidèles sont déportés à travers la colonie.",
      "Son Église, l'Église de Jésus-Christ sur la Terre par son envoyé spécial Simon Kimbangu (EJCSK), est reconnue officiellement en 1959. C'est aujourd'hui l'une des plus grandes Églises africaines indépendantes."
    ],
    enfants: "Simon Kimbangu priait pour les malades et parlait de Dieu. Des milliers de gens venaient l'écouter. Les colons ont eu peur et l'ont mis en prison pendant 30 ans. Il est resté fort et digne jusqu'au bout.",
    pourquoi: "Kimbangu est un symbole de résistance spirituelle et de dignité africaine face à la domination coloniale.",
    saviez: "Nkamba, son village natal, est appelé par les kimbanguistes « la Nouvelle Jérusalem ».",
    liens: ["kimpa-vita", "pende"]
  },
  {
    id: "pende", epoque: "congo-belge", annee: 1931, date: "1931",
    titre: "La révolte des Pende", icone: "🔥", lieu: "Kwilu (Kilamba)",
    resume: "Épuisés par l'exploitation, les Pende se révoltent ; la répression fait des centaines de morts.",
    recit: [
      "Au début des années 1930, la crise économique mondiale fait chuter les prix de l'huile de palme. Les Pende du Kwilu, qui récoltent les noix de palme pour les Huileries du Congo belge, voient leurs revenus s'effondrer tandis que les impôts restent élevés. Les abus des recruteurs et des agents sont nombreux.",
      "En juin 1931, après des violences commises par un agent colonial, les Pende se révoltent ; un agent territorial, Maximilien Balot, est tué. La répression de la Force publique est terrible : des centaines de Pende sont tués, selon les estimations.",
      "Cette révolte, et d'autres moins connues, montrent que la paix coloniale n'était qu'apparente."
    ],
    enfants: "Les Pende étaient fatigués de travailler sans gagner d'argent et d'être maltraités. Ils se sont révoltés, mais l'armée coloniale les a punis très durement.",
    pourquoi: "La révolte des Pende est un épisode majeur de la résistance paysanne congolaise. Le Kwilu sera d'ailleurs le berceau de la rébellion muleliste en 1964.",
    saviez: "Une commission d'enquête belge a reconnu à l'époque une partie des abus qui ont provoqué la révolte.",
    liens: ["kimbangu", "trilogie", "mulele"]
  },
  {
    id: "saio", epoque: "congo-belge", annee: 1941, date: "3 juillet 1941",
    titre: "Saïo : la victoire congolaise sur l'Italie fasciste", icone: "🏅", lieu: "Saïo (Éthiopie)",
    resume: "La Force publique fait capituler une armée italienne entière, avec un général et des milliers de soldats.",
    recit: [
      "Pendant la Seconde Guerre mondiale, la Belgique est occupée par l'Allemagne nazie, mais le Congo continue la guerre aux côtés des Alliés. La Force publique envoie un corps expéditionnaire en Éthiopie, occupée par l'Italie fasciste.",
      "Après avoir traversé des milliers de kilomètres, les soldats congolais remportent les combats d'Asosa puis de Saïo. Le 3 juillet 1941, le général italien Pietro Gazzera capitule avec plusieurs milliers d'hommes.",
      "Les troupes congolaises serviront ensuite au Nigeria, en Égypte, en Palestine. L'effort de guerre est immense au Congo même : production forcée de caoutchouc, de cuivre, d'étain… souvent au prix d'un travail épuisant."
    ],
    enfants: "Pendant la Deuxième Guerre mondiale, des soldats congolais sont allés jusqu'en Éthiopie et ont battu l'armée italienne. Un général italien s'est rendu devant eux !",
    pourquoi: "Les Congolais ont contribué à la libération du monde contre le fascisme. Cette mémoire est une fierté nationale.",
    saviez: "À Kinshasa, un monument et des noms de rues rappellent les victoires de la Force publique.",
    liens: ["tabora", "uranium"]
  },
  {
    id: "uranium", epoque: "congo-belge", annee: 1945, date: "1942 – 1945",
    titre: "L'uranium de Shinkolobwe et la bombe atomique", icone: "☢️", lieu: "Shinkolobwe (Haut-Katanga)",
    resume: "L'uranium congolais a servi au projet Manhattan.",
    recit: [
      "La mine de Shinkolobwe, au Katanga, contenait un minerai d'uranium d'une richesse exceptionnelle. En 1940, le directeur de l'Union minière, Edgar Sengier, fait expédier à New York plus d'un millier de tonnes de minerai, par peur qu'il tombe aux mains des nazis.",
      "En 1942, les États-Unis achètent ce minerai : il fournit une grande partie de l'uranium utilisé par le projet Manhattan, qui fabrique les bombes atomiques larguées sur Hiroshima et Nagasaki en août 1945.",
      "Les mineurs congolais qui ont extrait ce minerai ont travaillé sans protection contre la radioactivité. Leur histoire a longtemps été ignorée."
    ],
    enfants: "Un métal très spécial, l'uranium, venait d'une mine du Katanga. Il a servi à fabriquer la bombe atomique pendant la guerre. Les mineurs congolais n'étaient pas protégés contre ce métal dangereux.",
    pourquoi: "Le Congo a été au cœur de l'histoire mondiale du XXᵉ siècle, sans jamais en recevoir la reconnaissance.",
    saviez: "Grâce à l'uranium congolais, la Belgique a pu développer sa recherche nucléaire après la guerre.",
    liens: ["saio", "trilogie"]
  },
  {
    id: "evolues", epoque: "congo-belge", annee: 1950, date: "1944 – 1956",
    titre: "Grèves, mutineries et « évolués » : la conscience s'éveille", icone: "📚", lieu: "Élisabethville, Luluabourg, Léopoldville",
    resume: "Des travailleurs, des soldats et des intellectuels réclament leurs droits.",
    recit: [
      "En décembre 1941, les mineurs de l'Union minière font grève à Élisabethville ; les tirs de la troupe font des dizaines de morts. En février 1944, une mutinerie éclate dans la garnison de Luluabourg. En 1945, les dockers de Matadi se soulèvent.",
      "Après la guerre, une petite élite de Congolais instruits — appelés les « évolués » par les colons — commis, enseignants, infirmiers, journalistes, s'organise en associations. Ils obtiennent la « carte du mérite civique » (1948) et l'« immatriculation » (1952), mais restent des citoyens de seconde zone.",
      "En 1954 ouvre l'université Lovanium à Léopoldville, première université du pays. Des revues comme La Voix du Congolais permettent aux évolués de s'exprimer. Parmi eux : un jeune employé des postes de Stanleyville nommé Patrice Lumumba."
    ],
    enfants: "Des Congolais qui avaient étudié ont commencé à écrire dans les journaux et à dire : « Nous aussi, nous voulons les mêmes droits que les Blancs ! »",
    pourquoi: "Ces années ont formé la génération qui conduira le Congo à l'indépendance.",
    saviez: "Avant 1954, un Congolais qui voulait aller à l'université devait se former au séminaire, souvent pour devenir prêtre.",
    liens: ["manifestes", "lumumba-mnc"]
  },
  {
    id: "manifestes", epoque: "congo-belge", annee: 1956, date: "1955 – 1956",
    titre: "Le plan Van Bilsen et les manifestes de 1956", icone: "📢", lieu: "Léopoldville",
    resume: "Un professeur belge propose l'indépendance en 30 ans ; les Congolais répondent : « Tout de suite ! »",
    recit: [
      "En 1955, le professeur belge Jef Van Bilsen publie un « plan de trente ans pour l'émancipation politique de l'Afrique belge ». Pour beaucoup de colons, c'est une provocation ; pour les Congolais, c'est beaucoup trop long.",
      "En juillet 1956, un groupe d'intellectuels catholiques publie le manifeste « Conscience africaine », qui réclame une émancipation progressive. En août 1956, l'ABAKO (Association des Bakongo), dirigée par Joseph Kasa-Vubu, publie un contre-manifeste radical : elle exige l'indépendance immédiate et la liberté de créer des partis politiques.",
      "En 1957, les premières élections municipales sont organisées dans les grandes villes : Kasa-Vubu devient bourgmestre de la commune de Dendale, à Léopoldville. Le mouvement est lancé."
    ],
    enfants: "Un Belge a dit : « Le Congo pourra être libre dans 30 ans. » Mais les Congolais ont répondu : « Non ! Nous voulons être libres maintenant ! »",
    pourquoi: "1956 est l'année où l'indépendance devient une revendication publique et assumée.",
    saviez: "L'ABAKO était d'abord une association culturelle pour défendre la langue kikongo, avant de devenir un parti politique.",
    liens: ["evolues", "lumumba-mnc"]
  },
  {
    id: "lumumba-mnc", epoque: "congo-belge", annee: 1958, date: "10 octobre – décembre 1958",
    titre: "Naissance du MNC et Lumumba à Accra", icone: "🎙️", lieu: "Léopoldville, Accra (Ghana)",
    resume: "Un parti national, au-dessus des ethnies, et un leader panafricain se révèlent.",
    recit: [
      "En 1958, l'Exposition universelle de Bruxelles fait venir des centaines de Congolais en Belgique — certains sont même exposés dans un « village congolais » humiliant. Ils y rencontrent d'autres Africains et des idées nouvelles. Le général de Gaulle, à Brazzaville, propose l'autodétermination aux colonies françaises, juste de l'autre côté du fleuve.",
      "Le 10 octobre 1958, le Mouvement national congolais (MNC) est créé. Son ambition : un Congo uni, sans division ethnique ou régionale. Patrice Emery Lumumba en devient rapidement le leader.",
      "En décembre 1958, Lumumba participe à la Conférence des peuples africains à Accra, organisée par Kwame Nkrumah. Il y déclare que l'indépendance « n'est pas un cadeau, mais un droit ». Il rentre au Congo transformé en figure panafricaine."
    ],
    enfants: "En 1958, Patrice Lumumba et ses amis ont créé un parti politique, le MNC, pour que tous les Congolais, de toutes les tribus, s'unissent et réclament la liberté.",
    pourquoi: "Le MNC est le premier grand parti national, dont l'idéal d'unité reste un modèle.",
    saviez: "Lumumba a été employé des postes, puis directeur commercial d'une brasserie : un orateur exceptionnel, autodidacte.",
    liens: ["manifestes", "emeutes-1959", "lumumba"]
  },
  {
    id: "emeutes-1959", epoque: "congo-belge", annee: 1959, date: "4 janvier 1959",
    titre: "Les émeutes de Léopoldville : le jour où tout a basculé", icone: "🔥", lieu: "Léopoldville",
    resume: "L'interdiction d'une réunion de l'ABAKO déclenche une révolte ; la Belgique promet l'indépendance.",
    recit: [
      "Le 4 janvier 1959, les autorités interdisent une réunion de l'ABAKO. La foule, exaspérée par le chômage, les humiliations et la ségrégation, se soulève. Pendant plusieurs jours, des magasins, des missions et des bâtiments publics sont attaqués.",
      "La répression est sanglante : le bilan officiel est de 49 morts, mais d'autres estimations parlent de plusieurs centaines. Kasa-Vubu et d'autres leaders sont arrêtés.",
      "Le 13 janvier 1959, le roi Baudouin déclare à la radio que la Belgique est décidée à conduire le Congo « sans atermoiements funestes, mais sans précipitation inconsidérée » vers l'indépendance. Le mot interdit est enfin prononcé. Les Congolais honorent chaque 4 janvier les « Martyrs de l'indépendance »."
    ],
    enfants: "Le 4 janvier 1959, les habitants de Léopoldville en avaient assez et se sont révoltés. Beaucoup sont morts. Quelques jours après, le roi des Belges a enfin dit : « Le Congo sera indépendant. »",
    pourquoi: "Le 4 janvier est la journée des Martyrs de l'indépendance, jour férié en RDC.",
    saviez: "En une seule année et demie, le Congo passe d'une colonie « modèle » à un pays indépendant.",
    liens: ["lumumba-mnc", "table-ronde"]
  },
  {
    id: "table-ronde", epoque: "congo-belge", annee: 1960, date: "20 janvier – 20 février 1960",
    titre: "La Table ronde de Bruxelles : la date du 30 juin est fixée", icone: "🤝", lieu: "Bruxelles",
    resume: "Unis, les leaders congolais obtiennent l'indépendance dans un délai de cinq mois.",
    recit: [
      "En janvier 1960, une Table ronde réunit à Bruxelles les représentants de partis congolais et le gouvernement belge. Lumumba, emprisonné après des troubles à Stanleyville, est libéré sous la pression des délégués congolais et rejoint la conférence.",
      "Unis en un « Front commun », les Congolais imposent leur calendrier : l'indépendance est fixée au 30 juin 1960. Les Belges espéraient garder le contrôle de l'économie et de l'armée.",
      "En mai 1960, les élections législatives donnent la première place au MNC-Lumumba. Le 23 juin, Lumumba devient Premier ministre ; le 24 juin, Joseph Kasa-Vubu est élu président de la République par le Parlement."
    ],
    enfants: "Les chefs congolais sont allés à Bruxelles et ont dit d'une seule voix : « Nous voulons l'indépendance le 30 juin 1960 ! » Et ils ont gagné !",
    pourquoi: "La Table ronde est une victoire de l'unité congolaise : quand les Congolais parlent d'une seule voix, ils obtiennent ce qu'ils veulent.",
    saviez: "La chanson « Indépendance Cha Cha » de Joseph Kabasele (Grand Kallé) et l'African Jazz a été composée pendant cette conférence à Bruxelles !",
    liens: ["emeutes-1959", "independance-30-juin"]
  },

  /* ============================ 7. INDÉPENDANCE ============================ */
  {
    id: "independance-30-juin", epoque: "independance", annee: 1960.5, date: "30 juin 1960",
    titre: "Indépendance ! Le discours historique de Lumumba", icone: "🇨🇩", lieu: "Palais de la Nation, Léopoldville",
    resume: "Le Congo devient libre. Lumumba prononce un discours qui entre dans l'histoire.",
    recit: [
      "Le 30 juin 1960, au Palais de la Nation, le roi Baudouin prononce un discours paternaliste, où il présente l'indépendance comme « l'aboutissement de l'œuvre conçue par le génie du roi Léopold II ». Le président Kasa-Vubu répond par un discours modéré.",
      "Alors, sans être prévu au programme, le Premier ministre Patrice Lumumba prend la parole. Il rappelle que l'indépendance a été conquise « par la lutte, une lutte de tous les jours, une lutte ardente et idéaliste ». Il évoque « le travail harassant exigé en échange de salaires qui ne nous permettaient ni de manger à notre faim », « les ironies, les insultes, les coups que nous devions subir matin, midi et soir, parce que nous étions des nègres ».",
      "Il conclut sur l'espoir : faire du Congo « le point de rayonnement de l'Afrique tout entière ». Les Congolais présents applaudissent longuement. Les Belges sont furieux. Ce discours fait de Lumumba un héros pour toute l'Afrique… et une cible."
    ],
    enfants: "Le 30 juin 1960, le Congo est devenu libre ! Patrice Lumumba a fait un discours très courageux : il a dit la vérité sur la souffrance des Congolais pendant la colonisation. Le 30 juin est notre fête nationale !",
    pourquoi: "Le 30 juin est la fête nationale de la RDC. Le discours de Lumumba est un texte fondateur de la dignité africaine.",
    saviez: "Le nouveau drapeau de 1960 était bleu avec une grande étoile jaune au centre et six petites étoiles à gauche, représentant les six provinces de l'époque.",
    liens: ["table-ronde", "lumumba", "mutinerie"]
  },
  {
    id: "mutinerie", epoque: "independance", annee: 1960.51, date: "5 – 10 juillet 1960",
    titre: "La mutinerie de la Force publique et l'intervention belge", icone: "⚠️", lieu: "Camp Léopold II (Léopoldville), Thysville",
    resume: "« Après l'indépendance = avant l'indépendance » : les soldats se révoltent contre leurs officiers belges.",
    recit: [
      "Le 5 juillet 1960, le général belge Émile Janssens, commandant de la Force publique, écrit au tableau noir devant des soldats congolais : « Après l'indépendance = avant l'indépendance ». Pour les soldats, qui n'ont aucun officier congolais, c'est une provocation.",
      "Les soldats se mutinent à Léopoldville et à Thysville. Lumumba renvoie Janssens, africanise l'armée, qui devient l'Armée nationale congolaise (ANC), et nomme Victor Lundula commandant en chef et Joseph-Désiré Mobutu chef d'état-major.",
      "Prétextant la protection de ses ressortissants, la Belgique envoie ses troupes dès le 10 juillet, sans l'accord du gouvernement congolais : c'est une violation de la souveraineté du jeune État."
    ],
    enfants: "Juste après l'indépendance, les soldats congolais se sont fâchés parce que leurs chefs étaient toujours des Belges. La Belgique a envoyé ses soldats sans demander la permission.",
    pourquoi: "Cette crise ouvre la porte à toutes les ingérences étrangères.",
    saviez: "À l'indépendance, il n'y avait aucun officier congolais dans la Force publique : le grade le plus élevé était celui d'adjudant.",
    liens: ["independance-30-juin", "katanga"]
  },
  {
    id: "katanga", epoque: "independance", annee: 1960.52, date: "11 juillet 1960 – 15 janvier 1963",
    titre: "La sécession du Katanga et du Sud-Kasaï", icone: "💔", lieu: "Élisabethville, Bakwanga",
    resume: "Soutenues par des intérêts miniers et belges, deux provinces riches tentent de quitter le Congo.",
    recit: [
      "Le 11 juillet 1960, Moïse Tshombe proclame l'indépendance du Katanga, la province la plus riche en cuivre, cobalt et uranium. Il est soutenu par l'Union minière, des officiers et conseillers belges, puis par des mercenaires étrangers.",
      "Le 8 août 1960, Albert Kalonji proclame à son tour l'« État minier du Sud-Kasaï », riche en diamants. Lorsque l'armée nationale tente de reprendre le Sud-Kasaï en août 1960, des massacres de civils luba ont lieu.",
      "Lumumba demande l'aide de l'ONU, qui envoie des Casques bleus (ONUC) mais refuse au début d'attaquer les sécessionnistes. Il se tourne alors vers l'URSS, ce qui fait de lui l'ennemi des Américains en pleine guerre froide. La sécession katangaise prend fin le 15 janvier 1963 après des opérations de l'ONU."
    ],
    enfants: "Deux régions très riches du Congo, le Katanga et le Sud-Kasaï, ont voulu devenir des pays séparés, poussées par des étrangers qui voulaient garder les mines. Finalement, le Congo est resté uni !",
    pourquoi: "La bataille pour l'unité nationale a été gagnée. C'est l'une des grandes leçons de notre histoire : nos richesses attirent ceux qui veulent nous diviser.",
    saviez: "Le secrétaire général de l'ONU, Dag Hammarskjöld, est mort dans le crash mystérieux de son avion à Ndola (Rhodésie du Nord) le 18 septembre 1961, alors qu'il cherchait à négocier avec Tshombe.",
    liens: ["mutinerie", "lumumba-assassinat"]
  },
  {
    id: "lumumba-assassinat", epoque: "independance", annee: 1961, date: "17 janvier 1961",
    titre: "L'assassinat de Patrice Lumumba, Maurice Mpolo et Joseph Okito", icone: "🕯️", lieu: "Près d'Élisabethville (Katanga)",
    resume: "Le héros de l'indépendance est tué à 35 ans, avec la complicité de puissances étrangères.",
    recit: [
      "Le 5 septembre 1960, le président Kasa-Vubu révoque Lumumba, qui révoque à son tour le président. Le 14 septembre, le colonel Mobutu « neutralise » les deux hommes et prend le contrôle, avec le soutien des États-Unis et de la Belgique. Lumumba est placé en résidence surveillée.",
      "Fin novembre 1960, Lumumba s'échappe pour rejoindre ses partisans à Stanleyville. Il est capturé en chemin, près de la rivière Sankuru, frappé et humilié devant les caméras. Le 17 janvier 1961, il est livré, avec Maurice Mpolo et Joseph Okito, aux autorités sécessionnistes du Katanga, en présence d'officiers belges. Le soir même, ils sont fusillés. Leurs corps sont ensuite déterrés, découpés et dissous dans l'acide pour faire disparaître toute trace.",
      "En 2001, une commission d'enquête parlementaire belge conclut à la « responsabilité morale » de certains membres du gouvernement belge de l'époque. La Belgique présente ses excuses en 2002. Des documents américains ont confirmé que la CIA avait aussi planifié son élimination. Le 20 juin 2022, la Belgique a restitué à sa famille une dent de Lumumba, seule relique conservée ; elle repose depuis le 30 juin 2022 dans un mausolée à Kinshasa."
    ],
    enfants: "Patrice Lumumba, notre héros de l'indépendance, a été arrêté et tué avec deux amis, Mpolo et Okito, par ses ennemis congolais et étrangers. Il n'avait que 35 ans. Mais ses idées de liberté et d'unité sont toujours vivantes.",
    pourquoi: "L'assassinat de Lumumba est une blessure nationale et panafricaine. Il est proclamé héros national ; le 17 janvier est un jour de mémoire en RDC.",
    saviez: "Dans sa dernière lettre à sa femme Pauline, Lumumba écrivait : « L'Afrique écrira sa propre histoire, et elle sera, au nord et au sud du Sahara, une histoire de gloire et de dignité. »",
    liens: ["katanga", "lumumba", "mobutu-coup"]
  },
  {
    id: "mulele", epoque: "independance", annee: 1964, date: "1964 – 1965",
    titre: "Les rébellions muleliste et simba", icone: "🌿", lieu: "Kwilu, Est, Stanleyville",
    resume: "Des insurgés lumumbistes contrôlent une partie du pays ; l'intervention étrangère les écrase.",
    recit: [
      "En janvier 1964, Pierre Mulele, ancien ministre de Lumumba formé en Chine, lance une insurrection paysanne dans le Kwilu. Au même moment, dans l'Est, les rebelles « Simba » (lions, en swahili), menés par Gaston Soumialot, Christophe Gbenye et Nicolas Olenga, avancent rapidement et prennent Stanleyville le 5 août 1964, où ils proclament une « République populaire du Congo ».",
      "Le gouvernement de Moïse Tshombe, devenu Premier ministre à Léopoldville en juillet 1964, fait appel à des mercenaires blancs. Le 24 novembre 1964, des parachutistes belges largués par des avions américains reprennent Stanleyville (opération Dragon rouge). Des otages et des milliers de Congolais meurent dans ces violences.",
      "Le révolutionnaire argentin Che Guevara vient même combattre aux côtés des rebelles dans le Sud-Kivu en 1965, avec Laurent-Désiré Kabila, avant de repartir déçu."
    ],
    enfants: "Des partisans de Lumumba se sont révoltés contre le gouvernement. Il y a eu une guerre dure. Même Che Guevara, un célèbre révolutionnaire d'Amérique du Sud, est venu au Congo !",
    pourquoi: "Ces rébellions montrent la force de l'idéal lumumbiste, mais aussi le coût humain terrible des guerres et des interventions étrangères.",
    saviez: "Pierre Mulele est revenu au Congo en 1968 après une promesse d'amnistie ; il a été exécuté dans des conditions atroces.",
    liens: ["pende", "luluabourg", "mobutu-coup"]
  },
  {
    id: "luluabourg", epoque: "independance", annee: 1964.6, date: "1ᵉʳ août 1964",
    titre: "La Constitution de Luluabourg : naissance du nom « République démocratique du Congo »", icone: "📘", lieu: "Luluabourg (Kananga)",
    resume: "Le pays adopte une constitution fédérale et son nom actuel.",
    recit: [
      "Rédigée par une commission réunie à Luluabourg et adoptée par référendum, la Constitution promulguée le 1ᵉʳ août 1964 remplace la « Loi fondamentale » belge de 1960.",
      "Elle crée un régime fédéral, avec 21 provinces, et donne au pays le nom de « République démocratique du Congo ». Un nouveau drapeau est adopté en 1963 : bleu, avec une étoile jaune en haut à gauche et une bande rouge en diagonale bordée de jaune, très proche du drapeau actuel.",
      "Elle sera suspendue après le coup d'État de 1965."
    ],
    enfants: "En 1964, notre pays a reçu le nom qu'il porte aujourd'hui : « République démocratique du Congo » !",
    pourquoi: "C'est la première constitution entièrement congolaise.",
    saviez: "Le nom « RDC » a disparu en 1971 avec le « Zaïre » et est revenu en 1997.",
    liens: ["mulele", "constitution-2006"]
  },

  /* ============================ 8. ZAÏRE ============================ */
  {
    id: "mobutu-coup", epoque: "zaire", annee: 1965, date: "24 novembre 1965",
    titre: "Le coup d'État de Mobutu", icone: "🐆", lieu: "Léopoldville",
    resume: "Le général Mobutu renverse le président Kasa-Vubu et s'installe pour 32 ans.",
    recit: [
      "En 1965, la rivalité entre le président Kasa-Vubu et le Premier ministre Tshombe paralyse le pays. Dans la nuit du 24 au 25 novembre 1965, le lieutenant-général Joseph-Désiré Mobutu, commandant en chef de l'armée, prend le pouvoir avec le soutien des États-Unis.",
      "Il promet de rester cinq ans pour ramener l'ordre. Il restera 32 ans. Le Parlement est mis de côté, les partis sont interdits, les provinces réduites.",
      "Le 2 juin 1966, le jour de la Pentecôte, quatre anciens responsables politiques — Évariste Kimba, Jérôme Anany, Emmanuel Bamba et Alexandre Mahamba — accusés de complot, sont pendus en public devant des dizaines de milliers de personnes. Ce sont les « martyrs de la Pentecôte ». Le message est clair : toute opposition sera écrasée."
    ],
    enfants: "En 1965, le général Mobutu a pris le pouvoir par la force. Il a dit qu'il resterait 5 ans, mais il est resté 32 ans !",
    pourquoi: "Le coup d'État installe une dictature qui marquera profondément le pays.",
    saviez: "Le 30 juin 1966, Mobutu rebaptise les grandes villes : Léopoldville devient Kinshasa, Stanleyville Kisangani, Élisabethville Lubumbashi.",
    liens: ["lumumba-assassinat", "authenticite"]
  },
  {
    id: "gecamines", epoque: "zaire", annee: 1967, date: "1967",
    titre: "Nationalisation de l'Union minière : naissance de la Gécamines", icone: "⛏️", lieu: "Katanga",
    resume: "Le Congo reprend le contrôle de ses mines de cuivre.",
    recit: [
      "Le 20 mai 1967, Mobutu crée le Mouvement populaire de la révolution (MPR) avec le « Manifeste de la N'Sele ». La même année, après un conflit sur le siège social de l'Union minière du Haut-Katanga, l'État congolais nationalise ses actifs. Naît la Gécomin, rebaptisée Gécamines (Générale des carrières et des mines) en 1971.",
      "À son apogée, dans les années 1980, la Gécamines produit jusqu'à environ 470 000 tonnes de cuivre par an et fournit l'essentiel des devises du pays.",
      "Mais la mauvaise gestion et la corruption mènent à son effondrement dans les années 1990."
    ],
    enfants: "Les mines du Katanga appartenaient à une entreprise belge. En 1967, le Congo les a reprises : c'est devenu la Gécamines.",
    pourquoi: "La nationalisation était un geste de souveraineté économique, rappelant que nos richesses doivent profiter aux Congolais.",
    saviez: "La RDC est aujourd'hui le premier producteur mondial de cobalt, indispensable aux batteries des téléphones et des voitures électriques.",
    liens: ["mobutu-coup", "zairianisation"]
  },
  {
    id: "authenticite", epoque: "zaire", annee: 1971, date: "27 octobre 1971",
    titre: "Le Zaïre et la politique de l'authenticité", icone: "🟢", lieu: "Tout le pays",
    resume: "Le pays, le fleuve et la monnaie s'appellent « Zaïre » ; les Congolais abandonnent leurs prénoms chrétiens.",
    recit: [
      "Le 27 octobre 1971, la République démocratique du Congo devient la République du Zaïre. Le fleuve et la monnaie prennent aussi ce nom. Un nouveau drapeau vert, avec une main tenant une torche enflammée, est adopté, ainsi qu'un nouvel hymne : « La Zaïroise ».",
      "Avec le « recours à l'authenticité », Mobutu demande aux Zaïrois d'abandonner leurs prénoms chrétiens pour des noms africains. Lui-même devient Mobutu Sese Seko Kuku Ngbendu wa Za Banga. Le costume européen est remplacé par l'abacost (« à bas le costume »). On s'appelle « citoyen » et « citoyenne ».",
      "Cette politique a redonné aux Congolais de la fierté culturelle, mais elle a aussi servi à construire un culte de la personnalité autour du « Guide »."
    ],
    enfants: "En 1971, Mobutu a changé le nom du pays en « Zaïre ». Il a demandé à tout le monde de prendre des noms africains au lieu de noms européens.",
    pourquoi: "L'authenticité pose une vraie question, toujours actuelle : comment être moderne en restant fidèle à ses racines africaines ?",
    saviez: "Le nom complet de Mobutu, Sese Seko Kuku Ngbendu wa Za Banga, est souvent traduit par « le guerrier tout-puissant qui va de conquête en conquête ».",
    liens: ["mobutu-coup", "zairianisation", "ali-foreman"]
  },
  {
    id: "zairianisation", epoque: "zaire", annee: 1973, date: "30 novembre 1973",
    titre: "La zaïrianisation : une catastrophe économique", icone: "📉", lieu: "Tout le pays",
    resume: "Les commerces et plantations des étrangers sont confisqués et distribués aux proches du régime.",
    recit: [
      "Le 30 novembre 1973, Mobutu annonce la « zaïrianisation » : les entreprises commerciales, les plantations et les petites industries appartenant à des étrangers sont confiées à des Zaïrois, les « acquéreurs ».",
      "L'idée de rendre l'économie aux nationaux était populaire, mais la mise en œuvre est désastreuse : beaucoup d'acquéreurs sont des proches du pouvoir, sans expérience, qui vendent les stocks et ferment les entreprises. En même temps, le prix du cuivre s'effondre en 1974-1975.",
      "La pénurie, l'inflation et la dette explosent. En 1976, le régime doit faire marche arrière (« rétrocession »), mais le mal est fait."
    ],
    enfants: "Mobutu a pris les magasins et les fermes des étrangers pour les donner à des Zaïrois. Mais beaucoup ne savaient pas les gérer, et le pays est devenu plus pauvre.",
    pourquoi: "La souveraineté économique nécessite de la compétence, de la transparence et de bonnes institutions, pas seulement des slogans.",
    saviez: "L'expression « Article 15 » (« débrouillez-vous ») est devenue célèbre pendant la crise économique : elle résume l'esprit de survie des Kinois.",
    liens: ["gecamines", "authenticite"]
  },
  {
    id: "leopards", epoque: "zaire", annee: 1974, date: "1968 – 1974",
    titre: "Les Léopards, champions d'Afrique et premiers en Coupe du monde", icone: "⚽", lieu: "Éthiopie, Égypte, Allemagne",
    resume: "Deux Coupes d'Afrique (1968, 1974) et la première participation d'une équipe d'Afrique subsaharienne au Mondial.",
    recit: [
      "En 1968, les Léopards du Congo-Kinshasa remportent la Coupe d'Afrique des nations en Éthiopie. En 1974, les Léopards du Zaïre gagnent à nouveau la CAN en Égypte, avec le légendaire attaquant Ndaye Mulamba, auteur de 9 buts, un record pour une seule édition.",
      "La même année, le Zaïre devient la première équipe d'Afrique subsaharienne à participer à une phase finale de Coupe du monde, en Allemagne. L'aventure est difficile (trois défaites), mais historique.",
      "Les clubs congolais brillent aussi : le TP Englebert (futur TP Mazembe) remporte la Coupe des clubs champions africains en 1967 et 1968, l'AS Vita Club en 1973."
    ],
    enfants: "Notre équipe de foot, les Léopards, a gagné la Coupe d'Afrique en 1968 et en 1974. Et en 1974, elle a joué la Coupe du monde, la première équipe d'Afrique noire à le faire !",
    pourquoi: "Le sport est un puissant ciment de l'unité nationale et de la fierté congolaise.",
    saviez: "Il a fallu attendre 52 ans pour que les Léopards retournent en Coupe du monde : ce fut en 2026 !",
    liens: ["ali-foreman", "leopards-2026"]
  },
  {
    id: "ali-foreman", epoque: "zaire", annee: 1974.8, date: "30 octobre 1974",
    titre: "« Ali, boma ye ! » Le combat du siècle à Kinshasa", icone: "🥊", lieu: "Stade du 20 Mai, Kinshasa",
    resume: "Mohamed Ali bat George Foreman devant le monde entier, porté par le public kinois.",
    recit: [
      "Le 30 octobre 1974, à 4 heures du matin (pour la télévision américaine), Kinshasa accueille le championnat du monde des poids lourds entre le tenant du titre George Foreman et Mohamed Ali. On l'appelle « The Rumble in the Jungle ».",
      "Le public kinois soutient Ali en criant « Ali, boma ye ! » (« Ali, tue-le ! » en lingala). Ali adopte une tactique géniale, le « rope-a-dope » : il se laisse frapper contre les cordes pour épuiser Foreman, puis le met K.-O. au 8ᵉ round.",
      "Un grand festival de musique, Zaïre 74, réunit avant le combat des stars américaines (James Brown, B.B. King) et africaines (Franco, Tabu Ley Rochereau, Miriam Makeba). Le Zaïre est, pour quelques semaines, le centre du monde."
    ],
    enfants: "En 1974, le plus grand boxeur du monde, Mohamed Ali, est venu à Kinshasa pour un combat très célèbre. Tous les Kinois criaient « Ali, boma ye ! » et Ali a gagné !",
    pourquoi: "Un moment de fierté et de rayonnement mondial pour Kinshasa et le peuple congolais.",
    saviez: "Le documentaire « When We Were Kings » (1996) sur ce combat a remporté l'Oscar du meilleur film documentaire.",
    liens: ["leopards", "rumba"]
  },
  {
    id: "rumba", epoque: "zaire", annee: 1975, date: "1950 – 2000",
    titre: "L'âge d'or de la rumba congolaise", icone: "🎸", lieu: "Kinshasa, Brazzaville, toute l'Afrique",
    resume: "Grand Kallé, Franco, Tabu Ley, Papa Wemba : la musique congolaise conquiert l'Afrique et le monde.",
    recit: [
      "Dans les années 1950, à Léopoldville, des musiciens mêlent les rythmes kongo traditionnels, la rumba cubaine (elle-même héritière de la musique kongo apportée par les déportés) et les guitares électriques. Joseph Kabasele, dit Grand Kallé, et son orchestre African Jazz posent les bases de la rumba moderne.",
      "Puis viennent les géants : François Luambo Makiadi, dit Franco, et son OK Jazz ; Tabu Ley Rochereau et l'African Fiesta ; Zaïko Langa Langa ; Papa Wemba, « roi de la rumba rock » et pape de la Sape ; Koffi Olomide, Werrason, JB Mpiana, Fally Ipupa… Le soukous et le ndombolo font danser l'Afrique entière.",
      "Le 14 décembre 2021, l'UNESCO inscrit la rumba congolaise sur la liste du patrimoine culturel immatériel de l'humanité, dans une candidature commune de la RDC et du Congo-Brazzaville."
    ],
    enfants: "La rumba congolaise est une musique qui fait danser toute l'Afrique ! Franco, Tabu Ley, Papa Wemba sont de grands musiciens. En 2021, la rumba est devenue un trésor du monde entier.",
    pourquoi: "La musique est notre plus grande ambassadrice. Elle a uni les Congolais même pendant les crises les plus graves.",
    saviez: "La « Sape » (Société des ambianceurs et des personnes élégantes) est un art de l'élégance vestimentaire né des deux côtés du fleuve.",
    liens: ["traite-atlantique", "rumba-unesco"]
  },
  {
    id: "shaba", epoque: "zaire", annee: 1977, date: "1977 – 1978",
    titre: "Les guerres du Shaba", icone: "🪂", lieu: "Shaba (Katanga), Kolwezi",
    resume: "Des rebelles venus d'Angola attaquent le Katanga ; la France et le Maroc sauvent Mobutu.",
    recit: [
      "En mars 1977, le Front de libération nationale du Congo (FLNC), formé en partie d'anciens gendarmes katangais réfugiés en Angola, attaque le Shaba (nom du Katanga sous Mobutu). Avec l'aide de troupes marocaines transportées par la France, le régime repousse l'attaque (Shaba I).",
      "En mai 1978, le FLNC prend la ville minière de Kolwezi (Shaba II). Des centaines de civils, congolais et européens, sont tués. Des parachutistes de la Légion étrangère française et des troupes belges interviennent.",
      "Ces guerres montrent la fragilité du régime, sauvé à chaque fois par ses alliés occidentaux dans le contexte de la guerre froide."
    ],
    enfants: "Des rebelles ont attaqué le Katanga deux fois. Mobutu a dû demander l'aide de soldats étrangers pour les repousser.",
    pourquoi: "La dépendance envers l'étranger pour sa propre sécurité affaiblit la souveraineté d'un pays.",
    saviez: "Le barrage d'Inga, sur le fleuve Congo, mis en service en 1972 (Inga I) et 1982 (Inga II), a l'un des plus grands potentiels hydroélectriques du monde.",
    liens: ["mobutu-coup", "udps"]
  },
  {
    id: "udps", epoque: "zaire", annee: 1982, date: "15 février 1982",
    titre: "Les 13 parlementaires créent l'UDPS", icone: "✊🏾", lieu: "Kinshasa",
    resume: "Des députés défient la dictature et fondent un parti d'opposition non violent.",
    recit: [
      "En 1980, treize parlementaires, dont Étienne Tshisekedi wa Mulumba, adressent une lettre ouverte de 52 pages à Mobutu, dénonçant la corruption et l'absence de démocratie. Ils sont arrêtés, relégués, torturés.",
      "Le 15 février 1982, ils fondent l'Union pour la démocratie et le progrès social (UDPS), un parti d'opposition, alors que le parti unique est inscrit dans la Constitution.",
      "Étienne Tshisekedi deviendra pendant plus de trente ans le symbole de l'opposition non violente. Son fils, Félix Tshisekedi, deviendra président de la République en 2019."
    ],
    enfants: "Treize députés très courageux ont écrit une lettre à Mobutu pour dire : « Ce n'est pas juste ! » Ils ont été punis, mais ils ont créé un parti, l'UDPS, pour défendre la démocratie.",
    pourquoi: "C'est une page héroïque de la lutte pacifique pour la démocratie en Afrique.",
    saviez: "Étienne Tshisekedi a été plusieurs fois Premier ministre pendant la transition des années 1990, mais toujours brièvement, en raison de son conflit avec Mobutu.",
    liens: ["shaba", "cns"]
  },
  {
    id: "cns", epoque: "zaire", annee: 1991, date: "24 avril 1990 – décembre 1992",
    titre: "La démocratisation et la Conférence nationale souveraine", icone: "🗳️", lieu: "Palais du Peuple, Kinshasa",
    resume: "Le multipartisme revient ; des milliers de délégués refondent le pays… mais Mobutu s'accroche.",
    recit: [
      "Après la chute du mur de Berlin, sous la pression intérieure et internationale, Mobutu annonce le 24 avril 1990 la fin du parti unique. Il pleure en déclarant : « Comprenez mon émotion. » Des centaines de partis naissent.",
      "En mai 1990, le massacre d'étudiants sur le campus de Lubumbashi provoque l'indignation internationale. En août 1991 s'ouvre la Conférence nationale souveraine (CNS), présidée par Mgr Laurent Monsengwo. Près de 3 000 délégués y débattent des crimes et des échecs du régime. En septembre 1991, des pillages massifs dévastent Kinshasa.",
      "Le 16 février 1992, les chrétiens organisent une « marche de l'espoir » pour exiger la réouverture de la CNS suspendue : l'armée tire, faisant de nombreux morts. En août 1992, la CNS élit Étienne Tshisekedi Premier ministre. Mais Mobutu bloque la transition, qui s'enlise jusqu'en 1997."
    ],
    enfants: "En 1990, Mobutu a accepté que d'autres partis existent. Les Congolais se sont réunis pendant plus d'un an pour discuter de l'avenir du pays. Des chrétiens ont marché pacifiquement pour la démocratie, et certains ont été tués.",
    pourquoi: "La CNS est un moment unique de parole libre et de mémoire nationale, qui a inspiré toute l'Afrique francophone.",
    saviez: "Mgr Laurent Monsengwo Pasinya, président de la CNS, est devenu cardinal et archevêque de Kinshasa.",
    liens: ["udps", "afdl"]
  },

  /* ============================ 9. GUERRES ============================ */
  {
    id: "refugies-1994", epoque: "guerres", annee: 1994, date: "Juillet 1994",
    titre: "Le génocide au Rwanda et l'afflux de réfugiés au Kivu", icone: "⛺", lieu: "Goma, Bukavu, Uvira",
    resume: "Plus d'un million de réfugiés, parmi lesquels des génocidaires armés, s'installent à l'Est.",
    recit: [
      "D'avril à juillet 1994, le génocide contre les Tutsi du Rwanda fait environ 800 000 morts. Lorsque le Front patriotique rwandais prend le pouvoir à Kigali, plus d'un million de Rwandais hutu fuient vers le Zaïre, notamment vers Goma et Bukavu.",
      "Parmi eux se trouvent des soldats de l'ancienne armée rwandaise et des miliciens interahamwe, responsables du génocide, qui se réorganisent dans les camps. Une épidémie de choléra tue des dizaines de milliers de personnes à Goma.",
      "Le Kivu, qui connaissait déjà des tensions foncières et identitaires, devient une poudrière. Les conséquences de cette crise se font encore sentir aujourd'hui."
    ],
    enfants: "En 1994, il y a eu un terrible génocide au Rwanda. Ensuite, plus d'un million de personnes sont venues se réfugier au Congo, dont certains qui avaient commis des crimes. Cela a créé beaucoup de problèmes dans l'Est.",
    pourquoi: "Comprendre 1994, c'est comprendre l'origine des guerres qui ont ravagé l'Est du Congo.",
    saviez: "Les FDLR (Forces démocratiques de libération du Rwanda), issues de ces groupes, sont toujours présentes dans l'Est de la RDC.",
    liens: ["afdl", "cns"]
  },
  {
    id: "afdl", epoque: "guerres", annee: 1996, date: "18 octobre 1996 – 17 mai 1997",
    titre: "La guerre de l'AFDL et la chute de Mobutu", icone: "🏃🏾", lieu: "De Lemera (Sud-Kivu) à Kinshasa",
    resume: "En sept mois, une rébellion soutenue par le Rwanda et l'Ouganda traverse le pays et renverse Mobutu.",
    recit: [
      "Le 18 octobre 1996, l'Alliance des forces démocratiques pour la libération du Congo-Zaïre (AFDL) est créée à Lemera. Son porte-parole, puis chef, est Laurent-Désiré Kabila, ancien maquisard lumumbiste. Elle est soutenue par le Rwanda, l'Ouganda, le Burundi et l'Angola.",
      "Les camps de réfugiés sont détruits. Des dizaines de milliers de réfugiés hutu rwandais, civils compris, sont tués lors de la poursuite à travers la forêt : le rapport Mapping de l'ONU (2010) documentera ces crimes graves. Les « kadogo » (enfants soldats) rejoignent massivement la rébellion.",
      "L'armée de Mobutu, mal payée et démoralisée, s'effondre. Le 16 mai 1997, Mobutu, malade, quitte Kinshasa. Le 17 mai, l'AFDL entre dans la capitale. Kabila se proclame président et rebaptise le pays République démocratique du Congo. Mobutu meurt en exil au Maroc le 7 septembre 1997."
    ],
    enfants: "En 1996, Laurent-Désiré Kabila a mené une rébellion depuis l'Est du pays. En quelques mois, elle est arrivée à Kinshasa. Mobutu est parti, et le Zaïre est redevenu la République démocratique du Congo.",
    pourquoi: "La chute de Mobutu termine 32 ans de dictature, mais ouvre une période de guerres régionales.",
    saviez: "Le 17 mai est célébré en RDC comme la Journée de la libération.",
    liens: ["refugies-1994", "deuxieme-guerre", "kabila-ld"]
  },
  {
    id: "deuxieme-guerre", epoque: "guerres", annee: 1998, date: "2 août 1998 – 2003",
    titre: "La deuxième guerre du Congo : la « Grande Guerre africaine »", icone: "🌋", lieu: "Tout le pays, surtout l'Est et le Nord",
    resume: "Le Rwanda, l'Ouganda et le Burundi attaquent ; l'Angola, le Zimbabwe et la Namibie défendent Kinshasa.",
    recit: [
      "En juillet 1998, Laurent-Désiré Kabila demande aux troupes rwandaises de quitter le pays. Le 2 août 1998, une nouvelle rébellion, le Rassemblement congolais pour la démocratie (RCD), soutenue par le Rwanda et l'Ouganda, éclate à Goma. Des troupes tentent même de prendre Kinshasa par l'ouest, via Kitona et le barrage d'Inga.",
      "Kinshasa est sauvée grâce à l'intervention de l'Angola, du Zimbabwe et de la Namibie, et à la mobilisation de la population kinoise. Le pays est coupé en plusieurs zones : le RCD (puis ses divisions) à l'Est, le Mouvement de libération du Congo (MLC) de Jean-Pierre Bemba, soutenu par l'Ouganda, au Nord.",
      "En juin 2000, à Kisangani, les armées rwandaise et ougandaise s'affrontent entre elles sur le sol congolais (la « guerre des Six Jours »), faisant des centaines de victimes civiles congolaises. L'accord de cessez-le-feu de Lusaka est signé en juillet 1999, et la MONUC (Mission de l'ONU) est créée."
    ],
    enfants: "En 1998, des armées de pays voisins ont attaqué le Congo. D'autres pays amis sont venus nous aider. Le Congo a été coupé en morceaux pendant des années. C'était une guerre très terrible.",
    pourquoi: "Ce conflit, impliquant neuf pays africains, est le plus meurtrier depuis la Seconde Guerre mondiale.",
    saviez: "La Cour internationale de justice a condamné l'Ouganda en 2005 pour ses actions en RDC et, en 2022, l'a condamné à verser 325 millions de dollars de réparations au Congo.",
    debat: "L'International Rescue Committee a estimé à environ 5,4 millions le nombre de morts « en excès » entre 1998 et 2007, surtout de faim et de maladies. Cette méthode a été discutée par d'autres chercheurs, mais tous s'accordent sur un bilan de plusieurs millions de victimes.",
    liens: ["afdl", "pillage", "genocost"]
  },
  {
    id: "pillage", epoque: "guerres", annee: 2001, date: "2001 – 2003",
    titre: "Le pillage des richesses : le rapport de l'ONU", icone: "💎", lieu: "Ituri, Kivu, Kasaï, Province Orientale",
    resume: "L'ONU révèle que la guerre sert à piller le coltan, l'or, les diamants et le bois du Congo.",
    recit: [
      "En avril 2001, un groupe d'experts de l'ONU publie un rapport sur « l'exploitation illégale des ressources naturelles et autres richesses de la RDC ». Il montre que des armées étrangères, des rebelles, des officiers et des entreprises s'enrichissent en pillant les ressources congolaises.",
      "Le coltan, minerai utilisé dans les téléphones portables et les ordinateurs, voit son prix exploser en 2000. Des mines artisanales se multiplient au Kivu, souvent contrôlées par des groupes armés.",
      "Cette réalité a donné naissance à l'expression « minerais de sang » et à des lois internationales (comme la section 1502 de la loi Dodd-Frank aux États-Unis en 2010) pour exiger la traçabilité des minerais."
    ],
    enfants: "Pendant la guerre, des gens ont volé les richesses du Congo : l'or, les diamants et le coltan qu'on utilise dans les téléphones. L'ONU l'a dit au monde entier.",
    pourquoi: "Le lien entre richesses minières et violence est au cœur des souffrances de l'Est. Chaque citoyen du monde, avec son téléphone, est concerné.",
    saviez: "La RDC possède environ 70 % de la production mondiale de cobalt et d'immenses réserves de cuivre, de coltan, de lithium et d'or.",
    liens: ["deuxieme-guerre", "genocost"]
  },
  {
    id: "kabila-ld", epoque: "guerres", annee: 2001.1, date: "16 janvier 2001",
    titre: "L'assassinat de Laurent-Désiré Kabila", icone: "🕯️", lieu: "Palais de Marbre, Kinshasa",
    resume: "Le président est tué par un de ses gardes du corps ; son fils Joseph lui succède.",
    recit: [
      "Le 16 janvier 2001 — la veille du 40ᵉ anniversaire de la mort de Lumumba —, Laurent-Désiré Kabila est abattu dans son bureau du Palais de Marbre par un de ses gardes du corps, Rachidi Kasereka, lui-même tué aussitôt.",
      "Le 26 janvier 2001, son fils Joseph Kabila, âgé de 29 ans, chef d'état-major de l'armée de terre, devient président de la République.",
      "Les circonstances exactes et les commanditaires de cet assassinat n'ont jamais été entièrement éclaircis. Laurent-Désiré Kabila a été proclamé héros national ; il repose dans un mausolée à Kinshasa."
    ],
    enfants: "En 2001, le président Laurent-Désiré Kabila a été tué par un de ses gardes. Son fils Joseph Kabila est devenu président à seulement 29 ans.",
    pourquoi: "Ce drame ouvre la voie aux négociations de paix, que Joseph Kabila relance rapidement.",
    saviez: "Les 16 et 17 janvier sont des jours fériés en RDC, en mémoire de Laurent-Désiré Kabila et de Patrice Lumumba.",
    liens: ["deuxieme-guerre", "sun-city"]
  },
  {
    id: "sun-city", epoque: "guerres", annee: 2002, date: "Février 2002 – 30 juin 2003",
    titre: "Sun City, Pretoria et la transition « 1 + 4 »", icone: "🤝", lieu: "Sun City et Pretoria (Afrique du Sud), Kinshasa",
    resume: "Le dialogue intercongolais réunifie le pays sous un gouvernement de transition.",
    recit: [
      "De février à avril 2002, le Dialogue intercongolais réunit à Sun City, en Afrique du Sud, le gouvernement, les rebelles, l'opposition politique et la société civile. En juillet et septembre 2002, des accords séparés sont signés avec le Rwanda (Pretoria) et l'Ouganda (Luanda) pour le retrait de leurs troupes.",
      "Le 17 décembre 2002, l'« Accord global et inclusif » est signé à Pretoria. Il crée une formule inédite : un président (Joseph Kabila) et quatre vice-présidents issus des différents camps (dont Jean-Pierre Bemba et Azarias Ruberwa). C'est le « 1 + 4 ».",
      "Le gouvernement de transition est installé le 30 juin 2003. Le pays est officiellement réunifié. Mais en Ituri, de terribles violences continuent ; l'Union européenne envoie la force Artémis à Bunia en juin 2003."
    ],
    enfants: "En 2002, tous les Congolais qui se battaient se sont réunis en Afrique du Sud et ont décidé de faire la paix et de gouverner ensemble. Le pays est redevenu un seul pays !",
    pourquoi: "Le dialogue entre Congolais a permis de sauver l'unité du pays.",
    saviez: "La transition a abouti à la première Constitution de la Troisième République et aux élections de 2006.",
    liens: ["kabila-ld", "constitution-2006"]
  },
  {
    id: "genocost", epoque: "guerres", annee: 2003, date: "Commémoré chaque 2 août",
    titre: "Le Génocost : se souvenir des millions de victimes", icone: "🕯️", lieu: "Toute la nation et la diaspora",
    resume: "Un mot congolais pour nommer les crimes de masse liés au pillage des richesses.",
    recit: [
      "« Génocost » est un mot créé par des étudiants et des militants congolais : il associe « génocide » et le mot anglais « cost » (coût), pour désigner les crimes de masse commis au Congo pour des gains économiques.",
      "La RDC a institué la Journée nationale du Génocost, commémorée chaque 2 août, date anniversaire du début de la deuxième guerre du Congo en 1998.",
      "Le rapport Mapping de l'ONU, publié en 2010, recense 617 incidents violents graves commis entre 1993 et 2003 et estime que certains pourraient être qualifiés de crimes contre l'humanité, de crimes de guerre, voire de crimes de génocide s'ils étaient jugés par un tribunal compétent. Les Congolais demandent toujours que justice soit rendue."
    ],
    enfants: "Chaque 2 août, les Congolais pensent à toutes les personnes mortes à cause des guerres pour nos richesses. On n'oublie pas, et on demande la justice.",
    pourquoi: "Le devoir de mémoire est la base de la justice et de la paix durables.",
    saviez: "Le Dr Denis Mukwege plaide depuis des années pour la création d'un tribunal pénal international pour la RDC.",
    liens: ["deuxieme-guerre", "pillage", "mukwege"]
  },

  /* ============================ 10. AUJOURD'HUI ============================ */
  {
    id: "constitution-2006", epoque: "aujourdhui", annee: 2006, date: "18 février 2006",
    titre: "La Constitution de la Troisième République", icone: "📕", lieu: "Kinshasa",
    resume: "Adoptée par référendum, elle fonde l'État de droit et la décentralisation.",
    recit: [
      "Les 18 et 19 décembre 2005, les Congolais approuvent par référendum une nouvelle Constitution, promulguée le 18 février 2006. Elle crée un régime semi-présidentiel, limite le président à deux mandats de cinq ans et prévoit le découpage du pays en 26 provinces.",
      "Elle reconnaît quatre langues nationales (kikongo, lingala, swahili, tshiluba), le français comme langue officielle, et proclame l'égalité entre hommes et femmes et la parité comme objectif.",
      "Le découpage en 26 provinces devient effectif en 2015."
    ],
    enfants: "En 2006, les Congolais ont voté pour une nouvelle Constitution. C'est le grand livre des règles du pays, qui dit les droits et les devoirs de chacun.",
    pourquoi: "La Constitution est la loi suprême qui protège les droits de chaque Congolais.",
    saviez: "La RDC compte 26 provinces, dont la ville-province de Kinshasa.",
    liens: ["sun-city", "elections-2006"]
  },
  {
    id: "elections-2006", epoque: "aujourdhui", annee: 2006.6, date: "30 juillet – 29 octobre 2006",
    titre: "Les premières élections libres depuis 1960", icone: "🗳️", lieu: "Tout le pays",
    resume: "Plus de 25 millions d'électeurs inscrits ; Joseph Kabila est élu au second tour face à Jean-Pierre Bemba.",
    recit: [
      "Le 30 juillet 2006, les Congolais votent pour la première fois depuis plus de quarante ans dans des élections pluralistes. L'organisation, soutenue par l'ONU, est un défi logistique immense dans un pays sans routes.",
      "Joseph Kabila l'emporte au second tour, le 29 octobre 2006, face à Jean-Pierre Bemba. Des affrontements armés éclatent à Kinshasa entre les gardes des deux camps en août 2006 et en mars 2007.",
      "Malgré ces violences, ces élections marquent le retour du pays à un ordre constitutionnel élu."
    ],
    enfants: "En 2006, pour la première fois depuis très longtemps, les Congolais ont pu choisir leur président en votant. C'était une grande fête de la démocratie !",
    pourquoi: "Le vote est le pouvoir du peuple : il a été conquis au prix de décennies de luttes.",
    saviez: "Les bulletins de vote de 2006 à Kinshasa étaient si grands, avec des centaines de candidats, qu'on les appelait des « journaux ».",
    liens: ["constitution-2006", "m23-2012"]
  },
  {
    id: "m23-2012", epoque: "aujourdhui", annee: 2012, date: "2008 – 2013",
    titre: "CNDP, M23 et la prise de Goma (2012)", icone: "⚠️", lieu: "Nord-Kivu",
    resume: "Des rébellions soutenues par le Rwanda selon l'ONU ; le M23 prend Goma puis est vaincu en 2013.",
    recit: [
      "En 2008, la rébellion du CNDP de Laurent Nkunda menace Goma. En 2009, un accord est signé le 23 mars avec ses combattants, qui sont intégrés dans l'armée.",
      "En 2012, d'anciens membres du CNDP se mutinent et créent le M23 (« Mouvement du 23 mars », en référence à l'accord de 2009). Les experts de l'ONU documentent le soutien du Rwanda et de l'Ouganda. Le 20 novembre 2012, le M23 prend Goma, puis se retire sous la pression internationale.",
      "L'ONU crée en 2013 une Brigade d'intervention (Tanzanie, Afrique du Sud, Malawi) ; avec les FARDC, elle met le M23 en déroute en novembre 2013. C'est une grande victoire de l'armée congolaise."
    ],
    enfants: "Un groupe rebelle, le M23, aidé par un pays voisin, a pris la ville de Goma en 2012. L'armée congolaise et des soldats africains de l'ONU l'ont battu en 2013.",
    pourquoi: "La victoire de 2013 montre qu'une armée congolaise bien équipée et soutenue peut défendre le territoire.",
    saviez: "Le colonel Mamadou Ndala, héros de la victoire contre le M23 en 2013, a été tué dans une embuscade en janvier 2014. Il est honoré comme un héros national.",
    liens: ["elections-2006", "m23-2025"]
  },
  {
    id: "mukwege", epoque: "aujourdhui", annee: 2018, date: "5 octobre 2018",
    titre: "Le docteur Denis Mukwege, prix Nobel de la paix", icone: "🏅", lieu: "Hôpital de Panzi (Bukavu), Oslo",
    resume: "« L'homme qui répare les femmes » est récompensé pour sa lutte contre les violences sexuelles en temps de guerre.",
    recit: [
      "Gynécologue, fondateur de l'hôpital de Panzi à Bukavu en 1999, le Dr Denis Mukwege a soigné des dizaines de milliers de femmes victimes de violences sexuelles utilisées comme arme de guerre dans l'Est du Congo.",
      "Il a survécu à une tentative d'assassinat en 2012 et continue de dénoncer, devant l'ONU et le monde entier, l'impunité et le pillage des richesses.",
      "Le 5 octobre 2018, il reçoit le prix Nobel de la paix, avec la militante yézidie Nadia Murad. Il devient le premier Congolais lauréat d'un prix Nobel."
    ],
    enfants: "Le docteur Mukwege est un médecin congolais qui soigne les femmes blessées pendant la guerre. Il a reçu le prix Nobel de la paix, l'un des prix les plus importants du monde !",
    pourquoi: "Le Dr Mukwege incarne le meilleur du Congo : la compassion, le courage et la dignité.",
    saviez: "Il a aussi reçu le prix Sakharov du Parlement européen en 2014.",
    liens: ["genocost", "tshisekedi-2019"]
  },
  {
    id: "tshisekedi-2019", epoque: "aujourdhui", annee: 2019, date: "24 janvier 2019",
    titre: "La première alternance pacifique de l'histoire du pays", icone: "🤝", lieu: "Palais de la Nation, Kinshasa",
    resume: "Joseph Kabila transmet le pouvoir à Félix Tshisekedi, élu en décembre 2018.",
    recit: [
      "Après deux ans de crise liée au report des élections (le « glissement ») et l'accord de la Saint-Sylvestre (31 décembre 2016) négocié par l'Église catholique (CENCO), les élections ont lieu le 30 décembre 2018. Les marches du Comité laïc de coordination (CLC) en 2017-2018 avaient été durement réprimées.",
      "Félix Antoine Tshisekedi Tshilombo, fils d'Étienne Tshisekedi, est proclamé vainqueur. Le résultat est contesté par Martin Fayulu et mis en doute par les observateurs de l'Église catholique, mais il est validé par la Cour constitutionnelle.",
      "Le 24 janvier 2019, pour la première fois depuis l'indépendance, un président sortant remet pacifiquement le pouvoir à son successeur. Félix Tshisekedi est réélu le 20 décembre 2023."
    ],
    enfants: "En 2019, pour la première fois, un président a donné le pouvoir à un nouveau président sans guerre ni coup d'État. Félix Tshisekedi est devenu président.",
    pourquoi: "L'alternance pacifique est un pilier de la démocratie. C'est une étape historique, même si la qualité des élections reste débattue.",
    saviez: "Étienne Tshisekedi, décédé en 2017 à Bruxelles, a été rapatrié et inhumé à Nsele (Kinshasa) en 2019.",
    liens: ["mukwege", "rumba-unesco"]
  },
  {
    id: "ebola-covid", epoque: "aujourdhui", annee: 2020, date: "2018 – 2022",
    titre: "Ebola, COVID-19 : la science congolaise en première ligne", icone: "🔬", lieu: "Nord-Kivu, Ituri, Équateur",
    resume: "Le Pr Muyembe, co-découvreur d'Ebola, développe un traitement efficace.",
    recit: [
      "En 1976, le jeune médecin congolais Jean-Jacques Muyembe Tamfum participe à l'enquête sur une nouvelle maladie mortelle près de la rivière Ebola, à Yambuku (Équateur). Il est l'un des co-découvreurs du virus.",
      "De 2018 à 2020, une grave épidémie d'Ebola frappe le Nord-Kivu et l'Ituri (environ 2 300 morts). Le Pr Muyembe et l'INRB (Institut national de recherche biomédicale) participent aux essais qui démontrent l'efficacité de traitements, dont un anticorps (mAb114, Ebanga) issu du sang d'un survivant congolais de 1995.",
      "En 2020, le pays affronte aussi la pandémie de COVID-19. L'expérience congolaise d'Ebola est reconnue mondialement."
    ],
    enfants: "Le professeur Muyembe, un grand savant congolais, a aidé à découvrir le virus Ebola et à trouver un médicament pour le soigner. Il a sauvé beaucoup de vies !",
    pourquoi: "La science congolaise sauve des vies dans le monde entier.",
    saviez: "Le Pr Muyembe a reçu le prix Hideyo Noguchi pour l'Afrique en 2019.",
    liens: ["tshisekedi-2019", "rumba-unesco"]
  },
  {
    id: "rumba-unesco", epoque: "aujourdhui", annee: 2021, date: "14 décembre 2021",
    titre: "La rumba congolaise, patrimoine de l'humanité", icone: "🎶", lieu: "UNESCO",
    resume: "Une reconnaissance mondiale pour l'âme musicale des deux Congo.",
    recit: [
      "Le 14 décembre 2021, l'UNESCO inscrit la rumba congolaise sur la liste représentative du patrimoine culturel immatériel de l'humanité, à la suite d'une candidature commune de la RDC et de la République du Congo.",
      "L'UNESCO reconnaît la rumba comme une musique et une danse de fête, de résistance et de résilience, qui a accompagné la lutte pour l'indépendance et l'histoire sociale des deux pays.",
      "C'est une victoire pour tous les musiciens, de Wendo Kolosoy (pionnier des années 1940) aux artistes d'aujourd'hui."
    ],
    enfants: "En 2021, la rumba congolaise est devenue un trésor de l'humanité ! C'est comme une médaille d'or pour notre musique.",
    pourquoi: "La culture est une arme de paix et de rayonnement. La rumba fait aimer le Congo dans le monde entier.",
    saviez: "Antoine Wendo Kolosoy, avec sa chanson « Marie-Louise » (1948), est considéré comme l'un des pères de la rumba congolaise moderne.",
    liens: ["rumba", "jeux-francophonie"]
  },
  {
    id: "jeux-francophonie", epoque: "aujourdhui", annee: 2023, date: "2022 – 2024",
    titre: "Lumumba rentre au pays, Jeux de la Francophonie, première femme Première ministre", icone: "🌟", lieu: "Kinshasa",
    resume: "Des années riches en symboles pour la nation.",
    recit: [
      "Le 20 juin 2022, la Belgique restitue à la famille de Patrice Lumumba sa dent, seule relique du héros. Après un hommage national dans plusieurs villes, elle est inhumée le 30 juin 2022 dans un mausolée à Kinshasa. La même année, le roi Philippe visite la RDC.",
      "En 2022, la RDC rejoint la Communauté d'Afrique de l'Est (EAC). En juillet-août 2023, Kinshasa accueille les IXᵉ Jeux de la Francophonie.",
      "Le 20 décembre 2023, Félix Tshisekedi est réélu. En avril 2024, Judith Suminwa Tuluka est nommée : elle est la première femme Première ministre de l'histoire du pays."
    ],
    enfants: "En 2022, une partie de Lumumba est enfin rentrée au Congo pour être enterrée avec honneur. Et en 2024, pour la première fois, une femme, Judith Suminwa, est devenue Première ministre !",
    pourquoi: "Ces événements montrent une nation qui retrouve sa mémoire et donne plus de place aux femmes.",
    saviez: "Le Congo est le plus grand pays francophone du monde par la population : plus de 100 millions d'habitants selon les estimations.",
    liens: ["lumumba-assassinat", "m23-2025"]
  },
  {
    id: "m23-2025", epoque: "aujourdhui", annee: 2025, date: "Janvier – décembre 2025",
    titre: "Goma et Bukavu occupées, accords de Washington et de Doha", icone: "🕊️", lieu: "Nord-Kivu, Sud-Kivu, Washington, Doha",
    resume: "Le M23/AFC s'empare de grandes villes de l'Est ; la diplomatie se mobilise pour la paix.",
    recit: [
      "Fin 2021, le M23 reprend les armes. En janvier 2025, le M23 et sa coalition politique, l'Alliance Fleuve Congo (AFC), s'emparent de Goma, puis en février de Bukavu. Les experts de l'ONU documentent la présence de milliers de soldats rwandais aux côtés du M23. Des milliers de personnes sont tuées, des centaines de milliers déplacées.",
      "Le 27 juin 2025, la RDC et le Rwanda signent à Washington, sous l'égide des États-Unis, un accord de paix. Parallèlement, le Qatar facilite des négociations entre Kinshasa et l'AFC/M23 (déclaration de principes de Doha, juillet 2025). Le 4 décembre 2025, les présidents Tshisekedi et Kagame signent à Washington les accords pour la paix et la prospérité.",
      "Le 3 juin 2025, la RDC est élue membre non permanent du Conseil de sécurité de l'ONU pour 2026-2027, avec 183 voix sur 187. Malgré les accords, les combats se poursuivent dans l'Est : à la fin de 2025, le M23 entre dans Uvira, avant de s'en retirer en janvier 2026."
    ],
    enfants: "En 2025, des rebelles soutenus par un pays voisin ont pris Goma et Bukavu. Les présidents se sont rencontrés en Amérique pour signer la paix, mais les combats ne sont pas encore terminés. Les Congolais espèrent la paix de tout leur cœur.",
    pourquoi: "La paix dans l'Est est le plus grand défi de la nation aujourd'hui. Elle dépend du respect de la souveraineté du Congo et de la justice.",
    saviez: "La RDC présidera le Conseil de sécurité de l'ONU en juillet 2026 : une première depuis plus de 30 ans.",
    liens: ["m23-2012", "actualite-2026"]
  },
  {
    id: "leopards-2026", epoque: "aujourdhui", annee: 2026.4, date: "31 mars – juillet 2026",
    titre: "Les Léopards retrouvent la Coupe du monde, 52 ans après", icone: "🐆", lieu: "Guadalajara, Atlanta (Amérique du Nord)",
    resume: "Qualifiés en battant la Jamaïque, les Léopards remportent leur première victoire en Coupe du monde.",
    recit: [
      "En novembre 2025, les Léopards éliminent le Cameroun puis le Nigeria (aux tirs au but) lors des barrages africains. Le 31 mars 2026, à Guadalajara (Mexique), ils battent la Jamaïque 1-0 après prolongation, grâce à un but d'Axel Tuanzebe, et se qualifient pour la Coupe du monde 2026.",
      "Dans le groupe K, ils font match nul contre le Portugal (1-1), perdent contre la Colombie (0-1), puis battent l'Ouzbékistan 3-1 à Atlanta : c'est la toute première victoire de l'histoire du Congo en phase finale de Coupe du monde.",
      "Qualifiés parmi les meilleurs troisièmes, les Léopards s'inclinent en seizièmes de finale contre l'Angleterre (2-1), sous les applaudissements d'une nation entière."
    ],
    enfants: "En 2026, nos Léopards sont retournés à la Coupe du monde, 52 ans après 1974 ! Ils ont gagné leur premier match de Coupe du monde contre l'Ouzbékistan. Tout le Congo a dansé !",
    pourquoi: "Ces victoires unissent tous les Congolais, de Kinshasa à Goma, de Lubumbashi à la diaspora.",
    saviez: "En 1974, sous le nom de Zaïre, les Léopards avaient perdu leurs trois matchs. En 2026, ils ont effacé ce souvenir.",
    liens: ["leopards", "actualite-2026"]
  },
  {
    id: "actualite-2026", epoque: "aujourdhui", annee: 2026.9, date: "2026",
    titre: "2026 : la RDC au Conseil de sécurité, une paix encore fragile", icone: "🌍", lieu: "New York, Kivu, Kinshasa",
    resume: "Un an après les accords de Washington, l'application reste partielle et les combats continuent.",
    recit: [
      "Le 1ᵉʳ janvier 2026, la RDC fait son retour au Conseil de sécurité de l'ONU, plus de trente ans après son dernier mandat. Elle met en avant la paix, la prévention des conflits et le respect du droit international.",
      "En mars 2026, les États-Unis sanctionnent l'armée rwandaise et plusieurs de ses responsables, puis Kinshasa et Kigali s'accordent à Washington sur des mesures de désescalade. Mais selon les observateurs, moins de la moitié des engagements de l'accord sont appliqués après un an, et de nouvelles offensives sont signalées au Sud-Kivu.",
      "Le 4 décembre 2026, un an après la signature présidentielle, Kinshasa dénonce une nouvelle offensive et appelle à une action internationale décisive. La paix reste le combat de toute une génération. (Cette page est mise à jour au fil de l'actualité : dernière révision le 15 décembre 2026.)"
    ],
    enfants: "Aujourd'hui, le Congo parle au nom de l'Afrique au Conseil de sécurité de l'ONU. Mais dans l'Est, il n'y a pas encore la paix. Chacun peut aider en apprenant l'histoire et en refusant la haine.",
    pourquoi: "L'histoire ne s'arrête jamais : la génération actuelle écrit les prochains chapitres.",
    saviez: "La MONUSCO, mission de l'ONU présente depuis 1999 (MONUC), a vu son mandat prolongé jusqu'en décembre 2026.",
    liens: ["m23-2025", "leopards-2026"]
  }
];
