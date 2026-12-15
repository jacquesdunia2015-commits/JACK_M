/* ==========================================================================
   NÉGOCIATIONS ET ACCORDS DE PAIX (1960-2026) + BIBLIOTHÈQUE DES PREUVES
   Chaque accord : qui a signé, ce qui était promis, ce qui a été fait,
   points forts, points faibles, et qui n'a pas tenu sa parole (avec la preuve).
   Les numéros des rapports de l'ONU ont été vérifiés dans la bibliothèque
   numérique des Nations unies (digitallibrary.un.org).
   Chargé après data-mapping.js.
   ========================================================================== */
(function (W) {
  var R = W.REFERENCES, RL = W.REFERENCES_LIENS;
  var refs = {
    lusaka1999: "Accord de cessez-le-feu de Lusaka, 10 juillet 1999, annexé au document du Conseil de sécurité S/1999/815.",
    pretoria2002: "Accord de paix entre la RDC et le Rwanda (Pretoria, 30 juillet 2002) et accord de Luanda entre la RDC et l'Ouganda (6 septembre 2002).",
    aga2002: "Accord global et inclusif sur la transition en RDC (Pretoria, 17 décembre 2002) et Acte final de Sun City (2 avril 2003).",
    addis2013: "Accord-cadre pour la paix, la sécurité et la coopération pour la RDC et la région, Addis-Abeba, 24 février 2013.",
    nairobi2013: "Déclarations de Nairobi du gouvernement de la RDC et du M23, 12 décembre 2013.",
    washington2025b: "Accord de paix entre la RDC et le Rwanda (Washington, 27 juin 2025) et Accords de Washington signés par les présidents Tshisekedi et Kagame le 4 décembre 2025.",
    doha2025: "Déclaration de principes (19 juillet 2025) et accord-cadre de Doha entre le gouvernement de la RDC et l'AFC/M23 (15 novembre 2025).",
    rubio2025: "Déclaration du secrétaire d'État américain Marco Rubio sur la « claire violation » des Accords de Washington par le Rwanda, 13 décembre 2025 (dépêches de presse).",
    cic2025: "Congo Research Group. Can a Peace Deal Be Made in Doha?, octobre 2025.",
    gerard2012: "Gérard-Libois, Jules. Katanga Secession. Madison : University of Wisconsin Press, 1966 ; et O'Brien, Conor Cruise. To Katanga and Back. Londres : Hutchinson, 1962.",
    cns1992: "Actes de la Conférence nationale souveraine (Kinshasa, 1991-1992) ; Ndaywel è Nziem, Isidore. Nouvelle histoire du Congo, 2008."
  };
  Object.keys(refs).forEach(function (k) { R[k] = refs[k]; });
  RL.lusaka1999 = "https://digitallibrary.un.org/search?p=S%2F1999%2F815";
  RL.addis2013 = "https://peacemaker.un.org/en/node/9449";
  RL.rubio2025 = "https://www.channelstv.com/2025/12/13/us-will-respond-to-rwandas-clear-violation-of-drc-agreement-rubio/";
  RL.cic2025 = "https://cic.nyu.edu/wp-content/uploads/2025/10/Can-a-Peace-Deal-Be-Made-in-Doha-FR-October-2025.pdf";
  RL.doha2025 = "https://www.aljazeera.com/news/2025/7/19/dr-congo-m23-rebels-sign-deal-in-qatar-to-end-fighting-in-eastern-congo";

  /* respect : "tenu", "partiel", "trahi" */
  W.ACCORDS = [
    { id: "table-ronde-1960", annee: 1960.1, date: "20 janvier – 20 février 1960", nom: "La Table ronde de Bruxelles", lieu: "Bruxelles (Belgique)", icone: "🗝️", respect: "partiel",
      signataires: "Les partis politiques congolais (Kasa-Vubu, Lumumba, Tshombe, Kalonji, Bolikango…), les chefs coutumiers et le gouvernement belge",
      simple: "Les Congolais s'assoient avec les Belges et obtiennent la date de l'indépendance : le 30 juin 1960. C'est la seule grande négociation où le Congo uni a gagné tout de suite.",
      promesses: ["Indépendance totale le 30 juin 1960", "Élections en mai 1960", "Une constitution provisoire (la « Loi fondamentale »)"],
      resultat: "L'indépendance arrive à la date promise. Mais une seconde table ronde, économique (avril-mai 1960), laisse les grandes sociétés minières et leur argent sous contrôle belge : c'est le début du « contentieux belgo-congolais ».",
      forts: ["Front commun des Congolais : ils obtiennent une indépendance rapide", "Date fixée et respectée"],
      faibles: ["Six mois seulement pour préparer un État : presque pas de cadres congolais formés", "L'économie (Union minière, portefeuille) reste aux mains de l'ancien colonisateur", "Une Loi fondamentale floue sur les pouvoirs du président et du Premier ministre, qui conduira à la crise de septembre 1960"],
      fautifs: [], refs: ["ndaywel2008", "nzongola2002"], evts: ["table-ronde", "independance-30-juin"] },
    { id: "kitona-1961", annee: 1961.97, date: "21 décembre 1961", nom: "La déclaration de Kitona (fin de la sécession du Katanga ?)", lieu: "Base de Kitona (Bas-Congo)", icone: "✍️", respect: "trahi",
      signataires: "Cyrille Adoula, Premier ministre, et Moïse Tshombe, chef du Katanga sécessionniste, avec la médiation de l'ONU et des États-Unis",
      simple: "Tshombe signe un papier où il reconnaît que le Katanga fait partie du Congo uni. Mais, rentré à Élisabethville, il ne fait rien de ce qu'il a promis.",
      promesses: ["Reconnaître l'unité du Congo et l'autorité du gouvernement central", "Faire revenir les députés katangais au Parlement", "Renvoyer les mercenaires"],
      resultat: "La sécession continue plus d'un an. Le plan de l'ONU (plan U Thant, 1962) échoue aussi. Il faut l'opération militaire de l'ONU de décembre 1962 – janvier 1963 pour réunifier le pays.",
      forts: ["Pour la première fois, le chef sécessionniste reconnaît par écrit l'unité du Congo"],
      faibles: ["Aucune sanction prévue si la parole n'est pas tenue", "Les sociétés minières et les mercenaires qui financent la sécession ne sont pas visés"],
      fautifs: [["Moïse Tshombe", "Signataire pour le Katanga, il n'applique pas l'accord et garde ses mercenaires jusqu'en janvier 1963."]], refs: ["gerard2012", "ndaywel2008"], evts: ["katanga"] },
    { id: "cns-1992", annee: 1992.0, date: "Août 1991 – décembre 1992", nom: "La Conférence nationale souveraine (CNS)", lieu: "Palais du Peuple, Kinshasa", icone: "🏛️", respect: "trahi",
      signataires: "Près de 2 800 délégués : partis politiques, Églises, syndicats, société civile, présidée par Mgr Laurent Monsengwo",
      simple: "Le peuple zaïrois se réunit pendant plus d'un an pour écrire une nouvelle démocratie. Il élit Étienne Tshisekedi Premier ministre. Mais Mobutu bloque tout.",
      promesses: ["Une transition démocratique vers des élections libres", "Un Premier ministre élu par la Conférence", "La vérité sur les crimes et les biens mal acquis"],
      resultat: "Mobutu révoque Tshisekedi, crée des institutions concurrentes et garde l'armée. La transition s'enlise jusqu'à la guerre de 1996.",
      forts: ["Un grand moment de liberté de parole, retransmis en direct", "Des propositions encore utiles aujourd'hui"],
      faibles: ["Aucun moyen de faire respecter ses décisions face à un président qui contrôle l'armée et la Banque centrale"],
      fautifs: [["Mobutu Sese Seko", "Il accepte la Conférence puis refuse d'appliquer ses décisions."]], refs: ["cns1992"], evts: ["cns"] },
    { id: "lusaka-1999", annee: 1999.52, date: "10 juillet 1999", nom: "L'accord de cessez-le-feu de Lusaka", lieu: "Lusaka (Zambie)", icone: "🕊️", respect: "trahi",
      signataires: "Les chefs d'État de la RDC (Laurent-Désiré Kabila), de l'Angola, de la Namibie, du Zimbabwe, du Rwanda et de l'Ouganda ; puis le MLC de Jean-Pierre Bemba (1er août) et le RCD (31 août 1999)",
      simple: "Six pays en guerre sur notre sol promettent d'arrêter de tirer, de retirer leurs armées et de laisser venir des Casques bleus. Les Congolais doivent se parler dans un « dialogue intercongolais ».",
      promesses: ["Cessez-le-feu immédiat", "Retrait de toutes les armées étrangères", "Désarmement des milices (ex-FAR/Interahamwe, etc.)", "Déploiement d'une force de l'ONU (ce sera la MONUC)", "Dialogue intercongolais"],
      resultat: "Les combats continuent. En juin 2000, les armées rwandaise et ougandaise se battent même entre elles à Kisangani. Les armées étrangères ne partent qu'en 2002-2003.",
      forts: ["Premier texte qui reconnaît que des armées étrangères sont sur le sol congolais et doivent partir", "Il ouvre la voie à la MONUC et au dialogue intercongolais"],
      faibles: ["Il met l'agressé et les agresseurs sur le même pied", "Aucune sanction contre ceux qui violent le cessez-le-feu", "Le pillage des ressources n'est pas traité"],
      fautifs: [["Le Rwanda et l'Ouganda", "Signataires, leurs armées restent et s'affrontent à Kisangani en juin 2000 ; la Cour internationale de justice condamne l'Ouganda en 2005."], ["Le RCD et le MLC", "Signataires, ils poursuivent les offensives ; le RCD commet notamment le massacre de Makobola six mois plus tôt et d'autres après la signature (rapport Mapping)."], ["Le gouvernement de L.-D. Kabila", "Il freine lui aussi la mise en œuvre : il récuse le facilitateur Ketumile Masire et limite le déploiement de l'ONU jusqu'en 2001."]],
      refs: ["lusaka1999", "mapping_fr", "cij2005", "prunier2009"], evts: ["deuxieme-guerre", "kisangani-2000"] },
    { id: "sun-city-2002", annee: 2002.3, date: "25 février – 19 avril 2002 ; 17 décembre 2002 ; 2 avril 2003", nom: "Le dialogue intercongolais de Sun City et l'Accord global et inclusif", lieu: "Sun City et Pretoria (Afrique du Sud)", icone: "🤝", respect: "partiel",
      signataires: "Le gouvernement de Joseph Kabila, le RCD-Goma, le MLC, le RCD-ML, l'opposition politique, la société civile ; facilitateur Ketumile Masire, médiation sud-africaine de Thabo Mbeki",
      simple: "Les Congolais (gouvernement, rebelles, opposition, société civile) se partagent le pouvoir pour réunifier le pays : un président et quatre vice-présidents (« 1 + 4 »), une armée unique et des élections.",
      promesses: ["Un gouvernement de transition « 1 + 4 » (30 juin 2003)", "Une armée nationale intégrée", "Une constitution et des élections libres"],
      resultat: "Le pays est réunifié, la constitution est adoptée par référendum en 2005 et les premières élections libres depuis 1960 ont lieu en 2006. Mais le partage des postes récompense les chefs de guerre, et l'armée « intégrée » reste divisée.",
      forts: ["Réunification du territoire", "Constitution de 2006 et élections de 2006", "Fin de la grande guerre entre États"],
      faibles: ["Des chefs rebelles deviennent vice-présidents, ministres ou généraux sans être jugés : l'impunité est récompensée", "Des réseaux pro-rwandais restent dans l'armée et l'administration du Kivu", "Pas de justice pour les victimes"],
      fautifs: [["Le RCD-Goma", "Une partie de ses officiers refuse l'intégration ; en 2004, Laurent Nkunda et Jules Mutebusi prennent Bukavu, puis Nkunda crée le CNDP (2006)."]],
      refs: ["aga2002", "prunier2009", "stearns2011"], evts: ["sun-city", "masunzu-2002"] },
    { id: "pretoria-luanda-2002", annee: 2002.6, date: "30 juillet et 6 septembre 2002", nom: "Les accords de Pretoria (avec le Rwanda) et de Luanda (avec l'Ouganda)", lieu: "Pretoria (Afrique du Sud) et Luanda (Angola)", icone: "📜", respect: "partiel",
      signataires: "Pretoria : Joseph Kabila et Paul Kagame, avec Thabo Mbeki. Luanda : Joseph Kabila et Yoweri Museveni, avec José Eduardo dos Santos",
      simple: "Le Rwanda promet de retirer son armée si Kinshasa désarme les miliciens hutu rwandais (FDLR). L'Ouganda promet de quitter l'Ituri.",
      promesses: ["Retrait de l'armée rwandaise", "Désarmement et rapatriement des ex-FAR/Interahamwe (FDLR)", "Retrait de l'armée ougandaise de l'Ituri et commission de pacification"],
      resultat: "Les deux armées annoncent leur retrait fin 2002 – mai 2003. Mais les FDLR ne sont pas désarmées et l'Ituri explose dès le départ ougandais (Bunia, mai 2003), jusqu'à l'arrivée de la force européenne Artémis.",
      forts: ["Départ officiel des armées rwandaise et ougandaise"],
      faibles: ["Le prétexte FDLR n'est pas réglé : il servira au Rwanda pour justifier de nouvelles interventions", "Les deux pays gardent des réseaux armés et économiques sur notre sol (rapports de l'ONU)"],
      fautifs: [["Le Rwanda", "Les experts de l'ONU ont documenté un soutien continu à des groupes armés après 2002, puis au CNDP (2008) et au M23 (2012, 2022-2025)."], ["Le gouvernement congolais", "Il n'a pas désarmé les FDLR ; les experts de l'ONU ont même relevé des collaborations locales entre officiers de l'armée et FDLR."]],
      refs: ["pretoria2002", "experts_onu", "prunier2009"], evts: ["ituri-2003"] },
    { id: "goma-2009", annee: 2009.22, date: "23 janvier 2008 ; 23 mars 2009", nom: "La conférence de Goma (programme Amani) et l'accord du 23 mars 2009 avec le CNDP", lieu: "Goma (Nord-Kivu)", icone: "📝", respect: "trahi",
      signataires: "Le gouvernement de Joseph Kabila, le CNDP et 21 autres groupes armés du Kivu ; accord secret Kinshasa – Kigali de janvier 2009",
      simple: "On promet aux rebelles de les intégrer dans l'armée et de les transformer en partis politiques s'ils déposent les armes. Le Rwanda arrête Nkunda, et les armées congolaise et rwandaise chassent ensemble les FDLR.",
      promesses: ["Cessez-le-feu et intégration des combattants dans l'armée", "Le CNDP devient un parti politique", "Retour des réfugiés"],
      resultat: "Les anciens du CNDP entrent dans l'armée mais gardent leur propre commandement, autour de Bosco Ntaganda, et contrôlent des mines au Kivu. En avril 2012, ils se mutinent : c'est la naissance du M23, qui prend son nom de cet accord.",
      forts: ["Quelques années de calme relatif", "Arrestation de Laurent Nkunda par le Rwanda (janvier 2009)"],
      faibles: ["Intégrer des rebelles sans les juger les encourage à recommencer", "Une armée dans l'armée, au service d'intérêts étrangers", "Ntaganda, recherché par la CPI, devient général congolais"],
      fautifs: [["Les chefs de l'ex-CNDP (Bosco Ntaganda, Sultani Makenga…)", "Signataires par leur mouvement, ils se mutinent en 2012 et créent le M23 ; les experts de l'ONU documentent l'appui du Rwanda (S/2012/348/Add.1)."], ["Le gouvernement de Joseph Kabila", "Il accepte une intégration sans justice et laisse des chaînes de commandement parallèles contrôler des sites miniers (S/2010/596)."]],
      refs: ["experts2010", "stearns2012", "experts_onu"], evts: ["cndp-2006", "m23-2012"] },
    { id: "addis-2013", annee: 2013.15, date: "24 février 2013", nom: "L'Accord-cadre d'Addis-Abeba", lieu: "Addis-Abeba (Éthiopie)", icone: "🌍", respect: "trahi",
      signataires: "Onze pays de la région, dont la RDC (Joseph Kabila), le Rwanda (Paul Kagame) et l'Ouganda (Yoweri Museveni), avec l'ONU, l'Union africaine, la CIRGL et la SADC comme garants",
      simple: "Les voisins du Congo promettent, par écrit, de ne plus jamais aider de groupes armés chez nous et de respecter nos frontières. Le Congo promet de réformer son armée et son État.",
      promesses: ["Ne pas s'ingérer dans les affaires intérieures des voisins", "Ne tolérer ni soutenir aucun groupe armé", "Ne pas abriter les criminels de guerre", "Réformes de l'armée, de la justice et de la décentralisation en RDC"],
      resultat: "Avec la Brigade d'intervention de l'ONU, l'armée congolaise bat le M23 en novembre 2013. Mais dix ans plus tard, le M23 revient, et les experts de l'ONU établissent que l'armée rwandaise le soutient et combat à ses côtés.",
      forts: ["Engagement écrit des voisins, avec des garants internationaux", "Création de la Brigade d'intervention (résolution 2098) qui aide à vaincre le M23 en 2013"],
      faibles: ["Aucune sanction automatique en cas de violation", "Les réformes promises par Kinshasa restent largement inachevées"],
      fautifs: [["Le Rwanda (président Paul Kagame)", "Signataire, il est accusé par les experts de l'ONU de soutenir le M23 depuis 2022, avec des troupes sur le sol congolais (S/2022/967, S/2023/431, S/2024/432, S/2025/446). Kigali dément."], ["L'Ouganda", "Selon les experts de l'ONU, des responsables et le territoire ougandais ont facilité les mouvements du M23 (2023-2025). Kampala dément."]],
      refs: ["addis2013", "experts_onu", "experts2025b"], evts: ["m23-2012", "m23-2022"] },
    { id: "nairobi-2013", annee: 2013.95, date: "12 décembre 2013", nom: "Les déclarations de Nairobi (fin du premier M23)", lieu: "Nairobi (Kenya)", icone: "🏳️", respect: "trahi",
      signataires: "Raymond Tshibanda, ministre des Affaires étrangères, pour le gouvernement ; Bertrand Bisimwa pour le M23 ; facilitation ougandaise (dialogue de Kampala)",
      simple: "Battu militairement, le M23 promet de renoncer à la rébellion et de devenir un parti politique. Le gouvernement promet une amnistie pour les faits de guerre (pas pour les crimes graves) et la démobilisation.",
      promesses: ["Fin de la rébellion du M23", "Démobilisation et retour des combattants réfugiés en Ouganda et au Rwanda", "Amnistie pour les seuls faits de guerre et d'insurrection"],
      resultat: "Les combattants restent dans des camps en Ouganda et au Rwanda pendant huit ans. Fin 2021, le M23 reprend les armes.",
      forts: ["Victoire militaire congolaise : le texte est signé par un M23 vaincu", "Les crimes graves sont exclus de l'amnistie"],
      faibles: ["La démobilisation n'est jamais menée à son terme", "Les chefs du M23 restent libres dans les pays voisins"],
      fautifs: [["Bertrand Bisimwa et Sultani Makenga (M23)", "Signataire pour l'un, chef militaire pour l'autre, ils relancent la rébellion en novembre 2021."], ["Les pays qui hébergeaient les combattants", "Ils n'ont pas empêché le M23 de se réarmer."]],
      refs: ["nairobi2013", "experts_onu"], evts: ["m23-2012", "m23-2022"] },
    { id: "luanda-nairobi-2022", annee: 2022.9, date: "Avril 2022 – décembre 2024", nom: "Les processus de Nairobi et de Luanda", lieu: "Nairobi (Kenya) et Luanda (Angola)", icone: "🔁", respect: "trahi",
      signataires: "Félix Tshisekedi, Paul Kagame, les chefs d'État de la Communauté d'Afrique de l'Est ; médiateurs Uhuru Kenyatta (Nairobi) et João Lourenço (Luanda)",
      simple: "Deux tables de négociation : à Nairobi, Kinshasa parle avec les groupes armés congolais ; à Luanda, il parle avec le Rwanda. On promet un cessez-le-feu, le retrait du M23 et la neutralisation des FDLR.",
      promesses: ["Cessez-le-feu (feuille de route de Luanda, 23 novembre 2022 ; cessez-le-feu d'août 2024)", "Retrait du M23 des zones occupées", "Plan pour neutraliser les FDLR et « désengager » les forces rwandaises"],
      resultat: "Le M23 s'étend au contraire ; la force régionale de l'Afrique de l'Est (2022-2023) ne le combat pas. Le 15 décembre 2024, le sommet de Luanda qui devait signer un accord est annulé, le Rwanda ne venant pas. En janvier 2025, Goma tombe, puis Bukavu en février.",
      forts: ["Toutes les parties reconnues autour de la table", "Un plan concret sur les FDLR (2024)"],
      faibles: ["Trop de médiations parallèles", "Une force régionale sans mandat offensif", "Aucune sanction contre ceux qui violent le cessez-le-feu"],
      fautifs: [["Le M23 et le Rwanda", "Le M23 ne se retire pas et poursuit l'offensive ; les experts de l'ONU estiment que des milliers de soldats rwandais combattent avec lui (S/2024/432, S/2025/446)."]],
      refs: ["experts_onu", "experts2025b", "crisisgroup2025"], evts: ["m23-2022", "m23-2025"] },
    { id: "washington-doha-2025", annee: 2025.92, date: "27 juin, 19 juillet, 15 novembre et 4 décembre 2025", nom: "Les accords de Washington (RDC – Rwanda) et de Doha (RDC – AFC/M23)", lieu: "Washington (États-Unis) et Doha (Qatar)", icone: "🇺🇸", respect: "trahi",
      signataires: "Washington : les ministres Thérèse Kayikwamba Wagner et Olivier Nduhungirehe (27 juin 2025), puis les présidents Félix Tshisekedi et Paul Kagame devant Donald Trump (4 décembre 2025). Doha : le gouvernement congolais et l'AFC/M23, médiation du Qatar",
      simple: "Le Rwanda promet de retirer ses soldats et d'arrêter d'aider le M23 ; le Congo promet de neutraliser les FDLR. Les deux pays promettent de coopérer économiquement, notamment sur les minerais. À Doha, le gouvernement et le M23 signent un cessez-le-feu, puis un accord-cadre.",
      promesses: ["Respect de l'intégrité territoriale et fin des hostilités", "Retrait des forces rwandaises et neutralisation des FDLR", "Cadre d'intégration économique régionale", "Cessez-le-feu et accord-cadre avec l'AFC/M23 (Doha)"],
      resultat: "Six jours après la signature des présidents, le 10 décembre 2025, l'AFC/M23 prend Uvira. Le 13 décembre, le secrétaire d'État américain Marco Rubio dénonce une « claire violation » des accords par le Rwanda ; le M23 annonce ensuite se retirer d'Uvira sous la pression. En 2026, des sénateurs américains demandent encore où en est le retrait des troupes rwandaises.",
      forts: ["Une grande puissance se porte garante et nomme publiquement le violateur", "Le Rwanda s'engage pour la première fois à retirer ses forces devant le monde entier"],
      faibles: ["La paix est liée à des intérêts miniers étrangers : le Congo doit rester maître de ses ressources", "Les victimes et les communautés locales sont absentes de la table", "Rien n'est prévu sur la justice pour les crimes commis"],
      fautifs: [["Le gouvernement rwandais (président Paul Kagame)", "Signataire le 4 décembre 2025 ; Washington l'accuse le 13 décembre d'une « claire violation » après la prise d'Uvira. Kigali rejette ces accusations."], ["L'AFC/M23 (Corneille Nangaa, Bertrand Bisimwa, Sultani Makenga)", "Signataire du cessez-le-feu de Doha, il prend Uvira en décembre 2025."]],
      refs: ["washington2025b", "doha2025", "rubio2025", "cic2025", "experts2025b"], evts: ["m23-2025", "uvira-2025"] }
  ];

  W.LECONS = [
    ["🎁", "On récompense la rébellion", "Depuis 1999, presque chaque accord intègre des rebelles dans l'armée ou au gouvernement sans les juger. Message envoyé : prendre les armes rapporte des postes. Le CNDP est devenu le M23, qui est devenu l'AFC/M23."],
    ["🚫", "Aucune sanction contre ceux qui trahissent leur signature", "Les voisins signent, violent, puis signent à nouveau. Tant qu'une violation ne coûte rien, elle recommence."],
    ["💎", "Les minerais financent la guerre", "Coltan, or, étain : tant que les minerais pillés trouvent des acheteurs, la guerre est rentable pour ceux qui la font."],
    ["🎭", "Le prétexte des FDLR", "Le désarmement des FDLR, promis depuis 1999, sert à justifier chaque intervention. Le Congo doit le régler lui-même, pour enlever ce prétexte à jamais."],
    ["🛡️", "Une armée et un État encore trop faibles", "Une armée mal payée, infiltrée et parfois corrompue ne peut pas défendre la frontière. La paix durable passe par une armée républicaine forte."],
    ["⚖️", "Pas de justice, pas de paix", "Le rapport Mapping de 2010 n'a jamais été appliqué. Les mêmes noms reviennent de guerre en guerre parce qu'ils n'ont jamais été jugés."],
    ["👥", "Les victimes absentes de la table", "On négocie entre présidents et chefs armés ; les femmes, les paysans, les chefs coutumiers et les déplacés sont rarement écoutés."]
  ];
  W.EXIGENCES = [
    "Aucune intégration de rebelles sans enquête : plus jamais d'armée dans l'armée.",
    "Des sanctions automatiques (gel des avoirs, arrêt de l'aide, embargo sur les minerais) contre tout pays signataire qui soutient un groupe armé.",
    "Une traçabilité complète des minerais, de la mine à l'usine, et l'arrêt des achats de minerais pillés.",
    "La création d'un tribunal pour juger les crimes du rapport Mapping et ceux commis depuis.",
    "Une armée professionnelle, bien payée et contrôlée, qui défend chaque centimètre du territoire.",
    "La présence des victimes, des femmes et de la société civile à chaque table de négociation."
  ];

  /* ===== Bibliothèque des preuves ===== */
  function un(sym) { return "https://undocs.org/fr/" + sym; }
  W.PREUVES = {
    goe: [
      [2001, "S/2001/357", "Groupe d'experts sur l'exploitation illégale des ressources : le pillage par les armées étrangères"],
      [2002, "S/2002/565", "Rapport intérimaire du Groupe d'experts sur l'exploitation illégale"],
      [2002, "S/2002/1146", "Rapport final : réseaux d'élite qui pillent le Congo"],
      [2003, "S/2003/1027", "Rapport final du Groupe d'experts sur l'exploitation illégale"],
      [2004, "S/2004/551", "Premier rapport du Groupe d'experts sur l'embargo sur les armes"],
      [2005, "S/2005/436", "Violations de l'embargo sur les armes"],
      [2006, "S/2006/525", "Violations de l'embargo sur les armes"],
      [2007, "S/2007/423", "Violations de l'embargo et financement des groupes armés"],
      [2008, "S/2008/773", "Soutien du Rwanda au CNDP et liens de l'armée avec les FDLR"],
      [2009, "S/2009/603", "FDLR, CNDP et commerce des minerais"],
      [2010, "S/2010/596", "Réseaux criminels dans l'armée, ex-CNDP et minerais"],
      [2011, "S/2011/738", "Réseaux de Bosco Ntaganda et minerais"],
      [2012, "S/2012/348/Add.1", "Additif : soutien du Rwanda au M23"],
      [2012, "S/2012/843", "Rapport final : le Rwanda et l'Ouganda et le M23"],
      [2016, "S/2016/466", "Groupes armés, ADF et minerais"],
      [2017, "S/2017/672", "Kasaï, Kivu et ressources naturelles"],
      [2018, "S/2018/531", "Groupes armés et commerce de l'or"],
      [2019, "S/2019/469", "ADF, groupes armés et ressources"],
      [2020, "S/2020/482", "Groupes armés, or et coltan"],
      [2021, "S/2021/560", "ADF, CODECO et trafics"],
      [2022, "S/2022/479", "Reprise du M23 et groupes armés"],
      [2022, "S/2022/967", "Interventions de l'armée rwandaise aux côtés du M23"],
      [2023, "S/2023/431", "Soutien rwandais au M23 et coalitions armées"],
      [2023, "S/2023/990", "Rapport à mi-parcours : M23 et Wazalendo"],
      [2024, "S/2024/432", "Armée rwandaise au Congo et contrôle du M23"],
      [2024, "S/2024/969", "Rubaya : le M23 taxe le coltan et l'exporte vers le Rwanda"],
      [2025, "S/2025/446", "Commandement et contrôle rwandais sur l'AFC/M23"],
      [2025, "S/2025/858", "Rapport à mi-parcours après les accords de Washington et de Doha"],
      [2026, "S/2026/466", "Rapport final : situation jusqu'en avril 2026"]
    ].map(function (x) { return { annee: x[0], sym: x[1], titre: x[2], url: un(x[1]) }; }),
    resolutions: [
      [1999, "1234 (1999)", "Exige le retrait des forces étrangères non invitées"],
      [1999, "1279 (1999)", "Crée la mission de l'ONU au Congo (MONUC)"],
      [2000, "1304 (2000)", "Exige le retrait du Rwanda et de l'Ouganda après la guerre de Kisangani"],
      [2003, "1493 (2003)", "Embargo sur les armes à destination des groupes armés de l'Est"],
      [2004, "1533 (2004)", "Crée le Comité des sanctions et le Groupe d'experts sur la RDC"],
      [2010, "1925 (2010)", "La MONUC devient la MONUSCO"],
      [2013, "2098 (2013)", "Crée la Brigade d'intervention qui aidera à vaincre le M23"],
      [2025, "2773 (2025)", "Condamne l'offensive du M23 et demande le retrait des forces rwandaises"]
    ].map(function (x) { return { annee: x[0], sym: "S/RES/" + x[1].split(" ")[0] + x[1].slice(x[1].indexOf(" ")), titre: x[2], nom: "Résolution " + x[1], url: un("S/RES/" + x[1].replace(" ", "")) }; }),
    rapports: [
      ["📕", "Rapport Mapping de l'ONU (1993-2003)", "Haut-Commissariat aux droits de l'homme, 2010", "https://digitallibrary.un.org/record/709895/files/DRC_MAPPING_REPORT_FINAL_FR.pdf"],
      ["🌐", "Rapports du Haut-Commissariat et du Bureau conjoint des Nations unies aux droits de l'homme (BCNUDH)", "Rapports et notes sur la RDC, chaque année", "https://www.ohchr.org/fr/countries/democratic-republic-congo"],
      ["📗", "Human Rights Watch : rapport mondial, chapitre RDC", "Chaque année depuis 1990", "https://www.hrw.org/fr/africa/democratic-republic-congo"],
      ["📙", "Amnesty International : rapport annuel, RDC", "Chaque année", "https://www.amnesty.org/fr/location/africa/east-africa-the-horn-and-great-lakes/democratic-republic-of-the-congo/"],
      ["📘", "Département d'État des États-Unis : rapports sur les droits de l'homme", "Chaque année, chapitre « Democratic Republic of the Congo »", "https://www.state.gov/reports-bureau-of-democracy-human-rights-and-labor/country-reports-on-human-rights-practices/"],
      ["🗂️", "Tous les documents du Conseil de sécurité sur la RDC", "Rapports du Secrétaire général sur la MONUSCO, enfants dans les conflits, violences sexuelles…", "https://www.securitycouncilreport.org/un-documents/democratic-republic-of-the-congo/"],
      ["⚖️", "Cour internationale de justice : RDC c. Ouganda", "Arrêts de 2005 et 2022", "https://www.icj-cij.org/fr/affaire/116"],
      ["🏛️", "Cour pénale internationale : situation en RDC", "Affaires Lubanga, Katanga, Ntaganda…", "https://www.icc-cpi.int/fr/drc"]
    ],
    hrwAns: (function () { var l = []; for (var a = 2011; a <= 2026; a++) l.push(a); return l; })(),
    videos: [
      ["Patrice Lumumba, discours du 30 juin 1960", "discours Lumumba 30 juin 1960"],
      ["Denis Mukwege, discours du prix Nobel de la paix (2018)", "Denis Mukwege discours prix Nobel 2018"],
      ["Navanethem Pillay présente le rapport Mapping (2010)", "rapport Mapping 2010 Navi Pillay RDC"],
      ["Antonio Guterres sur l'Est de la RDC", "Antonio Guterres RDC M23 Conseil de sécurité"],
      ["Conseil de sécurité de l'ONU : séances sur la RDC", "Conseil de sécurité ONU séance RDC M23 Rwanda"],
      ["Félix Tshisekedi à l'Assemblée générale de l'ONU", "Tshisekedi discours Assemblée générale ONU"],
      ["Signature des Accords de Washington (4 décembre 2025)", "Accords de Washington Tshisekedi Kagame Trump signature"],
      ["Marco Rubio sur la violation des accords (décembre 2025)", "Rubio Rwanda violation accords Washington Uvira"],
      ["Experts de l'ONU : présentation des rapports sur la RDC", "Groupe d'experts ONU rapport RDC M23 Rwanda"],
      ["Procès de Roger Lumbala à Paris (2025)", "procès Roger Lumbala Paris verdict"]
    ]
  };

  /* Illustration : la table des accords */
  var I = W.ILLUS || (W.ILLUS = {});
  I.accords = function () {
    return '<svg class="illus" viewBox="0 0 200 150" role="img" aria-label="Table de négociation"><defs><linearGradient id="ac1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0D47A1"/><stop offset="1" stop-color="#06204a"/></linearGradient></defs>' +
      '<rect width="200" height="150" rx="14" fill="url(#ac1)"/>' +
      '<ellipse cx="100" cy="92" rx="70" ry="22" fill="#8D6E63"/><ellipse cx="100" cy="88" rx="66" ry="18" fill="#A1887F"/>' +
      '<rect x="84" y="78" width="32" height="20" rx="2" fill="#FAFAFA" transform="rotate(-6 100 88)"/><path d="M90 84 h18 M90 88 h14 M90 92 h16" stroke="#90A4AE" stroke-width="1.5" transform="rotate(-6 100 88)"/>' +
      '<g fill="#FFCC80"><circle cx="46" cy="62" r="9"/><circle cx="154" cy="62" r="9"/><circle cx="100" cy="50" r="9"/></g>' +
      '<g fill="#1565C0"><path d="M34 82 q12 -14 24 0 z"/><path d="M142 82 q12 -14 24 0 z"/><path d="M88 70 q12 -14 24 0 z"/></g>' +
      '<path d="M128 40 l6 -10 l6 10 z" fill="#F7D618"/><rect x="133" y="40" width="2" height="12" fill="#F7D618"/>' +
      '<text x="100" y="138" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="#F7D618">Signer, c\'est promettre. Respecter, c\'est la paix.</text></svg>';
  };
})(window);
