/* ================================================================
   LaboPrép : réglages d'APSA (version internationale : aucun numéro de téléphone)
   Modifiez seulement les valeurs entre guillemets ou les nombres.
   ================================================================ */
window.LP_CONFIG = {
  app: "LaboPrép",
  apsa: "APSA, Actions pour la Promotion de la Santé en Afrique",
  email: "contact@apsasante.com",
  site: "https://www.apsasante.com",
  siteTexte: "www.apsasante.com",

  /* Programme APSA (site apsasante) : essai, questions protégées. Adresse relative à l'application. */
  api: "../api/",

  /* Essai gratuit : toutes les fonctions ouvertes, sans carte. Après l'essai, l'accès est payant
     (règle RevenueCat 2026 : un accès payant après l'essai convertit bien mieux qu'un gratuit large).
     Reste gratuit après l'essai : la question du jour et les statistiques. */
  essaiJours: 14,                   // durée réglée côté serveur (laboprep/serveur.js) ; ici pour les textes
  rappelAvantFinJours: 2,           // bandeau et rappel « l'essai se termine dans 2 jours »

  /* Formules (dollars US). La formule mise en avant est l'annuelle. Mêmes prix sur le site et dans les boutiques. */
  formules: [
    { id: "annuel", nom: { fr: "12 mois", en: "12 months" }, prix: 59.99, mois: 12, avant: true },
    { id: "trimestre", nom: { fr: "3 mois", en: "3 months" }, prix: 29.99, mois: 3 },
    { id: "mensuel", nom: { fr: "1 mois", en: "1 month" }, prix: 12.99, mois: 1 },
  ],

  /* Paiement en ligne (Paddle, version web). Adresse de la page de paiement LaboPrép une fois créée dans Paddle.
     Vide = le bouton « Payer en ligne » est remplacé par « Demander un code par e-mail ». */
  paiementUrl: "",

  /* Tuteur IA : adresse du programme APSA qui répond aux questions (à brancher sur le site apsasante).
     Vide = le bouton « Demander au tuteur IA » est caché. */
  tuteurApi: "",

  /* Clé publique APSA (la même que pour Kibo et APSA Clinique) : vérifie les codes d'activation
     signés par APSA, préfixe LP1, champ a = "laboprep". Ne pas changer. */
  clePublique: {"kty":"EC","crv":"P-256","x":"KPeUUVGvWf29-EGXF6vOyy_Kn0ax2msN4MEXhNxn0LY","y":"Dw0fymUOuEYRbrDoUK1ObOM-TvsJoqO382ZFoGfU1rw"},

  /* Durée d'un examen blanc : secondes par question */
  secondesParQuestion: 72,
};
