/* LocaSuivi — suivi des loyers (application APSA).
   Application hors ligne : toutes les données restent sur l'appareil (localStorage).
   Pas de serveur : les relances partent par WhatsApp ou SMS depuis le téléphone du bailleur. */
"use strict";
(function () {
const CLE = "locasuivi.v1", CLE_JOUR = "locasuivi.jourVu", CLE_LANGUE = "locasuivi.langue";
const ABO = Object.assign({ essaiJours: 30, rappelJours: 7, graceJours: 7, devise: "USD", formules: [], lancementMois: 6, joursParMois: 31, mobileMoney: [], carte: {} }, window.LOCA_ABONNEMENT || {});
const LANGUES = window.LOCA_LANGUES || { fr: { nom: "Français" } };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dl = s => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const aujourdhui = () => iso(new Date());
const plusJours = (s, n) => { const d = dl(s); d.setDate(d.getDate() + n); return iso(d); };
const ecart = (a, b) => Math.round((dl(b) - dl(a)) / 864e5);
const maintenant = () => { const d = new Date(); return `${iso(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
const sansAccent = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const nomNormal = t => sansAccent(t).replace(/\s+/g, " ").trim().toUpperCase();

/* ---------------- Langues ---------------- */
let LANGUE = "fr";
try { LANGUE = localStorage.getItem(CLE_LANGUE) || ""; } catch (e) { }
if (!LANGUES[LANGUE]) { const n = (navigator.language || "fr").slice(0, 2); LANGUE = LANGUES[n] ? n : "fr"; }
function T(t, v) {
  let s = (LANGUES[LANGUE] && LANGUES[LANGUE].t && LANGUES[LANGUE].t[t]) || t;
  if (v) s = s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
  return s;
}
const LOCALE = () => (LANGUES[LANGUE] && LANGUES[LANGUE].locale) || "fr-FR";
const MOIS_NOMS = () => Array.from({ length: 12 }, (_, i) => new Date(2026, i, 1).toLocaleDateString(LOCALE(), { month: "short" }));
const fmtD = s => s ? dl(s).toLocaleDateString(LOCALE(), { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";
const fmtMois = k => { const [y, m] = k.split("-").map(Number); return `${MOIS_NOMS()[m - 1]} ${y}`; };
const fmtN = n => (Math.round((+n || 0) * 100) / 100).toLocaleString(LOCALE(), { maximumFractionDigits: 2 });
const SYMB = { USD: "$", CDF: "FC" };
const fmtM = (n, dev) => dev === "CDF" ? `${fmtN(n)} FC` : `${fmtN(n)} $`;
const fmtTotaux = o => Object.keys(o).length ? Object.entries(o).map(([d, v]) => fmtM(v, d)).join(" · ") : fmtM(0, D?.reglages?.devise || "USD");

/* ---------------- Données ---------------- */
const VIDE = () => ({ v: 1, reglages: { bailleur: "", tel: "", adresse: "", devise: "USD", jour: 5, theme: "", pin: "", licence: "", essaiDebut: "", jourVu: "" }, biens: [], locataires: [], baux: [], paiements: [], depenses: [], relances: [], journal: [] });
let D = VIDE();
const fusion = x => Object.assign(VIDE(), x, { reglages: Object.assign(VIDE().reglages, (x && x.reglages) || {}) });
function charger() { try { const x = JSON.parse(localStorage.getItem(CLE) || "null"); if (x && x.v) D = fusion(x); } catch (e) { } }

/* ---------------- Comptes (comme Kibo) ----------------
   Nom d'utilisateur + mot de passe. Les données de chaque compte sont chiffrées (AES-GCM) sur l'appareil ;
   la clé des données est protégée par le mot de passe (PBKDF2, 210 000 tours) et par un code de secours. */
const CLE_COMPTES = "locasuivi.comptes", DPRE = "locasuivi.donnees-", CLE_ESSAI = "locasuivi.essai", IT = 210000;
const CRY = !!(window.crypto && crypto.subtle && window.isSecureContext !== false);
let ACCS = { list: [], last: "" }; try { ACCS = Object.assign(ACCS, JSON.parse(localStorage.getItem(CLE_COMPTES)) || {}); } catch (e) { }
let ACC = null, DK = null, encQ = Promise.resolve();
const te = new TextEncoder(), td = new TextDecoder();
const b64 = u => { let r = ""; for (const x of new Uint8Array(u)) r += String.fromCharCode(x); return btoa(r); };
const ub = x => Uint8Array.from(atob(x), c => c.charCodeAt(0));
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
async function kek(secret, salt, it) { const k = await crypto.subtle.importKey("raw", te.encode(secret), "PBKDF2", false, ["deriveKey"]); return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: it, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["wrapKey", "unwrapKey"]); }
async function wrapK(dk, secret, it) { const sa = rnd(16), iv = rnd(12); const w = await crypto.subtle.wrapKey("raw", dk, await kek(secret, sa, it), { name: "AES-GCM", iv }); return { s: b64(sa), iv: b64(iv), w: b64(w) }; }
async function unwrapK(o, secret, it) { return crypto.subtle.unwrapKey("raw", ub(o.w), await kek(secret, ub(o.s), it), { name: "AES-GCM", iv: ub(o.iv) }, { name: "AES-GCM" }, true, ["encrypt", "decrypt"]); }
async function encS(txt) { const iv = rnd(12); const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, DK, te.encode(txt)); return { iv: b64(iv), ct: b64(ct) }; }
async function decS(o) { return td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: ub(o.iv) }, DK, ub(o.ct))); }
const saveAccs = () => { try { localStorage.setItem(CLE_COMPTES, JSON.stringify(ACCS)); } catch (e) { } };
const findAcc = u => ACCS.list.find(a => a.user.trim().toLowerCase() === String(u).trim().toLowerCase());
const rcNorm = c => String(c).toUpperCase().replace(/[^A-Z0-9]/g, "");
const newRC = () => { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; return [...rnd(16)].map(x => A[x % 32]).join("").match(/.{4}/g).join("-"); };
const verrouille = () => ACCS.list.length > 0 && !ACC;
const essaiAppareil = () => { try { return localStorage.getItem(CLE_ESSAI) || ""; } catch (e) { return ""; } };
function noterEssai() { const e = D.reglages.essaiDebut, v = essaiAppareil(); if (e && (!v || e < v)) try { localStorage.setItem(CLE_ESSAI, e); } catch (x) { } }
function sauver() {
  if (verrouille()) return;
  noterEssai();
  if (ACC && DK) { const id = ACC.id, txt = JSON.stringify(D); encQ = encQ.then(async () => { const o = await encS(txt); if (ACC && ACC.id === id) localStorage.setItem(DPRE + id, JSON.stringify(o)); }).catch(() => toast(T("Impossible d'enregistrer : la mémoire du navigateur est pleine. Faites une sauvegarde."))); }
  else if (!ACCS.list.length) { try { localStorage.setItem(CLE, JSON.stringify(D)); } catch (e) { toast(T("Impossible d'enregistrer : la mémoire du navigateur est pleine. Faites une sauvegarde.")); } }
}
function noter(action) { D.journal.unshift({ quand: maintenant(), action }); if (D.journal.length > 500) D.journal.length = 500; }
const bien = id => D.biens.find(x => x.id === id), locat = id => D.locataires.find(x => x.id === id), bail = id => D.baux.find(x => x.id === id);
const bauxActifs = () => D.baux.filter(b => !b.clos);
const bailDuBien = id => bauxActifs().find(b => b.bienId === id);

/* ---------------- Calcul des loyers ----------------
   Pour chaque bail : liste des mois du début jusqu'au mois courant (ou jusqu'à la fin du bail),
   et plus loin si des avances couvrent des mois futurs. Les paiements remplissent les mois
   dans l'ordre (le plus ancien d'abord) : un surplus devient une avance. */
const cleMois = s => s.slice(0, 7);
function moisSuivant(k) { let [y, m] = k.split("-").map(Number); m++; if (m > 12) { m = 1; y++; } return `${y}-${pad(m)}`; }
function echeanceMois(b, k) { const [y, m] = k.split("-").map(Number); const der = new Date(y, m, 0).getDate(); return `${k}-${pad(Math.min(+b.jour || 1, der))}`; }
function calculBail(b, jour = aujourdhui()) {
  const pays = D.paiements.filter(p => p.bailId === b.id);
  let total = pays.reduce((s, p) => s + (+p.montant || 0), 0);
  const fin = b.clos || b.fin || "";
  const kFin = fin ? cleMois(fin) : null, kAuj = cleMois(jour);
  const mois = []; let k = cleMois(b.debut), garde = 0;
  while (garde++ < 600) {
    if (kFin && k > kFin) break;
    const passe = k <= kAuj;
    if (!passe && total <= 0.0001) break;
    const du = +b.loyer || 0, paye = Math.min(du, Math.max(0, total)); total -= paye;
    const ech = echeanceMois(b, k);
    let etat;
    if (paye >= du - 0.0001) etat = passe ? "paye" : "avance";
    else if (ech < jour) etat = paye > 0 ? "partiel" : "retard";
    else etat = paye > 0 ? "partiel" : "avenir";
    mois.push({ k, du, paye, reste: du - paye, ech, etat, retardJours: etat === "retard" || (etat === "partiel" && ech < jour) ? ecart(ech, jour) : 0 });
    k = moisSuivant(k);
  }
  const arrieres = mois.filter(m => m.ech < jour).reduce((s, m) => s + m.reste, 0);
  const prochain = mois.find(m => m.reste > 0.0001 && m.ech >= jour) || (kFin && k > kFin ? null : { k, du: +b.loyer || 0, paye: 0, reste: +b.loyer || 0, ech: echeanceMois(b, k), etat: "avenir" });
  const couvertJusque = [...mois].reverse().find(m => m.etat === "paye" || m.etat === "avance");
  return { mois, arrieres, surplus: Math.max(0, total), prochain, retardMax: Math.max(0, ...mois.map(m => m.retardJours || 0)), couvertJusque: couvertJusque ? couvertJusque.k : "" };
}
function couleurFin(jours) { return jours <= 0 ? "rouge" : jours < 30 ? "orange" : jours < 60 ? "jaune" : "vert"; }
function etatBail(b) {
  const c = calculBail(b);
  if (c.arrieres > 0.0001) return { cl: "rouge", txt: T("En retard : {m}", { m: fmtM(c.arrieres, b.devise) }), c };
  if (c.prochain && c.prochain.paye > 0) return { cl: "orange", txt: T("Partiel"), c };
  return { cl: "vert", txt: T("À jour"), c };
}

/* ---------------- Abonnement ---------------- */
let LIC = null, licVue = null;
function jourFiable() {
  const a = aujourdhui(); let v = ""; try { v = localStorage.getItem(CLE_JOUR) || ""; } catch (e) { }
  if (D.reglages.jourVu > v) v = D.reglages.jourVu;
  if (a >= v) { try { localStorage.setItem(CLE_JOUR, a); } catch (e) { } return a; }
  return v;
}
const b64d = t => { t = t.replace(/-/g, "+").replace(/_/g, "/"); while (t.length % 4) t += "="; return Uint8Array.from(atob(t), c => c.charCodeAt(0)); };
async function lireCode(code) {
  code = String(code || "").replace(/\s+/g, "");
  const m = /^LS1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(code);
  if (!m) throw T("Ce n'est pas un code d'activation LocaSuivi. Il commence par LS1. Vérifiez qu'il est copié en entier.");
  if (!window.crypto || !crypto.subtle) throw T("Ce navigateur ne peut pas vérifier le code. Ouvrez LocaSuivi depuis son adresse https.");
  const cle = await crypto.subtle.importKey("jwk", ABO.clePublique, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  let ok = false; try { ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, cle, b64d(m[2]), new TextEncoder().encode(m[1])); } catch (e) { }
  if (!ok) throw T("Ce code n'est pas valide (signature incorrecte). Demandez un nouveau code à APSA.");
  const p = JSON.parse(new TextDecoder().decode(b64d(m[1])));
  if (p && p.t === "L") throw T("Ce code est un code locataire : entrez-le dans l'espace Annonces (🏡), onglet S'abonner.");
  if (!p || p.a !== "LS" || !/^\d{4}-\d{2}-\d{2}$/.test(p.d || "") || !p.c || !(+p.n > 0)) throw T("Ce code n'est pas valide.");
  return p;
}
async function verifierLicence() {
  const code = D.reglages.licence || ""; if (code === licVue) return; licVue = code; LIC = null;
  if (code) try { LIC = await lireCode(code); } catch (e) { LIC = null; }
  rendre();
}
function debutEssai() { return [D.reglages.essaiDebut, essaiAppareil()].filter(Boolean).sort()[0] || jourFiable(); }
/* Tarif de lancement : les 6 premiers mois après les 30 jours gratuits. */
function finLancement() { const d = dl(plusJours(debutEssai(), ABO.essaiJours)); d.setMonth(d.getMonth() + (ABO.lancementMois || 0)); d.setDate(d.getDate() - 1); return iso(d); }
const enLancement = () => (ABO.lancementMois || 0) > 0 && jourFiable() <= finLancement();
const prixActuel = f => enLancement() && f.lancement ? f.lancement : f.prixMois;
function etatAbo() {
  const j = jourFiable(), finEssai = plusJours(debutEssai(), ABO.essaiJours - 1);
  const memeNom = LIC && nomNormal(LIC.c) === nomNormal(D.reglages.bailleur);
  const r = { jour: j, finEssai, nb: D.biens.length, autreNom: LIC && !memeNom ? LIC.c : "" };
  if (j <= finEssai) Object.assign(r, { type: "essai", limite: Infinity, fin: finEssai, reste: ecart(j, finEssai) });
  else if (memeNom && ecart(LIC.d, j) <= ABO.graceJours) Object.assign(r, { type: "abonne", limite: +LIC.n, fin: LIC.d, reste: ecart(j, LIC.d), formule: LIC.f, grace: LIC.d < j });
  else if (ecart(finEssai, j) <= ABO.graceJours) Object.assign(r, { type: "graceEssai", limite: Infinity, fin: finEssai, reste: ecart(j, finEssai) });
  else Object.assign(r, { type: "expire", limite: 0, fin: memeNom ? LIC.d : finEssai, reste: ecart(j, memeNom ? LIC.d : finEssai) });
  r.finGrace = plusJours(r.fin, ABO.graceJours);
  r.lectureSeule = r.type === "expire" || r.nb > r.limite;
  return r;
}
const lectureSeule = () => etatAbo().lectureSeule;
const peutAjouterBien = () => { const a = etatAbo(); return a.type === "expire" ? false : D.biens.length < a.limite; };
function banniereAbo() {
  const a = etatAbo(), btn = `<button class="sm pri" data-act="abonnement">${T("S'abonner")}</button>`;
  const ban = (cl, txt) => `<div class="abo-ban ${cl}" role="${cl === "dan" ? "alert" : "status"}"><span>${esc(txt)}</span>${btn}</div>`;
  if (a.type === "essai") return ban(a.reste < ABO.rappelJours ? "warn" : "info", T(a.reste < ABO.rappelJours ? "Essai gratuit : encore {n} jour(s), jusqu'au {d}." : "Essai gratuit complet : encore {n} jour(s), jusqu'au {d}.", { n: a.reste + 1, d: fmtD(a.fin) }));
  if (a.type === "graceEssai") return ban("warn", T("Essai gratuit terminé le {d}. Vous pouvez encore travailler jusqu'au {g}, puis LocaSuivi passera en lecture seule.", { d: fmtD(a.fin), g: fmtD(a.finGrace) }));
  if (a.type === "expire") return ban("dan", T("Essai gratuit ou abonnement terminé. LocaSuivi est en lecture seule : vous pouvez consulter, imprimer et sauvegarder. Abonnez-vous pour continuer. Rien n'est effacé."));
  if (a.lectureSeule) return ban("dan", T("Vous suivez {n} logements, plus que votre formule ({l}). LocaSuivi est en lecture seule : vous pouvez consulter, imprimer et sauvegarder. Abonnez-vous pour continuer. Rien n'est effacé.", { n: a.nb, l: a.limite }));
  if (a.type === "abonne" && a.grace) return ban("warn", T("Abonnement terminé le {d}. Renouvelez-le pour continuer.", { d: fmtD(a.fin) }));
  if (a.type === "abonne" && a.reste < ABO.rappelJours) return ban("warn", T("Votre abonnement se termine le {d}. Pensez à le renouveler.", { d: fmtD(a.fin) }));
  return "";
}

/* ---------------- Interface ---------------- */
const VUES = [
  ["tableau", "Tableau de bord", "🏠"], ["paiements", "Paiements", "💵"], ["baux", "Baux", "📄"], ["biens", "Logements", "🏘"],
  ["locataires", "Locataires", "👥"], ["calendrier", "Calendrier", "📅"], ["rapports", "Rapports", "📊"], ["annonces", "Annonces", "🏡"], ["reglages", "Réglages", "⚙"], ["aide", "Guide", "📘"],
];
let vue = "tableau", param = "";
const dlg = $("#dlg"), dlgForm = $("#dlgForm");
let surValider = null;
function toast(t) { const e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status"); e.textContent = t; document.body.appendChild(e); setTimeout(() => e.remove(), 3500); }
function ouvrir(html, valider, large) {
  dlgForm.innerHTML = html + `<p class="err" id="dlgErr" hidden></p>`; surValider = valider; dlg.classList.toggle("large", !!large);
  if (!dlg.open) dlg.showModal();
  const f = dlgForm.querySelector("input:not([type=hidden]):not([type=checkbox]),select,textarea"); if (f) setTimeout(() => f.focus(), 30);
}
function erreur(m) { const z = $("#dlgErr"); if (z) { z.textContent = m; z.hidden = !m; } }
function pied(extra = "", lib = "Enregistrer") { return `<div class="pied">${extra}<button type="button" data-act="fermer">${T("Fermer")}</button>${surValider ? "" : ""}<button type="submit" class="pri">${T(lib)}</button></div>`; }
function fermer() { if (dlg.open) dlg.close(); surValider = null; }
dlgForm.addEventListener("submit", e => {
  e.preventDefault(); if (!surValider) return fermer();
  const r = surValider(new FormData(dlgForm)); if (r === false) return;
  if (r !== null) { fermer(); rendre(); }
});
const opt = (v, t, sel) => `<option value="${esc(v)}"${v === sel ? " selected" : ""}>${esc(t)}</option>`;
const champ = (nom, lib, val = "", extra = "") => `<label><span>${T(lib)}</span><input name="${nom}" value="${esc(val)}" ${extra}></label>`;
const garde = () => { if (lectureSeule()) { ouvrirAbonnement(T("LocaSuivi est en lecture seule. Abonnez-vous pour ajouter ou modifier.")); return false; } return true; };

function rendreMenu() {
  $("#onglets").innerHTML = VUES.map(([id, t, ic]) => `<a href="#/${id}"${vue === id ? ' aria-current="page"' : ""}>${ic} ${esc(T(t))}</a>`).join("");
  $("#choixLangue").innerHTML = Object.entries(LANGUES).map(([k, l]) => opt(k, l.nom + (l.relire ? " ✎" : ""), LANGUE)).join("");
  $("#sousTitre").textContent = D.reglages.bailleur ? D.reglages.bailleur : T("Suivi des loyers");
  $("#txtInstaller").textContent = T("Installer"); $("#txtPartager").textContent = T("Partager");
  document.documentElement.lang = LANGUE;
  $("#credit").innerHTML = `<img src="logo-apsa.png" alt="">${esc(T("Une application APSA, Actions pour la Promotion de la Santé en Afrique"))} · WhatsApp ${esc(ABO.telephone)} · ${esc(ABO.email)}`;
}
function rendre() {
  if (!$("#vue")) return;
  rendreMenu();
  $("#btnVerrou").hidden = !ACC; $("#txtVerrou").textContent = T("Verrouiller");
  if (verrouille()) { $("#vue").innerHTML = ""; return; }
  if (vue === "annonces") return window.LocaAnnonces ? window.LocaAnnonces.vue(param) : ($("#vue").innerHTML = "");
  if (!D.reglages.bailleur) return vueBienvenue();
  const f = { tableau: vueTableau, paiements: vuePaiements, baux: vueBaux, biens: vueBiens, locataires: vueLocataires, calendrier: vueCalendrier, rapports: vueRapports, reglages: vueReglages, aide: vueAide, bail: vueBail, recu: vueRecu, abonnement: () => { vue = "tableau"; vueTableau(); ouvrirAbonnement(); } }[vue] || vueTableau;
  f();
}
function poser(html) { $("#vue").innerHTML = banniereAbo() + html; }

/* --- Bienvenue (premier lancement) --- */
function vueBienvenue() {
  $("#vue").innerHTML = `<div class="card" style="max-width:640px;margin:10px auto">
  <img src="logo-apsa.png" alt="APSA" style="height:60px;width:auto;background:#fff;border-radius:8px;padding:4px">
  <h1>${T("Bienvenue dans LocaSuivi")}</h1>
  <p>${T("LocaSuivi vous aide à suivre vos loyers : qui a payé, qui est en retard, combien vous attendez ce mois-ci. Il garde un reçu pour chaque paiement et prépare les rappels WhatsApp ou SMS pour vos locataires.")}</p>
  <p class="muted">${T("30 jours d'essai gratuit, sans limite. Vos données restent sur cet appareil : pensez à faire des sauvegardes.")}</p>
  <form id="fBienvenue">
   ${champ("bailleur", "Votre nom ou le nom de votre agence *", "", 'required autocomplete="organization"')}
   ${champ("tel", "Votre téléphone (WhatsApp)", "", 'inputmode="tel" autocomplete="tel"')}
   <label><span>${T("Monnaie habituelle des loyers")}</span><select name="devise">${opt("USD", T("Dollar américain ($)"), "USD")}${opt("CDF", T("Franc congolais (FC)"))}</select></label>
   <div class="bar"><button class="pri" type="submit">${T("Commencer")}</button><button type="button" data-act="demo">${T("Essayer avec un exemple")}</button></div>
  </form>
  <div class="info" style="margin-top:14px">🏡 <b>${T("Vous cherchez une maison à louer ?")}</b> ${T("Pas besoin de remplir ce formulaire.")} <a class="btn sm" href="#/annonces">${T("Voir les annonces")}</a></div></div>`;
  $("#fBienvenue").addEventListener("submit", e => {
    e.preventDefault(); const f = new FormData(e.target), n = String(f.get("bailleur") || "").trim(); if (!n) return;
    Object.assign(D.reglages, { bailleur: n, tel: String(f.get("tel") || "").trim(), devise: f.get("devise") || "USD" });
    if (!D.reglages.essaiDebut) D.reglages.essaiDebut = essaiAppareil() || aujourdhui();
    noter("Bailleur enregistré"); sauver(); location.hash = "#/tableau"; rendre();
    if (CRY && !ACC) setTimeout(() => openLk("create", { intro: true }), 60);
  });
}
function chargerDemo() {
  const j = aujourdhui(), d = new Date(), m = k => { const x = new Date(d.getFullYear(), d.getMonth() + k, 1); return iso(x); };
  D = VIDE(); Object.assign(D.reglages, { bailleur: "Exemple — Maison Kalinda", tel: "+243 810 000 000", devise: "USD", essaiDebut: essaiAppareil() || j });
  const b = [["Appartement A1", "Av. Mulige 12, Karisimbi, Goma", 150], ["Appartement A2", "Av. Mulige 12, Karisimbi, Goma", 150], ["Maison Himbi", "Q. Himbi, Goma", 300], ["Studio Katindo", "Q. Katindo, Goma", 80]].map(([nom, adresse, loyer]) => ({ id: uid(), nom, adresse, type: "Appartement", loyer, devise: "USD", notes: "" }));
  const l = [["Amani Bahati", "+243 820 000 001", "sw"], ["Jeanne Mbuyi", "+243 820 000 002", "lua"], ["Patrick Lukusa", "+243 820 000 003", "fr"]].map(([nom, tel, langue]) => ({ id: uid(), nom, tel, langue, piece: "", profession: "", garant: "", garantTel: "", listeNoire: false, notes: "" }));
  D.biens = b; D.locataires = l;
  D.baux = [
    { id: uid(), bienId: b[0].id, locId: l[0].id, debut: m(-5), fin: m(7), loyer: 150, devise: "USD", jour: 5, garantie: 450, garantieRecue: true, notes: "" },
    { id: uid(), bienId: b[2].id, locId: l[1].id, debut: m(-3), fin: m(1), loyer: 300, devise: "USD", jour: 5, garantie: 900, garantieRecue: true, notes: "" },
    { id: uid(), bienId: b[3].id, locId: l[2].id, debut: m(-2), fin: m(10), loyer: 80, devise: "USD", jour: 1, garantie: 160, garantieRecue: false, notes: "" },
  ];
  const p = (bx, k, mt, moyen) => D.paiements.push({ id: uid(), bailId: D.baux[bx].id, date: plusJours(m(k), 3), heure: "10:15:00", montant: mt, moyen, ref: "", note: "", numero: D.paiements.length + 1 });
  for (let k = -5; k <= 0; k++) p(0, k, 150, "Airtel Money");
  p(0, 0, 150, "Espèces");
  p(1, -3, 300, "M-Pesa"); p(1, -2, 300, "M-Pesa"); p(1, -1, 150, "Espèces");
  p(2, -2, 80, "Orange Money");
  noter("Exemple chargé"); sauver(); location.hash = "#/tableau"; rendre();
}

/* --- Tableau de bord --- */
function totaux(liste, f) { const o = {}; for (const x of liste) { const [d, v] = f(x); if (v) o[d] = (o[d] || 0) + v; } return o; }
function vueTableau() {
  const j = aujourdhui(), kA = cleMois(j), actifs = bauxActifs();
  const attendu = totaux(actifs, b => { const m = calculBail(b).mois.find(x => x.k === kA); return [b.devise, m ? m.du : 0]; });
  const encaisse = totaux(D.paiements.filter(p => cleMois(p.date) === kA), p => [bail(p.bailId)?.devise || "USD", +p.montant]);
  const arr = totaux(D.baux, b => [b.devise, calculBail(b).arrieres]);
  const occ = D.biens.length ? Math.round(D.biens.filter(x => bailDuBien(x.id)).length / D.biens.length * 100) : 0;
  const retards = D.baux.map(b => ({ b, c: calculBail(b) })).filter(x => x.c.arrieres > 0.0001).sort((a, b) => b.c.retardMax - a.c.retardMax);
  const fins = actifs.filter(b => b.fin).map(b => ({ b, j: ecart(j, b.fin) })).filter(x => x.j < 60).sort((a, b) => a.j - b.j);
  poser(`<h1>${T("Tableau de bord")}</h1>
  <div class="grille">
   <div class="card kpi"><div class="l">${T("Attendu ce mois ({m})", { m: fmtMois(kA) })}</div><div class="v">${esc(fmtTotaux(attendu))}</div></div>
   <div class="card kpi"><div class="l">${T("Encaissé ce mois")}</div><div class="v" style="color:var(--vert)">${esc(fmtTotaux(encaisse))}</div></div>
   <div class="card kpi"><div class="l">${T("Impayés à ce jour")}</div><div class="v" style="color:${Object.keys(arr).length ? "var(--rouge)" : "inherit"}">${esc(fmtTotaux(arr))}</div></div>
   <div class="card kpi"><div class="l">${T("Logements occupés")}</div><div class="v">${occ} %</div><div class="muted">${T("{o} sur {n}", { o: D.biens.filter(x => bailDuBien(x.id)).length, n: D.biens.length })}</div></div>
  </div>
  <div class="bar noprint" style="margin:14px 0"><button class="pri" data-act="nouveauPaiement">💵 ${T("Enregistrer un paiement")}</button><button data-act="nouveauBail">📄 ${T("Nouveau bail")}</button><button data-act="nouveauBien">🏘 ${T("Ajouter un logement")}</button></div>
  <h2>${T("En retard")} (${retards.length})</h2>
  ${retards.length ? `<div class="card tw"><table><thead><tr><th>${T("Locataire")}</th><th>${T("Logement")}</th><th class="n">${T("Reste dû")}</th><th>${T("Retard")}</th><th class="noprint"></th></tr></thead><tbody>
   ${retards.map(({ b, c }) => `<tr><td><a href="#/bail/${b.id}">${esc(locat(b.locId)?.nom || "?")}</a></td><td>${esc(bien(b.bienId)?.nom || "?")}</td><td class="n"><b style="color:var(--rouge)">${esc(fmtM(c.arrieres, b.devise))}</b></td><td><span class="pill ${c.retardMax > 15 ? "p-rouge" : "p-orange"}">${T("{n} j", { n: c.retardMax })}</span></td>
   <td class="noprint"><div class="bar"><button class="sm" data-act="relancer" data-id="${b.id}">💬 ${T("Rappeler")}</button><button class="sm" data-act="nouveauPaiement" data-id="${b.id}">💵</button></div></td></tr>`).join("")}</tbody></table></div>` : `<div class="card vide">✓ ${T("Personne n'est en retard.")}</div>`}
  <h2>${T("Baux qui se terminent bientôt")}</h2>
  ${fins.length ? `<div class="card tw"><table><tbody>${fins.map(({ b, j: n }) => `<tr><td><a href="#/bail/${b.id}">${esc(locat(b.locId)?.nom || "?")}</a> · ${esc(bien(b.bienId)?.nom || "")}</td><td>${fmtD(b.fin)}</td><td><span class="pill p-${couleurFin(n)}">${n <= 0 ? T("terminé") : T("dans {n} j", { n })}</span></td></tr>`).join("")}</tbody></table></div>` : `<div class="card vide">${T("Aucun bail ne se termine dans les 60 prochains jours.")}</div>`}
  ${!D.biens.length ? `<div class="info" style="margin-top:14px">${T("Commencez par ajouter vos logements, puis vos locataires et leurs baux.")}</div>` : ""}`);
}

/* --- Logements --- */
function vueBiens() {
  poser(`<h1>${T("Logements")}</h1>
  <div class="bar noprint" style="margin-bottom:12px"><button class="pri" data-act="nouveauBien">+ ${T("Ajouter un logement")}</button><span class="muted">${T("{n} logement(s)", { n: D.biens.length })}</span></div>
  ${D.biens.length ? `<div class="card tw"><table><thead><tr><th>${T("Logement")}</th><th>${T("Adresse")}</th><th class="n">${T("Loyer")}</th><th>${T("Occupé par")}</th><th class="noprint"></th></tr></thead><tbody>
  ${D.biens.map(x => { const b = bailDuBien(x.id); return `<tr><td><b>${esc(x.nom)}</b><div class="muted">${esc(T(x.type || ""))}</div></td><td>${esc(x.adresse)}</td><td class="n">${esc(fmtM(x.loyer, x.devise))}</td>
   <td>${b ? `<a href="#/bail/${b.id}">${esc(locat(b.locId)?.nom || "")}</a>` : `<span class="pill p-gris">${T("Libre")}</span>`}</td>
   <td class="noprint"><div class="bar"><button class="sm" data-act="modifierBien" data-id="${x.id}">✎</button>${b ? "" : `<button class="sm" data-act="nouveauBail" data-bien="${x.id}">${T("Louer")}</button>`}</div></td></tr>`; }).join("")}</tbody></table></div>` : `<div class="card vide">${T("Aucun logement pour l'instant.")}</div>`}`);
}
function formBien(x) {
  if (!garde()) return;
  if (!x && !peutAjouterBien()) return ouvrirAbonnement(T("Votre formule permet {n} logement(s). Choisissez une formule plus grande pour en ajouter.", { n: etatAbo().limite }));
  const n = !x; x = x || { devise: D.reglages.devise, type: "Appartement" };
  ouvrir(`<h3>${n ? T("Ajouter un logement") : T("Modifier le logement")}</h3>
  ${champ("nom", "Nom du logement *", x.nom, 'required placeholder="ex. Appartement A1"')}
  ${champ("adresse", "Adresse (avenue, numéro, quartier, commune, ville)", x.adresse)}
  <div class="f2"><label><span>${T("Type")}</span><select name="type">${["Appartement", "Maison", "Studio", "Chambre", "Magasin", "Bureau", "Dépôt", "Terrain", "Autre"].map(t => opt(t, T(t), x.type)).join("")}</select></label>
  ${champ("loyer", "Loyer mensuel *", x.loyer ?? "", 'required inputmode="decimal"')}
  <label><span>${T("Monnaie")}</span><select name="devise">${opt("USD", "$ USD", x.devise)}${opt("CDF", "FC (franc congolais)", x.devise)}</select></label></div>
  <label><span>${T("Notes")}</span><textarea name="notes" rows="2">${esc(x.notes)}</textarea></label>
  ${pied(n ? "" : `<button type="button" class="dan" data-act="supprimerBien" data-id="${x.id}">${T("Supprimer")}</button>`)}`, f => {
    const o = { nom: String(f.get("nom")).trim(), adresse: String(f.get("adresse")).trim(), type: f.get("type"), loyer: +String(f.get("loyer")).replace(",", "."), devise: f.get("devise"), notes: String(f.get("notes")).trim() };
    if (!o.nom || !(o.loyer >= 0)) { erreur(T("Écrivez le nom et le loyer.")); return false; }
    if (n) D.biens.push({ id: uid(), ...o }); else Object.assign(x, o);
    noter((n ? "Logement ajouté : " : "Logement modifié : ") + o.nom); sauver(); toast(T("Enregistré."));
  });
}

/* --- Locataires --- */
function vueLocataires() {
  poser(`<h1>${T("Locataires")}</h1>
  <div class="bar noprint" style="margin-bottom:12px"><button class="pri" data-act="nouveauLocataire">+ ${T("Ajouter un locataire")}</button><input id="cherche" placeholder="${esc(T("Rechercher un nom ou un téléphone"))}" style="max-width:320px" value="${esc(param)}"></div>
  <div id="listeLoc"></div>`);
  const liste = () => {
    const q = nomNormal($("#cherche").value);
    const L = D.locataires.filter(l => !q || nomNormal(l.nom + " " + l.tel).includes(q));
    $("#listeLoc").innerHTML = L.length ? `<div class="card tw"><table><thead><tr><th>${T("Nom")}</th><th>${T("Téléphone")}</th><th>${T("Logement")}</th><th>${T("Situation")}</th><th class="noprint"></th></tr></thead><tbody>
    ${L.map(l => { const b = bauxActifs().find(x => x.locId === l.id), e = b ? etatBail(b) : null; return `<tr><td><b>${esc(l.nom)}</b>${l.listeNoire ? ` <span class="pill p-rouge">⚠ ${T("Liste noire")}</span>` : ""}</td><td>${esc(l.tel)}</td><td>${b ? `<a href="#/bail/${b.id}">${esc(bien(b.bienId)?.nom || "")}</a>` : "—"}</td><td>${e ? `<span class="pill p-${e.cl}">${esc(e.txt)}</span>` : ""}</td><td class="noprint"><button class="sm" data-act="modifierLocataire" data-id="${l.id}">✎</button></td></tr>`; }).join("")}</tbody></table></div>` : `<div class="card vide">${T("Aucun locataire.")}</div>`;
  };
  $("#cherche").addEventListener("input", () => { param = $("#cherche").value; liste(); }); liste();
}
function formLocataire(l, ensuite) {
  if (!garde()) return;
  const n = !l; l = l || { langue: LANGUE };
  ouvrir(`<h3>${n ? T("Ajouter un locataire") : T("Modifier le locataire")}</h3>
  <div class="f2">${champ("nom", "Nom complet *", l.nom, 'required autocomplete="off"')}
  ${champ("tel", "Téléphone (WhatsApp)", l.tel, 'inputmode="tel" placeholder="+243 8.. ... ..."')}
  ${champ("piece", "Pièce d'identité (type et numéro)", l.piece)}
  ${champ("profession", "Profession / employeur", l.profession)}
  ${champ("garant", "Garant (nom)", l.garant)}
  ${champ("garantTel", "Téléphone du garant", l.garantTel, 'inputmode="tel"')}
  <label><span>${T("Langue des rappels")}</span><select name="langue">${Object.entries(LANGUES).map(([k, x]) => opt(k, x.nom, l.langue)).join("")}</select></label></div>
  <label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" name="listeNoire" ${l.listeNoire ? "checked" : ""}> ${T("Mettre sur ma liste noire (ne plus louer à cette personne)")}</label>
  <label><span>${T("Notes")}</span><textarea name="notes" rows="2">${esc(l.notes)}</textarea></label>
  ${pied(n ? "" : `<button type="button" class="dan" data-act="supprimerLocataire" data-id="${l.id}">${T("Supprimer")}</button>`)}`, f => {
    const o = { nom: String(f.get("nom")).trim(), tel: String(f.get("tel")).trim(), piece: String(f.get("piece")).trim(), profession: String(f.get("profession")).trim(), garant: String(f.get("garant")).trim(), garantTel: String(f.get("garantTel")).trim(), langue: f.get("langue"), listeNoire: !!f.get("listeNoire"), notes: String(f.get("notes")).trim() };
    if (!o.nom) { erreur(T("Écrivez le nom.")); return false; }
    const tN = o.tel.replace(/\D/g, "").slice(-9);
    const doublon = tN.length >= 9 && D.locataires.find(x => x !== l && x.listeNoire && String(x.tel).replace(/\D/g, "").slice(-9) === tN);
    if (doublon && !confirm(T("Attention : ce numéro est celui de « {n} », sur votre liste noire. Continuer ?", { n: doublon.nom }))) return false;
    let id = l.id; if (n) { id = uid(); D.locataires.push({ id, ...o }); } else Object.assign(l, o);
    noter((n ? "Locataire ajouté : " : "Locataire modifié : ") + o.nom); sauver(); toast(T("Enregistré."));
    if (ensuite) { setTimeout(() => ensuite(id), 50); return null; }
  });
}

/* --- Baux --- */
function vueBaux() {
  const L = [...D.baux].sort((a, b) => (a.clos ? 1 : 0) - (b.clos ? 1 : 0) || (bien(a.bienId)?.nom || "").localeCompare(bien(b.bienId)?.nom || ""));
  poser(`<h1>${T("Baux")}</h1>
  <div class="bar noprint" style="margin-bottom:12px"><button class="pri" data-act="nouveauBail">+ ${T("Nouveau bail")}</button></div>
  ${L.length ? `<div class="card tw"><table><thead><tr><th>${T("Locataire")}</th><th>${T("Logement")}</th><th class="n">${T("Loyer")}</th><th>${T("Payé jusqu'à")}</th><th>${T("Situation")}</th></tr></thead><tbody>
  ${L.map(b => { const e = etatBail(b); return `<tr><td><a href="#/bail/${b.id}"><b>${esc(locat(b.locId)?.nom || "?")}</b></a></td><td>${esc(bien(b.bienId)?.nom || "?")}</td><td class="n">${esc(fmtM(b.loyer, b.devise))}</td><td>${e.c.couvertJusque ? esc(fmtMois(e.c.couvertJusque)) : "—"}</td><td>${b.clos ? `<span class="pill p-gris">${T("Terminé le {d}", { d: fmtD(b.clos) })}</span>` : `<span class="pill p-${e.cl}">${esc(e.txt)}</span>`}</td></tr>`; }).join("")}</tbody></table></div>` : `<div class="card vide">${T("Aucun bail.")}</div>`}`);
}
function formBail(b, bienId) {
  if (!garde()) return;
  if (!D.biens.length) { toast(T("Ajoutez d'abord un logement.")); return formBien(); }
  const n = !b; const bi = bienId ? bien(bienId) : null;
  b = b || { bienId: bienId || "", debut: aujourdhui().slice(0, 8) + "01", jour: D.reglages.jour || 5, loyer: bi?.loyer ?? "", devise: bi?.devise || D.reglages.devise, garantie: "", garantieRecue: false };
  const libres = D.biens.filter(x => !bailDuBien(x.id) || x.id === b.bienId);
  ouvrir(`<h3>${n ? T("Nouveau bail") : T("Modifier le bail")}</h3>
  <div class="f2"><label><span>${T("Logement *")}</span><select name="bienId" required>${opt("", "—", b.bienId)}${libres.map(x => opt(x.id, x.nom, b.bienId)).join("")}</select></label>
  <label><span>${T("Locataire *")}</span><select name="locId" required>${opt("", "—", b.locId)}${D.locataires.map(l => opt(l.id, l.nom + (l.listeNoire ? " ⚠" : ""), b.locId)).join("")}${opt("+", "+ " + T("Nouveau locataire…"))}</select></label>
  ${champ("debut", "Début du bail *", b.debut, 'type="date" required')}
  ${champ("fin", "Fin du bail", b.fin || "", 'type="date"')}
  ${champ("loyer", "Loyer mensuel *", b.loyer, 'required inputmode="decimal"')}
  <label><span>${T("Monnaie")}</span><select name="devise">${opt("USD", "$ USD", b.devise)}${opt("CDF", "FC", b.devise)}</select></label>
  ${champ("jour", "Jour de paiement dans le mois", b.jour, 'type="number" min="1" max="31"')}
  ${champ("garantie", "Garantie (montant)", b.garantie, 'inputmode="decimal"')}</div>
  <label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" name="garantieRecue" ${b.garantieRecue ? "checked" : ""}> ${T("Garantie reçue")}</label>
  <p class="muted">${T("Les loyers payés d'avance s'enregistrent comme des paiements : LocaSuivi les répartit seul sur les mois suivants.")}</p>
  <label><span>${T("Notes et conditions")}</span><textarea name="notes" rows="2">${esc(b.notes)}</textarea></label>
  ${pied(n ? "" : `<button type="button" class="dan" data-act="supprimerBail" data-id="${b.id}">${T("Supprimer")}</button>`)}`, f => {
    if (f.get("locId") === "+") { const garder = { ...b, bienId: f.get("bienId") }; fermer(); formLocataire(null, id => formBail(n ? Object.assign(garder, { locId: id, _n: true }) : Object.assign(b, { locId: id }), null)); return null; }
    const o = { bienId: f.get("bienId"), locId: f.get("locId"), debut: f.get("debut"), fin: f.get("fin") || "", loyer: +String(f.get("loyer")).replace(",", "."), devise: f.get("devise"), jour: Math.min(31, Math.max(1, +f.get("jour") || 1)), garantie: +String(f.get("garantie") || 0).replace(",", ".") || 0, garantieRecue: !!f.get("garantieRecue"), notes: String(f.get("notes")).trim() };
    if (!o.bienId || !o.locId || !o.debut || !(o.loyer > 0)) { erreur(T("Choisissez le logement et le locataire, la date de début et le loyer.")); return false; }
    if (o.fin && o.fin < o.debut) { erreur(T("La fin du bail est avant le début.")); return false; }
    const loc = locat(o.locId); if (loc?.listeNoire && !confirm(T("« {n} » est sur votre liste noire. Continuer ?", { n: loc.nom }))) return false;
    if (n || b._n) { delete b._n; const id = uid(); D.baux.push({ id, ...o }); param = id; } else Object.assign(b, o);
    noter("Bail enregistré : " + (loc?.nom || "") + " · " + (bien(o.bienId)?.nom || "")); sauver(); toast(T("Enregistré."));
  });
}
function vueBail() {
  const b = bail(param); if (!b) { vue = "baux"; return vueBaux(); }
  const l = locat(b.locId) || {}, x = bien(b.bienId) || {}, c = calculBail(b), e = etatBail(b);
  const pays = D.paiements.filter(p => p.bailId === b.id).sort((a, z) => (z.date + (z.heure || "")).localeCompare(a.date + (a.heure || "")));
  const finJ = b.fin ? ecart(aujourdhui(), b.fin) : null;
  poser(`<p class="noprint"><a href="#/baux">← ${T("Baux")}</a></p>
  <h1>${esc(l.nom || "?")} · ${esc(x.nom || "?")}</h1>
  <div class="grille">
   <div class="card kpi"><div class="l">${T("Situation")}</div><div class="v" style="font-size:20px"><span class="pill p-${b.clos ? "gris" : e.cl}" style="font-size:16px">${b.clos ? T("Terminé le {d}", { d: fmtD(b.clos) }) : esc(e.txt)}</span></div>${c.surplus > 0 ? `<div class="muted">${T("Avance non répartie : {m}", { m: fmtM(c.surplus, b.devise) })}</div>` : ""}</div>
   <div class="card kpi"><div class="l">${T("Loyer")}</div><div class="v">${esc(fmtM(b.loyer, b.devise))}</div><div class="muted">${T("le {j} de chaque mois", { j: b.jour })}</div></div>
   <div class="card kpi"><div class="l">${T("Payé jusqu'à")}</div><div class="v">${c.couvertJusque ? esc(fmtMois(c.couvertJusque)) : "—"}</div>${c.prochain && !b.clos ? `<div class="muted">${T("Prochain : {m} le {d}", { m: fmtM(c.prochain.reste, b.devise), d: fmtD(c.prochain.ech) })}</div>` : ""}</div>
   <div class="card kpi"><div class="l">${T("Bail")}</div><div style="font-weight:600">${fmtD(b.debut)} → ${b.fin ? fmtD(b.fin) : T("sans date de fin")}</div>${finJ !== null && !b.clos ? `<span class="pill p-${couleurFin(finJ)}">${finJ <= 0 ? T("terminé") : T("dans {n} j", { n: finJ })}</span>` : ""}<div class="muted">${T("Garantie")} : ${esc(fmtM(b.garantie || 0, b.devise))} ${b.garantieRecue ? "✓" : `(${T("non reçue")})`}</div></div>
  </div>
  <div class="bar noprint" style="margin:14px 0">
   ${b.clos ? "" : `<button class="pri" data-act="nouveauPaiement" data-id="${b.id}">💵 ${T("Enregistrer un paiement")}</button><button data-act="relancer" data-id="${b.id}">💬 ${T("Rappeler le locataire")}</button>`}
   <button data-act="modifierBail" data-id="${b.id}">✎ ${T("Modifier")}</button>
   ${b.clos ? "" : `<button data-act="cloreBail" data-id="${b.id}">${T("Terminer le bail")}</button>`}
   <button data-act="imprimer">🖨 ${T("Imprimer")}</button>
  </div>
  <h2>${T("Mois par mois")}</h2>
  <div class="mois">${c.mois.map(m => `<div class="m-${m.etat}" title="${esc(T("Échéance : {d}", { d: fmtD(m.ech) }))}"><b>${esc(fmtMois(m.k))}</b>${m.etat === "paye" ? "✓ " + T("Payé") : m.etat === "avance" ? "✓ " + T("Payé d'avance") : m.etat === "partiel" ? T("Reste {m}", { m: fmtM(m.reste, b.devise) }) : m.etat === "retard" ? T("Impayé") : T("À venir")}</div>`).join("") || `<span class="muted">${T("Le bail n'a pas encore commencé.")}</span>`}</div>
  <p class="muted">🟩 ${T("Payé")} · 🟧 ${T("Partiel")} · 🟥 ${T("Impayé")} · ⬜ ${T("À venir")}</p>
  <h2>${T("Paiements reçus")}</h2>
  ${pays.length ? `<div class="card tw"><table><thead><tr><th>${T("Date")}</th><th class="n">${T("Montant")}</th><th>${T("Moyen")}</th><th class="noprint"></th></tr></thead><tbody>${pays.map(p => `<tr><td>${fmtD(p.date)} <span class="muted">${esc(p.heure || "")}</span></td><td class="n"><b>${esc(fmtM(p.montant, b.devise))}</b></td><td>${esc(T(p.moyen))}${p.ref ? `<div class="muted">${esc(p.ref)}</div>` : ""}</td><td class="noprint"><div class="bar"><a class="btn sm" href="#/recu/${p.id}">🧾 ${T("Reçu")}</a><button class="sm" data-act="modifierPaiement" data-id="${p.id}">✎</button></div></td></tr>`).join("")}</tbody></table></div>` : `<div class="card vide">${T("Aucun paiement enregistré.")}</div>`}
  <h2>${T("Locataire")}</h2>
  <div class="card">${esc(l.nom)} · ${esc(l.tel || "")}${l.piece ? ` · ${esc(l.piece)}` : ""}${l.garant ? `<div class="muted">${T("Garant")} : ${esc(l.garant)} ${esc(l.garantTel || "")}</div>` : ""}${b.notes ? `<p class="muted">${esc(b.notes)}</p>` : ""}
  <div class="bar noprint" style="margin-top:8px"><button class="sm" data-act="modifierLocataire" data-id="${l.id}">✎ ${T("Modifier")}</button></div></div>`);
}

/* --- Paiements --- */
const MOYENS = ["Espèces", "Airtel Money", "M-Pesa", "Orange Money", "Afrimoney", "Banque", "Autre"];
function formPaiement(p, bailId) {
  if (!garde()) return;
  const actifs = bauxActifs(); if (!actifs.length && !p) { toast(T("Créez d'abord un bail.")); return formBail(); }
  const n = !p; p = p || { bailId: bailId || "", date: aujourdhui(), moyen: "Espèces" };
  const sugg = b => { if (!b) return ""; const c = calculBail(b); return c.arrieres > 0 ? c.arrieres : (c.prochain ? c.prochain.reste : b.loyer); };
  const b0 = bail(p.bailId);
  ouvrir(`<h3>${n ? T("Enregistrer un paiement") : T("Modifier le paiement")}</h3>
  <label><span>${T("Bail (locataire · logement) *")}</span><select name="bailId" id="selBail" required>${opt("", "—", p.bailId)}${(n ? actifs : D.baux).map(b => opt(b.id, `${locat(b.locId)?.nom || "?"} · ${bien(b.bienId)?.nom || "?"}`, p.bailId)).join("")}</select></label>
  <p class="muted" id="infoDu"></p>
  <div class="f2">${champ("montant", "Montant reçu *", p.montant ?? (b0 ? sugg(b0) : ""), 'required inputmode="decimal" id="inMontant"')}
  ${champ("date", "Date *", p.date, 'type="date" required')}
  <label><span>${T("Moyen de paiement")}</span><select name="moyen">${MOYENS.map(m => opt(m, T(m), p.moyen)).join("")}</select></label>
  ${champ("ref", "N° de transaction (Mobile Money, banque)", p.ref)}</div>
  ${champ("note", "Note", p.note)}
  ${pied(n ? "" : `<button type="button" class="dan" data-act="supprimerPaiement" data-id="${p.id}">${T("Supprimer")}</button>`)}`, f => {
    const o = { bailId: f.get("bailId"), montant: +String(f.get("montant")).replace(",", "."), date: f.get("date"), moyen: f.get("moyen"), ref: String(f.get("ref")).trim(), note: String(f.get("note")).trim() };
    if (!o.bailId || !(o.montant > 0) || !o.date) { erreur(T("Choisissez le bail, le montant et la date.")); return false; }
    let id = p.id;
    if (n) { id = uid(); const num = D.paiements.reduce((m, x) => Math.max(m, x.numero || 0), 0) + 1; D.paiements.push({ id, ...o, heure: maintenant().slice(11), numero: num, saisi: maintenant() }); }
    else Object.assign(p, o, { modifie: maintenant() });
    noter(`Paiement ${n ? "enregistré" : "modifié"} : ${fmtM(o.montant, bail(o.bailId)?.devise)} · ${locat(bail(o.bailId)?.locId)?.nom || ""}`); sauver();
    if (n) { fermer(); location.hash = `#/recu/${id}`; toast(T("Paiement enregistré. Voici le reçu.")); return null; }
    toast(T("Enregistré."));
  });
  const maj = () => { const b = bail($("#selBail").value); const z = $("#infoDu"); if (!b) { z.textContent = ""; return; } const c = calculBail(b); z.textContent = c.arrieres > 0 ? T("Reste dû à ce jour : {m}", { m: fmtM(c.arrieres, b.devise) }) : T("À jour. Prochain loyer : {m} le {d}", { m: fmtM(c.prochain?.reste ?? b.loyer, b.devise), d: fmtD(c.prochain?.ech) }); if (n && !$("#inMontant").dataset.touche) $("#inMontant").value = sugg(b); };
  $("#selBail").addEventListener("change", maj); $("#inMontant").addEventListener("input", e => e.target.dataset.touche = "1"); maj();
}
function vuePaiements() {
  const kSel = param || cleMois(aujourdhui());
  const L = D.paiements.filter(p => cleMois(p.date) === kSel).sort((a, b) => (b.date + (b.heure || "")).localeCompare(a.date + (a.heure || "")));
  const moisDispo = [...new Set([cleMois(aujourdhui()), ...D.paiements.map(p => cleMois(p.date))])].sort().reverse();
  const tot = totaux(L, p => [bail(p.bailId)?.devise || "USD", +p.montant]);
  poser(`<h1>${T("Paiements")}</h1>
  <div class="bar noprint" style="margin-bottom:12px"><button class="pri" data-act="nouveauPaiement">💵 ${T("Enregistrer un paiement")}</button>
  <select id="selMois" style="max-width:200px" aria-label="${esc(T("Mois"))}">${moisDispo.map(k => opt(k, fmtMois(k), kSel)).join("")}</select>
  <button data-act="exportPaiements">⬇ ${T("Exporter (Excel, Word, PDF)")}</button></div>
  <p><b>${T("Total du mois")} : ${esc(fmtTotaux(tot))}</b> · ${T("{n} paiement(s)", { n: L.length })}</p>
  ${L.length ? `<div class="card tw"><table><thead><tr><th>${T("Date")}</th><th>${T("Locataire")}</th><th>${T("Logement")}</th><th class="n">${T("Montant")}</th><th>${T("Moyen")}</th><th class="noprint"></th></tr></thead><tbody>
  ${L.map(p => { const b = bail(p.bailId) || {}; return `<tr><td>${fmtD(p.date)}</td><td><a href="#/bail/${b.id}">${esc(locat(b.locId)?.nom || "?")}</a></td><td>${esc(bien(b.bienId)?.nom || "?")}</td><td class="n"><b>${esc(fmtM(p.montant, b.devise))}</b></td><td>${esc(T(p.moyen))}</td><td class="noprint"><a class="btn sm" href="#/recu/${p.id}">🧾</a></td></tr>`; }).join("")}</tbody></table></div>` : `<div class="card vide">${T("Aucun paiement ce mois-ci.")}</div>`}`);
  $("#selMois").addEventListener("change", e => { location.hash = `#/paiements/${e.target.value}`; });
}
function moisCouverts(p) {
  const b = bail(p.bailId); if (!b) return [];
  const avant = D.paiements.filter(x => x.bailId === b.id && (x.date + (x.heure || "") + x.id) < (p.date + (p.heure || "") + p.id)).reduce((s, x) => s + (+x.montant || 0), 0);
  let k = cleMois(b.debut), cumul = 0; const r = []; let reste = +p.montant, deb = avant, g = 0;
  while (reste > 0.0001 && g++ < 600) { const du = +b.loyer || 0; const dispoAvant = Math.max(0, Math.min(du, deb - cumul)); cumul += du; const libre = du - dispoAvant; if (libre > 0.0001) { const pris = Math.min(libre, reste); reste -= pris; r.push({ k, pris, complet: dispoAvant + pris >= du - 0.0001 }); } k = moisSuivant(k); }
  return r;
}
function vueRecu() {
  const p = D.paiements.find(x => x.id === param); if (!p) { vue = "paiements"; param = ""; return vuePaiements(); }
  const b = bail(p.bailId) || {}, l = locat(b.locId) || {}, x = bien(b.bienId) || {}, mc = moisCouverts(p);
  const c = calculBail(b), num = `LS-${String(p.numero || 0).padStart(5, "0")}`;
  const txt = T("Reçu {num} — {b}\nReçu de {l} : {m} ({moyen}) le {d}.\nLogement : {x}.\nMois : {mois}.\nReste dû : {r}.\nMerci.", { num, b: D.reglages.bailleur, l: l.nom, m: fmtM(p.montant, b.devise), moyen: T(p.moyen), d: fmtD(p.date), x: x.nom, mois: mc.map(z => fmtMois(z.k) + (z.complet ? "" : " (" + T("partiel") + ")")).join(", "), r: fmtM(c.arrieres, b.devise) });
  $("#vue").innerHTML = `<p class="noprint"><a href="#/bail/${b.id}">← ${esc(l.nom || "")}</a></p>
  <div class="recu">
   <div class="bar" style="justify-content:space-between"><div><h2>${T("Reçu de loyer")}</h2><div class="muted">N° ${num}</div></div><div style="text-align:right"><b>${esc(D.reglages.bailleur)}</b><div class="muted">${esc(D.reglages.tel || "")}<br>${esc(D.reglages.adresse || "")}</div></div></div>
   <hr style="border:0;border-top:1px solid var(--line)">
   <p>${T("Reçu de")} <b>${esc(l.nom)}</b> ${T("la somme de")} <b style="font-size:20px">${esc(fmtM(p.montant, b.devise))}</b></p>
   <table><tbody>
    <tr><th>${T("Logement")}</th><td>${esc(x.nom)} — ${esc(x.adresse || "")}</td></tr>
    <tr><th>${T("Mois payés")}</th><td>${mc.map(z => esc(fmtMois(z.k)) + (z.complet ? "" : ` (${T("partiel")} : ${esc(fmtM(z.pris, b.devise))})`)).join(", ") || "—"}</td></tr>
    <tr><th>${T("Date du paiement")}</th><td>${fmtD(p.date)} ${esc(p.heure || "")}</td></tr>
    <tr><th>${T("Moyen")}</th><td>${esc(T(p.moyen))}${p.ref ? ` · ${esc(p.ref)}` : ""}</td></tr>
    <tr><th>${T("Reste dû à ce jour")}</th><td><b>${esc(fmtM(c.arrieres, b.devise))}</b></td></tr>
   </tbody></table>
   <p style="margin-top:28px">${T("Signature du bailleur")} : ______________________</p>
   <p class="muted">${T("Imprimé le {d}", { d: maintenant() })} · ${T("Reçu établi avec LocaSuivi, une application APSA")}</p>
  </div>
  <div class="bar noprint" style="justify-content:center;margin-top:14px"><button class="pri" data-act="imprimer">🖨 ${T("Imprimer ou PDF")}</button>
  <a class="btn" href="${esc(lienWa(l.tel, txt))}" target="_blank" rel="noopener">💬 ${T("Envoyer par WhatsApp")}</a><a class="btn" href="${esc(lienSms(l.tel, txt))}">✉ SMS</a></div>`;
}

