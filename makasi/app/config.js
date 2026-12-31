/* Réglages de Makasi. À remplir au moment de la mise en ligne. */
window.MAKASI = {
  version: '0.1 (aperçu)',
  // Adresse du serveur du coach IA (Worker Cloudflare, voir worker/coach.js). Vide = coach sans IA (réponses intégrées).
  COACH_URL: '../api/coach',
  // Programme de paiement APSA (apsasante.com/makasi/api/…, Paddle). Vide = paiement pas encore branché (aperçu).
  API: '../api/',
  // Clé publique APSA (la même que Kibo, Prières de la Foi et APSA Clinique) : vérifie les codes MK1 signés par APSA. Ne pas changer.
  CLE_PUBLIQUE: {"kty":"EC","crv":"P-256","x":"KPeUUVGvWf29-EGXF6vOyy_Kn0ax2msN4MEXhNxn0LY","y":"Dw0fymUOuEYRbrDoUK1ObOM-TvsJoqO382ZFoGfU1rw"},
  // true dans la version Google Play / App Store : l'essai d'1 mois et l'abonnement passent par la boutique.
  BOUTIQUE: false,
  ESSAI_JOURS: 14,
  // Date de lancement public (AAAA-MM-JJ). Les 6 premiers mois : prix de lancement, gardé à vie tant que l'abonné reste abonné.
  // Ensuite, nouveaux abonnés : prix de lancement + 25 % (PRIX_APRES). Grille voulue par Jacques le 30/12/2026.
  LANCEMENT: '',
  PRIX_APRES: { mensuel: '6,24 €', annuel: '37,49 €', annuelParMois: '3,12 €', economie: '-50 %' },
  PRIX: { mensuel: '4,99 €', annuel: '29,99 €', annuelParMois: '2,50 €', economie: '-50 %' }, // 50 % sous les prix habituels des applis de ce type (59,99 €/an, 9,99 €/mois), demande de Jacques le 30/12 ; à ajuster avec le prix exact de FitAI
  CONTACT: 'contact@apsasante.com',
  SITE: 'https://www.apsasante.com',
  APERCU: false // affiche les outils de test (simuler la fin de l'essai). Mettre false pour la version publique.
};
