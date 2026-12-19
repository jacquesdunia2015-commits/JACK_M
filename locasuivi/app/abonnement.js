/* ================================================================
   LOCASUIVI — réglages de l'ABONNEMENT (à remplir par APSA)
   ----------------------------------------------------------------
   Modifiez seulement les valeurs entre guillemets "" ou les nombres.
   Un moyen de paiement laissé vide ("") n'est pas montré aux clients.
   ================================================================ */
window.LOCA_ABONNEMENT = {
  fournisseur: "APSA — Actions pour la Promotion de la Santé en Afrique",
  sigle: "APSA",
  adresse: "Avenue Mulige n° 29, quartier Kasika, commune de Karisimbi, Goma (Nord-Kivu), RDC",
  site: "https://apsasante.jacquesdunia2015.workers.dev",
  whatsapp: "243999870833",          // format international, sans + ni espaces
  telephone: "+243 999 870 833",
  email: "contact@apsasante.com",

  essaiJours: 30,     // essai gratuit complet (sans limite de logements)
  rappelJours: 7,     // bandeau « pensez à renouveler » X jours avant la fin
  graceJours: 7,      // jours encore permis après la fin
  devise: "USD",

  /* Formules PROPOSÉES (à confirmer par APSA).
     logements = nombre maximum de logements suivis avec cette formule. */
  gratuit: { nom: "Découverte", logements: 2 },
  formules: [
    { id: "B", nom: "Bailleur", logements: 15, prixMois: 5 },
    { id: "A", nom: "Agence",   logements: 60, prixMois: 20, auDela: "0,30 $ par logement au-delà de 60 (sur devis)" },
  ],
  durees: [
    { mois: 1,  jours: 31,  remise: 0 },
    { mois: 3,  jours: 92,  remise: 10 },
    { mois: 6,  jours: 183, remise: 20 },
    { mois: 12, jours: 366, remise: 30 },
  ],

  /* Mobile Money en RDC : numéro (ou code marchand) par opérateur. Vide = non affiché. */
  mobileMoney: [
    { titre: "Airtel Money",     numero: "+243 999 870 833", nom: "APSA" },
    { titre: "M-Pesa (Vodacom)", numero: "", nom: "" },
    { titre: "Orange Money",     numero: "", nom: "" },
  ],
  carte: { lien: "" },   // lien de paiement par carte (https://…), quand il existera

  /* Clé publique APSA : la même que pour APSA Clinique. Les codes LocaSuivi (LS1.…)
     sont signés avec la clé privée d'APSA dans l'Espace APSA (dossier apsa/). */
  clePublique: {"kty":"EC","crv":"P-256","x":"KPeUUVGvWf29-EGXF6vOyy_Kn0ax2msN4MEXhNxn0LY","y":"Dw0fymUOuEYRbrDoUK1ObOM-TvsJoqO382ZFoGfU1rw"},
};