/* --- Relances (WhatsApp / SMS depuis le téléphone du bailleur) --- */
const numInt = t => { let d = String(t || "").replace(/\D/g, ""); if (/^0\d{9}$/.test(d)) d = "243" + d.slice(1); else if (/^\d{9}$/.test(d)) d = "243" + d; return d; };
const lienWa = (tel, txt) => `https://wa.me/${numInt(tel)}?text=${encodeURIComponent(txt)}`;
const lienSms = (tel, txt) => `sms:${numInt(tel) ? "+" + numInt(tel) : ""}?body=${encodeURIComponent(txt)}`;
function messageRelance(b, langue) {
  const l = locat(b.locId) || {}, x = bien(b.bienId) || {}, c = calculBail(b);
  const enRetard = c.mois.filter(m => m.reste > 0.0001 && m.ech < aujourdhui());
  const M = (LANGUES[langue] && LANGUES[langue].relance) || LANGUES.fr.relance;
  const v = { nom: l.nom || "", logement: x.nom || "", montant: fmtM(c.arrieres, b.devise), mois: enRetard.map(m => fmtMois(m.k)).join(", "), date: fmtD(c.prochain?.ech), prochain: fmtM(c.prochain?.reste ?? b.loyer, b.devise), bailleur: D.reglages.bailleur, tel: D.reglages.tel || "" };
  const s = c.arrieres > 0.0001 ? M.retard : M.rappel;
  return s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
}
function relancer(b) {
  const l = locat(b.locId) || {};
  let langue = l.langue && LANGUES[l.langue] ? l.langue : LANGUE;
  const html = () => `<h3>💬 ${T("Rappeler {n}", { n: esc(l.nom || "") })}</h3>
  <label><span>${T("Langue du message")}</span><select id="lgRel">${Object.entries(LANGUES).map(([k, x]) => opt(k, x.nom, langue)).join("")}</select></label>
  <label><span>${T("Message (vous pouvez le modifier)")}</span><textarea id="txtRel" rows="6">${esc(messageRelance(b, langue))}</textarea></label>
  ${l.tel ? "" : `<div class="info warn">${T("Ce locataire n'a pas de numéro : ajoutez-le dans sa fiche.")}</div>`}
  <p class="muted">${T("Le message part de votre téléphone, par WhatsApp ou SMS. LocaSuivi n'envoie rien tout seul.")}</p>
  <div class="pied"><button type="button" data-act="fermer">${T("Fermer")}</button><button type="button" data-act="envoyerSms" data-id="${b.id}">✉ SMS</button><button type="button" class="pri" data-act="envoyerWa" data-id="${b.id}">💬 WhatsApp</button></div>`;
  ouvrir(html(), null);
  $("#lgRel").addEventListener("change", e => { langue = e.target.value; $("#txtRel").value = messageRelance(b, langue); });
}

