// Teste l'espace Annonces dans l'application (jsdom), branché sur le vrai serveur (src/worker.js) avec une fausse D1.
// Lancer : NODE_PATH=…/node_modules node tests/test-annonces.mjs
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { createRequire } from "node:module"; import { DatabaseSync } from "node:sqlite"; import { fileURLToPath } from "node:url"; import { execFileSync } from "node:child_process";
const require = createRequire(import.meta.url); const { JSDOM, VirtualConsole } = require("jsdom");
const ici = path.dirname(fileURLToPath(import.meta.url)), APP = path.join(ici, "..", "app"), lire = f => fs.readFileSync(path.join(APP, f), "utf8");
let ok = 0, ko = 0; const t = (nom, c) => { if (c) ok++; else { ko++; console.log("ÉCHEC :", nom); } };
const attendre = ms => new Promise(r => setTimeout(r, ms));

/* Serveur avec une clé de test */
const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const pub = await crypto.subtle.exportKey("jwk", k.publicKey);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lsa-")), fw = path.join(tmp, "worker.mjs");
fs.writeFileSync(fw, fs.readFileSync(path.join(ici, "..", "src", "worker.js"), "utf8").replace(/const CLE_PUBLIQUE = \{[^}]+\};/, `const CLE_PUBLIQUE = ${JSON.stringify({ kty: "EC", crv: "P-256", x: pub.x, y: pub.y })};`));
const worker = (await import(fw)).default;
const b64u = u => Buffer.from(u).toString("base64url");
async function code(p) { const s0 = b64u(new TextEncoder().encode(JSON.stringify(Object.assign({ v: 1, a: "LS", n: 15 }, p)))); const s = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k.privateKey, new TextEncoder().encode(s0)); return `LS1.${s0}.${b64u(new Uint8Array(s))}`; }
const db = new DatabaseSync(":memory:");
const conv = v => v instanceof ArrayBuffer ? new Uint8Array(v) : v === undefined ? null : v;
const stmt = (sql, a = []) => ({ bind: (...x) => stmt(sql, x.map(conv)), first: async () => { const r = db.prepare(sql).get(...a); return r ? Object.assign({}, r) : null; }, all: async () => ({ results: db.prepare(sql).all(...a).map(r => Object.assign({}, r)) }), run: async () => { db.prepare(sql).run(...a); return {}; }, _x() { const p = db.prepare(sql); return /^\s*SELECT/i.test(sql) ? p.all(...a) : p.run(...a); } });
const env = { DB: { prepare: s => stmt(s), batch: async l => l.map(x => x._x()) }, CODE_INSTALLATION: "install-2026" };

