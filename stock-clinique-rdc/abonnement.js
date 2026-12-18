/* ================================================================
   ABONNEMENT — réglages du FOURNISSEUR (à remplir par vous)
   ----------------------------------------------------------------
   Modifiez seulement les valeurs entre guillemets "" ou les nombres.
   Laissez "" pour un moyen de paiement que vous n'utilisez pas :
   il ne sera pas affiché aux clients.
   ================================================================ */
window.STOCK_ABONNEMENT = {
  fournisseur: "",          // votre nom ou celui de votre entreprise
  whatsapp: "250789437134", // votre numéro WhatsApp, format international sans + ni espaces (RDC : 243…)
  telephone: "+250 789 437 134", // numéro à appeler ; mettez de préférence un numéro congolais, ex. +243 81 234 5678
  email: "",                // facultatif

  essaiJours: 30,           // essai gratuit à la première ouverture
  rappelJours: 14,          // rappel affiché X jours avant la fin
  graceJours: 7,            // jours d'utilisation encore permis après la fin

  devise: "USD",            // en RDC, les cliniques paient en dollars
  formules: [               // prix en dollars ; null = « prix à demander »
    { nom: "1 mois",  jours: 31,  prix: 15 },
    { nom: "3 mois",  jours: 92,  prix: 45 },
    { nom: "12 mois", jours: 366, prix: 150 },   // 2 mois offerts
  ],

  /* Mobile Money en RDC. Écrivez votre numéro (ou code marchand) pour chaque opérateur utilisé ;
     ce qui reste vide n'est pas montré aux clients. « ussd » : laissez "" tant que le code exact
     (envoi d'argent avec numéro et montant) n'a pas été vérifié auprès de l'opérateur. */
  mobileMoney: [
    { titre: "M-Pesa (Vodacom)", numero: "", nom: "", ussd: "" },
    { titre: "Orange Money",     numero: "", nom: "", ussd: "" },
    { titre: "Airtel Money",     numero: "", nom: "", ussd: "" },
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