/* --- Calendrier (60 jours) --- */
function vueCalendrier() {
  const j = aujourdhui(), finP = plusJours(j, 60), ev = [];
  for (const b of bauxActifs()) {
    const c = calculBail(b), nom = locat(b.locId)?.nom || "?", lg = bien(b.bienId)?.nom || "";
    for (const m of c.mois) if (m.reste > 0.0001 && m.ech < j) ev.push({ d: m.ech, t: "retard", txt: T("{n} · {l} : {m} impayé ({mois})", { n: nom, l: lg, m: fmtM(m.reste, b.devise), mois: fmtMois(m.k) }), id: b.id });
    let k = cleMois(j), g = 0;
    while (g++ < 3) { const ech = echeanceMois(b, k); const mm = c.mois.find(x => x.k === k); const reste = mm ? mm.reste : +b.loyer; if (ech >= j && ech <= finP && reste > 0.0001 && (!b.fin || ech <= b.fin) && ech >= b.debut) ev.push({ d: ech, t: "loyer", txt: T("{n} · {l} : loyer {m}", { n: nom, l: lg, m: fmtM(reste, b.devise) }) + (mm && mm.paye > 0 ? ` (${T("déjà versé {m}", { m: fmtM(mm.paye, b.devise) })})` : ""), id: b.id }); k = moisSuivant(k); }
    if (b.fin && b.fin >= j && b.fin <= finP) ev.push({ d: b.fin, t: "fin", txt: T("Fin du bail : {n} · {l}", { n: nom, l: lg }), id: b.id });
  }
  ev.sort((a, b) => a.d.localeCompare(b.d));
  const ic = { retard: "🟥", loyer: "💵", fin: "📄" };
  const filtre = param || "tout";
  const L = ev.filter(e => filtre === "tout" || e.t === filtre);
  const semaine = ev.filter(e => e.d >= j && e.d <= plusJours(j, 6) && e.t === "loyer");
  poser(`<h1>${T("Calendrier des 60 prochains jours")}</h1>
  <div class="info">${T("Cette semaine : {n} loyer(s) attendu(s).", { n: semaine.length })}</div>
  <div class="bar noprint" style="margin-bottom:10px">${[["tout", "Tout"], ["retard", "Impayés"], ["loyer", "Loyers à venir"], ["fin", "Fins de bail"]].map(([k, t]) => `<a class="btn sm${filtre === k ? " pri" : ""}" href="#/calendrier/${k}">${T(t)}</a>`).join("")}</div>
  ${L.length ? `<div class="card tw"><table><tbody>${L.map(e => `<tr><td style="white-space:nowrap">${fmtD(e.d)}</td><td>${ic[e.t]} <a href="#/bail/${e.id}">${esc(e.txt)}</a></td></tr>`).join("")}</tbody></table></div>` : `<div class="card vide">${T("Rien de prévu.")}</div>`}`);
}

