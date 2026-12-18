/* ==========================================================================
   DROIT, SOUVERAINETÉ ET MÉMOIRE (Édition 2026)
   1. Les constitutions du Congo, de la Charte coloniale (1908) à 2006-2011,
      avec les liens de téléchargement des textes officiels
   2. Le débat sur les « pièges » de la Constitution de 2006
   3. La communauté internationale : faits, résolutions non appliquées,
      discours du pape François à Kinshasa (31 janvier 2023)
   4. Le Kongo au XVᵉ siècle : une puissance organisée
   5. Joseph Kabila : ce qui est prouvé, ce qui est allégué
   6. Maï-Maï et Wazalendo : ne pas confondre
   7. Les Barega (Lega) et le Bwami
   Règle de l'encyclopédie : les articles cités entre guillemets sont recopiés
   des textes publiés au Journal officiel ; les rumeurs sont signalées comme
   telles et ne sont jamais présentées comme des faits.
   Chargé après data-reponses.js, avant app.js.
   ========================================================================== */
(function (W) {
  var R = W.REFERENCES, RL = W.REFERENCES_LIENS;
  var DC = "https://www.droitcongolais.info/EN/files/";
  function un(sym) { return "https://undocs.org/fr/" + sym; }

  /* ---------------- Références ---------------- */
  var refs = {
    charte1908: ["Belgique. Loi du 18 octobre 1908 sur le gouvernement du Congo belge (« Charte coloniale »).", DC + "1.02.-Charte-coloniale-de-1908.pdf"],
    tableronde1960: ["Résolutions de la Table ronde politique de Bruxelles (20 janvier – 20 février 1960) et modifications de la Charte coloniale.", DC + "1.02.1.-Charte-coloniale-modifications---Resolutions-_Table-ronde-politique-du-20-fevrier-1960.pdf"],
    loifond1960: ["Belgique. Loi fondamentale du 19 mai 1960 relative aux structures du Congo (et loi fondamentale du 17 juin 1960 relative aux libertés publiques).", DC + "1.03.-Loi-fondamentale_Structures-du-Congo.pdf"],
    dlc1960: ["Décret-loi constitutionnel du 29 septembre 1960 (Collège des commissaires généraux).", DC + "1.03.1.-Decret-loi-constitutionnel-du-29-septembre-1960.pdf"],
    const1964: ["Constitution de la République démocratique du Congo du 1ᵉʳ août 1964 (dite de Luluabourg), adoptée par référendum.", DC + "1.04.-Constitution-du-1er-aout-1964.pdf"],
    const1967: ["Constitution de la République démocratique du Congo du 24 juin 1967, adoptée par référendum.", DC + "1.05.-Constitution-du-24-juin-1967.pdf"],
    const1988: ["Constitution de la République du Zaïre, texte mis à jour au 27 juin 1988 (après les révisions de 1970, 1974, 1978 et 1980).", DC + "1.05.4.1.-Constitution_mise-a-jour-du-27-juin-1988.pdf"],
    acte1992: ["Conférence nationale souveraine. Acte du 4 août 1992 portant dispositions constitutionnelles relatives à la période de transition.", DC + "1.05.5.-Acte-du-4-aout-1992-portant-dispositions-constitutionnelles_Transition.pdf"],
    acte1994: ["Acte constitutionnel de la transition du 9 avril 1994 (Haut Conseil de la République – Parlement de transition).", DC + "1.06.1.-Acte-constitutionnel-de-la-transition.pdf"],
    dl1997: ["Décret-loi constitutionnel n° 003 du 27 mai 1997 relatif à l'organisation et à l'exercice du pouvoir en République démocratique du Congo.", DC + "1.07.-Decret-loi-constitutionnel-du-27-mai-1997_Organisation-et-exercice-du-pvoir-politique-en-RDC.pdf"],
    agi2002: ["Accord global et inclusif sur la transition en République démocratique du Congo, Pretoria, 17 décembre 2002 (base de la Constitution de la transition du 4 avril 2003).", DC + "Accord-global-et-inclusif.pdf"],
    const2006jo: ["Constitution de la République démocratique du Congo du 18 février 2006, Journal officiel, numéro spécial, 47ᵉ année, 18 février 2006.", DC + "101.02.06-Constitution-18-fevrier-2006.pdf"],
    rev2011: ["Loi n° 11/002 du 20 janvier 2011 portant révision de certains articles de la Constitution (articles 71, 110, 126, 149, 197, 198, 218 et 226).", DC + "102.1.11.-Loi-constitutionnelle-du-20-janvier-2011_Revision-de-la-Constitution.pdf"],
    constln: ["Constitution de 2006 traduite en lingala (droitcongolais.info).", DC + "constitution-en-lingala.pdf"],
    constsw: ["Constitution de 2006 traduite en kiswahili (droitcongolais.info).", DC + "swahili-constitution.pdf"],
    constkg: ["Constitution de 2006 traduite en kikongo (droitcongolais.info).", DC + "constitution-en-kikongo.pdf"],
    constlu: ["Constitution de 2006 traduite en tshiluba (droitcongolais.info).", DC + "constitution_congo_tshiluba.pdf"],
    ref2005: ["Cour suprême de justice, arrêt R.E. 04 du 3 février 2006 proclamant les résultats définitifs du référendum des 18 et 19 décembre 2005 (84,31 % de oui, 15,69 % de non ; participation 61,97 %) ; rapport de la mission d'observation de l'EISA.", "https://africaportal.org/wp-content/uploads/2023/05/drc05omr.pdf"],
    pape2023: ["Pape François. Discours aux autorités, à la société civile et au corps diplomatique, jardin du Palais de la Nation, Kinshasa, 31 janvier 2023 (texte officiel du Saint-Siège).", "https://www.vatican.va/content/francesco/fr/speeches/2023/january/documents/20230131-autorita-repdem-congo.html"],
    goe2012: ["Nations unies. Additif au rapport intérimaire du Groupe d'experts sur la RDC, S/2012/348/Add.1, juin 2012, et rapport final S/2012/843, novembre 2012 (soutien du Rwanda au M23).", un("S/2012/843")],
    res1304: ["Conseil de sécurité. Résolution 1304 (2000), 16 juin 2000.", un("S/RES/1304(2000)")],
    res2773: ["Conseil de sécurité. Résolution 2773 (2025), 21 février 2025.", un("S/RES/2773(2025)")],
    ue2024: ["Union européenne et République du Rwanda. Protocole d'accord sur les chaînes de valeur durables des matières premières, Bruxelles, 19 février 2024.", ""],
    pe2025: ["Parlement européen. Résolution du 13 février 2025 sur l'escalade de la violence dans l'est de la RDC (demande de suspension du protocole UE-Rwanda sur les matières premières).", ""],
    epf: ["Conseil de l'Union européenne. Facilité européenne pour la paix : mesures d'assistance en faveur des forces rwandaises déployées au Mozambique (20 millions d'euros en décembre 2022, puis 20 millions en novembre 2024).", ""],
    sanctions2025: ["Département du Trésor des États-Unis (OFAC), sanctions contre James Kabarebe et Lawrence Kanyuka, 20 février 2025 ; gouvernement du Royaume-Uni, mesures annoncées le 25 février 2025 ; Conseil de l'UE, sanctions du 17 mars 2025 contre des officiers rwandais et des responsables du secteur minier.", ""],
    aide2012: ["Presse internationale (Reuters, BBC, The Guardian), juillet – décembre 2012 : suspensions partielles de l'aide au Rwanda par les États-Unis, le Royaume-Uni, les Pays-Bas, l'Allemagne et la Suède après le rapport des experts de l'ONU.", ""],
    apd_rw: ["Banque mondiale / OCDE. Indicateur « Aide publique au développement nette reçue » (DT.ODA.ODAT.CD), Rwanda.", "https://data.worldbank.org/indicator/DT.ODA.ODAT.CD?locations=RW"],
    codeminier: ["Loi n° 007/2002 du 11 juillet 2002 portant Code minier (préparée avec l'assistance de la Banque mondiale), révisée par la loi n° 18/001 du 9 mars 2018.", ""],
    unesco2017: ["UNESCO. Mbanza Kongo, vestiges de la capitale de l'ancien Royaume du Kongo (bien n° 1511), inscrit sur la Liste du patrimoine mondial en 2017.", "https://whc.unesco.org/fr/list/1511"],
    thornton2020: ["Thornton, John K. A History of West Central Africa to 1850. Cambridge : Cambridge University Press, 2020.", ""],
    cameron2001: ["Cameron, Elisabeth L. Art of the Lega. Los Angeles : UCLA Fowler Museum of Cultural History, 2001.", ""],
    quaibranly2013: ["Musée du quai Branly. Secrets d'ivoire. L'art des Lega d'Afrique centrale (exposition et catalogue), Paris, 2013.", "https://www.quaibranly.fr/fr/expositions-evenements/au-musee/expositions/details-de-levenement/e/secrets-divoire-35139/"],
    lega_wiki: ["Lega (peuple) et chefferies de Wamuzimu et de Basile : notices encyclopédiques (Wikipédia, consultées en décembre 2026) ; déclaration des notables lega, actualite.cd, 13 avril 2022.", "https://fr.wikipedia.org/wiki/Lega_(peuple)"],
    mpox2024: ["Organisation mondiale de la santé. Déclaration d'une urgence de santé publique de portée internationale pour la mpox, 14 août 2024 ; Vakaniaki E. H. et al., Nature Medicine, 2024 (clade Ib identifié à Kamituga, Sud-Kivu, en septembre 2023).", ""],
    ntaganda_cpi: ["Cour pénale internationale. Le Procureur c. Bosco Ntaganda (ICC-01/04-02/06) : mandat d'arrêt de 2006 rendu public en 2008, reddition en mars 2013, condamnation à 30 ans de prison le 7 novembre 2019.", "https://www.icc-cpi.int/drc/ntaganda"],
    hrw2009u: ["Human Rights Watch. « Tuer sans conséquence » : opérations Umoja Wetu et Kimia II, rapports de 2009 et 2010.", ""],
    senat2025: ["Sénat de la RDC. Levée des immunités du sénateur à vie Joseph Kabila, 22 mai 2025 (dépêches ACP, Radio Okapi, Reuters).", ""]
  };
  Object.keys(refs).forEach(function (k) { R[k] = refs[k][0]; if (refs[k][1]) RL[k] = refs[k][1]; });

  /* ================================================================
     1. LES CONSTITUTIONS
     ================================================================ */
  W.CONSTITUTIONS = {
    lecon: [
      "Une constitution est la loi suprême d'un pays : elle dit qui gouverne, comment on choisit les dirigeants, quels droits ont les citoyens, et comment on change les règles.",
      "Depuis 1908, le Congo a connu au moins huit textes fondamentaux. Cette instabilité est en elle-même une leçon : chaque changement de texte a suivi une crise, une guerre ou un coup d'État.",
      "Le professeur juge chaque texte avec trois questions : qui l'a écrit ? le peuple l'a-t-il approuvé ? a-t-il été respecté ?"
    ],
    textes: [
      { id: "c1908", annee: "1908", date: "18 octobre 1908", couleur: "#5D4037", icone: "⛓️",
        titre: "La Charte coloniale", qui: "Le Parlement belge, sans aucun Congolais.", peuple: "Non : les Congolais n'ont ni vote ni représentants.",
        regime: "Colonie belge gouvernée par le roi, le ministre des Colonies et le gouverneur général.",
        change: ["Le Congo cesse d'être la propriété personnelle de Léopold II et devient une colonie de la Belgique.", "Le Congo garde un patrimoine et des finances distincts de ceux de la Belgique.", "Le pouvoir législatif appartient au roi des Belges et au Parlement belge ; les Congolais sont des sujets, pas des citoyens."],
        forts: ["Fin du régime personnel de Léopold II et de ses pires abus.", "Un cadre écrit, contrôlé par un Parlement."],
        faibles: ["Une loi faite pour le colonisateur : aucun droit politique pour les Congolais jusqu'aux élections municipales de 1957.", "Elle organise la ségrégation et le travail forcé « légal »."],
        critique: "Ce n'est pas une constitution congolaise : c'est la loi d'un État étranger sur notre sol. Le juriste y voit un progrès par rapport à l'État indépendant de Léopold II ; l'historien congolais y voit l'acte de naissance juridique de la domination belge.",
        refs: ["charte1908", "tableronde1960"] },
      { id: "c1960", annee: "1960", date: "19 mai 1960", couleur: "#1565C0", icone: "📘",
        titre: "La Loi fondamentale (constitution provisoire de l'indépendance)", qui: "Le Parlement belge, d'après les résolutions de la Table ronde de Bruxelles (janvier – février 1960) où siégeaient des délégués congolais.", peuple: "Non : pas de référendum. Elle devait être remplacée par une constitution congolaise.",
        regime: "Régime parlementaire à la belge : un chef de l'État (Joseph Kasa-Vubu) et un Premier ministre responsable devant le Parlement (Patrice Lumumba) ; six provinces avec leurs propres institutions.",
        change: ["Le Congo devient un État indépendant le 30 juin 1960.", "Un Parlement de deux chambres élu en mai 1960.", "Une loi fondamentale du 17 juin 1960 garantit les libertés publiques."],
        forts: ["Elle organise la première démocratie congolaise et les premières élections nationales.", "Elle reconnaît les libertés publiques."],
        faibles: ["Copiée sur la monarchie belge, où le roi ne gouverne pas, elle partage mal le pouvoir entre le chef de l'État et le Premier ministre.", "Le 5 septembre 1960, Kasa-Vubu révoque Lumumba, qui révoque Kasa-Vubu à son tour : le texte ne permet pas de trancher, et le pays plonge dans la crise.", "Des institutions provinciales fortes servent de base aux sécessions du Katanga (11 juillet 1960) et du Sud-Kasaï."],
        critique: "Une constitution écrite à Bruxelles, en quelques semaines, pour un pays que la Belgique n'avait pas préparé. Ses ambiguïtés ont servi ceux qui voulaient renverser Lumumba. Le professeur y voit le premier « piège » constitutionnel de notre histoire.",
        refs: ["loifond1960", "dlc1960", "tableronde1960"] },
      { id: "c1964", annee: "1964", date: "1ᵉʳ août 1964", couleur: "#00897B", icone: "📗",
        titre: "La Constitution de Luluabourg", qui: "Une commission constitutionnelle congolaise réunie à Luluabourg (aujourd'hui Kananga) de janvier à avril 1964.", peuple: "Oui : adoptée par référendum (juin – juillet 1964).",
        regime: "Régime parlementaire à tendance fédérale : 21 provinces et la capitale ; un président élu par les parlementaires nationaux et provinciaux.",
        change: ["Le pays prend le nom de « République démocratique du Congo ».", "Les six grandes provinces sont divisées en 21 provinces (les « provincettes »).", "Les pouvoirs du président sont renforcés."],
        forts: ["La première constitution entièrement rédigée par des Congolais et approuvée par le peuple.", "Elle donne au pays le nom qu'il porte aujourd'hui."],
        faibles: ["Adoptée en pleine guerre (rébellions muléliste et simba), elle n'a presque jamais fonctionné normalement.", "Le conflit entre le président Kasa-Vubu et le Premier ministre Tshombe paralyse les institutions fin 1965."],
        critique: "Un texte légitime mais sans chance : il est suspendu par le coup d'État du 24 novembre 1965. Le professeur retient la leçon : une bonne constitution ne protège pas un pays dont l'armée ne la respecte pas.",
        refs: ["const1964"] },
      { id: "c1967", annee: "1967", date: "24 juin 1967", couleur: "#2E7D32", icone: "📕",
        titre: "La Constitution de la Deuxième République (Mobutu)", qui: "Le régime de Mobutu, après le coup d'État de 1965.", peuple: "Oui : adoptée par référendum en juin 1967, sous un régime déjà autoritaire.",
        regime: "Régime présidentiel fort ; un seul parti, le MPR, à partir de 1970 ; le pays devient le Zaïre en 1971.",
        change: ["Un président très puissant, chef de l'État et du gouvernement.", "1970 : le MPR devient parti unique ; 1974 : il est déclaré « institution suprême » et le « mobutisme » devient doctrine officielle.", "24 avril 1990 : Mobutu annonce le retour au multipartisme ; la constitution est révisée."],
        forts: ["Elle restaure l'unité de l'État et met fin aux sécessions.", "Elle crée une administration centralisée."],
        faibles: ["Le texte est modifié sans cesse pour servir un seul homme (révisions de 1970, 1974, 1978, 1980, 1990).", "Les libertés écrites ne sont pas respectées : arrestations, procès politiques, exils."],
        critique: "Le professeur parle de « constitution-instrument » : le texte n'encadre plus le pouvoir, c'est le pouvoir qui réécrit le texte. C'est pourquoi la Constitution de 2006 interdit de toucher au nombre et à la durée des mandats présidentiels.",
        refs: ["const1967", "const1988"] },
      { id: "c1992", annee: "1992-1994", date: "4 août 1992 et 9 avril 1994", couleur: "#F9A825", icone: "📒",
        titre: "Les actes constitutionnels de la transition (Conférence nationale souveraine)", qui: "La Conférence nationale souveraine (1991-1992), puis le Haut Conseil de la République – Parlement de transition.", peuple: "Non : textes de compromis entre les forces politiques, sans référendum.",
        regime: "Transition : Mobutu reste chef de l'État, un Premier ministre issu de la transition gouverne (Étienne Tshisekedi élu par la CNS en 1992, puis Léon Kengo wa Dondo en 1994).",
        change: ["Partage du pouvoir entre Mobutu et l'opposition.", "Deux gouvernements rivaux en 1993 : la crise de légitimité devient permanente.", "La transition est prolongée en 1995."],
        forts: ["La Conférence nationale est un grand moment de parole libre : le peuple débat de son histoire.", "Elle prépare l'idée d'une constitution démocratique."],
        faibles: ["Mobutu bloque l'application des décisions de la CNS.", "La transition s'éternise jusqu'à l'invasion de 1996."],
        critique: "Une occasion historique perdue : la CNS avait la légitimité, mais pas la force ; Mobutu avait la force, mais plus la légitimité. Ce blocage a ouvert la porte aux armées étrangères.",
        refs: ["acte1992", "acte1994", "cns1992"] },
      { id: "c1997", annee: "1997", date: "27 mai 1997", couleur: "#C62828", icone: "🟥",
        titre: "Le décret-loi constitutionnel n° 003 (Laurent-Désiré Kabila)", qui: "Le président Laurent-Désiré Kabila, après la prise de Kinshasa par l'AFDL.", peuple: "Non : texte pris par décret.",
        regime: "Tous les pouvoirs, législatif et exécutif, sont concentrés entre les mains du président, qui gouverne par décrets-lois.",
        change: ["Le pays reprend le nom de République démocratique du Congo.", "Les activités des partis politiques sont suspendues.", "Des élections sont promises, mais elles n'auront pas lieu."],
        forts: ["Il met fin au mobutisme et rétablit le nom et le drapeau de 1960 (modifié depuis).", "Il permet de gouverner pendant l'invasion de 1998."],
        faibles: ["Aucun contre-pouvoir : pas de Parlement élu, pas de Cour constitutionnelle.", "Aucune règle claire de succession : en janvier 2001, le successeur est désigné par un cercle restreint."],
        critique: "Un texte de guerre et de pouvoir personnel. Le professeur note qu'il a laissé un vide dangereux : quand le chef de l'État est assassiné le 16 janvier 2001, aucune procédure constitutionnelle ne dit qui doit lui succéder.",
        refs: ["dl1997"] },
      { id: "c2003", annee: "2003", date: "4 avril 2003", couleur: "#6A1B9A", icone: "🤝",
        titre: "La Constitution de la transition (après Sun City et Pretoria)", qui: "Les participants au Dialogue intercongolais (gouvernement, rébellions, opposition, société civile), avec la médiation de l'Afrique du Sud et l'accompagnement de l'ONU et de partenaires étrangers.", peuple: "Non : texte issu d'un accord politique.",
        regime: "Formule « 1 + 4 » : un président (Joseph Kabila) et quatre vice-présidents issus du gouvernement, des rébellions (RCD et MLC) et de l'opposition non armée.",
        change: ["Le pays est réunifié après la guerre de 1998-2003.", "Les armées des belligérants doivent être fusionnées en une armée nationale (FARDC).", "Des institutions d'appui à la démocratie sont créées (Commission électorale indépendante, Haute Autorité des médias, Commission vérité et réconciliation…)."],
        forts: ["Elle met fin à la guerre entre États et réunifie le territoire.", "Elle prépare le référendum de 2005 et les élections de 2006."],
        faibles: ["Elle donne des postes de pouvoir à des mouvements armés, dont le RCD soutenu par le Rwanda : une « prime à la rébellion » que d'autres chercheront à obtenir.", "L'intégration dans l'armée se fait sans tri sérieux : des officiers restent fidèles à d'autres capitales."],
        critique: "La paix des armes plutôt que la paix de la justice. Le professeur reconnaît que ce compromis a arrêté une guerre qui avait tué des millions de personnes, mais il montre aussi qu'il a récompensé ceux qui avaient pris les armes contre la République.",
        refs: ["agi2002", "pretoria2002"] },
      { id: "c2006", annee: "2006", date: "18 février 2006 (révisée le 20 janvier 2011)", couleur: "#007FFF", icone: "🇨🇩",
        titre: "La Constitution de la Troisième République (en vigueur)", qui: "Le Sénat de la transition a préparé l'avant-projet ; l'Assemblée nationale l'a adopté le 13 mai 2005 comme projet soumis au référendum. Des experts congolais et étrangers ont conseillé ; le processus était accompagné et financé en partie par les partenaires internationaux.", peuple: "Oui : approuvée par référendum les 18 et 19 décembre 2005 (84,31 % de oui, participation de 61,97 %).",
        regime: "Régime semi-présidentiel : un président élu pour cinq ans, renouvelable une seule fois (article 70) ; un Premier ministre issu de la majorité parlementaire ; 25 provinces et Kinshasa (article 2), installées en 2015.",
        change: ["Le mandat présidentiel est limité à deux fois cinq ans, et cette règle est verrouillée (article 220).", "Les provinces doivent garder 40 % des recettes nationales (article 175).", "Une Cour constitutionnelle est créée (installée en 2015).", "Les droits humains sont inscrits dans le texte, avec la parité homme-femme (article 14).", "Révision du 20 janvier 2011 (8 articles) : le président est élu à un seul tour, à la majorité simple (article 71) ; il peut dissoudre une assemblée provinciale ou relever un gouverneur en cas de crise grave (articles 197 et 198) ; les parquets ne figurent plus dans la liste des juridictions du pouvoir judiciaire (article 149)."],
        forts: ["La première constitution approuvée par le peuple depuis 1967, après des élections libres en 2006.", "Elle limite le pouvoir présidentiel et a permis, en 2019, la première passation pacifique entre un président sortant et un opposant.", "Elle protège la souveraineté sur les ressources (article 9) et le territoire (article 214)."],
        faibles: ["Plusieurs promesses ne sont pas appliquées : les 40 % aux provinces, l'indépendance réelle de la justice, la décentralisation.", "Le passage à un seul tour (2011) permet d'être élu avec moins de la moitié des voix.", "Des articles font l'objet d'un débat (voir « Les pièges ? » ci-dessous)."],
        critique: "C'est la meilleure constitution que le Congo ait eue sur le papier, et la moins appliquée dans plusieurs domaines. Le professeur rappelle que le peuple l'a votée : elle est donc la nôtre. Mais un texte ne vaut que par les institutions qui le font respecter.",
        refs: ["const2006jo", "rev2011", "ref2005", "constitution2006"], langues: ["constln", "constsw", "constkg", "constlu"] }
    ],
    imposee: {
      question: "« La Constitution de 2006 a-t-elle été imposée par l'étranger ? »",
      contexte: "En octobre 2024, à Kisangani, le président Félix Tshisekedi a jugé la Constitution inadaptée et a affirmé qu'elle avait été rédigée à l'étranger et par des étrangers ; il a annoncé une commission chargée d'étudier sa révision ou son changement. L'opposition et les évêques catholiques (CENCO) y ont vu une tentative de lever la limite des mandats. Le débat est ouvert à la date de cette édition.",
      vrai: [
        "Le cadre a été fixé par un accord politique (Accord global et inclusif, Pretoria, 17 décembre 2002) négocié sous médiation sud-africaine, avec la pression et l'accompagnement de la communauté internationale (Comité international d'accompagnement de la transition, ONU, Union européenne).",
        "Des experts étrangers ont conseillé les rédacteurs, et une partie du processus électoral (référendum compris) a été financée par des partenaires extérieurs, avec l'appui logistique de la MONUC.",
        "Le partage du pouvoir avec des mouvements armés soutenus par des pays voisins a été accepté sous pression, pour arrêter la guerre."
      ],
      faux: [
        "Le texte a été préparé par le Sénat de la transition, une institution congolaise, puis adopté par l'Assemblée nationale congolaise le 13 mai 2005 (exposé des motifs de la Constitution).",
        "Il a été approuvé par le peuple congolais par référendum : 84,31 % de oui, avec une participation de 61,97 %. Le oui l'a emporté fortement dans l'Est et au Katanga ; Kinshasa était partagée.",
        "Les grandes protections de la souveraineté y figurent : souveraineté permanente sur le sol, le sous-sol, les eaux et les forêts (article 9), interdiction de céder un territoire sans référendum (article 214)."
      ],
      conclusion: "Le professeur tranche ainsi : le contexte était contraint et l'étranger était présent, mais le texte a été écrit par des institutions congolaises et approuvé par le peuple. Dire qu'il a été « écrit par des étrangers » est exagéré. Le peuple peut le changer, mais seulement selon les règles qu'il s'est données : l'article 218 (initiative, vote du Parlement, référendum) et les verrous de l'article 220."
    },
    pieges: [
      { art: "Article 217", titre: "L'abandon partiel de souveraineté",
        texte: "La République Démocratique du Congo peut conclure des traités ou des accords d'association ou de communauté comportant un abandon partiel de souveraineté en vue de promouvoir l'unité africaine.",
        critique: "C'est l'article le plus cité par ceux qui parlent de « piège » : ils craignent qu'un accord régional, signé sous la pression des armes, serve à faire entrer le Congo dans une « communauté » avec ses agresseurs, ou à préparer une balkanisation.",
        reponse: "Les juristes répondent que l'abandon est seulement « partiel », qu'il doit viser « l'unité africaine », qu'un tel traité doit être approuvé par une loi (article 214) et contrôlé par la Cour constitutionnelle (article 216), et qu'aucune cession de territoire n'est valable sans référendum (article 214). Des clauses semblables existent dans plusieurs constitutions africaines.",
        verdict: "Pas un piège en soi, mais une porte qu'il faut surveiller. La protection réelle, c'est un Parlement vigilant et une Cour constitutionnelle indépendante." },
      { art: "Articles 214 à 216", titre: "Les traités au-dessus des lois",
        texte: "Les traités et accords internationaux régulièrement conclus ont, dès leur publication, une autorité supérieure à celle des lois, sous réserve pour chaque traité ou accord, de son application par l'autre partie. (article 215)",
        critique: "Des accords de paix ou des accords économiques signés avec des voisins ou des puissances (par exemple en 2025) pourraient imposer au Congo des obligations que ses lois ne peuvent plus contredire.",
        reponse: "Le texte protège : un traité ne vaut que s'il est respecté par l'autre partie (réciprocité, article 215) ; un traité contraire à la Constitution ne peut être ratifié qu'après révision de la Constitution (article 216) ; « nulle cession, nul échange, nulle adjonction de territoire n'est valable sans l'accord du peuple congolais consulté par voie de référendum » (article 214).",
        verdict: "Un bouclier plutôt qu'un piège, à condition que les accords soient publiés, débattus et ratifiés au Parlement, et non négociés en secret." },
      { art: "Article 10", titre: "La nationalité « une et exclusive »",
        texte: "Est Congolais d'origine, toute personne appartenant aux groupes ethniques dont les personnes et le territoire constituaient ce qui est devenu le Congo (présentement la République Démocratique du Congo) à l'indépendance.",
        critique: "Les groupes concernés ne sont pas énumérés : cette imprécision a été exploitée. Depuis 1996, des armées étrangères et des rébellions ont utilisé la « question de la nationalité » comme prétexte pour justifier leurs guerres. D'autres critiques visent l'interdiction de la double nationalité, qui touche la diaspora.",
        reponse: "La règle de la date de l'indépendance (30 juin 1960) est claire dans son principe ; la loi n° 04/024 du 12 novembre 2004 en organise l'application. Le problème vient davantage de l'absence d'état civil fiable et de l'instrumentalisation politique que du texte.",
        verdict: "Un risque réel d'instrumentalisation, que seuls un état civil sérieux et une application égale de la loi peuvent désamorcer." },
      { art: "Accords de 2002, 2009 et 2013 (hors Constitution)", titre: "Le « brassage » et les amnisties",
        texte: "Article 190 : « Nul ne peut, sous peine de haute trahison, organiser des formations militaires, para-militaires ou des milices privées, ni entretenir une jeunesse armée. »",
        critique: "Les vrais pièges sont souvent venus des accords conclus autour de la Constitution : intégration sans tri des combattants de rébellions soutenues par le Rwanda (brassage et mixage), amnisties pour faits de guerre et d'insurrection, promotion d'officiers recherchés par la justice internationale (Bosco Ntaganda, général des FARDC de 2009 à 2012).",
        reponse: "La Constitution interdit les milices (article 190) et fait du renversement du régime constitutionnel une infraction imprescriptible (article 64). Les lois d'amnistie excluent les crimes de guerre, les crimes contre l'humanité et le génocide. C'est l'application qui a manqué.",
        verdict: "Le texte est bon ; les arrangements politiques l'ont contourné. La loi de 2023 sur la Réserve armée de la défense donne un cadre légal aux volontaires (Wazalendo) pour respecter l'article 190." },
      { art: "Article 9 et Code minier", titre: "La souveraineté sur les richesses",
        texte: "L'Etat exerce une souveraineté permanente notamment sur le sol, le sous-sol, les eaux et les forêts, sur les espaces aérien, fluvial, lacustre et maritime congolais ainsi que sur la mer territoriale congolaise et sur le plateau continental.",
        critique: "Le pillage continue malgré cet article : contrebande vers les pays voisins, contrats déséquilibrés, minerais de l'Est vendus sous une étiquette étrangère.",
        reponse: "Le piège n'est pas dans l'article 9 mais dans les lois et les contrats : le Code minier de 2002, préparé avec l'assistance de la Banque mondiale, était très favorable aux investisseurs ; il a été révisé en 2018 (redevances plus élevées, cobalt déclaré « substance stratégique »). Le contrôle des frontières et des mines relève de l'État.",
        verdict: "Un principe fort, mal défendu sur le terrain. La souveraineté se prouve par le contrôle des mines et des frontières, pas seulement par un article." },
      { art: "Articles 2, 175 et 226", titre: "Les 26 provinces et les 40 %",
        texte: "La part des recettes à caractère national allouées aux provinces est établie à 40%. Elle est retenue à la source. (article 175)",
        critique: "Le découpage en 26 provinces, appliqué seulement en 2015, a créé des provinces sans moyens ; la règle des 40 % n'est pas respectée. Certains y voient un affaiblissement de l'État central face aux menaces extérieures.",
        reponse: "Les défenseurs du texte rappellent que la décentralisation devait rapprocher l'État des citoyens et que l'unité du pays est protégée : la capitale ne peut être transférée que par référendum (article 2).",
        verdict: "Une bonne idée sans moyens. Le danger vient de l'abandon des provinces, pas de leur existence." },
      { art: "Article 220", titre: "Les verrous",
        texte: "La forme républicaine de l'Etat, le principe du suffrage universel, la forme représentative du Gouvernement, le nombre et la durée des mandats du Président de la République, l'indépendance du pouvoir judiciaire, le pluralisme politique et syndical, ne peuvent faire l'objet d'aucune révision constitutionnelle.",
        critique: "Certains estiment que ces verrous empêchent le peuple d'adapter ses institutions ; ils proposent une nouvelle constitution plutôt qu'une révision.",
        reponse: "Ces verrous ont été écrits contre l'expérience de 1967-1997, quand la constitution a été réécrite au profit d'un seul homme. Les supprimer par un « changement » de constitution est vu par beaucoup de juristes comme un contournement de l'article 220.",
        verdict: "Le verrou protège le peuple contre la présidence à vie. Le professeur conseille de juger toute réforme à une seule question : renforce-t-elle la souveraineté du peuple ou le pouvoir d'un homme ?" }
    ],
    enfants: "Une constitution, c'est le règlement de tout le pays, comme le règlement d'une école, mais pour 110 millions de personnes. Elle dit qui est le chef, pour combien de temps, et quels sont les droits de chacun. Le Congo en a eu plusieurs, parce qu'il a connu des guerres et des coups d'État. Celle d'aujourd'hui, de 2006, a été votée par le peuple.",
    refs: ["charte1908", "loifond1960", "const1964", "const1967", "const1988", "acte1992", "acte1994", "dl1997", "agi2002", "const2006jo", "rev2011", "ref2005", "codeminier", "ndaywel1998", "young1965", "nzongola2002"]
  };

  /* ================================================================
     2. LA COMMUNAUTÉ INTERNATIONALE : CE QUE PROUVENT LES DOCUMENTS
     ================================================================ */
  W.COMPLICITE = {
    lecon: [
      "Chers élèves, beaucoup de Congolais disent : « la communauté internationale est complice ». Le professeur prend cette accusation au sérieux, et c'est pour cela qu'il la vérifie document par document.",
      "Ce que les documents prouvent est déjà très grave : l'ONU établit depuis 2001 le pillage des richesses du Congo par des armées voisines et, depuis 2012, le soutien du Rwanda au M23 ; ses propres résolutions exigeant le retrait des troupes étrangères n'ont pas été appliquées ; et pendant ce temps, l'aide internationale aux pays mis en cause a continué.",
      "Ce que les documents ne prouvent pas, c'est qu'un pays occidental financerait directement les massacres. L'historien distingue donc : la tolérance, l'inaction, le commerce de minerais pillés et l'aide budgétaire, qui sont documentés ; la commande directe de crimes, qui ne l'est pas. Dire seulement ce qui est prouvé rend notre accusation inattaquable."
    ],
    prouve: [
      ["📕 Le pillage établi par l'ONU dès 2001", "Le premier rapport du Groupe d'experts de l'ONU (S/2001/357, avril 2001) décrit l'exploitation illégale des ressources du Congo par les armées et les réseaux du Rwanda, de l'Ouganda et du Burundi, et par leurs alliés.", "panel2001"],
      ["⚖️ La Cour internationale de justice condamne l'Ouganda", "Le 19 décembre 2005, la CIJ juge que l'Ouganda a violé la souveraineté du Congo, pillé ses ressources et commis des violations graves. Le 9 février 2022, elle fixe les réparations à 325 millions de dollars. La plainte contre le Rwanda (2002) n'a pas pu être jugée : la Cour s'est déclarée incompétente en 2006.", "cij2005"],
      ["🔎 Le soutien du Rwanda au M23 documenté (2012)", "En 2012, les experts de l'ONU documentent l'appui de responsables rwandais au M23 (armes, recrues, commandement). Plusieurs pays suspendent alors une partie de leur aide au Rwanda.", "goe2012"],
      ["🪖 3 000 à 4 000 soldats rwandais au Nord-Kivu (2024)", "Le rapport des experts de l'ONU de 2024 estime à 3 000 à 4 000 le nombre de soldats de l'armée rwandaise déployés à Nyiragongo, Rutshuru et Masisi aux côtés du M23.", "goe2024rdf"],
      ["⛏️ Le coltan de Rubaya vendu via le Rwanda (2025)", "En 2025, les experts de l'ONU établissent que l'AFC/M23 contrôle les mines de coltan de Rubaya et que ce coltan passe en contrebande au Rwanda, où il est mélangé à la production rwandaise avant d'être exporté vers les marchés mondiaux.", "goe2025m"]
    ],
    resolutions: [
      ["1234 (1999)", "9 avril 1999", "Demande le retrait des forces étrangères non invitées.", "Non appliquée : les armées étrangères restent jusqu'en 2002-2003.", "onu_res"],
      ["1304 (2000)", "16 juin 2000", "Exige le retrait sans délai des forces de l'Ouganda et du Rwanda, après la guerre de Kisangani.", "Appliquée avec deux ans de retard, après les accords de Pretoria et de Luanda (2002).", "res1304"],
      ["1493 (2003) et suivantes", "28 juillet 2003", "Embargo sur les armes à destination des groupes armés de l'Est.", "Violé de façon répétée selon les rapports annuels des experts ; l'embargo ne vise que les groupes armés et non les États voisins.", "onu_res"],
      ["2773 (2025)", "21 février 2025", "Condamne l'offensive de l'AFC/M23 ; demande aux forces de défense rwandaises de cesser leur soutien et de se retirer du territoire congolais sans conditions préalables ; demande au M23 de quitter Goma, Bukavu et les zones occupées.", "Non appliquée à la date de cette édition : l'AFC/M23 tient encore de larges zones du Nord et du Sud-Kivu, et prend Uvira en décembre 2025 malgré les accords de Washington.", "res2773"]
    ],
    argent: [
      ["💶 L'aide au Rwanda continue", "Le Rwanda reçoit chaque année, selon la Banque mondiale et l'OCDE, environ un milliard de dollars d'aide publique au développement. L'argent n'est pas versé pour la guerre, mais il soutient le budget d'un État dont l'armée est présente au Congo selon l'ONU.", "apd_rw"],
      ["🇪🇺 La Facilité européenne pour la paix", "L'Union européenne finance le déploiement des troupes rwandaises au Mozambique contre les insurgés de Cabo Delgado : 20 millions d'euros en 2022, puis 20 millions en 2024. Des parlementaires européens ont dénoncé ce soutien à une armée mise en cause au Congo.", "epf"],
      ["⛏️ Le protocole UE-Rwanda sur les minerais", "Le 19 février 2024, l'Union européenne signe avec le Rwanda un protocole d'accord sur les « matières premières critiques ». Kinshasa proteste : le Rwanda exporte des minerais que l'ONU dit provenir en partie du Congo. Le 13 février 2025, le Parlement européen demande la suspension de ce protocole.", "ue2024"],
      ["🔁 Des sanctions tardives", "Après la prise de Goma (janvier 2025), les États-Unis sanctionnent James Kabarebe (20 février 2025), le Royaume-Uni suspend la plus grande partie de son aide bilatérale (25 février 2025) et l'Union européenne sanctionne des officiers rwandais et des responsables du secteur minier (17 mars 2025). En 2012 déjà, plusieurs pays avaient suspendu une partie de leur aide, avant de la reprendre.", "sanctions2025"]
    ],
    pape: {
      titre: "« Ôtez vos mains de l'Afrique ! » : le pape François à Kinshasa",
      quand: "31 janvier 2023 · jardin du Palais de la Nation, Kinshasa · devant les autorités, la société civile et le corps diplomatique",
      citations: [
        "Ôtez vos mains de la République démocratique du Congo, ôtez vos mains de l'Afrique ! Cessez d'étouffer l'Afrique : elle n'est pas une mine à exploiter ni une terre à dévaliser.",
        "Le poison de la cupidité a ensanglanté ses diamants.",
        "Nous ne pouvons pas nous habituer au sang qui coule dans ce pays, depuis des décennies désormais, faisant des millions de morts à l'insu de beaucoup."
      ],
      resume: [
        "Le pape dénonce un « colonialisme économique » : après le colonialisme politique, dit-il, un colonialisme économique tout aussi asservissant s'est déchaîné sur l'Afrique.",
        "Il déplore que le Congo et le continent souffrent encore de diverses formes d'exploitation et du pillage de leurs ressources, et que le monde économiquement plus avancé ferme souvent les yeux sur ce drame.",
        "Il demande que l'Afrique soit protagoniste de son propre destin, et il appelle aussi les Congolais à combattre la corruption et la violence entre eux."
      ],
      note: "Les trois phrases entre guillemets sont celles du texte officiel publié par le Saint-Siège, reprises de la même façon par la presse internationale. Les autres idées sont résumées : lisez le discours intégral par le lien ci-dessous."
    },
    nuance: [
      "Le pape ne nomme aucun pays : il accuse un système, celui de l'exploitation et de l'indifférence.",
      "Les responsabilités sont aussi congolaises : la corruption, les contrats opaques et les complicités internes dans la contrebande sont documentés par les mêmes rapports de l'ONU.",
      "La meilleure réponse à l'indifférence du monde est un État congolais fort : une armée payée et disciplinée, une justice indépendante, des mines contrôlées, des preuves présentées devant les tribunaux internationaux."
    ],
    enfants: "Dans l'Est du Congo, des soldats venus d'un pays voisin aident des rebelles et prennent nos minerais. L'ONU l'a écrit dans ses rapports. Mais beaucoup de pays riches ont continué à aider ce voisin et à acheter ces minerais. En 2023, le pape est venu à Kinshasa et a dit au monde entier : « Ôtez vos mains de l'Afrique ! »",
    refs: ["panel2001", "cij2005", "cij2006", "goe2012", "aide2012", "goe2024rdf", "goe2025m", "res1304", "res2773", "apd_rw", "epf", "ue2024", "pe2025", "sanctions2025", "rubio2025", "pape2023"]
  };
  R.onu_res = "Conseil de sécurité des Nations unies. Résolutions sur la situation concernant la République démocratique du Congo (1999-2025)."; RL.onu_res = "https://www.securitycouncilreport.org/un-documents/democratic-republic-of-the-congo/";

  /* ================================================================
     3. JOSEPH KABILA : CE QUI EST PROUVÉ, CE QUI EST ALLÉGUÉ
     ================================================================ */
  var jk = (W.PRESIDENTS || []).filter(function (p) { return p.id === "j-kabila"; })[0];
  if (jk) {
    jk.questions = {
      titre: "❓ Les questions que l'on pose sur Joseph Kabila",
      intro: "Beaucoup de Congolais demandent : comment Joseph Kabila est-il arrivé au pouvoir ? Est-il vraiment le fils de Laurent-Désiré Kabila ? A-t-il servi le Rwanda ? Le professeur sépare ce qui est prouvé par des documents de ce qui circule sans preuve. Ce n'est pas défendre un homme : c'est protéger la vérité, et la vérité est l'arme des patriotes.",
      prouve: [
        ["Son arrivée au pouvoir", "Après l'assassinat de Laurent-Désiré Kabila le 16 janvier 2001 par un garde du corps, un cercle restreint de dirigeants du régime désigne son fils Joseph, général-major et chef d'état-major de l'armée de terre, âgé de 29 ans. Il prête serment le 26 janvier 2001. Il n'y a eu aucune élection : le décret-loi constitutionnel de 1997 n'organisait pas clairement la succession."],
        ["James Kabarebe et l'AFDL", "James Kabarebe, officier rwandais, commande les opérations de l'AFDL en 1996-1997, puis devient chef d'état-major de l'armée congolaise (1997-1998), avant de diriger l'attaque sur Kitona en août 1998. Joseph Kabila sert dans l'AFDL à cette époque. Les deux hommes se connaissent donc ; c'est un fait de carrière, pas une preuve de parenté."],
        ["Les décisions favorables à des groupes soutenus par Kigali", "En 2009, un accord secret avec Paul Kagame conduit à l'opération conjointe Umoja Wetu (armées congolaise et rwandaise au Nord-Kivu), à l'arrestation de Laurent Nkunda au Rwanda et à l'intégration du CNDP dans l'armée (accord du 23 mars 2009). Bosco Ntaganda, recherché par la Cour pénale internationale, est fait général des FARDC et n'est pas arrêté « au nom de la paix » jusqu'en 2012. Les experts de l'ONU documentent ensuite les réseaux d'anciens officiers du CNDP dans l'armée et le commerce des minerais."],
        ["Mais aussi des actes contre ces groupes", "En 2013, l'armée congolaise, appuyée par la Brigade d'intervention de l'ONU, bat le M23 ; Bosco Ntaganda se rend à l'ambassade des États-Unis à Kigali en mars 2013 et est condamné par la CPI à 30 ans de prison en 2019."],
        ["Les faits de 2025", "En 2025, le gouvernement l'accuse de soutenir l'AFC/M23 ; le Sénat lève ses immunités le 22 mai 2025 ; fin mai, il apparaît à Goma, alors occupée par l'AFC/M23. Le 30 septembre 2025, la Haute Cour militaire le condamne à mort par contumace pour trahison, crimes de guerre et participation à un mouvement insurrectionnel. Ses partisans dénoncent un procès politique ; il n'a pas comparu."],
        ["Les faits de 2026 : le chef du FRN", "Le 12 octobre 2026, dans sa résidence de Goma, ville occupée par l'AFC/M23 depuis janvier 2025, Joseph Kabila annonce la création du Front pour la refondation de la nation (FRN), un mouvement politico-militaire dont il prend la présidence. Corneille Nangaa, coordonnateur de l'AFC, et Bertrand Bisimwa, président du M23, en deviennent les vice-présidents ; le général Sultani Makenga reste le chef militaire de l'Armée révolutionnaire congolaise. Le 14 octobre, un communiqué publié à Goma annonce la dissolution de l'Alliance Fleuve Congo (AFC) : le FRN lui succède et reprend ses engagements, notamment ceux des négociations de Doha. Le gouvernement l'accuse d'officialiser la guerre contre la République ; lui reproche au pouvoir de ne chercher qu'à se maintenir. Le professeur note qu'il ne s'agit plus d'une allégation : c'est lui-même qui l'a annoncé publiquement."]
      ],
      allegue: [
        ["« Il serait d'origine rwandaise »", "Cette affirmation circule depuis 2001, surtout pendant les campagnes électorales (en 2006, le camp de Jean-Pierre Bemba se présentait comme « mwana mboka », l'enfant du pays). Selon sa biographie officielle, Joseph Kabila est né le 4 juin 1971 à Hewa Bora II (Fizi, Sud-Kivu), avec sa sœur jumelle Jaynet ; il a grandi en Tanzanie, où son père vivait en exil. Aucun document d'état civil, aucun jugement et aucune enquête publiée n'a établi une autre origine. Ses candidatures de 2006 et de 2011 ont été validées par la justice congolaise."],
        ["« James Kabarebe serait son oncle »", "Aucune source documentaire (état civil, témoignage vérifié, archive) ne l'établit. Ce qui est établi, c'est un lien de commandement militaire en 1996-1998 (voir ci-dessus)."],
        ["« Il ne serait pas le fils biologique de Laurent-Désiré Kabila »", "Laurent-Désiré Kabila l'a présenté publiquement comme son fils, et sa famille l'a toujours affirmé. Aucune preuve (test génétique, acte, témoignage vérifié) n'a été rendue publique. L'affirmation reste une rumeur."]
      ],
      conclusion: "Le jugement du professeur : on peut critiquer sévèrement Joseph Kabila sur des actes prouvés (la désignation sans élection en 2001, l'intégration du CNDP et de Bosco Ntaganda, le report des élections de 2016-2018, sa présence à Goma occupée en 2025, sa condamnation par la justice militaire et, depuis octobre 2026, la présidence du FRN, qui a pris la suite de l'AFC/M23, dont les experts de l'ONU disent les troupes commandées et appuyées par l'armée rwandaise). Un ancien président de la République à la tête d'un mouvement armé contre les institutions de son pays : c'est un fait grave, que l'histoire retiendra et que la justice devra juger. Mais on ne fonde pas un jugement sur l'origine supposée d'une personne : l'origine n'est pas un crime, et une rumeur ne devient pas vraie parce qu'elle est répétée. Les ennemis du Congo se servent des rumeurs pour discréditer nos vraies preuves. Notre force, ce sont les documents.",
      refs: ["prunier2009", "reyntjens2009", "stearns2011", "mapping2010", "experts2010", "hrw2009u", "ntaganda_cpi", "senat2025", "kabila2025", "frn2026", "frn2026c", "frn2026d"]
    };
  }

  /* ================================================================
     4. MAÏ-MAÏ ET WAZALENDO : NE PAS CONFONDRE
     ================================================================ */
  if (W.WAZALENDO) {
    W.WAZALENDO.distinction = {
      intro: "On confond souvent les Maï-Maï et les Wazalendo. Ils ont des racines communes, mais leur statut n'est pas le même : depuis 2023, la loi donne aux Wazalendo un cadre légal, celui de la réserve de l'armée congolaise.",
      lignes: [
        ["Le nom", "« Maï », de maji, l'eau en swahili : l'eau sacrée censée protéger des balles (rébellions de 1964, puis milices du Kivu dans les années 1990).", "« Wazalendo », les patriotes en swahili : le nom pris en 2022 par les volontaires qui se lèvent contre l'AFC/M23."],
        ["La date", "Depuis 1964 (rébellions), et surtout depuis 1993 au Kivu.", "Depuis mai 2022 (Pinga), après le retour du M23."],
        ["Le statut juridique", "Groupes armés non étatiques. Certains ont été intégrés dans l'armée lors du brassage de 2003-2006 ; les autres restent hors de la loi (article 190 de la Constitution).", "Loi n° 23/014 du 22 mai 2023 instituant la Réserve armée de la défense (votée par 384 voix sur 384 votants à l'Assemblée nationale), et décret d'application adopté le 3 septembre 2023 : des volontaires civils peuvent être intégrés à la réserve de l'armée."],
        ["Le commandement", "Chaque groupe a son chef ; pas de chaîne de commandement nationale.", "En 2025, le ministre de la Défense place tous les responsables wazalendo sous l'autorité de la Réserve armée de la défense, coordonnée au niveau national."],
        ["La mission", "Défendre le village, la terre des ancêtres, souvent face à un État absent.", "Défendre la patrie aux côtés des FARDC contre l'agression de l'AFC/M23 et de l'armée rwandaise."]
      ],
      attention: "Le nom « Wazalendo » n'est pas une carte d'immunité : un groupe ou un individu qui se proclame wazalendo sans être enrôlé dans la réserve n'est pas couvert par la loi, et des bandits usurpent ce nom. Un réserviste enrôlé est soumis à la discipline et à la justice militaires. C'est cette frontière légale qui distingue le patriote du milicien.",
      refs: ["rad2023", "rad2023d", "constitution2006"]
    };
  }

  /* ================================================================
     5. LE KONGO AU XVᵉ SIÈCLE ET 6. LES BAREGA (LEGA)
     ================================================================ */
  var roys = W.ROYAUMES || [];
  var kongo = roys.filter(function (r) { return r.id === "kongo"; })[0];
  if (kongo) {
    kongo.extra = [
      { icone: "🏰", titre: "Au XVᵉ siècle, une puissance organisée", puces: [
        "Une capitale : Mbanza Kongo, sur un plateau du nord de l'Angola actuel, avec la résidence royale, la place du tribunal et, après 1491, des églises de pierre dont la cathédrale (Kulumbimbi). La ville compte peut-être plusieurs dizaines de milliers d'habitants. Ses vestiges sont inscrits au patrimoine mondial de l'UNESCO depuis 2017.",
        "Un roi élu : le Ntotila (Mwene Kongo) n'hérite pas automatiquement du trône ; il est choisi par un collège de grands électeurs parmi les descendants des rois.",
        "Des conseillers et des gouverneurs : un conseil royal de dignitaires entoure le roi, qui nomme et révoque les gouverneurs des six grandes provinces (Soyo, Mbamba, Mpangu, Mbata, Nsundi, Mpemba). Mbata et Nsundi s'étendaient sur l'actuel Kongo Central de la RDC.",
        "Une monnaie et des impôts : les coquillages nzimbu de l'île de Luanda, monopole du roi, et les tissus de raphia servent de monnaie.",
        "Une armée : des levées provinciales d'archers et de lanciers, autour d'un noyau d'infanterie noble à grands boucliers, capables de mobiliser des milliers de guerriers.",
        "Une diplomatie : des ambassadeurs kongo partent pour Lisbonne dès les années 1480 ; dans leur correspondance, les rois du Portugal s'adressent au roi du Kongo comme à un « frère »."
      ] },
      { icone: "✍🏾", titre: "Un roi chrétien qui écrit en portugais et traite d'égal à égal", puces: [
        "3 mai 1491 : le roi Nzinga a Nkuwu reçoit le baptême et prend le nom de João Iᵉʳ. C'est un choix politique et diplomatique, pris par un souverain maître de son royaume.",
        "Vers 1509 – 1542 : son fils Mvemba a Nzinga, le roi Afonso Iᵉʳ, lit et écrit le portugais. Ses secrétaires rédigent des dizaines de lettres conservées dans les archives portugaises ; en 1526, il écrit au roi João III pour dénoncer les marchands d'esclaves.",
        "Vers 1513 : Afonso envoie une ambassade pour présenter son obédience au pape. En 1518, son fils Henrique est fait évêque : le premier évêque d'Afrique subsaharienne.",
        "1596 : le pape érige Mbanza Kongo (São Salvador) en siège d'un diocèse.",
        "1608 : l'ambassadeur Antonio Manuel ne Vunda arrive à Rome, envoyé par le roi Álvaro II ; il y meurt quelques jours plus tard. Son buste est toujours visible dans la basilique Sainte-Marie-Majeure."
      ] },
      { icone: "📅", titre: "Une précision de date", texte: "On entend parfois d'autres dates pour la conversion du roi du Kongo. La date établie par les sources portugaises est 1491 (baptême du 3 mai 1491), soit un an avant le premier voyage de Christophe Colomb. Les grandes lettres d'Afonso Iᵉʳ datent des années 1510 à 1540." },
      { icone: "🎓", titre: "Le mot du professeur : l'Afrique n'était pas en retard", texte: "En 1491, le Kongo avait un État, une capitale, une monnaie, des impôts, une armée, une diplomatie et bientôt une écriture administrative. Les rois du Portugal le traitaient comme un royaume souverain. Ce qui a brisé cet équilibre, ce n'est pas un retard africain : c'est la traite atlantique, qui a transformé les partenaires en proies. Retenez-le : nos ancêtres ont négocié d'égal à égal avec l'Europe avant d'être dominés par la force." }
    ];
    ["unesco2017", "thornton2020"].forEach(function (k) { if (kongo.refs.indexOf(k) < 0) kongo.refs.push(k); });
  }

  roys.push({
    id: "lega", nom: "Les Barega (Lega) et le Bwami", court: "Barega (Lega)", emoji: "🐘", couleur: "#6D4C41",
    debut: 1600, fin: 2026, periode: "Depuis plusieurs siècles – aujourd'hui",
    capitale: "Pas de capitale unique : le Bulega, entre les rivières Elila et Ulindi (Shabunda, Mwenga, Pangi ; communautés aussi à Walikale)",
    titre: "Pas de roi unique : les sages du Bwami (grade suprême kindi) ; chefs de clan, puis bami des chefferies depuis la colonisation",
    c: [-3.0, 27.4], zone: [1.3, 0.8], refs: ["biebuyck1973", "cameron2001", "quaibranly2013", "lega_wiki", "vansina1990", "mapping2010", "rvi2013rm", "mpox2024"],
    resume: "Un peuple bantou du Sud-Kivu et du Maniema, sans roi unique mais uni par une institution de sagesse, le Bwami, et par un art de l'ivoire admiré dans les grands musées du monde.",
    origine: "Selon la tradition orale, les ancêtres des Balega sont venus du nord avant de s'installer dans le bassin oriental du moyen Lualaba, le « Bulega ». Pendant la migration, les uns auraient continué la route et les autres se seraient installés. Les historiens restent prudents sur les dates. Les Lega parlent le kilega, une langue bantoue, et se répartissent en clans et lignages qui se reconnaissent une parenté commune. Ils vivent surtout dans les territoires de Shabunda et de Mwenga (Sud-Kivu) et de Pangi (Maniema) ; des notables lega comptent aussi une partie de Walikale (Nord-Kivu), soit quatre territoires.",
    administration: "Pas d'État centralisé ni de roi unique : la cohésion des Lega ne dépend pas d'un chef, mais d'une institution, le Bwami. Hommes et femmes y montent par grades (les sources en comptent de cinq à sept pour les hommes et de trois à quatre pour les femmes) ; le grade suprême masculin est le kindi. On ne monte pas par la naissance ni par la force, mais par la sagesse, la générosité, la maîtrise des proverbes et une conduite morale exemplaire. Les kindi arbitrent les conflits et maintiennent la paix entre les clans. La colonisation belge a découpé le Bulega en chefferies et secteurs répartis entre plusieurs provinces : par exemple les chefferies Wamuzimu et Basile (Mwenga ; Basile est détachée de Wamuzimu le 31 mars 1960), Bakisi et Wakabango I (Shabunda), Wakabango II (Maniema).",
    defense: "Pas d'armée permanente : alliances entre clans, villages entourés de palissades, parfaite connaissance de la forêt. Le Bwami valorise la paix : un initié de haut grade doit régler les conflits par la parole. Au XIXᵉ siècle, le Bulega subit les raids des marchands arabo-swahilis venus du Maniema pour l'ivoire et les esclaves. Depuis 2005, après les massacres des FDLR, les Raïa Mutomboki (« les citoyens en colère ») sont nés à Shabunda comme autodéfense.",
    economie: "Agriculture (bananiers, manioc, riz, arachides), chasse, pêche et cueillette dans la grande forêt. Le sous-sol est très riche : l'or de Kamituga, de Lugushwa et de Kitutu (Mwenga), exploité depuis l'époque coloniale par des sociétés minières puis par des dizaines de milliers de creuseurs artisanaux ; la cassitérite et le coltan de Shabunda. Le secteur de basse altitude du parc national de Kahuzi-Biega et la réserve naturelle d'Itombwe protègent forêts, gorilles et oiseaux rares.",
    culture: "L'art du Bwami est l'un des plus célèbres d'Afrique : figurines d'ivoire et d'os (iginga), masques (lukwakongo, idimu), cuillères et objets miniatures. Chaque objet porte un nom et un proverbe : il sert à enseigner la morale pendant les initiations. Ces œuvres sont conservées au musée de Tervuren, à New York, à Los Angeles, à Paris (exposition « Secrets d'ivoire », musée du quai Branly, 2013). Les traditions évoquent aussi Kimbilikiti, esprit sacré de l'initiation, que certains décrivent comme le « chef suprême » invisible des Lega.",
    chute: "L'administration coloniale, qui voyait dans le Bwami une autorité concurrente, l'interdit en 1933 puis de nouveau en 1948 ; il survit dans la clandestinité et n'est reconnu officiellement qu'en 1958. Beaucoup d'objets sont confisqués ou vendus. Depuis 1996, le Bulega a payé un lourd tribut aux guerres : massacres de réfugiés à Shabunda (1997), massacre de Kasika (Mwenga, août 1998), femmes enterrées vivantes à Mwenga (1999), tueries des FDLR à Shabunda (2005, 2010). En 2023, une nouvelle forme de mpox (clade Ib) est identifiée à Kamituga, ville minière lega.",
    figures: ["Les kindi, sages du Bwami (dirigeants collégiaux avant la colonisation)", "Longange Mpaga, chef de la chefferie Wamuzimu à partir de 1926", "Léon Mamboleo (né en 1936 à Kagozi, Mwenga), ancien ministre dans plusieurs gouvernements nationaux", "Jean-Marie Kalumba, ministre de l'Économie (2021-2022), présenté par les notables comme représentant de la communauté lega", "Le pasteur Jean Musumbu, fondateur des Raïa Mutomboki à Shabunda (2005)"],
    evenements: ["caoutchouc"],
    liens: [["🕯️ Shabunda, février 1997", "#/mapping?s=shabunda-1997"], ["🕯️ Kasika (Mwenga), août 1998", "#/mapping?s=kasika-1998"], ["🕯️ Kamituga, mars 1999", "#/mapping?s=kamituga-1999"], ["🕯️ Mwenga, novembre 1999", "#/mapping?s=mwenga-1999"], ["🕯️ Kalima (Pangi), août 1998", "#/mapping?s=kalima-1998"], ["✊ Les Wazalendo de Shabunda", "#/wazalendo?z=shabunda"], ["✊ Les Wazalendo de Mwenga", "#/wazalendo?z=mwenga"], ["🥇 L'or du Congo", "#/richesses?r=or"], ["🌿 Les autres sociétés sans roi", "#/royaume/societes-lignageres"]],
    extra: [
      { icone: "📍", titre: "Le Bulega aujourd'hui : territoires et chefferies", puces: [
        "Territoire de Shabunda (Sud-Kivu) : chefferies Bakisi et Wakabango I ; forêt dense, rivières Ulindi et Elila, cassitérite, coltan et or.",
        "Territoire de Mwenga (Sud-Kivu) : chefferies Wamuzimu et Basile (lega), aux côtés des Nyindu et des Shi ; villes minières de Kamituga et Lugushwa ; réserve d'Itombwe.",
        "Territoire de Pangi (Maniema) : Lega du bassin de l'Elila, ville minière de Kalima (étain), chefferie Wakabango II dans le Maniema.",
        "Territoire de Walikale (Nord-Kivu) : des communautés lega y vivent selon les notables lega, aux côtés des Nyanga et des Kumu."
      ] },
      { icone: "💪", titre: "Forces", puces: [
        "Une philosophie morale d'une grande richesse, transmise par des milliers de proverbes : le Bwami est une véritable école de sagesse.",
        "Une organisation sans tyran : le pouvoir appartient à ceux qui se montrent sages et généreux, pas aux plus forts.",
        "Un patrimoine artistique de rang mondial.",
        "Un territoire parmi les plus riches du pays en or, en étain, en coltan et en forêts."
      ] },
      { icone: "⚠️", titre: "Faiblesses et défis", puces: [
        "L'enclavement : des routes rares et mauvaises, qui isolent Shabunda et Pangi et renchérissent tout.",
        "Des richesses minières qui profitent peu aux habitants : creuseurs exposés, villes minières sans services de base.",
        "L'absence de pouvoir central, qui rendait les Lega vulnérables aux raids du XIXᵉ siècle et aux armées du XXᵉ.",
        "L'insécurité depuis 1996 : armées étrangères, FDLR, rébellions et groupes armés locaux, dont certains ont aussi commis des abus selon l'ONU.",
        "Le Bulega est divisé entre trois provinces, ce qui affaiblit sa voix politique."
      ] },
      { icone: "👥", titre: "Les leaders, d'hier à aujourd'hui", puces: [
        "Avant la colonisation : pas de roi unique, mais les kindi du Bwami et les aînés de clan, dirigeants collégiaux dont les noms se transmettent dans les familles.",
        "Pendant la colonisation : les chefs de chefferie reconnus par l'administration, comme Longange Mpaga à la tête de Wamuzimu à partir de 1926 ; et les initiés qui ont maintenu le Bwami dans la clandestinité de 1948 à 1958.",
        "Depuis l'indépendance : les bami des chefferies, des hommes politiques comme Léon Mamboleo (Mwenga) ou Jean-Marie Kalumba, des religieux, des enseignants et des défenseurs des droits humains.",
        "Aujourd'hui : chefs coutumiers, société civile et jeunes qui défendent leurs villages. Le professeur invite les chefferies et les familles à envoyer des biographies documentées pour la prochaine édition : la liste des leaders lega reste à compléter avec des sources vérifiées."
      ] }
    ]
  });

  /* ================================================================
     Questions-réponses ajoutées (« Pose ta question »)
     ================================================================ */
  if (W.FAQ) W.FAQ.push(
    { q: "Combien de constitutions la RDC a-t-elle eues ?", k: "constitution constitutions combien loi fondamentale luluabourg 1964 1967 2006 2003 transition", r: "Depuis 1908, le Congo a connu au moins huit textes fondamentaux : la Charte coloniale (1908), la Loi fondamentale (1960), la Constitution de Luluabourg (1964), celle de 1967, les actes de la transition (1992-1994), le décret-loi constitutionnel de 1997, la Constitution de la transition (2003) et la Constitution du 18 février 2006, révisée en 2011. Les textes officiels sont téléchargeables dans la rubrique Constitutions.", h: "#/constitutions" },
    { q: "La Constitution de 2006 a-t-elle été écrite par des étrangers ?", k: "constitution 2006 etrangers imposee communaute internationale referendum sun city redigee", r: "Le cadre a été fixé par l'Accord global et inclusif de 2002, sous médiation et accompagnement internationaux, et des experts étrangers ont conseillé. Mais le texte a été préparé par le Sénat de la transition, adopté par l'Assemblée nationale le 13 mai 2005 et approuvé par référendum les 18 et 19 décembre 2005 (84,31 % de oui, participation 61,97 %).", h: "#/constitutions" },
    { q: "Que dit l'article 217 de la Constitution ?", k: "article 217 abandon partiel souverainete piege balkanisation unite africaine", r: "« La République Démocratique du Congo peut conclure des traités ou des accords d'association ou de communauté comportant un abandon partiel de souveraineté en vue de promouvoir l'unité africaine. » Ses critiques y voient un risque ; les juristes rappellent qu'un tel traité exige une loi, un contrôle de la Cour constitutionnelle, et qu'aucune cession de territoire n'est valable sans référendum (article 214).", h: "#/constitutions" },
    { q: "Qu'a dit le pape François à Kinshasa ?", k: "pape francois kinshasa 2023 discours otez vos mains afrique colonialisme economique", r: "Le 31 janvier 2023, au Palais de la Nation, le pape a déclaré : « Ôtez vos mains de la République démocratique du Congo, ôtez vos mains de l'Afrique ! Cessez d'étouffer l'Afrique : elle n'est pas une mine à exploiter ni une terre à dévaliser. » Il a dénoncé un « colonialisme économique ».", h: "#/communaute-internationale" },
    { q: "La résolution 2773 de l'ONU a-t-elle été appliquée ?", k: "resolution 2773 onu conseil securite retrait rwanda m23 appliquee", r: "Adoptée le 21 février 2025, elle demande à l'armée rwandaise de cesser son soutien au M23 et de se retirer du Congo sans conditions, et au M23 de quitter les zones occupées. À la date de cette édition, elle n'est pas appliquée : l'AFC/M23 tient encore de larges zones du Kivu.", h: "#/communaute-internationale" },
    { q: "Quand le roi du Kongo s'est-il converti au christianisme ?", k: "roi kongo converti christianisme bapteme nzinga nkuwu joao date pape portugais", r: "Le 3 mai 1491 : le roi Nzinga a Nkuwu est baptisé sous le nom de João Iᵉʳ. Son fils Afonso Iᵉʳ (vers 1509-1542) écrivait en portugais au roi du Portugal et envoya une ambassade au pape ; en 1608, l'ambassadeur Antonio Manuel ne Vunda arriva à Rome.", h: "#/royaume/kongo" },
    { q: "Joseph Kabila est-il d'origine rwandaise ?", k: "joseph kabila origine rwandaise rwandais kabarebe oncle fils biologique rumeur", r: "C'est une affirmation qui circule depuis 2001, mais aucun document, jugement ou enquête publiée ne l'a établie. Selon sa biographie officielle, il est né le 4 juin 1971 à Hewa Bora II (Fizi, Sud-Kivu). Ce qui est prouvé : sa désignation sans élection en 2001, des décisions favorables au CNDP en 2009, et sa condamnation par contumace par la Haute Cour militaire le 30 septembre 2025.", h: "#/president/j-kabila" },
    { q: "Quelle différence entre Maï-Maï et Wazalendo ?", k: "difference mai mai wazalendo reserve armee defense loi 23/014 legal", r: "Les Maï-Maï sont des groupes armés non étatiques nés des rébellions de 1964 et des autodéfenses du Kivu des années 1990. Les Wazalendo, apparus en 2022 contre le M23, ont depuis la loi n° 23/014 du 22 mai 2023 un cadre légal : les volontaires enrôlés font partie de la Réserve armée de la défense.", h: "#/wazalendo" },
    { q: "Qui sont les Barega (Lega) ?", k: "barega lega balega bwami shabunda mwenga pangi kamituga kindi", r: "Un peuple bantou des territoires de Shabunda et de Mwenga (Sud-Kivu), de Pangi (Maniema) et d'une partie de Walikale. Sans roi unique, ils sont unis par le Bwami, une institution de sagesse à grades dont l'art de l'ivoire est célèbre dans le monde entier. Leur sous-sol est riche en or (Kamituga), étain et coltan.", h: "#/royaume/lega" }
  );
  /* ================================================================
     OCTOBRE 2026 : JOSEPH KABILA À LA TÊTE DU FRN, DISSOLUTION DE L'AFC
     ================================================================ */
  (function () {
    var R = W.REFERENCES, RL = W.REFERENCES_LIENS;
    var rf = {
      frn2026: "Al Jazeera. « Former DR Congo President Kabila joins M23 rebels in a new coalition », 13 octobre 2026 ; « Fears grow in DRC as former President Joseph Kabila joins rebellion », 18 octobre 2026.",
      frn2026b: "Africanews. « Former DRC president Kabila to lead new group replacing AFC/M23 », 13 octobre 2026 ; AllAfrica, « DR Congo: Kabila Leads New Movement With AFC/M23 Leaders As Deputies », 13 octobre 2026.",
      frn2026c: "Koaci. « RDC : l'Alliance Fleuve Congo annonce sa dissolution au profit du FRN de Joseph Kabila », 15 octobre 2026 (communiqué du secrétaire général Freddy Kaniki, Goma, 14 octobre 2026).",
      frn2026d: "Agence congolaise de presse (ACP). « Kabila est venu officialiser la guerre contre le peuple » (Patrick Muyaya, porte-parole du gouvernement), octobre 2026 ; Africanews, « DRC accuses ex-president Kabila of planning 'general attack' on the country », 18 octobre 2026.",
      frn2026e: "Democracy in Africa. « The return of Joseph Kabila: what it does and doesn't mean for Congo's war », 2026 (analyse) ; Agence Fides, « Joseph Kabila at the helm of the new political-military movement, FRN », octobre 2026."
    };
    Object.keys(rf).forEach(function (k) { R[k] = rf[k]; });
    RL.frn2026 = "https://www.aljazeera.com/news/2026/10/13/former-dr-congo-president-kabila-joins-m23-rebels-in-a-new-coalition";
    RL.frn2026b = "https://www.africanews.com/2026/10/13/former-drc-president-kabila-to-lead-new-group-replacing-afcm23/";
    RL.frn2026c = "https://www.koaci.com/article/2026/10/15/congo-rdc/politique/rdc-lalliance-fleuve-congo-annonce-sa-dissolution-au-profit-du-frn-de-joseph-kabila_201637.html";
    RL.frn2026d = "https://acp.cd/nation/kabila-est-venu-officialiser-la-guerre-contre-le-peuple-patrick-muyaya/";
    RL.frn2026e = "https://democracyinafrica.org/the-return-of-joseph-kabila-what-it-does-and-doesnt-meanfor-congos-war/";
    RL.kabila2025 = RL.kabila2025 || "https://fr.allafrica.com/stories/202510010164.html";

    var E = W.EVENEMENTS, S = W.SOURCES_EVENEMENTS, A = W.ACCROCHES, V = W.VIDEOS, L = W.GEO.lieux;
    E.push({ id: "frn-2026", epoque: "aujourdhui", annee: 2026.78, date: "12 – 14 octobre 2026",
      titre: "Joseph Kabila prend la tête du FRN, l'AFC est dissoute", icone: "⚠️", lieu: "Goma (Nord-Kivu)",
      resume: "À Goma occupée, l'ancien président Joseph Kabila lance le Front pour la refondation de la nation (FRN), qui prend la suite de l'AFC/M23.",
      recit: [
        "Le 12 octobre 2026, dans sa résidence de Goma, ville tenue par l'AFC/M23 et l'armée rwandaise depuis janvier 2025, Joseph Kabila Kabange, président de la République de 2001 à 2019, annonce la création du Front pour la refondation de la nation (FRN), un mouvement politico-militaire dont il prend la présidence. Il était apparu à Goma dès la fin mai 2025.",
        "La direction réunit les chefs de la rébellion : Corneille Nangaa, jusque-là coordonnateur de l'Alliance Fleuve Congo (AFC), et Bertrand Bisimwa, président du M23, deviennent vice-présidents ; le général Sultani Makenga reste le chef d'état-major de l'Armée révolutionnaire congolaise (ARC), la branche armée ; Freddy Kaniki devient secrétaire général. Les comptes rendus de presse divergent un peu sur l'ordre des vice-présidents.",
        "Le 14 octobre, un communiqué publié à Goma annonce la dissolution de l'AFC : le FRN lui succède et reprend ses droits, ses obligations et ses engagements, notamment ceux des négociations de Doha. L'AFC/M23 n'existe donc plus sous ce nom ; ses chefs dirigent désormais le FRN. Des analystes notent que le texte ne règle pas clairement le statut du M23 et de sa branche armée.",
        "Le gouvernement réagit aussitôt : son porte-parole Patrick Muyaya accuse Joseph Kabila d'officialiser la guerre contre la République et affirme que le changement de nom ne change ni les buts ni les méthodes. Dans un discours diffusé en ligne, Joseph Kabila reproche au pouvoir de ne chercher qu'à se maintenir. Il avait été condamné à mort par contumace par la Haute Cour militaire le 30 septembre 2025, et il rejette les accusations de liens avec le Rwanda."
      ],
      enfants: "En octobre 2026, l'ancien président Joseph Kabila est devenu le chef d'un groupe rebelle, le FRN, dans la ville de Goma occupée. Ce groupe remplace l'AFC/M23. Le gouvernement du Congo dit que c'est une guerre contre le pays.",
      pourquoi: "Un ancien chef de l'État à la tête d'un mouvement armé contre les institutions de son pays : c'est un fait sans précédent dans l'histoire de la RDC.",
      saviez: "Les noms changent, les chefs restent : CNDP en 2006, M23 en 2012, AFC/M23 en 2023, FRN en 2026. Le général Sultani Makenga commandait déjà les troupes du M23 en 2012.",
      debat: "Pour Kinshasa, le FRN n'est qu'un nouveau nom pour l'agression soutenue par le Rwanda ; pour ses fondateurs, c'est un mouvement de « refondation » contre un pouvoir qu'ils jugent illégitime. Des analystes se demandent si la dissolution de l'AFC vise à échapper aux engagements de Doha et de Washington, alors que le FRN affirme les reprendre. Les historiens jugeront sur les actes, et les juges sur les preuves.",
      liens: ["m23-2025", "justice-trahison", "j-kabila", "nangaa", "makenga", "actualite-2026"] });
    S["frn-2026"] = ["frn2026", "frn2026b", "frn2026c", "frn2026d", "frn2026e", "kabila2025"];
    A["frn-2026"] = "12 octobre 2026 : un ancien président de la République prend la tête d'une rébellion à Goma. Voici les faits, et seulement les faits.";
    V["frn-2026"] = "Joseph Kabila FRN Front pour la refondation de la nation Goma";
    L["frn-2026"] = [[-1.68, 29.22, "Goma (12 octobre 2026)"]];
    E.forEach(function (e) { if ((e.id === "m23-2025" || e.id === "actualite-2026" || e.id === "justice-trahison") && e.liens.indexOf("frn-2026") < 0) e.liens.push("frn-2026"); });

    /* Les fiches des personnes concernées */
    (W.PERSONNAGES || []).forEach(function (p) {
      if (p.id === "j-kabila") { p.role = "Président (2001-2019) ; chef du FRN depuis octobre 2026"; p.bio += " Le 12 octobre 2026, à Goma occupée, il prend la tête du Front pour la refondation de la nation (FRN), qui succède à l'AFC/M23."; p.refs = (p.refs || []).concat(["frn2026", "frn2026c"]); p.liens = (p.liens || []).concat(["frn-2026"]); }
      if (p.id === "nangaa") { p.role = "Ancien président de la CENI, fondateur de l'AFC (2023), vice-président du FRN (2026)"; p.bio += " En octobre 2026, l'AFC est dissoute et il devient vice-président du FRN dirigé par Joseph Kabila."; p.refs = p.refs.concat(["frn2026b"]); p.liens = p.liens.concat(["frn-2026"]); }
      if (p.id === "makenga") { p.bio += " En octobre 2026, il garde le commandement militaire de l'Armée révolutionnaire congolaise au sein du FRN de Joseph Kabila."; p.refs = p.refs.concat(["frn2026b"]); p.liens = p.liens.concat(["frn-2026"]); }
    });
    var jp = (W.PRESIDENTS || []).filter(function (p) { return p.id === "j-kabila"; })[0];
    if (jp) {
      jp.negatif.push(["12 octobre 2026", "À Goma occupée, il prend la tête du Front pour la refondation de la nation (FRN), qui succède à l'AFC/M23 ; le gouvernement l'accuse d'officialiser la guerre contre la République."]);
      jp.verdict = jp.verdict.replace("Les juges ont aujourd'hui à trancher une autre question : son rôle supposé auprès de l'AFC/M23.", "Depuis octobre 2026, ce n'est plus une supposition : il dirige lui-même le FRN, qui a pris la suite de l'AFC/M23. Un ancien président a choisi les armes contre les institutions de son pays ; les juges et l'histoire en jugeront.");
      jp.enfants += " En 2026, il est devenu le chef d'un groupe rebelle, le FRN, à Goma.";
      jp.refs = (jp.refs || []).concat(["frn2026", "frn2026c", "frn2026d"]);
      jp.evts = (jp.evts || []).concat(["frn-2026"]);
    }
    var rw = (W.AGRESSIONS || []).filter(function (a) { return a.id === "rwanda"; })[0];
    if (rw) { rw.faits.push(["Octobre 2026", "L'AFC est dissoute et ses chefs rejoignent le FRN, présidé par Joseph Kabila à Goma ; les troupes restent commandées par Sultani Makenga, chef militaire du M23 depuis 2012."]); rw.refs = rw.refs.concat(["frn2026b", "frn2026c"]); rw.evts = rw.evts.concat(["frn-2026"]); }

    W.FAQ.push(
      { q: "Qu'est-ce que le FRN de Joseph Kabila ?", k: "frn front pour la refondation de la nation kabila goma octobre 2026 nangaa bisimwa makenga", r: "Le Front pour la refondation de la nation (FRN) est un mouvement politico-militaire lancé le 12 octobre 2026 à Goma par l'ancien président Joseph Kabila, qui le préside. Corneille Nangaa (AFC) et Bertrand Bisimwa (M23) en sont vice-présidents, et le général Sultani Makenga commande sa branche armée. Il a pris la suite de l'AFC/M23. Kinshasa l'accuse d'officialiser la guerre contre la République.", h: "#/evenement/frn-2026", refs: ["frn2026", "frn2026b", "frn2026d"] },
      { q: "L'AFC/M23 existe-t-elle encore ?", k: "afc m23 dissoute dissolution existe encore frn 2026 alliance fleuve congo", r: "Non, pas sous ce nom : le 14 octobre 2026, un communiqué publié à Goma a annoncé la dissolution de l'Alliance Fleuve Congo (AFC), remplacée par le FRN de Joseph Kabila, qui reprend ses engagements de Doha. Les chefs de l'AFC et du M23 dirigent désormais le FRN ; des analystes notent que le statut exact de la branche armée du M23 n'est pas clairement réglé.", h: "#/evenement/frn-2026", refs: ["frn2026c", "frn2026", "frn2026e"] }
    );
    var fm = (W.FAQ || []).filter(function (f) { return f.q === "Qu'est-ce que le M23 ?"; })[0];
    if (fm) { fm.r += " En octobre 2026, l'AFC est dissoute et ses chefs, comme ceux du M23, rejoignent le Front pour la refondation de la nation (FRN), présidé par Joseph Kabila."; fm.refs = (fm.refs || []).concat(["frn2026"]); }
  })();
})(window);
