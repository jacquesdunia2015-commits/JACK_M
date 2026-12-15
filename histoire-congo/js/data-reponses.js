/* ==========================================================================
   PREUVES ET RÉPONSES
   1. Qui sont les victimes ? (rapport Mapping, classement par groupe)
   2. Les lois sur la nationalité (1972, 1981, 2004) : extraits officiels
   3. Les Wazalendo : pourquoi des jeunes ont pris les armes, carte par territoire
   4. La base de questions-réponses (« Pose ta question »)
   Règle : chaque chiffre et chaque nom vient d'une source citée. Les extraits
   de lois entre guillemets sont recopiés mot pour mot des textes publiés.
   Chargé après data-richesses.js.
   ========================================================================== */
(function (W) {
  var R = W.REFERENCES, RL = W.REFERENCES_LIENS;

  var refs = {
    loi1972: "République du Zaïre. Loi n° 72-002 du 5 janvier 1972 relative à la nationalité zaïroise (exposé des motifs et texte intégral, signé J.D. Mobutu), reproduite par droitcongolais.info.",
    loi1981: "République du Zaïre. Loi n° 81-002 du 29 juin 1981 sur la nationalité zaïroise, avec son exposé des motifs, publiée par le HCR (Refworld) ; notice ecoi.net n° 1122359.",
    loi2004: "République démocratique du Congo. Loi n° 04/024 du 12 novembre 2004 relative à la nationalité congolaise (exposé des motifs, art. 6 et 52), signée Joseph Kabila.",
    goe2024rdf: "Groupe d'experts de l'ONU sur la RDC. Rapport final, S/2024/432, 4 juin 2024, par. 43 (3 000 à 4 000 soldats de la RDF au Nord-Kivu) et par. 99-108 (enlèvement et recrutement d'enfants par le M23 et la RDF, y compris dans des camps de réfugiés au Rwanda).",
    goe2025m: "Groupe d'experts de l'ONU sur la RDC. Rapport final, S/2025/446, 2025, par. 109-110 (mines de Rubaya contrôlées par l'AFC/M23 ; coltan passé en contrebande au Rwanda).",
    goe2024w: "Groupe d'experts de l'ONU sur la RDC. Rapport final, S/2024/432, 4 juin 2024, par. 20-21 (ADF), 60-69 (Wazalendo et VDP), 109-110 (enfants).",
    goe2025w: "Groupe d'experts de l'ONU sur la RDC. Rapport final, S/2025/446, 3 juillet 2025, par. 65-69 (Nord-Kivu) et 169-177 (Sud-Kivu, Uvira, hauts plateaux).",
    tshisekedi2022: "Tshisekedi, Félix. Adresse à la Nation suite à la situation sécuritaire de l'Est, 3 novembre 2022 (Présidence de la RDC) ; comptes rendus VOA Afrique et Africanews, 4 novembre 2022.",
    rad2023: "Loi n° 23/014 du 22 mai 2023 instituant la Réserve armée de la défense ; vote de l'Assemblée nationale du 20 avril 2023 (384 voix pour sur 384 votants), actualite.cd ; adoption au Sénat, ACP, mai 2023.",
    rad2023d: "Actualite.cd. « RDC : le gouvernement adopte le projet de décret relatif à la mise en œuvre de la loi » sur la Réserve armée de la défense, 3 septembre 2023.",
    hrw2022p: "Human Rights Watch. « RD Congo : des unités de l'armée ont collaboré avec des groupes armés responsables d'abus », 18 octobre 2022.",
    kishishe2022: "BCNUDH et MONUSCO. Enquête sur les tueries de Kishishe et Bambo (bilan révisé : au moins 171 civils), décembre 2022 – février 2023 ; Human Rights Watch, « RD Congo : atrocités commises par les rebelles du M23 soutenus par le Rwanda », 6 février 2023.",
    ucdp_rm: "Uppsala Conflict Data Program (UCDP). Fiche « Raia Mutomboki » : milice d'autodéfense fondée en 2005 dans le territoire de Shabunda en réaction aux massacres des FDLR.",
    rvi2013rm: "Stearns, Jason et al. Raia Mutomboki : le processus de paix manqué en RDC et la naissance d'une franchise armée. Rift Valley Institute, projet Usalama, 2013.",
    vlassenroot2002b: "Vlassenroot, Koen. « Violence et constitution de milices dans l'est du Congo : le cas des Maï-Maï ». L'Afrique des Grands Lacs, Annuaire 2001-2002, Université d'Anvers.",
    crgwaz: "Congo Research Group et Ebuteli. The Wazalendo Phenomenon and the Outsourcing of Warfare. Center on International Cooperation (NYU).",
    cic2025f: "Center on International Cooperation (NYU). Fighting Fire with Fire in Eastern Congo, mai 2025.",
    acp2025r: "ACP. « Sud-Kivu : mise en terre du corps du général Rukumeta à Uvira », juin 2025 ; ACP, « Sud-Kivu : les Wazalendo se retirent de la collecte des taxes à Uvira », juillet 2025.",
    hrw2025sk: "Human Rights Watch. « RD Congo : des milices et l'armée menacent des civils au Sud-Kivu », 15 septembre 2025.",
    lubero2026: "AllAfrica / Radio Okapi. « Exactions des combattants Wazalendo à Lubero : la société civile lance un cri d'alarme », mai 2026 ; « Les divisions au sein du mouvement d'autodéfense Wazalendo aggravent l'insécurité », avril 2026.",
    adf2025: "Al Jazeera, d'après l'ONU. « ISIL-backed rebels killed at least 52 people in eastern DR Congo », 18 août 2025.",
    hrw2026adf: "Human Rights Watch. « RD Congo : vague de meurtres perpétrés par un groupe armé islamiste », 2 décembre 2026.",
    kasai2017: "Église catholique (nonciature apostolique) : 3 383 morts dans le Grand Kasaï du 13 octobre 2016 au 17 juin 2017 ; AFP, 20 juin 2017 ; OCHA (ReliefWeb).",
    goma2025: "ONU (OCHA et OMS). Bilan des combats pour Goma, fin janvier – début février 2025 : près de 3 000 corps recensés ; comptes rendus de presse, février 2025."
  };
  Object.keys(refs).forEach(function (k) { R[k] = refs[k]; });
  RL.loi1972 = "https://www.droitcongolais.info/EN/files/Loi-n--1972-002-du-5-janvier-1972-relative-a-la-nationalite-zairoise.pdf";
  RL.loi1981 = "https://www.refworld.org/docid/3ae6b5b4c.html";
  RL.loi2004 = "https://www.droitcongolais.info/EN/files/112.11.04-Loi-du-12-novembre-2004-sur-la-nationalite--04-024-.pdf";
  RL.goe2024w = "https://digitallibrary.un.org/record/4053693/files/S_2024_432-FR.pdf";
  RL.goe2024rdf = RL.goe2024w;
  RL.goe2025m = "https://digitallibrary.un.org/record/4085466/files/S_2025_446-FR.pdf";
  RL.goe2025w = "https://digitallibrary.un.org/record/4085466/files/S_2025_446-FR.pdf";
  RL.tshisekedi2022 = "https://www.africanews.com/2022/11/04/drc-tshisekedi-calls-on-youth-to-mobilise-against-m23/";
  RL.rad2023 = "https://actualite.cd/2023/04/21/rdc-lassemblee-nationale-adopte-le-projet-de-loi-instituant-la-reserve-armee-de-la";
  RL.rad2023d = "https://actualite.cd/2023/09/03/rdc-le-gouvernement-adopte-le-projet-de-decret-relatif-la-mise-en-oeuvre-de-la-loi";
  RL.hrw2022p = "https://www.hrw.org/fr/news/2022/10/18/rd-congo-des-unites-de-larmee-ont-collabore-avec-des-groupes-armes-responsables";
  RL.kishishe2022 = "https://www.hrw.org/news/2023/02/06/dr-congo-atrocities-rwanda-backed-m23-rebels";
  RL.ucdp_rm = "https://ucdp.uu.se/actor/1199";
  RL.vlassenroot2002b = "https://medialibrary.uantwerpen.be/oldcontent/container2143/files/Publications/Annuaire/2001-2002/06-Vlassenroot.pdf";
  RL.crgwaz = "https://cic.nyu.edu/resources/the-wazalendo-phenomenon-and-the-outsourcing-of-warfare/";
  RL.cic2025f = "https://cic.nyu.edu/wp-content/uploads/2025/05/Fighting-Fire-with-Fire-in-Eastern-Congo-2025.pdf";
  RL.acp2025r = "https://acp.cd/province/sud-kivu-mis-en-terre-du-corps-du-general-rukumeta-a-uvira/";
  RL.hrw2025sk = "https://www.hrw.org/fr/news/2025/09/15/rd-congo-des-milices-et-larmee-menacent-des-civils-au-sud-kivu";
  RL.lubero2026 = "https://fr.allafrica.com/stories/202605060229.html";
  RL.adf2025 = "https://www.aljazeera.com/news/2025/8/18/isil-backed-rebels-killed-at-least-52-people-in-eastern-dr-congo-un-says";
  RL.hrw2026adf = "https://www.hrw.org/fr/news/2026/12/02/rd-congo-vague-de-meurtres-perpetres-par-un-groupe-arme-islamiste";
  RL.kasai2017 = "https://medias24.com/agence-presse/rd-congo-3-000-morts-en-huit-mois-dans-les-violences-au-kasai/";

  /* ------------------------------------------------------------------
     1. QUI SONT LES VICTIMES ? Les 57 massacres de la carte Mapping,
     classés selon la communauté des victimes indiquée par le rapport.
     ------------------------------------------------------------------ */
  W.MAPPING.groupes = [
    { id: "refugies", nom: "Réfugiés rwandais et burundais (surtout hutu)", couleur: "#6A1B9A",
      sites: ["itara-1996", "luberizi-1996", "rushima-1996", "kibumba-1996", "ndunda-1996", "ngendo-1996", "mugunga-1996", "chimanga-1996", "ruzia-1996", "shabunda-1997", "kigulube-1997", "tingi-1997", "wanie-1997", "pangi-1997", "kasese-1997", "boende-1997", "mbandaka-1997"],
      note: "Des réfugiés pourchassés sur 1 500 km, de Bukavu à Mbandaka, par l'AFDL et l'armée rwandaise (1996-1997)." },
    { id: "hutu-congolais", nom: "Congolais hutu (Banyarwanda hutu du Nord-Kivu)", couleur: "#8D6E63",
      sites: ["ntoto-1993", "kabaraza-1996", "kinigi-1996", "bambu-1996", "kausa-1996", "bukombo-1996"],
      note: "Des Congolais rwandophones hutu, tués à Ntoto en 1993 puis par l'AFDL et l'APR en 1996." },
    { id: "autres", nom: "Villageois et citadins congolais des Kivu, du Maniema, de la Tshopo, du Katanga et d'ailleurs", couleur: "#C62828",
      sites: ["katanga-1992", "kibirizi-1996", "lemera-1996", "bukavu-1996", "rugari-1996", "katoyi-1996", "nyakariba-1996", "chanzerwa-1997", "kitona-1998", "kasika-1998", "makobola-1998", "kamituga-1999", "tubundu-1999", "mwenga-1999", "kasongo-viols", "katogota-2000", "kisangani-2000", "beni-adf-2000", "miba-2001", "kisangani-2002", "kailo-2002", "ankoro-2002"],
      note: "Bashi, Bembe, Bafuliiru, Barega, Bahunde, Nande, Kasaïens, habitants de Kisangani… : la grande majorité des victimes congolaises." },
    { id: "ituri", nom: "Communautés de l'Ituri (Hema, Lendu, Bira, Nande, Bambuti)", couleur: "#00695C",
      sites: ["nyakunde-2002", "bandikado-2002", "zumbe-2002", "mambasa-2002", "bogoro-2003", "kilo-2003", "drodro-2003", "tchomia-2003"],
      note: "Les massacres interethniques de l'Ituri, attisés par les armées ougandaise et rwandaise (1999-2003)." },
    { id: "tutsi", nom: "Tutsi congolais et Banyamulenge", couleur: "#F9A825",
      sites: ["baraka-1996", "kinshasa-1998", "vyura-1998", "kalima-1998"],
      note: "Eux aussi ont été tués : Baraka (1996), Kalima et Vyura (1998), chasse aux Tutsi à Kinshasa (1998). Ces crimes sont tout aussi graves." }
  ];

  /* Grands massacres après 2003, pour compléter la preuve. */
  W.AUTRES_MASSACRES = [
    ["Mars 2005", "Kyoka (Wakabango I, Shabunda)", "12", "Villageois de Shabunda", "FDLR", "ucdp_rm"],
    ["13 août 2004", "Camp de Gatumba (au Burundi, près d'Uvira)", "≥ 152", "Réfugiés banyamulenge", "Rebelles burundais des FNL (revendiqué)", "hrw2004"],
    ["Janvier 2010", "Nduma (nord de Shabunda)", "36", "Villageois de Shabunda", "FDLR", "rvi2013rm"],
    ["Oct. 2016 – juin 2017", "Grand Kasaï (Kamuina Nsapu)", "3 383", "Habitants du Kasaï (Luba et autres)", "Milices et forces de sécurité", "kasai2017"],
    ["29 nov. – 1ᵉʳ déc. 2022", "Kishishe et Bambo (Rutshuru)", "≥ 171", "Villageois du Bwito", "M23", "kishishe2022"],
    ["Janv. – févr. 2025", "Goma et environs", "≈ 3 000", "Habitants de Goma, soldats, déplacés", "Combats AFC/M23-RDF contre FARDC et alliés", "goma2025"],
    ["9 – 16 août 2025", "Beni et Lubero", "≥ 52", "Villageois nande", "ADF (groupe lié à l'État islamique)", "adf2025"]
  ];

  /* ------------------------------------------------------------------
     2. LES LOIS SUR LA NATIONALITÉ : les preuves écrites
     ------------------------------------------------------------------ */
  W.NATIONALITE = {
    lois: [
      { id: "l1972", annee: "1972", couleur: "#2E7D32", icone: "🟢", titre: "Loi n° 72-002 du 5 janvier 1972 relative à la nationalité zaïroise",
        signe: "Fait à Kinshasa, le 5 janvier 1972 — J.D. MOBUTU, Général de Corps d'Armée",
        effet: "Elle DONNE collectivement la nationalité zaïroise aux personnes originaires du Ruanda-Urundi installées au Kivu avant le 1ᵉʳ janvier 1950.",
        extraits: [
          ["Exposé des motifs (dernier paragraphe)", "Enfin, conformément à la décision du bureau Politique, cette loi attribue aussi la nationalité zaïroise, aux originaires de Rwanda-Urundi établis dans la province du Kivu avant le premier janvier 1950, à la suite d'une décision de l'autorité coloniale, et qui ont continué à résider depuis lors dans la République du Zaïre jusqu'à l'entrée en vigueur de la présente loi."],
          ["Article 1, alinéa 2", "Sont zaïrois au terme de l'article 5 de la Constitution à la date du 30 juin 1960, toutes les personnes dont un des ascendants est ou a été membre d'une des tribus établies sur le territoire de la République du Zaïre dans ses limites du 15 novembre 1908 et telles que modifiées par les conventions ultérieures."],
          ["Article 15 (titre : « Des originaires du Ruanda-Urundi établis dans la province du Kivu »)", "Les personnes originaires du Ruanda-Urundi qui étaient établies dans la province du Kivu avant le 1er janvier 1950 et qui ont continué à résider depuis lors dans la République du Zaïre jusqu'à l'entrée en vigueur de la présente loi ont acquis la nationalité zaïroise à la date du 30 juin 1960."]
        ],
        source: "loi1972", pdf: "https://www.droitcongolais.info/EN/files/Loi-n--1972-002-du-5-janvier-1972-relative-a-la-nationalite-zairoise.pdf" },
      { id: "l1981", annee: "1981", couleur: "#C62828", icone: "🔴", titre: "Loi n° 81-002 du 29 juin 1981 sur la nationalité zaïroise",
        signe: "Promulguée par le président Mobutu Sese Seko",
        effet: "Elle ABROGE la loi de 1972 et ANNULE son article 15 : la nationalité n'est plus donnée collectivement, mais seulement sur demande individuelle. La référence historique recule de 1908 à 1885.",
        extraits: [
          ["Exposé des motifs (passage publié par le HCR sur Refworld)", "[La présente loi abroge la loi n° 72-002 du 5 janvier 1972 et] annule expressément l'article 15 de ladite loi qui accordait collectivement la nationalité zaïroise à certains groupes d'étrangers."],
          ["Principe retenu (texte publié par le HCR)", "… la nationalité zaïroise est accordée sur demande individuelle."],
          ["Article 4 (résumé fidèle — lire le texte intégral sur Refworld)", "Est zaïrois d'origine celui dont un des ascendants est ou a été membre d'une des tribus établies sur le territoire du Zaïre dans ses limites du 1er août 1885 (et non plus du 15 novembre 1908, comme en 1972)."]
        ],
        prudence: "Les mots entre crochets sont un résumé du professeur ; le reste est recopié du texte publié par le HCR. Le texte intégral (exposé des motifs et 52 articles environ) se lit sur Refworld, la base juridique officielle du Haut-Commissariat des Nations unies pour les réfugiés.",
        source: "loi1981", pdf: "https://www.refworld.org/docid/3ae6b5b4c.html", notice: "https://www.ecoi.net/en/document/1122359.html" },
      { id: "l2004", annee: "2004", couleur: "#1565C0", icone: "🔵", titre: "Loi n° 04/024 du 12 novembre 2004 relative à la nationalité congolaise",
        signe: "Fait à Kinshasa — Joseph KABILA",
        effet: "Après le Dialogue inter-congolais de Sun City, elle tourne la page : est Congolais d'origine toute personne appartenant aux groupes ethniques présents au Congo à l'indépendance (30 juin 1960).",
        extraits: [
          ["Exposé des motifs (1er paragraphe)", "La présente loi a pour but de répondre d'une part aux prescrits de l'article 14, alinéa 3 de la Constitution de la transition et d'autre part aux critiques pertinentes formulées par les délégués aux assises du Dialogue Inter-Congolais contre la législation congolaise en matière de nationalité, spécialement l'Ordonnance-Loi n° 71-002 du 28 mars 1971, la Loi n° 72-002 du 05 janvier 1972 dans son article 15 et le Décret-Loi n° 197 du 29 janvier 1999 modifiant et complétant la Loi n° 81-002 du 29 juin 1981."],
          ["Article 6", "Est Congolais d'origine, toute personne appartenant aux groupes ethniques et nationalités dont les personnes et le territoire constituaient ce qui est devenu le Congo (présentement la République Démocratique du Congo) à l'indépendance."],
          ["Article 52", "Toutes les dispositions antérieures relatives à la nationalité, notamment, le Décret-Loi n° 197 du 29 janvier 1999 modifiant et complétant la Loi n° 81-002 du 29 juin 1981 sur la nationalité congolaise sont abrogées."]
        ],
        source: "loi2004", pdf: "https://www.droitcongolais.info/EN/files/112.11.04-Loi-du-12-novembre-2004-sur-la-nationalite--04-024-.pdf" }
    ],
    lecon: [
      "1972 : la loi DONNE la nationalité, en bloc, aux originaires du Ruanda-Urundi installés au Kivu avant 1950 (article 15).",
      "1981 : la loi REPREND : elle annule l'article 15 et exige une demande individuelle. Des centaines de milliers de personnes ne savent plus si elles sont congolaises.",
      "1995 : le Parlement de transition (HCR-PT) demande le départ des « réfugiés » banyarwanda, y compris des Banyamulenge.",
      "2004 et 2006 : la loi et la Constitution (article 10) fixent une règle claire : appartenir à un groupe ethnique présent au Congo en 1960.",
      "La leçon du professeur : une loi sur la nationalité qui change trois fois en trente ans fabrique de la peur. La peur a été exploitée par des politiciens et des armées étrangères. Une règle claire, appliquée à tous et contrôlée par les tribunaux, protège à la fois la souveraineté du Congo et les droits de chaque citoyen."
    ]
  };

  /* ------------------------------------------------------------------
     3. LES WAZALENDO : pourquoi des jeunes ont pris les armes
     ------------------------------------------------------------------ */
  W.WAZALENDO = {
    chaine: [
      ["1996 – 1997", "Kivu", "Première guerre : le rapport Mapping documente des centaines de massacres. À Rugari (Rutshuru), environ 800 villageois ; à Bukavu, environ 450 habitants ; à Kausa (Masisi), environ 460 personnes.", "mapping_fr"],
      ["24 août 1998", "Kasika (Mwenga)", "Environ 1 000 villageois tués, dont le mwami (roi) de Kasika, sa famille, des prêtres et des religieuses, par les troupes du RCD-Goma et de l'armée rwandaise. Les groupes maï-maï de Padiri et Dunia grossissent.", "mapping_fr"],
      ["30 déc. 1998 – 2 janv. 1999", "Makobola (Fizi)", "Plus de 800 villageois tués par le RCD-Goma et ses alliés rwandais et burundais.", "mapping_fr"],
      ["Mars 2005", "Kyoka (Shabunda)", "Les FDLR tuent 12 civils à la machette. Le pasteur Jean Musumbu fonde les Raïa Mutomboki, « les citoyens en colère » : une autodéfense née d'un massacre.", "ucdp_rm"],
      ["Janvier 2010", "Nduma (Shabunda)", "Les FDLR tuent 36 personnes : les Raïa Mutomboki s'étendent dans tout le territoire.", "rvi2013rm"],
      ["Depuis 2014", "Beni, Lubero, Ituri", "Les massacres des ADF font des milliers de morts ; des groupes locaux s'arment au nom de l'autodéfense, comme le note l'ONU.", "goe2024w"],
      ["Mai 2022", "Pinga (Walikale)", "Face au retour du M23 soutenu par le Rwanda, des chefs de groupes armés congolais, parfois rivaux, signent un pacte de non-agression et forment une coalition « patriotique » pour combattre aux côtés de l'armée.", "hrw2022p"],
      ["29 nov. – 1ᵉʳ déc. 2022", "Kishishe et Bambo (Rutshuru)", "Le M23 exécute au moins 171 civils, selon l'ONU. Des milliers de jeunes du Petit Nord rejoignent les Wazalendo.", "kishishe2022"],
      ["Janvier – février 2025", "Goma, Bukavu", "Prise de Goma (près de 3 000 corps recensés par l'ONU) puis de Bukavu par l'AFC/M23 et l'armée rwandaise. Les Wazalendo poursuivent le combat par le harcèlement.", "goe2025w"]
    ],
    declarations: [
      { qui: "Félix Tshisekedi, président de la République", quand: "3 novembre 2022", ou: "Adresse à la Nation, à la télévision nationale (RTNC)",
        quoi: "Il appelle les jeunes à s'organiser en « groupes de vigilance » pour soutenir l'armée et à s'enrôler en masse ; il ordonne d'accélérer l'ouverture de centres de recrutement dans les 26 provinces ; il accuse le Rwanda de vouloir s'approprier les minerais congolais ; et il met en garde contre toute stigmatisation des communautés rwandophones.",
        refs: ["tshisekedi2022"], yt: "Tshisekedi adresse à la nation 3 novembre 2022 groupes de vigilance" },
      { qui: "Assemblée nationale et Sénat", quand: "20 avril et mai 2023", ou: "Parlement, Kinshasa",
        quoi: "Les députés adoptent la loi instituant la Réserve armée de la défense par 384 voix sur 384 votants : aucun vote contre, aucune abstention. Les volontaires civils peuvent y être intégrés. La loi est promulguée le 22 mai 2023 (n° 23/014), et le gouvernement adopte son décret d'application le 3 septembre 2023.",
        refs: ["rad2023", "rad2023d"], yt: "loi réserve armée de la défense RDC Assemblée nationale 2023" },
      { qui: "Le gouvernement et la présidence", quand: "Septembre 2023 – avril 2024", ou: "Goma et Kinshasa",
        quoi: "Le gouvernement choisit des membres des groupes wazalendo du Nord-Kivu pour former les Volontaires pour la défense de la patrie (VDP). Le 8 avril 2024, 48 chefs de groupes armés du Sud-Kivu, du Nord-Kivu et de l'Ituri sont reçus à Kinshasa à la demande de la présidence. Des officiers et des représentants du gouvernement qualifient le recours aux VDP de « mal nécessaire ».",
        refs: ["goe2024w"], yt: "VDP Wazalendo Kinshasa avril 2024" },
      { qui: "Guy Kabombo, ministre de la Défense, et le général Padiri", quand: "Début avril 2025", ou: "Uvira (Sud-Kivu)",
        quoi: "Venus apaiser les Wazalendo d'Uvira, qui se plaignent du manque de soutien et de logistique, le ministre annonce que tous les dirigeants wazalendo seront placés sous l'autorité de la Réserve armée de la défense (RAD).",
        refs: ["goe2025w"], yt: "Guy Kabombo Uvira Wazalendo 2025" }
    ],
    chiffres: [["30 ans", "de guerres à l'Est depuis 1993-1996"], ["617", "crimes graves documentés par le rapport Mapping (1993-2003)"], ["≥ 171", "civils exécutés à Kishishe et Bambo en 2022 (ONU)"], ["3 000 à 4 000", "soldats de l'armée rwandaise au Nord-Kivu en 2024 (ONU)"], ["384 / 384", "députés pour la loi sur la Réserve armée (2023)"], ["48", "chefs wazalendo reçus à Kinshasa le 8 avril 2024 (ONU)"]],
    /* Carte : territoires, groupes, chefs (selon les rapports de l'ONU et la presse), morts documentés */
    zones: [
      { id: "rutshuru", nom: "Rutshuru", prov: "Nord-Kivu", c: [-1.18, 29.45], wiki: "fr:Rutshuru;en:Rutshuru", terr: ["Rutshuru"],
        groupes: [["Nyatura CMC-FDP (Collectif des mouvements pour le changement – Forces de défense du peuple)", "Dominique Ndarurutse, dit « Domi » : a coordonné les opérations, l'administration et la logistique des VDP ; Jules Mulumba, porte-parole des VDP", "goe2024w"]],
        morts: [["29 nov. – 1ᵉʳ déc. 2022", "Kishishe et Bambo", "≥ 171", "M23", "kishishe2022"]],
        texte: "Le territoire du parc des Virunga et de Bunagana a été le premier envahi par le M23 en 2022. Les massacres de Kishishe et Bambo, attribués par l'ONU au M23, ont poussé des milliers de jeunes à rejoindre les Wazalendo. L'ONU signale par ailleurs des liens entre certains groupes nyatura et les FDLR." },
      { id: "masisi", nom: "Masisi", prov: "Nord-Kivu", c: [-1.40, 28.81], wiki: "fr:Masisi (territoire);en:Masisi Territory", terr: ["Masisi"],
        groupes: [["APCLS (Alliance des patriotes pour un Congo libre et souverain)", "Janvier Karairi Boingo, chef des renseignements des VDP ; Kambuzi, commandant au front de Sake", "goe2024w"], ["Shangwe Dynamique, dit « Defender » (Forces de défense des droits du peuple)", "A commandé les opérations de Sake avec l'APCLS", "goe2024w"]],
        morts: [],
        texte: "Les VDP et les Wazalendo ont défendu Sake et Minova avec l'armée et les troupes burundaises (fin 2023 – 2024). De nombreux combattants y sont morts, selon l'ONU." },
      { id: "walikale", nom: "Walikale", prov: "Nord-Kivu", c: [-1.42, 28.05], wiki: "fr:Walikale;en:Walikale", terr: ["Walikale"],
        groupes: [["NDC-R (Nduma défense du Congo – Rénové), faction Guidon", "Guidon Shimiray Mwissa : commandement militaire général des VDP ; sous sanctions de l'ONU (CDi.033)", "goe2024w"], ["NDC-R, faction Bwira", "« Général » Mapenzi (a quitté les VDP fin 2023 pour le Front commun de la résistance)", "goe2024w"], ["Maï-Maï Kifuafua", "Membre du Front commun de la résistance (FCR)", "goe2024w"]],
        morts: [],
        texte: "C'est à Pinga, dans le Walikale, que les groupes armés congolais ont signé en mai 2022 le pacte qui a donné naissance à la coalition « patriotique » des Wazalendo." },
      { id: "lubero", nom: "Lubero", prov: "Nord-Kivu", c: [-0.16, 29.24], wiki: "fr:Lubero;en:Lubero", terr: ["Lubero"],
        groupes: [["FPP/AP (Front patriotique pour le peuple – Armée du peuple)", "« Général » Kasereka Kasyano Kabidon. Le 7 mars 2025, il annonce le ralliement du FCR à l'AFC/M23 ; plusieurs membres du FCR le désavouent et restent fidèles au gouvernement", "goe2025w"]],
        morts: [["9 – 16 août 2025", "Beni et Lubero", "≥ 52", "ADF", "adf2025"]],
        texte: "Entre les ADF au nord et l'AFC/M23 au sud, le Lubero est pris en étau. En 2026, la société civile dénonce aussi des exactions commises par des combattants se réclamant des Wazalendo ; des bandits usurpent également ce nom." },
      { id: "beni", nom: "Beni", prov: "Nord-Kivu", c: [0.49, 29.47], wiki: "fr:Beni (RDC);en:Beni, Democratic Republic of the Congo", terr: ["Beni"],
        groupes: [["Groupes locaux d'autodéfense contre les ADF", "L'ONU note que des groupes comme les FPP/AP ou l'Union des patriotes pour la libération du Congo utilisent l'étiquette « Wazalendo » et la lutte contre les ADF pour justifier leur expansion", "goe2024w"]],
        morts: [["Depuis 2014", "Beni, Lubero, Ituri", "des milliers", "ADF", "hrw2026adf"]],
        texte: "Depuis 2014, les massacres des ADF, groupe lié à l'État islamique, endeuillent les familles nande de Beni. En 2026 encore, Human Rights Watch documente une nouvelle vague de meurtres." },
      { id: "kalehe", nom: "Kalehe, Kabare et Bukavu", prov: "Sud-Kivu", c: [-2.10, 28.90], wiki: "fr:Kalehe;en:Kalehe Territory", terr: ["Kabare", "Bukavu"],
        groupes: [["Raïa Mutomboki (plusieurs factions, dont Hamakombo)", "Combattants partis vers le Nord-Kivu pour combattre le M23 ; la faction Hamakombo a rejoint le FCR", "goe2024w"]],
        morts: [],
        texte: "Les jeunes de Kalehe, de Kabare et de Bukavu ont vu tomber Bukavu en 1996, en 2004 puis le 16 février 2025." },
      { id: "shabunda", nom: "Shabunda", prov: "Sud-Kivu", c: [-2.70, 27.33], wiki: "fr:Shabunda;en:Shabunda", terr: ["Shabunda"],
        groupes: [["Raïa Mutomboki (« les citoyens en colère »)", "Fondés en 2005 par le pasteur Jean Musumbu, ancien militaire, après le massacre de Kyoka par les FDLR", "ucdp_rm"]],
        morts: [["Mars 2005", "Kyoka (Wakabango I)", "12", "FDLR", "ucdp_rm"], ["Janvier 2010", "Nduma", "36", "FDLR", "rvi2013rm"]],
        texte: "L'exemple le mieux documenté du lien entre massacre et prise d'armes : après Kyoka et Nduma, les villages s'arment pour chasser les FDLR. Les Raïa Mutomboki ont ensuite eux-mêmes tué des civils, selon l'ONU." },
      { id: "mwenga", nom: "Mwenga", prov: "Sud-Kivu", c: [-3.03, 28.43], wiki: "fr:Mwenga;en:Mwenga", terr: ["Mwenga"],
        groupes: [["Maï-Maï de Padiri et de Dunia (1998-2003)", "Le général Padiri Bulenda, devenu plus tard coordonnateur national de la Réserve armée de la défense", "goe2025w"], ["Biloze Bishambuke", "Groupe actif entre Mwenga et les hauts plateaux d'Uvira, accusé par l'ONU de violations graves en 2025", "goe2025w"]],
        morts: [],
        texte: "Kasika, Kamituga, Mwenga : les massacres de 1998-1999 ont fait naître ici la résistance maï-maï contre l'occupation du RCD-Goma et de l'armée rwandaise. L'ONU accuse aussi les Biloze Bishambuke d'avoir brûlé des abris de déplacés banyamulenge à Mikenge en février 2025." },
      { id: "uvira", nom: "Uvira", prov: "Sud-Kivu", c: [-3.39, 29.14], wiki: "fr:Uvira;en:Uvira", terr: ["Uvira"],
        groupes: [["Coalition des Wazalendo d'Uvira", "« Général » William Amuri Yakutumba, coordonnateur (2025) ; « général » Pierre Rukumeta, commandant des forces de la coalition, inhumé à Uvira le 26 juin 2025", "acp2025r"], ["Maï-Maï Ebuela", "« Général » Ebuela Mtetezi, tué le 16 mars 2025 par des groupes maï-maï rivaux qui l'accusaient de soutenir l'AFC/M23", "goe2025w"]],
        morts: [],
        texte: "En 2025, les Wazalendo ont tenu la plaine de la Ruzizi et la route Kamanyola-Sange-Uvira. L'ONU et Human Rights Watch signalent aussi des abus commis par certains de ces groupes contre des Banyamulenge et des habitants d'Uvira. Le 10 décembre 2025, l'AFC/M23 entre dans Uvira." },
      { id: "fizi", nom: "Fizi", prov: "Sud-Kivu", c: [-4.30, 28.94], wiki: "fr:Fizi;en:Fizi", terr: ["Fizi"],
        groupes: [["Maï-Maï Yakutumba (CNPSC, Coalition nationale du peuple pour la souveraineté du Congo)", "William Amuri Yakutumba, fondateur (2007) ; dit combattre la présence rwandaise au Congo ; coordonnateur des Wazalendo d'Uvira en 2025", "rvi2013y"]],
        morts: [],
        texte: "Les Bembe de Fizi gardent la mémoire de Makobola (1998-1999). Le rapport Mapping documente aussi le massacre de Banyamulenge à Baraka (1996) : la douleur existe des deux côtés." }
    ],
    agresseurs: [
      ["🪖 Une armée étrangère sur notre sol", "Selon une estimation prudente des experts de l'ONU, 3 000 à 4 000 soldats de l'armée rwandaise (RDF) étaient déployés en 2024 dans les territoires de Nyiragongo, de Rutshuru et de Masisi, aux côtés du M23.", "goe2024rdf"],
      ["🧒 Des enfants enlevés", "L'ONU établit que le M23 a « systématiquement enlevé » des hommes, des adolescents et des enfants dans les territoires conquis, et que des recrues, dont des enfants, ont été formées par des instructeurs de l'armée rwandaise.", "goe2024rdf"],
      ["🕯️ Les massacres qui ont tout déclenché", "Kasika (1998, environ 1 000 morts) et Makobola (1998-1999, plus de 800 morts) : le rapport Mapping met en cause le RCD-Goma et l'armée rwandaise. Kishishe et Bambo (2022, au moins 171 civils exécutés) : l'ONU accuse le M23. Goma (2025) : environ 3 000 morts lors de l'offensive de l'AFC/M23 et de l'armée rwandaise.", "kishishe2022"],
      ["💎 Le pillage qui finance la guerre", "Depuis avril 2024, l'AFC/M23 contrôle les mines de coltan de Rubaya ; selon l'ONU, ce coltan continue d'être passé en contrebande au Rwanda, puis mélangé à la production rwandaise et exporté.", "goe2025m"]
    ],
    recherche: [
      ["🔬 Un phénomène ancien", "Dès 2002, le chercheur Koen Vlassenroot explique que les Maï-Maï ne sont pas de simples bandits : leur violence est une forme de « violence populaire », enracinée dans les villages, en réponse à l'occupation et à la misère.", "vlassenroot2002b"],
      ["🧩 Une coalition, pas une armée", "Pour l'ONU, les VDP sont restés une coalition informelle : chaque groupe garde sa hiérarchie, ses taxes et ses territoires. Rivalités, défections et soupçons de trahison minent leur efficacité.", "goe2024w"],
      ["💸 Le prix de la sous-traitance", "Selon des sources citées par l'ONU, le bureau du gouverneur militaire du Nord-Kivu recevait 300 000 dollars par mois pour gérer les VDP. Le Congo Research Group parle d'une « sous-traitance de la guerre ».", "crgwaz"],
      ["🧒 Des enfants dans la guerre", "L'ONU établit que tous les acteurs armés ont recruté des enfants « à une échelle sans précédent » : le M23 et l'armée rwandaise, qui ont enlevé des garçons de 10 à 12 ans dans les champs et recruté jusque dans des camps de réfugiés au Rwanda, et aussi des groupes wazalendo, dans des familles déplacées. C'est un crime de guerre, quel que soit le camp.", "goe2024rdf"]
    ],
    derives: [
      "Selon l'ONU (2024 et 2025) et Human Rights Watch (2022 et 2025), certains groupes se réclamant des Wazalendo ont levé des taxes illégales, recruté des enfants, collaboré avec les FDLR ou attaqué des civils, dont des Banyamulenge et des habitants d'Uvira.",
      "En 2026, la société civile de Lubero dénonce des meurtres et des tortures commis par des combattants se réclamant des Wazalendo ; des bandits usurpent aussi ce nom.",
      "Certains chefs ont trahi la cause en passant à l'AFC/M23, comme Ephrem Kabasha (MPA/APA) ou, selon sa propre annonce de 2025, Kabidon (FPP/AP), désavoué par une partie de ses combattants.",
      "L'État congolais agit : en avril 2025, le ministre de la Défense Guy Kabombo place tous les responsables wazalendo sous la Réserve armée de la défense ; en mars 2026, l'armée arrête à Walikale deux chefs accusés d'exactions."
    ],
    lecons: [
      ["⚖️", "La douleur explique, elle n'excuse pas", "Un jeune qui a perdu son père, sa mère, ses frères a le droit d'être en colère et de vouloir défendre sa terre. Mais la vengeance contre des innocents d'une autre communauté reproduit le crime qu'il a subi. Le vrai patriote combat l'agresseur armé, jamais le voisin désarmé."],
      ["🎖️", "Une armée nationale forte", "L'ONU le dit : dépendre des groupes armés montre la faiblesse de l'armée. La meilleure façon d'honorer les Wazalendo est de bâtir une armée bien formée et bien payée, où les volontaires disciplinés sont intégrés et les criminels écartés."],
      ["🧑‍⚖️", "Juger les massacres", "Tant que les massacres de Kasika, Makobola ou Kishishe restent impunis, de nouveaux orphelins prendront les armes. La justice pour les victimes est la seule façon de briser le cycle."],
      ["🏫", "Rendre l'avenir aux orphelins", "École, métier, terre, soins des traumatismes : un jeune qui a un avenir n'a pas besoin d'un fusil pour exister."]
    ],
    refs: ["mapping_fr", "goe2024w", "goe2025w", "tshisekedi2022", "rad2023", "rad2023d", "hrw2022p", "kishishe2022", "ucdp_rm", "rvi2013rm", "vlassenroot2002b", "crgwaz", "cic2025f", "acp2025r", "hrw2025sk", "lubero2026", "adf2025", "hrw2026adf", "goma2025"]
  };

  /* ------------------------------------------------------------------
     4. LA BASE DE QUESTIONS-RÉPONSES
     q : la question type ; k : mots-clés ; r : la réponse ; h : lien ; refs
     ------------------------------------------------------------------ */
  W.FAQ = [
    { q: "Quelle est la capitale de la RDC ?", k: "capitale ville capitale kinshasa leopoldville", r: "Kinshasa, l'ancienne Léopoldville, rebaptisée en 1966. C'est la plus grande ville d'Afrique centrale et la plus grande ville francophone du monde.", h: "#/province/kinshasa" },
    { q: "Quelle est la superficie de la RDC ?", k: "superficie taille grand km2 kilometres carres surface etendue", r: "2 345 409 km². La RDC est le 2ᵉ plus grand pays d'Afrique (après l'Algérie) et le 11ᵉ du monde, plus de 75 fois la Belgique.", h: "#/provinces" },
    { q: "Combien d'habitants compte la RDC ?", k: "population habitants combien de personnes demographie millions", r: "Plus de 110 millions d'habitants selon les estimations des Nations unies (2025). C'est le pays francophone le plus peuplé du monde, et l'un des plus jeunes : près d'un habitant sur deux a moins de 15 ans.", h: "#/provinces" },
    { q: "Combien de provinces compte la RDC ?", k: "provinces nombre decoupage 26 combien de provinces", r: "26 provinces depuis 2015, selon l'article 2 de la Constitution de 2006 : Kinshasa et 25 provinces.", h: "#/provinces", refs: ["constitution2006"] },
    { q: "Quelles langues parle-t-on en RDC ?", k: "langues langue officielle nationales lingala swahili kikongo tshiluba francais parle", r: "Le français est la langue officielle. Quatre langues nationales : le lingala, le swahili, le kikongo et le tshiluba. Au total, plus de 200 langues sont parlées dans le pays.", h: "#/symboles", refs: ["constitution2006"] },
    { q: "Quelle est la monnaie de la RDC ?", k: "monnaie argent franc congolais cdf zaire devise payer", r: "Le franc congolais (CDF), introduit le 30 juin 1998 en remplacement du nouveau zaïre. Le dollar américain circule aussi beaucoup.", h: "#/symboles" },
    { q: "Quand le Congo est-il devenu indépendant ?", k: "independance date 30 juin 1960 independant quand", r: "Le 30 juin 1960, à Léopoldville. Ce jour-là, Patrice Lumumba prononce son célèbre discours. C'est la fête nationale.", h: "#/evenement/independance-30-juin" },
    { q: "Quel est l'hymne national de la RDC ?", k: "hymne national debout congolais chant lutumba boka", r: "« Debout Congolais », paroles de Joseph Lutumba et musique de Simon-Pierre Boka, en 1960. Remplacé par « La Zaïroise » sous Mobutu, il est redevenu l'hymne national en 1997.", h: "#/symboles" },
    { q: "Quelle est la devise de la RDC ?", k: "devise justice paix travail", r: "« Justice – Paix – Travail » (article 1ᵉʳ de la Constitution de 2006).", h: "#/symboles", refs: ["constitution2006"] },
    { q: "Que signifie le drapeau de la RDC ?", k: "drapeau couleurs bleu etoile jaune rouge signification embleme", r: "Le bleu ciel représente la paix, le rouge le sang des martyrs, le jaune la richesse du pays, et l'étoile un avenir radieux. Ce drapeau est celui de la Constitution de 2006.", h: "#/symboles" },
    { q: "Qui est le président de la RDC ?", k: "president actuel chef de l etat qui dirige tshisekedi aujourd hui", r: "Félix Tshisekedi, président depuis le 24 janvier 2019, réélu en décembre 2023 pour un second mandat.", h: "#/president/f-tshisekedi" },
    { q: "Combien de présidents la RDC a-t-elle eus ?", k: "presidents liste combien tous les presidents", r: "Cinq : Joseph Kasa-Vubu (1960-1965), Mobutu Sese Seko (1965-1997), Laurent-Désiré Kabila (1997-2001), Joseph Kabila (2001-2019) et Félix Tshisekedi (depuis 2019).", h: "#/presidents" },
    { q: "Qui a été le premier président du Congo ?", k: "premier president kasa vubu 1960", r: "Joseph Kasa-Vubu, élu le 24 juin 1960. Patrice Lumumba était le premier Premier ministre.", h: "#/president/kasavubu" },
    { q: "Quelle est la longueur du fleuve Congo ?", k: "fleuve congo longueur debit profond riviere km", r: "Environ 4 700 km : le 2ᵉ plus long fleuve d'Afrique après le Nil, le 2ᵉ du monde par son débit (environ 40 000 m³ par seconde) et le plus profond du monde (plus de 220 m).", h: "#/richesses" },
    { q: "Quel est le point le plus haut de la RDC ?", k: "sommet montagne plus haut point altitude ruwenzori stanley marguerite", r: "Le pic Marguerite du mont Stanley, dans le massif du Ruwenzori, à 5 109 m, à la frontière avec l'Ouganda.", h: "#/patrimoine" },
    { q: "Quels sont les pays voisins de la RDC ?", k: "voisins frontieres pays limitrophes neuf", r: "Neuf pays : le Congo-Brazzaville, la Centrafrique, le Soudan du Sud, l'Ouganda, le Rwanda, le Burundi, la Tanzanie, la Zambie et l'Angola. La RDC touche aussi l'océan Atlantique à Muanda.", h: "#/carte" },
    { q: "Qui était Patrice Lumumba ?", k: "lumumba qui etait premier ministre heros national", r: "Le premier Premier ministre du Congo indépendant (juin – septembre 1960), héros national. Il a été assassiné le 17 janvier 1961 au Katanga.", h: "#/personnage/lumumba" },
    { q: "Qui était Mobutu ?", k: "mobutu sese seko qui etait dictateur zaire", r: "Mobutu Sese Seko a dirigé le pays de 1965 à 1997 et l'a rebaptisé Zaïre en 1971. Son long règne mêle unité nationale et fierté culturelle, mais aussi dictature, corruption et ruine de l'économie.", h: "#/president/mobutu" },
    { q: "Quand Mobutu a-t-il pris le pouvoir ?", k: "mobutu pris prend pouvoir coup etat 1965 quand arrive renverse kasa-vubu", r: "Le 24 novembre 1965, par un coup d'État : le général Joseph-Désiré Mobutu renverse le président Joseph Kasa-Vubu. Il garde le pouvoir pendant 32 ans, jusqu'à sa fuite en mai 1997.", h: "#/evenement/mobutu-coup" },
    { q: "Quand Laurent-Désiré Kabila a-t-il pris le pouvoir ?", k: "laurent desire kabila pris prend pouvoir 1997 afdl quand arrive assassine 2001", r: "Le 17 mai 1997, quand les troupes de l'AFDL entrent à Kinshasa : il se proclame président et rend au pays le nom de République démocratique du Congo. Il est assassiné le 16 janvier 2001 ; son fils Joseph lui succède.", h: "#/personnage/ld-kabila" },
    { q: "Qui a fondé le royaume Luba ?", k: "fonde fondateur fondation royaume empire luba kalala ilunga nkongolo mwamba balopwe", r: "Selon l'épopée luba, le premier roi est Nkongolo Mwamba ; son neveu Kalala Ilunga le renverse et fonde la royauté sacrée (balopwe), vers le XVIᵉ siècle. C'est un récit de tradition orale, que les historiens étudient avec prudence.", h: "#/royaume/luba" },
    { q: "Pourquoi le pays s'appelait-il Zaïre ?", k: "zaire nom pourquoi changement 1971 1997", r: "Le 27 octobre 1971, Mobutu rebaptise le pays « Zaïre », d'après le mot kikongo « nzadi » (le fleuve). Le nom de République démocratique du Congo revient le 17 mai 1997.", h: "#/evenement/authenticite" },
    { q: "Qu'a fait Léopold II au Congo ?", k: "leopold ii roi belge etat independant caoutchouc mains coupees crimes", r: "Le roi des Belges Léopold II a possédé le Congo comme une propriété personnelle (État indépendant du Congo, 1885-1908). Le travail forcé du caoutchouc, les mains coupées et les famines ont causé un effondrement de la population, dont l'ampleur exacte est débattue par les historiens.", h: "#/evenement/caoutchouc" },
    { q: "Combien de morts ont fait les guerres de l'Est ?", k: "morts guerres est combien victimes millions irc deces", r: "L'International Rescue Committee a estimé à 5,4 millions les décès en excès entre 1998 et 2007, surtout causés par la faim et les maladies liées à la guerre. Ce chiffre est discuté par certains chercheurs, mais tous s'accordent sur une catastrophe humaine immense.", h: "#/mapping", refs: ["irc2008"] },
    { q: "Qu'est-ce que le rapport Mapping ?", k: "rapport mapping onu 617 crimes 1993 2003", r: "Un rapport de l'ONU publié le 1ᵉʳ octobre 2010 qui documente 617 crimes graves commis en RDC entre 1993 et 2003, avec les lieux, les dates, les victimes et les armées responsables.", h: "#/mapping", refs: ["mapping_fr"] },
    { q: "Qui sont les Wazalendo ?", k: "wazalendo patriotes qui sont vdp volontaires defense", r: "« Wazalendo » veut dire « patriotes » en swahili. Ce sont des groupes armés congolais, souvent nés de l'autodéfense des villages massacrés, unis depuis mai 2022 pour combattre le M23 et l'armée rwandaise aux côtés des FARDC.", h: "#/wazalendo", refs: ["goe2024w"] },
    { q: "Pourquoi les jeunes Wazalendo ont-ils pris les armes ?", k: "pourquoi jeunes armes wazalendo massacres orphelins vengeance defendre terre", r: "Parce que leurs villages ont été massacrés depuis 30 ans (Kasika, Makobola, Kishishe…) et que l'État ne les protégeait pas. Le président les a appelés à se mobiliser le 3 novembre 2022. Ils défendent leur terre face à l'AFC/M23 et à l'armée rwandaise qui la soutient, selon l'ONU.", h: "#/wazalendo", refs: ["tshisekedi2022", "kishishe2022", "goe2024rdf"] },
    { q: "Qu'est-ce que le M23 ?", k: "m23 mouvement du 23 mars rebelles rwanda afc", r: "Le Mouvement du 23 mars, groupe armé né en 2012, soutenu par le Rwanda selon les experts de l'ONU. Vaincu en 2013, il revient en 2021-2022 et s'empare de Goma (janvier 2025), de Bukavu (février 2025) puis d'Uvira (décembre 2025).", h: "#/evenement/m23-2025", refs: ["goe2025w"] },
    { q: "Pourquoi les accords de paix ne marchent-ils pas ?", k: "accords paix echec pourquoi marchent continuent guerre", r: "Parce que des signataires ne respectent pas leurs engagements, que les criminels sont rarement jugés et que le pillage des minerais rapporte trop. Voyez les 11 accords expliqués simplement.", h: "#/accords" },
    { q: "Qui sont les Banyamulenge ?", k: "banyamulenge qui sont origine tutsi hauts plateaux itombwe", r: "Des éleveurs tutsi installés sur les hauts plateaux de l'Itombwe (Sud-Kivu) depuis au moins le XIXᵉ siècle. Leur histoire mêle injustices subies et alliances de certains d'entre eux avec des armées étrangères.", h: "#/dossier/banyamulenge" },
    { q: "La nationalité des Banyamulenge a-t-elle été retirée en 1981 ?", k: "nationalite loi 1981 1972 retiree article 15 banyamulenge rwandais zairois", r: "Oui : la loi n° 81-002 du 29 juin 1981 annule l'article 15 de la loi de 1972, qui avait donné collectivement la nationalité zaïroise aux originaires du Ruanda-Urundi établis au Kivu avant 1950. Voyez les textes officiels, à télécharger.", h: "#/nationalite", refs: ["loi1972", "loi1981"] },
    { q: "Quelle part du cobalt mondial vient de la RDC ?", k: "cobalt part mondiale production pourcentage", r: "Environ les trois quarts (73 à 75 %) du cobalt extrait dans le monde viennent de la RDC, surtout du Lualaba et du Haut-Katanga (USGS).", h: "#/richesses?r=cobalt", refs: ["usgs2026"] },
    { q: "Où trouve-t-on le coltan en RDC ?", k: "coltan ou trouve mines rubaya kivu tantale", r: "Surtout au Nord-Kivu (Rubaya, Masisi), au Sud-Kivu, au Maniema et au Tanganyika. La mine de Rubaya, occupée par le M23, produirait environ 120 tonnes par mois selon l'ONU.", h: "#/richesses?r=coltan" },
    { q: "Qu'est-ce que le royaume Kongo ?", k: "royaume kongo mbanza kongo manikongo", r: "Un grand royaume fondé vers le XIVᵉ siècle autour de Mbanza Kongo, qui s'étendait sur l'ouest de la RDC actuelle, l'Angola et le Congo-Brazzaville. Ses rois ont correspondu avec le Portugal et le Vatican.", h: "#/royaume/kongo" },
    { q: "Qui était Kimpa Vita ?", k: "kimpa vita beatrice prophetesse", r: "Dona Béatrice Kimpa Vita, prophétesse kongo qui voulait réunifier le royaume Kongo ; elle a été brûlée vive le 2 juillet 1706.", h: "#/personnage/kimpa-vita" },
    { q: "Qui était Simon Kimbangu ?", k: "simon kimbangu prophete kimbanguisme eglise", r: "Prophète né à Nkamba (Kongo-Central), il prêche en 1921 ; condamné à mort par les Belges, peine commuée, il meurt en prison à Élisabethville en 1951. Son Église kimbanguiste compte des millions de fidèles.", h: "#/personnage/kimbangu" },
    { q: "Qui est Denis Mukwege ?", k: "mukwege docteur nobel panzi", r: "Le gynécologue de l'hôpital de Panzi (Bukavu) qui soigne les femmes victimes de viols de guerre ; prix Nobel de la paix 2018.", h: "#/personnage/mukwege", refs: ["nobel2018"] },
    { q: "La rumba congolaise est-elle au patrimoine de l'UNESCO ?", k: "rumba unesco patrimoine musique 2021", r: "Oui : la rumba congolaise a été inscrite au patrimoine culturel immatériel de l'humanité le 14 décembre 2021, avec le Congo-Brazzaville.", h: "#/evenement/rumba-unesco", refs: ["unesco2021"] },
    { q: "Quel est le plus ancien parc national d'Afrique ?", k: "virunga parc national plus ancien afrique 1925 gorilles", r: "Le parc national des Virunga, créé en 1925, est le plus ancien parc national d'Afrique. Il abrite des gorilles de montagne et des volcans actifs.", h: "#/tourisme" },
    { q: "Combien de sites de la RDC sont au patrimoine mondial ?", k: "unesco patrimoine mondial sites parcs nombre", r: "Cinq sites naturels : les parcs des Virunga, de la Garamba, de Kahuzi-Biega et de la Salonga, et la Réserve de faune à okapis.", h: "#/richesses" },
    { q: "Qu'est-ce que le barrage d'Inga ?", k: "inga barrage electricite hydroelectrique grand inga", r: "Sur le fleuve Congo, près de Matadi : Inga I (1972) et Inga II (1982). Le projet Grand Inga pourrait produire environ 40 000 mégawatts, l'un des plus grands potentiels du monde.", h: "#/tresor/inga" },
    { q: "Qui est le Premier ministre de la RDC ?", k: "premier ministre chef du gouvernement suminwa", r: "Judith Suminwa Tuluka, économiste, nommée le 1ᵉʳ avril 2024 : c'est la première femme à diriger le gouvernement de la RDC. Le Premier ministre est nommé par le président de la République. Vérifiez l'actualité, car le gouvernement peut changer.", h: "#/personnage/suminwa" },
    { q: "Quelle est la date de la fête nationale ?", k: "fete nationale jour ferie 30 juin", r: "Le 30 juin, jour de l'indépendance (1960).", h: "#/evenement/independance-30-juin" },
    { q: "Quel est l'indicatif téléphonique de la RDC ?", k: "indicatif telephone code pays 243 internet cd", r: "+243. Le domaine internet du pays est « .cd ».", h: "#/symboles" },
    { q: "Combien de fuseaux horaires y a-t-il en RDC ?", k: "fuseau horaire heure decalage", r: "Deux : l'ouest (Kinshasa) vit à l'heure UTC+1, l'est (Lubumbashi, Goma) à UTC+2.", h: "#/provinces" },
    { q: "Quand la Constitution actuelle a-t-elle été adoptée ?", k: "constitution 2006 referendum promulguee", r: "Adoptée par référendum en décembre 2005, promulguée le 18 février 2006, révisée en janvier 2011.", h: "#/evenement/constitution-2006", refs: ["constitution2006"] },
    { q: "Quel rôle a joué l'uranium congolais dans l'histoire ?", k: "uranium shinkolobwe bombe atomique hiroshima", r: "L'uranium de la mine de Shinkolobwe (Katanga) a servi au projet Manhattan : les bombes atomiques américaines de 1945 ont été fabriquées en grande partie avec du minerai congolais.", h: "#/evenement/uranium" },
    { q: "Qu'ont fait les soldats congolais pendant les guerres mondiales ?", k: "guerre mondiale force publique saio tabora soldats congolais", r: "La Force publique congolaise a pris Tabora (1916) en Afrique de l'Est contre l'Allemagne, puis vaincu les Italiens à Saïo, en Éthiopie (1941).", h: "#/evenement/saio" },
    { q: "Qui a tué Lumumba ?", k: "assassinat lumumba qui a tue responsables 1961", r: "Lumumba a été livré au Katanga sécessionniste et exécuté le 17 janvier 1961 par des gendarmes katangais, en présence d'officiers belges. En 2001, une commission parlementaire belge a reconnu la « responsabilité morale » de la Belgique ; la CIA avait aussi projeté de l'éliminer.", h: "#/evenement/lumumba-assassinat", refs: ["commission2001"] },
    { q: "Pourquoi le Congo est-il appelé un scandale géologique ?", k: "scandale geologique minerais richesses pourquoi", r: "Parce que son sous-sol contient presque tous les minerais : cobalt, cuivre, coltan, or, diamant, lithium, uranium, étain… Ces richesses ont aussi attiré les convoitises et financé des guerres.", h: "#/richesses" }
  ];

  /* ------------------------------------------------------------------
     5. LES MORTS CAUSÉS PAR LES ARMÉES ÉTRANGÈRES ET LEURS ALLIÉS
     Chaque ligne vient d'une source citée ; un chiffre officiel d'une
     partie au conflit est signalé comme tel. Les sommes du rapport
     Mapping sont calculées dans app.js à partir de W.MAPPING.sites.
     ------------------------------------------------------------------ */
  var refsB = {
    cij2022b: "Cour internationale de justice. Activités armées sur le territoire du Congo (RDC c. Ouganda), arrêt sur les réparations, 9 février 2022 : entre 10 000 et 15 000 morts dont l'Ouganda doit réparation ; 225 millions de dollars pour les dommages aux personnes (ONU Info, 9 février 2022).",
    hrw2024mug: "Human Rights Watch. « DR Congo: Rwandan Forces, M23 Rebels Shell Civilians », 26 septembre 2024 (camps de Mugunga et du Lac Vert, 3 mai 2024).",
    ohchr2025bk: "HCDH (porte-parole Ravina Shamdasani). Point de presse du 18 février 2025 : exécutions sommaires d'enfants par le M23 à Bukavu confirmées (ONU Info).",
    ohchr2025r: "HCDH. Le Haut-Commissaire Volker Türk informe le Conseil des droits de l'homme sur le Nord et le Sud-Kivu, 6 août 2025 : au moins 319 civils tués par le M23, avec l'appui de membres de la RDF, du 9 au 21 juillet 2025 dans quatre villages du territoire de Rutshuru (ReliefWeb ; Al Jazeera, 6 août 2025).",
    hrw2025m23: "Human Rights Watch. « RD Congo : le M23 a commis des massacres près du parc national des Virunga », 20 août 2025.",
    hrw2026uv: "Human Rights Watch. « We Are Civilians » : meurtres, violences sexuelles et enlèvements commis par le M23 et les forces rwandaises à Uvira, 14 mai 2026.",
    aljaz2025sk: "Al Jazeera. « Over 400 civilians killed in eastern DR Congo as US peace deal falters », 11 décembre 2025 (bilan des autorités provinciales du Sud-Kivu).",
    hrw2026m23: "Human Rights Watch. « Death Was Everywhere » : détentions arbitraires, meurtres et recrutement forcé par le M23 et les Forces rwandaises de défense, 10 juin 2026 (78 pages, 102 anciens détenus interrogés).",
    un2015adf: "BCNUDH (ONU). Rapport public sur les violations commises par les ADF dans le territoire de Beni, octobre – décembre 2014, mai 2015 (ONU Info, 13 mai 2015).",
    adfkomanda2025: "Al Jazeera (d'après Reuters et la MONUSCO). « At least 38 killed in church attack in eastern DR Congo », 27 juillet 2025 ; Human Rights Watch, 6 août 2025.",
    adfntoyo2025: "Al Jazeera. « At least 60 people killed in DRC after ISIL-linked attack on funeral », 9 septembre 2025.",
    hrw2009fd: "Human Rights Watch. « RD Congo : augmentation massive du nombre d'attaques contre les populations civiles », 2 juillet 2009 (Busurungi, et au moins 403 civils tués par les FDLR depuis janvier 2009).",
    gatumba2023: "Al Jazeera, d'après le gouvernement du Burundi. « Rebel attack in western Burundi kills at least 20 », 23 décembre 2023 ; revendication de RED-Tabara (Africanews, 23 décembre 2023)."
  };
  Object.keys(refsB).forEach(function (k) { R[k] = refsB[k]; });
  RL.cij2022b = "https://news.un.org/en/story/2022/02/1111612";
  RL.hrw2024mug = "https://www.hrw.org/news/2024/09/26/dr-congo-rwandan-forces-m23-rebels-shell-civilians";
  RL.ohchr2025bk = "https://news.un.org/en/story/2025/02/1160231";
  RL.ohchr2025r = "https://reliefweb.int/report/democratic-republic-congo/hc-turk-updates-council-situation-north-and-south-kivu-provinces-democratic-republic-congo";
  RL.hrw2025m23 = "https://www.hrw.org/fr/news/2025/08/20/rd-congo-le-m23-a-commis-des-massacres-pres-du-parc-national-des-virunga";
  RL.hrw2026uv = "https://www.hrw.org/news/2026/05/14/dr-congo-m23-rebels-commit-atrocities-in-eastern-city";
  RL.aljaz2025sk = "https://www.aljazeera.com/news/2025/12/11/over-400-civilians-killed-in-eastern-dr-congo-as-us-peace-deal-falters";
  RL.hrw2026m23 = "https://www.hrw.org/report/2026/06/10/death-was-everywhere/arbitrary-detention-killings-and-forced-recruitment-by-the";
  RL.un2015adf = "https://news.un.org/en/story/2015/05/498662";
  RL.adfkomanda2025 = "https://www.aljazeera.com/news/2025/7/27/at-least-38-killed-in-church-attack-in-eastern-dr-congo";
  RL.adfntoyo2025 = "https://www.aljazeera.com/news/2025/9/9/at-least-60-people-killed-in-drc-after-isil-linked-attack-on-funeral";
  RL.hrw2009fd = "https://www.hrw.org/fr/news/2009/07/02/rd-congo-augmentation-massive-du-nombre-dattaques-contre-les-populations-civiles";
  RL.gatumba2023 = "https://www.aljazeera.com/news/2023/12/23/rebel-attack-in-western-burundi-kills-at-least-20";
  RL.goma2025 = RL.goma2025 || "https://www.voanews.com/a/un-deaths-near-3-000-in-fighting-for-drc--goma/7964371.html";

  W.BILANS_AGRESSEURS = {
    intro: "Les chiffres affichés sur la carte des Wazalendo sont ceux des victimes des massacres commis dans chaque territoire, avec le nom de leurs auteurs : ce ne sont pas des morts causés par les Wazalendo. Voici, groupe par groupe, les morts que l'ONU, la Cour internationale de justice et les grandes organisations de défense des droits humains attribuent aux armées étrangères et aux groupes armés qu'elles ont soutenus.",
    groupes: [
      { id: "rdf", ico: "🇷🇼", couleur: "#B71C1C", mapping: true,
        nom: "L'armée rwandaise (APR, aujourd'hui RDF) et les rébellions qu'elle a armées : AFDL (1996-1997) et RCD-Goma (1998-2003)",
        qui: "Le rapport Mapping de l'ONU (2010) met en cause l'Armée patriotique rwandaise (APR), devenue les Forces rwandaises de défense (RDF), dans la majorité des massacres les plus meurtriers de 1996 à 2003, souvent avec l'AFDL ou l'ANC, la branche armée du RCD-Goma, et parfois avec les armées burundaise (FAB) et ougandaise (UPDF).",
        lignes: [
          ["1996 – 1997", "De Goma et Bukavu jusqu'à Mbandaka (1 500 km)", "des dizaines de milliers", "Réfugiés hutu et civils congolais tués pendant la poursuite par l'AFDL et l'APR. Selon le rapport, ces attaques « révèlent plusieurs éléments accablants qui, s'ils sont prouvés devant un tribunal compétent, pourraient être qualifiés de crimes de génocide ».", ["mapping_fr"]]
        ] },
      { id: "m23", ico: "⚔️", couleur: "#4E342E",
        nom: "Le M23, puis l'AFC/M23 (2023-2026) et le FRN (depuis octobre 2026), appuyés par l'armée rwandaise",
        qui: "Selon les experts de l'ONU, l'armée rwandaise commande et appuie le M23 : 3 000 à 4 000 soldats rwandais au Nord-Kivu en 2024. En octobre 2026, l'AFC est dissoute et remplacée par le Front pour la refondation de la nation (FRN), dirigé par Joseph Kabila, avec les chefs de l'AFC et du M23 comme adjoints. Le M23 et le Rwanda contestent ces accusations.",
        lignes: [
          ["29 nov. – 1ᵉʳ déc. 2022", "Kishishe et Bambo (Rutshuru)", "≥ 171", "Civils exécutés par le M23 (bilan révisé de l'ONU ; 131 dans le premier rapport).", ["kishishe2022"]],
          ["3 mai 2024", "Camps de déplacés de Mugunga et du Lac Vert (Goma)", "≥ 17", "Civils tués, dont 15 enfants, par des roquettes tirées, selon Human Rights Watch, depuis des positions de l'armée rwandaise et du M23 (l'ONU compte au moins 12 morts).", ["hrw2024mug"]],
          ["Fin janv. – févr. 2025", "Goma et ses environs", "≈ 3 000", "Corps recensés par l'ONU après l'assaut de l'AFC/M23 et de l'armée rwandaise contre l'armée congolaise et ses alliés : civils, soldats, déplacés.", ["goma2025"]],
          ["Février 2025", "Bukavu", "3 enfants", "Exécutions sommaires de garçons de 11 à 15 ans par le M23, confirmées par le Haut-Commissariat aux droits de l'homme.", ["ohchr2025bk"]],
          ["9 – 21 juillet 2025", "Quatre villages du territoire de Rutshuru", "≥ 319", "Civils tués, dont au moins 48 femmes et 19 enfants, par le M23 appuyé par des membres de l'armée rwandaise (Haut-Commissaire Volker Türk). Human Rights Watch documente plus de 140 exécutions sommaires, surtout de Hutu, dans au moins 14 villages du groupement de Binza. Le M23 rejette ces conclusions.", ["ohchr2025r", "hrw2025m23"]],
          ["Décembre 2025", "Uvira et les localités entre Bukavu et Uvira", "≥ 53 exécutions (HRW)", "Exécutions sommaires par le M23 et les forces rwandaises, surtout le 10 décembre, à Uvira ; Human Rights Watch estime que ce n'est qu'une fraction du total. Les autorités provinciales parlent de plus de 413 civils tués pendant l'offensive : c'est un bilan officiel d'une partie au conflit, non vérifié de façon indépendante.", ["hrw2026uv", "aljaz2025sk"]],
          ["2025 – 2026", "Zones occupées du Nord et du Sud-Kivu", "non chiffré", "Rafles de milliers de personnes, détentions arbitraires, meurtres de détenus et recrutement forcé par le M23 et l'armée rwandaise, d'après 102 anciens détenus interrogés par Human Rights Watch.", ["hrw2026m23"]]
        ] },
      { id: "updf", ico: "🇺🇬", couleur: "#E65100",
        nom: "L'armée ougandaise (UPDF), 1998-2003",
        qui: "La Cour internationale de justice a jugé en 2005 que l'Ouganda avait violé la souveraineté du Congo, en particulier en Ituri, où il était puissance occupante.",
        lignes: [
          ["1998 – 2003", "Ituri et autres zones occupées", "10 000 à 15 000", "Morts dont l'Ouganda doit réparation selon la Cour internationale de justice (9 février 2022), qui lui fait payer 225 millions de dollars pour les dommages aux personnes. Le Congo réclamait réparation pour 180 000 morts ; la Cour a jugé les preuves insuffisantes pour ce chiffre.", ["cij2022b"]],
          ["5 – 10 juin 2000", "Kisangani", "≥ 244 (Mapping)", "Civils tués quand les armées rwandaise et ougandaise se sont combattues dans la ville (déjà comptés dans le tableau de l'armée rwandaise).", ["mapping_fr"]]
        ] },
      { id: "adf", ico: "🏴", couleur: "#263238",
        nom: "Les ADF, groupe armé venu d'Ouganda et lié à l'État islamique (depuis 2014)",
        qui: "Les Forces démocratiques alliées (ADF) sont nées en Ouganda dans les années 1990. Depuis 2014, elles massacrent des civils dans les territoires de Beni et de Lubero et en Ituri ; elles ont fait allégeance à l'État islamique.",
        lignes: [
          ["Oct. – déc. 2014", "Territoire de Beni", "≥ 237", "Civils tués, dont 65 femmes et 35 enfants (rapport du Bureau conjoint des Nations unies aux droits de l'homme).", ["un2015adf"]],
          ["Depuis 2014", "Beni, Lubero, Ituri", "des milliers", "Massacres répétés ; en décembre 2026, Human Rights Watch signale encore une nouvelle vague de meurtres autour de Beni.", ["hrw2026adf"]],
          ["27 juillet 2025", "Église catholique de Komanda (Ituri)", "38 à 43", "Fidèles tués pendant une veillée de prière.", ["adfkomanda2025"]],
          ["9 – 16 août 2025", "Beni et Lubero", "≥ 52", "Villageois tués (ONU).", ["adf2025"]],
          ["8 – 9 sept. 2025", "Ntoyo (Lubero)", "≥ 60", "Personnes tuées pendant une veillée funéraire.", ["adfntoyo2025"]]
        ] },
      { id: "fdlr", ico: "🔥", couleur: "#37474F",
        nom: "Les FDLR, groupe armé rwandais fondé par des auteurs du génocide de 1994",
        qui: "Les Forces démocratiques de libération du Rwanda (FDLR) sont nées des forces armées et des milices qui ont commis le génocide contre les Tutsi au Rwanda en 1994, puis ont fui au Congo. Elles ont massacré des villageois congolais, surtout au Sud-Kivu et dans le Walikale.",
        lignes: [
          ["Mars 2005", "Kyoka (Wakabango I, Shabunda)", "12", "Villageois de Shabunda (massacre à l'origine des Raïa Mutomboki).", ["ucdp_rm"]],
          ["9 – 10 mai 2009", "Busurungi (Walikale)", "86 à 96", "Civils tués à la machette ou brûlés vifs, dont 25 enfants, selon Human Rights Watch (l'ONU parlait alors de plus de 60 civils). La même année, Human Rights Watch compte au moins 403 civils tués par les FDLR de janvier à juin 2009.", ["hrw2009fd"]],
          ["Janvier 2010", "Nduma (nord de Shabunda)", "36", "Villageois de Shabunda.", ["rvi2013rm"]]
        ] },
      { id: "burundi", ico: "🇧🇮", couleur: "#1B5E20",
        nom: "Les rébellions burundaises : FNL et RED-Tabara",
        qui: "Des rebelles burundais ont utilisé le Sud-Kivu comme base arrière. Selon le Groupe d'experts de l'ONU, RED-Tabara s'est allié à Twirwaneho sur les hauts plateaux et y est combattu par l'armée burundaise.",
        lignes: [
          ["13 août 2004", "Camp de Gatumba (Burundi, près d'Uvira)", "≥ 152", "Réfugiés banyamulenge tués par les FNL, qui ont revendiqué l'attaque.", ["hrw2004"]],
          ["22 décembre 2023", "Vugizo et Gatumba (Burundi, à la frontière)", "20", "Dont 19 civils et 12 enfants selon le gouvernement burundais, dans une attaque revendiquée par RED-Tabara, partie du Sud-Kivu ; le groupe affirme n'avoir tué que des militaires et un policier.", ["gatumba2023"]],
          ["Depuis 2015", "Hauts plateaux du Sud-Kivu", "non chiffré", "Aucun bilan public de l'ONU sur les civils congolais tués par RED-Tabara n'a été trouvé : le professeur ne publie pas de chiffre qu'il ne peut pas prouver.", ["experts2025b"]]
        ] }
    ],
    prudence: [
      "Ces chiffres sont des minimums : chaque enquête ne compte que les morts qu'elle a pu vérifier.",
      "On ne peut pas additionner toutes les lignes : certaines enquêtes se recouvrent, et les combats de Goma mêlent civils et soldats.",
      "Les guerres de l'Est ont surtout tué par la faim et la maladie : l'International Rescue Committee estime à 5,4 millions les décès en excès de 1998 à 2007, sans pouvoir les attribuer à une seule armée.",
      "Les abus de certains groupes wazalendo, signalés par l'ONU, restent ceux de groupes précis ; ils ne changent rien à la responsabilité première des agresseurs."
    ],
    enfants: "Des armées venues d'autres pays et des groupes armés qu'elles ont aidés ont tué des milliers de Congolais. L'ONU et des juges l'ont écrit dans leurs rapports. Se souvenir de ces victimes, c'est leur rendre justice.",
    refs: ["mapping_fr", "cij2022b", "goe2024rdf", "kishishe2022", "hrw2024mug", "goma2025", "ohchr2025bk", "ohchr2025r", "hrw2025m23", "hrw2026uv", "aljaz2025sk", "hrw2026m23", "un2015adf", "hrw2026adf", "adfkomanda2025", "adf2025", "adfntoyo2025", "hrw2009fd", "ucdp_rm", "rvi2013rm", "hrw2004", "gatumba2023", "experts2025b", "irc2008"]
  };

  /* Les nouveaux massacres rejoignent la liste générale (page Mapping) */
  [["3 mai 2024", "Camps de Mugunga et du Lac Vert (Goma)", "≥ 17", "Déplacés, dont 15 enfants", "Roquettes tirées depuis des positions RDF et M23 (HRW)", "hrw2024mug"],
   ["9 – 21 juillet 2025", "Quatre villages de Rutshuru", "≥ 319", "Villageois, dont 48 femmes et 19 enfants", "M23 appuyé par des membres de la RDF (HCDH)", "ohchr2025r"],
   ["27 juillet 2025", "Église de Komanda (Ituri)", "38 à 43", "Fidèles catholiques", "ADF (groupe lié à l'État islamique)", "adfkomanda2025"],
   ["8 – 9 sept. 2025", "Ntoyo (Lubero)", "≥ 60", "Villageois en deuil", "ADF (groupe lié à l'État islamique)", "adfntoyo2025"],
   ["Décembre 2025", "Uvira", "≥ 53", "Habitants d'Uvira (exécutions sommaires)", "M23 et forces rwandaises (HRW)", "hrw2026uv"],
   ["9 – 10 mai 2009", "Busurungi (Walikale)", "86 à 96", "Villageois, dont 25 enfants", "FDLR (HRW)", "hrw2009fd"]
  ].forEach(function (m) { W.AUTRES_MASSACRES.push(m); });

  W.FAQ.push(
    { q: "Combien de morts sont attribués à l'armée rwandaise, au M23 et aux autres forces étrangères ?", k: "morts bilan rdf rwanda armee rwandaise m23 afc frn red tabara adf fdlr ouganda tues combien chiffres forces etrangeres agresseurs", r: "Selon le rapport Mapping de l'ONU, l'armée rwandaise (APR) est mise en cause dans des massacres totalisant près de 12 000 morts au minimum parmi les plus meurtriers de 1996-2003, sans compter les dizaines de milliers de réfugiés tués en 1996-1997. La Cour internationale de justice attribue à l'Ouganda 10 000 à 15 000 morts (1998-2003). Pour le M23 et l'armée rwandaise : au moins 171 civils à Kishishe (2022), près de 3 000 corps à Goma (2025), au moins 319 civils à Rutshuru (juillet 2025). Les ADF ont tué des milliers de civils depuis 2014. Le tableau complet, avec les sources, est sur la page des Wazalendo.", h: "#/wazalendo?v=bilans", refs: ["mapping_fr", "cij2022b", "kishishe2022", "goma2025", "ohchr2025r"] },
    { q: "Les chiffres de morts sur la carte des Wazalendo sont-ils des morts causés par les Wazalendo ?", k: "chiffres morts carte wazalendo causes par wazalendo victimes territoire auteurs", r: "Non. Ce sont les victimes des massacres commis dans chaque territoire, et la colonne « Auteurs » donne les responsables désignés par l'ONU : surtout l'armée rwandaise et ses alliés (AFDL, RCD-Goma, M23), les ADF et les FDLR. Les abus signalés contre certains groupes wazalendo sont présentés à part, groupe par groupe.", h: "#/wazalendo?v=bilans", refs: ["mapping_fr"] },
    { q: "Combien de personnes le M23 a-t-il tuées ?", k: "m23 tue combien morts massacres kishishe rutshuru goma uvira bilan", r: "Il n'existe pas de total officiel. L'ONU a établi au moins 171 civils tués à Kishishe et Bambo (2022) et au moins 319 civils dans quatre villages de Rutshuru en juillet 2025, avec l'appui de membres de l'armée rwandaise ; près de 3 000 corps ont été recensés après la prise de Goma (2025) ; Human Rights Watch documente au moins 53 exécutions à Uvira (décembre 2025). Le M23 rejette ces conclusions.", h: "#/wazalendo?v=bilans", refs: ["kishishe2022", "ohchr2025r", "goma2025", "hrw2026uv"] }
  );

  /* Liens depuis les histoires vers les nouvelles pages */
  var PLUS = { "nationalite-banyamulenge": ["nationalite", "victimes"], "wazalendo-2022": ["wazalendo"], "wazalendo-2025": ["wazalendo"], "mai-mai-origines": ["wazalendo"], "maimai-1998": ["wazalendo", "mapping"], "gatumba-2004": ["victimes"], "uvira-1996": ["mapping", "victimes"], "pillage": ["preuves"], "sun-city": ["accords"], "m23-2025": ["accords", "wazalendo", "preuves"], "m23-2012": ["accords", "preuves"], "afdl": ["mapping"], "deuxieme-guerre": ["mapping", "accords"] };
  (W.EVENEMENTS || []).forEach(function (e) { if (PLUS[e.id]) e.liens = (e.liens || []).concat(PLUS[e.id]); });
})(window);
