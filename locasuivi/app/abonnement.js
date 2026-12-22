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

  essaiJours: 30,     // essai gratuit dès l'ouverture du compte, sans limite de logements
  rappelJours: 7,     // bandeau « pensez à renouveler » X jours avant la fin
  graceJours: 7,      // jours encore permis après la fin (essai ou abonnement), puis lecture seule
  devise: "USD",

  /* Prix fixés par APSA (20 décembre 2026) :
     - tout le monde a 30 jours gratuits dès l'ouverture du compte ;
     - Bailleur : 3 $ par mois pendant les 6 premiers mois (tarif de lancement), puis 5 $ par mois ;
     - Agence (grandes agences) : 5 $ par mois pendant les 6 premiers mois, puis 10 $ par mois.
     logements = nombre maximum de logements suivis avec cette formule. */
  formules: [
    { id: "B", nom: "Bailleur", logements: 15, prixMois: 5,  lancement: 3 },
    { id: "A", nom: "Agence",   logements: 60, prixMois: 10, lancement: 5 },
  ],
  /* Locataires (espace Annonces) : 1 mois gratuit, puis à partir de 2 $ par mois (prix fixé par APSA le 20 décembre 2026). */
  locataire: { nom: "Locataire", prixMois: 2 },
  /* Adresse de LocaSuivi en ligne, utilisée par le bouton « Partager ». À changer si l'adresse change (ex. : locasuivi.apsasante.com). */
  lienApp: "https://locasuivi.jacquesdunia2015.workers.dev",
  lancementMois: 6,   // durée du tarif de lancement, comptée après les 30 jours gratuits
  joursParMois: 31,   // durée donnée par un code d'activation d'un mois

  /* Mobile Money en RDC : numéro (ou code marchand) par opérateur. Vide = non affiché. */
  mobileMoney: [
    { titre: "Airtel Money",     numero: "+243 999 870 833", nom: "APSA" },
    { titre: "M-Pesa (Vodacom)", numero: "", nom: "" },
    { titre: "Orange Money",     numero: "", nom: "" },
  ],
  carte: { lien: "" },
  /* Moyens de paiement annoncés pour plus tard (affichés en gris sous « Bientôt disponibles »).
     Pas de logos : Visa et Mastercard réservent leurs logos aux marchands qui les acceptent déjà. */
  bientot: ["Visa", "Mastercard", "M-Pesa", "Orange Money", "MTN Mobile Money", "PayPal"],   // lien de paiement par carte (https://…), quand il existera

  /* Clé publique APSA : la même que pour APSA Clinique. Les codes LocaSuivi (LS1.…)
     sont signés avec la clé privée d'APSA dans l'Espace APSA (dossier apsa/). */
  clePublique: {"kty":"EC","crv":"P-256","x":"KPeUUVGvWf29-EGXF6vOyy_Kn0ax2msN4MEXhNxn0LY","y":"Dw0fymUOuEYRbrDoUK1ObOM-TvsJoqO382ZFoGfU1rw"},
};
