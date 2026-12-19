// Tests de LocaSuivi (Node 22 + jsdom) : node tests/test.js [dossier app]
// npm install jsdom@24 (dans un dossier à part) puis NODE_PATH=…/node_modules node tests/test.js
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"), { webcrypto } = require("crypto");
const APP = process.argv[2] || path.join(__dirname, "..", "app");
const lire = f => fs.readFileSync(path.join(APP, f), "utf8");
let ok = 0, ko = 0;
const t = (nom, c) => { if (c) ok++; else { ko++; console.log("ÉCHEC :", nom); } };
const b64u = u => Buffer.from(u).toString("base64url");

async function demarrer(stock = {}, avant) {
  const html = lire("index.html").replace(/<script src="[^"]+"><\/script>/g, "");
  const dom = new JSDOM(html, { url: "https://exemple.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window, erreurs = [];
  Object.defineProperty(w, "crypto", { value: webcrypto }); w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  w.HTMLDialogElement.prototype.close = function () { this.open = false; };
  w.matchMedia = () => ({ matches: false, addEventListener() { } });
  w.print = () => { }; w.open = () => null; w.scrollTo = () => { }; w.confirm = () => true; w.alert = () => { };
  w.URL.createObjectURL = () => "blob:x";
  w.localStorage.setItem("locasuivi.langue", "fr");
  for (const [k, v] of Object.entries(stock)) w.localStorage.setItem(k, v);
  w.addEventListener("error", e => erreurs.push(e.message));
  w.eval(lire("abonnement.js"));
  if (avant) avant(w);
  w.eval(lire("langues.js"));
  try { w.eval(lire("app.js")); } catch (e) { erreurs.push(String(e && e.stack || e)); }
  await new Promise(r => setTimeout(r, 30));
  return { w, erreurs, $: s => w.document.querySelector(s) };
}
const attendre = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  // 1. Premier lancement
  let { w, erreurs, $ } = await demarrer();
  t("pas d'erreur au démarrage", !erreurs.length); if (erreurs.length) console.log(erreurs);
  t("écran de bienvenue", /Bienvenue dans LocaSuivi/.test($("#vue").textContent));
  t("logo APSA en haut", $("header .logo img").getAttribute("src") === "logo-apsa.png");
  $("#fBienvenue [name=bailleur]").value = "Maison Test";
  $("#fBienvenue").dispatchEvent(new w.Event("submit", { cancelable: true }));
  await attendre(10);
  t("tableau de bord après bienvenue", /Tableau de bord/.test($("#vue").textContent));
  t("essai gratuit affiché", /Essai gratuit/.test($("#vue").textContent));

  // 2. Exemple + toutes les vues dans toutes les langues
  $("[data-act]") ; w.LocaSuivi.D = w.LocaSuivi.D; // accès
  w.document.body.insertAdjacentHTML("beforeend", '<button id="bDemo" data-act="demo"></button>'); $("#bDemo").click(); await attendre(10);
  const D = w.LocaSuivi.D;
  t("exemple chargé", D.biens.length === 4 && D.baux.length === 3);
  const vues = ["tableau", "paiements", "baux", "biens", "locataires", "calendrier", "rapports", "reglages", "aide", "bail/" + D.baux[0].id, "recu/" + D.paiements[0].id];
  for (const lg of Object.keys(w.LOCA_LANGUES)) {
    const sel = $("#choixLangue"); sel.value = lg; sel.dispatchEvent(new w.Event("change"));
    for (const v of vues) { w.location.hash = "#/" + v; await attendre(5); }
  }
  t("aucune erreur dans les vues et les langues", !erreurs.length); if (erreurs.length) console.log(erreurs.slice(0, 5));
  const sel = $("#choixLangue"); sel.value = "fr"; sel.dispatchEvent(new w.Event("change"));

  // 3. Calcul des loyers
  const { calculBail } = w.LocaSuivi;
  const auj = new Date(); const k = (n) => { const d = new Date(auj.getFullYear(), auj.getMonth() + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
  const c0 = calculBail(D.baux[0]); // 6 mois payés depuis -5 + 1 avance
  t("bail 0 : pas d'arriéré", c0.arrieres === 0);
  t("bail 0 : avance sur le mois prochain", c0.couvertJusque === k(1));
  const c1 = calculBail(D.baux[1]); // 300 x 4 mois dus (-3..0), payé 750
  t("bail 1 : arriérés = 450 (si l'échéance du mois est passée)", auj.getDate() >= 5 ? c1.arrieres === 450 : c1.arrieres === 150);
  const c2 = calculBail(D.baux[2]); // 80 x 3 mois (-2..0), payé 80, échéance le 1er
  t("bail 2 : arriérés = 160", c2.arrieres === 160);
  t("bail 2 : mois de retard marqués", c2.mois.filter(m => m.etat === "retard").length === 2);
  // paiement partiel
  const bx = { id: "x", debut: `${k(-1)}-01`, loyer: 100, jour: 1, devise: "USD" }; D.baux.push(bx);
  D.paiements.push({ id: "p1", bailId: "x", date: `${k(-1)}-02`, montant: 130 });
  const cx = calculBail(bx, `${k(0)}-15`);
  t("partiel : mois en cours partiel, reste 70", cx.mois[1].etat === "partiel" && cx.mois[1].reste === 70 && cx.arrieres === 70);
  const mc = w.LocaSuivi.moisCouverts(D.paiements.find(p => p.id === "p1"));
  t("reçu : 2 mois couverts dont 1 partiel", mc.length === 2 && mc[0].complet && !mc[1].complet);
  D.paiements = D.paiements.filter(p => p.id !== "p1"); D.baux = D.baux.filter(b => b.id !== "x");

  // 4. Relance : lien WhatsApp avec message
  w.location.hash = "#/bail/" + D.baux[1].id; await attendre(5);
  w.document.querySelector('[data-act="relancer"]').click(); await attendre(5);
  const msg = $("#txtRel").value;
  t("message de rappel en tshiluba (langue du locataire)", /Moyo Jeanne Mbuyi/.test(msg) && /450|150/.test(msg));
  w.document.querySelector('[data-act="fermer"]').click();

  // 5. Enregistrer un paiement → reçu
  w.location.hash = "#/tableau"; await attendre(5);
  w.document.querySelector('[data-act="nouveauPaiement"]').click(); await attendre(5);
  const f = $("#dlgForm"); f.elements.bailId.value = D.baux[2].id; f.elements.bailId.dispatchEvent(new w.Event("change"));
  t("montant suggéré = arriérés", f.elements.montant.value === "160");
  f.dispatchEvent(new w.Event("submit", { cancelable: true })); await attendre(10);
  t("reçu affiché après paiement", /Reçu de loyer/.test($("#vue").textContent) && /LS-0001[0-9]/.test($("#vue").textContent));
  t("bail 2 à jour", calculBail(D.baux[2]).arrieres === 0);

  // 6. Sauvegarde dans localStorage
  const stock = JSON.parse(w.localStorage.getItem("locasuivi.v1"));
  t("données enregistrées", stock.paiements.length === D.paiements.length);
  w.close();

  // 7. Abonnement : limite gratuite et code d'activation signé
  const cle = await webcrypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const pub = await webcrypto.subtle.exportKey("jwk", cle.publicKey);
  const signer = async charge => { const p = b64u(Buffer.from(JSON.stringify(charge))); const s = new Uint8Array(await webcrypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, cle.privateKey, new TextEncoder().encode(p))); return `LS1.${p}.${b64u(s)}`; };
  const vieux = JSON.parse(JSON.stringify(stock)); vieux.reglages.essaiDebut = "2026-01-01";
  ({ w, erreurs, $ } = await demarrer({ "locasuivi.v1": JSON.stringify(vieux) }, w2 => { w2.LOCA_ABONNEMENT.clePublique = { kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y }; }));
  let a = w.LocaSuivi.etatAbo();
  t("après l'essai, sans code : formule gratuite, 2 logements", a.type === "gratuit" && a.limite === 2);
  t("4 logements > 2 : lecture seule", a.lectureSeule === true && /lecture seule/.test($("#vue").textContent));
  const fin = new Date(); fin.setMonth(fin.getMonth() + 3); const finS = fin.toISOString().slice(0, 10);
  const bon = await signer({ v: 1, a: "LS", c: "Exemple — Maison Kalinda", d: finS, f: "Bailleur · 3 mois", n: 15, e: "2026-12-19", i: "abc" });
  const autreNom = await signer({ v: 1, a: "LS", c: "Autre bailleur", d: finS, f: "Bailleur", n: 15 });
  const autreApp = await signer({ v: 1, c: "Exemple — Maison Kalinda", d: finS, f: "1 mois" });
  let p = await w.LocaSuivi.lireCode(bon); t("code valide lu", p.n === 15);
  let refus = ""; try { await w.LocaSuivi.lireCode(autreApp); } catch (e) { refus = e; } t("code d'une autre app refusé", !!refus);
  refus = ""; try { await w.LocaSuivi.lireCode((() => { const i = bon.lastIndexOf(".") + 10; return bon.slice(0, i) + (bon[i] === "A" ? "B" : "A") + bon.slice(i + 1); })()); } catch (e) { refus = e; } t("code modifié refusé", !!refus);
  w.document.querySelector('[data-act="abonnement"]').click(); await attendre(5);
  $("#dlgForm").elements.code.value = autreNom; $("#dlgForm").dispatchEvent(new w.Event("submit", { cancelable: true })); await attendre(30);
  t("code pour un autre nom refusé", /Autre bailleur/.test($("#dlgErr").textContent));
  $("#dlgForm").elements.code.value = bon; $("#dlgForm").dispatchEvent(new w.Event("submit", { cancelable: true })); await attendre(30);
  a = w.LocaSuivi.etatAbo();
  t("abonnement activé : 15 logements, plus de lecture seule", a.type === "abonne" && a.limite === 15 && !a.lectureSeule);
  t("pas d'erreur côté abonnement", !erreurs.length); if (erreurs.length) console.log(erreurs);
  w.close();

  // 8. Installation : manifeste, icônes, service worker
  const man = JSON.parse(lire("manifest.webmanifest"));
  t("manifeste : standalone + icônes 192 et 512", man.display === "standalone" && man.icons.some(i => i.sizes === "192x192") && man.icons.some(i => i.sizes === "512x512"));
  const sw = lire("sw.js"), liste = [...sw.matchAll(/"\.\/([^"]+)"/g)].map(m => m[1]).filter(Boolean);
  t("service worker : tous les fichiers existent", liste.every(f => fs.existsSync(path.join(APP, f)) || (console.log("manque", f), false)));
  console.log(`${ok} réussi(s), ${ko} échec(s)`); process.exit(ko ? 1 : 0);
})();
