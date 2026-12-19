/* Monganga — Lingala (bobongoli ya ntango moke ya APSA : esengeli kotalama lisusu na basali ya bokolongono oyo balobaka lingala).
   Ce qui n'est pas encore traduit reste en français. La reconnaissance de la voix en lingala n'est
   pas encore proposée par les navigateurs : on essaie ln-CD, sinon l'application propose l'écrit et
   les images. Un service en ligne (par exemple le modèle Chirp de Google Cloud, qui reconnaît le
   lingala) pourra être ajouté plus tard, avec un compte que seul APSA peut ouvrir. */
window.MG_LANG.ln = {
  nom: "Lingala", statut: "Bobongoli ya ntango moke, esengeli kotalama", reco: "ln-CD", voix: "fr-FR",
  ui: {
    nav_accueil: "Ebandeli", nav_consult: "Kotalisa", nav_dossiers: "Mikanda", nav_biblio: "Bokono", nav_reglages: "Mibongiseli", verrouiller: "Kokanga",
    continuer: "Kokoba", valider: "Kondima", oui: "Iyo", non: "Te", nsp: "Nayebi te", aucun_signe: "Elembo moko te kati na oyo",
    t_qui: "Nani azali kotalisa ?", t_danger: "Bilembo ya likama", danger_intro: "Liboso, moto ya maladi azali na elembo moko kati na oyo sikoyo ? Pona nyonso oyo ezali solo.",
    t_corps: "Ozali koyoka pasi wapi ?", corps_intro: "Simba esika oyo ezali kosala pasi na elilingi. Okoki kosimba bisika ebele.",
    de_face: "Liboso", de_dos: "Nsima", agrandir_tete: "Komonisa motó monene", agrandir_ventre: "Komonisa libumu monene",
    t_problemes: "Nini ezali kotambola malamu te ?", choisir_problemes: "Pona likambo moko to ebele, to loba yango na mongongo na yo.",
    parler: "🎤 Loba nini ezali kosala yo", images: "Pona na bilili",
    t_questions: "Mituna moke", t_mesures: "Bimekeli", voir_pistes: "Tala makanisi", t_pistes: "Bokono oyo ekoki kozala", pas_diagnostic: "Oyo ezali naino diagnostic te. Ezali makanisi oyo monganga to infirmier asengeli kotala.",
    t_que_faire: "Nasala nini sikoyo ?", ecouter: "🔊 Yoka",
    voix_parler: "🎤 Fina mpo na koloba", voix_comprendre: "Kososola", voix_confirmer: "Ezali solo, kokoba"
  },
  F: {
    fievre_declaree: "Ozali na molunge (nzoto ya moto) ?", frissons: "Ozali koyoka malili mpe kolenga ?", cephalees: "Motó ezali kosala yo pasi ?", toux: "Ozali kokosola ?",
    diff_resp: "Ozali kopema na pasi ?", diarrhee: "Ozali na pulupulu ?", diarrhee_sang: "Makila ezali na bosoto ?", vomissements: "Ozali kosanza ?", douleur_abdo: "Libumu ezali kosala yo pasi ?",
    douleur_thorax: "Ntolo ezali kosala yo pasi ?", fatigue: "Olembi mingi ?", ictere: "Miso to poso ekomi ya jaune ?", brulure_mictionnelle: "Ozali koyoka pasi to moto ntango ozali kosuba ?",
    otalgie: "Litoi ezali kosala yo pasi ?", yeux_rouges: "Miso ekomi motane ?", convulsions: "Azalaki kokangama (kolenga, nzoto makasi, kokweya) ?", oedemes_jambes: "Makolo evimbi ?",
    demangeaisons: "Nzoto ezali koluluta yo ?", plaie: "Ozali na mpota ?", saignements: "Makila ezali kobima na zolo, na minu, to na masuba ?"
  },
  dangers: {
    e_boire: "Mwana akoki komela te to komela mabele te", e_vomit: "Mwana azali kosanza nyonso oyo azali kolia", e_conv: "Mwana akangamaki (kolenga) na bokono oyo", e_letha: "Mwana alali makasi, akoki kolamuka te",
    a_thorax: "Pasi makasi to kokangama na ntolo", a_resp: "Pasi makasi mpo na kopema, to bibebu ya bleu", a_saign: "Makila ebele ezali kobima mpe ezali kotelema te", a_sang: "Kosanza makila to bosoto ya moindo",
    g_saign: "Makila ezali kobima", g_conv: "Kokangama (kolenga)"
  },
  motifs: { fievre: "Molunge, nzoto ya moto", resp: "Kokosola, kopema pasi", diarrhee: "Pulupulu, kosanza", ventre: "Pasi ya libumu", tete: "Pasi ya motó", poitrine: "Pasi ya ntolo, motema",
    uro: "Masuba", peau: "Poso, mpota", yeux: "Miso", fatigue: "Kolemba", grossesse: "Likambo na zemi" },
  urg: { 1: ["Likama : sikoyo", "Kende SIKOYO na lopitalo to na centre de santé ya penepene. Kende na moto mosusu."], 2: ["Lelo na lopitalo", "Kende na lopitalo lelo."], 3: ["Centre de santé na ntango ya ngonga 24", "Kende na centre de santé liboso ya ngonga 24."], 5: ["Komibatela na ndako", "Okoki komibatela na ndako, kasi tala bilembo oyo esengeli kokende kotalisa."] },
  lexique: [
    [["molunge", "nzoto ya moto", "nzoto moto"], "fievre_declaree"], [["malili", "kolenga"], "frissons"], [["motoki"], "sueurs"],
    [["moto ezali kobeta", "pasi ya moto", "pasi na moto"], "cephalees"], [["kokosola", "kosola"], "toux"], [["kopema pasi", "mpema"], "diff_resp"],
    [["pulupulu"], "diarrhee"], [["makila na bosoto"], "diarrhee_sang"], [["kosanza", "nasanzi"], "vomissements"], [["libumu"], "douleur_abdo"], [["ntolo"], "douleur_thorax"],
    [["kolemba", "nalembi"], "fatigue"], [["kosuba pasi", "pasi ya kosuba"], "brulure_mictionnelle"], [["litoi", "matoi"], "otalgie"], [["miso motane"], "yeux_rouges"],
    [["makolo evimbi", "kovimba"], "oedemes_jambes"], [["mpota"], "plaie"]
  ]
};
