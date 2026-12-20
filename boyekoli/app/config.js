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

  /* Formules élève (prix en francs congolais). direct: true = accès aux cours en direct (accompagnement en direct). */
  formulesEleve: [
    { id: "essentiel", nom: "Essentiel", prix: 7000, jours: 31, direct: false, detail: "Tous les cours de sa classe (PDF, audio, vidéo des enseignants), tous les exercices, examens blancs, fiches de résultats." },
    { id: "plus", nom: "Plus", prix: 16000, jours: 31, direct: true, detail: "Essentiel + accompagnement en direct : cours en direct avec les enseignants (vidéo et son), questions à l'enseignant." },
    { id: "pack-enafep", direct: false, nom: "Pack ENAFEP", prix: 15000, jours: 92, detail: "6e primaire : leçons, exercices et examens blancs pendant 3 mois." },
    { id: "pack-etat", direct: false, nom: "Pack Examen d'État", prix: 23000, jours: 92, detail: "4e année des humanités : leçons, exercices et examens blancs pendant 3 mois." },
    { id: "annee-etat", direct: false, nom: "Examen d'État, année complète", prix: 50000, jours: 366, detail: "Toute l'année scolaire, pour une option." },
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
  /* Moyens de paiement À VENIR : montrés en gris sous « Bientôt disponibles », avec l'annonce d'un
     communiqué aux abonnés. Noms seulement, pas de logos tant qu'APSA n'a pas de contrat avec ces services.
     Quand un moyen est ouvert, retirez-le d'ici et mettez son numéro dans mobileMoney. */
  bientot: ["Visa", "M-Pesa", "Orange Money", "Mastercard", "PayPal", "MTN Mobile Money"],
  /* Paiement automatique (agrégateur Mobile Money) : adresse du serveur quand il existera */
  serveurPaiement: "",

  /* Clés publiques : vérifient les codes d'activation signés par APSA (la clé privée reste chez APSA).
     Ajoutez dans clesPubliques la clé publique affichée par Administration > Codes d'activation. */
  clesPubliques: [],
};
