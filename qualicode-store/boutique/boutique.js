/* QualiCode, version boutiques (Google Play, Galaxy Store, AppGallery).
   Chargé avant l'application : il pose window.QC_BOUTIQUE, que js/payments.js et js/mobile.js lisent.
   Règle Google Play : aucun bouton, lien ni numéro qui mène à un paiement hors de Google Play. */
(function () {
  var R = window.QC_BOUTIQUE_REGLAGE || { paiement: "code" };
  window.QC_BOUTIQUE = { paiement: R.paiement, version: R.version };
  document.documentElement.classList.add("boutique", "boutique-" + R.paiement);
})();
