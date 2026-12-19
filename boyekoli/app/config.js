/* ================================================================
   BOYEKOLI — réglages d'APSA
   Modifiez seulement les valeurs entre guillemets ou les nombres.
   Les tarifs peuvent aussi être changés dans l'application
   (espace Administrateur APSA > Tarifs) : ce qui est changé là
   remplace ces valeurs sur le téléphone de l'administrateur.
   ================================================================ */
window.BOY_CONFIG = {
  app: "Boyekoli",
  slogan: "Cours, exercices et préparation aux examens, pour la RDC",
  apsa: "APSA — Actions pour la Promotion de la Santé en Afrique",
  adresse: "Avenue Mulige n° 29, quartier Kasika, commune de Karisimbi, Goma (Nord-Kivu), RDC",
  telephone: "+243 999 870 833",
  whatsapp: "243999870833",            // format international sans + ni espaces
  email: "contact@apsasante.com",
  sites: ["apsasante.jacquesdunia2015.workers.dev", "apsasante.com"],

  devise: "FC",
  tauxDollar: 2266,                    // francs congolais pour 1 dollar (taux indicatif BCC, 9 oct. 2026)
  essaiJours: 7,                       // essai gratuit de la formule Plus à l'inscription d'un élève

  /* Formules élève (prix en francs congolais) */
  formulesEleve: [
    { id: "essentiel", nom: "Essentiel", prix: 7000, jours: 31, detail: "Tous les cours enregistrés de sa classe, téléchargements hors ligne, tous les exercices, fiches de résultats." },
    { id: "plus", nom: "Plus", prix: 16000, jours: 31, detail: "Essentiel + cours en direct en groupe + questions à un enseignant." },
    { id: "pack-enafep", nom: "Pack ENAFEP", prix: 15000, jours: 92, detail: "6e primaire : leçons, exercices et examens blancs pendant 3 mois." },
    { id: "pack-etat", nom: "Pack Examen d'État", prix: 23000, jours: 92, detail: "4e année des humanités : leçons, exercices et examens blancs pendant 3 mois." },
    { id: "annee-etat", nom: "Examen d'État, année complète", prix: 50000, jours: 366, detail: "Toute l'année scolaire, pour une option." },
  ],
  /* Réductions sur Essentiel et Plus selon la durée */
  durees: [
    { mois: 1, remise: 0 }, { mois: 3, remise: 10 }, { mois: 6, remise: 20 }, { mois: 12, remise: 30 },
  ],
  remiseFamille: 30,                   // % de réduction à partir du 2e enfant d'une famille

  /* Formules enseignant (retenues sur les gains, jamais payées d'avance) */
  formulesEnseignant: [
    { id: "publieur", nom: "Enseignant Publieur", prix: 5000, detail: "Publier des leçons, vidéos, audios et exercices. Part du fonds enseignants selon l'usage de ses leçons." },
    { id: "accompagnateur", nom: "Enseignant Accompagnateur", prix: 11000, detail: "Publieur + cours en direct, séances individuelles et à domicile. Garde 85 % de chaque séance." },
  ],
  partEnseignants: 50,                 // % des abonnements Essentiel et Plus versé au fonds des enseignants
  partSeance: 85,                      // % d'une séance individuelle gardé par l'enseignant
  offreLancementProfs: "Les 100 premiers enseignants validés ne paient rien pendant 3 mois.",

  /* Paiement manuel : numéros affichés aux clients (laisser "" pour ne pas afficher) */
  mobileMoney: [
    { titre: "Airtel Money", numero: "+243 999 870 833", nom: "APSA" },
    { titre: "M-Pesa (Vodacom)", numero: "", nom: "" },
    { titre: "Orange Money", numero: "", nom: "" },
  ],
  /* Paiement automatique (agrégateur Mobile Money) : adresse du serveur quand il existera */
  serveurPaiement: "",

  /* Clé publique : vérifie les codes d'activation signés par APSA (clé privée gardée par APSA) */
  clePublique: {"kty":"EC","crv":"P-256","x":"ton2FL7YzDmr-3Y1NBYra7T4i4xvmfoIfjyLqdCPMEw","y":"5UJ28cycCwZs8rBrMNqndKZd1JzIkLcOqG6bSziOdUU"},
};
