#!/usr/bin/env node
/* Serveur d'abonnement automatique de Stock Clinique.
 *
 * 1. L'application demande un paiement :   POST /api/payer  {clinique, formule, telephone, licence?}
 * 2. Le serveur envoie une demande de paiement MTN MoMo (API Collections « requesttopay ») :
 *    le client reçoit une fenêtre sur son téléphone et confirme avec son code secret.
 * 3. L'application demande où en est le paiement :   GET /api/statut/<ref>
 *    Dès que MTN répond « SUCCESSFUL », le serveur signe le code d'activation avec la clé
 *    privée du fournisseur et le renvoie : l'application l'active toute seule.
 *
 * Aucune dépendance : Node.js 18 ou plus. Réglages par variables d'environnement
 * (voir LISEZ-MOI.md). Mode « simulation » pour essayer sans compte MTN.
 */
"use strict";
const http = require("http"), crypto = require("crypto"), fs = require("fs"), path = require("path");

/* ---------------- Réglages ---------------- */
const E = process.env;
const MODE = (E.MOMO_MODE || "simulation").toLowerCase();             // simulation | sandbox | production
const PORT = +E.PORT || 8787;
const MOMO_URL = E.MOMO_URL || (MODE === "production" ? "https://proxy.momoapi.mtn.com" : "https://sandbox.momodeveloper.mtn.com");
const MOMO_CIBLE = E.MOMO_CIBLE || (MODE === "production" ? "mtnrwanda" : "sandbox");
const DEVISE = E.DEVISE || (MODE === "sandbox" ? "EUR" : "RWF");    // le bac à sable MTN n'accepte que EUR
const ORIGINES = (E.ORIGINES || "*").split(",").map(s => s.trim()).filter(Boolean);
const DONNEES = E.DOSSIER_DONNEES || path.join(__dirname, "donnees");
/* Mêmes formules, dans le même ordre, que dans abonnement.js de l'application. Les prix du serveur font foi. */
const FORMULES = JSON.parse(E.FORMULES || '[{"nom":"1 mois","jours":31,"prix":0},{"nom":"3 mois","jours":92,"prix":0},{"nom":"12 mois","jours":366,"prix":0}]');

function lireClePrivee() {
  let t = E.CLE_PRIVEE_JWK;
  if (!t && E.CLE_PRIVEE_FICHIER) t = fs.readFileSync(E.CLE_PRIVEE_FICHIER, "utf8");
  if (!t) throw new Error("Clé privée manquante : réglez CLE_PRIVEE_JWK (contenu du fichier) ou CLE_PRIVEE_FICHIER (chemin).");
  const j = JSON.parse(t), jwk = j.d ? j : (j.cle || j.privee || j.privateKey || j);
  return crypto.createPrivateKey({ key: { kty: "EC", crv: "P-256", x: jwk.x, y: jwk.y, d: jwk.d }, format: "jwk" });
}
const CLE = lireClePrivee(), CLE_PUB = crypto.createPublicKey(CLE);

/* ---------------- Outils ---------------- */
const b64u = b => Buffer.from(b).toString("base64url");
const auj = () => new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);  // heure de Kigali (UTC+2)
const plus = (d, n) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const nomNormal = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim().toUpperCase();
/* Numéro MTN Rwanda → 2507XXXXXXXX ; en simulation / bac à sable, tout numéro de 8 à 15 chiffres */
function numero(t) {
  let d = String(t || "").replace(/\D/g, "");
  if (/^07\d{8}$/.test(d)) d = "250" + d.slice(1);
  if (/^7\d{8}$/.test(d)) d = "250" + d;
  if (MODE === "production") return /^2507[89]\d{7}$/.test(d) ? d : null;
  return /^\d{8,15}$/.test(d) ? d : null;
}
function signer(charge) {
  const p = b64u(JSON.stringify(charge));
  const sig = crypto.sign("sha256", Buffer.from(p), { key: CLE, dsaEncoding: "ieee-p1363" });
  return `SC1.${p}.${b64u(sig)}`;
}
function lireLicence(code) {
  const m = /^SC1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(String(code || "").replace(/\s+/g, ""));
  if (!m) return null;
  try {
    if (!crypto.verify("sha256", Buffer.from(m[1]), { key: CLE_PUB, dsaEncoding: "ieee-p1363" }, Buffer.from(m[2], "base64url"))) return null;
    return JSON.parse(Buffer.from(m[1], "base64url").toString("utf8"));
  } catch (e) { return null; }
}

