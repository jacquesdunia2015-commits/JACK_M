/* Réglages communs au site web et à l'application Kibo.
   Remplissez ces champs une fois (voir SITE.md) : le site et l'application les utilisent tous les deux. */
window.KIBO = {
  // Lien de paiement de l'abonnement mensuel (Stripe Payment Link, Flutterwave, Paystack, PayPal…).
  // Vide = l'abonnement se prend dans l'application installée depuis Google Play ou l'App Store.
  lienPaiement: '',
  // Adresse e-mail professionnelle de l'administrateur (ex. contact@votre-domaine.com).
  email: '',
  // Point d'envoi du formulaire de contact (ex. https://formspree.io/f/xxxxxx). Vide = ouverture de la messagerie.
  formulaire: '',
  // Liens des boutiques, à remplir après publication.
  playStore: '',
  appStore: '',
  // Fichier Android à installer directement (publié automatiquement par GitHub Actions).
  apk: 'https://github.com/jacquesdunia2015-commits/JACK_M/releases/download/kibo-test/Kibo-test.apk',
  prix: '2,99 $'
};
