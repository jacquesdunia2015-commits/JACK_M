/* Réglages de Prières de la Foi (APSA). Les prix du serveur (paiement/worker.js, liste APPS.priere) font foi :
   garder ici le MÊME ordre et les MÊMES prix. */
window.PF_CONFIG = {
  nom: 'Prières de la Foi',
  essaiJours: 21,
  apsa: { nom: 'APSA, Actions pour la Promotion de la Santé en Afrique', email: 'contact@apsasante.com', site: 'https://www.apsasante.com' },
  // Version internationale : aucun numéro de téléphone (décision de Jacques, 22 déc. 2026).
  youtube: 'https://www.youtube.com/channel/UCZZbBFuL4XwG6vCriNVn1EQ',   // chaîne « PRIERES DE LA FOI » (lien donné par Jacques le 30 déc. 2026)
  partage: 'https://apsasante.com/priere/',
  api: '../api/',          // programme de paiement APSA (apsasante.com/priere/api/…)
  // Formules : l'annuel est mis en avant et choisi par défaut.
  // Voix enregistrées (prière du jour) : langue -> voix disponibles, fichiers audio/<langue>/<femme|homme>/<thème>.mp3.
  // Vide tant que les voix ne sont pas faites : l'appli lit alors avec la voix du téléphone.
  audio: {},
  formules: [
    { id: 'annuel', nom: '1 an', prix: 39.99, detail: 'soit 3,33 $ par mois', avant: true },
    { id: 'mensuel', nom: '1 mois', prix: 6.99, detail: '' },
    { id: 'famille', nom: 'Famille, 1 an', prix: 59.99, detail: 'jusqu’à 6 personnes' }
  ],
  // Clé publique APSA (la même que Kibo et APSA Clinique) : vérifie les codes PF1 signés par APSA. Ne pas changer.
  clePublique: {"kty":"EC","crv":"P-256","x":"KPeUUVGvWf29-EGXF6vOyy_Kn0ax2msN4MEXhNxn0LY","y":"Dw0fymUOuEYRbrDoUK1ObOM-TvsJoqO382ZFoGfU1rw"},
  // Boutiques (version emballée) : identifiants des produits d'abonnement à créer dans Google Play Console,
  // App Store Connect et RevenueCat. Voir natif/LISEZ-MOI.md.
  boutiques: { entitlement: 'premium', produits: { annuel: 'pf_premium_annuel', mensuel: 'pf_premium_mensuel', famille: 'pf_famille_annuel' } }
};
