/* Prières de la Foi, versions Google Play et App Store : abonnement par l'achat intégré de la boutique
   (cordova-plugin-purchase) et rappels par notifications locales (@capacitor/local-notifications).
   Définit window.PF_NATIF, lu par app.js. Aucun serveur : la boutique garde l'abonnement. */
(function () {
  var C = window.PF_CONFIG, P = C.boutiques.produits, ID = { annuel: P.annuel, mensuel: P.mensuel, famille: P.famille };
  var N = window.PF_NATIF = {
    actif: false, sansEssaiLocal: true,
    texteEssai: '21 jours d’essai gratuit pour un premier abonnement, puis le prix affiché. Tu es prévenu 2 jours avant la fin de l’essai.',
    acheter: function (id) {
      var s = window.CdvPurchase && CdvPurchase.store, p = s && s.get(ID[id]);
      var o = p && p.getOffer();
      if (!o) return Promise.reject(new Error('La boutique ne répond pas. Vérifiez la connexion, puis réessayez.'));
      return o.order().then(function (e) { if (e && e.code !== CdvPurchase.ErrorCode.PAYMENT_CANCELLED) throw new Error(e.message || 'Le paiement n’a pas abouti.'); });
    },
    restaurer: function () { return window.CdvPurchase ? CdvPurchase.store.restorePurchases().then(maj) : Promise.resolve(); },
    gerer: function () { if (window.CdvPurchase) CdvPurchase.store.manageSubscriptions(); },
    rappel: function (heure) {
      var LN = window.Capacitor && Capacitor.Plugins.LocalNotifications; if (!LN) return Promise.resolve();
      var h = heure.split(':');
      return LN.requestPermissions().then(function () { return LN.cancel({ notifications: [{ id: 1 }] }); }).then(function () {
        return LN.schedule({ notifications: [{ id: 1, title: 'Prière du jour', body: 'Un verset et une prière t’attendent.', schedule: { on: { hour: +h[0], minute: +h[1] }, repeats: true, allowWhileIdle: true } }] });
      });
    }
  };
  function maj() {
    var s = CdvPurchase.store, avant = N.actif;
    N.actif = Object.keys(ID).some(function (k) { return s.owned(ID[k]); });
    // Essai de la boutique : prévenir 2 jours avant la fin (19 jours après le début de l'essai).
    var LN = window.Capacitor && Capacitor.Plugins.LocalNotifications;
    s.verifiedPurchases.forEach(function (v) {
      if (v.isTrialPeriod && v.purchaseDate && LN) {
        var quand = new Date(v.purchaseDate + 19 * 864e5);
        if (quand > new Date()) LN.schedule({ notifications: [{ id: 2, title: 'Prières de la Foi', body: 'Ton essai gratuit se termine dans 2 jours. Tu peux résilier en un clic dans Plus > Mon abonnement.', schedule: { at: quand } }] });
      }
    });
    if (avant !== N.actif && window.PF_APP) PF_APP.montrer('accueil');
  }
  document.addEventListener('deviceready', function () {
    if (!window.CdvPurchase) return;
    var s = CdvPurchase.store, T = CdvPurchase.ProductType.PAID_SUBSCRIPTION;
    var plateforme = window.Capacitor && Capacitor.getPlatform() === 'ios' ? CdvPurchase.Platform.APPLE_APPSTORE : CdvPurchase.Platform.GOOGLE_PLAY;
    s.register(Object.keys(ID).map(function (k) { return { id: ID[k], type: T, platform: plateforme }; }));
    s.when().approved(function (t) { return t.verify(); }).verified(function (r) { r.finish(); maj(); }).finished(maj).receiptUpdated(maj);
    s.initialize([plateforme]).then(maj);
  }, false);
})();