/* --- Rapports --- */
function vueRapports() {
  const an = +(param || new Date().getFullYear()), j = aujourdhui();
  const lignes = Array.from({ length: 12 }, (_, i) => { const k = `${an}-${pad(i + 1)}`; let att = {}, enc = {}, dep = {};
    for (const b of D.baux) { const m = calculBail(b, j).mois.find(x => x.k === k); if (m) att[b.devise] = (att[b.devise] || 0) + m.du; }
    for (const p of D.paiements) if (cleMois(p.date) === k) { const d = bail(p.bailId)?.devise || "USD"; enc[d] = (enc[d] || 0) + +p.montant; }
    for (const x of D.depenses) if (cleMois(x.date) === k) dep[x.devise || "USD"] = (dep[x.devise || "USD"] || 0) + +x.montant;
    return { k, att, enc, dep }; });
  const somme = cle => lignes.reduce((o, l) => { for (const [d, v] of Object.entries(l[cle])) o[d] = (o[d] || 0) + v; return o; }, {});
  const ans = [...new Set([new Date().getFullYear(), ...D.paiements.map(p => +p.date.slice(0, 4))])].sort().reverse();
  poser(`<h1>${T("Rapports")}</h1>
  <div class="bar noprint" style="margin-bottom:12px"><select id="selAn" style="max-width:140px">${ans.map(a => opt(String(a), String(a), String(an))).join("")}</select><button data-act="imprimer">🖨 ${T("Imprimer ou PDF")}</button><button data-act="exportRapport" data-id="${an}">⬇ ${T("Exporter (Excel, Word, PDF)")}</button><button data-act="nouvelleDepense">+ ${T("Dépense (réparation, taxe…)")}</button></div>
  <div class="only-print"><b>${esc(D.reglages.bailleur)}</b> · ${T("Rapport annuel {a}", { a: an })} · ${maintenant()}</div>
  <div class="card tw"><table><thead><tr><th>${T("Mois")}</th><th class="n">${T("Attendu")}</th><th class="n">${T("Encaissé")}</th><th class="n">${T("Dépenses")}</th></tr></thead><tbody>
  ${lignes.map(l => `<tr><td>${esc(fmtMois(l.k))}</td><td class="n">${esc(fmtTotaux(l.att))}</td><td class="n">${esc(fmtTotaux(l.enc))}</td><td class="n">${esc(fmtTotaux(l.dep))}</td></tr>`).join("")}
  <tr><th>${T("Total")}</th><th class="n">${esc(fmtTotaux(somme("att")))}</th><th class="n">${esc(fmtTotaux(somme("enc")))}</th><th class="n">${esc(fmtTotaux(somme("dep")))}</th></tr></tbody></table></div>
  <h2>${T("Impayés par locataire")}</h2>
  <div class="card tw"><table><tbody>${D.baux.map(b => ({ b, c: calculBail(b) })).filter(x => x.c.arrieres > 0.0001).map(({ b, c }) => `<tr><td>${esc(locat(b.locId)?.nom || "?")} · ${esc(bien(b.bienId)?.nom || "")}</td><td class="n"><b>${esc(fmtM(c.arrieres, b.devise))}</b></td></tr>`).join("") || `<tr><td class="muted">${T("Aucun impayé.")}</td></tr>`}</tbody></table></div>
  ${D.depenses.length ? `<h2>${T("Dépenses")}</h2><div class="card tw"><table><tbody>${D.depenses.filter(x => x.date.startsWith(String(an))).sort((a, b) => b.date.localeCompare(a.date)).map(x => `<tr><td>${fmtD(x.date)}</td><td>${esc(x.objet)} ${x.bienId ? `· ${esc(bien(x.bienId)?.nom || "")}` : ""}</td><td class="n">${esc(fmtM(x.montant, x.devise))}</td><td class="noprint"><button class="sm dan" data-act="supprimerDepense" data-id="${x.id}">✕</button></td></tr>`).join("")}</tbody></table></div>` : ""}`);
  $("#selAn").addEventListener("change", e => { location.hash = `#/rapports/${e.target.value}`; });
}
function formDepense() {
  if (!garde()) return;
  ouvrir(`<h3>${T("Dépense")}</h3><div class="f2">${champ("objet", "Objet *", "", 'required placeholder="ex. Réparation toiture"')}${champ("montant", "Montant *", "", 'required inputmode="decimal"')}
  <label><span>${T("Monnaie")}</span><select name="devise">${opt("USD", "$ USD", D.reglages.devise)}${opt("CDF", "FC", D.reglages.devise)}</select></label>${champ("date", "Date", aujourdhui(), 'type="date"')}
  <label><span>${T("Logement")}</span><select name="bienId">${opt("", "—", "")}${D.biens.map(x => opt(x.id, x.nom, "")).join("")}</select></label></div>${pied()}`, f => {
    const o = { id: uid(), objet: String(f.get("objet")).trim(), montant: +String(f.get("montant")).replace(",", "."), devise: f.get("devise"), date: f.get("date") || aujourdhui(), bienId: f.get("bienId") };
    if (!o.objet || !(o.montant > 0)) { erreur(T("Écrivez l'objet et le montant.")); return false; }
    D.depenses.push(o); noter("Dépense : " + o.objet); sauver();
  });
}
let EXPORT_EN_COURS = null;
function choisirExport(titre, colonnes, lignes) {
  EXPORT_EN_COURS = { titre, colonnes, lignes, feuille: titre, fichier: "LocaSuivi " + titre, sousTitre: D.reglages.bailleur + (D.reglages.tel ? " · " + D.reglages.tel : ""),
    entete: `APSA, Actions pour la Promotion de la Santé en Afrique · WhatsApp ${ABO.telephone} · ${ABO.email}`, pied: T("Exporté depuis LocaSuivi le {d}.", { d: maintenant() }), vide: T("Rien pour l'instant.") };
  const b = (f, t) => `<button type="button" data-act="exporter" data-f="${f}">${t}</button>`;
  ouvrir(`<h3>⬇ ${esc(titre)}</h3><p class="muted">${T("{n} ligne(s). Choisissez le format :", { n: lignes.length })}</p>
  <div class="bar">${b("xlsx", "📗 Excel")}${b("docx", "📘 Word")}${b("pdf", "📕 PDF")}${b("imprimer", "🖨 " + T("Imprimer"))}${b("csv", "CSV")}</div>
  <div class="pied"><button type="button" data-act="fermer">${T("Fermer")}</button></div>`, null);
}
function csv(nom, L) {
  const q = v => /[";\n]/.test(String(v ?? "")) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? "");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + L.map(l => l.map(q).join(";")).join("\r\n")], { type: "text/csv" })); a.download = nom; document.body.appendChild(a); a.click(); a.remove();
}

/* --- Réglages --- */
function vueReglages() {
  const a = etatAbo(), r = D.reglages;
  poser(`<h1>${T("Réglages")}</h1>
  <div class="grille" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr))">
  <div class="card"><h3>${T("Bailleur")}</h3><form id="fReg">
   ${champ("bailleur", "Votre nom ou le nom de votre agence *", r.bailleur, "required")}
   <p class="muted" style="margin-top:-6px">${T("Le code d'activation est lié à ce nom : gardez-le identique.")}</p>
   ${champ("tel", "Téléphone (WhatsApp)", r.tel, 'inputmode="tel"')}
   ${champ("adresse", "Adresse (sur les reçus)", r.adresse)}
   <div class="f2"><label><span>${T("Monnaie habituelle")}</span><select name="devise">${opt("USD", "$ USD", r.devise)}${opt("CDF", "FC", r.devise)}</select></label>
   ${champ("jour", "Jour de paiement habituel", r.jour, 'type="number" min="1" max="31"')}</div>
   <label><span>${T("Apparence")}</span><select name="theme">${opt("", T("Comme l'appareil"), r.theme)}${opt("light", T("Clair"), r.theme)}${opt("dark", T("Sombre"), r.theme)}</select></label>
   <button class="pri" type="submit">${T("Enregistrer")}</button></form></div>
  <div class="card"><h3>💳 ${T("Abonnement")}</h3>
   <p>${a.type === "essai" ? T("Essai gratuit complet jusqu'au {d}.", { d: fmtD(a.fin) }) : a.type === "abonne" ? T("Formule {f} jusqu'au {d} ({n} logements).", { f: esc(a.formule || ""), d: fmtD(a.fin), n: a.limite }) : T("Essai gratuit terminé le {d}.", { d: fmtD(a.finEssai) })}</p>
   <p class="muted">${T("Vous suivez {n} logement(s).", { n: D.biens.length })}</p>
   <button class="pri" data-act="abonnement">${T("S'abonner ou entrer un code")}</button></div>
  <div class="card"><h3>🔒 ${T("Mon compte")}</h3>
   ${ACC ? `<p><b>${esc(T("Connecté : {u}", { u: ACC.user }))}</b></p><p class="muted">${T("Verrouillage automatique après 5 minutes d'absence.")}</p>
   <div class="bar"><button data-act="verrouiller">${T("Verrouiller")}</button><button data-act="motDePasse">${T("Changer le mot de passe")}</button><button class="dan" data-act="supprimerCompte">${T("Supprimer ce compte")}</button></div>
   <div class="bar" style="margin-top:8px"><button class="sm" data-act="autreCompte">${T("Créer un nouveau compte")}</button></div>`
   : CRY ? `<p class="muted">${T("Créez un compte avec un nom d'utilisateur et un mot de passe : il faudra les saisir pour ouvrir LocaSuivi. Vos données sont chiffrées sur cet appareil.")}</p><button class="pri" data-act="creerCompte">${T("Créer mon compte")}</button>`
   : `<p class="muted">${T("Votre navigateur ne permet pas le chiffrement : ouvrez LocaSuivi en https ou installez l'application.")}</p>`}</div>
  <div class="card"><h3>💾 ${T("Sauvegarde")}</h3><p class="muted">${T("Vos données sont seulement sur cet appareil. Faites une sauvegarde chaque semaine et gardez le fichier ailleurs (WhatsApp à vous-même, clé USB, Google Drive). Le fichier sert aussi à passer sur un autre téléphone ou ordinateur.")}</p>
   <div class="bar"><button class="pri" data-act="sauvegarder">⬇ ${T("Télécharger une sauvegarde")}</button><label class="btn" style="margin:0;color:var(--ink)">⬆ ${T("Restaurer")}<input type="file" id="fichierRest" accept=".json,application/json" hidden></label></div>
   ${r.derniereSauvegarde ? `<p class="muted">${T("Dernière sauvegarde : {d}", { d: esc(r.derniereSauvegarde) })}</p>` : ""}</div>
  <div class="card"><h3>📲 ${T("Installer sur un autre appareil")}</h3>${aideInstall()}</div>
  <div class="card"><h3>🔗 ${T("Partager LocaSuivi")}</h3><p class="muted">${T("Envoyez le lien de LocaSuivi à vos amis et collègues : WhatsApp, Facebook, X, TikTok et les autres réseaux.")}</p><button class="pri" data-act="partager">🔗 ${T("Partager")}</button></div>
  <div class="card"><h3>${T("À propos")}</h3><img src="logo-apsa.png" alt="APSA" style="height:54px;width:auto;background:#fff;border-radius:8px;padding:4px"><p>${T("LocaSuivi est une application de l'association APSA, Actions pour la Promotion de la Santé en Afrique.")}</p><p class="muted">${esc(ABO.adresse)}<br>WhatsApp : ${esc(ABO.telephone)} · ${esc(ABO.email)}<br><a href="${esc(ABO.site)}" target="_blank" rel="noopener">${esc(ABO.site.replace(/^https:\/\//, ""))}</a></p>
   <details><summary>${T("Journal des actions")}</summary><div class="tw" style="max-height:260px;overflow:auto"><table><tbody>${D.journal.slice(0, 100).map(x => `<tr><td class="muted" style="white-space:nowrap">${esc(x.quand)}</td><td>${esc(x.action)}</td></tr>`).join("")}</tbody></table></div></details>
   ${ACC ? "" : `<div class="bar" style="margin-top:10px"><button class="sm dan" data-act="toutEffacer">${T("Tout effacer sur cet appareil")}</button></div>`}</div>
  </div>`);
  $("#fReg").addEventListener("submit", e => {
    e.preventDefault(); const f = new FormData(e.target), n = String(f.get("bailleur")).trim(); if (!n) return;
    if (LIC && nomNormal(n) !== nomNormal(r.bailleur) && nomNormal(LIC.c) === nomNormal(r.bailleur) && !confirm(T("Votre code d'activation est lié à « {n} ». Si vous changez le nom, il ne marchera plus. Continuer ?", { n: r.bailleur }))) return;
    Object.assign(r, { bailleur: n, tel: String(f.get("tel")).trim(), adresse: String(f.get("adresse")).trim(), devise: f.get("devise"), jour: +f.get("jour") || 5, theme: f.get("theme") });
    appliquerTheme(); noter("Réglages modifiés"); sauver(); rendre(); toast(T("Enregistré."));
  });
  $("#fichierRest").addEventListener("change", async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const x = JSON.parse(await f.text()); if (!x || x.v !== 1 || !Array.isArray(x.baux)) throw 0;
      if (!confirm(T("Remplacer les données de cet appareil par celles de la sauvegarde du {d} ?", { d: x.sauvegardeLe || "?" }))) return;
      const essai = D.reglages.essaiDebut; D = fusion(x);
      if (essai && (!D.reglages.essaiDebut || essai < D.reglages.essaiDebut)) D.reglages.essaiDebut = essai;
      noter("Sauvegarde restaurée"); sauver(); licVue = null; verifierLicence(); toast(T("Sauvegarde restaurée.")); rendre();
    } catch (er) { toast(T("Ce fichier n'est pas une sauvegarde LocaSuivi.")); }
  });
}
function appliquerTheme() { if (D.reglages.theme) document.documentElement.dataset.theme = D.reglages.theme; else delete document.documentElement.dataset.theme; }

