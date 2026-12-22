/* ================================================================
   ABONNEMENT — réglages du FOURNISSEUR (à remplir par vous)
   ----------------------------------------------------------------
   Modifiez seulement les valeurs entre guillemets "" ou les nombres.
   Laissez "" pour un moyen de paiement que vous n'utilisez pas :
   il ne sera pas affiché aux clients.
   ================================================================ */
window.STOCK_ABONNEMENT = {
  fournisseur: "",          // votre nom ou celui de votre entreprise
  whatsapp: "250789437134", // votre numéro WhatsApp, format international sans + ni espaces, ex. 250788123456
  telephone: "+250 789 437 134", // numéro à appeler, ex. +250 788 123 456
  email: "",                // facultatif

  essaiJours: 30,           // essai gratuit à la première ouverture
  rappelJours: 14,          // rappel affiché X jours avant la fin
  graceJours: 7,            // jours d'utilisation encore permis après la fin

  devise: "RWF",
  formules: [               // prix : mettez un nombre, ex. 15000 ; null = « prix à demander »
    { nom: "1 mois",  jours: 31,  prix: null },
    { nom: "3 mois",  jours: 92,  prix: null },
    { nom: "12 mois", jours: 366, prix: null },
  ],

  mtn: {                    // MTN Mobile Money (MoMo Pay)
    code: "+250 789 437 134", // votre code marchand MoMo Pay, ou votre numéro MoMo
    nom: "",                // nom qui s'affiche au client quand il paie
    ussd: "*182*1*1*{code}*{montant}#", // code MoMo « envoyer de l'argent » (numéro au format 07…) ; à vérifier auprès de MTN
  },
  airtel: {                 // Airtel Money
    numero: "",             // votre numéro ou code marchand Airtel Money
    nom: "",
    ussd: "",               // facultatif, à vérifier auprès d'Airtel
  },
  carte: {                  // Visa / Mastercard (lien de paiement IremboPay, Stripe Payment Link, Flutterwave…)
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
