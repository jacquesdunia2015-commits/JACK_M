/* ================================================================
   ABONNEMENT — réglages du FOURNISSEUR (à remplir par vous)
   ----------------------------------------------------------------
   Modifiez seulement les valeurs entre guillemets "" ou les nombres.
   Laissez "" pour un moyen de paiement que vous n'utilisez pas :
   il ne sera pas affiché aux clients.
   ================================================================ */
window.STOCK_ABONNEMENT = {
  fournisseur: "APSA — Actions pour la Promotion de la Santé en Afrique", // affiché dans l'application (« Créée par »)
  sigle: "APSA",
  adresse: "Avenue Mulige n° 29, quartier Kasika, commune de Karisimbi, Goma (Nord-Kivu), RDC",
  site: "",                 // adresse du site web de l'APSA quand il sera en ligne (https://…)
  whatsapp: "243999870833", // numéro WhatsApp, format international sans + ni espaces
  telephone: "+243 999 870 833", // numéro à appeler
  email: "",                // facultatif

  essaiJours: 30,           // essai gratuit à la première ouverture
  rappelJours: 14,          // rappel affiché X jours avant la fin
  graceJours: 7,            // jours d'utilisation encore permis après la fin

  devise: "USD",            // en RDC, les cliniques paient en dollars
  /* Prix standard pour toutes les formations sanitaires (en dollars).
     6 mois : 20 % de réduction (60 $ → 48 $, soit 8 $ par mois).
     12 mois : 30 % de réduction (120 $ → 84 $, soit 7 $ par mois). */
  formules: [
    { nom: "1 mois",  jours: 31,  prix: 10 },
    { nom: "6 mois",  jours: 183, prix: 48, sansRemise: 60,  remise: 20 },
    { nom: "12 mois", jours: 366, prix: 84, sansRemise: 120, remise: 30 },
  ],
  /* Tarif de lancement : après l'essai gratuit, l'abonnement d'un mois coûte 5 $
     pendant les 6 premiers mois de chaque clinique, puis 10 $. */
  lancement: { prix: 5, mois: 6 },

  /* Mobile Money en RDC. Écrivez votre numéro (ou code marchand) pour chaque opérateur utilisé ;
     ce qui reste vide n'est pas montré aux clients. « ussd » : laissez "" tant que le code exact
     (envoi d'argent avec numéro et montant) n'a pas été vérifié auprès de l'opérateur. */
  mobileMoney: [
    { titre: "M-Pesa (Vodacom)", numero: "", nom: "", ussd: "" },
    { titre: "Orange Money",     numero: "", nom: "", ussd: "" },
    { titre: "Airtel Money",     numero: "+243 999 870 833", nom: "APSA", ussd: "" },
  ],

  mtn: { code: "", nom: "", ussd: "" },      // MTN n'existe pas en RDC : laisser vide
  airtel: { numero: "", nom: "", ussd: "" }, // (ancien réglage, utilisez plutôt mobileMoney ci-dessus)
  carte: {                  // Visa / Mastercard : lien de paiement (Flutterwave, Stripe Payment Link…)
    lien: "",               // doit commencer par https://
  },

  /* Paiement AUTOMATIQUE : adresse de votre serveur d'abonnement (dossier serveur-abonnement),
     ex. "https://stock-abonnement.onrender.com". Laissez "" tant qu'il n'est pas en ligne :
     seule la méthode manuelle (payer puis envoyer la preuve) sera proposée. */
  serveur: "",

  /* Clé publique : sert à vérifier les codes d'activation que VOUS signez
     avec votre clé privée (outil fournisseur). Ne la changez que si vous
     créez une nouvelle paire de clés. */
  clePublique: {"kty":"EC","crv":"P-256","x":"KPeUUVGvWf29-EGXF6vOyy_Kn0ax2msN4MEXhNxn0LY","y":"Dw0fymUOuEYRbrDoUK1ObOM-TvsJoqO382ZFoGfU1rw"},
};
