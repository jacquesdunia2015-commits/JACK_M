/* Édition de APSA Clinique, choisie par l'adresse de la page :
 *   …/app/                → édition RDC (drapeau et couleurs de la RDC, Mobile Money)
 *   …/international/app/  → édition internationale (couleurs APSA, sans drapeau, paiement par Paddle)
 * Le code est le même pour les deux : seules les couleurs, le paiement et quelques textes changent. */
(function () {
  var e = /\/international\//.test(location.pathname) || window.APSA_EDITION === "international" ? "international" : "rdc";
  window.APSA_EDITION = e;
  document.documentElement.classList.add("edition-" + e);
})();
