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
  site: "https://apsasante.com", // site web de l'APSA (domaine acheté le 22 décembre 2026)
  siteProchain: "", // ancien réglage : le domaine apsasante.com est en service depuis le 22 décembre 2026
  whatsapp: "243999870833", // numéro WhatsApp, format international sans + ni espaces
  telephone: "+243 999 870 833", // numéro à appeler
  email: "contact@apsasante.com", // adresse du site apsasante.com (marche quand le domaine et la boîte mail seront créés)

  essaiJours: 30,           // essai gratuit à la première ouverture
  rappelJours: 14,          // rappel affiché X jours avant la fin
  graceJours: 7,            // jours d'utilisation encore permis après la fin

  devise: "USD",            // en RDC, les cliniques paient en dollars
  /* Prix standard pour toutes les formations sanitaires (en dollars), base 10 $ par mois.
     3 mois : 10 % de réduction (30 $ → 27 $, soit 9 $ par mois).
     6 mois : 20 % de réduction (60 $ → 48 $, soit 8 $ par mois).
     12 mois : 30 % de réduction (120 $ → 84 $, soit 7 $ par mois).
     2 ans : 35 % de réduction (240 $ → 156 $, soit 6,50 $ par mois).
     4 ans : 40 % de réduction (480 $ → 288 $, soit 6 $ par mois).
     5 ans : 50 % de réduction (600 $ → 300 $, soit 5 $ par mois). */
  formules: [
    { nom: "1 mois",  jours: 31,   prix: 10 },
    { nom: "3 mois",  jours: 92,   prix: 27,  sansRemise: 30,  remise: 10 },
    { nom: "6 mois",  jours: 183,  prix: 48,  sansRemise: 60,  remise: 20 },
    { nom: "12 mois", jours: 366,  prix: 84,  sansRemise: 120, remise: 30 },
    { nom: "2 ans",   jours: 731,  prix: 156, sansRemise: 240, remise: 35 },
    { nom: "4 ans",   jours: 1461, prix: 288, sansRemise: 480, remise: 40 },
    { nom: "5 ans",   jours: 1826, prix: 300, sansRemise: 600, remise: 50 },
  ],
  /* Tarif de lancement : après l'essai gratuit, l'abonnement d'un mois coûte 5 $
     pendant les 6 premiers mois de chaque clinique, puis 10 $. */
  lancement: { prix: 5, mois: 6 },

  /* Mobile Money en RDC. Écrivez votre numéro (ou code marchand) pour chaque opérateur utilisé ;
     ce qui reste vide n'est pas montré aux clients. « ussd » : laissez "" tant que le code exact
     (envoi d'argent avec numéro et montant) n'a pas été vérifié auprès de l'opérateur. */
  mobileMoney: [
    { titre: "M-Pesa (Vodacom)", numero: "", nom: "", ussd: "", pays: "RDC" },
    { titre: "Orange Money",     numero: "", nom: "", ussd: "", pays: "RDC" },
    { titre: "Airtel Money",     numero: "+243 999 870 833", nom: "APSA", ussd: "", pays: "RDC" },
    { titre: "Africell Money",   numero: "", nom: "", ussd: "", pays: "RDC" },
    /* Autres pays : remplissez le numéro quand vous aurez un compte dans ce pays.
       « pays » sert au choix « Votre pays » de l'écran de paiement. */
    { titre: "MTN Mobile Money", numero: "", nom: "", ussd: "", pays: "Rwanda" },
    { titre: "Airtel Money",     numero: "", nom: "", ussd: "", pays: "Rwanda" },
    { titre: "M-Pesa",           numero: "", nom: "", ussd: "", pays: "Kenya" },
    { titre: "M-Pesa (Vodacom)", numero: "", nom: "", ussd: "", pays: "Tanzanie" },
    { titre: "Wave",             numero: "", nom: "", ussd: "", pays: "Sénégal" },
    { titre: "Orange Money",     numero: "", nom: "", ussd: "", pays: "Sénégal" },
    { titre: "Wave",             numero: "", nom: "", ussd: "", pays: "Côte d'Ivoire" },
    { titre: "MTN Mobile Money", numero: "", nom: "", ussd: "", pays: "Côte d'Ivoire" },
    { titre: "Orange Money",     numero: "", nom: "", ussd: "", pays: "Mali" },
    { titre: "MTN Mobile Money", numero: "", nom: "", ussd: "", pays: "Cameroun" },
    { titre: "MTN Mobile Money", numero: "", nom: "", ussd: "", pays: "Ghana" },
  ],

  /* Paiement en ligne pour le reste du monde (PayPal, Flutterwave, Paystack, Stripe…).
     Mettez le lien de paiement fourni par le service (https://…). Ce qui reste vide n'est pas montré.
     Le choix des services est préparé dans la tâche « paiements et plan mondial ». */
  liensPaiement: [
    { titre: "PayPal", lien: "", pays: "" },
    { titre: "Flutterwave", lien: "", pays: "" },
    { titre: "Paystack", lien: "", pays: "" },
    { titre: "Stripe", lien: "", pays: "" },
  ],

  /* Moyens de paiement À VENIR, montrés en gris sous « Bientôt disponibles » avec l'annonce
     d'un communiqué aux abonnés. Noms seulement : pas de logos tant qu'APSA n'a pas de contrat
     avec ces services (Visa et Mastercard réservent leurs logos aux commerçants qui les acceptent).
     Quand un moyen est ouvert, retirez-le d'ici et remplissez son numéro ou son lien plus haut. */
  bientot: ["Visa", "M-Pesa (Vodacom)", "Orange Money", "Africell Money", "Mastercard", "PayPal"],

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

/* ================================================================
   ÉDITION INTERNATIONALE (adresse …/international/app/)
   ----------------------------------------------------------------
   Même application, payée par Paddle (carte bancaire, PayPal, Apple Pay,
   Google Pay selon le pays du client). Pas de Mobile Money RDC ni d'adresse
   en RDC : Paddle n'accepte pas les vendeurs qui opèrent depuis la RDC.
   Le bouton Paddle n'apparaît que si le programme de paiement du site
   répond que Paddle est en service (clés enregistrées dans Cloudflare).
   ================================================================ */
if (window.APSA_EDITION === "international") Object.assign(window.STOCK_ABONNEMENT, {
  adresse: "",
  whatsapp: "",   // pas de numéro sur l'édition internationale (décision de Jacques, 22 déc. 2026) : contact par e-mail
  telephone: "",
  mobileMoney: [],
  liensPaiement: [],
  bientot: [],
  mtn: { code: "", nom: "", ussd: "" },
  airtel: { numero: "", nom: "", ussd: "" },
  carte: { lien: "" },
  serveur: "",
  paddle: true,             // paiement en ligne par le programme du site (…/api/payer, moyen « paddle »)
});