/* ---------------- Registre des paiements (fichier JSON) ---------------- */
fs.mkdirSync(DONNEES, { recursive: true });
const FICHIER = path.join(DONNEES, "paiements.json");
let REG = {}; try { REG = JSON.parse(fs.readFileSync(FICHIER, "utf8")); } catch (e) { REG = {}; }
const enregistrer = () => { fs.writeFileSync(FICHIER + ".tmp", JSON.stringify(REG, null, 1)); fs.renameSync(FICHIER + ".tmp", FICHIER); };
/* Dernière date de fin connue pour une clinique (paiements déjà accordés) */
const finConnue = nom => Object.values(REG).filter(p => p.statut === "paye" && nomNormal(p.clinique) === nomNormal(nom)).reduce((m, p) => (p.fin > m ? p.fin : m), "");

/* ---------------- MTN MoMo (API Collections) ---------------- */
let jeton = null, jetonFin = 0;
async function momo(methode, chemin, corps, entetes = {}) {
  if (!jeton || Date.now() > jetonFin) {
    const r = await fetch(MOMO_URL + "/collection/token/", { method: "POST", headers: { Authorization: "Basic " + Buffer.from(`${E.MOMO_API_USER}:${E.MOMO_API_KEY}`).toString("base64"), "Ocp-Apim-Subscription-Key": E.MOMO_SUBSCRIPTION_KEY } });
    if (!r.ok) throw new Error("MTN : jeton refusé (" + r.status + ")");
    const j = await r.json(); jeton = j.access_token; jetonFin = Date.now() + ((j.expires_in || 3600) - 60) * 1000;
  }
  return fetch(MOMO_URL + chemin, { method: methode, headers: { Authorization: "Bearer " + jeton, "X-Target-Environment": MOMO_CIBLE, "Ocp-Apim-Subscription-Key": E.MOMO_SUBSCRIPTION_KEY, "Content-Type": "application/json", ...entetes }, body: corps ? JSON.stringify(corps) : undefined });
}
async function demanderPaiement(p) {
  if (MODE === "simulation") return;
  const r = await momo("POST", "/collection/v1_0/requesttopay", {
    amount: String(p.montant), currency: DEVISE, externalId: p.ref.slice(0, 20),
    payer: { partyIdType: "MSISDN", partyId: p.telephone },
    payerMessage: `Stock Clinique ${p.formule}`.slice(0, 160), payeeNote: p.clinique.slice(0, 160),
  }, { "X-Reference-Id": p.ref });
  if (r.status !== 202) throw new Error("MTN a refusé la demande de paiement (" + r.status + ")");
}
async function lireStatutMomo(p) {
  if (MODE === "simulation") {   // payé après 6 s ; un numéro finissant par 000 simule un refus
    if (Date.now() - Date.parse(p.cree) < 6000) return { status: "PENDING" };
    return p.telephone.endsWith("000") ? { status: "FAILED", reason: "simulation : refus" } : { status: "SUCCESSFUL", financialTransactionId: "SIM" + p.ref.slice(0, 8) };
  }
  const r = await momo("GET", "/collection/v1_0/requesttopay/" + p.ref);
  if (!r.ok) throw new Error("MTN : statut illisible (" + r.status + ")");
  return r.json();
}
function accorder(p, transaction) {
  const f = FORMULES[p.formuleIndex], ici = auj();
  let base = [p.finActuelle || "", finConnue(p.clinique)].reduce((m, d) => (d > m ? d : m), "");
  const fin = base && base >= ici ? plus(base, f.jours) : plus(ici, f.jours - 1);
  p.code = signer({ v: 1, c: p.clinique, d: fin, f: f.nom, e: ici, i: b64u(crypto.randomBytes(6)) });
  Object.assign(p, { statut: "paye", fin, transaction: transaction || "", paye: new Date().toISOString() });
}

/* ---------------- Limites anti-abus ---------------- */
const essais = new Map();
function tropDeDemandes(cle, max, minutes) {
  const t = Date.now(), l = (essais.get(cle) || []).filter(x => t - x < minutes * 60e3);
  l.push(t); essais.set(cle, l); return l.length > max;
}

