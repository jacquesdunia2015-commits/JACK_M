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
  // Point d'envoi du formulaire de contact (ex. https://formspree.io/f/xxxxxx). Vide = ouverture de la messagerie.
  formulaire: '',
  // Liens des boutiques, à remplir après publication.
  playStore: '',
  appStore: '',
  // Fichier Android à installer directement (publié automatiquement par GitHub Actions).
  apk: 'https://github.com/jacquesdunia2015-commits/JACK_M/releases/latest/download/Kibo-test.apk',
  prix: '2,99 $'
};
