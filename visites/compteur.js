/* Compteur de visiteurs de l'APSA (voir visites/visites.js) : aucun cookie, rien n'est gardé sur le téléphone du visiteur.
   La visite est envoyée quand la page est restée visible deux secondes. Les appareils de l'administrateur peuvent être exclus
   depuis la page de gestion (rubrique Visiteurs du site). */
(function () {
  try {
    if (localStorage.getItem("apsa-visites-exclu") === "1") return;
    if (!/^https?:$/.test(location.protocol) || /^(localhost|127\.)/.test(location.hostname)) return;
  } catch (e) { /* stockage indisponible : on compte quand même */ }
  var envoye = false, vu = 0, debut = 0, minuterie = 0;
  function envoie() {
    if (envoye) return; envoye = true;
    var corps = JSON.stringify({ p: location.pathname, vu: vu, robot: !!navigator.webdriver });
    try { if (navigator.sendBeacon && navigator.sendBeacon("/api/visite", new Blob([corps], { type: "text/plain" }))) return; } catch (e) { }
    try { fetch("/api/visite", { method: "POST", body: corps, keepalive: true, credentials: "same-origin", headers: { "Content-Type": "text/plain" } }); } catch (e) { }
  }
  function suivre() {
    if (envoye) return;
    if (document.visibilityState === "visible") { debut = Date.now(); clearTimeout(minuterie); minuterie = setTimeout(function () { vu += Date.now() - debut; debut = 0; envoie(); }, 2000); }
    else { clearTimeout(minuterie); if (debut) { vu += Date.now() - debut; debut = 0; } }
  }
  document.addEventListener("visibilitychange", suivre);
  suivre();
})();
