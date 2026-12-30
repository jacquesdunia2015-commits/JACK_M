/* LaboPrép : achats intégrés Google Play et App Store (emballage Capacitor + extension cordova-plugin-purchase).
   Sur le site web, ce fichier ne fait rien. À tester sur un vrai téléphone avant publication. */
(function () {
  "use strict";
  const IDS = ["laboprep_annuel", "laboprep_trimestre", "laboprep_mensuel"];
  function demarrer() {
    if (!window.CdvPurchase || !(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) return;
    const { store, ProductType, Platform } = window.CdvPurchase;
    const plateforme = window.Capacitor.getPlatform() === "ios" ? Platform.APPLE_APPSTORE : Platform.GOOGLE_PLAY;
    store.register(IDS.map(id => ({ id, type: ProductType.PAID_SUBSCRIPTION, platform: plateforme })));
    const maj = () => {
      const actif = IDS.some(id => store.owned(id));
      window.LP_STORE = {
        actif,
        produits: IDS.map(id => { const p = store.get(id, plateforme); return p ? { id, titre: p.title, prix: p.pricing ? p.pricing.price : "" } : null; }).filter(Boolean),
        acheter: id => { const p = store.get(id, plateforme), o = p && p.getOffer(); if (o) o.order(); },
        gerer: () => store.manageSubscriptions(plateforme),
        restaurer: () => store.restorePurchases(),
      };
      if (window.LP_APP) window.LP_APP.rendre();
    };
    store.when().productUpdated(maj).approved(t => t.verify()).verified(r => r.finish()).receiptUpdated(maj);
    window.LP_STORE = { actif: false, produits: [] };
    store.initialize([plateforme]).then(maj);
  }
  document.addEventListener("deviceready", demarrer, false);
  if (document.readyState !== "loading") setTimeout(demarrer, 0);
})();