/* Application */
const vc = new VirtualConsole(); vc.on("jsdomError", e => { if (!/navigation|Not implemented/.test(e.message)) console.log("jsdom :", e.message); });
const html = lire("index.html").replace(/<script src="[^"]+"( defer)?><\/script>/g, "");
const dom = new JSDOM(html, { url: "https://locasuivi.test/#/annonces", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window, erreurs = [], $ = s => w.document.querySelector(s), $$ = s => [...w.document.querySelectorAll(s)];
Object.defineProperty(w, "crypto", { value: globalThis.crypto }); w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.Blob = Blob; w.File = File;
w.HTMLDialogElement.prototype.showModal = function () { this.open = true; }; w.HTMLDialogElement.prototype.close = function () { this.open = false; };
w.matchMedia = () => ({ matches: false, addEventListener() { } }); w.print = () => { }; w.scrollTo = () => { }; w.confirm = () => true; w.alert = () => { };
let telecharges = []; w.URL.createObjectURL = b => { telecharges.push(b); return "blob:x"; }; w.URL.revokeObjectURL = () => { };
w.HTMLAnchorElement.prototype.click = function () { };
w.localStorage.setItem("locasuivi.langue", "fr");
let cookie = "", horsLigne = false, reponsePromptes = [];
w.prompt = () => reponsePromptes.shift() ?? "";
w.fetch = async (url, o = {}) => {
  if (horsLigne) throw new TypeError("Failed to fetch");
  const u = new URL(url, "https://locasuivi.test/");
  if (!u.pathname.startsWith("/api/")) return new Response(fs.readFileSync(path.join(APP, u.pathname.slice(1)))); // logo pour les exports
  const h = Object.assign({}, o.headers || {}); if (cookie) h.Cookie = cookie;
  const body = o.body == null ? undefined : typeof o.body === "string" ? o.body : Buffer.from(o.body.buffer ? new Uint8Array(o.body.buffer, o.body.byteOffset, o.body.byteLength) : o.body);
  const r = await worker.fetch(new Request(u, { method: o.method || "GET", headers: h, body }), env);
  const sc = r.headers.get("Set-Cookie"); if (sc) cookie = /=;/.test(sc) ? "" : sc.split(";")[0];
  return r;
};
w.addEventListener("error", e => erreurs.push(e.message));
for (const f of ["abonnement.js", "langues.js", "vendor/jspdf.umd.min.js", "exports.js", "partage.js", "annonces.js", "app.js"]) { try { w.eval(lire(f)); } catch (e) { erreurs.push(f + " : " + (e.stack || e)); } }
const pret = async (txt, max = 3000) => { for (let i = 0; i < max / 20; i++) { if (!txt || ($("#vue").textContent.includes(txt))) { await attendre(20); return true; } await attendre(20); } return false; };
const remplir = (form, v) => { for (const [n, x] of Object.entries(v)) { const e = form.querySelector(`[name="${n}"]`); if (!e) { console.log("champ absent :", n); continue; } if (e.type === "checkbox") e.checked = !!x; else e.value = x; } };
const soumettre = f => f.dispatchEvent(new w.Event("submit", { cancelable: true, bubbles: true }));
const cliquer = sel => { const e = typeof sel === "string" ? $(sel) : sel; if (!e) { console.log("bouton absent :", sel); return; } e.click(); };
const aller = async (h, txt) => { w.location.hash = h; await attendre(30); return pret(txt); };

t("pas d'erreur au démarrage", !erreurs.length); if (erreurs.length) console.log(erreurs);
t("onglet Annonces dans le menu", $$("#onglets a").some(a => a.getAttribute("href") === "#/annonces"));
t("bouton Partager en haut", !!$("#btnPartager"));
await pret("Se connecter");
t("accueil des annonces sans compte local ni bailleur", /Trouvez une maison à louer/.test($("#vue").textContent));
t("prix affichés (bailleur 3 $ puis 5 $, locataire 2 $)", /3 \$ par mois pendant 6 mois, ensuite 5 \$/.test($("#vue").textContent) && /à partir de 2 \$ par mois/.test($("#vue").textContent));
t("formulaire d'installation visible avant l'administrateur", !!$("#anInst"));
/* Installation de l'administrateur */
remplir($("#anInst"), { code: "mauvais", nom: "Jacques Mukaki", ident: "jacques", mdp: "Motdepasse1!" }); soumettre($("#anInst")); await attendre(150);
t("mauvais code d'installation : message", /incorrect/.test($("#anInstErr").textContent));
remplir($("#anInst"), { code: "install-2026" }); soumettre($("#anInst")); await pret("À vérifier");
t("administrateur connecté", /Administrateur/.test($(".an-tete").textContent));
cliquer('[data-an="deconnexion"]'); await pret("Créer un compte");
t("déconnexion", !!$("#anIns") && !$("#anInst"));
/* Bailleur */
remplir($("#anIns"), { nom: "Maison Kivu", tel: "+243990000001", ident: "kivu", mdp: "Motdepasse1!", mdp2: "autre", consentement: true });
$('#anIns [name=role][value=bailleur]').checked = true; soumettre($("#anIns")); await attendre(100);
t("mots de passe différents refusés", /pas les mêmes/.test($("#anInsErr").textContent));
remplir($("#anIns"), { mdp2: "Motdepasse1!" }); soumettre($("#anIns")); await pret("Mes annonces");
t("bailleur inscrit, essai gratuit", /Bailleur/.test($(".an-tete").textContent) && /Essai gratuit jusqu'au/.test($(".an-tete").textContent));
cliquer('[data-an="deposer"]'); await attendre(30);
const fd = $("#dlgForm");
t("formulaire Déposer une annonce avec l'adresse complète", ["b_avenue", "b_numAvenue", "b_numMaison", "b_quartier", "b_commune", "b_territoire", "b_village", "b_province", "b_pays", "c_nom", "c_tel"].every(n => fd.querySelector(`[name=${n}]`)));
remplir(fd, { titre: "Maison 3 chambres à Himbi", chambres: "3", loyer: "250", b_province: "Nord-Kivu", b_ville: "Goma", b_commune: "Goma", b_quartier: "Himbi", b_avenue: "Av. du Lac", b_numAvenue: "12", b_numMaison: "4", c_tel: "+243990000001", consentement: true });
soumettre(fd); await pret("Maison 3 chambres"); await attendre(100);
t("annonce déposée, en attente", /En attente de vérification/.test($("#vue").textContent));
t("fenêtre photos et vidéos ouverte après le dépôt", /Photos et vidéos/.test($("#dlgForm").textContent));
const aid = w.LocaAnnonces._etat() && (await w.LocaAnnonces.api("GET", "annonces")).annonces[0].id;
const photo = new File([new Uint8Array(4000).map((_, i) => i % 200)], "salon.png", { type: "image/png" });
let pct = 0; await w.LocaAnnonces._envoyer(aid, photo, p => pct = p);
const video = new File([new Uint8Array(6 * 1048576 + 1234).map((_, i) => i % 7)], "visite.mp4", { type: "video/mp4" });
await w.LocaAnnonces._envoyer(aid, video, p => pct = p);
t("photo et vidéo (2 parties) envoyées", pct === 100 && (await w.LocaAnnonces.api("GET", "annonces")).annonces[0].medias.length === 2);
cliquer('[data-act="fermer"]');
/* Locataire */
cliquer('[data-an="deconnexion"]'); await pret("Créer un compte");
remplir($("#anIns"), { nom: "Amani Bisimwa", tel: "+243970000002", ident: "amani", mdp: "Motdepasse2#", mdp2: "Motdepasse2#", consentement: true }); soumettre($("#anIns")); await pret("Chercher une maison");
t("locataire inscrit", /Locataire/.test($(".an-tete").textContent));
t("annonce non vérifiée invisible", /Aucune maison ne correspond/.test($("#vue").textContent));
/* Administrateur publie */
cliquer('[data-an="deconnexion"]'); await pret("Se connecter");
remplir($("#anCx"), { ident: "jacques", mdp: "Motdepasse1!" }); soumettre($("#anCx")); await pret("Maison 3 chambres");
t("admin voit l'annonce à vérifier avec le contact du bailleur", /\+243990000001/.test($("#vue").textContent));
cliquer('[data-an="statutAnnonce"][data-s="publiee"]'); await attendre(200);
cliquer('[data-an="deconnexion"]'); await pret("Se connecter");
remplir($("#anCx"), { ident: "amani", mdp: "Motdepasse2#" }); soumettre($("#anCx")); await pret("1 maison(s) trouvée(s)");
const txt = $("#vue").textContent;
t("locataire voit l'annonce publiée, sans contact ni adresse exacte", /Himbi/.test(txt) && !/\+243990000001|Av\. du Lac/.test(txt));
$("#fLieu").value = "bukavu"; $("#fLieu").dispatchEvent(new w.Event("input")); t("filtre par lieu", /Aucune maison/.test($("#anResultats").textContent));
$("#fLieu").value = "himbi"; $("#fLieu").dispatchEvent(new w.Event("input")); t("filtre : quartier trouvé", /1 maison/.test($("#anResultats").textContent));
cliquer('[data-an="voir"]'); await attendre(150);
t("détail : photos et vidéo", $$("#dlgForm .an-galerie img").length === 1 && $$("#dlgForm .an-galerie video").length === 1);
t("détail sans adresse exacte", !/Av\. du Lac|N° de la maison/.test($("#dlgForm").textContent));
cliquer('[data-an="contacter"]'); await attendre(30);
const fc = $("#dlgForm");
t("formulaire de contact : WhatsApp, e-mail, adresse, jours", ["whatsapp", "email", "village", "ville", "territoire", "province", "avenue", "pays"].every(n => fc.querySelector(`[name=${n}]`)) && $$('#dlgForm [name=jour]').length === 7);
remplir(fc, { province: "Sud-Kivu", ville: "Bukavu", email: "amani@example.test", consentement: true }); soumettre(fc); await attendre(80);
t("demande sans jour refusée", /au moins un jour/.test($("#dlgErr").textContent));
$$('#dlgForm [name=jour]')[0].checked = true; $$('#dlgForm [name=jour]')[2].checked = true; soumettre(fc); await pret("Nouvelle");
t("demande envoyée et visible dans Mes demandes", /Mes demandes/.test($("nav.sous a[aria-current]").textContent) && /Nouvelle/.test($("#anCorps").textContent));
/* Partage */
cliquer('[data-an="partager"]'); await attendre(20);
const lp = $(".lp-dlg");
t("partage : WhatsApp, Facebook, X, Telegram, LinkedIn avec le lien de l'app", lp && ["wa.me/?text=", "facebook.com/sharer", "x.com/intent/post", "t.me/share", "linkedin.com/sharing"].every(u => lp.innerHTML.includes(u)) && lp.innerHTML.includes(encodeURIComponent("https://locasuivi.jacquesdunia2015.workers.dev")));
t("partage : logos (svg) et boutons TikTok, Instagram, YouTube, Yahoo", $$(".lp-dlg svg").length >= 12 && ["tiktok", "instagram", "youtube", "yahoo"].every(k => lp.querySelector(`[data-lp=${k}]`)));
lp.close();
/* Historique et exports */
await aller("#/annonces/historique", "Historique des abonnements");
const fin = new Date(Date.now() + 100 * 864e5).toISOString().slice(0, 10);
await w.LocaAnnonces.api("POST", "abonnement/code", { code: await code({ c: "Amani Bisimwa", d: fin, f: "Locataire 2 $/mois", t: "L" }) });
await w.LocaAnnonces.vue("historique"); await pret("Code d'activation");
t("historique du locataire : abonnement et demande", /Locataire 2 \$\/mois/.test($("#vue").textContent) && /Himbi/.test($("#vue").textContent));
t("boutons Excel, Word, PDF, Imprimer", ["xlsx", "docx", "pdf", "imprimer"].every(f => $(`[data-an=export][data-f=${f}]`)));
const docs = w.LocaAnnonces._docs();
const ecrire = async (blob, nom) => { const f = path.join(tmp, nom); fs.writeFileSync(f, Buffer.from(await blob.arrayBuffer())); return f; };
const fx = await ecrire(await w.LocaExports.xlsx(docs.demandes), "h.xlsx"); fs.copyFileSync(fx, "/tmp/ls-h.xlsx");
const lx = execFileSync("python3", ["-I", "-c", "import sys,openpyxl;ws=openpyxl.load_workbook(sys.argv[1]).active;print(len(ws._images),[c.value for r in ws.iter_rows() for c in r if c.value])", fx]).toString();
t("Excel lisible avec le logo (titre, colonnes, ligne)", /^1 /.test(lx) && /Historique des demandes de contact/.test(lx) && /Himbi/.test(lx) && /Nouvelle/.test(lx));
const fdx = await ecrire(await w.LocaExports.docx(docs.paiements), "h.docx"); fs.copyFileSync(fdx, "/tmp/ls-h.docx");
const ld = execFileSync("python3", ["-I", "-c", "import sys,docx;d=docx.Document(sys.argv[1]);print(len(d.inline_shapes),'|',' '.join(p.text for p in d.paragraphs),'|',' '.join(c.text for t in d.tables for r in t.rows for c in r.cells))", fdx]).toString();
t("Word lisible avec le logo APSA en haut", /^1 \|/.test(ld) && /APSA/.test(ld) && /Locataire 2 \$\/mois/.test(ld));
let pdfOk = false; try { const b = await w.LocaExports.pdf(docs.demandes); const u = new Uint8Array(await b.arrayBuffer()); fs.writeFileSync("/tmp/ls-h.pdf", u); pdfOk = String.fromCharCode(...u.slice(0, 5)) === "%PDF-" && u.length > 5000; } catch (e) { console.log("PDF :", e.message); }
t("PDF créé avec le logo", pdfOk);
cliquer('[data-an=export][data-f=xlsx]'); await attendre(50); t("bouton Excel télécharge un fichier", telecharges.length > 0);
/* Administrateur : demandes, comptes, paiements */
cliquer('[data-an="deconnexion"]'); await pret("Se connecter");
remplir($("#anCx"), { ident: "jacques", mdp: "Motdepasse1!" }); soumettre($("#anCx")); await pret("À vérifier");
await aller("#/annonces/demandes", "Amani");
const ad = $("#vue").textContent;
t("admin : demande avec contacts du locataire et du bailleur + jours", /\+243970000002/.test(ad) && /\+243990000001/.test(ad) && /lundi, mercredi/.test(ad) && $$('a[href^="https://wa.me/243970000002"]').length === 1);
const s = $('select[data-an=statutDemande]'); s.value = "mis_en_contact"; s.dispatchEvent(new w.Event("change", { bubbles: true })); await attendre(200);
t("admin : statut Mis en contact", /mis_en_contact/.test(JSON.stringify((await w.LocaAnnonces.api("GET", "admin/demandes")).demandes[0].statut)));
await aller("#/annonces/comptes", "amani"); t("admin : comptes listés", $$("#anCorps tbody tr").length === 3);
cliquer('[data-an="reglerAbo"]'); await attendre(30); remplir($("#dlgForm"), { fin: "2027-06-30", montant: "12 $", transaction: "AM777" }); soumettre($("#dlgForm")); await pret("Abonné jusqu'au 30/06/2027");
await aller("#/annonces/paiements", "AM777"); t("admin : paiements de tous les comptes", /AM777/.test($("#vue").textContent) && /Locataire 2 \$\/mois/.test($("#vue").textContent));
t("admin : export des paiements prêt", w.LocaAnnonces._docs().adminPaiements.lignes.length === 2);
/* Hors ligne */
horsLigne = true; await aller("#/annonces/comptes", "Pas de connexion internet"); t("hors ligne : message clair", /Pas de connexion internet/.test($("#vue").textContent)); horsLigne = false;
/* Le code locataire est refusé dans le suivi des loyers */
let msg = ""; try { await w.LocaSuivi.lireCode(await code({ c: "Amani", d: fin, t: "L" })); } catch (e) { msg = String(e); }
t("code locataire refusé dans le suivi des loyers", /code locataire/.test(msg) || /signature/.test(msg));
t("aucune erreur JavaScript", !erreurs.length); if (erreurs.length) console.log(erreurs);
console.log(`Annonces (appli) : ${ok} réussi(s), ${ko} échec(s)`); process.exit(ko ? 1 : 0);