/* --- Abonnement (fenêtre) --- */
function ligneFormule(f, i) {
  const p = prixActuel(f), lanc = enLancement() && f.lancement && f.lancement !== f.prixMois;
  return `<label class="formule"><input type="radio" name="choix" value="${esc(f.id)}"${i === 0 ? " checked" : ""}><span><b>${esc(T(f.nom))}</b> <small class="muted">${T("jusqu'à {n} logements", { n: f.logements })}</small>
   <strong>${T("{p} $ par mois", { p: fmtN(p) })}${lanc ? ` <em class="remise">${T("Lancement")}</em>` : ""}</strong>
   <small class="muted">${lanc ? T("Tarif de lancement jusqu'au {d}, puis {p} $ par mois", { d: fmtD(finLancement()), p: fmtN(f.prixMois) }) : T("Paiement chaque mois")}</small></span></label>`;
}
function ouvrirAbonnement(motif) {
  const a = etatAbo(), nom = D.reglages.bailleur;
  const momo = (ABO.mobileMoney || []).filter(m => m.numero).map(m => `<div class="moyen"><b>${esc(m.titre)}</b> : <b>${esc(m.numero)}</b>${m.nom ? ` (${esc(m.nom)})` : ""} <button type="button" class="sm" data-act="copier" data-id="${esc(m.numero)}">📋 ${T("Copier")}</button></div>`).join("");
  const etat = a.type === "essai" ? T("essai gratuit jusqu'au {d}", { d: fmtD(a.fin) }) : a.type === "abonne" ? T("abonné jusqu'au {d}", { d: fmtD(a.fin) }) : T("essai gratuit terminé le {d}", { d: fmtD(a.finEssai) });
  ouvrir(`<h3>💳 ${T("Abonnement LocaSuivi")}</h3>
  ${motif ? `<div class="info dan">${esc(motif)}</div>` : ""}
  <p style="margin-top:0"><b>${esc(nom)}</b> — ${etat}. ${T("Vous suivez {n} logement(s).", { n: D.biens.length })}</p>
  ${a.autreNom ? `<div class="info warn">${esc(T("Le code enregistré est pour « {n} ». Le nom dans Réglages doit être exactement le même.", { n: a.autreNom }))}</div>` : ""}
  <p class="muted">${T("30 jours gratuits dès l'ouverture du compte. Ensuite, choisissez votre formule :")}</p>
  <h4>1. ${T("Choisissez la formule")}</h4><div class="formules">${ABO.formules.map(ligneFormule).join("")}</div>
  <h4>2. ${T("Payez")}</h4>${momo || `<p class="muted">${T("Contactez APSA pour payer.")}</p>`}
  ${(ABO.bientot || []).length ? `<div class="bientot"><b>${T("Bientôt disponibles")}</b><div class="pills">${ABO.bientot.map(m => `<span>${esc(m)}</span>`).join("")}</div><p class="muted" style="margin:0">${T("Les autres moyens de paiement (Visa, M-Pesa, Orange Money, Mastercard, PayPal, MTN et autres) seront disponibles plus tard. Un communiqué sera envoyé aux abonnés.")}</p></div>` : ""}
  ${/^https:\/\//.test(ABO.carte?.lien || "") ? `<div class="moyen"><a class="btn" href="${esc(ABO.carte.lien)}" target="_blank" rel="noopener">💳 ${T("Payer par carte")}</a></div>` : ""}
  <p class="muted">${T("Motif du paiement : LocaSuivi {n}", { n: esc(nom) })}</p>
  <h4>3. ${T("Envoyez la preuve à APSA")}</h4>
  ${champ("trans", "N° de transaction (SMS reçu après le paiement)", "", 'autocomplete="off"')}
  <button type="button" data-act="aboWhatsapp">💬 ${T("Envoyer par WhatsApp à APSA")}</button>
  <p class="muted">${T("APSA vérifie le paiement et vous répond avec un code d'activation.")}</p>
  <h4>4. ${T("Entrez le code d'activation")}</h4>
  <label><span>${T("Code d'activation (commence par LS1.)")}</span><textarea name="code" rows="3" spellcheck="false" autocomplete="off"></textarea></label>
  <div class="pied"><button type="button" data-act="fermer">${T("Fermer")}</button><button type="submit" class="pri">${T("Activer")}</button></div>`, f => {
    const code = String(f.get("code") || "").trim(); if (!code) { erreur(T("Collez le code d'activation reçu d'APSA.")); return false; }
    lireCode(code).then(p => {
      if (nomNormal(p.c) !== nomNormal(D.reglages.bailleur)) throw T("Ce code est pour « {n} ». Le nom dans Réglages doit être exactement le même.", { n: p.c });
      if (p.d < jourFiable()) throw T("Ce code est terminé depuis le {d}.", { d: fmtD(p.d) });
      D.reglages.licence = code.replace(/\s+/g, ""); LIC = p; licVue = D.reglages.licence; noter("Abonnement activé : " + p.f + " jusqu'au " + p.d); sauver(); fermer(); rendre();
      toast(T("Abonnement activé jusqu'au {d}. Merci !", { d: fmtD(p.d) }));
    }).catch(m => erreur(typeof m === "string" ? m : T("Ce code n'est pas valide.")));
    return null;
  }, true);
}

