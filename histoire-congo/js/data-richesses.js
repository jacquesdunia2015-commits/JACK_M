/* ==========================================================================
   RICHESSES DU SOUS-SOL : chiffres, gisements, photos et pillage
   Complète window.RESSOURCES (data-patrimoine.js). Chaque chiffre cite sa source ;
   quand les sources divergent, on le dit. Photos : images libres de Wikipédia
   (affichées quand Internet est disponible), sinon une illustration.
   ========================================================================== */
(function (W) {
  var R = W.REFERENCES, RL = W.REFERENCES_LIENS;
  var refs = {
    usgs2026: "U.S. Geological Survey. Mineral Commodity Summaries 2026 (cobalt, cuivre) et fiche pays Congo (Kinshasa), 2026.",
    usgs2022c: "U.S. Geological Survey. 2022 Minerals Yearbook : Congo (Kinshasa) (parts mondiales du cobalt, du tantale, du cuivre et du diamant).",
    arecoms2025: "ARECOMS (Autorité de régulation et de contrôle des marchés des substances minérales stratégiques). Décision n° 004/2025 sur les quotas d'exportation de cobalt (résumé par l'Agence internationale de l'énergie).",
    reuters2026cu: "Reuters / Mining Weekly. « Congo copper exports hit record levels », 16 septembre 2026.",
    iisd2026: "IISD. Country profile: Democratic Republic of the Congo, 2026 (production de Kamoa-Kakula).",
    barrick2025: "Barrick Mining. Résultats trimestriels 2025 et prévisions de production de Kibali.",
    ipis_diam: "IPIS. Diamonds in the DRC: a sector struggling to shine again ; et ministère des Mines de la RDC, statistiques d'exportation 2024.",
    avz2019: "AVZ Minerals. Estimation des ressources minérales du gisement de Roche Dure (Manono), 2019 ; accords KoBold – AVZ et KoBold – RDC (mai et juillet 2025).",
    onu_or: "Groupe d'experts de l'ONU sur la RDC (rapports 2014-2026) et articles de presse sur la contrebande d'or (Mining.com ; AllAfrica, juillet 2026).",
    reuters2025col: "Reuters. Analyses des données douanières du coltan rwandais, 2025.",
    amnesty2016: "Amnesty International et Afrewatch. « Voilà pourquoi on meurt » : les atteintes aux droits humains en RDC alimentent le commerce mondial du cobalt, janvier 2016.",
    sengier: "Williams, Susan. Spies in the Congo. The Race for the Ore that Built the Atomic Bomb. Londres : Hurst, 2016."
  };
  Object.keys(refs).forEach(function (k) { R[k] = refs[k]; });
  RL.usgs2026 = "https://www.usgs.gov/centers/national-minerals-information-center/congo-kinshasa";
  RL.arecoms2025 = "https://www.iea.org/policies/29138";
  RL.reuters2026cu = "https://www.miningweekly.com/article/congo-copper-exports-hit-record-levels-as-sales-to-us-and-europe-double-2026-09-16";
  RL.ipis_diam = "https://ipisresearch.be/publication/diamonds-in-the-drc-a-sector-struggling-to-shine-again/";
  RL.onu_or = "https://fr.allafrica.com/stories/202607020155.html";
  RL.amnesty2016 = "https://www.amnesty.org/fr/documents/afr62/3183/2016/fr/";

  var X = {
    cobalt: { photo: "en:Heterogenite;fr:Cobalt", legende: "Minerai de cobalt (hétérogénite) du Katanga",
      chiffres: [["≈ 73 – 75 %", "du cobalt extrait dans le monde vient de la RDC (USGS, 2024-2025)"], ["≈ 220 000 t", "produites en 2024 sur ≈ 290 000 t dans le monde (USGS)"], ["≈ 6 millions t", "de réserves connues, environ 55 % du total mondial (USGS)"], ["96 600 t / an", "plafond d'exportation fixé pour 2026 et 2027 (ARECOMS)"]],
      gisements: [["Kolwezi (Lualaba)", "Kamoto, Mutanda, KCC et des dizaines de sites artisanaux : la capitale mondiale du cobalt"], ["Tenke Fungurume et Kisanfu (Lualaba)", "mines géantes exploitées par le groupe chinois CMOC, dont la hausse de production a fait chuter les prix en 2024"], ["Likasi (Haut-Katanga)", "ancienne cité minière de la Gécamines"]],
      decision: "Pour faire remonter les prix et garder la valeur au pays, la RDC a suspendu ses exportations de cobalt le 22 février 2025, puis les a remplacées le 16 octobre 2025 par des quotas : 87 000 tonnes par an, plus 9 600 tonnes de réserve stratégique.",
      danger: "Des enfants et des adultes creusent à la main dans des puits dangereux ; Amnesty International a dénoncé le travail des enfants dès 2016. Une grande partie de la valeur est créée hors du Congo, où le minerai est raffiné.",
      refs: ["usgs2025", "usgs2026", "arecoms2025", "amnesty2016"] },
    cuivre: { photo: "en:Native copper;fr:Cuivre", legende: "Cuivre natif",
      chiffres: [["2ᵉ", "producteur mondial de cuivre depuis 2023, devant le Pérou, derrière le Chili (USGS)"], ["≈ 13 %", "du cuivre extrait dans le monde en 2024 (USGS)"], ["1,72 million t", "de cuivre exportées au seul premier semestre 2026, un record (Reuters)"], ["≈ 389 000 t", "produites en 2025 par Kamoa-Kakula, la plus grande mine du pays (IISD)"]],
      gisements: [["Kamoa-Kakula (Lualaba)", "l'un des gisements de cuivre à haute teneur les plus riches du monde, près de Kolwezi"], ["Kolwezi et Tenke Fungurume (Lualaba)", "cuivre et cobalt extraits ensemble"], ["Lubumbashi et Likasi (Haut-Katanga)", "berceau de l'Union minière, devenue Gécamines en 1967"]],
      decision: "Le cuivre est aujourd'hui la première exportation du pays. Le défi : raffiner davantage sur place et construire des routes et des voies ferrées pour l'évacuer.",
      danger: "Les contrats signés dans l'urgence (comme la convention Sicomines de 2008, renégociée en 2024) ont souvent laissé trop peu à l'État congolais.",
      refs: ["usgs2025", "usgs2026", "reuters2026cu", "iisd2026", "demaret1985"] },
    coltan: { photo: "en:Coltan;fr:Coltan", legende: "Coltan (colombo-tantalite)",
      chiffres: [["≈ 45 %", "du tantale extrait dans le monde vient de la RDC (USGS, 2022)"], ["≈ 9 %", "de l'étain mondial : 5ᵉ producteur (USGS, 2024)"], ["≈ 120 t / mois", "de coltan produites et taxées à Rubaya sous le contrôle du M23 (ONU, 2024)"], ["≥ 150 t", "de coltan exportées frauduleusement vers le Rwanda en 2024 (ONU)"]],
      gisements: [["Rubaya (Masisi, Nord-Kivu)", "l'une des plus grandes mines de coltan du monde, contrôlée par le M23 depuis avril 2024"], ["Bisie (Walikale, Nord-Kivu)", "l'une des mines d'étain (cassitérite) les plus riches du monde"], ["Manono (Tanganyika)", "coltan, étain et lithium dans d'immenses pegmatites"]],
      decision: "Le tantale du coltan est dans presque tous les téléphones, ordinateurs et avions. Il faut une traçabilité complète, de la mine à l'usine.",
      danger: "Selon les experts de l'ONU, le M23 gagne au moins 800 000 dollars par mois grâce aux taxes sur le coltan de Rubaya, et ce coltan est mélangé à la production rwandaise avant d'être vendu au monde.",
      refs: ["usgs2022c", "usgs2025", "experts_onu", "onu2001"] },
    or: { photo: "en:Gold nugget;fr:Pépite", legende: "Pépite d'or",
      chiffres: [["≈ 700 000 onces / an", "à Kibali, soit environ 21 à 23 tonnes d'or (objectif 2025 : 688 000 à 755 000 onces, Barrick)"], ["15 à 22 t / an", "d'or produites par les creuseurs artisanaux (estimation reprise par l'ONU)"], ["≈ 98 %", "de l'or artisanal sortait du pays en contrebande en 2013 (Groupe d'experts de l'ONU)"], ["≈ 62 t", "d'or exportées en un an par l'Ouganda, sans production équivalente (ONU, 2026)"]],
      gisements: [["Kibali (Haut-Uele)", "la plus grande mine d'or d'Afrique, exploitée par Barrick avec AngloGold Ashanti et la société d'État Sokimo"], ["Kilo-Moto (Ituri)", "exploité depuis 1905 ; zone de guerre en 1999-2003 et encore aujourd'hui"], ["Twangiza, Kamituga, Misisi (Sud-Kivu)", "or industriel et artisanal"]],
      decision: "L'or qui sort en contrebande enrichit des groupes armés et des pays voisins au lieu de construire nos écoles.",
      danger: "Des experts de l'ONU signalent en 2026 que de l'or de l'Ituri est introduit clandestinement en Ouganda, et que des installations au cyanure à Djugu ont produit entre une et deux tonnes d'or depuis 2023.",
      refs: ["barrick2025", "onu_or", "experts_onu"] },
    diamant: { photo: "en:Rough diamond;fr:Diamant", legende: "Diamant brut",
      chiffres: [["≈ 8 %", "des diamants extraits dans le monde (USGS, 2022)"], ["≈ 7 millions de carats", "exportés en 2024, +17 % sur un an (ministère des Mines)"], ["≈ 2/3", "de la production vient des creuseurs artisanaux (2024)"], ["9,5 millions → quelques dizaines de milliers", "de carats : la chute de la MIBA entre 1990 et aujourd'hui (IPIS)"]],
      gisements: [["Mbuji-Mayi (Kasaï-Oriental)", "siège de la MIBA, autrefois l'un des plus grands producteurs de diamants industriels du monde ; la SACIM fournit aujourd'hui 98 % de la production industrielle"], ["Tshikapa (Kasaï)", "diamants alluviaux exploités surtout par des creuseurs"]],
      decision: "Relancer la MIBA et mieux payer les creuseurs : c'est toute l'économie du Kasaï qui en dépend.",
      danger: "Les chiffres officiels divergent selon les administrations (en 2019 : 13,7, 14,0 ou 14,2 millions de carats). Le pays perd de l'argent quand il ne sait pas exactement ce qu'il produit.",
      refs: ["usgs2022c", "ipis_diam"] },
    lithium: { photo: "en:Spodumene;fr:Spodumène", legende: "Spodumène, minerai de lithium",
      chiffres: [["≈ 400 millions t", "de minerai à environ 1,65 % d'oxyde de lithium à Roche Dure (Manono), selon AVZ (2019)"], ["> 1 milliard $", "d'investissement annoncé par l'américain KoBold (2025)"], ["1 600 km²", "de nouveaux permis d'exploration demandés par KoBold (juillet 2025)"]],
      gisements: [["Manono (Tanganyika)", "l'un des plus grands gisements de lithium en roche dure connus au monde"]],
      decision: "Le lithium alimente les batteries des voitures électriques. Le Congo veut que les batteries soient aussi fabriquées chez lui, et pas seulement le minerai extrait.",
      danger: "Le gisement est au cœur d'un conflit : le permis de l'australien AVZ a été retiré et une partie confiée à une filiale du chinois Zijin, puis Kinshasa a signé avec KoBold en 2025, tandis qu'un arbitrage international est en cours.",
      refs: ["avz2019", "usgs2025"] },
    uranium: { photo: "en:Uraninite;fr:Uraninite", legende: "Uraninite, minerai d'uranium",
      chiffres: [["≈ 1 200 t", "de minerai de Shinkolobwe stockées à New York dès 1940, à l'initiative d'Edgar Sengier, puis utilisées par le projet Manhattan"], ["1945", "l'uranium congolais entre dans les bombes d'Hiroshima et de Nagasaki"]],
      gisements: [["Shinkolobwe (Haut-Katanga)", "mine d'uranium exceptionnellement riche, officiellement fermée"]],
      decision: "Le Congo a changé l'histoire du monde sans en recevoir la reconnaissance ni le bénéfice.",
      danger: "Des creusages illégaux ont été signalés autour de la mine fermée : un risque pour la santé et pour la sécurité mondiale.",
      refs: ["williams2016", "sengier"] },
    zinc: { photo: "en:Sphalerite;fr:Sphalérite", legende: "Sphalérite, minerai de zinc",
      chiffres: [["2024", "redémarrage de la mine de zinc de Kipushi, l'une des plus riches du monde"], ["Germanium", "extrait depuis peu des anciens déchets miniers de Lubumbashi (le « Big Hill ») par la Gécamines"]],
      gisements: [["Kipushi (Haut-Katanga)", "zinc et germanium"], ["Kisenge (Lualaba)", "manganèse"]],
      decision: "Le germanium sert aux fibres optiques et aux semi-conducteurs : un métal stratégique que le Congo peut vendre au monde.",
      danger: "Sans contrôle public, les déchets miniers sont parfois vendus à bas prix.",
      refs: ["usgs2025"] },
    petrole: { photo: "en:Lake Kivu;fr:Lac Kivu", legende: "Le lac Kivu, qui contient du méthane dissous",
      chiffres: [["≈ 20 000 barils / jour", "de pétrole produits au large de Muanda, ordre de grandeur souvent cité"], ["≈ 60 km³", "de méthane dissous dans le lac Kivu, partagé avec le Rwanda"], ["30 blocs", "pétroliers et gaziers mis aux enchères en 2022, dont certains dans des zones de forêt et de tourbières"]],
      gisements: [["Muanda (Kongo-Central)", "pétrole offshore et côtier"], ["Lac Kivu", "méthane"], ["Cuvette centrale et Graben Albertine", "blocs pétroliers en discussion"]],
      decision: "Le pétrole peut rapporter de l'argent, mais il ne doit pas détruire nos forêts et nos tourbières, trésors pour le climat mondial.",
      danger: "Le méthane du lac Kivu doit être extrait prudemment : un dégazage brutal serait mortel pour les riverains.",
      refs: ["alsdorf2016"] }
  };
  (W.RESSOURCES || []).forEach(function (r) { if (X[r.id]) { Object.keys(X[r.id]).forEach(function (k) { if (k === "refs") r.refs = (r.refs || []).concat(X[r.id].refs.filter(function (x) { return (r.refs || []).indexOf(x) < 0; })); else r[k] = X[r.id][k]; }); } });

  /* Le pillage en chiffres : ce que le Congo perd */
  W.PILLAGE = [
    ["2001", "Le Groupe d'experts de l'ONU décrit un « pillage massif », « systématique et organisé » des ressources du Congo par les armées étrangères et leurs alliés, et recommande un embargo sur les minerais venant du Rwanda, de l'Ouganda et du Burundi.", "onu2001"],
    ["2005 → 2022", "La Cour internationale de justice condamne l'Ouganda (2005), puis fixe les réparations à 325 millions de dollars, dont 60 millions pour le pillage des ressources naturelles (2022).", "cij2022"],
    ["2013", "Selon les experts de l'ONU, environ 98 % de l'or artisanal congolais sort du pays en contrebande.", "onu_or"],
    ["2024", "À Rubaya, le M23 taxe environ 120 tonnes de coltan par mois et gagne au moins 800 000 dollars par mois ; au moins 150 tonnes de coltan sont exportées frauduleusement vers le Rwanda.", "experts_onu"],
    ["2024 – 2025", "Des analyses de données douanières montrent que le Rwanda exporte bien plus de coltan qu'il n'en produit ; en mai 2024, sa banque centrale cesse de publier ses chiffres d'exportation.", "reuters2025col"],
    ["2026", "L'Ouganda déclare des exportations d'or record (environ 62 tonnes en un an) sans production équivalente ; de l'or de l'Ituri y est introduit clandestinement, selon l'ONU.", "onu_or"]
  ];
})(window);
