/* Réglages communs au site web et à l'application Kibo.
   Remplissez ces champs une fois (voir SITE.md) : le site et l'application les utilisent tous les deux. */
window.KIBO = {
  // Liens de paiement de l'abonnement mensuel, un par moyen de paiement (voir SITE.md).
  // Laissez vide un moyen non utilisé : son bouton n'apparaît pas.
  paiements: {
    mobileMoney: '',   // Flutterwave, Paystack ou pawaPay : MTN MoMo, Airtel Money, M-Pesa, Orange Money…
    carte: '',         // Stripe Payment Link : Visa, Mastercard, Apple Pay, Google Pay
    paypal: ''         // PayPal : abonnement (bouton « S'abonner »)
  },
  // Adresse e-mail professionnelle de l'administrateur (ex. contact@votre-domaine.com).
  email: '',
  // Point d'envoi du formulaire de contact du site Kibo : programme APSA (apsasante.com/kibo/api/demande).
  // Chaque message est gardé dans /gestion.html et arrive par e-mail dans la boîte de l'APSA. Vide = ouverture de la messagerie.
  formulaire: 'api/demande',
  // Liens des boutiques, à remplir après publication.
  playStore: '',
  appStore: '',
  // Fichier Android à installer directement (publié automatiquement par GitHub Actions).
  apk: 'https://github.com/jacquesdunia2015-commits/JACK_M/releases/latest/download/Kibo-test.apk',
  prix: '2,99 $',

  // ---- APSA : éditeur de Kibo (coordonnées affichées dans l'application et les guides) ----
  apsa: {
    nom: 'APSA, Actions pour la Promotion de la Santé en Afrique',
    whatsapp: '',   // pas de numéro sur Kibo (application internationale) : contact par e-mail (décision de Jacques, 22 déc. 2026)
    telephone: '',
    email: 'contact@apsasante.com',
    site: 'https://apsasante.com'
  },
  // Paiement Mobile Money à la main : le client envoie l'argent à un de ces numéros, puis la preuve à APSA sur WhatsApp,
  // et APSA lui envoie un code d'activation (créé dans /gestion.html). Laissez numero vide : la ligne n'est pas affichée.
  mobileMoney: [
    { titre: 'Airtel Money', numero: '', nom: 'APSA' },   // pas de numéro : Kibo est internationale (décision de Jacques, 22 déc. 2026)
    { titre: 'MTN Mobile Money', numero: '', nom: 'APSA' }   // numéro MTN à écrire ici
  ],
  // Ligne « autres moyens de paiement disponibles plus tard » (noms en texte, sans logos de marques) ; false = ne pas l'afficher.
  bientot: true,
  // Bouton « Partager » : adresse publique de Kibo envoyée sur WhatsApp, Facebook, X, etc.
  partage: { url: 'https://apsasante.com/kibo/' },
  // Programme de paiement APSA (site apsasante, dossier paiement/). Adresse relative à l'application.
  // Vide = pas de paiement en ligne : seuls les codes envoyés par APSA sont proposés.
  api: '../api/',
  // Formules, dans le MÊME ordre et aux MÊMES prix que la liste « kibo » de paiement/worker.js (les prix du serveur font foi).
  formules: [
    { nom: '1 mois', prix: 2.99 }
  ],
  // Clé publique APSA : vérifie les codes d'activation (préfixe KB1) signés par APSA. Ne pas changer.
  clePublique: {"kty":"EC","crv":"P-256","x":"KPeUUVGvWf29-EGXF6vOyy_Kn0ax2msN4MEXhNxn0LY","y":"Dw0fymUOuEYRbrDoUK1ObOM-TvsJoqO382ZFoGfU1rw"}
};
