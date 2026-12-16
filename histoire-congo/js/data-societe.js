/* ==========================================================================
   SOCIÉTÉ : PRESSE, ÉDUCATION, SANTÉ, PARTIS POLITIQUES, ÉCONOMIE
   Cinq histoires, de l'époque des royaumes à 2026.
   Règles : chaque fait daté renvoie à une source citée ; quand les sources
   divergent (dates de fondation, chiffres), on le dit ; les accusations
   sont présentées comme telles, avec la partie qui les porte.
   Chargé après data-culture.js.
   ========================================================================== */
(function (W) {
  var R = W.REFERENCES, RL = W.REFERENCES_LIENS;

  /* ---------------- Références ---------------- */
  var refs = {
    /* Presse */
    carrington1949: "Carrington, John F. Talking Drums of Africa. Londres : Carey Kingsgate Press, 1949 (les tambours parleurs des Lokele, sur le fleuve Congo).",
    enjeux2007: "« Le parcours de la presse congolaise et le rôle de l'oralité comme relais de l'information en Afrique ». Les Enjeux de l'information et de la communication (Université Grenoble Alpes), 2007.",
    africamuseum_courrier: "AfricaMuseum (Tervuren), archives : « Courrier d'Afrique (Le), 1930 - 1971 » (premier quotidien de Léopoldville, paru le 11 janvier 1930).",
    presse_liste: "Wikipédia (en). « List of newspapers in the Democratic Republic of the Congo » (L'Essor du Congo, Élisabethville, 1928).",
    decret1922: "Décret du 6 août 1922 relatif à la presse, pris en application de l'ordonnance-loi du 5 mars 1922 (Bulletin officiel du Congo belge, 1922), cité dans « Enjeux et défis de la déontologie de la presse en RDC » (Memoireonline, 2022) ; ACP, « 1960-2025 : la liberté de la presse en RDC sous la protection des lois » (le décret du 17 août 1959 sur la liberté de la presse, abrogé par l'ordonnance du 28 octobre 1970).",
    ferrand_ethesis: "Ferrand, Isabelle. Congo 1955-1960 : de aanloop naar de onafhankelijkheid (mémoire, ethesis.net) : le numéro spécial « Manifeste » de Conscience africaine, Léopoldville, 30 juin 1956.",
    bolamba_bio: "Antoine-Roger Bolamba (27 juillet 1913 – 9 juillet 2002) : notice data.bnf.fr et Wikipédia ; rédacteur en chef de La Voix du Congolais (1945-1959) ; Esanzo, chants pour mon pays, Paris, Présence africaine, 1955, préface de Léopold Sédar Senghor.",
    lumumba_presse: "Encyclopedia.com (Contemporary Black Biography). « Lumumba, Patrice 1925–1961 » : éditoriaux et poèmes publiés au début des années 1950 dans La Voix du Congolais et La Croix du Congo.",
    africultures_carica: "Africultures. « La caricature face à la dictature en RDC » (1972 : Le Courrier d'Afrique devient Elima, Le Progrès devient Salongo, L'Essor du Congo devient Taïfa).",
    feuilles_afrique: "« Feuilles d'Afrique », chap. III : « Les États indépendants et la presse ». Pessac : Maison des sciences de l'homme d'Aquitaine (OpenEdition Books) (fusions de 1972 : Elima et Salongo).",
    essolomwa2013: "Radio Okapi. « RDC : l'éditeur du journal Elima, Thy-René Essolomwa, est mort », 10 mai 2013.",
    elebe_azap: "Wikipédia (en). « Elebe ma Ekonzo » : directeur de l'Agence Zaïre-Presse (AZAP) de 1966 à 1972.",
    rtnc60: "AllAfrica / presse congolaise. « 60 ans de la télévision nationale congolaise : bilan et perspectives », 21 novembre 2026 ; Wikipédia (en), « Radio-Télévision nationale congolaise » (premières émissions en novembre 1966 ; OZRT, puis RTNC en 1997).",
    potentiel_apropos: "Le Potentiel. « À propos » : média fondé en 1982 (autorisation du 12 octobre 1982) par Modeste Mutinga ; d'autres sources datent le quotidien de 1984, 1985 ou 1986.",
    mutinga_bio: "Wikipédia (en). « Modeste Mutinga » : fondateur du Potentiel, plusieurs fois arrêté, bureaux du journal bombardés en 1992, prix international de la liberté de la presse du CPJ (2000), président de la Haute Autorité des médias, sénateur.",
    refworld1997: "Refworld (HCR). « République démocratique du Congo – Feuilles d'information sur les pays », 1997 (Le Phare, hebdomadaire de Polydor Muboyayi Mubanga ; Le Potentiel).",
    frere2008: "Frère, Marie-Soleil. Le paysage médiatique congolais. État des lieux, enjeux et défis. France Coopération internationale, 2008 (Le Soft, fondé en 1989 par Kin-Kiey Mulumba, proche du pouvoir ; Le Potentiel et Le Phare dans la presse d'opposition).",
    jed1998: "Wikipédia (en). « Journaliste en danger » : association fondée le 20 novembre 1998 à Kinshasa par des journalistes congolais ; CPJ, « ‘Rebellion’ for Press Freedom » (Donat M'Baya Tshimanga et Tshivis Tshivuadi).",
    rsf_jed2017: "Reporters sans frontières. « RDC : le secrétaire général de Journaliste en danger victime d'une tentative d'enlèvement », décembre 2017.",
    jed2025: "AllAfrica. « Quinze journalistes tués sous Joseph Kabila et douze sous Félix Tshisekedi, selon une ONG » (rapport de JED), 24 novembre 2025 ; « JED alerte sur “les crimes de guerre” contre la presse dans l'Est du pays », 24 novembre 2025.",
    jed2026: "AllAfrica. « JED alerte sur les menaces contre les journalistes et la désinformation », 3 novembre 2026.",
    okapi2002: "Fondation Hirondelle. « Radio Okapi » ; VOA, 25 février 2002 (premières émissions) ; la cogestion entre l'ONU et la Fondation Hirondelle prend fin en 2014.",
    rsf_ngyke: "Reporters sans frontières. Assassinat de Franck « Ngyke » Kangundu et de son épouse Hélène Mpaka, dans la nuit du 2 au 3 novembre 2005 à Kinshasa ; CPJ, novembre 2005.",
    ngyke2026: "Actualite.cd. « Assassinat de Franck Ngyke et de son épouse : 21 ans après, l'ACOFEPE et La Référence Plus… » (demande de réouverture de l'enquête), 2 novembre 2026.",
    rsf_maheshe: "Reporters sans frontières. « Un journaliste de Radio Okapi abattu à Bukavu » (Serge Maheshe, 13 juin 2007) ; « RDC : 10 ans d'impunité délibérée pour les assassins de Serge Maheshe », 2017.",
    un_namujimbo: "ONU Info. « DR Congo: UN mission condemns murder of radio journalist in South Kivu » (Didace Namujimbo, Radio Okapi, novembre 2008).",
    rsf_namujimbo: "Reporters sans frontières. « Un des principaux suspects dans l'assassinat de Didace Namujimbo s'évade de la prison de Bukavu ».",
    natlex23009: "OIT, base NATLEX. Ordonnance-loi nº 23/009 du 13 mars 2023 fixant les modalités d'exercice de la liberté de presse, de la liberté d'information et d'émission par la radio et la télévision, la presse écrite ou tout autre moyen de communication (abroge la loi nº 96-002 du 22 juin 1996).",
    civicus2023: "Civicus Monitor. « DRC: New press law and digital code: certain press offences remain criminalised », 2023 ; RSF et JED, « 10 préconisations pour renforcer le droit de la presse ».",
    csac2011: "Loi organique nº 11/001 du 10 janvier 2011 portant composition, attributions et fonctionnement du Conseil supérieur de l'audiovisuel et de la communication (CSAC), qui remplace la Haute Autorité des médias (Journal officiel, 16 janvier 2011).",
    rsf_bujakera: "Reporters sans frontières. « RDC : Stanis Bujakera bientôt libre après six mois d'emprisonnement », 18 mars 2024 ; « Stanis Bujakera Tshiamala : “J'ai quitté la prison grâce à vos efforts” », 20 mars 2024 ; RSF saisit les Nations unies pour détention arbitraire (2023).",

    /* Éducation */
    dacb_afonso: "Dictionary of African Christian Biography. « Afonso I » : écoles pour garçons et pour filles fondées à Mbanza Kongo dès 1516.",
    henrique_bio: "Wikipédia (en). « Henrique of Kongo (bishop) » ; AfricaMuseum, « The Kongo kingdom » : Henrique, fils d'Afonso Iᵉʳ, envoyé à Rome en 1513, évêque en 1518, mort vers 1531.",
    convention1906: "Convention entre le Saint-Siège et l'État indépendant du Congo, 26 mai 1906 (terres concédées aux missions catholiques, qui s'engagent à ouvrir des écoles) ; texte publié par Aequatoria.",
    kaoze_bio: "Wikipédia (en). « Stefano Kaoze » : premier prêtre catholique africain ordonné au Congo belge, le 22 juillet 1917.",
    kanza_bio: "Wikipédia (en). « Thomas Kanza » (10 octobre 1933 – 25 octobre 2004) ; Université de Leyde : premier Congolais inscrit dans une université belge (Louvain, 1952), diplômé en 1956 ; Congoforum, « Panda Farnana » (Victor Promontorio, admis comme avocat en Belgique en 1935).",
    lovanium_hist: "UCLouvain. Histoire de la faculté de médecine et de l'université Lovanium (première année académique le 12 octobre 1954 ; premiers diplômes en 1958 ; premiers étudiants en médecine en 1957).",
    lovanium_expo: "UCLouvain, archives. Catalogue de l'exposition « Lovanium » (le centre médical de Kisantu et son école de médecine, avant Lovanium).",
    diplomes1960: "RTBF. « Congo 1960-2020 : il y a 60 ans, six mois pour une indépendance bâclée », épisode 4 ; CRISP, J. Brassinne de La Buissière, « Les autorités belges et la décolonisation du Congo » (à l'indépendance : de 17 à une trentaine de diplômés universitaires congolais selon les sources, et ni médecin ni avocat congolais formé au pays).",
    unaza1971: "Wikipédia (en). « National University of Zaire » : l'UNAZA réunit le 6 août 1971 les trois universités et 17 instituts supérieurs ; elle est scindée en 1981.",
    convention1977: "European Scientific Journal (étude sur la gestion des écoles en RDC) ; Friedrich-Ebert-Stiftung : nationalisation des écoles confessionnelles en 1974 ; convention de gestion du 26 février 1977 avec les Églises catholique, protestante, kimbanguiste et la communauté islamique ; nouvelle convention en 2022.",
    examen1967: "European Scientific Journal ; ACP, « Examen d'État, ciment de l'intégrité territoriale en RDC » : première session en juin 1967, correction centralisée à Kinshasa à partir de 1975.",
    examen2026: "AllAfrica. « Examen d'État 2026 : plus d'un million d'élèves finalistes entament la session ordinaire ce lundi », 22 juin 2026.",
    goma_examen2025: "AllAfrica. « Est de la RDC : les épreuves de l'examen d'État lancées à Goma malgré la crise sécuritaire au Nord-Kivu », 29 juillet 2025.",
    bm2005: "Banque mondiale. Le système éducatif de la République démocratique du Congo : priorités et alternatives. Document de travail AFHD nº 68, 2005.",
    fes_gratuite: "Friedrich-Ebert-Stiftung. Étude sur la gratuité de l'enseignement primaire en RDC (près de 21,6 millions d'élèves en 2024 ; part du budget consacrée à l'éducation passée d'environ 10,2 % en 2018 à 16-17 % en 2025).",

    /* Santé */
    janzen1978: "Janzen, John M. The Quest for Therapy in Lower Zaire. Berkeley : University of California Press, 1978.",
    janzen1982: "Janzen, John M. Lemba, 1650-1930: A Drum of Affliction in Africa and the New World. New York : Garland, 1982.",
    janzen1992: "Janzen, John M. Ngoma: Discourses of Healing in Central and Southern Africa. Berkeley : University of California Press, 1992.",
    lyons1985: "Lyons, Maryinez. « From ‘Death Camps’ to Cordon Sanitaire: The Development of Sleeping Sickness Policy in the Uele District of the Belgian Congo, 1903-1914 ». Journal of African History, 1985.",
    lyons1992: "Lyons, Maryinez. The Colonial Disease: A Social History of Sleeping Sickness in Northern Zaire, 1900-1940. Cambridge : Cambridge University Press, 1992.",
    foreami: "« Medical Assistance for the Natives of the Belgian Congo: The Work of the Foreami ». Africa (Cambridge University Press) ; Trolli, G., brochure historique du Fonds Reine Élisabeth pour l'assistance médicale aux indigènes (Foréami), créé en 1930.",
    ami_archives: "Archives générales du Royaume (Belgique). Inventaire des archives de l'Inspecteur général de l'hygiène du Congo belge : dossiers « Assistants médicaux indigènes » (AMI) et « Maladie du sommeil ».",
    hiv_kinshasa: "Worobey, Michael, et al. « Direct evidence of extensive diversity of HIV-1 in Kinshasa by 1960 ». Nature 455 (2008) : 661-664 ; Faria, Nuno R., et al. « The early spread and epidemic ignition of HIV-1 in human populations ». Science 346 (2014) : 56-61.",
    pepin2011: "Pépin, Jacques. The Origins of AIDS. Cambridge : Cambridge University Press, 2011.",
    muyembe_ebola: "Frontiers in Immunology (2021) et NIH : le rôle du Pr Jean-Jacques Muyembe Tamfum à Yambuku en 1976 et dans la découverte du mAb114, anticorps isolé du sang d'un survivant de Kikwit (1995).",
    ebola_cdc: "CDC (États-Unis). « History of Ebola Disease Outbreaks » : Yambuku 1976 (318 cas, 280 décès), Kikwit 1995 (315 cas, 250 décès), Nord-Kivu et Ituri 2018-2020 (environ 3 480 cas, 2 300 décès) ; 16ᵉ épidémie de RDC en 2025.",
    elife2015: "Rosello, Alicia, et al. « Ebola virus disease in the Democratic Republic of the Congo, 1976-2014 ». eLife 4 (2015) : e09015.",
    bulape2025: "OMS Afrique. « Democratic Republic of the Congo declares end of 16th Ebola outbreak », 1ᵉʳ décembre 2025 (Bulape, Kasaï : 64 cas, 45 décès) ; Gavi, « Bulape : les leçons d'une épidémie d'Ebola maîtrisée en trois mois ».",
    wmr2024: "OMS. World Malaria Report 2024 : la RDC compte 12,6 % des cas et 11,3 % des décès de paludisme dans le monde en 2023.",
    mpox_oms: "ONU Info. Déclaration par l'OMS d'une urgence de santé publique de portée internationale pour la mpox, 14 août 2024 (clade Ib détecté en RDC depuis septembre 2023) ; Gavi, « Mobilisation de la RDC contre la mpox : la vaccination au cœur de la riposte ».",

    /* Partis politiques */
    elections1960: "Wikipédia (en). « 1960 Belgian Congo general election » : MNC-Lumumba 33 sièges, PSA 13, ABAKO 12 (d'autres décomptes donnent 36 sièges au MNC-L) ; AfricaMuseum, livret de l'exposition « Indépendance ! ».",
    nsele1967: "Manifeste de la N'Sele, 20 mai 1967 ; Wikipédia (en), « Popular Movement of the Revolution » ; Mediacongo, « 20 mai 1967 – 20 mai 2026 : 59 ans après sa création, le MPR n'est plus qu'un souvenir politique ».",
    pprd2002: "Wikipédia (en). « People's Party for Reconstruction and Democracy » (fondé le 31 mars 2002 par Joseph Kabila).",
    mlc1998: "ACP. « Nouveau regroupement : 16 partis politiques s'allient au Mouvement de libération du Congo » (MLC créé en 1998 par Jean-Pierre Bemba).",
    rebelles_partis: "The New Humanitarian (IRIN). « RDC : les anciens mouvements rebelles deviennent des partis politiques ».",
    loi2004partis: "Loi nº 04/002 du 15 mars 2004 portant organisation et fonctionnement des partis politiques.",
    carter2011: "Centre Carter. Rapport sur les élections présidentielle et législatives de novembre 2011 en RDC (résultats jugés peu crédibles).",
    usn2020: "Wikipédia (en). « Sacred Union of the Nation » : coalition au pouvoir lancée après la rupture avec le FCC de Joseph Kabila (décembre 2020).",
    ceni2023: "CENI : résultats provisoires de la présidentielle du 20 décembre 2023, proclamés le 31 décembre 2023 (Félix Tshisekedi 73,34 %, Moïse Katumbi 18,08 %, Martin Fayulu 5,33 %) ; AllAfrica, 31 décembre 2023 ; Centre Carter, rapport final.",
    africacenter2023: "Africa Center for Strategic Studies. « Les élections en République démocratique du Congo : une crise persistante de légitimité ».",
    pprd2026: "Radio Okapi. « Le Conseil d'État prononce la dissolution définitive du PPRD », 30 octobre 2026 ; actualite.cd ; La Libre Afrique (qui juge la décision illégale et arbitraire)."
  };
  Object.keys(refs).forEach(function (k) { R[k] = refs[k]; });
  var liens = {
    enjeux2007: "https://lesenjeux.univ-grenoble-alpes.fr/2007/varia/05-parcours-de-presse-congolaise-role-de-loralite-relais-de-linformation-afrique/",
    africamuseum_courrier: "https://archives.africamuseum.be/repositories/7/archival_objects/53047",
    presse_liste: "https://en.wikipedia.org/wiki/List_of_newspapers_in_the_Democratic_Republic_of_the_Congo",
    decret1922: "https://acp.cd/nation/1960-2025-la-liberte-de-la-presse-en-rdc-sous-la-protection-des-lois-benjamin-yogolelo/",
    ferrand_ethesis: "https://www.ethesis.net/congo_1955_1960/congo5560_deel_VI_hfst_1_8.htm",
    bolamba_bio: "https://data.bnf.fr/12784411/antoine-roger_bolamba/",
    lumumba_presse: "https://encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/lumumba-patrice",
    africultures_carica: "https://africultures.com/la-caricature-face-a-la-dictature-en-rdc-9063/",
    feuilles_afrique: "https://books.openedition.org/msha/14193",
    essolomwa2013: "https://www.radiookapi.net/actualite/2013/05/10/rdc-lediteur-du-journal-elima-thy-rene-essolomwa-est-mort",
    elebe_azap: "https://en.wikipedia.org/wiki/Elebe_ma_Ekonzo",
    rtnc60: "https://fr.allafrica.com/stories/202611210058.html",
    potentiel_apropos: "https://lepotentiel.cd/apropos-le-potentiel-cd/",
    mutinga_bio: "https://en.wikipedia.org/wiki/Modeste_Mutinga",
    refworld1997: "https://www.refworld.org/reference/countryrep/sfom/1997/fr/95430",
    frere2008: "https://www.researchgate.net/publication/286453973_Le_paysage_mediatique_congolais_Etat_des_lieux_enjeux_et_defis",
    jed1998: "https://en.wikipedia.org/wiki/Journaliste_en_danger",
    rsf_jed2017: "https://rsf.org/fr/actualites/rdc-le-secretaire-general-de-journaliste-en-danger-victime-dune-tentative-denlevement",
    jed2025: "https://fr.allafrica.com/stories/202511240336.html",
    jed2026: "https://fr.allafrica.com/stories/202611030514.html",
    okapi2002: "https://hirondelle.org/en/democratic-republic-of-congo-okapi",
    rsf_ngyke: "https://rsf.org/fr/le-directeur-de-lalerte-lib%C3%A9r%C3%A9-alors-que-la-presse-se-mobilise-suite-%C3%A0-lassassinat-de-franck",
    ngyke2026: "https://actualite.cd/2026/11/02/assassinat-de-franck-ngyke-et-de-son-epouse-21-ans-apres-lacofepe-et-la-reference-plus",
    rsf_maheshe: "https://rsf.org/fr/rdc-10-ans-d-impunit%C3%A9-d%C3%A9lib%C3%A9r%C3%A9e-pour-les-assassins-de-serge-maheshe",
    un_namujimbo: "https://news.un.org/en/story/2008/11/282722",
    rsf_namujimbo: "https://rsf.org/actualites/un-des-principaux-suspects-dans-lassassinat-de-didace-namujimbo-sevade-de-la-prison-de-bukavu",
    natlex23009: "https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=113638",
    civicus2023: "https://monitor.civicus.org/explore/drc-new-press-law-and-digital-code-certain-press-offences-remain-criminalised/",
    csac2011: "https://www.leganet.cd/Legislation/JO/2011/JOS.16.01.2011.Loi.11.001.pdf",
    rsf_bujakera: "https://rsf.org/fr/rdc-stanis-bujakera-bient%C3%B4t-libre-apr%C3%A8s-six-mois-d-emprisonnement",
    dacb_afonso: "https://dacb.org/stories/congo/afonso1/",
    henrique_bio: "https://en.wikipedia.org/wiki/Henrique_of_Kongo_(bishop)",
    convention1906: "https://www.aequatoria.be/04common/038manuels_pdf/Convention%201906.pdf",
    kaoze_bio: "https://en.wikipedia.org/wiki/Stefano_Kaoze",
    kanza_bio: "https://en.wikipedia.org/wiki/Thomas_Kanza",
    lovanium_hist: "https://sites.uclouvain.be/md-histoire/livre/lovan.pdf",
    lovanium_expo: "https://www.uclouvain.be/fr/system/files/uclouvain_assetmanager/groups/cms-editors-archives/expos/Catalogue_exposition_Lovanium.pdf",
    diplomes1960: "https://www.rtbf.be/article/congo-1960-2020-il-y-a-60-ans-six-mois-pour-une-independance-baclee-episode-4-retour-sur-la-decolonisation-de-1945-a-1960-10470674",
    unaza1971: "https://en.wikipedia.org/wiki/National_University_of_Zaire",
    convention1977: "https://eujournal.org/index.php/esj/article/view/21503/20870",
    examen1967: "https://acp.cd/nation/examen-detat-ciment-de-lintegrite-territoriale-en-rdc-pierre-matadi/",
    examen2026: "https://fr.allafrica.com/stories/202606220638.html",
    goma_examen2025: "https://fr.allafrica.com/stories/202507290129.html",
    bm2005: "https://documents1.worldbank.org/curated/zh/244781468026664848/pdf/328140DRC0Systeme0educatif0AFHDno68.pdf",
    fes_gratuite: "https://collections.fes.de/publikationen/download/pdf/1992134",
    janzen1992: "https://publishing.cdlib.org/ucpressebooks/public/book/ngoma-discourses-of-healing-in-central-and-southern-africa.html",
    lyons1985: "https://www.cambridge.org/core/journals/journal-of-african-history/article/from-death-camps-to-cordon-sanitaire-the-development-of-sleeping-sickness-policy-in-the-uele-district-of-the-belgian-congo-190319141/5219FA5E652897DD974E3B86E546C8A5",
    foreami: "https://core-cms.cambridgecore.org/core/journals/africa/article/medical-assistance-for-the-natives-of-the-belgian-congo-the-work-of-the-foreami/AEA8446B7A8353E1953815CA5EED8C86",
    ami_archives: "https://agatha.arch.be/data/ead/BE-A0545_721454_802478/annexes/Annexe6.pdf",
    hiv_kinshasa: "https://www.nature.com/articles/nature07390",
    muyembe_ebola: "https://www.frontiersin.org/articles/10.3389/fimmu.2021.721328/full",
    ebola_cdc: "https://www.cdc.gov/ebola/outbreaks",
    elife2015: "https://elifesciences.org/articles/09015",
    bulape2025: "https://afro.who.int/countries/democratic-republic-congo/news/democratic-republic-congo-declares-end-16th-ebola-outbreak",
    wmr2024: "https://cdn.who.int/media/docs/default-source/malaria/world-malaria-reports/world-malaria-report-2024-global-briefing-kit-eng.pdf",
    mpox_oms: "https://news.un.org/fr/story/2024/08/1147906",
    elections1960: "https://en.wikipedia.org/wiki/1960_Belgian_Congo_general_election",
    nsele1967: "https://www.mediacongo.net/article-actualite-163822_20_mai_1967_20_mai_2026_59_ans_apres_sa_creation_le_mpr_n_est_plus_qu_un_souvenir_politique.html",
    pprd2002: "https://en.wikipedia.org/wiki/People%27s_Party_for_Reconstruction_and_Democracy",
    mlc1998: "https://acp.cd/nation/nouveau-regroupement-16-partis-politiques-sallient-au-mouvement-de-liberation-du-congo/",
    rebelles_partis: "https://www.thenewhumanitarian.org/fr/report/68114/rdc-les-anciens-mouvements-rebelles-deviennent-des-partis-politiques",
    usn2020: "https://en.wikipedia.org/wiki/Sacred_Union_of_the_Nation",
    ceni2023: "https://fr.allafrica.com/stories/202312310039.html",
    africacenter2023: "https://africacenter.org/fr/spotlight/les-elections-en-republique-democratique-du-congo-une-crise-persistante-de-legitimite/",
    pprd2026: "https://www.radiookapi.net/2026/10/30/actualite/justice/le-conseil-detat-prononce-la-dissolution-definitive-du-pprd"
  };
  Object.keys(liens).forEach(function (k) { RL[k] = liens[k]; });

  /* ---------------- Personnalités ---------------- */
  W.CATEGORIES_PERSONNAGES.presse = "Journalistes et grandes plumes";
  [
    { id: "bolamba", nom: "Antoine-Roger Bolamba", dates: "1913 – 2002", cat: ["presse", "culture"], emoji: "✒️",
      role: "Rédacteur en chef de La Voix du Congolais, poète",
      bio: "Engagé en 1944 par le service de presse de la colonie, il dirige de 1945 à 1959 La Voix du Congolais, la revue où les « évolués » écrivent pour la première fois dans un journal. Poète, il publie Esanzo, chants pour mon pays (1955), préfacé par Léopold Sédar Senghor. Après l'indépendance, il est chargé de l'Information au gouvernement.",
      refs: ["bolamba_bio"], liens: ["evolues", "presse"], meconnu: true },
    { id: "ileo", nom: "Joseph Ileo", dates: "1921 – 1994", cat: ["presse", "independance"], emoji: "📰",
      role: "Fondateur de Conscience africaine, Premier ministre (1960-1961)",
      bio: "Il fonde en 1953 la revue Conscience africaine, dont le « Manifeste » de 1956 est la première grande revendication politique publiée par des Congolais, puis il participe à la fondation du MNC en 1958. Kasa-Vubu le nomme Premier ministre en septembre 1960, après la révocation de Lumumba.",
      refs: ["young1965", "ferrand_ethesis"], liens: ["manifestes", "lumumba-mnc", "partis"] },
    { id: "essolomwa", nom: "Thy-René Essolomwa", dates: "† 2013", cat: ["presse"], emoji: "🗞️",
      role: "Éditeur du quotidien Elima",
      bio: "Il prend la direction d'Elima, l'ancien Courrier d'Afrique, à l'époque où la presse servait de caisse de résonance au pouvoir politique, rappelle Radio Okapi. Il reste attaché à ce titre jusqu'à sa mort, annoncée le 10 mai 2013.",
      refs: ["essolomwa2013"], liens: ["authenticite", "presse"], meconnu: true },
    { id: "mutinga", nom: "Modeste Mutinga Mutushayi", dates: "Le Potentiel, 1982", cat: ["presse"], emoji: "📰",
      role: "Fondateur du Potentiel, défenseur de la liberté de la presse",
      bio: "Il fonde Le Potentiel, qui devient au début des années 1990 le plus grand quotidien de Kinshasa. Menacé, arrêté et emprisonné plusieurs fois pour ses articles, sous Mobutu comme sous Laurent-Désiré Kabila, il voit les bureaux du journal bombardés en 1992. Le Comité pour la protection des journalistes (CPJ) lui décerne en 2000 son prix international de la liberté de la presse. Il préside ensuite la Haute Autorité des médias et devient sénateur.",
      refs: ["mutinga_bio", "potentiel_apropos"], liens: ["cns", "presse"] },
    { id: "muboyayi", nom: "Polydor Muboyayi Mubanga", dates: "Le Phare, 1983-1984", cat: ["presse"], emoji: "🔦",
      role: "Fondateur du journal Le Phare",
      bio: "Propriétaire du Phare, hebdomadaire puis quotidien de Kinshasa lancé en 1983 ou 1984 selon les sources, il incarne avec Le Potentiel la presse d'opposition des années 1990. Il a dirigé des organisations professionnelles de la presse congolaise.",
      refs: ["refworld1997", "frere2008"], liens: ["presse"], meconnu: true },
    { id: "kinkiey", nom: "Tryphon Kin-Kiey Mulumba", dates: "Le Soft, 1989", cat: ["presse", "politique"], emoji: "🗞️",
      role: "Fondateur du Soft, ancien ministre de l'Information",
      bio: "Ancien ministre de l'Information de Mobutu, il fonde en 1989 Le Soft, classé parmi les journaux proches du pouvoir dans les années 1990. Son parcours montre les liens étroits entre presse et politique au Congo.",
      refs: ["frere2008"], liens: ["presse"] },
    { id: "mbaya", nom: "Donat M'Baya Tshimanga", dates: "JED, 1998", cat: ["presse"], emoji: "🛡️",
      role: "Président de Journaliste en danger (JED)",
      bio: "Avec le secrétaire général Tshivis Tshivuadi, il fait de Journaliste en danger, fondée le 20 novembre 1998 à Kinshasa, la grande vigie de la liberté de la presse au Congo : chaque année, l'ONG recense les journalistes menacés, arrêtés ou tués. Ses dirigeants ont eux-mêmes été menacés : en décembre 2017, des hommes armés se réclamant des services de renseignement ont tenté d'entrer chez Tshivis Tshivuadi.",
      refs: ["jed1998", "rsf_jed2017"], liens: ["presse"], meconnu: true },
    { id: "ngyke", nom: "Franck « Ngyke » Kangundu", dates: "† 3 novembre 2005", cat: ["presse", "temoins"], emoji: "🕯️",
      role: "Journaliste de La Référence Plus, assassiné",
      bio: "Chef du service politique du quotidien La Référence Plus, il est tué avec son épouse, Hélène Mpaka, chez eux à Kinshasa, dans la nuit du 2 au 3 novembre 2005. L'enquête, critiquée par Reporters sans frontières, n'a jamais établi le mobile ni identifié d'éventuels commanditaires ; en 2026, la presse demande sa réouverture.",
      refs: ["rsf_ngyke", "ngyke2026"], liens: ["presse"], meconnu: true },
    { id: "maheshe", nom: "Serge Maheshe", dates: "† 13 juin 2007", cat: ["presse", "temoins"], emoji: "🕯️",
      role: "Journaliste de Radio Okapi, assassiné à Bukavu",
      bio: "Secrétaire de rédaction de Radio Okapi à Bukavu, il est abattu le 13 juin 2007. Dix ans plus tard, Reporters sans frontières dénonce une « impunité délibérée » : les commanditaires n'ont jamais été arrêtés.",
      refs: ["rsf_maheshe"], liens: ["presse"], meconnu: true },
    { id: "namujimbo", nom: "Didace Namujimbo", dates: "† 21 novembre 2008", cat: ["presse", "temoins"], emoji: "🕯️",
      role: "Journaliste de Radio Okapi, assassiné à Bukavu",
      bio: "Journaliste de Radio Okapi, il est abattu près de chez lui à Bukavu en novembre 2008, dix-sept mois après son collègue Serge Maheshe. La mission de l'ONU condamne le meurtre ; l'un des principaux suspects s'évade ensuite de la prison de Bukavu.",
      refs: ["un_namujimbo", "rsf_namujimbo"], liens: ["presse"], meconnu: true },
    { id: "bujakera", nom: "Stanis Bujakera Tshiamala", dates: "détenu en 2023-2024", cat: ["presse"], emoji: "🔓",
      role: "Journaliste, symbole de la défense de la presse",
      bio: "Journaliste d'Actualite.cd et correspondant de Jeune Afrique, il est arrêté à Kinshasa le 8 septembre 2023 ; RSF saisit l'ONU pour détention arbitraire. Condamné le 18 mars 2024 à six mois de prison, peine déjà couverte par sa détention, il est libéré le lendemain.",
      refs: ["rsf_bujakera"], liens: ["presse"] },
    { id: "henrique", nom: "Dom Henrique, fils d'Afonso Iᵉʳ", dates: "v. 1495 – v. 1531", cat: ["foi", "science"], emoji: "📿",
      role: "Premier évêque connu d'Afrique centrale (1518)",
      bio: "Fils du roi Afonso Iᵉʳ du Kongo, il étudie au Portugal, se rend à Rome en 1513 et devient évêque en 1518. Rentré au Kongo, il meurt vers 1531 : le projet d'un clergé kongo formé sur place s'arrête avec lui.",
      refs: ["henrique_bio", "thornton1983"], liens: ["afonso", "education"], meconnu: true },
    { id: "kaoze", nom: "Stefano Kaoze", dates: "prêtre en 1917", cat: ["foi", "science"], emoji: "⛪",
      role: "Premier prêtre congolais",
      bio: "Ordonné le 22 juillet 1917, il est le premier Africain ordonné prêtre catholique au Congo belge. Pendant des décennies, le séminaire reste presque la seule voie des Congolais vers de longues études.",
      refs: ["kaoze_bio"], liens: ["education"], meconnu: true }
  ].forEach(function (p) { W.PERSONNAGES.push(p); });
  (W.PERSONNAGES || []).forEach(function (p) {
    if (p.id === "lumumba" && p.cat.indexOf("presse") < 0) p.cat.push("presse");
    if (p.id === "thomas-kanza") {
      p.bio = "Inscrit en 1952 à l'Université de Louvain, il est le premier Congolais à étudier dans une université belge ; il en sort diplômé en économie en 1956, ce qui fait de lui l'un des tout premiers universitaires congolais (l'avocat Victor Promontorio avait obtenu son diplôme en Belgique dès 1935). Il dirige la délégation du Congo à l'ONU en 1960.";
      p.refs = ["kanza_bio", "ndaywel1998"];
      if (p.liens.indexOf("education") < 0) p.liens.push("education");
    }
  });

  /* Rassemble les sources citées dans une rubrique */
  function sourcesDe(D) {
    var vu = {}, l = [];
    function add(a) { (a || []).forEach(function (k) { if (!vu[k]) { vu[k] = 1; l.push(k); } }); }
    D.periodes.forEach(function (p) { p.faits.forEach(function (f) { add(f[2]); }); });
    (D.tables || []).forEach(function (t) { t.lignes.forEach(function (r) { add(r[r.length - 1]); }); });
    if (D.debat) add(D.debat.refs);
    return l;
  }

  /* ================================================================
     1. L'HISTOIRE DE LA PRESSE
     ================================================================ */
  W.PRESSE = {
    cle: "presse", pre: "pr", couleur: "#37474F", ico: "📰", court: "L'histoire de la presse",
    parent: ["#/culture", "Culture et société"],
    sur: "Des tambours parleurs aux médias en ligne · les grandes figures",
    titre: "L'histoire de la presse congolaise",
    accroche: "Bien avant les journaux, nos tambours portaient les nouvelles d'un village à l'autre. Puis sont venus les journaux des colons, la plume des évolués, la radio de l'indépendance, la presse du parti unique, l'explosion de 1990 et Radio Okapi. Voici cette histoire, avec ceux qui l'ont écrite, parfois au prix de leur vie.",
    tuiles: [["1526", "lettres du roi Afonso Iᵉʳ, premiers écrits politiques du Congo"], ["1930", "premier quotidien de Léopoldville"], ["1990", "la presse libre renaît avec le multipartisme"], ["2002", "naissance de Radio Okapi"]],
    leconTitre: "une presse libre, arme du patriote",
    lecon: [
      "Un peuple qui n'a pas de presse libre ne sait pas ce que l'on fait en son nom. Sous la colonie, les journaux parlaient des Congolais sans leur donner la parole ; sous le parti unique, ils parlaient au peuple sans l'écouter.",
      "Le journaliste patriote n'est pas celui qui applaudit le pouvoir : c'est celui qui vérifie, qui donne la parole à tous et qui dit la vérité, même quand elle dérange. Plusieurs l'ont payé de leur vie ; nous leur devons la mémoire.",
      "Retenez la méthode : qui parle ? D'où vient l'information ? Est-elle confirmée par une autre source ? C'est la même méthode que celle de l'historien."
    ],
    enfants: "Avant les journaux, nos ancêtres envoyaient des messages avec des tambours qui « parlent » ! Aujourd'hui, les journalistes écrivent, parlent à la radio et filment pour nous dire ce qui se passe. Certains ont même donné leur vie pour dire la vérité.",
    periodes: [
      { id: "avant", ico: "🥁", couleur: "#795548", dates: "Avant 1885", titre: "Avant la colonisation : tambours parleurs, messagers et lettres des rois",
        texte: "Bien avant les journaux, l'information circulait vite : par les tambours, par les messagers des rois, par les crieurs et par la parole des anciens. Le royaume Kongo a même laissé des lettres écrites dès le XVIᵉ siècle.",
        faits: [
          ["Les tambours parleurs", "Sur le fleuve, les Lokele et leurs voisins « parlent » avec des tambours à fente : le rythme imite les tons de la langue, et un message passe d'un village à l'autre, très loin. Le missionnaire John Carrington les a étudiés et décrits en 1949.", ["carrington1949"]],
          ["Les messagers et les crieurs", "Dans les royaumes, des messagers portent les ordres et les nouvelles du roi ; au village, le crieur annonce les décisions du chef. Les chercheurs montrent que l'oralité reste aujourd'hui un grand relais de l'information en Afrique.", ["enjeux2007"]],
          ["Les lettres du roi Afonso Iᵉʳ (1526)", "Le roi du Kongo écrit au roi du Portugal pour dénoncer les marchands qui enlèvent ses sujets : ces lettres comptent parmi les plus anciens écrits politiques d'Afrique centrale.", ["thornton1983", "hilton1985"]],
          ["La mémoire des Luba", "Les sages de la société Mbudye « lisent » le lukasa, une planchette couverte de perles et de coquillages, pour raconter l'histoire des rois : une façon de garder et de transmettre l'information.", ["roberts1996"]]
        ], liens: ["afonso", "luba-fondation"] },
      { id: "colonie", ico: "🗞️", couleur: "#5D4037", dates: "1885 – 1959", titre: "La presse coloniale : des journaux pour les colons, puis la voix des évolués",
        texte: "Les premiers journaux sont faits par et pour les Européens, sous un contrôle strict. Après 1945, une petite élite congolaise prend la plume, et la presse devient l'un des chemins de l'indépendance.",
        faits: [
          ["Une liberté très surveillée (1922)", "Un décret du 6 août 1922 sur la presse limite très fortement la liberté d'expression : il punit les écrits ou les images jugés contraires au respect dû à l'autorité belge.", ["decret1922"]],
          ["L'Essor du Congo (1928)", "À Élisabethville (Lubumbashi), ce journal des colons du Katanga paraît dès 1928.", ["presse_liste"]],
          ["Le Courrier d'Afrique (1930)", "Le 11 janvier 1930 paraît le premier quotidien de Léopoldville ; il vivra jusqu'en 1971.", ["africamuseum_courrier", "enjeux2007"]],
          ["La Voix du Congolais (1945-1959)", "Revue rattachée au service des relations publiques du gouverneur général, elle devient la tribune des « évolués ». Son rédacteur en chef, Antoine-Roger Bolamba, y publie des Congolais qui écrivent pour la première fois ; Patrice Lumumba y signe des articles et des poèmes.", ["enjeux2007", "bolamba_bio", "lumumba_presse"]],
          ["La Croix du Congo", "Ce journal catholique, rival de La Voix du Congolais, accueille lui aussi des textes de Lumumba et de Bolamba.", ["lumumba_presse", "bolamba_bio"]],
          ["Conscience africaine et le Manifeste de 1956", "La revue fondée en 1953 par Joseph Ileo publie à la fin de juin 1956 un « Manifeste » qui réclame une émancipation progressive ; l'ABAKO répond en août par un contre-manifeste qui exige l'indépendance immédiate.", ["ferrand_ethesis", "young1965"]],
          ["Le décret du 17 août 1959", "Après les émeutes de janvier 1959, un décret règle l'exercice de la liberté de la presse ; il restera en vigueur jusqu'en 1970.", ["decret1922"]]
        ], liens: ["evolues", "manifestes", "emeutes-1959"] },
      { id: "independance", ico: "📻", couleur: "#0b3d91", dates: "1960 – 1965", titre: "L'indépendance : la parole libérée, la radio au cœur de l'histoire",
        texte: "Avec l'indépendance, les partis ont leurs journaux et la radio entre dans l'histoire : le 30 juin 1960, le discours de Lumumba est entendu dans tout le pays.",
        faits: [
          ["La radio du 30 juin 1960", "Le discours de Patrice Lumumba, prononcé devant le roi Baudouin, est retransmis à la radio : tout le pays, et une partie de l'Afrique, l'entend.", ["lumumba1963"]],
          ["L'information, arme politique", "Pendant la crise de 1960-1965, chaque camp a ses journaux et ses radios ; la presse des jeunes États africains se construit entre liberté et contrôle.", ["feuilles_afrique", "young1965"]]
        ], liens: ["independance-30-juin", "lumumba-assassinat"] },
      { id: "zaire", ico: "📺", couleur: "#2E7D32", dates: "1965 – 1990", titre: "Le temps du Zaïre : une presse au service du parti unique",
        texte: "Sous Mobutu, journaux, radio et télévision deviennent la voix du pouvoir. Critiquer est dangereux ; quelques journalistes et caricaturistes trouvent pourtant des façons de dire les choses.",
        faits: [
          ["L'agence nationale de presse", "Le pays se dote d'une agence nationale, l'Agence Zaïre-Presse (AZAP), aujourd'hui Agence congolaise de presse (ACP). Elebe ma Ekonzo la dirige de 1966 à 1972.", ["elebe_azap"]],
          ["La télévision (novembre 1966)", "La télévision nationale commence à émettre à Kinshasa en novembre 1966, quelques heures par soir. Elle devient ensuite l'OZRT, puis la RTNC en 1997 ; elle a fêté ses 60 ans en novembre 2026.", ["rtnc60"]],
          ["Le régime de la presse de 1970", "L'ordonnance du 28 octobre 1970 abroge le décret de 1959 et place la presse sous un contrôle plus étroit.", ["decret1922"]],
          ["1972 : l'authenticité change les noms", "Le Courrier d'Afrique devient Elima, Le Progrès devient Salongo, L'Essor du Congo devient Taïfa ; à Kinshasa, les titres sont fusionnés en deux grands quotidiens, Elima et Salongo.", ["africultures_carica", "feuilles_afrique"]],
          ["Une caisse de résonance du pouvoir", "Thy-René Essolomwa dirige Elima à une époque où la presse sert de caisse de résonance au pouvoir politique ; la télévision devient un instrument de propagande.", ["essolomwa2013", "africultures_carica"]],
          ["Les premiers journaux indépendants", "Au début des années 1980, Modeste Mutinga lance Le Potentiel (autorisé le 12 octobre 1982 selon le journal ; d'autres sources donnent 1984 à 1986) et Polydor Muboyayi lance l'hebdomadaire Le Phare (1983 ou 1984 selon les sources).", ["potentiel_apropos", "refworld1997"]]
        ], liens: ["mobutu-coup", "authenticite"] },
      { id: "pluralisme", ico: "🗣️", couleur: "#E65100", dates: "1990 – 2001", titre: "1990 : l'explosion de la presse libre",
        texte: "Le 24 avril 1990, Mobutu annonce la fin du parti unique. Des dizaines de journaux naissent à Kinshasa ; ils racontent la Conférence nationale souveraine et paient cher leur courage.",
        faits: [
          ["Le Potentiel, premier quotidien de Kinshasa", "Au début des années 1990, Le Potentiel devient le plus grand quotidien de Kinshasa ; ses bureaux sont bombardés en 1992 et son fondateur est arrêté à plusieurs reprises, sous Mobutu comme sous Laurent-Désiré Kabila.", ["mutinga_bio"]],
          ["Presse d'opposition, presse du pouvoir", "Le Soft, fondé en 1989 par Kin-Kiey Mulumba, ancien ministre de l'Information de Mobutu, est classé parmi les journaux proches du pouvoir ; Le Potentiel et Le Phare incarnent l'opposition.", ["frere2008"]],
          ["La loi de 1996", "La loi nº 96-002 du 22 juin 1996 fixe les règles de la liberté de la presse ; elle restera en vigueur jusqu'en 2023, critiquée comme répressive par les défenseurs des journalistes.", ["natlex23009"]],
          ["Journaliste en danger (1998)", "Le 20 novembre 1998, en pleine guerre, des journalistes fondent à Kinshasa l'association Journaliste en danger (JED), qui recense et dénonce les attaques contre la presse.", ["jed1998"]]
        ], liens: ["cns", "deuxieme-guerre"] },
      { id: "aujourdhui", ico: "📡", couleur: "#007FFF", dates: "2002 – 2026", titre: "Radio Okapi, Internet et le prix de la vérité",
        texte: "Depuis 2002, la radio de la paix, les télévisions privées et les sites d'information ont multiplié les voix. Mais informer reste dangereux : des journalistes ont été tués, d'autres emprisonnés.",
        faits: [
          ["Radio Okapi (25 février 2002)", "Créée par la mission de l'ONU (MONUC) et la Fondation Hirondelle, elle émet dans tout le pays ; la cogestion avec la Fondation Hirondelle prend fin en 2014 et la radio continue sous le mandat de la MONUSCO.", ["okapi2002"]],
          ["Les journalistes assassinés", "Franck Ngyke (2005), Serge Maheshe (2007), Didace Namujimbo (2008)… Selon JED, 15 journalistes ont été tués pendant les 18 ans de Joseph Kabila et 12 en six ans sous Félix Tshisekedi.", ["rsf_ngyke", "rsf_maheshe", "un_namujimbo", "jed2025"]],
          ["Le régulateur : de la HAM au CSAC", "La Haute Autorité des médias, née de la transition et présidée par Modeste Mutinga, est remplacée par le Conseil supérieur de l'audiovisuel et de la communication (CSAC), créé par une loi organique du 10 janvier 2011.", ["csac2011", "mutinga_bio"]],
          ["La nouvelle loi sur la presse (2023)", "L'ordonnance-loi nº 23/009 du 13 mars 2023 remplace la loi de 1996 et encadre aussi les médias en ligne ; mais certaines infractions de presse restent punies par le code pénal, regrettent RSF, JED et l'observatoire Civicus.", ["natlex23009", "civicus2023"]],
          ["L'affaire Stanis Bujakera", "Arrêté le 8 septembre 2023, ce journaliste d'Actualite.cd et de Jeune Afrique passe six mois en prison ; condamné le 18 mars 2024 à six mois, peine couverte par sa détention, il est libéré le lendemain.", ["rsf_bujakera"]],
          ["La presse dans la guerre de l'Est", "En novembre 2025, JED dénonce des « crimes de guerre » contre la presse dans l'Est du pays ; en novembre 2026, l'association alerte encore sur les menaces contre les journalistes et sur la désinformation.", ["jed2025", "jed2026"]]
        ], liens: ["m23-2025", "actualite-2026"] }
    ],
    figTitre: "Les grandes figures de la presse congolaise",
    figIntro: "Des pionniers de la plume coloniale aux martyrs de Radio Okapi : touchez une carte pour lire leur histoire.",
    figures: ["bolamba", "lumumba", "ileo", "essolomwa", "mutinga", "muboyayi", "kinkiey", "mbaya", "ngyke", "maheshe", "namujimbo", "bujakera"],
    tables: [
      { id: "martyrs", titre: "🕯️ Les martyrs de la presse (cas documentés)", intro: "Ces journalistes ont été tués alors qu'ils exerçaient leur métier. Dans aucun de ces cas les commanditaires n'ont été jugés.",
        cols: ["Date", "Journaliste", "Média", "Lieu", "Ce que l'on sait", "Sources"],
        lignes: [
          ["2-3 novembre 2005", "Franck « Ngyke » Kangundu et son épouse Hélène Mpaka", "La Référence Plus", "Kinshasa", "Tués chez eux dans la nuit ; le mobile n'a jamais été établi. En 2026, la presse demande la réouverture de l'enquête.", ["rsf_ngyke", "ngyke2026"]],
          ["13 juin 2007", "Serge Maheshe", "Radio Okapi", "Bukavu", "Abattu dans la rue ; dix ans plus tard, RSF dénonce l'impunité des commanditaires.", ["rsf_maheshe"]],
          ["Novembre 2008", "Didace Namujimbo", "Radio Okapi", "Bukavu", "Abattu près de chez lui ; un des principaux suspects s'évade ensuite de prison.", ["un_namujimbo", "rsf_namujimbo"]],
          ["2001 – 2025", "Bilan de l'association JED", "—", "Tout le pays", "15 journalistes tués sous Joseph Kabila, 12 sous Félix Tshisekedi (rapport de novembre 2025).", ["jed2025"]]
        ] },
      { id: "lois", titre: "⚖️ Les lois de la presse, de la colonie à 2023", intro: "",
        cols: ["Date", "Texte", "Ce qu'il change", "Sources"],
        lignes: [
          ["6 août 1922", "Décret sur la presse", "Liberté d'expression très limitée dans la colonie.", ["decret1922"]],
          ["17 août 1959", "Décret sur la liberté de la presse", "Règle l'exercice de la liberté de la presse à la veille de l'indépendance.", ["decret1922"]],
          ["28 octobre 1970", "Ordonnance", "Abroge le décret de 1959 : la presse passe sous le contrôle étroit du régime.", ["decret1922"]],
          ["22 juin 1996", "Loi nº 96-002", "Fixe les modalités de la liberté de la presse ; jugée répressive.", ["natlex23009"]],
          ["18 février 2006", "Constitution, article 24", "Garantit le droit à l'information et la liberté de la presse.", ["constitution2006"]],
          ["10 janvier 2011", "Loi organique nº 11/001", "Crée le CSAC, qui remplace la Haute Autorité des médias.", ["csac2011"]],
          ["13 mars 2023", "Ordonnance-loi nº 23/009", "Remplace la loi de 1996 et couvre les médias en ligne ; certaines infractions restent pénales.", ["natlex23009", "civicus2023"]]
        ] },
      { id: "1972", titre: "🔤 Les journaux rebaptisés en 1972 (authenticité)", intro: "",
        cols: ["Avant 1972", "Nom zaïrois", "Ce qu'il devient", "Sources"],
        lignes: [
          ["Le Courrier d'Afrique", "Elima", "Grand quotidien de Kinshasa", ["africultures_carica", "feuilles_afrique"]],
          ["La Tribune africaine", "Elombe", "Fusionné dans Elima", ["feuilles_afrique"]],
          ["Le Progrès", "Salongo", "Grand quotidien de Kinshasa", ["africultures_carica", "feuilles_afrique"]],
          ["L'Étoile", "Myoto", "Fusionné dans Salongo", ["feuilles_afrique"]],
          ["L'Essor du Congo", "Taïfa", "Quotidien du Katanga", ["africultures_carica"]]
        ] }
    ],
    debat: { titre: "⚖️ Pour réfléchir", points: [
      "Un journaliste n'est pas un ennemi de la nation : en révélant les abus, il protège le pays et ses habitants.",
      "Vérifier avant de partager : en temps de guerre, une fausse nouvelle peut provoquer la panique ou la violence.",
      "Une presse au service d'un seul homme, comme entre 1972 et 1990, laisse le pays sans contre-pouvoir : personne n'ose dire ce qui ne va pas."
    ], refs: ["jed2026"] },
    videos: [["Les tambours parleurs du Congo", "talking drums Congo Lokele"], ["Radio Okapi", "Radio Okapi histoire"], ["La Voix du Congolais et les évolués", "La Voix du Congolais évolués Lumumba"], ["Journaliste en danger (JED)", "Journaliste en danger JED RDC"], ["La liberté de la presse en RDC", "liberté de la presse RDC journalistes"]],
    chips: [["#/culture", "🎭 Culture et sports"], ["#/education", "🎓 L'histoire de l'éducation"], ["#/partis", "🗳️ Les partis politiques"], ["#/evenement/evolues", "📚 Les évolués"], ["#/personnages?cat=presse", "📰 Tous les journalistes"]]
  };

  /* ================================================================
     2. L'HISTOIRE DE L'ÉDUCATION
     ================================================================ */
  W.EDUCATION = {
    cle: "education", pre: "ed", couleur: "#1565C0", ico: "🎓", court: "L'histoire de l'éducation",
    parent: ["#/culture", "Culture et société"],
    sur: "Des initiations aux universités · des royaumes à la gratuité",
    titre: "L'histoire de l'éducation au Congo",
    accroche: "Avant l'école, on apprenait au village, à la cour et dans les initiations. Le roi Afonso Iᵉʳ ouvrait des écoles dès 1516. La colonie a confié l'école aux missions mais a fermé l'université aux Congolais jusqu'en 1954. Depuis, le pays court pour rattraper le temps perdu.",
    tuiles: [["1516", "écoles pour garçons et filles du roi Afonso Iᵉʳ à Mbanza Kongo"], ["1954", "ouverture de Lovanium, première université du pays"], ["17 à 30", "diplômés universitaires congolais à l'indépendance"], ["21,6 millions", "d'élèves en 2024, après la gratuité du primaire"]],
    leconTitre: "l'école, première richesse du Congo",
    lecon: [
      "Le Congo a du cobalt, du cuivre, des forêts et des fleuves. Mais sa première richesse, ce sont ses enfants instruits. Une nation qui forme ses médecins, ses ingénieurs et ses juges ne se laisse plus piller.",
      "La colonisation l'avait compris à sa manière : elle a formé des auxiliaires, pas des dirigeants. En 1960, le pays devenait indépendant avec une poignée de diplômés d'université. C'est l'une des racines de nos crises.",
      "Retenez aussi que nos ancêtres n'étaient pas « sans école » : l'initiation, le Bwami ou le lukasa étaient de vraies écoles de la vie, de la morale et de l'histoire."
    ],
    enfants: "Autrefois, les enfants apprenaient avec leurs parents et les anciens : cultiver, chasser, chanter et connaître l'histoire de leur peuple. Aujourd'hui, l'école primaire publique est gratuite au Congo : c'est ta chance, et celle de tout le pays !",
    periodes: [
      { id: "avant", ico: "🌳", couleur: "#795548", dates: "Avant 1885", titre: "Avant l'école : apprendre au village, à la cour et dans les initiations",
        texte: "Avant les écoles, on apprenait partout : en famille, aux champs, à la chasse, à la forge. Les anciens enseignaient l'histoire, les règles et les proverbes ; les initiations préparaient les jeunes à devenir adultes.",
        faits: [
          ["Apprendre en famille et en métier", "Les enfants apprennent en imitant les adultes : cultiver, pêcher, chasser, tisser le raphia, forger le fer. Les savoir-faire se transmettent dans la famille et le lignage.", ["vansina1990"]],
          ["Les écoles d'initiation", "Dans beaucoup de peuples, les jeunes passent par une initiation : un temps à l'écart du village où l'on apprend les règles de la société, les chants et les secrets des ancêtres (par exemple le mukanda chez les Pende, les Chokwe et leurs voisins).", []],
          ["Le Bwami des Lega", "Chez les Lega, l'association du Bwami enseigne la morale par des centaines de proverbes, de statuettes et de masques : on y monte de grade en grade toute sa vie.", ["biebuyck1973"]],
          ["Le lukasa des Luba", "Les sages de la société Mbudye apprennent l'histoire des rois grâce au lukasa, une planchette de perles : un véritable livre de mémoire.", ["roberts1996"]],
          ["Les écoles du roi Afonso Iᵉʳ", "Au Kongo, le roi Afonso Iᵉʳ fait ouvrir des écoles pour garçons et pour filles à Mbanza Kongo dès 1516 et envoie de jeunes nobles étudier au Portugal. Son fils Henrique devient évêque en 1518 : le premier évêque connu d'Afrique centrale.", ["dacb_afonso", "henrique_bio"]]
        ], liens: ["afonso", "luba-fondation"] },
      { id: "colonie", ico: "⛪", couleur: "#5D4037", dates: "1885 – 1959", titre: "L'école des missions : former des auxiliaires, pas des dirigeants",
        texte: "Sous l'État indépendant puis le Congo belge, l'école est confiée surtout aux missions chrétiennes. Elle apprend à lire, écrire, compter et prier, et forme des catéchistes, des commis et des infirmiers ; mais elle ferme longtemps l'université aux Congolais.",
        faits: [
          ["La convention de 1906", "Le 26 mai 1906, l'État indépendant du Congo signe une convention avec le Saint-Siège : les missions catholiques reçoivent des terres et s'engagent à ouvrir des écoles. C'est la base du système scolaire colonial.", ["convention1906"]],
          ["Le premier prêtre congolais (1917)", "Le 22 juillet 1917, Stefano Kaoze est ordonné prêtre : le premier Africain ordonné au Congo belge. Pendant des décennies, le séminaire est presque la seule voie vers de longues études.", ["kaoze_bio"]],
          ["Une école pour obéir", "L'enseignement colonial forme surtout des instituteurs, des commis, des infirmiers et des assistants médicaux ; les études longues restent fermées à presque tous les Congolais jusqu'aux années 1950.", ["young1965", "vellut2005"]],
          ["Les premiers diplômés", "Victor Promontorio est admis comme avocat en Belgique dès 1935 ; Thomas Kanza entre à l'université de Louvain en 1952, premier Congolais inscrit dans une université belge, et en sort diplômé en 1956.", ["kanza_bio"]],
          ["Lovanium (1954)", "La première université du pays, Lovanium, ouvre près de Léopoldville : la première année académique commence le 12 octobre 1954 et les premiers diplômes sont remis en 1958. Une université officielle ouvre ensuite à Élisabethville (les sources varient sur la date).", ["lovanium_hist", "diplomes1960"]],
          ["1960 : une poignée de diplômés", "À l'indépendance, le pays ne compte que de 17 à une trentaine de diplômés universitaires selon les sources, et presque aucun médecin ni avocat congolais. C'est l'un des plus lourds héritages de la colonisation.", ["diplomes1960"]]
        ], liens: ["evolues", "reprise-belge"] },
      { id: "zaire", ico: "🎓", couleur: "#2E7D32", dates: "1960 – 1990", titre: "Le grand élan : des écoles partout, une université nationale",
        texte: "Après 1960, les Congolais veulent rattraper le temps perdu : les écoles se multiplient, l'Examen d'État naît en 1967 et les universités forment enfin des cadres congolais. Mais l'État veut aussi contrôler l'école.",
        faits: [
          ["L'Examen d'État (1967)", "La première session a lieu en juin 1967. Passé dans toutes les provinces, ce diplôme de fin d'études secondaires devient un symbole de l'unité nationale ; sa correction est centralisée à Kinshasa à partir de 1975.", ["examen1967"]],
          ["L'Université nationale du Zaïre (1971)", "Le 6 août 1971, Mobutu réunit les trois universités (Kinshasa, Lubumbashi, Kisangani) et 17 instituts supérieurs dans l'UNAZA. Elle est scindée en 1981 ; Lovanium devient l'Université de Kinshasa.", ["unaza1971"]],
          ["1974 : les écoles nationalisées, puis rendues", "En 1974, l'État nationalise les écoles des Églises. Le 26 février 1977, une convention en confie de nouveau la gestion aux Églises catholique, protestante, kimbanguiste et à la communauté islamique ; une nouvelle convention est signée en 2022.", ["convention1977"]]
        ], liens: ["mobutu-coup", "authenticite", "zairianisation"] },
      { id: "crise", ico: "📉", couleur: "#E65100", dates: "1990 – 2018", titre: "Les années de crise : l'école tient grâce aux parents",
        texte: "Pillages, guerres et effondrement de l'État frappent l'école. Les salaires des enseignants ne suffisent plus ; les familles paient pour faire tourner les classes. Malgré tout, les élèves continuent de passer l'Examen d'État, même dans les zones de guerre.",
        faits: [
          ["Les parents paient l'école", "Avec l'effondrement de l'État, ce sont les familles qui financent une grande partie de l'école, notamment par des frais destinés à compléter le salaire des enseignants, constate la Banque mondiale.", ["bm2005"]],
          ["La Constitution de 2006", "Son article 43 proclame que l'enseignement primaire est obligatoire et gratuit dans les établissements publics ; il faudra attendre 2019 pour commencer à l'appliquer.", ["constitution2006"]],
          ["L'école dans la guerre", "Dans l'Est, des écoles sont détruites, occupées ou fermées. En juillet 2025, les épreuves de l'Examen d'État sont pourtant organisées à Goma, malgré la crise sécuritaire.", ["goma_examen2025"]]
        ], liens: ["cns", "deuxieme-guerre", "constitution-2006"] },
      { id: "aujourdhui", ico: "✏️", couleur: "#007FFF", dates: "2019 – 2026", titre: "La gratuité : des millions d'enfants de plus à l'école",
        texte: "À la rentrée de septembre 2019, l'État lance la gratuité de l'enseignement primaire public. Des millions d'enfants entrent à l'école ; il faut maintenant des classes, des bancs, des manuels et des enseignants bien payés.",
        faits: [
          ["La gratuité (2019)", "Voulue par le président Félix Tshisekedi, la réforme est présentée comme l'une des plus ambitieuses de l'histoire du pays : les effectifs atteignent près de 21,6 millions d'élèves en 2024.", ["fes_gratuite"]],
          ["Plus d'argent pour l'école", "La part du budget de l'État consacrée à l'éducation serait passée d'environ 10 % en 2018 à 16-17 % en 2025.", ["fes_gratuite"]],
          ["Des défis immenses", "Classes surchargées, enseignants mal ou pas payés, écoles qui doivent trouver d'autres ressources : la gratuité reste un chantier.", ["fes_gratuite"]],
          ["L'Examen d'État 2026", "En juin 2026, plus d'un million de finalistes entament la session ordinaire de l'Examen d'État.", ["examen2026"]]
        ], liens: ["tshisekedi-2019"] }
    ],
    figTitre: "Les bâtisseurs du savoir",
    figIntro: "Rois lettrés, premiers prêtres, premiers diplômés et grands savants congolais.",
    figures: ["afonso-i", "henrique", "kaoze", "panda-farnana", "thomas-kanza", "mudimbe", "ndaywel", "malu"],
    tables: [
      { id: "chiffres", titre: "📊 L'école en quelques chiffres", intro: "",
        cols: ["Année", "Ce que disent les chiffres", "Sources"],
        lignes: [
          ["1516", "Écoles pour garçons et pour filles à Mbanza Kongo, capitale du Kongo", ["dacb_afonso"]],
          ["1954", "Ouverture de Lovanium, première université ; premiers diplômes en 1958", ["lovanium_hist"]],
          ["1960", "De 17 à une trentaine de diplômés universitaires congolais selon les sources", ["diplomes1960"]],
          ["1971", "3 universités et 17 instituts supérieurs réunis dans l'UNAZA", ["unaza1971"]],
          ["2024", "Près de 21,6 millions d'élèves après la gratuité du primaire", ["fes_gratuite"]],
          ["2026", "Plus d'un million de finalistes à l'Examen d'État", ["examen2026"]]
        ] }
    ],
    debat: { titre: "⚖️ Le débat : quelle école pour le Congo ?", points: [
      "Faut-il enseigner davantage en lingala, en kiswahili, en tshiluba et en kikongo dans les premières années, pour que l'enfant comprenne mieux ?",
      "La gratuité peut-elle tenir sans assez de classes, de manuels et d'enseignants ?",
      "Comment payer dignement les enseignants, premiers bâtisseurs de la nation ?"
    ], refs: ["fes_gratuite"] },
    videos: [["Lovanium, première université", "université Lovanium histoire Kinshasa"], ["L'Examen d'État", "Examen d'État RDC histoire"], ["La gratuité de l'enseignement", "gratuité enseignement primaire RDC"], ["Le lukasa des Luba", "lukasa Luba memory board"]],
    chips: [["#/culture", "🎭 Culture et sports"], ["#/sante", "🩺 L'histoire de la santé"], ["#/presse", "📰 L'histoire de la presse"], ["#/personnages?cat=science", "🔬 Les savants"]]
  };

  /* ================================================================
     3. L'HISTOIRE DE LA SANTÉ
     ================================================================ */
  W.SANTE = {
    cle: "sante", pre: "sa", couleur: "#00695C", ico: "🩺", court: "L'histoire de la santé",
    parent: ["#/culture", "Culture et société"],
    sur: "Des guérisseurs aux vaccins contre Ebola · des royaumes à 2026",
    titre: "L'histoire de la santé au Congo",
    accroche: "Plantes des guérisseurs, maladie du sommeil, dispensaires coloniaux, découverte d'Ebola à Yambuku, hôpital de Panzi, traitement né du sang d'un survivant congolais : la santé raconte aussi l'histoire du Congo, avec ses drames et ses héros.",
    tuiles: [["1930", "naissance du Foréami, la médecine des campagnes"], ["1976", "Ebola découvert à Yambuku, avec le Pr Muyembe"], ["2018", "prix Nobel de la paix pour le Dr Mukwege"], ["2025", "épidémie de Bulape maîtrisée en trois mois"]],
    leconTitre: "la santé, un combat pour la souveraineté",
    lecon: [
      "Un peuple malade ne peut ni travailler, ni étudier, ni se défendre. La santé est donc une affaire de souveraineté nationale, pas seulement de médecine.",
      "Le Congo a souvent été présenté comme une terre d'épidémies. Les faits montrent autre chose : c'est aussi une terre de savants. Le Pr Muyembe, le Dr Mukwege et des milliers d'infirmiers de brousse ont sauvé des vies dans le monde entier.",
      "Ici aussi, distinguons les faits des rumeurs : un virus ne choisit pas un peuple, et aucune maladie ne fait d'une nation une coupable."
    ],
    enfants: "Autrefois, les guérisseurs soignaient avec les plantes. Aujourd'hui, nous avons des hôpitaux, des vaccins et de grands savants congolais, comme le professeur Muyembe, qui a aidé à vaincre le virus Ebola. Se laver les mains et dormir sous une moustiquaire, c'est déjà protéger sa santé !",
    periodes: [
      { id: "avant", ico: "🌿", couleur: "#2E7D32", dates: "Avant 1885", titre: "Avant l'hôpital : les guérisseurs, les plantes et la société",
        texte: "Nos ancêtres soignaient avec les plantes, les massages, les bains et les rites. Pour eux, la maladie touchait le corps, mais aussi la famille et le village : soigner, c'était aussi réconcilier.",
        faits: [
          ["Le nganga, médecin et sage", "Dans le monde kongo, le nganga connaît les plantes et les remèdes ; il soigne, protège et cherche les causes du malheur. Des savoirs semblables existent chez tous les peuples du Congo.", ["janzen1978", "macgaffey1983"]],
          ["Le Lemba, la guérison des marchands", "Entre 1650 et 1930 environ, au Bas-Congo, le Lemba est une association de guérison qui soigne les familles des grands marchands et organise alliances, mariages et paix sur les routes du commerce, selon l'anthropologue John Janzen.", ["janzen1982"]],
          ["Le ngoma : soigner en chantant", "Dans toute l'Afrique centrale et australe, des communautés de guérison soignent par le tambour, le chant et la danse ; le malade guéri devient souvent guérisseur à son tour.", ["janzen1992"]],
          ["La famille autour du malade", "Au Bas-Congo, John Janzen montre que c'est la famille qui choisit et combine les soins : guérisseur, prophète ou hôpital. Cette façon de faire existe encore aujourd'hui.", ["janzen1978"]]
        ], liens: ["kongo-fondation"] },
      { id: "colonie", ico: "🦟", couleur: "#5D4037", dates: "1885 – 1959", titre: "La médecine coloniale : maladie du sommeil et dispensaires",
        texte: "La conquête coloniale bouleverse les villages : travail forcé, déplacements, portage. Les épidémies flambent, surtout la maladie du sommeil. La colonie crée ensuite un réseau de soins, mais garde les Congolais loin des études de médecine.",
        faits: [
          ["La maladie du sommeil", "Transmise par la mouche tsé-tsé, elle ravage les premières décennies de la colonisation. Selon l'historienne Maryinez Lyons, les bouleversements de la conquête l'ont aidée à se répandre ; dans l'Uele, les malades sont d'abord isolés dans des lazarets surnommés « camps de la mort ».", ["lyons1985", "lyons1992", "foreami"]],
          ["Le Foréami (1930)", "Le Fonds Reine Élisabeth pour l'assistance médicale aux indigènes, créé en 1930, envoie des équipes soigner les campagnes, district par district, en commençant par le Bas-Congo.", ["foreami"]],
          ["Les assistants médicaux congolais", "La colonie forme des « assistants médicaux indigènes » (AMI) et des infirmiers : ils tiennent les dispensaires, mais ne sont pas reconnus comme médecins.", ["ami_archives"]],
          ["Kisantu, puis Lovanium", "Une école de médecine fonctionne au centre médical de Kisantu avant Lovanium ; la faculté de médecine de Lovanium accueille ses premiers étudiants en 1957. À l'indépendance, aucun médecin congolais n'a encore été formé au pays.", ["lovanium_expo", "lovanium_hist", "diplomes1960"]],
          ["Le VIH circule déjà à Kinshasa", "Les plus anciens échantillons connus du VIH-1 ont été prélevés à Kinshasa en 1959 et 1960. Selon les chercheurs, le virus, passé du chimpanzé à l'homme plus au nord-ouest, a gagné Léopoldville par le fleuve, puis s'est répandu sans que personne ne le sache avec la croissance des villes, le chemin de fer et peut-être des campagnes de piqûres mal stérilisées (hypothèse de Jacques Pépin).", ["hiv_kinshasa", "pepin2011"]]
        ], liens: ["caoutchouc", "chemin-de-fer"] },
      { id: "independance", ico: "🔬", couleur: "#0b3d91", dates: "1960 – 1997", titre: "Former nos médecins, affronter Ebola",
        texte: "Après 1960, Lovanium commence à former des médecins congolais. En 1976, un nouveau virus apparaît à Yambuku : Ebola. Un jeune professeur congolais, Jean-Jacques Muyembe, est parmi les premiers à l'affronter.",
        faits: [
          ["Yambuku, 1976 : la découverte d'Ebola", "En août 1976, une maladie inconnue tue des dizaines de personnes autour de la mission de Yambuku. Le jeune professeur de microbiologie Jean-Jacques Muyembe y est envoyé ; le virus prend le nom de la rivière Ebola. Bilan : 318 cas, 280 morts.", ["muyembe_ebola", "ebola_cdc", "elife2015"]],
          ["Kikwit, 1995", "Une nouvelle épidémie frappe Kikwit (315 cas, environ 250 morts). C'est dans le sang d'un survivant de Kikwit que les chercheurs isoleront plus tard l'anticorps qui deviendra le traitement mAb114.", ["ebola_cdc", "muyembe_ebola"]]
        ], liens: ["ebola-covid", "cns"] },
      { id: "aujourdhui", ico: "🩺", couleur: "#007FFF", dates: "1998 – 2026", titre: "Guerres, épidémies et héros de la santé",
        texte: "Les guerres de l'Est ont tué des millions de personnes, surtout par la faim et la maladie. Mais le Congo a aussi ses héros de la santé : le Dr Mukwege, le Pr Muyembe et des milliers d'infirmiers et de médecins de brousse.",
        faits: [
          ["La guerre tue surtout par la maladie", "Selon l'International Rescue Committee (2008), la plupart des 5,4 millions de morts en excès estimés entre 1998 et 2007 sont dus à des maladies évitables (paludisme, diarrhées, malnutrition), aggravées par la guerre et la fuite des populations.", ["irc2008"]],
          ["Panzi et le Dr Mukwege", "En 1999, le Dr Denis Mukwege fonde l'hôpital de Panzi à Bukavu, où il soigne des milliers de femmes victimes de violences sexuelles utilisées comme arme de guerre. Il reçoit le prix Nobel de la paix en 2018.", ["mukwege2016", "nobel2018"]],
          ["Ebola vaincu par la science", "Pendant l'épidémie du Nord-Kivu et de l'Ituri (août 2018 – juin 2020 : environ 3 480 cas et 2 300 morts), l'essai PALM, mené avec l'INRB, prouve l'efficacité de deux traitements, dont le mAb114 (Ebanga), autorisé aux États-Unis en décembre 2020.", ["mulangu2019", "ebola_cdc"]],
          ["Le paludisme, premier tueur", "Selon l'OMS, la RDC compte en 2023 environ 12,6 % des cas et 11,3 % des décès de paludisme du monde : c'est le deuxième pays le plus touché, après le Nigeria.", ["wmr2024"]],
          ["La mpox (2023-2024)", "Un nouveau variant, le clade Ib, est détecté en RDC en septembre 2023 ; le 14 août 2024, l'OMS déclare une urgence de santé publique de portée internationale, et le pays lance la vaccination.", ["mpox_oms"]],
          ["Bulape, 2025 : une épidémie maîtrisée", "Déclarée le 4 septembre 2025 au Kasaï, la 16ᵉ épidémie d'Ebola du pays (64 cas, 45 morts) est déclarée terminée le 1ᵉʳ décembre 2025, après une riposte rapide et une vaccination ciblée.", ["bulape2025"]]
        ], liens: ["mukwege", "ebola-covid", "deuxieme-guerre"] }
    ],
    figTitre: "Les héros de la santé",
    figIntro: "Des savants et des soignants congolais reconnus dans le monde entier.",
    figures: ["muyembe", "mukwege", "mutombo"],
    tables: [
      { id: "ebola", titre: "🦠 Les grandes épidémies d'Ebola en RDC (exemples)", intro: "La RDC a connu 16 épidémies d'Ebola depuis 1976 ; les décomptes varient légèrement selon les sources.",
        cols: ["Années", "Lieu", "Cas", "Morts", "Sources"],
        lignes: [
          ["1976", "Yambuku (Mongala)", "318", "280", ["ebola_cdc", "elife2015"]],
          ["1995", "Kikwit (Kwilu)", "315", "250 à 254", ["ebola_cdc"]],
          ["2018 – 2020", "Nord-Kivu et Ituri", "environ 3 470 à 3 480", "environ 2 290 à 2 300", ["ebola_cdc"]],
          ["2025", "Bulape (Kasaï)", "64", "45", ["bulape2025"]]
        ] }
    ],
    debat: { titre: "⚖️ Pour réfléchir : médecine des ancêtres et médecine moderne", points: [
      "Beaucoup de médicaments modernes viennent des plantes : les savoirs des guérisseurs méritent d'être étudiés scientifiquement, pas méprisés.",
      "Mais une croyance n'est pas une preuve : face à Ebola ou au VIH, ce sont les traitements testés qui sauvent des vies.",
      "Le VIH ne fait pas du Congo un « coupable » : le virus s'est répandu sans que personne ne le sache, le long des routes de la colonisation, et le Congo en a été l'une des premières victimes."
    ], refs: ["hiv_kinshasa", "pepin2011"] },
    videos: [["La découverte d'Ebola (1976)", "Ebola 1976 Yambuku Muyembe"], ["Le Pr Muyembe", "Jean-Jacques Muyembe Ebola"], ["Le Dr Mukwege et Panzi", "Denis Mukwege Panzi"], ["La maladie du sommeil au Congo", "maladie du sommeil Congo histoire"]],
    chips: [["#/culture", "🎭 Culture et sports"], ["#/education", "🎓 L'histoire de l'éducation"], ["#/evenement/ebola-covid", "🔬 Ebola et la COVID-19"], ["#/evenement/mukwege", "🏅 Le Dr Mukwege"], ["#/personnages?cat=science", "🔬 Les savants"]]
  };

  /* ================================================================
     4. L'HISTOIRE DES PARTIS POLITIQUES
     ================================================================ */
  W.PARTIS = {
    cle: "partis", pre: "pa", couleur: "#4A148C", ico: "🗳️", court: "L'histoire des partis politiques",
    parent: ["#/presidents", "Présidents"],
    sur: "Des conseils des royaumes au FRN · 1958 – 2026",
    titre: "L'histoire des partis politiques au Congo",
    accroche: "Avant les partis, il y avait des conseils de rois et des contre-pouvoirs. La colonie a interdit la politique aux Congolais ; en quatre ans, de 1956 à 1960, des dizaines de partis sont nés. Puis vinrent le parti unique, le multipartisme de 1990, les rébellions devenues partis et les grandes coalitions d'aujourd'hui.",
    tuiles: [["1958", "naissance du MNC, premier grand parti national"], ["1967", "le MPR, parti unique pendant 23 ans"], ["1990", "retour du multipartisme"], ["2019", "première passation pacifique du pouvoir présidentiel"]],
    leconTitre: "un parti sert la nation, pas un homme",
    lecon: [
      "Un parti politique, c'est un groupe de citoyens qui proposent un projet pour le pays et demandent au peuple le droit de l'appliquer. Il sert la nation, pas une famille, une région ou un chef.",
      "Notre histoire montre trois dangers : le parti régional qui divise (1960), le parti unique qui étouffe (1967-1990) et le mouvement armé qui veut prendre le pouvoir par la force. La Constitution de 2006 demande à chaque Congolais de faire échec à quiconque prend le pouvoir par la force.",
      "On juge les partis sur leurs actes, jamais leurs militants en bloc : dans chaque camp, il y a des patriotes et des opportunistes."
    ],
    enfants: "Un parti politique, c'est comme une équipe qui propose ses idées pour diriger le pays. Le jour des élections, ce sont les citoyens qui choisissent. Au Congo, il a fallu attendre 1960 pour voter, et 2006 pour revoter librement !",
    periodes: [
      { id: "royaumes", ico: "👑", couleur: "#795548", dates: "Avant 1885", titre: "Avant les partis : conseils, électeurs et contre-pouvoirs des royaumes",
        texte: "Il n'y avait pas de partis politiques avant la colonisation, mais il y avait de la politique ! Les royaumes avaient des conseils, des électeurs, des titres et des sociétés qui limitaient le pouvoir du roi.",
        faits: [
          ["Kongo : un roi choisi par un conseil", "Le roi du Kongo n'hérite pas automatiquement du trône : il est choisi parmi les descendants des rois par un conseil de grands électeurs. Au XVIIᵉ siècle, les maisons rivales Kinlaza et Kimpanzu forment déjà de véritables camps politiques.", ["thornton1983", "hilton1985"]],
          ["Luba : la mémoire contre l'abus", "Chez les Luba, la société Mbudye garde l'histoire et les règles de la royauté ; elle rappelle au roi ce que la tradition attend de lui.", ["roberts1996"]],
          ["Kuba : le roi et ses conseils", "Le roi des Kuba (nyim) gouverne avec des conseils et de nombreux titulaires de charges, qui pèsent sur les grandes décisions.", ["vansina1978"]],
          ["Lunda : un empire par alliances", "Les Lunda étendent leur influence par la « succession positionnelle » et la « parenté perpétuelle » : chaque chef hérite du titre et des liens de son prédécesseur, ce qui relie des peuples très divers.", ["vansina1966"]],
          ["Sans roi : le Bwami et les grands hommes", "Chez les Lega et dans une grande partie de la forêt, il n'y a pas de roi : le pouvoir appartient à des associations comme le Bwami, aux chefs de maisons et aux grands hommes qui rassemblent des fidèles.", ["biebuyck1973", "vansina1990"]]
        ], liens: ["kongo-fondation", "luba-fondation", "lunda-fondation", "kuba-shyaam"] },
      { id: "colonie", ico: "🚫", couleur: "#5D4037", dates: "1885 – 1957", titre: "La colonie : la politique interdite aux Congolais",
        texte: "Sous l'État indépendant et le Congo belge, les Congolais n'ont ni droit de vote ni parti. Ils s'organisent pourtant : Églises prophétiques, associations d'anciens élèves, mutuelles régionales, cercles d'évolués.",
        faits: [
          ["Aucun droit politique", "Les Congolais ne votent pas et ne peuvent pas fonder de parti ; la Charte coloniale de 1908 réserve le pouvoir à Bruxelles et au gouverneur général.", ["young1965", "stengers2005"]],
          ["Le kimbanguisme (1921)", "Le prophète Simon Kimbangu attire des foules en 1921 ; la colonie, qui y voit une menace politique, le condamne à mort (peine commuée) et le garde en prison jusqu'à sa mort en 1951.", ["asch1983", "macgaffey1983"]],
          ["Les associations, écoles de la politique", "Associations d'anciens élèves, mutuelles régionales et cercles d'évolués deviennent les lieux où l'on apprend à se réunir, à voter et à parler en public. L'Association des Bakongo (ABAKO), née comme association culturelle, prend sous Joseph Kasa-Vubu un tour politique.", ["young1965"]],
          ["1957 : les premiers votes", "En 1957, les premières élections municipales ont lieu dans les grandes villes : Joseph Kasa-Vubu devient bourgmestre de la commune de Dendale, à Léopoldville.", ["young1965"]]
        ], liens: ["kimbangu", "evolues"] },
      { id: "naissance", ico: "📣", couleur: "#C62828", dates: "1956 – 1960", titre: "La naissance des partis et les élections de 1960",
        texte: "En quatre ans, tout s'accélère : manifestes, création du MNC, émeutes de 1959, Table ronde. Des dizaines de partis naissent ; la plupart sont régionaux, quelques-uns seulement sont nationaux.",
        faits: [
          ["Les manifestes de 1956", "Le Manifeste de Conscience africaine (juin 1956) demande une émancipation progressive ; le contre-manifeste de l'ABAKO (août 1956) exige l'indépendance immédiate et la liberté de fonder des partis.", ["ferrand_ethesis", "young1965"]],
          ["Le MNC (10 octobre 1958)", "Le Mouvement national congolais, fondé à Léopoldville par des évolués dont Patrice Lumumba, Cyrille Adoula et Joseph Ileo, veut un Congo uni, au-dessus des ethnies. En 1959, il se divise entre le MNC-Lumumba et le MNC-Kalonji.", ["young1965", "lumumba1963"]],
          ["Des partis régionaux", "La CONAKAT de Moïse Tshombe et Godefroid Munongo défend l'autonomie du Katanga et des liens étroits avec la Belgique ; le PSA d'Antoine Gizenga s'implante au Kwilu et au Kwango ; la Balubakat de Jason Sendwe au nord du Katanga.", ["young1965", "gerardlibois1963"]],
          ["Le PNP, parti soutenu par l'administration", "Le Parti national du progrès, formé de notables modérés, bénéficie du soutien de l'administration coloniale ; ses adversaires le surnomment « Parti des nègres payés ».", ["young1965"]],
          ["Les élections de mai 1960", "Le MNC-Lumumba arrive en tête (33 sièges sur 137 à la Chambre selon le décompte le plus courant), devant le PSA (13) et l'ABAKO (12), sans majorité absolue. Lumumba devient Premier ministre le 23 juin ; Kasa-Vubu est élu président par le Parlement le 24 juin.", ["elections1960"]]
        ], liens: ["manifestes", "lumumba-mnc", "emeutes-1959", "table-ronde", "independance-30-juin"] },
      { id: "premiere", ico: "⚡", couleur: "#AD1457", dates: "1960 – 1965", titre: "La Première République : une démocratie déchirée",
        texte: "La jeune démocratie est emportée par la mutinerie, les sécessions, l'assassinat de Lumumba et les rébellions. Les partis se divisent, les gouvernements tombent ; l'armée et les puissances étrangères pèsent de plus en plus.",
        faits: [
          ["Septembre 1960 : révocations et coup de force", "Le 5 septembre 1960, Kasa-Vubu révoque Lumumba, qui révoque Kasa-Vubu en retour ; le 14 septembre, le colonel Mobutu « neutralise » les deux et installe un Collège des commissaires.", ["young1965", "dewitte1999"]],
          ["L'assassinat de Lumumba (17 janvier 1961)", "Livré aux sécessionnistes du Katanga, Lumumba est assassiné avec Maurice Mpolo et Joseph Okito. En 2001, une commission d'enquête belge conclut à la « responsabilité morale » de la Belgique.", ["commission2001", "dewitte1999"]],
          ["De Luluabourg au coup d'État", "La Constitution de Luluabourg (1964) crée un régime fédéral ; les élections de 1965 placent en tête la CONACO de Moïse Tshombe, mais la crise entre Kasa-Vubu et Tshombe ouvre la voie au coup d'État de Mobutu, le 24 novembre 1965.", ["young1965", "youngturner1985"]]
        ], liens: ["mutinerie", "katanga", "lumumba-assassinat", "luluabourg", "mobutu-coup"] },
      { id: "mpr", ico: "🟢", couleur: "#2E7D32", dates: "1965 – 1990", titre: "Le parti unique : le MPR, « parti-État »",
        texte: "Mobutu suspend les partis et crée le sien. Bientôt, tout Zaïrois est membre du MPR ; le parti et l'État ne font plus qu'un. Treize parlementaires osent pourtant dire non.",
        faits: [
          ["Le MPR (20 mai 1967)", "Mobutu présente le Mouvement populaire de la Révolution à N'Sele, avec le Manifeste de la N'Sele. La Constitution de 1967 permet en théorie deux partis, mais le second n'apparaît jamais.", ["nsele1967", "youngturner1985"]],
          ["Parti unique, puis parti-État", "En 1970, le MPR devient officiellement le parti unique et l'institution suprême ; en 1974, il est proclamé « parti-État », seule source du pouvoir, dont chaque citoyen est membre.", ["nsele1967", "youngturner1985"]],
          ["La lettre des treize (1980)", "Treize parlementaires, dont Étienne Tshisekedi, adressent à Mobutu une lettre ouverte de 52 pages réclamant la démocratie ; ils sont arrêtés et relégués.", ["youngturner1985"]],
          ["L'UDPS (15 février 1982)", "Les treize fondent l'Union pour la démocratie et le progrès social, premier parti d'opposition créé dans le pays malgré le parti unique inscrit dans la Constitution.", ["youngturner1985", "braeckman1992"]]
        ], liens: ["mobutu-coup", "authenticite", "udps"] },
      { id: "transition", ico: "🗳️", couleur: "#E65100", dates: "1990 – 2006", titre: "Multipartisme, guerres et transition",
        texte: "Le 24 avril 1990, Mobutu annonce le multipartisme : des centaines de partis naissent. Mais la transition s'enlise, puis la guerre fait naître des mouvements armés qui deviendront des partis.",
        faits: [
          ["24 avril 1990", "Mobutu annonce la fin du parti unique ; des centaines de partis se créent, souvent autour d'une seule personnalité.", ["devillers1997"]],
          ["La Conférence nationale souveraine (1991-1992)", "Près de 3 000 délégués débattent de l'avenir du pays ; en août 1992, la CNS élit Étienne Tshisekedi Premier ministre, mais Mobutu bloque la transition.", ["devillers1997"]],
          ["L'AFDL (1996-1997)", "L'Alliance des forces démocratiques pour la libération du Congo, coalition armée soutenue par le Rwanda et l'Ouganda, porte Laurent-Désiré Kabila au pouvoir en mai 1997 ; il gouverne par décrets et restreint fortement l'activité des partis.", ["reyntjens2009", "stearns2011"]],
          ["Les rébellions deviennent des partis", "Le Mouvement de libération du Congo (MLC) de Jean-Pierre Bemba, né en 1998 avec l'appui de l'Ouganda, et le RCD, soutenu par le Rwanda, participent à l'accord de 2002 et se transforment en partis politiques.", ["mlc1998", "rebelles_partis", "reyntjens2009"]],
          ["Le PPRD (31 mars 2002)", "Joseph Kabila fonde le Parti du peuple pour la reconstruction et la démocratie, pivot de sa majorité jusqu'en 2019.", ["pprd2002"]],
          ["La loi sur les partis (2004)", "La loi nº 04/002 du 15 mars 2004 fixe les règles de création et de fonctionnement des partis politiques.", ["loi2004partis"]]
        ], liens: ["cns", "afdl", "deuxieme-guerre", "sun-city"] },
      { id: "aujourdhui", ico: "🏛️", couleur: "#007FFF", dates: "2006 – 2026", titre: "La Troisième République : élections, coalitions et ruptures",
        texte: "Depuis 2006, le pays vote. Les partis se regroupent en grandes plateformes autour d'un chef et changent souvent d'alliances. En 2019, le pouvoir présidentiel change de mains pacifiquement pour la première fois.",
        faits: [
          ["2006 : les premières élections libres depuis 1960", "Joseph Kabila et ses alliés de l'AMP l'emportent ; il bat Jean-Pierre Bemba (MLC) au second tour, le 29 octobre 2006. L'UDPS boycotte le scrutin.", ["reyntjens2009"]],
          ["2011 : des résultats contestés", "Joseph Kabila est réélu ; Étienne Tshisekedi (UDPS) rejette les résultats et se proclame président. Le Centre Carter juge les résultats peu crédibles.", ["carter2011"]],
          ["2018-2019 : la première alternance", "Après deux ans de report des élections, la coalition CACH de Félix Tshisekedi est proclamée gagnante ; Martin Fayulu (Lamuka) conteste. Félix Tshisekedi gouverne d'abord avec le FCC de Joseph Kabila, majoritaire au Parlement.", ["africacenter2023"]],
          ["L'Union sacrée (décembre 2020)", "En décembre 2020, Félix Tshisekedi met fin à la coalition avec le FCC et lance l'Union sacrée de la Nation, qui rallie la majorité des députés.", ["usn2020"]],
          ["2023 : Félix Tshisekedi réélu", "Selon les résultats proclamés par la CENI le 31 décembre 2023, Félix Tshisekedi obtient 73,34 % des voix, devant Moïse Katumbi (18,08 %) et Martin Fayulu (5,33 %), qui rejettent les résultats.", ["ceni2023", "africacenter2023"]],
          ["De l'AFC au FRN : la politique par les armes", "En décembre 2023, Corneille Nangaa, ancien président de la CENI, lance l'Alliance Fleuve Congo (AFC) avec le M23 ; en octobre 2026, Joseph Kabila prend la tête du Front pour la refondation de la nation (FRN), qui remplace l'AFC.", ["frn2026"]],
          ["30 octobre 2026 : le PPRD dissous", "Saisi par le ministère de l'Intérieur, le Conseil d'État prononce la dissolution du PPRD en retenant la participation de cadres du parti à une entreprise insurrectionnelle et les liens attribués à Joseph Kabila avec le FRN. La majorité salue la décision ; des critiques, comme La Libre Afrique, la jugent illégale et arbitraire.", ["pprd2026"]]
        ], liens: ["elections-2006", "tshisekedi-2019", "m23-2025", "frn-2026"] }
    ],
    figTitre: "Les grands acteurs de l'histoire des partis",
    figIntro: "Fondateurs de partis, chefs de l'opposition et présidents : leurs actes, faits et sources à l'appui.",
    figures: ["kasavubu", "lumumba", "ileo", "kalonji", "tshombe", "gizenga", "sendwe", "mobutu", "e-tshisekedi", "ld-kabila", "bemba", "j-kabila", "f-tshisekedi", "nangaa"],
    tables: [
      { id: "grands", titre: "🏛️ Les grands partis et plateformes de l'histoire", intro: "",
        cols: ["Parti", "Fondé", "Fondateur ou chef", "Ce qu'il faut retenir", "Sources"],
        lignes: [
          ["ABAKO", "années 1950", "Joseph Kasa-Vubu", "Association culturelle devenue parti ; la première à exiger l'indépendance immédiate (1956).", ["young1965"]],
          ["MNC (puis MNC-L et MNC-K)", "10 octobre 1958", "Patrice Lumumba, Joseph Ileo, Cyrille Adoula…", "Le grand parti national ; premier aux élections de 1960.", ["young1965"]],
          ["CONAKAT", "1958", "Moïse Tshombe, Godefroid Munongo", "Autonomie puis sécession du Katanga (1960-1963).", ["gerardlibois1963"]],
          ["PSA", "1959", "Antoine Gizenga", "Parti nationaliste du Kwilu et du Kwango, allié de Lumumba.", ["young1965"]],
          ["MPR", "20 mai 1967", "Mobutu Sese Seko", "Parti unique, puis parti-État jusqu'en 1990.", ["nsele1967"]],
          ["UDPS", "15 février 1982", "Étienne Tshisekedi et les « treize »", "L'opposition historique ; au pouvoir depuis 2019.", ["youngturner1985"]],
          ["MLC", "1998", "Jean-Pierre Bemba", "Rébellion devenue parti ; finaliste de la présidentielle de 2006.", ["mlc1998"]],
          ["PPRD", "31 mars 2002", "Joseph Kabila", "Parti au pouvoir jusqu'en 2019 ; dissous par le Conseil d'État le 30 octobre 2026.", ["pprd2002", "pprd2026"]],
          ["Union sacrée de la Nation", "décembre 2020", "Félix Tshisekedi", "Plateforme de la majorité présidentielle.", ["usn2020"]]
        ] }
    ],
    debat: { titre: "⚖️ Pour réfléchir : pourquoi tant de partis, et si peu de programmes ?", points: [
      "Beaucoup de partis congolais se forment autour d'une personne ou d'une région plutôt que d'un programme : c'est un héritage des partis de 1960 et des centaines de partis nés en 1990.",
      "Le parti unique (1967-1990) a montré qu'un seul parti tue le débat : personne n'ose plus dire ce qui ne va pas.",
      "Prendre les armes pour conquérir le pouvoir n'est pas de la politique : l'article 64 de la Constitution demande à chaque Congolais de faire échec à quiconque prend le pouvoir par la force."
    ], refs: ["constitution2006"] },
    videos: [["Le MNC et Lumumba", "MNC Lumumba 1958 histoire"], ["Le MPR et le parti unique", "MPR Mobutu parti unique"], ["La lettre des 13 parlementaires et l'UDPS", "UDPS treize parlementaires 1980"], ["Le 24 avril 1990", "Mobutu 24 avril 1990 multipartisme discours"], ["La Conférence nationale souveraine", "Conférence nationale souveraine Zaïre 1991"]],
    chips: [["#/presidents", "🏛️ Les présidents"], ["#/constitutions", "📜 Les constitutions"], ["#/presse", "📰 L'histoire de la presse"], ["#/evenement/udps", "✊🏾 L'UDPS et les treize"], ["#/personnages?cat=politique", "🗳️ Les acteurs politiques"]]
  };

  /* ================================================================
     5. L'HISTOIRE DE L'ÉCONOMIE
     ================================================================ */
  var refsEco = {
    nzimbu: "World History Encyclopedia. « Kingdom of Kongo » (le nzimbu, coquillage récolté sur l'île de Luanda, monnaie du royaume contrôlée par le roi) ; Hilton, Anne. The Kingdom of Kongo, 1985.",
    nikis2017: "Nikis, Nicolas, et Alexandre Livingstone Smith. « Copper, Trade and Polities: Exchange Networks in Southern Central Africa in the 2nd Millennium CE ». Journal of Southern African Studies, vol. 43, n° 5, 2017, p. 895-911.",
    eic_couronne: "Wikipédia (en). « Abir Congo Company » et « Congo Free State » (domaine de la Couronne d'environ 250 000 km² ; concessions de l'Abir et de la Société anversoise).",
    arch1906: "Archives générales du Royaume. Catalogue de l'exposition « Congo » (création simultanée, en 1906, de l'Union minière du Haut-Katanga, de la Compagnie du chemin de fer du Bas-Congo au Katanga et de la Forminière).",
    hcb1911: "Wikipédia (en). « Huileries du Congo Belge » (convention du 14 avril 1911, 750 000 hectares) ; Port Sunlight Village Trust. Racism, the Belgian Congo and William Lever, 2022.",
    vanmelkebeke2013: "Van Melkebeke, Sven. Étude de la politique agricole au Congo belge. Journal of Belgian History / Revue belge d'histoire contemporaine, XLIII, 2013, n° 2-3 (cultures obligatoires introduites en 1917 ; essor minier dès les années 1920).",
    plan1949: "Chambre des représentants de Belgique. Documents parlementaires sur le Plan décennal pour le développement économique et social du Congo belge (autorisation d'emprunt de 20 milliards de francs), 1949-1950.",
    ndele_acp: "Agence congolaise de presse. « RDC : la Présidence salue la mémoire du premier gouverneur de la Banque centrale », avril 2023 (Banque nationale du Congo créée le 23 février 1961 ; Albert Ndele nommé le 24 février 1961 ; activité effective en 1964).",
    ndele_wiki: "Wikipédia (en). « Albert Ndele » (gouverneur de 1961 à 1970) ; « List of governors of the Banque Centrale du Congo ».",
    gecamines_wiki: "Wikipédia (en). « Gécamines » (conflit de 1966 avec l'Union minière ; Gécomin le 1ᵉʳ janvier 1967 ; Gécamines en 1971 ; effondrement de Kamoto en 1990 ; production des années 1989-1994).",
    zaire_monnaie: "Wikipédia (en). « Zaire (currency) » (zaïre du 23 juin 1967 : 1 zaïre = 1 000 francs ≈ 2 dollars ; nouveau zaïre de 1993 : 1 NZ = 3 000 000 de zaïres).",
    franc_hist: "Wikipédia (en). « Congolese franc » (franc de l'État indépendant, franc du Congo belge, franc congolais de 1961 et de 1998).",
    inga: "Wikipédia (en). « Inga–Shaba HVDC » (ligne achevée en 1982, environ 1 700 km, 900 millions de dollars, longtemps utilisée au tiers de sa capacité) ; International Rivers, fiche Inga, 2013 (Inga I en 1972, Inga II en 1982).",
    usgs_zaire: "U.S. Bureau of Mines. Minerals Yearbook : « The Mineral Industry of Zaire », 1990 et 1992 (production de cuivre de la Gécamines : 425 000 t en 1989, 339 000 t en 1990).",
    macgaffey1991: "MacGaffey, Janet, et al. The Real Economy of Zaire: The Contribution of Smuggling and Other Unofficial Activities to National Wealth. Londres : James Currey / Philadelphie : University of Pennsylvania Press, 1991.",
    pillages1991: "Human Rights Watch. World Report 1993 – Zaire ; Département d'État des États-Unis. Country Report on Human Rights Practices 1993 – Zaire (mutinerie du 28 janvier 1993) ; Universalis, chronologies de septembre 1991 et janvier 1993 (117 morts selon le bilan officiel de 1991).",
    beaugrand1997: "Beaugrand, Philippe. Zaïre's Hyperinflation, 1990-96. Document de travail du FMI WP/97/50, 1997 ; séries annuelles du FMI compilées par Thayer Watkins, San José State University.",
    fc1998: "Décret-loi du 17 juin 1998 relatif à la nouvelle unité monétaire, Journal officiel, numéro spécial du 30 juin 1998 (1 franc congolais = 100 000 nouveaux zaïres).",
    imf_ppte: "Fonds monétaire international. Communiqué de presse n° 10/274 : « Le FMI et la Banque mondiale annoncent un allégement de la dette de 12,3 milliards de dollars EU en faveur de la République démocratique du Congo », juillet 2010.",
    sicomines2024: "Reuters / Mining.com. « Chinese companies to invest up to $7 bln in Congo mining infrastructure », janvier 2024 ; Le360 / AFP, « La RDC révise son contrat minier avec la Chine », mars 2024 ; Mediacongo, « Sicomines : l'IGF arrache 7 milliards US aux Chinois », janvier 2024.",
    matata2025: "Agence congolaise de presse. « Bukanga-Lonzo trial: former Prime Minister Matata Ponyo sentenced to ten years of hard labour », 20 mai 2025 ; RTBF, « RDC : l'ancien Premier ministre Matata condamné à 10 ans de travaux forcés », mai 2025.",
    imf2026: "Fonds monétaire international. Communiqué de presse n° 26/227 : achèvement de la 3ᵉ revue de l'accord FEC et de la 2ᵉ revue de l'accord FRD en faveur de la RDC, 26 juin 2026 (croissance réelle : 6,1 % en 2024, 5,6 % en 2025, 5,7 % prévus en 2026).",
    inflation_acp: "Agence congolaise de presse. « RDC : l'inflation en baisse (11,7 %) en 2024 par rapport à 2023 (23,8 %) » ; « RDC : un taux d'inflation record de près de 2 % réalisé en 2025 » (déclaration du gouvernement).",
    fc_allafrica: "AllAfrica / presse congolaise. « Franc congolais : 99,94 % de dépréciation en 28 ans, et maintenant ? », 13 octobre 2026 (1,38 franc pour un dollar en 1998 ; près de 2 882 francs en août 2025).",
    usdrc2025: "Agence internationale de l'énergie. Fiche « DRC-US Strategic Partnership Agreement » (signé le 4 décembre 2025) ; Mongabay, « Scrutiny grows over DRC-US minerals deal », février 2026.",
    wb_pauvrete: "Banque mondiale. Poverty & Equity Brief : République démocratique du Congo, 2024-2025 (environ 73,5 à 74,5 % de la population sous le seuil de 2,15 dollars par jour)."
  };
  Object.keys(refsEco).forEach(function (k) { R[k] = refsEco[k]; });
  var liensEco = {
    nzimbu: "https://www.worldhistory.org/Kingdom_of_Kongo/",
    nikis2017: "https://ideas.repec.org/a/taf/cjssxx/v43y2017i5p895-911.html",
    eic_couronne: "https://en.wikipedia.org/wiki/Abir_Congo_Company",
    arch1906: "https://www.arch.be/docs/catalogues/catalogue_expo_congo_fr.pdf",
    hcb1911: "https://en.wikipedia.org/wiki/Huileries_du_Congo_Belge",
    vanmelkebeke2013: "https://journalbelgianhistory.be/nl/system/files/article_pdf/008_VanMelkebeke_Sven_2013_2_3.pdf",
    plan1949: "https://www.dekamer.be/FLWB/pdf/digidoc/DPS/K3140/K31401922/K31401922.pdf",
    ndele_acp: "https://acp.cd/nation/rdc-la-presidence-salue-la-memoire-du-premier-gouverneur-de-la-banque-centrale/",
    ndele_wiki: "https://en.wikipedia.org/wiki/Albert_Ndele",
    gecamines_wiki: "https://en.wikipedia.org/wiki/G%C3%A9camines",
    zaire_monnaie: "https://en.wikipedia.org/wiki/Zaire_(currency)",
    franc_hist: "https://en.wikipedia.org/wiki/Congolese_franc",
    inga: "https://en.wikipedia.org/wiki/Inga%E2%80%93Shaba_HVDC",
    usgs_zaire: "https://search.library.wisc.edu/digital/AVNGGJGRA3WTF38D/text/ACQKLCFORBBF3Y8T",
    pillages1991: "https://www.refworld.org/reference/annualreport/hrw/1993/en/43417",
    beaugrand1997: "https://www.imf.org/en/publications/wp/issues/2016/12/30/zares-hyperinflation-1990-96-2174",
    fc1998: "https://www.droitcongolais.info/files/662.06.98-Decret-loi-du-17-juin-1998-_Nouvelle-unite-monetaire.pdf",
    imf_ppte: "https://www.imf.org/fr/news/articles/2015/09/14/01/49/pr10274",
    sicomines2024: "https://www.mining.com/web/chinese-companies-to-invest-up-to-7-bln-in-congo-mining-infrastructure/",
    matata2025: "https://acp.cd/anglais/bukanga-lonzo-trial-former-prime-minister-matata-ponyo-sentenced-to-ten-years-of-hard-labour",
    imf2026: "https://www.imf.org/fr/news/articles/2026/06/26/pr26227-drc-imf-completes-3rd-rev-under-ecf-arrangement-2nd-review-under-rsf-arrangement-for-drc",
    inflation_acp: "https://acp.cd/economie/rdc-linflation-en-baisse-117-en-2024-par-rapport-a-2023-238/",
    fc_allafrica: "https://fr.allafrica.com/stories/202610130466.html",
    usdrc2025: "https://www.iea.org/policies/29541-drc-us-strategic-partnership-agreement",
    wb_pauvrete: "https://databankfiles.worldbank.org/public/ddpext_download/poverty/987B9C90-CB9F-4D93-AE8C-750588BF00QA/current/Global_POVEQ_COD.pdf"
  };
  Object.keys(liensEco).forEach(function (k) { RL[k] = liensEco[k]; });

  W.PERSONNAGES.push({ id: "ndele", nom: "Albert Ndele", dates: "1930 – 2023", cat: ["politique"], emoji: "🏦",
    role: "Premier gouverneur de la Banque centrale du Congo (1961-1970)",
    bio: "Nommé le 24 février 1961, à trente ans, à la tête de la toute nouvelle Banque nationale du Congo, il la dirige jusqu'en 1970 : c'est sous sa direction que la Banque émet le zaïre en 1967. Il meurt à Bruxelles le 1ᵉʳ avril 2023, à 92 ans ; la présidence de la République salue sa mémoire.",
    refs: ["ndele_acp", "ndele_wiki"], liens: ["economie"], meconnu: true });

  W.ECONOMIE = {
    cle: "economie", pre: "ec", couleur: "#7B5800", ico: "💰", court: "L'histoire de l'économie",
    parent: ["#/richesses", "Richesses"],
    sur: "Du nzimbu au cobalt · des royaumes à 2026",
    titre: "L'histoire de l'économie du Congo",
    accroche: "Coquillages du roi du Kongo, croix de cuivre du Katanga, caoutchouc rouge, mines de l'Union minière, zaïre, hyperinflation, franc congolais, cobalt des batteries du monde : l'économie raconte qui a profité de nos richesses, et pourquoi un pays si riche compte encore tant de pauvres.",
    tuiles: [["XVᵉ s.", "le nzimbu, monnaie du royaume Kongo"], ["1967", "naissance de la Gécamines et du zaïre"], ["2010", "12,3 milliards de dollars de dette effacés"], ["≈ 3 sur 4", "tonnes de cobalt extraites dans le monde viennent de la RDC"]],
    leconTitre: "nos richesses doivent d'abord nourrir les Congolais",
    lecon: [
      "L'économie, c'est la façon dont un peuple produit, échange et partage ses richesses. Avant la colonisation, nos ancêtres avaient leurs monnaies, leurs marchés et leurs routes de commerce, de l'océan Atlantique à l'océan Indien.",
      "Depuis 1885, la même question revient : qui profite du caoutchouc, du cuivre, du cobalt ? D'abord le roi Léopold II et les sociétés coloniales ; après 1960, trop souvent une petite élite au pouvoir, puis des armées étrangères qui ont pillé l'Est. Le peuple, lui, a payé : travail forcé, pillages, hyperinflation.",
      "Le professeur ne cherche pas un coupable unique : il juge des actes. Un contrat mal négocié, une entreprise ruinée, un détournement établi par un tribunal. Et il rappelle que les Congolais ont toujours su se relever : la « débrouille » d'hier peut devenir l'industrie de demain."
    ],
    enfants: "Avant les billets, au royaume Kongo, on payait avec de petits coquillages appelés nzimbu ! Aujourd'hui, le cobalt de nos mines se trouve dans presque tous les téléphones et les voitures électriques du monde. Le grand défi : que cette richesse construise des écoles, des routes et des hôpitaux pour tous les enfants du Congo.",
    periodes: [
      { id: "avant", ico: "🐚", couleur: "#795548", dates: "Avant 1885", titre: "Avant la colonisation : monnaies, marchés et routes du commerce",
        texte: "Le bassin du Congo n'était pas un monde fermé. Les royaumes contrôlaient des monnaies, taxaient le commerce et échangeaient sel, fer, cuivre, tissus et ivoire sur des milliers de kilomètres. Mais à partir du XVIᵉ siècle, la traite des esclaves saigne les populations.",
        faits: [
          ["Le nzimbu, monnaie du roi du Kongo", "Au royaume Kongo, la monnaie est un petit coquillage, le nzimbu, récolté sur l'île de Luanda. Le roi en contrôle la récolte et la distribution : battre monnaie, c'est déjà exercer le pouvoir.", ["nzimbu", "hilton1985"]],
          ["Les croisettes de cuivre du Katanga", "Le cuivre de la Copperbelt est fondu depuis le Iᵉʳ millénaire et échangé sur de longues distances. Coulé en forme de croix, les « croisettes », il servait probablement de monnaie : on retrouve ces lingots de la dépression de l'Upemba jusqu'à la région du Grand Zimbabwe.", ["nikis2017"]],
          ["Les grands réseaux de la savane", "Les royaumes luba et lunda organisent des réseaux qui relient l'intérieur du continent aux côtes atlantique et indienne : sel, fer, cuivre, ivoire et tissus s'échangent contre des produits venus de l'extérieur.", ["vansina1966"]],
          ["La traite, une saignée", "À partir du XVIᵉ siècle, la traite atlantique déporte des millions d'Africains de la région du Congo et de l'Angola vers les Amériques ; au XIXᵉ siècle, des trafiquants d'ivoire et d'esclaves venus de Zanzibar, comme Tippu Tip, ravagent l'Est. Des régions entières sont ruinées.", ["vansina1990", "ndaywel1998"]],
          ["Msiri, maître du cuivre et des routes", "Au XIXᵉ siècle, Msiri bâtit au Katanga le royaume yeke en contrôlant le cuivre, l'ivoire et les routes vers les deux océans ; sa capitale, Bunkeya, est un grand marché.", ["ndaywel1998"]]
        ], liens: ["kongo-fondation", "afonso", "traite-atlantique", "traite-swahilie", "msiri"] },
      { id: "eic", ico: "🩸", couleur: "#B71C1C", dates: "1885 – 1908", titre: "L'État indépendant du Congo : une économie de pillage",
        texte: "Léopold II gère le Congo comme une entreprise. Les terres dites « vacantes » et leurs produits sont déclarés propriété de l'État ; l'ivoire, puis le caoutchouc, sont arrachés aux villageois par la terreur.",
        faits: [
          ["Les terres « vacantes » confisquées (1891-1892)", "Par une série de décrets, l'État indépendant se déclare propriétaire des terres « vacantes » et de leurs produits : les villageois perdent le droit de vendre librement leur ivoire ou leur caoutchouc.", ["stengers2005", "hochschild1998"]],
          ["Le domaine de la Couronne et les concessions", "Léopold II garde pour lui un immense domaine de la Couronne, d'environ 250 000 km², et confie d'autres territoires à des sociétés concessionnaires comme l'Abir et la Société anversoise, payées en caoutchouc.", ["eic_couronne", "hochschild1998"]],
          ["Le caoutchouc rouge", "Pour remplir les quotas, la Force publique et les agents des sociétés prennent des otages, fouettent à la chicotte, brûlent des villages et coupent des mains. Les profits financent des palais et des monuments en Belgique.", ["morel1906", "casement1904", "hochschild1998"]],
          ["Le chemin de fer Matadi-Léopoldville (1890-1898)", "Pour contourner les chutes du fleuve, la ligne est construite au prix de milliers de vies, celles de travailleurs venus du Congo, d'Afrique de l'Ouest, des Caraïbes et de Chine. Elle sert à exporter l'ivoire et le caoutchouc.", ["vanreybrouck2010", "ndaywel1998"]]
        ], liens: ["eic-naissance", "caoutchouc", "chemin-de-fer", "casement", "reprise-belge"] },
      { id: "colonie", ico: "⛏️", couleur: "#5D4037", dates: "1908 – 1959", titre: "Le Congo belge : mines, plantations et cultures obligatoires",
        texte: "Après 1908, la Belgique construit une économie puissante, mais tournée vers l'exportation et contrôlée par de grandes sociétés belges. Les Congolais fournissent le travail, souvent forcé, sans partager les bénéfices.",
        faits: [
          ["1906 : les trois géants", "La même année naissent l'Union minière du Haut-Katanga (cuivre), la Forminière (diamants du Kasaï) et la Compagnie du chemin de fer du Bas-Congo au Katanga. Avec la Société générale de Belgique, ces sociétés dominent l'économie coloniale.", ["arch1906", "young1965"]],
          ["Les Huileries du Congo belge (1911)", "Le 14 avril 1911, le savonnier britannique William Lever obtient 750 000 hectares de palmeraies, surtout au Kwilu. Le contrat promet le travail libre ; dans la réalité, recruteurs, administration et chefs imposent le travail forcé aux coupeurs de noix de palme.", ["hcb1911"]],
          ["Les cultures obligatoires (1917)", "À partir de 1917, les paysans doivent cultiver le coton, le riz ou d'autres produits imposés, et les vendre à des prix fixés par la colonie.", ["vanmelkebeke2013", "vanreybrouck2010"]],
          ["Les mines passent devant", "Dès les années 1920, les minerais dépassent l'agriculture dans les exportations. Pendant la Seconde Guerre mondiale, le cuivre, le caoutchouc et l'uranium de Shinkolobwe soutiennent l'effort des Alliés.", ["vanmelkebeke2013", "vanreybrouck2010"]],
          ["Le Plan décennal (1949-1959)", "La Belgique lance un plan de dix ans, financé par l'emprunt, pour construire routes, ports, centrales, écoles et hôpitaux. Le Congo des années 1950 devient l'une des colonies les plus industrialisées d'Afrique, mais les postes de direction restent fermés aux Congolais.", ["plan1949", "young1965"]]
        ], liens: ["reprise-belge", "uranium", "saio", "evolues"] },
      { id: "independance", ico: "🏦", couleur: "#2E7D32", dates: "1960 – 1973", titre: "L'indépendance : reprendre la monnaie et les mines",
        texte: "Le Congo indépendant hérite d'une économie riche mais contrôlée de l'extérieur. Il crée sa banque centrale et sa monnaie, et reprend ses mines de cuivre ; mais la sécession du Katanga et de grands projets coûteux pèsent lourd.",
        faits: [
          ["La sécession du Katanga et l'Union minière", "Pendant la sécession katangaise (1960-1963), l'Union minière verse ses impôts au gouvernement sécessionniste de Moïse Tshombe, et non à Léopoldville : le jeune État est privé de sa principale source d'argent.", ["gerardlibois1963", "young1965"]],
          ["Une banque centrale congolaise (1961)", "La Banque nationale du Congo est créée le 23 février 1961 ; le lendemain, Albert Ndele, 30 ans, en devient le gouverneur. Selon l'Agence congolaise de presse, elle n'entre pleinement en activité qu'en 1964.", ["ndele_acp", "ndele_wiki"]],
          ["La Gécamines (1967)", "En 1966, Mobutu exige que l'Union minière installe son siège au Congo. Faute d'accord, l'État reprend ses installations le 1ᵉʳ janvier 1967 : naît la Gécomin, rebaptisée Gécamines en 1971.", ["gecamines_wiki", "youngturner1985"]],
          ["Le zaïre, nouvelle monnaie (1967)", "Le 23 juin 1967, le zaïre remplace le franc : 1 zaïre vaut 1 000 francs, soit environ 2 dollars américains. Il se divise en 100 makuta.", ["zaire_monnaie"]],
          ["Inga et la ligne Inga-Shaba", "Les barrages d'Inga I (1972) et d'Inga II (1982) captent la force du fleuve. La ligne à haute tension Inga-Shaba, longue d'environ 1 700 km et achevée en 1982, coûte quelque 900 millions de dollars ; longtemps utilisée au tiers de sa capacité, elle devient l'un des « éléphants blancs » qui alourdissent la dette.", ["inga"]]
        ], liens: ["independance-30-juin", "katanga", "mobutu-coup", "gecamines", "authenticite"] },
      { id: "zaire", ico: "📉", couleur: "#E65100", dates: "1973 – 1997", titre: "Le Zaïre : zaïrianisation, dette et effondrement",
        texte: "En vingt-cinq ans, une économie prometteuse s'effondre : mesures improvisées, chute du cuivre, endettement, détournements au sommet de l'État, puis pillages et hyperinflation. Les Zaïrois survivent grâce à la « débrouille ».",
        faits: [
          ["La zaïrianisation (30 novembre 1973)", "Commerces, plantations et petites entreprises des étrangers sont confiés à des « acquéreurs » zaïrois, souvent proches du pouvoir et sans expérience. Les stocks sont vendus, les entreprises ferment ; en 1976, le régime doit organiser la « rétrocession ».", ["youngturner1985"]],
          ["La chute du cuivre et la dette", "Au même moment, le prix du cuivre s'effondre (1974-1975). L'État emprunte pour boucler ses budgets et financer ses grands projets ; la dette s'accumule et le pays enchaîne les programmes avec le FMI.", ["youngturner1985", "inga"]],
          ["Une prédation au sommet de l'État", "Les chercheurs décrivent un système où les recettes publiques, notamment celles des mines, sont détournées au profit du chef de l'État et de son entourage : on parle de « kleptocratie ». Mal payés, les fonctionnaires se « débrouillent » à leur tour.", ["youngturner1985", "macgaffey1991"]],
          ["La Gécamines s'écroule (1990-1994)", "Dans les années 1980, la Gécamines produit environ 425 000 à 470 000 tonnes de cuivre par an selon les sources. Le 11 septembre 1990, l'effondrement de la mine souterraine de Kamoto, à Kolwezi, ampute sa production ; en 1994, elle tombe à une trentaine de milliers de tonnes.", ["usgs_zaire", "gecamines_wiki"]],
          ["Les pillages de 1991 et 1993", "Les 23 et 24 septembre 1991, des militaires impayés pillent Kinshasa puis d'autres villes (117 morts selon le bilan officiel). En janvier 1993, une nouvelle mutinerie éclate quand les soldats sont payés avec des billets de 5 millions de zaïres que le Premier ministre Étienne Tshisekedi avait déclarés sans valeur. Commerces et usines sont détruits.", ["pillages1991"]],
          ["L'hyperinflation", "Les prix s'envolent : selon les séries du FMI, l'inflation dépasse 20 000 % sur l'année 1994. En 1993, un nouveau zaïre remplace l'ancien au taux de 1 pour 3 millions.", ["beaugrand1997", "zaire_monnaie"]],
          ["« Article 15 » : l'économie de la débrouille", "Pour survivre, les Zaïrois inventent une immense économie informelle : petit commerce, contrebande, services de toutes sortes, résumée par le fameux « Article 15 : débrouillez-vous ». Une étude publiée en 1991 montre qu'elle fait vivre une grande partie du pays.", ["macgaffey1991"]]
        ], liens: ["zairianisation", "gecamines", "shaba", "cns", "udps"] },
      { id: "guerres", ico: "💎", couleur: "#AD1457", dates: "1997 – 2002", titre: "Le franc congolais et la guerre des ressources",
        texte: "Après la chute de Mobutu, le pays retrouve une monnaie, le franc congolais, mais plonge dans la guerre. Des armées étrangères et les rébellions qu'elles soutiennent exploitent illégalement l'or, les diamants, le coltan et le bois de l'Est.",
        faits: [
          ["Le retour du franc congolais (30 juin 1998)", "Le décret-loi du 17 juin 1998 crée le franc congolais, mis en circulation le 30 juin 1998 : 1 franc vaut 100 000 nouveaux zaïres. À son lancement, un dollar vaut environ 1,38 franc.", ["fc1998", "fc_allafrica"]],
          ["Le pillage de l'Est établi par l'ONU (2001)", "Le Groupe d'experts de l'ONU établit que les armées du Rwanda, de l'Ouganda et du Burundi, avec les rébellions qu'elles soutiennent, exploitent systématiquement l'or, les diamants, le coltan et le bois de l'Est du Congo, et que ce pillage finance la guerre.", ["onu2001"]],
          ["L'Ouganda condamné à réparer (2005 et 2022)", "La Cour internationale de justice juge en 2005 que l'Ouganda doit réparation, notamment pour le pillage des ressources congolaises ; en 2022, elle fixe la somme à 325 millions de dollars, dont 60 millions pour les ressources naturelles.", ["cij2005", "cij2022"]]
        ], liens: ["afdl", "deuxieme-guerre", "pillage", "kabila-ld", "sun-city"] },
      { id: "relance", ico: "🏗️", couleur: "#1565C0", dates: "2002 – 2018", titre: "La relance : code minier, dette effacée, boom du cuivre",
        texte: "La paix revenue dans une grande partie du pays, l'État attire les investisseurs miniers et obtient l'effacement de sa dette. La production de cuivre et de cobalt s'envole, mais des contrats déséquilibrés et la corruption laissent trop peu au Trésor public.",
        faits: [
          ["Le Code minier de 2002", "Préparé avec l'assistance de la Banque mondiale, le Code minier du 11 juillet 2002 ouvre largement les mines aux investisseurs privés, avec des taxes faibles.", ["codeminier"]],
          ["Minerais contre infrastructures : la Sicomines (2008)", "Le Congo cède à des entreprises chinoises des gisements de cuivre et de cobalt en échange de routes, d'hôpitaux et d'autres infrastructures. Après un audit de l'Inspection générale des finances jugeant le pays lésé, un avenant signé en 2024 porte l'engagement d'infrastructures jusqu'à 7 milliards de dollars, au lieu de 3 ; la part congolaise dans la société reste minoritaire.", ["sicomines2024"]],
          ["La dette effacée (juillet 2010)", "Le Congo atteint le point d'achèvement de l'initiative en faveur des pays pauvres très endettés (PPTE) : le FMI et la Banque mondiale annoncent un allègement de 12,3 milliards de dollars, dont 11,1 milliards au titre de l'initiative PPTE.", ["imf_ppte", "ppte2010"]],
          ["Le Code minier révisé (2018)", "La loi du 9 mars 2018 relève les redevances et permet de déclarer certains minerais « substances stratégiques » : le cobalt l'est, avec une redevance plus élevée.", ["codeminier"]],
          ["Le cobalt artisanal et le travail des enfants", "Des milliers de creuseurs travaillent à la main dans des puits dangereux ; en 2016, Amnesty International documente la présence d'enfants dans les mines artisanales de cobalt qui alimentent les batteries du monde entier.", ["amnesty2016"]],
          ["L'argent public en question", "Le parc agro-industriel de Bukanga-Lonzo, lancé en 2014, est abandonné ; le 20 mai 2025, la Cour constitutionnelle condamne l'ancien Premier ministre Augustin Matata Ponyo à dix ans de travaux forcés pour détournement, une décision que sa défense qualifie de politique. En 2021, l'enquête « Congo Hold-up » accuse l'entourage de Joseph Kabila d'avoir détourné des fonds publics par une banque ; les personnes visées contestent.", ["matata2025", "holdup2021"]]
        ], liens: ["constitution-2006", "elections-2006", "m23-2012"] },
      { id: "aujourdhui", ico: "🔋", couleur: "#00838F", dates: "2019 – 2026", titre: "Aujourd'hui : l'âge des batteries et la bataille de la souveraineté",
        texte: "La RDC est devenue indispensable à la transition énergétique mondiale. Elle tente de garder plus de valeur chez elle, de stabiliser sa monnaie et de vendre ses minerais à leur juste prix, pendant que la guerre de l'Est continue de lui voler une partie de ses richesses.",
        faits: [
          ["Premier producteur de cobalt, deuxième de cuivre", "La RDC fournit environ les trois quarts du cobalt extrait dans le monde et, depuis 2023, elle est le deuxième producteur de cuivre, derrière le Chili. Au premier semestre 2026, elle exporte un record de 1,72 million de tonnes de cuivre.", ["usgs2026", "reuters2026cu"]],
          ["Le cobalt sous contrôle (2025)", "Pour faire remonter les prix, l'État suspend les exportations de cobalt le 22 février 2025, puis les remplace le 16 octobre 2025 par des quotas : 87 000 tonnes par an, plus 9 600 tonnes de réserve stratégique.", ["arecoms2025"]],
          ["Croissance et inflation", "Selon le FMI, l'économie croît de 6,1 % en 2024 et d'environ 5,6 % en 2025 ; 5,7 % sont attendus en 2026. L'inflation, de 23,8 % fin 2023, tombe à 11,7 % fin 2024, puis à près de 2 % fin 2025 selon le gouvernement, grâce à la remontée du franc.", ["imf2026", "inflation_acp"]],
          ["Le franc congolais, de 1,38 à près de 2 900 francs pour un dollar", "Lancé à 1,38 franc pour un dollar en 1998, le franc congolais en valait près de 2 882 en août 2025 : il a perdu plus de 99,9 % de sa valeur. Il remonte ensuite nettement à la fin de 2025.", ["fc_allafrica", "inflation_acp"]],
          ["Le partenariat minier avec les États-Unis (4 décembre 2025)", "Signé à Washington le jour des accords avec le Rwanda, il prévoit une réserve d'actifs miniers stratégiques et un droit de premier regard pour les investisseurs américains. Au Congo, des voix demandent que le Parlement, voire le peuple, l'approuve.", ["usdrc2025", "washington2025b"]],
          ["Les minerais de l'Est toujours pillés", "En 2025, les experts de l'ONU établissent que l'AFC/M23, soutenu par l'armée rwandaise, contrôle les mines de coltan de Rubaya et que ce coltan passe en contrebande au Rwanda avant d'être vendu sur les marchés mondiaux.", ["goe2025m"]],
          ["Une richesse encore mal partagée", "Malgré la croissance, la Banque mondiale estime qu'environ trois Congolais sur quatre vivent avec moins de 2,15 dollars par jour (73,5 à 74,5 % selon les estimations de 2023-2024).", ["wb_pauvrete"]]
        ], liens: ["tshisekedi-2019", "ebola-covid", "m23-2025", "actualite-2026"] }
    ],
    figTitre: "Les figures de l'économie congolaise",
    figIntro: "Bâtisseurs, prédateurs, dénonciateurs : on juge des actes. Touchez une carte pour lire son histoire.",
    figures: ["afonso-i", "msiri", "tippu-tip", "leopold-ii", "morel", "casement", "panda-farnana", "tshombe", "ndele", "mobutu", "ld-kabila", "j-kabila", "f-tshisekedi"],
    tables: [
      { id: "monnaies", titre: "🪙 Les monnaies du Congo, d'hier à aujourd'hui", intro: "Chaque monnaie raconte une époque. Quand la monnaie s'effondre, c'est le peuple qui s'appauvrit.",
        cols: ["Époque", "Monnaie", "Ce qu'il faut retenir", "Sources"],
        lignes: [
          ["Royaume Kongo (XVᵉ – XIXᵉ s.)", "Nzimbu (coquillage)", "Récolté sur l'île de Luanda, contrôlé par le roi.", ["nzimbu"]],
          ["Katanga (IIᵉ millénaire – XIXᵉ s.)", "Croisettes de cuivre", "Lingots en forme de croix, probablement utilisés comme monnaie.", ["nikis2017"]],
          ["1887 – 1960", "Franc de l'État indépendant, puis du Congo belge", "Monnaie coloniale, à parité avec le franc belge.", ["franc_hist"]],
          ["1961 – 1967", "Franc congolais", "Émis par la Banque nationale du Congo.", ["franc_hist", "ndele_acp"]],
          ["1967 – 1993", "Zaïre (100 makuta)", "1 zaïre = 1 000 francs, soit environ 2 dollars au départ.", ["zaire_monnaie"]],
          ["1993 – 1998", "Nouveau zaïre", "1 nouveau zaïre = 3 000 000 de zaïres, en pleine hyperinflation.", ["zaire_monnaie", "beaugrand1997"]],
          ["Depuis 1998", "Franc congolais (CDF)", "1 franc = 100 000 nouveaux zaïres ; de 1,38 à près de 2 882 francs pour un dollar entre 1998 et août 2025.", ["fc1998", "fc_allafrica"]]
        ] },
      { id: "cuivre", titre: "📈 Le cuivre, thermomètre de notre économie", intro: "Quand les mines vont bien, l'État a des devises ; quand elles s'écroulent, tout le pays souffre. Les chiffres varient selon les sources : ce sont des ordres de grandeur.",
        cols: ["Année", "Cuivre", "Ce qui se passe", "Sources"],
        lignes: [
          ["1967", "Union minière reprise", "Naissance de la Gécomin, future Gécamines.", ["gecamines_wiki"]],
          ["Années 1980", "≈ 425 000 à 470 000 t par an", "Apogée de la Gécamines, première source de devises du pays.", ["usgs_zaire", "gecamines_wiki"]],
          ["1990", "≈ 339 000 à 376 000 t", "Effondrement de la mine de Kamoto, le 11 septembre.", ["usgs_zaire", "gecamines_wiki"]],
          ["1994", "≈ 30 000 t", "Gécamines presque à l'arrêt : pillages, hyperinflation, absence d'entretien.", ["gecamines_wiki"]],
          ["2023", "2ᵉ producteur mondial", "La RDC dépasse le Pérou, derrière le Chili.", ["usgs2026"]],
          ["1ᵉʳ semestre 2026", "1,72 million t exportées", "Record, porté par Kamoa-Kakula et les mines du Lualaba.", ["reuters2026cu", "iisd2026"]]
        ] }
    ],
    debat: { titre: "⚖️ Le grand débat : pourquoi un pays si riche reste-t-il pauvre ?",
      points: [
        "Le pillage venu de l'extérieur est prouvé : caoutchouc rouge sous Léopold II, bénéfices coloniaux partis en Belgique, pillage de l'Est par des armées étrangères (ONU, 2001 ; Cour internationale de justice, 2005 et 2022).",
        "La mauvaise gouvernance intérieure l'est aussi : zaïrianisation improvisée, détournements au sommet de l'État sous le Zaïre, contrats miniers déséquilibrés, condamnations et enquêtes pour détournement depuis.",
        "L'économie dépend trop des minerais vendus bruts : quand le prix du cuivre chute, tout le pays chute. Raffiner, transformer, fabriquer des batteries sur place : c'est le chantier du siècle.",
        "Le professeur conclut : la « malédiction des ressources » n'est pas une fatalité. Des institutions solides, une justice indépendante, des contrats publiés et une paix durable peuvent faire de notre « scandale géologique » une prospérité partagée."
      ], refs: ["youngturner1985", "onu2001", "cij2022", "sicomines2024"] },
    videos: [["Le caoutchouc rouge de Léopold II", "caoutchouc rouge Léopold II Congo histoire"], ["La zaïrianisation", "zaïrianisation Mobutu 1973 économie"], ["L'histoire de la Gécamines", "Gécamines histoire cuivre Katanga"], ["L'histoire du franc congolais", "histoire franc congolais monnaie RDC"], ["Le cobalt et les batteries", "cobalt RDC batteries Kolwezi"]],
    chips: [["#/richesses", "💎 Les richesses du Congo"], ["#/evenement/zairianisation", "📉 La zaïrianisation"], ["#/evenement/gecamines", "⛏️ La Gécamines"], ["#/evenement/pillage", "💎 Le pillage des ressources"], ["#/partis", "🗳️ L'histoire des partis"]]
  };

  [W.PRESSE, W.EDUCATION, W.SANTE, W.PARTIS, W.ECONOMIE].forEach(function (D) { D.refs = sourcesDe(D); });

  /* ---------------- Questions fréquentes ---------------- */
  W.FAQ.push(
    { q: "Quelle est l'histoire de la presse congolaise ?", k: "histoire presse congolaise journaux journalistes tambours parleurs courrier d afrique voix du congolais elima salongo potentiel radio okapi", r: "Avant la colonisation, les nouvelles passaient par les tambours parleurs, les messagers et les crieurs ; le roi Afonso Iᵉʳ écrivait déjà des lettres en 1526. Sous la colonie paraissent L'Essor du Congo (1928) et Le Courrier d'Afrique (1930), puis La Voix du Congolais (1945-1959), tribune des évolués. Après 1972, la presse sert le parti unique (Elima, Salongo) ; elle renaît en 1990 (Le Potentiel, Le Phare). Radio Okapi naît en 2002 ; des journalistes comme Serge Maheshe et Didace Namujimbo ont été assassinés.", h: "#/presse", refs: ["africamuseum_courrier", "enjeux2007", "okapi2002"] },
    { q: "Qui sont les grandes figures de la presse congolaise ?", k: "grandes figures presse journalistes congolais bolamba mutinga essolomwa jed maheshe namujimbo bujakera", r: "Antoine-Roger Bolamba (La Voix du Congolais), Patrice Lumumba et Joseph Ileo (Conscience africaine) à l'époque coloniale ; Thy-René Essolomwa (Elima) sous le Zaïre ; Modeste Mutinga (Le Potentiel), Polydor Muboyayi (Le Phare) et Kin-Kiey Mulumba (Le Soft) après 1990 ; Donat M'Baya et Tshivis Tshivuadi (Journaliste en danger) ; et les martyrs Franck Ngyke, Serge Maheshe et Didace Namujimbo.", h: "#/presse?p=aujourdhui", refs: ["bolamba_bio", "mutinga_bio", "jed1998"] },
    { q: "Combien de journalistes ont été tués en RDC ?", k: "combien journalistes tues assassines rdc morts presse jed", r: "Selon le rapport de l'association Journaliste en danger (novembre 2025), 15 journalistes ont été tués pendant les 18 ans de présidence de Joseph Kabila et 12 en six ans sous Félix Tshisekedi. Parmi les cas les plus connus : Franck Ngyke (2005), Serge Maheshe (2007) et Didace Namujimbo (2008).", h: "#/presse?p=aujourdhui", refs: ["jed2025"] },
    { q: "Quelle est l'histoire de l'école au Congo ?", k: "histoire ecole education enseignement congo universite lovanium examen d etat gratuite", r: "Avant la colonisation, on apprenait en famille et dans les initiations ; le roi Afonso Iᵉʳ ouvrait des écoles à Mbanza Kongo dès 1516. La colonie confie l'école aux missions (convention de 1906) et n'ouvre l'université qu'en 1954 (Lovanium) : en 1960, le pays compte de 17 à une trentaine de diplômés universitaires. Puis viennent l'Examen d'État (1967), l'UNAZA (1971) et, en 2019, la gratuité du primaire public.", h: "#/education", refs: ["dacb_afonso", "lovanium_hist", "diplomes1960", "fes_gratuite"] },
    { q: "Combien de diplômés universitaires le Congo avait-il en 1960 ?", k: "combien diplomes universitaires 1960 independance licencies", r: "Très peu : de 17 à une trentaine selon les sources, et presque aucun médecin ni avocat congolais. La première université du pays, Lovanium, n'avait ouvert qu'en 1954 et remis ses premiers diplômes en 1958.", h: "#/education?p=colonie", refs: ["diplomes1960", "lovanium_hist"] },
    { q: "Quelle est l'histoire de la santé au Congo ?", k: "histoire sante medecine congo guerisseurs maladie du sommeil ebola muyembe mukwege paludisme", r: "Avant la colonisation, les nganga soignaient par les plantes et les rites. Sous la colonie, la maladie du sommeil ravage le pays ; le Foréami (1930) porte des soins dans les campagnes. En 1976, Ebola est découvert à Yambuku, avec le Pr Muyembe ; en 2018-2020, l'INRB contribue à prouver l'efficacité du traitement mAb114. Le Dr Mukwege reçoit le prix Nobel de la paix en 2018. Le paludisme reste le premier tueur.", h: "#/sante", refs: ["lyons1992", "foreami", "ebola_cdc", "wmr2024"] },
    { q: "Le sida vient-il du Congo ?", k: "sida vih origine congo kinshasa vient d ou", r: "Les plus anciens échantillons connus du VIH-1 ont été prélevés à Kinshasa en 1959 et 1960, et les chercheurs pensent que la pandémie s'est d'abord répandue à partir de Léopoldville, où le virus était arrivé par le fleuve après être passé du chimpanzé à l'homme plus au nord-ouest. Le virus s'est diffusé sans que personne ne le sache, avec les villes et les routes de la colonisation : le Congo n'en est pas « coupable », il en a été l'une des premières victimes.", h: "#/sante?p=colonie", refs: ["hiv_kinshasa", "pepin2011"] },
    { q: "Quelle est l'histoire des partis politiques au Congo ?", k: "histoire partis politiques congo mnc abako conakat mpr udps pprd union sacree multipartisme", r: "Avant la colonisation, les royaumes avaient des conseils et des contre-pouvoirs, mais pas de partis. La colonie interdit la politique aux Congolais ; les partis naissent entre 1956 et 1960 (ABAKO, MNC, CONAKAT, PSA). Mobutu impose le MPR, parti unique puis parti-État (1967-1990) ; l'UDPS naît en 1982. Le multipartisme revient le 24 avril 1990 ; après les guerres, PPRD, MLC et UDPS dominent, puis l'Union sacrée de Félix Tshisekedi (2020). Le 30 octobre 2026, le Conseil d'État dissout le PPRD.", h: "#/partis", refs: ["young1965", "nsele1967", "pprd2026"] },
    { q: "Qui a gagné les élections de 1960 ?", k: "elections 1960 gagne resultats mnc lumumba sieges", r: "Le MNC-Lumumba est arrivé en tête des élections de mai 1960 (33 sièges sur 137 à la Chambre selon le décompte le plus courant), devant le PSA (13) et l'ABAKO (12), sans majorité absolue. Lumumba est devenu Premier ministre et Kasa-Vubu président.", h: "#/partis?p=naissance", refs: ["elections1960"] },
    { q: "Le PPRD existe-t-il encore ?", k: "pprd existe encore dissous dissolution conseil d etat kabila parti", r: "Non. Le 30 octobre 2026, saisi par le ministère de l'Intérieur, le Conseil d'État a prononcé la dissolution du PPRD, le parti fondé par Joseph Kabila en 2002, en retenant la participation de cadres à une entreprise insurrectionnelle et les liens attribués à Joseph Kabila avec le FRN. Des critiques jugent la décision illégale et arbitraire.", h: "#/partis?p=aujourdhui", refs: ["pprd2026"] }
  );

  W.FAQ.push(
    { q: "Quelle est l'histoire de l'économie de la RDC ?", k: "histoire economie rdc congo zaire monnaie mines cuivre cobalt economique", r: "Avant 1885, des monnaies comme le nzimbu du Kongo et les croisettes de cuivre du Katanga ; sous Léopold II, l'économie de pillage du caoutchouc rouge ; au Congo belge, les mines, les plantations et les cultures obligatoires ; après 1960, la banque centrale, la reprise des mines (Gécamines, 1967) et le zaïre ; puis la zaïrianisation, la dette, les pillages et l'hyperinflation ; enfin le franc congolais (1998), l'effacement de la dette (2010) et le boom du cuivre et du cobalt.", h: "#/economie", refs: ["youngturner1985", "imf_ppte"] },
    { q: "Qu'est-ce que la zaïrianisation ?", k: "zairianisation 1973 mobutu acquereurs retrocession commerces etrangers", r: "Annoncée le 30 novembre 1973, la zaïrianisation confie les commerces, plantations et petites entreprises des étrangers à des Zaïrois, souvent proches du pouvoir et sans expérience. Elle provoque fermetures, pénuries et inflation ; en 1976, le régime organise la « rétrocession ».", h: "#/economie?p=zaire", refs: ["youngturner1985"] },
    { q: "Pourquoi la RDC est-elle pauvre alors qu'elle est si riche ?", k: "pourquoi pauvre riche paradoxe scandale geologique malediction ressources pauvrete", r: "Plusieurs causes se cumulent : une économie coloniale tournée vers l'exportation au profit de sociétés étrangères, les détournements et la mauvaise gestion sous le Zaïre, les guerres et le pillage de l'Est par des armées étrangères et des groupes armés, des contrats miniers déséquilibrés et des minerais vendus bruts. Selon la Banque mondiale, environ trois Congolais sur quatre vivent encore avec moins de 2,15 dollars par jour.", h: "#/economie", refs: ["youngturner1985", "onu2001", "wb_pauvrete"] },
    { q: "Quelles monnaies le Congo a-t-il connues ?", k: "monnaies histoire nzimbu croisette franc zaire nouveau zaire franc congolais makuta", r: "Le nzimbu (coquillages) au royaume Kongo et les croisettes de cuivre au Katanga ; le franc de l'État indépendant puis du Congo belge ; le franc congolais de 1961 ; le zaïre en 1967 ; le nouveau zaïre en 1993 ; et de nouveau le franc congolais depuis le 30 juin 1998.", h: "#/economie?p=monnaies", refs: ["nzimbu", "zaire_monnaie", "fc1998"] },
    { q: "Qu'est-ce que l'initiative PPTE pour la RDC ?", k: "ppte dette effacee 2010 point achevement fmi banque mondiale allegement", r: "En juillet 2010, la RDC a atteint le point d'achèvement de l'initiative en faveur des pays pauvres très endettés (PPTE) : le FMI et la Banque mondiale ont annoncé un allègement de sa dette de 12,3 milliards de dollars.", h: "#/economie?p=relance", refs: ["imf_ppte"] },
    { q: "Qu'est-ce que le contrat Sicomines ?", k: "sicomines chine contrat minier infrastructures 2008 2024 avenant igf", r: "Signé en 2008, ce contrat échange des gisements de cuivre et de cobalt contre des infrastructures construites par des entreprises chinoises. Après un audit de l'Inspection générale des finances jugeant le Congo lésé, un avenant de 2024 porte l'engagement d'infrastructures jusqu'à 7 milliards de dollars, au lieu de 3.", h: "#/economie?p=relance", refs: ["sicomines2024"] }
  );

  /* Liens depuis les histoires existantes vers les nouvelles rubriques */
  var versRubriques = {
    evolues: ["presse", "education", "partis"], manifestes: ["presse", "partis"], "lumumba-mnc": ["partis", "presse"], "emeutes-1959": ["partis"],
    "table-ronde": ["partis"], "independance-30-juin": ["partis", "presse"], authenticite: ["presse", "education"], udps: ["partis"], cns: ["partis", "presse"],
    "mobutu-coup": ["partis"], "elections-2006": ["partis"], "tshisekedi-2019": ["partis", "education"], "frn-2026": ["partis"],
    "ebola-covid": ["sante"], mukwege: ["sante"], afonso: ["education", "presse"], kimbangu: ["partis"], caoutchouc: ["sante"]
  };
  (W.EVENEMENTS || []).forEach(function (e) {
    (versRubriques[e.id] || []).forEach(function (r) { if (e.liens.indexOf(r) < 0) e.liens.push(r); });
    if (["traite-atlantique", "traite-swahilie", "msiri", "caoutchouc", "chemin-de-fer", "uranium", "katanga", "gecamines", "zairianisation", "pillage", "actualite-2026"].indexOf(e.id) >= 0 && e.liens.indexOf("economie") < 0) e.liens.push("economie");
  });
})(window);
