/* Compteur de visiteurs de l'APSA (voir visites/visites.js) : aucun cookie, rien n'est gardé sur le téléphone du visiteur.
   La visite est envoyée quand la page est restée visible deux secondes. Les appareils de l'administrateur peuvent être exclus
   depuis la page de gestion (rubrique Visiteurs du site).
   En bas de la page, tout le monde voit le total des visiteurs depuis l'ouverture du site et ceux du jour (choix de Jacques,
   23 déc. 2026), dans la langue choisie sur le site. Les pays et les pages vues restent dans la page de gestion. */
(function () {
  /* ---------- Affichage public : « 1 234 visiteurs depuis l'ouverture du site · aujourd'hui : 27 » ----------
     Traductions faites par IA pour les langues nationales et régionales, comme le reste du site : à faire relire. */
  var T = {
    fr: ["visiteurs depuis l’ouverture du site", "aujourd’hui"], en: ["visitors since the site opened", "today"],
    es: ["visitantes desde la apertura del sitio", "hoy"], pt: ["visitantes desde a abertura do site", "hoje"],
    de: ["Besucher seit dem Start der Website", "heute"], nl: ["bezoekers sinds de opening van de site", "vandaag"],
    ar: ["زائر منذ افتتاح الموقع", "اليوم"], zh: ["位访客（自网站开通以来）", "今天"], hi: ["आगंतुक (साइट शुरू होने से)", "आज"],
    ln: ["bapaya banda site efungwamaki", "lelo"], sw: ["wageni tangu tovuti ifunguliwe", "leo"], lua: ["benyi kubangila site wakabanga", "lelu"],
    kg: ["bankwenda banda site me kangulama", "bubu yai"], rw: ["abashyitsi kuva urubuga rwafungurwa", "uyu munsi"],
    bm: ["lajɛlikɛlaw kabini siti dayɛlɛla", "bi"], wo: ["ganu yi dalee ba site bi ubbeeku", "tey"], ha: ["baƙi tun buɗe shafin", "yau"],
    yo: ["àlejò láti ìgbà tí a ti ṣí ojú-òpó náà", "lónìí"], ff: ["koɗo gila udditaa site oo", "hannde"], tw: ["ahɔho fi bere a wɔbuee wɛbsaet no", "ɛnnɛ"],
    ht: ["vizitè depi sit la louvri", "jodi a"], mfe: ["viziter depi ki sit-la finn ouver", "zordi"], kea: ["bizitantis desdi ki situ abri", "oji"]
  };
  var D = document, chiffres = null, boite = null;
  function langue() { var l = (D.documentElement.lang || "fr").toLowerCase().split("-")[0]; return T[l] ? l : "fr"; }
  function nombre(n, l) { try { return new Intl.NumberFormat(l === "fr" || l === "lua" || l === "kg" ? "fr-FR" : l).format(n); } catch (e) { return String(n); } }
  function dessiner() {
    if (!chiffres) return;
    if (!boite) {
      boite = D.createElement("p"); boite.id = "apsa-visiteurs"; boite.className = "notranslate"; boite.setAttribute("data-i18n-non", ""); boite.setAttribute("aria-live", "polite");
      boite.style.cssText = "margin:14px auto 6px;padding:8px 14px;max-width:calc(100% - 24px);width:fit-content;box-sizing:border-box;border-radius:999px;background:rgba(11,122,75,.12);border:1px solid rgba(11,122,75,.35);color:inherit;font:600 15px/1.4 system-ui,sans-serif;text-align:center;overflow-wrap:anywhere";
      var lieu = D.querySelector("[data-apsa-visiteurs]") || D.querySelector("footer") || D.body; lieu.appendChild(boite);
    }
    var l = langue(), t = T[l];
    boite.lang = l; boite.dir = l === "ar" ? "rtl" : "ltr";
    boite.textContent = "👁 " + nombre(chiffres.total, l) + " " + t[0] + " · " + t[1] + (l === "fr" || l === "ht" ? " : " : l === "zh" ? "：" : ": ") + nombre(chiffres.aujourdhui, l);
  }
  function charger() {
    try {
      fetch("/api/visites/public", { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (j && typeof j.total === "number") { chiffres = j; dessiner(); }
      }).catch(function () { });
    } catch (e) { }
  }
  try { new MutationObserver(dessiner).observe(D.documentElement, { attributes: true, attributeFilter: ["lang"] }); } catch (e) { }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", charger); else charger();

  /* ---------- Comptage de la visite ---------- */
  try {
    if (localStorage.getItem("apsa-visites-exclu") === "1") return;
    if (!/^https?:$/.test(location.protocol) || /^(localhost|127\.)/.test(location.hostname)) return;
  } catch (e) { /* stockage indisponible : on compte quand même */ }
  var envoye = false, vu = 0, debut = 0, minuterie = 0;
  function envoie() {
    if (envoye) return; envoye = true;
    var corps = JSON.stringify({ p: location.pathname, vu: vu, robot: !!navigator.webdriver });
    setTimeout(charger, 1500);                                                    // le visiteur se voit compté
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