/* --- Guide intégré --- */
function aideInstall() {
  return `<ol style="padding-left:20px;margin:0">
  <li><b>Android</b> : ${T("ouvrez LocaSuivi dans Chrome, touchez « Installer » en haut, ou le menu ⋮ puis « Installer l'application ».")}</li>
  <li><b>iPhone / iPad</b> : ${T("ouvrez LocaSuivi dans Safari, touchez Partager ⬆ puis « Sur l'écran d'accueil ».")}</li>
  <li><b>Windows, Mac, Linux</b> : ${T("dans Chrome ou Edge, cliquez sur l'icône d'installation dans la barre d'adresse, ou menu ⋮ puis « Installer LocaSuivi ».")}</li></ol>
  <p class="muted">${T("Après l'installation, LocaSuivi s'ouvre comme une application et marche sans internet.")}</p>`;
}
function vueAide() {
  const G = (LANGUES[LANGUE] && LANGUES[LANGUE].guide) || LANGUES.fr.guide;
  const fichier = (LANGUES[LANGUE] && LANGUES[LANGUE].guide) ? LANGUE : "fr";
  poser(`<div class="card" style="max-width:860px;margin:0 auto">
  <div style="text-align:center"><img src="logo-apsa.png" alt="APSA" style="height:70px;width:auto;background:#fff;border-radius:8px;padding:4px"><p class="muted" style="margin:4px 0">WhatsApp : ${esc(ABO.telephone)} · ${esc(ABO.email)}<br>${esc(ABO.site.replace(/^https:\/\//, ""))} · apsasante.com</p>
  <h1 style="margin:6px 0">LocaSuivi</h1><p>${esc(G.sousTitre)}</p></div>
  <div class="bar noprint" style="justify-content:center;margin-bottom:10px"><a class="btn" href="guide/Guide-LocaSuivi-${fichier}.pdf" target="_blank" rel="noopener">⬇ PDF</a><a class="btn" href="guide/Guide-LocaSuivi-${fichier}.docx">⬇ Word</a><button data-act="imprimer">🖨 ${T("Imprimer")}</button></div>
  ${G.sections.map(([t, L]) => `<h2>${esc(t)}</h2><ul>${L.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`).join("")}
  ${LANGUES[LANGUE]?.relire ? `<p class="muted">✎ ${T("Traduction automatique à faire relire par une personne de langue maternelle.")}</p>` : ""}
  </div>`);
}

/* --- Actions (boutons) --- */
document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]"); if (!t) return;
  const a = t.dataset.act, id = t.dataset.id;
  const A = {
    fermer, demo: chargerDemo, partager: () => window.LocaAnnonces ? window.LocaAnnonces.partager() : null, imprimer: () => window.print(), abonnement: () => ouvrirAbonnement(),
    nouveauBien: () => formBien(), modifierBien: () => formBien(bien(id)),
    nouveauLocataire: () => formLocataire(), modifierLocataire: () => formLocataire(locat(id)),
    nouveauBail: () => formBail(null, t.dataset.bien), modifierBail: () => formBail(bail(id)),
    nouveauPaiement: () => formPaiement(null, id), modifierPaiement: () => formPaiement(D.paiements.find(x => x.id === id)),
    nouvelleDepense: formDepense, relancer: () => relancer(bail(id)),
    verrouiller: () => verrouillerMaintenant(), motDePasse: () => openLk("change"), supprimerCompte: () => openLk("del"), creerCompte: () => openLk("create"), autreCompte: () => openLk("create"),
    supprimerBien: () => { if (D.baux.some(b => b.bienId === id)) return erreur(T("Ce logement a des baux : supprimez-les d'abord.")); if (confirm(T("Supprimer ce logement ?"))) { D.biens = D.biens.filter(x => x.id !== id); noter("Logement supprimé"); sauver(); fermer(); rendre(); } },
    supprimerLocataire: () => { if (D.baux.some(b => b.locId === id)) return erreur(T("Ce locataire a des baux : supprimez-les d'abord.")); if (confirm(T("Supprimer ce locataire ?"))) { D.locataires = D.locataires.filter(x => x.id !== id); noter("Locataire supprimé"); sauver(); fermer(); rendre(); } },
    supprimerBail: () => { const n = D.paiements.filter(p => p.bailId === id).length; if (confirm(n ? T("Supprimer ce bail et ses {n} paiement(s) ? Pour garder l'historique, utilisez plutôt « Terminer le bail ».", { n }) : T("Supprimer ce bail ?"))) { D.baux = D.baux.filter(x => x.id !== id); D.paiements = D.paiements.filter(p => p.bailId !== id); noter("Bail supprimé"); sauver(); fermer(); location.hash = "#/baux"; } },
    supprimerPaiement: () => { if (confirm(T("Supprimer ce paiement ?"))) { D.paiements = D.paiements.filter(x => x.id !== id); noter("Paiement supprimé"); sauver(); fermer(); rendre(); } },
    supprimerDepense: () => { if (!garde()) return; D.depenses = D.depenses.filter(x => x.id !== id); sauver(); rendre(); },
    cloreBail: () => { if (!garde()) return; const b = bail(id); ouvrir(`<h3>${T("Terminer le bail")}</h3>${champ("date", "Date de sortie du locataire", aujourdhui(), 'type="date" required')}<p class="muted">${T("Le logement redevient libre. L'historique des paiements est gardé.")}</p>${pied("", "Terminer le bail")}`, f => { b.clos = f.get("date") || aujourdhui(); noter("Bail terminé : " + (locat(b.locId)?.nom || "")); sauver(); }); },
    envoyerWa: () => { const b = bail(id), l = locat(b.locId) || {}; window.open(lienWa(l.tel, $("#txtRel").value), "_blank", "noopener"); D.relances.push({ id: uid(), bailId: id, date: maintenant(), canal: "WhatsApp" }); noter("Rappel WhatsApp : " + (l.nom || "")); sauver(); fermer(); },
    envoyerSms: () => { const b = bail(id), l = locat(b.locId) || {}; location.href = lienSms(l.tel, $("#txtRel").value); D.relances.push({ id: uid(), bailId: id, date: maintenant(), canal: "SMS" }); noter("Rappel SMS : " + (l.nom || "")); sauver(); fermer(); },
    copier: async () => { try { await navigator.clipboard.writeText(id); toast(T("Copié.")); } catch (er) { prompt("", id); } },
    aboWhatsapp: () => { const tr = (dlgForm.elements.trans?.value || "").trim(), ch = dlgForm.querySelector("[name=choix]:checked")?.value || "", f = ABO.formules.find(x => x.id === ch); const p = f ? prixActuel(f) : "";
      const msg = `Bonjour APSA, je souhaite activer LocaSuivi.\nNom (exactement comme dans l'application) : ${D.reglages.bailleur}\nFormule : ${f ? f.nom : ""} · 1 mois · ${p} $\nN° de transaction : ${tr}\nLogements suivis : ${D.biens.length}\nDébut de l'essai gratuit : ${debutEssai()}`;
      window.open(`https://wa.me/${ABO.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener"); },
    sauvegarder: () => { D.reglages.derniereSauvegarde = maintenant(); sauver(); const x = Object.assign({}, D, { sauvegardeLe: maintenant() }); const a2 = document.createElement("a"); a2.href = URL.createObjectURL(new Blob([JSON.stringify(x, null, 1)], { type: "application/json" })); a2.download = `LocaSuivi-sauvegarde-${aujourdhui()}.json`; document.body.appendChild(a2); a2.click(); a2.remove(); rendre(); },
    exportPaiements: () => choisirExport(T("Paiements des loyers"), [T("Date"), T("Heure"), T("Reçu"), T("Locataire"), T("Logement"), T("Montant"), T("Monnaie"), T("Moyen"), T("Transaction"), T("Note")], D.paiements.slice().sort((a, b) => (b.date + (b.heure || "")).localeCompare(a.date + (a.heure || ""))).map(p => { const b = bail(p.bailId) || {}; return [fmtD(p.date), p.heure || "", `LS-${String(p.numero || 0).padStart(5, "0")}`, locat(b.locId)?.nom || "", bien(b.bienId)?.nom || "", p.montant, b.devise, T(p.moyen || ""), p.ref || "", p.note || ""]; })),
    exportRapport: () => { const an = id; const L = []; for (const b of D.baux) for (const m of calculBail(b).mois) if (m.k.startsWith(an)) L.push([locat(b.locId)?.nom || "", bien(b.bienId)?.nom || "", fmtMois(m.k), m.du, m.paye, m.reste, b.devise, T(m.etat || "")]); choisirExport(T("Rapport des loyers {a}", { a: an }), [T("Locataire"), T("Logement"), T("Mois"), T("Dû"), T("Payé"), T("Reste"), T("Monnaie"), T("État")], L); },
    exporter: () => { const x = EXPORT_EN_COURS; fermer(); if (!x) return; if (t.dataset.f === "csv") return csv(`LocaSuivi-${aujourdhui()}.csv`, [x.colonnes, ...x.lignes]); window.LocaExports.exporter(t.dataset.f, x).catch(er => toast(T("Export impossible sur cet appareil."))); },
    toutEffacer: () => { if (confirm(T("Tout effacer sur cet appareil ? Faites d'abord une sauvegarde.")) && confirm(T("Vraiment tout effacer ?"))) { const e2 = D.reglages.essaiDebut; D = VIDE(); D.reglages.essaiDebut = e2; sauver(); location.hash = "#/tableau"; rendre(); } },
  };
  if (A[a]) { e.preventDefault(); A[a](); }
});

/* --- Navigation --- */
function route() {
  const h = (location.hash || "#/tableau").slice(2).split("/");
  vue = h[0] || "tableau"; param = h[1] ? decodeURIComponent(h[1]) : "";
  if (dlg.open) fermer();
  rendre(); window.scrollTo(0, 0);
}
$("#choixLangue").addEventListener("change", e => { LANGUE = e.target.value; try { localStorage.setItem(CLE_LANGUE, LANGUE); } catch (er) { } rendre(); });

/* --- Installation (PWA) --- */
let invite = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); invite = e; $("#btnInstaller").hidden = false; });
window.addEventListener("appinstalled", () => { $("#btnInstaller").hidden = true; toast(T("LocaSuivi est installée.")); });
$("#btnInstaller").addEventListener("click", async () => { if (invite) { invite.prompt(); await invite.userChoice; invite = null; $("#btnInstaller").hidden = true; } else ouvrir(`<h3>📲 ${T("Installer LocaSuivi")}</h3>${aideInstall()}<div class="pied"><button type="button" data-act="fermer">${T("Fermer")}</button></div>`, null); });
const estInstallee = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
if (!estInstallee() && /iphone|ipad|ipod|macintosh/i.test(navigator.userAgent) && "ontouchend" in document) $("#btnInstaller").hidden = false;
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => { });

/* --- Écrans des comptes (mêmes écrans que Kibo) --- */
let LKM = "login", LKO = {};
const LKF = ["lkUL", "lkOL", "lkRL", "lkWL", "lkCL"];
const PWR = { n: w => [...w].length >= 8, d: w => /\p{Nd}/u.test(w), s: w => /[^\p{L}\p{N}\s]/u.test(w) };
function pwHint() { const w = $("#lkW").value; $$("#lkHint i").forEach(i => { i.textContent = T({ n: "8 caractères minimum", d: "un chiffre", s: "un signe (* # @ ! …)" }[i.dataset.r]); i.classList.toggle("ok", PWR[i.dataset.r](w)); }); }
function pwOk() { const w = $("#lkW").value; if (!PWR.n(w)) return T("Le mot de passe doit contenir au moins 8 caractères."); if (!PWR.d(w)) return T("Le mot de passe doit contenir au moins un chiffre."); if (!PWR.s(w)) return T("Le mot de passe doit contenir au moins un signe, par exemple * # @ ou !."); if (w !== $("#lkC").value) return T("Les deux mots de passe ne sont pas identiques."); return ""; }
function openLk(m, o = {}) {
  LKM = m; LKO = o; const Dl = $("#lock");
  $("#lkE").textContent = ""; ["#lkU", "#lkO", "#lkR", "#lkW", "#lkC"].forEach(k => $(k).value = ""); $("#lkS").checked = false; ["#lkO", "#lkW", "#lkC"].forEach(k => $(k).type = "password");
  const show = { login: ["lkUL", "lkWL"], create: ["lkUL", "lkWL", "lkCL"], forgot: ["lkUL", "lkRL", "lkWL", "lkCL"], change: ["lkOL", "lkWL", "lkCL"], del: ["lkOL"] }[m];
  LKF.forEach(k => $("#" + k).hidden = !show.includes(k));
  $("#lkH").textContent = T({ login: "Connexion", create: o.intro ? "Protégez vos loyers" : "Créer un nouveau compte", forgot: "Mot de passe oublié ?", change: "Changer le mot de passe", del: "Supprimer ce compte" }[m]);
  $("#lkP").textContent = m === "create" ? T("Créez un compte avec un nom d'utilisateur et un mot de passe : il faudra les saisir pour ouvrir LocaSuivi. Vos données sont chiffrées sur cet appareil.") : m === "del" ? T("Supprimer ce compte et toutes ses données de cet appareil ? Tapez votre mot de passe pour confirmer.") : "";
  $("#lkUT").textContent = T("Nom d'utilisateur"); $("#lkOT").textContent = T("Mot de passe actuel"); $("#lkRT").textContent = T("Code de secours"); $("#lkCT").textContent = T("Confirmer le mot de passe"); $("#lkST").textContent = T("Afficher");
  $("#lkWT").textContent = T(m === "login" || m === "create" ? "Mot de passe" : "Nouveau mot de passe");
  $("#lkW").autocomplete = m === "login" ? "current-password" : "new-password"; $("#lkHint").hidden = m === "login" || m === "del"; pwHint();
  $("#lkGo").textContent = T({ login: "Se connecter", create: "Créer le compte", forgot: "Changer le mot de passe", change: "Changer le mot de passe", del: "Supprimer ce compte" }[m]);
  $("#lkGo").classList.toggle("dan", m === "del");
  const bloque = verrouille();
  $("#lkX").hidden = bloque; $("#lkX").textContent = T(o.intro || m === "create" ? "Plus tard" : "Annuler");
  $("#lkForgot").textContent = T("Mot de passe oublié ?"); $("#lkNew").textContent = T("Créer un nouveau compte"); $("#lkBack").textContent = T("Retour");
  $("#lkForgot").hidden = m !== "login"; $("#lkNew").hidden = m !== "login"; $("#lkBack").hidden = !(bloque && m !== "login");
  Dl.classList.toggle("full", bloque);
  if (m === "login" || m === "forgot") { const a = ACCS.list.find(x => x.id === ACCS.last) || ACCS.list[0]; if (a) $("#lkU").value = a.user; }
  if (!CRY) $("#lkE").textContent = T("Votre navigateur ne permet pas le chiffrement : ouvrez LocaSuivi en https ou installez l'application.");
  if (dlg.open) fermer();
  if (!Dl.open) Dl.showModal();
  setTimeout(() => { const f = [...Dl.querySelectorAll("label:not([hidden]) input:not([type=checkbox])")].find(i => !i.value); (f || $("#lkGo")).focus(); }, 30);
}
$("#lock").addEventListener("cancel", e => { if (verrouille()) e.preventDefault(); });
$("#lkX").addEventListener("click", () => $("#lock").close());
$("#lkForgot").addEventListener("click", () => openLk("forgot")); $("#lkNew").addEventListener("click", () => openLk("create")); $("#lkBack").addEventListener("click", () => openLk("login"));
$("#lkS").addEventListener("change", e => ["#lkO", "#lkW", "#lkC"].forEach(k => $(k).type = e.target.checked ? "text" : "password"));
$("#lkW").addEventListener("input", pwHint);
async function entrer(a) {
  ACC = a; const raw = localStorage.getItem(DPRE + a.id);
  D = raw ? fusion(JSON.parse(await decS(JSON.parse(raw)))) : VIDE();
  if (D.reglages.bailleur && !D.reglages.essaiDebut) D.reglages.essaiDebut = essaiAppareil() || aujourdhui();
  ACCS.last = a.id; saveAccs(); demarrerDonnees(); licVue = null; rendre(); verifierLicence();
}
function montrerCode(rc) { return new Promise(res => { const Dl = $("#codeD");
  $("#cdH").textContent = T("Notez votre code de secours"); $("#cdP").textContent = T("Si vous oubliez votre mot de passe, ce code est le seul moyen de retrouver vos données. Écrivez-le et gardez-le en lieu sûr.");
  $("#cdV").textContent = rc; $("#cdCopy").textContent = T("Copier"); $("#cdOkT").textContent = T("J'ai noté ce code dans un endroit sûr"); $("#cdGo").textContent = T("Continuer");
  $("#cdOk").checked = false; $("#cdGo").disabled = true; Dl.showModal(); $("#cdGo").onclick = () => { Dl.close(); res(); }; }); }
$("#codeD").addEventListener("cancel", e => e.preventDefault());
$("#cdOk").addEventListener("change", e => $("#cdGo").disabled = !e.target.checked);
$("#cdCopy").addEventListener("click", async () => { try { await navigator.clipboard.writeText($("#cdV").textContent); $("#cdCopy").textContent = T("Copié."); } catch (e) { } });
function direBonjour(u) { return new Promise(res => { const Dl = $("#hiD");
  $("#hiT").innerHTML = esc(T("Bienvenue {u} dans l'application LocaSuivi !", { u: "\u0001" })).replace("\u0001", "<b>" + esc(u) + "</b>");
  $("#hiP").textContent = T("Votre compte est prêt. Suivez vos loyers, vos locataires et vos paiements en toute tranquillité.");
  $("#hiGo").textContent = T("Commencer"); Dl.showModal(); const fini = () => { Dl.close(); res(); }; $("#hiGo").onclick = fini; Dl.oncancel = e => { e.preventDefault(); fini(); }; }); }
$("#lkF").addEventListener("submit", async e => {
  e.preventDefault(); if (!CRY) return; const E = $("#lkE"), G = $("#lkGo"), lab = G.textContent; E.textContent = ""; G.disabled = true; G.textContent = T("Patientez…");
  try {
    if (LKM === "login") { const a = findAcc($("#lkU").value); let dk = null; if (a) { try { dk = await unwrapK(a.p, $("#lkW").value, a.it); } catch (x) { } }
      if (!dk) { E.textContent = T("Nom d'utilisateur ou mot de passe incorrect."); return; } DK = dk; $("#lock").close(); await entrer(a); toast(T("Bon retour, {u} !", { u: a.user })); }
    else if (LKM === "create") { const u = $("#lkU").value.trim(); if ([...u].length < 3 || [...u].length > 30) { E.textContent = T("Le nom d'utilisateur doit contenir de 3 à 30 caractères."); return; }
      if (findAcc(u)) { E.textContent = T("Ce nom d'utilisateur existe déjà sur cet appareil."); return; } const er = pwOk(); if (er) { E.textContent = er; return; }
      const migrer = !ACC && !ACCS.list.length, dk = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]), rc = newRC();
      const a = { id: uid(), user: u, it: IT, p: await wrapK(dk, $("#lkW").value, IT), r: await wrapK(dk, rcNorm(rc), IT), cree: maintenant() };
      ACCS.list.push(a); ACCS.last = a.id; saveAccs(); $("#lock").close(); DK = dk; ACC = a;
      if (!migrer) { D = VIDE(); location.hash = "#/tableau"; }
      noter("Compte créé : " + u); sauver(); await encQ; if (migrer) { try { localStorage.removeItem(CLE); } catch (x) { } }
      rendre(); await montrerCode(rc); await direBonjour(u); toast(T("Compte créé. Vos données sont protégées.")); }
    else if (LKM === "forgot") { const a = findAcc($("#lkU").value); let dk = null; if (a) { try { dk = await unwrapK(a.r, rcNorm($("#lkR").value), a.it); } catch (x) { } }
      if (!dk) { E.textContent = T("Code de secours incorrect."); return; } const er = pwOk(); if (er) { E.textContent = er; return; }
      a.p = await wrapK(dk, $("#lkW").value, a.it); saveAccs(); DK = dk; $("#lock").close(); await entrer(a); toast(T("Mot de passe modifié.")); }
    else if (LKM === "change") { let ok = false; try { await unwrapK(ACC.p, $("#lkO").value, ACC.it); ok = true; } catch (x) { }
      if (!ok) { E.textContent = T("Nom d'utilisateur ou mot de passe incorrect."); return; } const er = pwOk(); if (er) { E.textContent = er; return; }
      ACC.p = await wrapK(DK, $("#lkW").value, ACC.it); saveAccs(); $("#lock").close(); toast(T("Mot de passe modifié.")); }
    else if (LKM === "del") { let ok = false; try { await unwrapK(ACC.p, $("#lkO").value, ACC.it); ok = true; } catch (x) { }
      if (!ok) { E.textContent = T("Nom d'utilisateur ou mot de passe incorrect."); return; }
      try { localStorage.removeItem(DPRE + ACC.id); } catch (x) { } ACCS.list = ACCS.list.filter(x => x.id !== ACC.id); if (ACCS.last === ACC.id) ACCS.last = ""; saveAccs(); location.reload(); }
  } catch (x) { E.textContent = String(x && x.message || x); } finally { G.disabled = false; if (G.textContent === T("Patientez…")) G.textContent = lab; }
});
const verrouillerMaintenant = () => { if (ACC) location.reload(); };
$("#btnVerrou").addEventListener("click", verrouillerMaintenant);
let cacheA = 0; document.addEventListener("visibilitychange", () => { if (document.hidden) cacheA = Date.now(); else if (ACC && cacheA && Date.now() - cacheA > 5 * 60e3) verrouillerMaintenant(); });

/* --- Démarrage --- */
function demarrerDonnees() { const jv = jourFiable(); if (D.reglages.jourVu < jv) { D.reglages.jourVu = jv; sauver(); } appliquerTheme(); }
if (!ACCS.list.length) { charger(); if (D.reglages.bailleur && !D.reglages.essaiDebut) D.reglages.essaiDebut = essaiAppareil() || aujourdhui(); demarrerDonnees(); }
window.LocaSuivi = { ui: { T, esc, fmtD, fmtM, fmtN, toast, ouvrir, fermer, erreur, ABO, sansAccent, locale: LOCALE, bailleur: () => D.reglages.bailleur || "", devise: () => D.reglages.devise || "USD", licence: () => D.reglages.licence || "", rendre }, calculBail, etatAbo, finLancement, enLancement, lireCode, moisCouverts, get D() { return D; }, set D(x) { D = x; }, T, get compte() { return ACC; }, attendre: () => encQ };
window.addEventListener("hashchange", route);
route();
if (ACCS.list.length) openLk("login"); else verifierLicence();
})();
