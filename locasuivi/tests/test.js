// Tests de LocaSuivi (Node 22 + jsdom) : node tests/test.js [dossier app]
// npm install jsdom@24 (dans un dossier à part) puis NODE_PATH=…/node_modules node tests/test.js
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), { webcrypto } = require("crypto");
const vc = new VirtualConsole(); vc.on("jsdomError", e => { if (!/navigation/.test(e.message)) console.log("jsdom :", e.message); });
const APP = process.argv[2] || path.join(__dirname, "..", "app");
const lire = f => fs.readFileSync(path.join(APP, f), "utf8");
let ok = 0, ko = 0;
const t = (nom, c) => { if (c) ok++; else { ko++; console.log("ÉCHEC :", nom); } };
const b64u = u => Buffer.from(u).toString("base64url");

async function demarrer(stock = {}, avant) {
  const html = lire("index.html").replace(/<script src="[^"]+"><\/script>/g, "");
  const dom = new JSDOM(html, { url: "https://exemple.test/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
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
  return { w, erreurs, $: s => w.document.querySelector(s), stock: () => Object.fromEntries(Object.keys(w.localStorage).map(k => [k, w.localStorage.getItem(k)])) };
}
const attendre = ms => new Promise(r => setTimeout(r, ms));
const $$hint = w => [...w.document.querySelectorAll("#lkHint i")].filter(i => i.textContent.trim());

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
  t("après l'essai et 7 jours, sans code : lecture seule", a.type === "expire" && a.lectureSeule === true && /lecture seule/.test($("#vue").textContent));
  t("lecture seule : ajouter un logement ouvre l'abonnement", (() => { w.document.body.insertAdjacentHTML("beforeend", '<button id="bNb" data-act="nouveauBien"></button>'); $("#bNb").click(); return /Abonnement LocaSuivi/.test($("#dlgForm").textContent); })());
  t("tarif de lancement passé : 5 $ et 10 $ par mois", /5 \$ par mois/.test($("#dlgForm").textContent) && /10 \$ par mois/.test($("#dlgForm").textContent) && !/3 \$ par mois/.test($("#dlgForm").textContent));
  w.document.querySelector('#dlgForm [data-act="fermer"]').click();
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

  // 7b. Prix pendant l'essai (tarif de lancement) et 7 jours après l'essai
  ({ w, erreurs, $ } = await demarrer());
  $("#fBienvenue [name=bailleur]").value = "Bailleur Neuf"; $("#fBienvenue").dispatchEvent(new w.Event("submit", { cancelable: true })); await attendre(120);
  if ($("#lock").open) $("#lkX").click();
  a = w.LocaSuivi.etatAbo();
  t("30 jours gratuits dès l'ouverture du compte, sans limite", a.type === "essai" && a.reste === 29 && a.limite === Infinity);
  w.document.body.insertAdjacentHTML("beforeend", '<button id="bAb" data-act="abonnement"></button>'); $("#bAb").click(); await attendre(5);
  const txtAb = $("#dlgForm").textContent;
  t("Bailleur : 3 $ puis 5 $ ; Agence : 5 $ puis 10 $", /3 \$ par mois/.test(txtAb) && /5 \$ par mois/.test(txtAb) && /puis 5 \$ par mois/.test(txtAb) && /puis 10 \$ par mois/.test(txtAb));
  t("Airtel Money affiché, autres moyens « Bientôt disponibles »", /\+243 999 870 833/.test(txtAb) && /Bientôt disponibles/.test(txtAb) && /PayPal/.test(txtAb) && /communiqué/.test(txtAb));
  const fl = w.LocaSuivi.finLancement(), dEss = new Date(); dEss.setDate(dEss.getDate() + 30); dEss.setMonth(dEss.getMonth() + 6); dEss.setDate(dEss.getDate() - 1);
  t("lancement jusqu'à 6 mois après l'essai", fl === `${dEss.getFullYear()}-${String(dEss.getMonth() + 1).padStart(2, "0")}-${String(dEss.getDate()).padStart(2, "0")}`);
  w.close();
  const ilya = n => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const v2 = JSON.parse(JSON.stringify(stock)); v2.reglages.essaiDebut = ilya(33);
  ({ w, erreurs, $ } = await demarrer({ "locasuivi.v1": JSON.stringify(v2), "locasuivi.essai": ilya(33) }));
  a = w.LocaSuivi.etatAbo();
  t("essai fini depuis 3 jours : on peut encore travailler, avec un avertissement", a.type === "graceEssai" && !a.lectureSeule && /encore travailler/.test($("#vue").textContent));
  w.close();

  // 8. Saisie par les formulaires : logement, locataire (depuis le bail), bail, fin de bail, dépense, réglages
  ({ w, erreurs, $ } = await demarrer());
  const soumettre = async () => { $("#dlgForm").dispatchEvent(new w.Event("submit", { cancelable: true })); await attendre(15); };
  const remplir = o => { for (const [k, v] of Object.entries(o)) { const e = $("#dlgForm").elements[k]; if (e.type === "checkbox") e.checked = !!v; else e.value = v; } };
  $("#fBienvenue [name=bailleur]").value = "Agence Formulaires"; $("#fBienvenue").dispatchEvent(new w.Event("submit", { cancelable: true })); await attendre(120);
  if ($("#lock").open) $("#lkX").click();
  w.location.hash = "#/biens"; await attendre(5);
  w.document.querySelector('[data-act="nouveauBien"]').click(); await attendre(5);
  remplir({ nom: "", loyer: "" }); await soumettre(); t("formulaire logement : champs obligatoires vérifiés", $("#dlg").open && !$("#dlgErr").hidden);
  remplir({ nom: "Villa Lac", loyer: "250", adresse: "Av. du Lac 3, Goma" }); await soumettre();
  let Dx = w.LocaSuivi.D; t("logement ajouté par le formulaire", Dx.biens.length === 1 && Dx.biens[0].loyer === 250);
  w.document.querySelector('[data-act="nouveauBail"]').click(); await attendre(5);
  remplir({ bienId: Dx.biens[0].id, locId: "+" }); await soumettre(); await attendre(60);
  t("nouveau locataire ouvert depuis le bail", /Ajouter un locataire/.test($("#dlgForm").textContent));
  remplir({ nom: "Grace Kahindo", tel: "0991234567" }); await soumettre(); await attendre(80);
  t("retour au bail avec le locataire choisi", /Nouveau bail|Modifier le bail/.test($("#dlgForm").textContent) && $("#dlgForm").elements.locId.value === Dx.locataires[0].id);
  remplir({ debut: "2026-10-01", loyer: "250", jour: "5" }); await soumettre();
  Dx = w.LocaSuivi.D; t("bail créé", Dx.baux.length === 1 && Dx.baux[0].locId === Dx.locataires[0].id);
  w.location.hash = "#/bail/" + Dx.baux[0].id; await attendre(5);
  w.document.querySelector('[data-act="cloreBail"]').click(); await attendre(5); remplir({ date: "2026-12-31" }); await soumettre();
  t("bail terminé, logement libre", w.LocaSuivi.D.baux[0].clos === "2026-12-31");
  w.location.hash = "#/rapports"; await attendre(5);
  w.document.querySelector('[data-act="nouvelleDepense"]').click(); await attendre(5); remplir({ objet: "Peinture", montant: "40" }); await soumettre();
  t("dépense enregistrée", w.LocaSuivi.D.depenses.length === 1 && /Peinture/.test($("#vue").textContent));
  w.location.hash = "#/reglages"; await attendre(5);
  $("#fReg [name=adresse]").value = "Goma"; $("#fReg").dispatchEvent(new w.Event("submit", { cancelable: true })); await attendre(5);
  t("réglages enregistrés", w.LocaSuivi.D.reglages.adresse === "Goma");
  t("pas d'erreur dans les formulaires", !erreurs.length); if (erreurs.length) console.log(erreurs);
  w.close();

  // 9. Comptes : nom d'utilisateur + mot de passe (comme Kibo)
  ({ w, erreurs, $ } = await demarrer());
  $("#fBienvenue [name=bailleur]").value = "Maison Compte"; $("#fBienvenue").dispatchEvent(new w.Event("submit", { cancelable: true })); await attendre(150);
  t("après le premier écran, LocaSuivi propose de créer un compte", $("#lock").open && /Protégez vos loyers/.test($("#lkH").textContent));
  const lk = async (o) => { for (const [k, v] of Object.entries(o)) $("#" + k).value = v; $("#lkW").dispatchEvent(new w.Event("input")); $("#lkF").dispatchEvent(new w.Event("submit", { cancelable: true })); await attendre(1500); };
  await lk({ lkU: "jacques", lkW: "court1!", lkC: "court1!" }); t("mot de passe trop court refusé", /8 caractères/.test($("#lkE").textContent));
  await lk({ lkW: "motdepasse1", lkC: "motdepasse1" }); t("mot de passe sans signe refusé", /signe/.test($("#lkE").textContent));
  await lk({ lkW: "Loyers#2026", lkC: "Loyers#2027" }); t("confirmation différente refusée", /identiques/.test($("#lkE").textContent));
  t("indices du mot de passe affichés", $$hint(w).length === 3);
  await lk({ lkU: "jacques", lkW: "Loyers#2026", lkC: "Loyers#2026" });
  t("code de secours affiché", $("#codeD").open && /^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/.test($("#cdV").textContent));
  const secours = $("#cdV").textContent;
  t("Continuer bloqué tant que la case n'est pas cochée", $("#cdGo").disabled);
  $("#cdOk").checked = true; $("#cdOk").dispatchEvent(new w.Event("change")); $("#cdGo").click(); await attendre(20);
  t("message de bienvenue au nom de l'utilisateur", $("#hiD").open && /jacques/.test($("#hiT").textContent) && /LocaSuivi/.test($("#hiT").textContent));
  $("#hiGo").click(); await attendre(20);
  await w.LocaSuivi.attendre(); await attendre(50);
  let st = Object.fromEntries(Object.keys(w.localStorage).map(k => [k, w.localStorage.getItem(k)]));
  const cles = Object.keys(st);
  t("données chiffrées : plus de copie en clair", !("locasuivi.v1" in st) && cles.some(k => k.startsWith("locasuivi.donnees-")) && !Object.values(st).some(v => /Maison Compte/.test(v)));
  t("bouton Verrouiller visible", !$("#btnVerrou").hidden);
  w.close();
  // Réouverture : écran de connexion
  ({ w, erreurs, $ } = await demarrer(st));
  t("à la réouverture : connexion obligatoire, rien d'affiché derrière", $("#lock").open && $("#lock").classList.contains("full") && $("#vue").textContent.trim() === "" && $("#lkX").hidden);
  t("nom d'utilisateur prérempli", $("#lkU").value === "jacques");
  await lk({ lkW: "Faux#mot1" }); t("mauvais mot de passe refusé", /incorrect/.test($("#lkE").textContent) && $("#lock").open);
  await lk({ lkW: "Loyers#2026" }); t("bon mot de passe : données ouvertes", !$("#lock").open && w.LocaSuivi.D.reglages.bailleur === "Maison Compte");
  // changer le mot de passe
  w.location.hash = "#/reglages"; await attendre(5);
  t("carte Mon compte dans Réglages", /Connecté : jacques/.test($("#vue").textContent));
  w.document.querySelector('[data-act="motDePasse"]').click(); await attendre(40);
  await lk({ lkO: "Loyers#2026", lkW: "Nouveau@2027", lkC: "Nouveau@2027" }); t("mot de passe changé", !$("#lock").open);
  st = Object.fromEntries(Object.keys(w.localStorage).map(k => [k, w.localStorage.getItem(k)])); w.close();
  // mot de passe oublié avec le code de secours
  ({ w, erreurs, $ } = await demarrer(st));
  $("#lkForgot").click(); await attendre(20);
  await lk({ lkR: "AAAA-BBBB-CCCC-DDDD", lkW: "Retour#2028", lkC: "Retour#2028" }); t("mauvais code de secours refusé", /Code de secours incorrect/.test($("#lkE").textContent));
  await lk({ lkR: secours.toLowerCase(), lkW: "Retour#2028", lkC: "Retour#2028" }); t("code de secours : nouveau mot de passe et données ouvertes", !$("#lock").open && w.LocaSuivi.D.reglages.bailleur === "Maison Compte");
  // deuxième compte sur le même appareil
  w.location.hash = "#/reglages"; await attendre(5);
  w.document.querySelector('[data-act="autreCompte"]').click(); await attendre(40);
  await lk({ lkU: "jacques", lkW: "Second#2026", lkC: "Second#2026" }); t("nom d'utilisateur déjà pris refusé", /existe déjà/.test($("#lkE").textContent));
  await lk({ lkU: "agence2", lkW: "Second#2026", lkC: "Second#2026" });
  $("#cdOk").checked = true; $("#cdOk").dispatchEvent(new w.Event("change")); $("#cdGo").click(); await attendre(20); $("#hiGo").click(); await attendre(20);
  t("deuxième compte : données vides, écran de bienvenue", /Bienvenue dans LocaSuivi/.test($("#vue").textContent) && w.LocaSuivi.compte.user === "agence2");
  t("l'essai gratuit ne recommence pas avec un nouveau compte", w.localStorage.getItem("locasuivi.essai") !== null);
  t("pas d'erreur côté comptes", !erreurs.length); if (erreurs.length) console.log(erreurs);
  await w.LocaSuivi.attendre(); st = Object.fromEntries(Object.keys(w.localStorage).map(k => [k, w.localStorage.getItem(k)])); w.close();
  // supprimer un compte
  ({ w, erreurs, $ } = await demarrer(st));
  $("#lkU").value = "agence2"; await lk({ lkW: "Second#2026" }); t("connexion au deuxième compte", w.LocaSuivi.compte && w.LocaSuivi.compte.user === "agence2");
  let recharge = false; w.location.reload = () => { recharge = true; };
  try { Object.defineProperty(w.location, "reload", { value: () => { recharge = true; } }); } catch (e) { }
  w.location.hash = "#/reglages"; await attendre(5);
  if (/Bienvenue dans LocaSuivi/.test($("#vue").textContent)) { $("#fBienvenue [name=bailleur]").value = "Agence 2"; $("#fBienvenue").dispatchEvent(new w.Event("submit", { cancelable: true })); await attendre(30); w.location.hash = "#/reglages"; await attendre(5); }
  w.document.querySelector('[data-act="supprimerCompte"]').click(); await attendre(40);
  await lk({ lkO: "Faux#1234" }); t("suppression : mot de passe vérifié", /incorrect/.test($("#lkE").textContent));
  await lk({ lkO: "Second#2026" });
  const restants = JSON.parse(w.localStorage.getItem("locasuivi.comptes")).list.map(a => a.user);
  t("compte supprimé, l'autre reste", restants.length === 1 && restants[0] === "jacques");
  w.close();

  // 10. Installation : manifeste, icônes, service worker
  const man = JSON.parse(lire("manifest.webmanifest"));
  t("manifeste : standalone + icônes 192 et 512", man.display === "standalone" && man.icons.some(i => i.sizes === "192x192") && man.icons.some(i => i.sizes === "512x512"));
  const sw = lire("sw.js"), liste = [...sw.matchAll(/"\.\/([^"]+)"/g)].map(m => m[1]).filter(Boolean);
  t("service worker : tous les fichiers existent", liste.every(f => fs.existsSync(path.join(APP, f)) || (console.log("manque", f), false)));
  console.log(`${ok} réussi(s), ${ko} échec(s)`); process.exit(ko ? 1 : 0);
})();