/* ---------------- Serveur HTTP ---------------- */
function envoyer(req, res, code, obj) {
  const o = req.headers.origin;
  const h = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
  if (ORIGINES.includes("*")) h["Access-Control-Allow-Origin"] = "*";
  else if (o && ORIGINES.includes(o)) { h["Access-Control-Allow-Origin"] = o; h.Vary = "Origin"; }
  h["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"; h["Access-Control-Allow-Headers"] = "Content-Type";
  res.writeHead(code, h); res.end(obj === undefined ? "" : JSON.stringify(obj));
}
const lireCorps = req => new Promise((ok, ko) => { let t = ""; req.on("data", c => { t += c; if (t.length > 20000) { ko(new Error("trop long")); req.destroy(); } }); req.on("end", () => { try { ok(JSON.parse(t || "{}")); } catch (e) { ko(e); } }); });

const serveur = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x"), ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
  try {
    if (req.method === "OPTIONS") return envoyer(req, res, 204);
    if (req.method === "GET" && url.pathname === "/api/sante") return envoyer(req, res, 200, { ok: true, mode: MODE, devise: DEVISE });
    if (req.method === "GET" && url.pathname === "/api/formules") return envoyer(req, res, 200, { devise: DEVISE, formules: FORMULES.map(f => ({ nom: f.nom, jours: f.jours, prix: f.prix })) });

    if (req.method === "POST" && url.pathname === "/api/payer") {
      if (tropDeDemandes("ip:" + ip, 6, 10)) return envoyer(req, res, 429, { erreur: "Trop de demandes. Réessayez dans quelques minutes." });
      const b = await lireCorps(req);
      const clinique = String(b.clinique || "").replace(/\s+/g, " ").trim(), i = Number(b.formule), f = FORMULES[i], tel = numero(b.telephone);
      if (!clinique || clinique.length > 120) return envoyer(req, res, 400, { erreur: "Nom de la clinique manquant." });
      if (!f || !(f.prix > 0)) return envoyer(req, res, 400, { erreur: "Cette formule n'a pas encore de prix. Contactez le fournisseur." });
      if (!tel) return envoyer(req, res, 400, { erreur: "Numéro MTN Mobile Money non valide (ex. 078 123 4567)." });
      if (tropDeDemandes("tel:" + tel, 3, 10)) return envoyer(req, res, 429, { erreur: "Trop de demandes pour ce numéro. Réessayez dans quelques minutes." });
      const lic = b.licence ? lireLicence(b.licence) : null;
      const p = { ref: crypto.randomUUID(), clinique, formuleIndex: i, formule: f.nom, montant: f.prix, devise: DEVISE, telephone: tel, statut: "attente", cree: new Date().toISOString(), ip,
        finActuelle: lic && nomNormal(lic.c) === nomNormal(clinique) ? lic.d : "" };
      await demanderPaiement(p);
      REG[p.ref] = p; enregistrer();
      console.log(new Date().toISOString(), "demande", p.ref, clinique, f.nom, p.montant, DEVISE, tel);
      return envoyer(req, res, 200, { ref: p.ref, montant: p.montant, devise: DEVISE, formule: f.nom });
    }

    const m = /^\/api\/statut\/([0-9a-f-]{36})$/.exec(url.pathname);
    if (req.method === "GET" && m) {
      const p = REG[m[1]]; if (!p) return envoyer(req, res, 404, { erreur: "Paiement inconnu." });
      if (p.statut === "attente") {
        const s = await lireStatutMomo(p);
        if (s.status === "SUCCESSFUL") { accorder(p, s.financialTransactionId); enregistrer(); console.log(new Date().toISOString(), "payé", p.ref, p.clinique, "jusqu'au", p.fin); }
        else if (s.status === "FAILED" || s.status === "REJECTED" || s.status === "TIMEOUT") { p.statut = "echec"; p.raison = typeof s.reason === "string" ? s.reason : (s.reason && s.reason.code) || s.status; enregistrer(); }
        else if (Date.now() - Date.parse(p.cree) > 15 * 60e3) { p.statut = "echec"; p.raison = "délai dépassé"; enregistrer(); }
      }
      if (p.statut === "paye") return envoyer(req, res, 200, { statut: "paye", code: p.code, fin: p.fin, formule: p.formule });
      if (p.statut === "echec") return envoyer(req, res, 200, { statut: "echec", raison: p.raison || "" });
      return envoyer(req, res, 200, { statut: "attente" });
    }
    envoyer(req, res, 404, { erreur: "Introuvable." });
  } catch (e) {
    console.error(new Date().toISOString(), "erreur", e.message);
    envoyer(req, res, 502, { erreur: "Le service de paiement ne répond pas. Réessayez plus tard ou payez par la méthode manuelle." });
  }
});
serveur.listen(PORT, () => console.log(`Serveur d'abonnement Stock Clinique — mode ${MODE}, devise ${DEVISE}, port ${PORT}`));
