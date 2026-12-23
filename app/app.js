/* APSA Clinique — gestion des stocks d'une clinique médicale
 * (quantités, numéros de lot et dates de péremption ; aucun montant d'argent).
 *
 * Tout est enregistré sur l'appareil (localStorage). Aucune donnée n'est
 * envoyée sur internet. Sauvegarde / restauration par fichier JSON, exports
 * CSV pour Excel.
 */
{
"use strict";

/* ------------------------------------------------------------------ */
/* Constantes                                                          */
/* ------------------------------------------------------------------ */
const CLE = "stockCliniqueRDC.v1";
const CLE_PARTAGE = "stockCliniqueRDC.partage"; /* partage entre téléphones : code, état de synchronisation */
const VERSION_APP = "23 décembre 2026 (RDC v2 et internationale, base v16, comptes APSA)";
/* Édition choisie par l'adresse (edition.js) : « rdc » (…/app/) ou « international » (…/international/app/) */
const INTERNATIONAL = window.APSA_EDITION === "international";
const CLINIQUE_DEFAUT = "APSA Clinique"; // nom de l'application tant que l'établissement n'a pas écrit le sien (Réglages)
// Anciens noms par défaut : remplacés par le nouveau nom à l'ouverture (les données restent).
const ANCIENS_NOMS = ["Ma clinique", "Stock Clinique", "Stock Clinique RDC"];
const SERVICES = ["Dentisterie", "Laboratoire", "Infirmerie", "Cabinet médical", "Imagerie médicale", "Réception", "Pharmacie", "Maternité",
  "Urgences", "Hospitalisation", "Pédiatrie", "Bloc opératoire", "Médecine interne", "Vaccination", "Autre"];
/* Liste des services : ceux de base, puis ceux que la clinique a ajoutés avec « Autre », puis « Autre » */
function servicesListe(cur) {
  const base = SERVICES.filter(s => s !== "Autre"), vus = new Set(SERVICES), plus = [];
  for (const s of [...(D.reglages.services || []), ...[...D.articles, ...D.equipements, ...D.sorties, ...D.requisitions].map(x => x.service), ...[].concat(cur || [])])
    if (s && !vus.has(s)) { vus.add(s); plus.push(s); }
  return [...base, ...plus.sort((a, b) => a.localeCompare(b, "fr")), "Autre"];
}
const servicesUtilises = () => new Set([...D.articles, ...D.equipements, ...D.sorties, ...D.requisitions].map(x => x.service).filter(Boolean));
/* Liste déroulante du service + champ pour écrire le nom quand on choisit « Autre » */
const selService = (val, vide) => `<select name="service">${vide ? '<option value="">—</option>' : ""}${opts(servicesListe(val), val)}</select>
  <span class="serviceAutre"${val === "Autre" ? "" : " hidden"}><input name="serviceAutre" placeholder="Nom du service (ex. : Ophtalmologie, Kinésithérapie)" aria-label="Nom de l'autre service"></span>`;
const CATEGORIES = ["Médicament", "Réactif", "Consommable", "Produit", "Autre"];
const TYPES_EQ = ["Appareil", "Équipement", "Instrument", "Mobilier", "Informatique", "Autre"];
const ETATS = ["Bon état", "À réviser", "En panne", "Hors service"];
const MOTIFS = {
  vente: "Délivré au patient",
  interne: "Usage interne",
  perime: "Périmé / détruit",
  perte: "Perte / casse",
  retour: "Retour fournisseur",
  inventaire: "Écart d'inventaire",
};
/* Motifs qu'on peut choisir à la main (l'écart d'inventaire est créé par l'onglet Inventaire) */
/* Sorties qui ont un prix de vente obligatoire : remis à un patient ou client, ou à un service */
const MOTIFS_PRIX = new Set(["vente", "interne"]);
const MOTIFS_SAISIE = Object.entries(MOTIFS).filter(([k]) => k !== "inventaire");
const ONGLETS = [
  ["accueil", "Tableau de bord"],
  ["articles", "Articles & stock"],
  ["entrees", "Entrées"],
  ["sorties", "Sorties"],
  ["caisse", "Caisse"],
  ["commandes", "Commandes"],
  ["patients", "Patients"],
  ["labo", "Laboratoire"],
  ["compta", "Comptabilité"],
  ["requisitions", "Réquisitions"],
  ["rapports", "Rapports"],
  ["peremptions", "Péremptions"],
  ["inventaire", "Inventaire"],
  ["equipements", "Équipements"],
  ["reglages", "Réglages & sauvegarde"],
  ["guide", "Guide"],
];

/* ------------------------------------------------------------------ */
/* Données                                                             */
/* ------------------------------------------------------------------ */
function vide() {
  return {
    version: 1,
    reglages: { clinique: CLINIQUE_DEFAUT, joursRouge: 30, joursOrange: 90, v2: true, devise: "USD" },
    articles: [], lots: [], sorties: [], equipements: [], utilisations: [], requisitions: [], inventaires: [], utilisateurs: [], fournisseurs: [], ventes: [], assureurs: [], commandes: [], dossiers: [], clesDossiers: [], compta: [],
  };
}
/* Prix d'achat et de vente (demande du 19 décembre 2026) : la version RDC garde les prix.
   Plus aucun champ d'argent n'est effacé ; les fonctions restent pour la compatibilité. */
const CHAMPS_ARGENT = [];
function sansArgent(o) {
  let change = false;
  if (o && typeof o === "object") for (const k of CHAMPS_ARGENT) if (k in o) { delete o[k]; change = true; }
  return change;
}
function nettoyerArgent(d) {
  let change = sansArgent(d.reglages);
  for (const c of ["articles", "lots", "sorties", "equipements", "utilisations"]) for (const x of d[c] || []) if (sansArgent(x)) change = true;
  return change;
}
let D = charger();
let PT = lirePartage();
function lirePartage() {
  try { const p = JSON.parse(localStorage.getItem(CLE_PARTAGE) || "null"); return p && typeof p.code === "string" && p.code.length === 20 ? Object.assign({ seq: 0, base: {}, attente: {} }, p) : null; } catch (e) { return null; }
}
function charger() {
  try {
    const t = localStorage.getItem(CLE);
    if (t) {
      const d = JSON.parse(t);
      const base = vide();
      for (const k of Object.keys(base)) if (d[k] === undefined) d[k] = base[k];
      /* Ancien réglage par défaut (2 mois) remplacé par 3 mois pour l'orange */
      if (d.reglages && !d.reglages.v2 && d.reglages.joursOrange === 60) d.reglages.joursOrange = 90;
      d.reglages = Object.assign(base.reglages, d.reglages || {}, { v2: true });
      if (!d.reglages.clinique || ANCIENS_NOMS.includes(d.reglages.clinique)) d.reglages.clinique = CLINIQUE_DEFAUT;
      if (nettoyerArgent(d)) try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) { }
      return d;
    }
  } catch (e) { console.error(e); }
  return vide();
}
function sauver() {
  try { localStorage.setItem(CLE, JSON.stringify(D)); }
  catch (e) { if (!NUAGE) toast("⚠ Impossible d'enregistrer : mémoire du navigateur pleine ou bloquée. Faites une sauvegarde."); }
  if (NUAGE) planifierSync();
  if (PT) planifierPartage();
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ------------------------------------------------------------------ */
/* Utilitaires                                                         */
/* ------------------------------------------------------------------ */
const $ = s => document.querySelector(s);

/* ------------------------------------------------------------------ */
/* Langues                                                             */
/* ------------------------------------------------------------------ */
/* Code de langue : [nom affiché, format des dates et des nombres]. Pour les langues que les navigateurs
   ne connaissent pas (tshiluba, kikongo, bambara, wolof), les dates s'écrivent comme en français. */
const LANGUES = {
  fr: ["Français", "fr-CD"], en: ["English", "en-GB"], sw: ["Kiswahili", "sw-CD"], ln: ["Lingála", "ln-CD"],
  lua: ["Tshiluba", "fr-CD"], kg: ["Kikongo", "fr-CD"], es: ["Español", "es-ES"], hi: ["हिन्दी (Hindi)", "hi-IN"],
  zh: ["中文 (Chinese)", "zh-CN"], bm: ["Bamanankan (Bambara)", "fr-ML"], wo: ["Wolof", "fr-SN"],
  rw: ["Kinyarwanda", "rw-RW"],
  /* Langues du monde (traduction automatique par IA, à faire relire par des locuteurs natifs) */
  ar: ["العربية (Arabic)", "ar-u-nu-latn"], pt: ["Português", "pt-BR"], de: ["Deutsch", "de-DE"], it: ["Italiano", "it-IT"],
  ha: ["Hausa", "ha-NG"], yo: ["Yorùbá", "yo-NG"], ig: ["Igbo", "ig-NG"], ff: ["Pulaar", "fr-SN"], tw: ["Twi", "ak-GH"],
  ht: ["Kreyòl ayisyen", "fr-HT"], ja: ["日本語 (Japanese)", "ja-JP"], ko: ["한국어 (Korean)", "ko-KR"], id: ["Bahasa Indonesia", "id-ID"],
  vi: ["Tiếng Việt", "vi-VN"], th: ["ไทย (Thai)", "th-TH-u-ca-gregory-nu-latn"], bn: ["বাংলা (Bengali)", "bn-BD-u-nu-latn"], ur: ["اردو (Urdu)", "ur-PK-u-nu-latn"],
};
/* Langues écrites de droite à gauche */
const LANGUES_RTL = new Set(["ar", "ur"]);
const majSens = () => { document.documentElement.lang = LANGUE; document.documentElement.dir = LANGUES_RTL.has(LANGUE) ? "rtl" : "ltr"; };
/* Liste déroulante des langues (beaucoup de langues : plus simple qu'une rangée de boutons) */
const choixLangues = (act, cur, liste) => `<select class="choixLangue notr" data-chg="${act}" aria-label="Langue">${(liste || Object.entries(LANGUES).map(([k, v]) => [k, v[0]])).map(([k, n]) => `<option value="${k}"${k === cur ? " selected" : ""}>${esc(n)}</option>`).join("")}</select>`;
const CLE_LANGUE = "stockCliniqueRDC.langue";
let LANGUE = (() => {
  try { const l = localStorage.getItem(CLE_LANGUE); if (LANGUES[l]) return l; } catch (e) { }
  const n = (navigator.language || "fr").split("-")[0].toLowerCase();
  return LANGUES[n] ? n : "fr";
})();
const DICO = (typeof window !== "undefined" && window.STOCK_TRADUCTIONS) || {};
/* T("texte français", {variables}) : traduit dans la langue choisie (le français sert de clé) */
function T(fr, v) {
  let t = fr;
  if (LANGUE !== "fr") { const e = DICO[fr]; if (e && e[LANGUE]) t = e[LANGUE]; }
  if (v) t = t.replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m));
  return t;
}
const loc = () => LANGUES[LANGUE][1];
function enLocale(f) { try { return f(loc()); } catch (e) { return f("fr-FR"); } }
/* Date longue ; le kinyarwanda n'est pas connu de tous les navigateurs, d'où ses noms écrits ici */
const RW_JOURS = ["Ku cyumweru", "Ku wa mbere", "Ku wa kabiri", "Ku wa gatatu", "Ku wa kane", "Ku wa gatanu", "Ku wa gatandatu"];
const RW_MOIS = ["Mutarama", "Gashyantare", "Werurwe", "Mata", "Gicurasi", "Kamena", "Nyakanga", "Kanama", "Nzeri", "Ukwakira", "Ugushyingo", "Ukuboza"];
function dateLongue(d) {
  if (LANGUE === "rw") return `${RW_JOURS[d.getDay()]}, ${d.getDate()} ${RW_MOIS[d.getMonth()]} ${d.getFullYear()}`;
  return enLocale(l => d.toLocaleDateString(l, { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
}
/* Traduit les textes fixes d'un morceau de page (titres, boutons, colonnes, listes…) */
function traduire(racine) {
  if (LANGUE === "fr" || !racine) return;
  const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentNode && (/^(TEXTAREA|SCRIPT|STYLE)$/.test(n.parentNode.nodeName) || n.parentNode.closest?.(".notr")) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    const v = n.nodeValue, k = v.trim(); if (!k) continue;
    const e = DICO[k]; if (e && e[LANGUE]) n.nodeValue = v.replace(k, e[LANGUE]);
  }
  for (const el of racine.querySelectorAll("[placeholder],[aria-label],[title]"))
    for (const at of ["placeholder", "aria-label", "title"]) { const k = el.getAttribute(at); if (k && DICO[k] && DICO[k][LANGUE]) el.setAttribute(at, DICO[k][LANGUE]); }
}
function changerLangue(l) {
  if (!LANGUES[l]) return;
  LANGUE = l; try { localStorage.setItem(CLE_LANGUE, l); } catch (e) { }
  majSens();
  rendre();
}
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isFinite(n) ? n : 0; };
const fmtN = n => enLocale(l => (Math.round(n * 100) / 100).toLocaleString(l, { maximumFractionDigits: 2 }));
/* Montant en argent : 6,50 plutôt que 6,5 */
const devise = () => (D && D.reglages && D.reglages.devise) || "USD";
const aPrix = x => x !== undefined && x !== null && x !== "" && !isNaN(+x);
const lirePrix = v => v === undefined || String(v).trim() === "" ? null : Math.max(0, Math.round(num(String(v).replace(",", ".")) * 100) / 100);
const fmtPrix = n => aPrix(n) ? `${fmtArgent(+n)} ${devise()}` : "—";
const champPrix = (nom, libelle, val, id) => `<label><span>${esc(T(libelle, { u: devise() }))}</span><input name="${nom}"${id ? ` id="${id}"` : ""} type="number" min="0" step="any" inputmode="decimal" value="${aPrix(val) ? esc(val) : ""}"></label>`;
const fmtArgent = n => enLocale(l => (Math.round(n * 100) / 100).toLocaleString(l, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }));
function aujourdhui() {
  const t = new Date();
  return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
}
function dateLocale(s) { if (!s) return null; const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
/* Heure précise des actions (heure du téléphone) : chaque fiche garde « cree » et « modifie » */
const maintenantISO = () => new Date().toISOString();
const hms = iso => { const d = iso ? new Date(iso) : null; return d && !isNaN(d) ? d.toTimeString().slice(0, 8) : ""; };
const jourLocal = iso => { const d = new Date(iso); return isNaN(d) ? "" : new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
/* « à 14:32:07 » si l'action a été faite le jour indiqué, sinon « enregistré le 18/12/2026 à 14:32:07 » */
const quand = (x, date) => !x || !x.cree ? "" : jourLocal(x.cree) === date ? T("à {h}", { h: hms(x.cree) }) : T("enregistré le {d} à {h}", { d: fmtD(jourLocal(x.cree)), h: hms(x.cree) });
const dateHeure = (date, x) => { const q = quand(x, date); return fmtD(date) + (q ? " " + q : ""); };
const editeLe = () => T("Document édité le {d} à {h}", { d: fmtD(aujourdhui()), h: hms(maintenantISO()) });
const fiche1 = x => x && x.cree ? `${fmtD(jourLocal(x.cree))} ${hms(x.cree)}` : "";
const traceFiche = x => x && (x.cree || x.modifie) ? `<p class="muted traceFiche">${[x.cree ? esc(T("Enregistré le {d} à {h}", { d: fmtD(jourLocal(x.cree)), h: hms(x.cree) })) : "", x.modifie ? esc(T("Modifié le {d} à {h}", { d: fmtD(jourLocal(x.modifie)), h: hms(x.modifie) })) : ""].filter(Boolean).join(" · ")}</p>` : "";
const fmtD = s => { const d = dateLocale(s); return d ? enLocale(l => d.toLocaleDateString(l)) : "—"; };
function joursAvant(s) {
  const d = dateLocale(s); if (!d) return Infinity;
  const t = dateLocale(aujourdhui());
  return Math.round((d - t) / 86400000);
}
function toast(m) { const t = $("#toast"); t.textContent = T(m); t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 3200); }
const opts = (list, sel) => list.map(v => `<option value="${esc(v)}"${v === sel ? " selected" : ""}>${esc(v)}</option>`).join("");

/* ------------------------------------------------------------------ */
/* Calculs                                                             */
/* ------------------------------------------------------------------ */
const article = id => D.articles.find(a => a.id === id);
const lot = id => D.lots.find(l => l.id === id);
const equip = id => D.equipements.find(e => e.id === id);
function sortiDuLot(lotId, sauf) { return D.sorties.filter(s => s.lotId === lotId && s.id !== sauf).reduce((t, s) => t + num(s.qte), 0); }
function resteLot(l, sauf) { return num(l.qte) - sortiDuLot(l.id, sauf); }
function lotsDe(aid) { return D.lots.filter(l => l.articleId === aid); }
function stockArticle(aid) { return lotsDe(aid).reduce((t, l) => t + Math.max(0, resteLot(l)), 0); }

/* Statut de péremption : x = périmé, r = ≤ 1 mois, o = ≤ 3 mois, g = lointain */
function statut(exp) {
  if (!exp) return { c: "n", t: T("Sans date"), j: Infinity };
  const j = joursAvant(exp);
  if (j < 0) return { c: "x", t: T("Périmé depuis {n} j", { n: -j }), j };
  if (j <= D.reglages.joursRouge) return { c: "r", t: j === 0 ? T("Expire aujourd'hui") : T("Expire dans {n} j", { n: j }), j };
  if (j <= D.reglages.joursOrange) return { c: "o", t: T("Expire dans {n} j", { n: j }), j };
  const mois = Math.floor(j / 30.44);
  return { c: "g", t: mois >= 12 ? T("{n} an(s)", { n: fmtN(Math.round(j / 365.25 * 10) / 10) }) : T("{n} mois", { n: mois }), j };
}
const pastille = s => `<span class="pill ${s.c}"><span class="dot ${s.c}"></span>${esc(s.t)}</span>`;
/* Le pire statut parmi les lots encore en stock d'un article */
function pireStatut(aid) {
  let pire = null;
  for (const l of lotsDe(aid)) {
    if (resteLot(l) <= 0) continue;
    const s = statut(l.expiration);
    if (!pire || s.j < pire.j) pire = s;
  }
  return pire;
}
function lotsActifs() {
  return D.lots.map(l => ({ l, a: article(l.articleId), reste: resteLot(l), s: statut(l.expiration) }))
    .filter(x => x.reste > 0 && x.a);
}

/* Bilan en quantités d'un article : entré, sorti (par motif) et restant */
function bilanArticle(a) {
  const qEnt = lotsDe(a.id).reduce((t, l) => t + num(l.qte), 0);
  const sor = D.sorties.filter(s => s.articleId === a.id);
  const q = f => sor.filter(f).reduce((t, s) => t + num(s.qte), 0);
  return { qEnt, qSor: q(() => true), qPatient: q(s => s.motif === "vente"), qPerdu: q(s => s.motif === "perime" || s.motif === "perte"), stock: stockArticle(a.id) };
}
/* Nombre d'actes réalisés avec un équipement */
function bilanEquip(e) {
  return { actes: D.utilisations.filter(u => u.equipementId === e.id).reduce((t, u) => t + num(u.actes), 0) };
}

/* ------------------------------------------------------------------ */
/* Compte : nom d'utilisateur et mot de passe                          */
/* ------------------------------------------------------------------ */
/* L'application n'a pas de serveur : le mot de passe est vérifié sur
   l'appareil. Seule son empreinte (PBKDF2-SHA-256, salée) est gardée, jamais
   le mot de passe lui-même. Ce verrou empêche un tiers d'ouvrir l'application ;
   il ne chiffre pas les données enregistrées dans le navigateur. */
const CLE_COMPTE = "stockCliniqueRDC.compte", CLE_SESSION = "stockCliniqueRDC.session";
const DELAI_VERROU = 30 * 60 * 1000; /* verrouillage après 30 min sans activité */
const lireCompte = () => { try { const c = JSON.parse(localStorage.getItem(CLE_COMPTE) || "null"); return c && c.user && c.hash ? c : null; } catch (e) { return null; } };
/* Avec le partage, chaque personne de l'établissement a son compte (liste D.utilisateurs, partagée
   entre les téléphones) ; le compte de ce téléphone y figure aussi. Sans partage, seul le compte du téléphone compte. */
let sessionMem = ""; /* au cas où le navigateur refuse sessionStorage (fichier ouvert d'un double-clic) */
function sessionCourante() { try { return sessionStorage.getItem(CLE_SESSION) || sessionMem; } catch (e) { return sessionMem; } }
function noterSession(h) { sessionMem = h; try { sessionStorage.setItem(CLE_SESSION, h); } catch (e) { } }
const avecUtilisateurs = () => !!(PT && D.utilisateurs && D.utilisateurs.length);
function sessionValide() {
  const h = sessionCourante(); if (!h) return false;
  if (avecUtilisateurs()) return D.utilisateurs.some(u => u.hash === h);
  const c = lireCompte(); return !!c && c.hash === h;
}
function utilisateurCourant() {
  const h = sessionCourante(), c = lireCompte();
  return (avecUtilisateurs() && D.utilisateurs.find(u => u.hash === h)) || (c && c.hash === h ? c : null);
}
function role() { if (!avecUtilisateurs()) return "admin"; const u = D.utilisateurs.find(x => x.hash === sessionCourante()); return u ? u.role : "personnel"; }
const estAdmin = () => role() === "admin";
let ouvert = sessionValide();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
async function empreinte(mdp, sel, iter) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(mdp), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(sel), iterations: iter }, k, 256));
}
async function enregistrerCompte(user, mdp, extra) {
  const sel = hex(crypto.getRandomValues(new Uint8Array(16))), iter = 150000;
  const c = { ...(extra || {}), user, sel, iter, hash: await empreinte(mdp, sel, iter) };
  localStorage.setItem(CLE_COMPTE, JSON.stringify(c));
  return c;
}
async function verifierContre(c, mdp) { return !!c && await empreinte(mdp, c.sel, c.iter || 150000) === c.hash; }
/* Renvoie le compte qui correspond (administrateurs d'abord), ou null */
async function verifier(user, mdp) {
  const n = user.trim().toLowerCase(), c = lireCompte();
  const liste = avecUtilisateurs() ? D.utilisateurs.slice().sort((a, b) => (a.role === "admin" ? 0 : 1) - (b.role === "admin" ? 0 : 1)) : (c ? [c] : []);
  for (const u of liste) if (memeIdentifiant(u, n) && await verifierContre(u, mdp)) return u;
  return null;
}
/* ---------- Compte APSA (comptes/compte-apsa.js) ----------
   Le compte de ce téléphone est aussi un compte APSA : le même e-mail ou numéro et le même mot de passe servent sur le site
   apsasante.com et dans les autres applications. À la création, les coordonnées partent vers l'APSA (ou attendent la connexion).
   La connexion se vérifie d'abord sur l'appareil (marche sans internet) ; si elle échoue et qu'internet est là, le service
   de l'APSA est essayé : c'est le cas d'un mot de passe changé par le lien « mot de passe oublié » ou donné par l'APSA. */
const CPT = window.CompteAPSA || null, APP_COMPTE = INTERNATIONAL ? "clinique-intl" : "clinique";
if (CPT) { CPT.T = t => T(t); const st = document.createElement("style"); st.textContent = CPT.style; document.head.appendChild(st); }
const chiffres = t => String(t || "").replace(/\D/g, "");
/* La saisie correspond-elle au compte ? Nom d'utilisateur, e-mail, ou téléphone (+243…, 0…, ou sans le 0) */
function memeIdentifiant(u, saisie) {
  const s = String(saisie || "").trim().toLowerCase(); if (!u || !s) return false;
  if (u.user && u.user.toLowerCase() === s) return true;
  if (u.courriel && u.courriel.toLowerCase() === s) return true;
  const t = chiffres(u.telephone); if (!t || /[a-z@]/i.test(s)) return false;
  const d = chiffres(s).replace(/^00/, ""), n = d.replace(/^0+/, "");
  return t === d || (n.length >= 6 && t.endsWith(n) && t.length - n.length <= 4);
}
function marquerAPSA(v) { const c = lireCompte(); if (c) { c.apsa = v; try { localStorage.setItem(CLE_COMPTE, JSON.stringify(c)); } catch (e) { } } }
/* oui | attente (pas encore envoyé, faute d'internet) | non | "" (compte créé avant les comptes APSA) */
function etatAPSA() {
  const c = lireCompte(); if (!c || !c.apsa) return "";
  if (c.apsa === "attente" && CPT && !CPT.attente().some(x => CPT.telephoneComplet(x.indicatif, x.telephone) === c.telephone)) { marquerAPSA("oui"); return "oui"; }
  return c.apsa;
}
/* Envoie l'inscription à l'APSA (en arrière-plan) ; sans internet, elle attend sur l'appareil */
async function inscrireAPSA(d) {
  if (!CPT) return;
  let x; try { x = await CPT.preparer(d, APP_COMPTE); } catch (e) { return; }
  try { await CPT.appel("inscription", x); marquerAPSA("oui"); }
  catch (e) {
    if (e.horsLigne || e.statut >= 500 || e.statut === 429) { CPT.mettreEnAttente(x); marquerAPSA("attente"); return; }
    if (e.existe) { try { await CPT.connecter(x.courriel || CPT.telephoneComplet(d.indicatif, d.telephone), d.mdp, APP_COMPTE); marquerAPSA("oui"); return; } catch (e2) { } }
    marquerAPSA("non"); toast(e.message);
  }
}
/* Mot de passe provisoire donné par l'APSA : la personne choisit le sien. Renvoie le nouveau mot de passe, ou null. */
function demanderNouveauMdp(saisie, ancien) {
  return new Promise(res => {
    ouvrir(`<h3>${esc(T("Choisissez votre nouveau mot de passe"))}</h3><p>${esc(T("Vous vous êtes connecté avec un mot de passe provisoire donné par l'APSA. Choisissez maintenant votre propre mot de passe."))}</p>${zoneErr}
    <div class="f2"><label><span>Nouveau mot de passe *</span><input name="mdp" type="password" required autocomplete="new-password"></label>
    <label><span>Confirmer *</span><input name="mdp2" type="password" required autocomplete="new-password"></label></div>
    <p class="muted">${esc(T("Au moins 8 caractères, dont au moins un chiffre."))}</p>`, () => false);
    pied(`<button type="button" data-act="annuler">Annuler</button><button type="button" class="pri" id="btnNouveauMdp">Enregistrer</button>`);
    dlg.addEventListener("close", () => res(null), { once: true });
    $("#btnNouveauMdp").addEventListener("click", async ev => {
      const g = n => dlgForm.elements[n].value, e = m => { const z = $("#dlgErr"); z.textContent = T(m); z.hidden = false; };
      const m = g("mdp"), er = CPT.mdpOk(m); if (er) return e(er); if (m !== g("mdp2")) return e("Les deux mots de passe ne sont pas identiques.");
      ev.target.disabled = true;
      try { await CPT.changerMdp(saisie, ancien, m); res(m); fermer(); } catch (x) { e(x.message); ev.target.disabled = false; }
    });
  });
}
/* « Mot de passe oublié ? » : lien reçu par e-mail ; « Autres solutions » garde les choix d'avant (effacer le compte de l'appareil) */
function oubliAPSA() {
  const dev = lireCompte();
  ouvrir(`<h3>Mot de passe oublié ?</h3>${zoneErr}<div class="info" id="dlgOk" hidden></div>
  <p>${esc(T("Recevez par e-mail un lien pour choisir un nouveau mot de passe (il marche une seule fois, pendant une heure). Revenez ensuite ici et connectez-vous avec le nouveau mot de passe : la première fois, il faut internet."))}</p>
  <label><span>Adresse e-mail du compte</span><input name="courriel" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" value="${esc(dev?.courriel || "")}"></label>
  <p class="muted">${esc(T("Compte sans e-mail ? Écrivez à contact@apsasante.com avec votre nom et votre numéro : l'APSA vous donnera un mot de passe provisoire, à changer à la première connexion."))}</p>`, () => false);
  pied(`<button type="button" data-act="oubliLocal" style="margin-right:auto">Autres solutions</button><button type="button" data-act="annuler">Fermer</button><button type="button" class="pri" id="btnLienMdp">Recevoir le lien</button>`);
  $("#btnLienMdp").addEventListener("click", async ev => {
    const v = dlgForm.elements.courriel.value.trim(), z = $("#dlgErr"), ok = $("#dlgOk");
    z.hidden = ok.hidden = true;
    if (!CPT.COURRIEL.test(v)) { z.textContent = T("Cette adresse e-mail n’est pas valide."); z.hidden = false; return; }
    ev.target.disabled = true;
    try { const r = await CPT.oublie(v); ok.textContent = T(r.message); ok.hidden = false; }
    catch (x) { z.textContent = x.message; z.hidden = false; }
    ev.target.disabled = false;
  });
}
/* Réglages : état du compte APSA, ou bouton pour le créer (comptes faits avant les comptes APSA) */
function blocCompteAPSA() {
  if (!CPT) return "";
  const c = lireCompte(), cur = utilisateurCourant();
  if (!c || (avecUtilisateurs() && (!cur || cur.hash !== c.hash))) return "";
  const e = etatAPSA();
  if (e === "oui") return `<p>✓ ${T("Compte APSA : <b>{i}</b>. Il vous sert aussi sur le site apsasante.com (Mon compte).", { i: esc(c.courriel || c.telephone) })}</p>`;
  if (e === "attente") return `<p>⏳ ${esc(T("Compte APSA en attente : il sera envoyé à l'APSA dès que l'appareil aura internet."))}</p>`;
  return `<p>${esc(T("Créez votre compte APSA : vous pourrez vous connecter avec votre e-mail ou votre numéro de téléphone, ici et sur le site apsasante.com, et recevoir un lien si vous oubliez votre mot de passe."))}</p><div class="bar" style="margin:0 0 10px"><button class="pri" data-act="compteAPSA">Créer mon compte APSA</button></div>`;
}
/* Relie le compte de l'appareil à un nouveau compte APSA ; le nouveau mot de passe remplace celui de l'appareil */
function lierAPSA() {
  const c = lireCompte(); if (!CPT || !c) return;
  ouvrir(`<h3>${esc(T("Créer mon compte APSA"))}</h3>${zoneErr}
  <p class="muted">${esc(T("Ce compte remplace le nom d'utilisateur et le mot de passe de l'application sur cet appareil. Vos données restent en place."))}</p>
  <label><span>Mot de passe actuel de l'application *</span><input name="ancien" type="password" required autocomplete="current-password"></label>
  ${CPT.champs({ indicatif: INTERNATIONAL ? "" : "243" })}`, () => false);
  pied(`<button type="button" data-act="annuler">Annuler</button><button type="button" class="pri" id="btnLierAPSA">Créer mon compte APSA</button>`);
  $("#btnLierAPSA").addEventListener("click", async ev => {
    const e = m => { const z = $("#dlgErr"); z.textContent = T(m); z.hidden = false; z.scrollIntoView({ block: "nearest" }); };
    const ancien = dlgForm.elements.ancien.value, d = CPT.lireChamps(dlgForm), er = CPT.valider(d); if (er) return e(er);
    if (!(await verifierContre(c, ancien))) return e("Le mot de passe actuel est incorrect.");
    ev.target.disabled = true;
    const tel = CPT.telephoneComplet(d.indicatif, d.telephone), courriel = d.courriel.toLowerCase();
    let etat = "oui", x;
    try { x = await CPT.preparer(d, APP_COMPTE); await CPT.appel("inscription", x); }
    catch (z) { if (z.horsLigne || z.statut >= 500 || z.statut === 429) { CPT.mettreEnAttente(x); etat = "attente"; } else { ev.target.disabled = false; return e(z.message); } }
    const sel = hex(crypto.getRandomValues(new Uint8Array(16))), iter = 150000, n = { user: c.user, sel, iter, hash: await empreinte(d.mdp, sel, iter) };
    const rec = (D.utilisateurs || []).find(u => u.hash === c.hash);
    localStorage.setItem(CLE_COMPTE, JSON.stringify({ ...c, prenom: d.prenom, nom: d.nom, courriel, telephone: tel, apsa: etat, ...n }));
    if (rec) Object.assign(rec, n);
    if (peutDossiers()) {
      if (!DOS.raw) await ouvrirCleDossiers(c.user, ancien, role());
      if (DOS.raw) { retirerCle(c.user); await envelopperCle(c.user, d.mdp); }
    }
    noterSession(n.hash); sauver(); fermer(); rendre();
    toast(etat === "oui" ? T("Compte APSA créé. Connectez-vous désormais avec {i} et votre nouveau mot de passe.", { i: courriel || tel }) : "Compte APSA enregistré : il partira vers l'APSA dès que l'appareil aura internet.");
  });
}
/* Connexion réussie auprès de l'APSA : le mot de passe de l'appareil est remis à jour (ou le compte est créé sur ce nouvel appareil) */
async function connexionAPSA(r, saisie, mdp) {
  let m = mdp;
  if (r.changer) { m = await demanderNouveauMdp(saisie, mdp); if (!m) return false; }
  const dev = lireCompte(), k = r.compte || {}, extra = { prenom: k.prenom || "", nom: k.nom || "", courriel: k.courriel || "", telephone: k.telephone || "", apsa: "oui" };
  let c;
  if (dev) {
    const sel = hex(crypto.getRandomValues(new Uint8Array(16))), iter = 150000, n = { user: dev.user, sel, iter, hash: await empreinte(m, sel, iter) };
    const rec = (D.utilisateurs || []).find(x => x.hash === dev.hash);
    c = { ...dev, ...extra, ...n }; localStorage.setItem(CLE_COMPTE, JSON.stringify(c));
    if (rec) { Object.assign(rec, n); sauver(); }
  } else c = await enregistrerCompte(k.courriel || k.telephone, m, extra);
  const rec = avecUtilisateurs() ? D.utilisateurs.find(x => x.hash === c.hash) : null;
  const okDos = await ouvrirCleDossiers(c.user, m, rec ? rec.role : "admin");
  ouvrirSession(rec || c);
  toast(okDos || !dossiersListe().length ? "Mot de passe mis à jour sur cet appareil." : "Mot de passe mis à jour. Les dossiers patients restent protégés par votre ancien mot de passe : ouvrez-les avec lui dans l'onglet Patients.");
  return true;
}
function ouvrirSession(c) { ouvert = true; noterSession(c.hash); activite(); rendre(); }
function verrouiller() {
  fermerDossiers(); ouvert = false; sessionMem = ""; try { sessionStorage.removeItem(CLE_SESSION); } catch (e) { }
  if (dlg.open) { surValider = null; dlg.close(); }
  rendre(); window.scrollTo(0, 0);
}
let minuterieVerrou = null;
function activite() { clearTimeout(minuterieVerrou); if (ouvert) minuterieVerrou = setTimeout(() => { verrouiller(); toast("Application verrouillée après 30 minutes sans activité."); }, DELAI_VERROU); }
for (const ev of ["pointerdown", "keydown", "touchstart"]) document.addEventListener(ev, () => { if (ouvert) activite(); }, { passive: true });
const champsCompte = (user, autoMdp, libelle) => `<label><span>${libelle || "Nom d'utilisateur"}</span><input name="user" required autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(user || "")}"></label>
  <label><span>Mot de passe</span><input name="mdp" type="password" required autocomplete="${autoMdp}"></label>`;

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */
let onglet = "accueil";
const filtres = {};
function nav() {
  const nAlertes = lotsActifs().filter(x => x.s.c === "r" || x.s.c === "x").length;
  $("#tabs").innerHTML = ONGLETS.map(([k, t]) =>
    `<button role="tab" data-o="${k}" aria-selected="${k === onglet}">${t}${k === "peremptions" && nAlertes ? `<span class="badge">${nAlertes}</span>` : ""}</button>`).join("");
  $("#nomClinique").textContent = T(D.reglages.clinique || "APSA Clinique");
  majLogoEtab();
  for (const [i, k] of [["#btnAbo", "💳 Abonnement"], ["#btnGuide", "📘 Guide"]]) { const b = $(i); if (b) b.textContent = T(k); }
  $("#dateJour").textContent = dateLongue(new Date()) + (INTERNATIONAL ? " · International" : " · RDC v2");
  $("#dateJour").title = "Version " + VERSION_APP;
  const sl = $("#langue"); if (sl && sl.value !== LANGUE) sl.value = LANGUE;
  majBoutonInstall();
  majSens();
}
function aller(o) {
  onglet = o; if (location.hash !== "#" + o) { try { history.replaceState(null, "", "#" + o); } catch (e) { /* fichier ouvert d'un double-clic : certains navigateurs refusent, sans gêner l'application */ } }
  rendre(); $("#vue").focus({ preventScroll: true }); window.scrollTo(0, 0);
}
/* Logo de l'établissement : image enregistrée dans les réglages (data:image/…) */
const logoEtab = () => { const l = D.reglages && D.reglages.logo; return typeof l === "string" && /^data:image\/(png|jpeg|webp|gif);base64,/.test(l) ? l : ""; };
function majLogoEtab() {
  const l = logoEtab(), im = $("#logoEtab");
  if (im) { if (l) { if (im.getAttribute("src") !== l) im.src = l; im.hidden = false; } else { im.removeAttribute("src"); im.hidden = true; } }
  const fav = $("#favicon"); if (fav) { if (!fav.dataset.base) fav.dataset.base = fav.getAttribute("href"); const h = l || fav.dataset.base; if (fav.getAttribute("href") !== h) { fav.setAttribute("href", h); fav.setAttribute("type", l ? l.slice(5, l.indexOf(";")) : "image/svg+xml"); } }
}
/* Envoi du logo : réduit à 400 px au plus (PNG, ou JPEG s'il reste lourd) pour ne pas remplir la mémoire */
async function chargerLogo(f) {
  if (!f) return;
  if (!/^image\//.test(f.type || "")) return toast("Choisissez une image (PNG ou JPEG).");
  if (f.size > 15 * 1024 * 1024) return toast("Image trop lourde (plus de 15 Mo).");
  const url = URL.createObjectURL(f);
  try {
    const im = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = url; });
    const k = Math.min(1, 400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const x = c.getContext("2d"); x.drawImage(im, 0, 0, c.width, c.height);
    let d = c.toDataURL("image/png");
    if (d.length > 160000) { const c2 = document.createElement("canvas"); c2.width = c.width; c2.height = c.height; const y = c2.getContext("2d"); y.fillStyle = "#fff"; y.fillRect(0, 0, c2.width, c2.height); y.drawImage(c, 0, 0); d = c2.toDataURL("image/jpeg", 0.85); }
    if (!/^data:image\/(png|jpeg);base64,/.test(d)) throw new Error("format");
    D.reglages.logo = d; sauver(); preparerLogoDoc(); rendre(); toast("Logo enregistré : il s'affiche en haut et sur les documents.");
  } catch (e) { toast("Cette image n'a pas pu être lue. Essayez une autre image (PNG ou JPEG)."); }
  finally { URL.revokeObjectURL(url); }
}
/* Pas de logo : demande d'un logo gratuit à APSA (WhatsApp, sinon e-mail) */
/* « Envoyer par e-mail » : le message part tout seul dans la boîte de l'APSA (contact@apsasante.com), par le site apsasante.com,
   sans ouvrir la messagerie du téléphone. Nom et contact : ceux du compte APSA, sinon demandés une fois. Sans internet ou si le site
   ne répond pas, la messagerie s'ouvre avec le message prêt. */
async function envoyerAPSA(objet, texte) {
  const mt = `mailto:${ABO.email}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(texte)}`;
  const c = lireCompte() || {}, m = D.reglages;
  let nom = [c.prenom, c.nom].filter(Boolean).join(" ") || m.contactNom || "";
  let contact = c.courriel || c.telephone || m.contactTel || "";
  if (!nom) { nom = (prompt(T("Votre nom")) || "").trim(); if (!nom) return; }
  if (!contact) { contact = (prompt(T("Téléphone ou e-mail")) || "").trim(); if (!contact) return; }
  m.contactNom = m.contactNom || nom; m.contactTel = m.contactTel || contact; sauver();
  if (!/^https?:$/.test(location.protocol) || navigator.onLine === false) { location.href = mt; return; }
  if (envoyerAPSA.occupe) return;
  envoyerAPSA.occupe = true; toast("Envoi en cours…");
  try {
    const r = await fetch("api/demande", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: crypto.randomUUID(), type: "message", objet, nom, telephone: /@/.test(contact) ? "" : contact, courriel: /@/.test(contact) ? contact : "", texte: texte + "\n\n— " + nom + " (" + contact + ")" + (m.clinique ? ", " + m.clinique : "") }) });
    if (r.ok) { toast("Message envoyé à l'APSA (contact@apsasante.com)."); return; }
  } catch (e) { /* pas de réponse : messagerie */ }
  finally { envoyerAPSA.occupe = false; }
  location.href = mt;
}
function demanderLogo(parMail) {
  const n = D.reglages.clinique || "";
  const msg = `Bonjour APSA, notre établissement n'a pas encore de logo. Pouvez-vous nous en faire un gratuitement pour APSA Clinique ?\nÉtablissement : ${n || "…"}\nVille : …`;
  if (ABO.whatsapp && !parMail) window.open(`https://wa.me/${String(ABO.whatsapp).replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  else if (ABO.email) envoyerAPSA("Logo gratuit pour APSA Clinique", msg);
}
/* « Créée par » : association qui fournit l'application, avec son WhatsApp et son adresse (réglés dans abonnement.js) */
/* Logo complet de l'association APSA (intégré dans le fichier unique au moment de la fabrication) */
const LOGO_APSA = "logo-apsa-complet.png";
/* Contacts : chaque numéro avec ce à quoi il sert (appel, WhatsApp, transfert d'argent par Mobile Money).
   Construit à partir de abonnement.js : telephone (appel), whatsapp, et chaque moyen Mobile Money qui a un numéro.
   Un opérateur ajouté plus tard dans abonnement.js (Vodacom M-Pesa, Africell, Orange Money…) apparaît tout seul. */
function contactsUsages() {
  const chiffres = n => String(n || "").replace(/\D/g, "");
  const L = [];
  const ajout = (num, usage, affiche) => { const c = chiffres(num); if (!c) return; let e = L.find(x => x.c === c); if (!e) { e = { c, affiche: affiche || num, usages: [] }; L.push(e); } if (!e.usages.includes(usage)) e.usages.push(usage); };
  if (ABO.telephone) ajout(ABO.telephone, T("Appel"), ABO.telephone);
  if (ABO.whatsapp) ajout(ABO.whatsapp, "WhatsApp", ABO.telephone && chiffres(ABO.telephone) === chiffres(ABO.whatsapp) ? ABO.telephone : "+" + chiffres(ABO.whatsapp));
  for (const m of (ABO.mobileMoney || [])) if (m && m.numero) ajout(m.numero, m.titre + (m.nom ? " (" + T("nom") + " : " + m.nom + ")" : ""), m.numero);
  return L;
}
function htmlContactsUsages() {
  return contactsUsages().map(e => {
    const wa = e.usages.includes("WhatsApp") ? ` · <a href="https://wa.me/${e.c}" target="_blank" rel="noopener">WhatsApp</a>` : "";
    return `<div class="contactUsage"><b>${esc(e.usages.join(", "))}</b> : <a href="tel:+${e.c}">${esc(e.affiche)}</a>${wa}</div>`;
  }).join("");
}
function htmlCredit() {
  if (!ABO.fournisseur) return "";
  const contacts = htmlContactsUsages();
  const site = /^https:\/\//.test(ABO.site || "") ? ` · <a href="${esc(ABO.site)}" target="_blank" rel="noopener">www.${esc(ABO.site.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a>` : "";
  const mail = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(ABO.email || "") ? ` · <a href="mailto:${esc(ABO.email)}">${esc(ABO.email)}</a>` : "";
  return `<a class="lienApsa" href="https://apsasante.com/" target="_blank" rel="noopener" aria-label="Site de l'APSA, apsasante.com"><img class="logoApsa" src="${LOGO_APSA}" alt="APSA, Actions pour la Promotion de la Santé en Afrique" width="200" height="77"></a><div>${T("Application créée par")} <b>${esc(ABO.fournisseur)}</b></div>${contacts}<div>${mail.replace(/^ · /, "")}${site}</div>${ABO.adresse ? `<div>${esc(ABO.adresse)}</div>` : ""}<div data-qr-apsa></div>`;
}
function rendre() {
  { const c = $("#credit"); if (c) c.innerHTML = htmlCredit(); }
  nav();
  document.body.classList.toggle("verrouille", !ouvert);
  const f = !ouvert ? (lireCompte() || avecUtilisateurs() ? VUES.connexion : VUES.creerCompte) : (VUES[onglet] || VUES.accueil);
  $("#vue").innerHTML = (ouvert ? banniereAbo() : "") + f();
  traduire($("#tabs")); traduire($("#vue"));
  if (dernierEtat) { const z = $("#etatSync"); if (z) z.textContent = T(dernierEtat); }
  const t = document.querySelector('#tabs [aria-selected="true"]');
  if (t) t.scrollIntoView({ block: "nearest", inline: "nearest" });  if (!ouvert && !dlg.open) { const i = $("#vue input"); if (i && document.activeElement?.closest?.("#vue") == null) i.focus({ preventScroll: true }); }
}

/* ------------------------------------------------------------------ */
/* Vues                                                                */
/* ------------------------------------------------------------------ */
const VUES = {};

VUES.creerCompte = () => `<div class="card connexion">
  <a class="lienApsa" href="https://apsasante.com/" target="_blank" rel="noopener" aria-label="Site de l'APSA, apsasante.com"><span class="apsaBadge" style="--t:200px" title="APSA, Actions pour la Promotion de la Santé en Afrique"><svg class="apsaTexte" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="99" fill="#fff"/><path id="apsaCercleConnexion" d="M16,100a84,84 0 1,1 168,0a84,84 0 1,1 -168,0" fill="none"/><text font-family="system-ui,-apple-system,'Segoe UI',Arial,sans-serif" font-size="15" font-weight="800" fill="#13325b" letter-spacing=".4"><textPath href="#apsaCercleConnexion" textLength="524" lengthAdjust="spacing">ACTIONS POUR LA PROMOTION DE LA SANTÉ EN AFRIQUE •</textPath></text></svg><span class="apsaRond"><img src="logo-apsa.png" alt="APSA, Actions pour la Promotion de la Santé en Afrique"></span></span></a>
  ${boutonCommencer("creer")}
  <div data-qr-apsa></div>
  ${pubAccroche()}
  ${boutonGuideDebutant()}
  ${pubUtilite()}
  <h2 style="margin-top:0">🔒 Créer le compte de l'application</h2>
  <p class="sub">${CPT ? T("Votre e-mail ou votre numéro de téléphone et votre mot de passe seront demandés à chaque ouverture de l'application. Le même compte APSA vous sert sur le site apsasante.com.") : T("Choisissez un nom d'utilisateur et un mot de passe. Ils seront demandés à chaque ouverture de l'application sur cet appareil.")}</p>
  <form id="formCreerCompte" novalidate>${CPT ? CPT.champs({ indicatif: INTERNATIONAL ? "" : "243" }) : champsCompte("", "new-password") + `
  <label><span>Confirmer le mot de passe</span><input name="mdp2" type="password" required autocomplete="new-password"></label>`}
  <div class="info" id="errCompte" hidden style="background:var(--rouge-bg);color:var(--rouge)"></div>
  <button class="pri" type="submit" style="width:100%">Créer le compte</button></form>
  <p class="muted">${T("Notez bien ce mot de passe : sans lui, la seule solution est d'effacer les données de cet appareil.")}</p>
  ${pubFonctions()}</div>`;
VUES.connexion = () => `<div class="card connexion">
  <a class="lienApsa" href="https://apsasante.com/" target="_blank" rel="noopener" aria-label="Site de l'APSA, apsasante.com"><span class="apsaBadge" style="--t:200px" title="APSA, Actions pour la Promotion de la Santé en Afrique"><svg class="apsaTexte" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="99" fill="#fff"/><path id="apsaCercleConnexion" d="M16,100a84,84 0 1,1 168,0a84,84 0 1,1 -168,0" fill="none"/><text font-family="system-ui,-apple-system,'Segoe UI',Arial,sans-serif" font-size="15" font-weight="800" fill="#13325b" letter-spacing=".4"><textPath href="#apsaCercleConnexion" textLength="524" lengthAdjust="spacing">ACTIONS POUR LA PROMOTION DE LA SANTÉ EN AFRIQUE •</textPath></text></svg><span class="apsaRond"><img src="logo-apsa.png" alt="APSA, Actions pour la Promotion de la Santé en Afrique"></span></span></a>
  ${boutonCommencer("connexion")}
  <div data-qr-apsa></div>
  ${pubAccroche()}
  ${boutonGuideDebutant()}
  ${pubUtilite()}
  <h2 style="margin-top:0">🔒 Connexion</h2>
  ${logoEtab() ? `<img class="logoEtabConnexion" src="${esc(logoEtab())}" alt="">` : ""}
  <p class="sub">${esc(T(D.reglages.clinique || "APSA Clinique"))}</p>
  <form id="formConnexion">${champsCompte("", "current-password", CPT ? "E-mail, téléphone ou nom d'utilisateur" : "")}
  <div class="info" id="errCompte" hidden style="background:var(--rouge-bg);color:var(--rouge)"></div>
  <button class="pri" type="submit" style="width:100%">Se connecter</button></form>
  <p><button type="button" class="sm" data-act="mdpOublie">Mot de passe oublié ?</button></p>
  ${pubFonctions()}</div>`;

VUES.accueil = () => {
  const act = lotsActifs();
  const n = c => act.filter(x => x.s.c === c).length;
  const bas = D.articles.filter(a => num(a.seuil) > 0 && stockArticle(a.id) <= num(a.seuil));
  const rupture = D.articles.filter(a => stockArticle(a.id) <= 0).length;
  const eqAReviser = D.equipements.filter(e => e.etat && e.etat !== "Bon état").length;
  const urg = act.filter(x => x.s.c === "r" || x.s.c === "x" || x.s.c === "o").sort((a, b) => a.s.j - b.s.j).slice(0, 12);
  const debut = !D.articles.length && !D.equipements.length;
  const maint = maintenancesAProche();
  const ds = D.reglages.derniereSauvegarde, rappelSauv = !NUAGE && !PT && !debut && (!ds || ecartJours(ds, aujourdhui()) > 7);
  return `
  <h2>Tableau de bord</h2>
  <p class="sub">Vue d'ensemble du stock et des péremptions.</p>
  ${htmlParcours()}
  ${rappelSauv ? `<div class="card info rappelSauv noprint"><span>${ds ? esc(T("Dernière sauvegarde le {d}. Pensez à en télécharger une nouvelle : si le téléphone ou l'ordinateur est perdu, volé ou en panne, les données sont perdues.", { d: fmtD(ds) })) : esc(T("Aucune sauvegarde téléchargée. Si le téléphone ou l'ordinateur est perdu, volé ou en panne, les données sont perdues. Téléchargez une sauvegarde et gardez-la ailleurs (WhatsApp, clé USB, e-mail)."))}</span><button class="sm pri" data-act="sauvegarder">💾 ${T("Télécharger une sauvegarde")}</button></div>` : ""}
  ${debut ? `<div class="card info" style="margin-bottom:14px">
     ${T("<b>Bienvenue !</b> Pour commencer : 1) créez vos articles (médicaments, réactifs, consommables) dans « Articles & stock » ; 2) enregistrez chaque livraison dans « Entrées » avec son numéro de lot et sa date d'expiration ; 3) enregistrez chaque sortie dans « Sorties » ; 4) inscrivez vos appareils dans « Équipements ».")}
     <div class="bar"><button class="grandGuide" data-act="ouvrirGuide" style="width:auto">${esc(T("📘 Guide d'utilisation"))}</button><button class="pri" data-act="listeLabo">Ajouter la liste du laboratoire</button><button data-act="nouvelArticle">+ Premier article</button><button data-act="exemple">Charger des données d'exemple</button></div></div>` : ""}
  <div class="grid">
    <div class="card kpi r"><div class="v">${n("x") + n("r")}</div><div class="l">${T("lots périmés ou expirant dans ≤ {n} jours", { n: D.reglages.joursRouge })}</div></div>
    <div class="card kpi o"><div class="v">${n("o")}</div><div class="l">${T("lots expirant dans ≤ {n} jours", { n: D.reglages.joursOrange })}</div></div>
    <div class="card kpi g"><div class="v">${n("g")}</div><div class="l">lots à péremption lointaine</div></div>
    <div class="card kpi p"><div class="v">${bas.length}</div><div class="l">articles sous le seuil minimum</div></div>
  </div>
  <div class="grid" style="margin-top:12px">
    <div class="card kpi"><div class="v">${D.articles.length}</div><div class="l">articles enregistrés</div></div>
    <div class="card kpi"><div class="v">${act.length}</div><div class="l">lots en stock</div></div>
    <div class="card kpi ${rupture ? "r" : ""}"><div class="v">${rupture}</div><div class="l">articles en rupture de stock</div></div>
    <div class="card kpi"><div class="v">${D.equipements.length}</div><div class="l">équipements enregistrés</div></div>
    <div class="card kpi ${eqAReviser ? "o" : ""}"><div class="v">${eqAReviser}</div><div class="l">équipements à réviser ou en panne</div></div>
    <div class="card kpi ${maint.some(x => x.j < 0) ? "r" : maint.length ? "o" : ""}"><div class="v">${maint.length}</div><div class="l">${T("maintenances en retard ou dans ≤ {n} jours", { n: JOURS_MAINT })}</div></div>
  </div>
  ${carteRapportMensuel()}${carteProposition()}
  <div class="bar noprint" style="margin-top:16px">
    <button class="pri" data-act="nouvelleEntree">+ Entrée de stock</button>
    <button class="pri" data-act="nouvelleSortie">− Sortie de stock</button>
    <button class="pri" data-act="nouvelleVente">💰 Vente (caisse)</button>
    <button data-act="nouvelArticle">+ Article</button>
    <button data-act="nouvelEquip">+ Équipement</button>
    <button data-act="nouvelleReq">📝 Réquisition</button>
    <button data-act="rapAller" data-id="conso">📊 Rapports</button>
    <button data-act="rapAller" data-id="prop">📝 Réquisition proposée</button>
    <button data-act="aller" data-id="inventaire">📋 ${T("Inventaire")}</button>
    <button data-act="resumeWa">💬 ${T("Résumé WhatsApp")}</button>
  </div>
  <h3>À surveiller en priorité</h3>
  ${urg.length ? tableLots(urg, false) : `<div class="card empty">${T("Aucun lot n'expire dans les {n} prochains jours.", { n: D.reglages.joursOrange })}</div>`}
  ${bas.length ? `<h3>Stock bas (sous le seuil)</h3>
  <div class="tw"><table class="stack"><thead><tr><th>Article</th><th>Catégorie</th><th class="n">En stock</th><th class="n">Seuil</th></tr></thead><tbody>
  ${bas.map(a => `<tr class="lr"><td>${esc(a.nom)}</td><td>${esc(a.categorie)}</td><td class="n">${fmtN(stockArticle(a.id))} ${esc(a.unite)}</td><td class="n">${fmtN(num(a.seuil))}</td></tr>`).join("")}
  </tbody></table></div>
  <div class="bar noprint"><button class="pri" data-act="cmdNouvelle">🛒 ${esc(T("Préparer le bon de commande"))}</button><button data-act="aller" data-id="commandes">${esc(T("Voir les commandes"))}</button></div>` : ""}
  ${maint.length ? `<h3>Maintenance des équipements</h3>
  <div class="tw"><table class="stack"><thead><tr><th>Équipement</th><th>Service</th><th>Prochaine maintenance</th><th class="noprint"></th></tr></thead><tbody>
  ${maint.map(x => `<tr class="lr"><td><b>${esc(x.e.nom)}</b></td><td>${esc(x.e.service)}</td><td>${fmtD(x.e.maintenance)} ${pilleMaint(x.j)}</td><td class="acts noprint"><button class="sm" data-act="editEquip" data-id="${x.e.id}">Modifier</button></td></tr>`).join("")}
  </tbody></table></div>` : ""}`;
};
/* Commandes proposées par l'application : dès que 3 mois complets de consommation sont
   enregistrés, la réquisition de toute la clinique pour 1 mois est calculée seule
   (moyenne mensuelle des 3 derniers mois − stock utilisable). Le personnel vérifie et valide. */
function propositionAuto() {
  const M = [-3, -2, -1].map(o => periode("m", o));
  const dates = D.sorties.filter(s => CONSO.has(s.motif) && s.date).map(s => s.date).sort();
  /* un mois compte s'il était déjà utilisé dans sa première semaine */
  const mois = dates.length ? M.filter(p => ecartJours(p.d, dates[0]) <= 7).length : 0;
  if (mois < 3) return { pret: false, mois };
  const { L } = rapProp("", 1);
  return { pret: true, mois, n: L.filter(x => x.q > 0).length, per: `${M[0].lib} – ${M[2].lib}` };
}
function carteRapportMensuel() {
  const j = +aujourdhui().slice(8, 10); if (INTERNATIONAL || j > 10 || !D.articles.length) return ""; /* rapport du ministère de la RDC : édition RDC seulement */
  return `<div class="card propAuto" style="margin-top:14px"><h3 style="margin-top:0">🏛 ${esc(T("Rapport mensuel au ministère"))}</h3>
  <p style="margin-top:0">${esc(T("Le rapport du mois de {m} est prêt. Il est à remettre au BCZS au plus tard le 5.", { m: periode("m", -1).lib }))}</p>
  <div class="bar noprint" style="margin:0"><button class="pri" data-act="rapAller" data-id="sigl">${esc(T("Voir le rapport"))}</button></div></div>`;
}
function formSiglInfos() {
  const si = siglInfos();
  ouvrir(`<h3>Province, zone et aire de santé</h3>
  <p class="muted">Écrites en haut du rapport mensuel au ministère.</p>
  <div class="f2"><label><span>Province</span><input name="province" value="${esc(si.province)}"></label>
  <label><span>Zone de santé</span><input name="zone" value="${esc(si.zone)}"></label>
  <label><span>Aire de santé</span><input name="aire" value="${esc(si.aire)}"></label>
  <label><span>Code de la formation sanitaire</span><input name="code" value="${esc(si.code)}"></label></div>`, v => {
    D.reglages.sigl = { province: (v.province || "").trim(), zone: (v.zone || "").trim(), aire: (v.aire || "").trim(), code: (v.code || "").trim() };
    toast("Enregistré.");
  });
  pied(boutonsStd(""));
}
function carteProposition() {
  const p = propositionAuto();
  return `<div class="card propAuto" style="margin-top:14px">
  <h3 style="margin-top:0">🤖 ${esc(T("Commandes proposées par l'application"))}</h3>
  <p style="margin-top:0">${esc(T("Après 3 mois d'utilisation, l'application vous propose elle-même les commandes et les réquisitions à faire, selon la consommation moyenne mensuelle de chaque produit pendant ces 3 mois. Le personnel vérifie les quantités et valide."))}</p>
  ${p.pret ? `<p><b>${esc(p.n ? T("Proposition prête, d'après la consommation de {p}. Produits à commander pour couvrir 1 mois : {n}.", { p: p.per, n: p.n }) : T("Proposition prête, d'après la consommation de {p} : le stock actuel suffit pour 1 mois.", { p: p.per }))}</b></p>
  <div class="bar noprint" style="margin:0"><button class="pri" data-act="propAuto">${esc(T("Voir la proposition"))}</button>${p.n ? `<button data-act="propAutoReq">📝 Créer la réquisition</button>` : ""}</div>`
  : `<p class="muted" style="margin-bottom:0">${esc(T("Mois complets de consommation déjà enregistrés : {n} sur 3. Enregistrez chaque sortie pour que la proposition soit juste.", { n: p.mois }))}</p>`}
</div>`;
}
/* Maintenance des équipements : en retard ou dans les 30 prochains jours */
const JOURS_MAINT = 30;
function maintenancesAProche() {
  return D.equipements.filter(e => e.maintenance && e.etat !== "Hors service").map(e => ({ e, j: joursAvant(e.maintenance) }))
    .filter(x => x.j <= JOURS_MAINT).sort((a, b) => a.j - b.j);
}
const pilleMaint = j => j < 0 ? `<span class="pill r">${esc(T("En retard de {n} j", { n: -j }))}</span>` : j <= JOURS_MAINT ? `<span class="pill o">${esc(j === 0 ? T("Aujourd'hui") : T("Dans {n} j", { n: j }))}</span>` : "";

/* Résumé à envoyer par WhatsApp (au responsable, au médecin-chef, à la zone de santé…) */
function texteResume() {
  const act = lotsActifs(), r = D.reglages, L = [];
  const perimes = act.filter(x => x.s.c === "x"), rouges = act.filter(x => x.s.c === "r");
  const bas = D.articles.filter(a => num(a.seuil) > 0 && stockArticle(a.id) <= num(a.seuil));
  const panne = D.equipements.filter(e => e.etat === "En panne" || e.etat === "À réviser"), maint = maintenancesAProche();
  const ligne = x => `- ${x.a.nom} (${T("lot")} ${x.l.numero || "—"}) : ${fmtN(x.reste)} ${T(x.a.unite || "")}, ${T("exp. {d}", { d: fmtD(x.l.expiration) })}`;
  L.push(`*${r.clinique || CLINIQUE_DEFAUT}*`, T("Point du stock au {d}", { d: fmtD(aujourdhui()) }), "");
  L.push(`🔴 ${T("Lots périmés encore en stock : {n}", { n: perimes.length })}`, ...perimes.slice(0, 10).map(ligne));
  L.push(`🟠 ${T("Lots qui expirent dans ≤ {n} jours : {m}", { n: r.joursRouge, m: rouges.length })}`, ...rouges.slice(0, 10).map(ligne));
  L.push(`📉 ${T("Articles sous le seuil minimum : {n}", { n: bas.length })}`, ...bas.slice(0, 15).map(a => `- ${a.nom} : ${fmtN(stockArticle(a.id))} ${T(a.unite || "")} (${T("seuil")} ${fmtN(num(a.seuil))})`));
  if (panne.length) L.push(`🔧 ${T("Équipements en panne ou à réviser : {n}", { n: panne.length })}`, ...panne.slice(0, 10).map(e => `- ${e.nom} (${T(e.service || "")}) : ${T(e.etat)}`));
  if (maint.length) L.push(`🛠 ${T("Maintenances en retard ou proches : {n}", { n: maint.length })}`, ...maint.slice(0, 10).map(x => `- ${x.e.nom} : ${fmtD(x.e.maintenance)}`));
  L.push("", T("Envoyé depuis APSA Clinique"));
  return L.join("\n");
}
function ouvrirResume() {
  const t = texteResume();
  ouvrir(`<h3>💬 ${T("Résumé à envoyer par WhatsApp")}</h3>
  <p class="muted" style="margin-top:0">${T("Vous pouvez corriger le texte avant de l'envoyer. Il ne contient aucun nom de patient.")}</p>
  <label><span>${T("Message")}</span><textarea id="resumeTxt" rows="14" spellcheck="false">${esc(t)}</textarea></label>`, () => true);
  pied(`<button type="button" data-act="annuler">Fermer</button><button type="button" data-act="copierResume">📋 ${T("Copier")}</button><button type="button" class="pri" data-act="envoyerResume">💬 ${T("Ouvrir WhatsApp")}</button>`);
}

/* Guide : lisible dans toutes les langues, sommaire cliquable, téléchargeable en PDF et Word */
const LANGUES_GUIDE = Object.entries(LANGUES).map(([k, v]) => [k, v[0]]);
/* En-tête de chaque guide : logo officiel APSA, coordonnées de l'association, puis nom de l'application */
function enteteGuide(l) {
  /* Libellés dans la langue du guide (pas forcément celle de l'application) */
  const tg = k => (l && l !== "fr" && DICO[k] && DICO[k][l]) || k;
  const tel = ABO.telephone || "", wa = String(ABO.whatsapp || "").replace(/\D/g, "");
  const sites = [/^https:\/\//.test(ABO.site || "") ? ABO.site : "", ABO.siteProchain || ""].filter(Boolean);
  const lignes = [
    tel && `<span>📞 ${esc(tg("Téléphone et WhatsApp"))} : ${wa ? `<a href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">${esc(tel)}</a>` : esc(tel)}</span>`,
    sites.length && `<span>🌐 ${esc(tg("Site web"))} : ${sites.map(u => /^https:\/\//.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https:\/\//, ""))}</a>` : esc(u)).join(" · ")}</span>`,
    ABO.email && `<span>✉ ${esc(tg("E-mail"))} : <a href="mailto:${esc(ABO.email)}">${esc(ABO.email)}</a></span>`,
  ].filter(Boolean);
  return `<header class="guideEntete notr"><img src="${LOGO_APSA}" alt="APSA, Actions pour la Promotion de la Santé en Afrique" width="240" height="92">
  <div class="guideContacts">${lignes.join("")}</div>
  <div class="guideApp"><b class="notr">APSA Clinique</b><span>${esc(tg("Guide d'utilisation"))}</span></div></header>`;
}
function htmlGuide(dansDialogue) {
  const GS = window.STOCK_GUIDE || {}, l = GS[filtres.guideL] ? filtres.guideL : (GS[LANGUE] ? LANGUE : "fr"), G = GS[l];
  if (!G) return "";
  return `<div class="guide" lang="${l}">${enteteGuide(l)}<h2>📘 ${esc(G.titre)}</h2>
  <div class="bar noprint guideLangues"><label>🌐 ${choixLangues("guideLangue", l, LANGUES_GUIDE.filter(([k]) => GS[k]))}</label></div>
  <div class="card guideDl noprint"><b class="notr">⬇️ ${esc(T("Télécharger ce guide"))} : ${esc((LANGUES[l] || ["Français"])[0])}</b>
  <div class="bar" style="margin:8px 0 0"><button type="button" class="pri" data-act="guideDl" data-id="pdf">📕 PDF</button><button type="button" data-act="guideDl" data-id="docx">📄 Word</button>${dansDialogue ? "" : `<button type="button" data-act="imprimer">🖨 Imprimer</button>`}</div></div>
  <p class="sub notr">${esc(G.intro)}</p>
  <nav class="card sommaire noprint notr"><b>${esc(T("Sommaire"))}</b><ol>${G.sections.map((x, i) => `<li><button type="button" class="lien" data-act="guideAller" data-id="${i}">${esc(x.t.replace(/^\d+\.\s*/, ""))}</button></li>`).join("")}</ol></nav>
  <div class="notr">${G.sections.map((x, i) => `<section class="etape" id="guide-${i}"><h3 style="margin:4px 0 6px">${esc(x.t)}</h3><ol>${x.e.map(e => `<li>${esc(e)}</li>`).join("")}</ol></section>`).join("")}</div></div>`;
}
VUES.guide = () => htmlGuide(false);
function ouvrirGuide() {
  if (ouvert) return aller("guide");
  ouvrir(htmlGuide(true), () => true);
  pied(`<button type="submit" class="pri">Fermer</button>`);
  dlg.classList.add("large");
}
/* Publicité sur l'écran d'ouverture : ce que fait l'application */
const PUB_FONCTIONS = ["📦 Stock, lots et péremptions, avec alertes avant la rupture", "📷 Scanner de codes-barres par la caméra", "💵 Caisse, factures et Mobile Money", "🛡 Assurances et mutuelles", "🛒 Bons de commande et réquisitions proposés automatiquement", "🏛 Rapport mensuel au ministère prêt à signer", "🩺 Dossiers patients chiffrés et laboratoire", "📊 Comptabilité et rapports PDF, Word et Excel", "📶 Marche sans internet, sur téléphone et ordinateur, en 29 langues"];
const pubAccroche = () => `<p class="pubAccroche">${esc(T("Stock, caisse, factures et dossiers patients dans une seule application, même sans internet."))}</p>`;
const pubUtilite = () => `<div class="pubUtilite noprint"><b>${esc(T("À quoi sert APSA Clinique ?"))}</b><p>${esc(T("Elle aide votre pharmacie, clinique, hôpital, centre de santé ou laboratoire à ne jamais manquer de médicaments, à éviter les pertes, à suivre chaque franc, à facturer patients et assurances, et à rendre le rapport mensuel à temps."))}</p></div>`;
const pubFonctions = () => `<div class="pubFonctions noprint"><b>${esc(T("Ce que fait APSA Clinique"))}</b><ul>${PUB_FONCTIONS.map(x => `<li>${esc(T(x))}</li>`).join("")}</ul></div>`;
/* Guide d'utilisation dès l'ouverture : grand bouton sur l'écran de connexion,
   et fenêtre d'accueil (langue, guide, PDF, Word) tant qu'on n'a pas choisi « Lire le guide » ou « Commencer » */
const CLE_ACCUEIL = "stockCliniqueRDC.accueilVu";
/* « Commencer ici » : un grand bouton dès l'ouverture qui mène à la première action utile,
   puis, une fois connecté, une carte d'étapes sur le tableau de bord (chaque bouton ouvre le bon écran). */
const boutonCommencer = cible => `<div class="commencerIci noprint"><button type="button" class="btnCommencer" data-act="commencerIci" data-id="${cible}">${esc(T("▶ Commencer ici"))}</button>
  <small>${esc(T("Nouveau ? Touchez ici : l'application vous montre quoi faire, étape par étape."))}</small></div>`;
function etapesDepart() {
  return [
    { ok: !!(D.reglages.clinique && D.reglages.clinique !== CLINIQUE_DEFAUT), t: "Écrire le nom et le logo de votre structure", b: `data-o="reglages"` },
    { ok: D.articles.length > 0, t: "Ajouter vos produits (médicaments, réactifs, consommables)", b: `data-act="nouvelArticle"` },
    { ok: D.lots.length > 0, t: "Enregistrer une livraison reçue (entrée de stock)", b: `data-act="nouvelleEntree"` },
    { ok: D.sorties.length > 0 || (D.ventes || []).length > 0, t: "Enregistrer une sortie ou une vente", b: `data-act="nouvelleSortie"` },
  ];
}
function htmlParcours() {
  if (D.reglages.parcoursMasque) return `<div class="bar noprint" style="margin:0 0 10px"><button type="button" class="btnCommencer petit" data-act="parcoursVoir">${esc(T("▶ Commencer ici"))}</button></div>`;
  const E = etapesDepart(), faits = E.filter(e => e.ok).length, i = E.findIndex(e => !e.ok);
  const debut = !D.articles.length && !D.equipements.length;
  return `<div class="card parcours noprint" id="parcours">
  <h3>${esc(T("▶ Commencer ici : vos premiers pas"))}</h3>
  <p class="sub">${i < 0 ? esc(T("Bravo, les premiers pas sont faits !")) : esc(T("Suivez ces étapes dans l'ordre. Chaque bouton ouvre le bon écran."))} <b>${esc(T("{n} étapes sur {t} faites", { n: faits, t: E.length }))}</b></p>
  <ol>${E.map((e, k) => `<li class="${e.ok ? "fait" : k === i ? "suivante" : ""}"><span>${esc(T(e.t))}</span>${e.ok ? `<b class="ok">✓ ${esc(T("Fait"))}</b>` : `<button type="button" class="${k === i ? "btnCommencer petit" : "sm"}" ${e.b}>${esc(k === i ? T("▶ Commencer ici") : T("Ouvrir"))}</button>`}</li>`).join("")}</ol>
  <div class="bar">${debut ? `<button type="button" class="sm" data-act="exemple">${esc(T("Essayer d'abord avec des données d'exemple"))}</button>` : ""}<button type="button" class="sm" data-act="ouvrirGuide">${esc(T("📘 Guide d'utilisation"))}</button><button type="button" class="sm" data-act="parcoursMasquer">${esc(T("Masquer"))}</button></div></div>`;
}
function commencerIci(cible) {
  if (ouvert) { D.reglages.parcoursMasque = false; sauver(); if (onglet !== "accueil") aller("accueil"); else rendre(); }
  setTimeout(() => {
    const el = ouvert ? $("#parcours") : $(cible === "connexion" ? "#formConnexion" : "#formCreerCompte");
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.remove("eclaire"); void el.offsetWidth; el.classList.add("eclaire");
    if (!ouvert) { const ch = el.querySelector("input"); if (ch) ch.focus({ preventScroll: true }); toast(cible === "connexion" ? "Entrez votre nom d'utilisateur et votre mot de passe ci-dessous." : "Étape 1 : créez le compte de l'application ci-dessous."); }
    else { const b = el.querySelector(".suivante button"); if (b) b.focus({ preventScroll: true }); }
  }, 60);
}
const boutonGuideDebutant = () => `<div class="guideDebutant noprint"><button type="button" class="grandGuide" data-act="ouvrirGuide">${esc(T("📘 Guide d'utilisation"))}</button>
  <small>${esc(T("Nouveau ? Le guide explique chaque écran pas à pas."))}</small></div>`;
function htmlAccueil() {
  return `<div class="accueilGuide"><h2 style="margin-top:0">👋 ${esc(T("Bienvenue dans APSA Clinique"))}</h2>
  <p style="margin-bottom:6px"><b>${esc(T("Votre langue"))}</b></p>
  <div class="bar notr" style="margin-top:0">${choixLangues("langueAccueil", LANGUE)}</div>
  <p>${esc(T("Le guide d'utilisation explique chaque écran pas à pas. Vous pourrez le rouvrir à tout moment avec le bouton 📘 en haut de l'écran."))}</p>
  <button type="button" class="btnCommencer" data-act="accueilCommencer">${esc(T("▶ Commencer ici"))}</button>
  <button type="button" class="grandGuide" data-act="accueilGuide">${esc(T("📘 Lire le guide d'utilisation"))}</button>
  <div class="bar"><button type="button" data-act="guideDl" data-id="pdf">${esc(T("📕 Guide en PDF"))}</button><button type="button" data-act="guideDl" data-id="docx">${esc(T("📄 Guide en Word"))}</button></div></div>`;
}
function accueilVu() { try { localStorage.setItem(CLE_ACCUEIL, "1"); } catch (e) { } }
function ouvrirAccueil() {
  ouvrir(htmlAccueil(), () => { accueilVu(); return true; });
  pied(`<button type="submit" class="pri">${esc(T("Commencer"))}</button>`);
}
/* Fichiers du guide : intégrés dans le fichier unique (GUIDE_FICHIERS), sinon lus dans le dossier guide/ */
const TYPES_GUIDE = { pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
async function telechargerGuide(f) {
  const GS = window.STOCK_GUIDE || {}, l = GS[filtres.guideL] ? filtres.guideL : (GS[LANGUE] ? LANGUE : "fr");
  let nom = `Guide-utilisation-APSA-Clinique-${l}.${f}`; const cle = `${l}.${f}`;
  try {
    let u;
    const GF = window.GUIDE_FICHIERS;
    /* Fichier unique sans ce PDF : l'ouvrir sur le site s'il y a internet, sinon donner le guide en français */
    if (GF && !GF[cle] && navigator.onLine !== false && /^https:\/\//.test(ABO.site || "")) { window.open(`${ABO.site.replace(/\/+$/, "")}/app/guide/GUIDE-UTILISATION-${l}.${f}`, "_blank", "noopener"); return; }
    const b64 = GF && (GF[cle] || GF["fr." + f]);
    if (GF && !GF[cle]) nom = nom.replace(`-${l}.`, "-fr.");
    if (b64) { const s = atob(b64); u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); }
    else { let r = await fetch(`guide/GUIDE-UTILISATION-${l}.${f}`); if (!r.ok) r = await fetch(`guide/GUIDE-UTILISATION-fr.${f}`); if (!r.ok) throw new Error(r.status); u = new Uint8Array(await r.arrayBuffer()); }
    telecharger(nom, u, TYPES_GUIDE[f]);
    toast(f === "pdf" ? "Guide téléchargé en PDF." : "Guide téléchargé en Word.");
  } catch (e) { toast("Le fichier du guide n'est pas disponible ici. Ouvrez l'application avec internet une fois, puis réessayez."); }
}

function legende() {
  const r = D.reglages;
  return `<div class="legend"><span><span class="dot g"></span>${T("Vert : plus de {n} jours (≈ {m} mois)", { n: r.joursOrange, m: Math.round(r.joursOrange / 30) })}</span>
  <span><span class="dot o"></span>${T("Orange : {a} à {b} jours (≈ {m} mois ou moins)", { a: r.joursRouge + 1, b: r.joursOrange, m: Math.round(r.joursOrange / 30) })}</span>
  <span><span class="dot r"></span>${T("Rouge : {n} jours ou moins (≈ {m} mois)", { n: r.joursRouge, m: Math.round(r.joursRouge / 30) })}</span>
  <span><span class="dot x"></span>Périmé</span></div>`;
}
function tableLots(rows, actions = true) {
  return `<div class="tw"><table class="stack"><thead><tr><th>Article</th><th>N° de lot</th><th>Fabrication</th><th>Expiration</th><th>État</th><th class="n">Reste</th><th>Service</th>${actions ? `<th class="noprint"></th>` : ""}</tr></thead><tbody>
  ${rows.map(({ l, a, reste, s }) => `<tr class="l${s.c}"><td><b>${esc(a.nom)}</b><div class="muted">${esc(a.categorie)}</div></td><td>${esc(l.numero)}</td><td>${l.fabrication ? fmtD(l.fabrication) : "—"}</td><td>${fmtD(l.expiration)}</td>
  <td>${pastille(s)}</td><td class="n">${fmtN(reste)} ${esc(a.unite)}</td><td>${esc(a.service || "")}</td>
  ${actions ? `<td class="acts noprint"><button class="sm" data-act="sortieLot" data-id="${l.id}">Sortir</button>${s.c === "x" ? `<button class="sm dan" data-act="detruire" data-id="${l.id}">Déclarer périmé</button>` : ""}</td>` : ""}</tr>`).join("")}
  </tbody></table></div>`;
}

VUES.articles = () => {
  const q = (filtres.art || "").toLowerCase(), cat = filtres.artCat || "", sv = filtres.artSv || "", sec = filtres.artSec || "";
  const sections = [...new Set(D.articles.map(a => a.section).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));
  const liste = D.articles.filter(a => (!q || [a.nom, a.code, ...(a.codes || []), a.section, a.notes].join(" ").toLowerCase().includes(q) || (cleCode(q) && articleParCode(q) === a)) && (!cat || a.categorie === cat) && (!sv || a.service === sv) && (!sec || a.section === sec))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  return `<h2>Articles & stock</h2>
  <p class="sub">Médicaments, réactifs, consommables et produits : quantité en stock et péremption la plus proche.</p>
  <div class="bar noprint">
    <input class="grow" type="search" placeholder="Rechercher un article…" data-f="art" value="${esc(filtres.art || "")}" aria-label="Rechercher">
    <select data-f="artCat" aria-label="Catégorie" style="width:auto"><option value="">Toutes catégories</option>${opts(CATEGORIES, cat)}</select>
    <select data-f="artSv" aria-label="Service" style="width:auto"><option value="">Tous services</option>${opts(servicesListe(), sv)}</select>
    ${sections.length ? `<select data-f="artSec" aria-label="Section" style="width:auto"><option value="">Toutes sections</option>${opts(sections, sec)}</select>` : ""}
    <button class="pri" data-act="nouvelArticle">+ Nouvel article</button>
    <button data-act="scanArticle">📷 Scanner</button>
    <button data-act="csv" data-id="articles">Exporter (Excel)</button>
  </div>
  ${liste.length ? `<div class="tw"><table class="stack"><thead><tr><th>Article</th><th>Catégorie</th><th>Service</th><th class="n">En stock</th><th>Péremption la plus proche</th><th class="noprint"></th></tr></thead><tbody>
  ${liste.map(a => {
    const st = stockArticle(a.id), p = pireStatut(a.id), bas = num(a.seuil) > 0 && st <= num(a.seuil);
    return `<tr class="${p ? "l" + p.c : ""}"><td><b>${esc(a.nom)}</b>${a.code ? `<div class="muted">${T("Code : {c}", { c: esc(a.code) })}</div>` : ""}${a.notes ? `<div class="muted">${esc(a.notes)}</div>` : ""}</td><td>${esc(a.categorie)}</td><td>${esc(a.service || "—")}${a.section ? `<div class="muted">${esc(a.section)}</div>` : ""}</td>
    <td class="n">${fmtN(st)} ${esc(a.unite)}${bas ? ` <span class="pill r">Stock bas</span>` : ""}</td><td>${p ? pastille(p) : `<span class="muted">—</span>`}</td>
    <td class="acts noprint"><button class="sm" data-act="ficheArticle" data-id="${a.id}">Lots</button><button class="sm" data-act="editArticle" data-id="${a.id}">Modifier</button></td></tr>`;
  }).join("")}</tbody></table></div>` : `<div class="card empty">${q || cat || sv || sec ? T("Aucun article ne correspond à ce filtre.") : T("Aucun article pour l'instant.")}</div>`}`;
};

VUES.entrees = () => {
  const q = (filtres.ent || "").toLowerCase();
  const liste = D.lots.map(l => ({ l, a: article(l.articleId) })).filter(x => x.a && (!q || (x.a.nom + " " + x.l.numero + " " + (x.l.fournisseur || "") + " " + (x.l.fabricant || "")).toLowerCase().includes(q)))
    .sort((x, y) => (y.l.dateEntree || "").localeCompare(x.l.dateEntree || ""));
  return `<h2>Entrées de stock</h2>
  <p class="sub">Chaque livraison reçue, avec son numéro de lot, ses dates de fabrication et d'expiration et sa quantité.</p>
  <div class="bar noprint"><input class="grow" type="search" placeholder="Rechercher (article, lot, fournisseur)…" data-f="ent" value="${esc(filtres.ent || "")}" aria-label="Rechercher">
  <button class="pri" data-act="nouvelleEntree">+ Nouvelle entrée</button><button class="pri" data-act="scanEntree">📷 Scanner</button><button data-act="listeFourn">🏭 Fournisseurs</button><button data-act="csv" data-id="entrees">Exporter (Excel)</button></div>
  ${(() => { const t = liste.reduce((s, x) => s + (aPrix(x.l.prixAchat) ? x.l.prixAchat * num(x.l.qte) : 0), 0); return t ? `<p class="muted">${esc(T("Total des achats affichés : {m}", { m: fmtPrix(t) }))}</p>` : ""; })()}
  ${liste.length ? `<div class="tw"><table class="stack"><thead><tr><th>Date</th><th>Article</th><th>N° de lot</th><th>Fabrication</th><th>Expiration</th><th class="n">Quantité</th><th class="n">Prix d'achat</th><th>Fournisseur</th><th class="noprint"></th></tr></thead><tbody>
  ${liste.map(({ l, a }) => { const s = statut(l.expiration); return `<tr><td>${fmtD(l.dateEntree)}${quand(l, l.dateEntree) ? `<div class="muted">${esc(quand(l, l.dateEntree))}</div>` : ""}</td><td><b>${esc(a.nom)}</b></td><td>${esc(l.numero)}</td><td>${l.fabrication ? fmtD(l.fabrication) : "—"}</td><td>${pastille(s)}<div class="muted">${fmtD(l.expiration)}</div></td>
  <td class="n">${fmtN(num(l.qte))} ${esc(a.unite)}<div class="muted">${T("reste {n}", { n: fmtN(resteLot(l)) })}</div></td><td class="n">${aPrix(l.prixAchat) ? `${fmtPrix(l.prixAchat)}<div class="muted">${esc(T("total {m}", { m: fmtPrix(l.prixAchat * num(l.qte)) }))}</div>` : "—"}</td><td>${esc(l.fournisseur || "—")}${(() => { const f = fournisseurParNom(l.fournisseur); return f && f.type ? `<div class="muted">${esc(T(f.type))}</div>` : ""; })()}${l.fabricant ? `<div class="muted">${esc(T("Fabricant : {f}", { f: l.fabricant }))}</div>` : ""}</td>
  <td class="acts noprint"><button class="sm" data-act="editEntree" data-id="${l.id}">Modifier</button></td></tr>`; }).join("")}
  </tbody></table></div>` : `<div class="card empty">Aucune entrée enregistrée.</div>`}`;
};

VUES.sorties = () => {
  const q = (filtres.sor || "").toLowerCase(), m = filtres.sorM || "";
  const liste = D.sorties.map(s => ({ s, a: article(s.articleId), l: lot(s.lotId) }))
    .filter(x => x.a && (!m || x.s.motif === m) && (!q || (x.a.nom + " " + (x.l?.numero || "") + " " + (x.s.beneficiaire || "") + " " + (x.s.service || "")).toLowerCase().includes(q)))
    .sort((x, y) => (y.s.date || "").localeCompare(x.s.date || ""));
  return `<h2>Sorties de stock</h2>
  <p class="sub">Chaque sortie est rattachée à un lot précis, avec sa quantité et son motif.</p>
  <div class="bar noprint"><input class="grow" type="search" placeholder="Rechercher (article, lot, patient, service)…" data-f="sor" value="${esc(filtres.sor || "")}" aria-label="Rechercher">
  <select data-f="sorM" style="width:auto" aria-label="Motif"><option value="">Tous motifs</option>${Object.entries(MOTIFS).map(([k, v]) => `<option value="${k}"${k === m ? " selected" : ""}>${v}</option>`).join("")}</select>
  <button class="pri" data-act="nouvelleSortie">− Nouvelle sortie</button><button class="pri" data-act="scanSortie">📷 Scanner</button><button data-act="csv" data-id="sorties">Exporter (Excel)</button></div>
  ${(() => { const t = liste.reduce((x, y) => x + (aPrix(y.s.prixVente) ? y.s.prixVente * num(y.s.qte) : 0), 0); return t ? `<p class="muted">${esc(T("Total des ventes affichées : {m}", { m: fmtPrix(t) }))}</p>` : ""; })()}
  ${liste.length ? `<div class="tw"><table class="stack"><thead><tr><th>Date</th><th>Article</th><th>N° de lot</th><th class="n">Quantité</th><th class="n">Prix de vente</th><th>Motif</th><th>Service / patient</th><th class="noprint"></th></tr></thead><tbody>
  ${liste.map(({ s, a, l }) => `<tr><td>${fmtD(s.date)}${quand(s, s.date) ? `<div class="muted">${esc(quand(s, s.date))}</div>` : ""}</td><td><b>${esc(a.nom)}</b></td><td>${esc(l?.numero || "—")}${l ? `<div class="muted">${l.fabrication ? T("fab. {d}", { d: fmtD(l.fabrication) }) + " · " : ""}${T("exp. {d}", { d: fmtD(l.expiration) })}</div>` : ""}</td>
  <td class="n">${num(s.qte) < 0 ? `+${fmtN(-num(s.qte))} ${esc(a.unite)}<div class="muted">${T("surplus trouvé")}</div>` : `${fmtN(num(s.qte))} ${esc(a.unite)}`}</td><td class="n">${aPrix(s.prixVente) ? `${fmtPrix(s.prixVente)}<div class="muted">${esc(T("total {m}", { m: fmtPrix(s.prixVente * num(s.qte)) }))}</div>` : "—"}</td><td>${s.motif === "vente" ? `<span class="pill g">Patient</span>` : `<span class="pill n">${esc(MOTIFS[s.motif] || s.motif)}</span>`}</td>
  <td>${esc(s.service || "")}${s.beneficiaire ? `<div class="muted">${esc(s.beneficiaire)}</div>` : ""}</td>
  <td class="acts noprint">${s.motif !== "inventaire" ? `<button class="sm" data-act="factureSortie" data-id="${s.id}">🧾 ${esc(T("Facture"))}</button>` : ""}<button class="sm" data-act="editSortie" data-id="${s.id}">Modifier</button></td></tr>`).join("")}
  </tbody></table></div>` : `<div class="card empty">Aucune sortie enregistrée.</div>`}`;
};

VUES.peremptions = () => {
  const c = filtres.perC || "";
  const all = lotsActifs().sort((a, b) => a.s.j - b.s.j);
  const liste = all.filter(x => !c || x.s.c === c);
  const cnt = k => all.filter(x => x.s.c === k).length;
  const btn = (k, t) => `<button class="sm${c === k ? " pri" : ""}" data-act="filtrePer" data-id="${k}">${t}</button>`;
  return `<h2>Péremptions</h2>
  <p class="sub">Tous les lots encore en stock, du plus urgent au plus lointain.</p>
  ${legende()}
  <div class="bar noprint">${btn("", T("Tous ({n})", { n: all.length }))}${btn("x", T("Périmés ({n})", { n: cnt("x") }))}${btn("r", T("Rouge ({n})", { n: cnt("r") }))}${btn("o", T("Orange ({n})", { n: cnt("o") }))}${btn("g", T("Vert ({n})", { n: cnt("g") }))}
  <button data-act="imprimer">Imprimer</button></div>
  ${liste.length ? tableLots(liste) : `<div class="card empty">Aucun lot dans cette catégorie.</div>`}`;
};

/* ------------------------------------------------------------------ */
/* Inventaire physique : compter ce qui est vraiment sur les étagères  */
/* ------------------------------------------------------------------ */
/* Les lots à compter : ceux qui ont encore du stock, plus ceux déjà comptés */
function lignesInventaire(inv) {
  const ids = new Set([...D.lots.filter(l => resteLot(l) > 0).map(l => l.id), ...Object.keys(inv.comptes || {})]);
  return [...ids].map(id => lot(id)).filter(l => l && article(l.articleId))
    .map(l => ({ l, a: article(l.articleId), theo: resteLot(l), c: (inv.comptes || {})[l.id] }))
    .sort((x, y) => x.a.nom.localeCompare(y.a.nom, "fr") || (x.l.expiration || "").localeCompare(y.l.expiration || ""));
}
const compteSaisi = c => c !== undefined && c !== null && String(c).trim() !== "";
VUES.inventaire = () => {
  const inv = D.invEnCours, hist = (D.inventaires || []).slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const ro = lectureSeule() ? " disabled" : "";
  let corps;
  if (!inv) corps = `<div class="card" style="max-width:760px"><p style="margin-top:0">${T("Comptez ce qui est vraiment sur les étagères, lot par lot. L'application compare avec le stock enregistré et corrige les différences (produits manquants ou en trop).")}</p>
    <ol class="muted"><li>${T("Imprimez la fiche de comptage, ou comptez directement avec le téléphone.")}</li><li>${T("Écrivez la quantité trouvée pour chaque lot. Le travail est gardé même si vous fermez l'application.")}</li><li>${T("Touchez « Valider l'inventaire » : le stock est corrigé et un compte rendu est gardé.")}</li></ol>
    <button class="pri" data-act="invDebut"${D.lots.length ? "" : " disabled"}>📋 ${T("Commencer un inventaire")}</button>${D.lots.length ? "" : `<p class="muted">${T("Enregistrez d'abord des entrées de stock.")}</p>`}</div>`;
  else {
    const L = lignesInventaire(inv), nC = L.filter(x => compteSaisi(x.c)).length, nE = L.filter(x => compteSaisi(x.c) && Math.abs(num(x.c) - x.theo) > 1e-9).length;
    corps = `<div class="card info noprint"><b>${T("Inventaire en cours depuis le {d}", { d: fmtD(inv.date) })}</b> · <span id="invCompte">${T("{c} lot(s) compté(s) sur {n}, {e} écart(s)", { c: nC, n: L.length, e: nE })}</span></div>
    <div class="bar noprint"><input class="grow" type="search" placeholder="Rechercher un article ou un lot…" data-f="inv" value="${esc(filtres.inv || "")}" aria-label="Rechercher">
    <button data-act="invFiche">🖨 ${T("Imprimer la fiche de comptage")}</button><button class="pri" data-act="invValider"${ro}>✓ ${T("Valider l'inventaire")}</button><button class="dan" data-act="invAbandon"${ro}>${T("Abandonner")}</button></div>
    <div class="tw"><table class="stack inv"><thead><tr><th>Article</th><th>N° de lot</th><th>Expiration</th><th class="n">${T("Stock enregistré")}</th><th class="n">${T("Quantité comptée")}</th><th class="n">${T("Écart")}</th></tr></thead><tbody>
    ${L.filter(x => { const q = (filtres.inv || "").toLowerCase(); return !q || (x.a.nom + " " + (x.l.numero || "")).toLowerCase().includes(q); }).map(x => `<tr><td><b>${esc(x.a.nom)}</b><div class="muted">${esc(T(x.a.unite || ""))}</div></td><td>${esc(x.l.numero || "—")}</td><td>${fmtD(x.l.expiration)} ${pastille(statut(x.l.expiration))}</td>
    <td class="n">${fmtN(x.theo)}</td><td class="n"><input class="invQ" type="number" min="0" step="any" inputmode="decimal" data-id="${x.l.id}" data-t="${x.theo}" value="${esc(compteSaisi(x.c) ? x.c : "")}" aria-label="${esc(T("Quantité comptée") + " : " + x.a.nom + " " + (x.l.numero || ""))}"${ro}></td>
    <td class="n invE" data-id="${x.l.id}">${htmlEcart(x.c, x.theo)}</td></tr>`).join("")}
    </tbody></table></div>`;
  }
  return `<h2>Inventaire</h2><p class="sub">Comptage physique du stock et correction des écarts.</p>${corps}
  <h3>Inventaires terminés</h3>
  ${hist.length ? `<div class="tw"><table class="stack"><thead><tr><th>Date</th><th class="n">${T("Lots comptés")}</th><th class="n">${T("Écarts")}</th><th class="noprint"></th></tr></thead><tbody>
  ${hist.map(h => `<tr><td>${fmtD(h.date)}${quand(h, h.date) ? `<div class="muted">${esc(quand(h, h.date))}</div>` : ""}</td><td class="n">${h.lignes.length}</td><td class="n">${h.lignes.filter(l => Math.abs(num(l.compte) - num(l.theo)) > 1e-9).length}</td>
  <td class="acts noprint"><button class="sm" data-act="invImprimer" data-id="${h.id}">🖨 ${T("Imprimer")}</button><button class="sm" data-act="invPdf" data-id="${h.id}">PDF</button><button class="sm" data-act="invWord" data-id="${h.id}">Word</button></td></tr>`).join("")}
  </tbody></table></div>` : `<div class="card empty">${T("Aucun inventaire terminé.")}</div>`}`;
};
function htmlEcart(c, theo) {
  if (!compteSaisi(c)) return `<span class="muted">—</span>`;
  const e = num(c) - theo;
  if (Math.abs(e) < 1e-9) return `<span class="pill g">${T("Juste")}</span>`;
  return `<span class="pill ${e < 0 ? "r" : "o"}">${e > 0 ? "+" : "−"}${fmtN(Math.abs(e))}</span><div class="muted">${e < 0 ? T("manquant") : T("en trop")}</div>`;
}
/* Fiche ou compte rendu d'inventaire, au même format que les rapports (impression, PDF, Word) */
function modeleInventaire(h) {
  const fiche = !h, inv = h || D.invEnCours || { date: aujourdhui(), comptes: {} };
  const L = fiche ? lignesInventaire(inv).map(x => ({ a: x.a, l: x.l, theo: x.theo, compte: "" }))
    : h.lignes.map(x => ({ a: article(x.articleId) || { nom: x.nom || "?" }, l: lot(x.lotId) || { numero: x.numero, expiration: x.expiration }, theo: num(x.theo), compte: num(x.compte) }));
  const ecart = x => { const e = num(x.compte) - x.theo; return Math.abs(e) < 1e-9 ? "0" : (e > 0 ? "+" : "−") + fmtN(Math.abs(e)); };
  return {
    clinique: D.reglages.clinique || CLINIQUE_DEFAUT, titre: fiche ? T("FICHE DE COMPTAGE (INVENTAIRE)") : T("COMPTE RENDU D'INVENTAIRE"),
    numero: T("Inventaire du {d}", { d: fmtD(inv.date) }), titreDoc: T("Inventaire du {d}", { d: fmtD(inv.date) }),
    infos: [[T("Date"), dateHeure(inv.date, inv)], [T("Lots"), String(L.length)]],
    entetes: [T("N°"), T("Article"), T("N° de lot"), T("Expiration"), T("Stock enregistré"), T("Quantité comptée"), T("Écart")],
    align: ["center", "left", "left", "left", "right", "right", "right"], W: [0.06, 0.30, 0.15, 0.13, 0.12, 0.12, 0.12],
    lignes: L.map((x, i) => [String(i + 1), x.a.nom, x.l.numero || "—", fmtD(x.l.expiration), fmtN(x.theo), fiche ? "" : fmtN(x.compte), fiche ? "" : ecart(x)]),
    obsTitre: T("Observation"), obs: "", notes: fiche ? [T("Comptez chaque lot séparément et écrivez la quantité trouvée. Écart = quantité comptée − stock enregistré.")] : [T("Les écarts ont été enregistrés comme sorties « Écart d'inventaire » (un surplus est compté en moins).")],
    signatures: [T("Compté par"), T("Vérifié par")], champsSig: [T("Nom :"), T("Signature :"), T("Date :")],
    edite: editeLe(), fichier: `inventaire_${inv.date}`,
  };
}
function validerInventaire() {
  const inv = D.invEnCours; if (!inv) return;
  const L = lignesInventaire(inv), comptes = L.filter(x => compteSaisi(x.c));
  if (!comptes.length) return toast("Écrivez d'abord au moins une quantité comptée.");
  const ecarts = comptes.filter(x => Math.abs(num(x.c) - x.theo) > 1e-9), nonComptes = L.length - comptes.length;
  confirmer(T("Valider l'inventaire ? {c} lot(s) compté(s), {e} écart(s) à corriger.", { c: comptes.length, e: ecarts.length }) + (nonComptes ? " " + T("{n} lot(s) non compté(s) resteront comme ils sont.", { n: nonComptes }) : ""), () => {
    const date = aujourdhui(), id = uid();
    for (const x of ecarts) D.sorties.push({ id: uid(), cree: maintenantISO(), articleId: x.a.id, lotId: x.l.id, qte: Math.round((x.theo - num(x.c)) * 1000) / 1000, motif: "inventaire", date, service: "", beneficiaire: T("Inventaire du {d}", { d: fmtD(date) }), inventaireId: id });
    D.inventaires = D.inventaires || [];
    D.inventaires.push({ id, cree: maintenantISO(), date, debut: inv.date, lignes: comptes.map(x => ({ lotId: x.l.id, articleId: x.a.id, nom: x.a.nom, numero: x.l.numero, expiration: x.l.expiration, theo: x.theo, compte: num(x.c) })) });
    delete D.invEnCours;
    toast(ecarts.length ? T("Inventaire validé : {n} écart(s) corrigé(s) dans le stock.", { n: ecarts.length }) : "Inventaire validé : aucun écart, le stock est juste.");
  });
}
let minuterieInv = null;
document.addEventListener("input", ev => {
  const t = ev.target; if (!t.classList?.contains("invQ") || !D.invEnCours || lectureSeule()) return;
  const v = t.value.trim();
  if (v === "") delete D.invEnCours.comptes[t.dataset.id]; else D.invEnCours.comptes[t.dataset.id] = Math.max(0, num(v));
  const c = document.querySelector(`.invE[data-id="${t.dataset.id}"]`); if (c) { c.innerHTML = htmlEcart(D.invEnCours.comptes[t.dataset.id], num(t.dataset.t)); traduire(c); }
  const L = lignesInventaire(D.invEnCours), nC = L.filter(x => compteSaisi(x.c)).length, nE = L.filter(x => compteSaisi(x.c) && Math.abs(num(x.c) - x.theo) > 1e-9).length;
  const z = $("#invCompte"); if (z) z.textContent = T("{c} lot(s) compté(s) sur {n}, {e} écart(s)", { c: nC, n: L.length, e: nE });
  clearTimeout(minuterieInv); minuterieInv = setTimeout(sauver, 400);
});

VUES.equipements = () => {
  const sv = filtres.eqSv || "", q = (filtres.eq || "").toLowerCase();
  const liste = D.equipements.filter(e => (!sv || e.service === sv) && (!q || (e.nom + " " + (e.marque || "") + " " + (e.serie || "")).toLowerCase().includes(q)))
    .sort((a, b) => (a.service || "").localeCompare(b.service || "", "fr") || a.nom.localeCompare(b.nom, "fr"));
  const parSv = servicesListe().map(s => ({ s, n: D.equipements.filter(e => e.service === s).length })).filter(x => x.n);
  return `<h2>Appareils, équipements et instruments</h2>
  <p class="sub">Inventaire par service, état et nombre d'actes réalisés avec chaque appareil.</p>
  <div class="bar noprint"><input class="grow" type="search" placeholder="Rechercher (nom, marque, n° de série)…" data-f="eq" value="${esc(filtres.eq || "")}" aria-label="Rechercher">
  <select data-f="eqSv" style="width:auto" aria-label="Service"><option value="">Tous services</option>${opts(servicesListe(), sv)}</select>
  <button class="pri" data-act="nouvelEquip">+ Nouvel équipement</button><button data-act="nouvelleUtil">+ Actes réalisés</button><button data-act="csv" data-id="equipements">Exporter (Excel)</button></div>
  ${parSv.length ? `<div class="legend">${parSv.map(x => `<span><b>${esc(x.s)}</b> : ${x.n}</span>`).join("")}</div>` : ""}
  ${liste.length ? `<div class="tw"><table class="stack"><thead><tr><th>Équipement</th><th>Service</th><th>État</th><th class="n">Qté</th><th class="n">Actes</th><th>Prochaine maintenance</th><th class="noprint"></th></tr></thead><tbody>
  ${liste.map(e => { const b = bilanEquip(e);
    const ec = e.etat === "Bon état" ? "g" : e.etat === "À réviser" ? "o" : "r";
    return `<tr><td><b>${esc(e.nom)}</b><div class="muted"><span>${esc(e.type)}</span>${e.marque ? " · " + esc(e.marque) : ""}${e.serie ? " · S/N " + esc(e.serie) : ""}</div></td><td>${esc(e.service)}</td>
    <td><span class="pill ${ec}">${esc(e.etat)}</span></td><td class="n">${fmtN(num(e.quantite) || 1)}</td>
    <td class="n">${fmtN(b.actes)}</td><td>${e.maintenance ? fmtD(e.maintenance) + (e.etat !== "Hors service" ? " " + pilleMaint(joursAvant(e.maintenance)) : "") : "—"}</td>
    <td class="acts noprint"><button class="sm" data-act="utilEquip" data-id="${e.id}">+ Actes</button><button class="sm" data-act="histEquip" data-id="${e.id}">Historique</button><button class="sm" data-act="editEquip" data-id="${e.id}">Modifier</button></td></tr>`; }).join("")}
  </tbody></table></div>` : `<div class="card empty">${sv || q ? T("Aucun équipement ne correspond à ce filtre.") : T("Aucun équipement enregistré.")}</div>`}`;
};

VUES.reglages = () => {
  const r = D.reglages;
  let taille = 0; try { taille = (localStorage.getItem(CLE) || "").length; } catch (e) { }
  return `<h2>Réglages & sauvegarde</h2><p class="sub">Paramètres de la clinique, seuils d'alerte et sauvegarde des données.</p>
  <form class="card" id="formReglages" style="max-width:720px"><div class="f2">
    <label><span>Nom de la clinique</span><input name="clinique" value="${esc(r.clinique)}" placeholder="${esc(T("Nom de votre clinique, hôpital ou centre de santé"))}"></label>
    <label><span>Rouge si expiration dans moins de (jours)</span><input name="joursRouge" type="number" min="1" value="${r.joursRouge}"></label>
    <label><span>Orange si expiration dans moins de (jours)</span><input name="joursOrange" type="number" min="2" value="${r.joursOrange}"></label>
    <label><span>Monnaie des prix</span><input name="devise" value="${esc(r.devise || "USD")}" list="devises" maxlength="6" autocomplete="off" style="text-transform:uppercase"></label>
  </div><fieldset class="blocFourn"><legend>${esc(T("En-tête des factures"))}</legend>
    <p class="muted" style="margin-top:0">${esc(T("Écrit en haut de chaque facture, avec le logo. Laissez le nom vide pour reprendre le nom de l'établissement."))}</p>
    <div class="f2"><label><span>${esc(T("Nom sur la facture"))}</span><input name="factNom" value="${esc((r.facture || {}).nom)}" placeholder="${esc(r.clinique || "")}"></label>
    <label><span>${esc(T("Adresse"))}</span><input name="factAdresse" value="${esc((r.facture || {}).adresse)}"></label>
    <label><span>${esc(T("Téléphone"))}</span><input name="factTel" type="tel" value="${esc((r.facture || {}).tel)}"></label>
    <label><span>${esc(T("Adresse e-mail"))}</span><input name="factEmail" type="email" value="${esc((r.facture || {}).email)}"></label>
    <label><span>${esc(T("Autre mention (RCCM, n° d'impôt…)"))}</span><input name="factMention" value="${esc((r.facture || {}).mention)}"></label></div></fieldset><datalist id="devises">${["USD", "CDF", "EUR", "RWF", "BIF", "UGX", "KES", "TZS", "XAF", "XOF", "NGN", "GHS", "ZAR", "AOA", "ZMW"].map(x => `<option>${x}</option>`).join("")}</datalist><button class="pri" type="submit">Enregistrer les réglages</button></form>
  <h3>${T("Logo de l'établissement")}</h3>
  <div class="card logoEtabCarte" style="max-width:720px">
    <p class="muted" style="margin-top:0">${T("Le logo de votre clinique, hôpital ou centre de santé s'affiche en haut de l'application et sur les réquisitions, PDF et Word. Sans logo, c'est le nom de l'établissement qui s'affiche.")}</p>
    <div class="apercuLogo">${logoEtab() ? `<img src="${esc(logoEtab())}" alt="${esc(T("Logo de l'établissement"))}">` : `<span class="notr">${esc(r.clinique || "APSA Clinique")}</span>`}</div>
    <div class="bar"><button type="button" class="pri" data-act="choisirLogo">${T("📷 Choisir le logo")}</button>${logoEtab() ? `<button type="button" data-act="retirerLogo">${T("Retirer le logo")}</button>` : ""}</div>
    ${ABO.whatsapp || ABO.email ? `<div class="info" style="margin:0"><span>${T("<b>Pas de logo ?</b> APSA vous en fait un gratuitement.")}</span> ${ABO.whatsapp ? `<button type="button" class="sm" data-act="demanderLogo">${T("💬 Demander un logo gratuit")}</button>` : ""}${ABO.email ? ` <button type="button" class="sm" data-act="demanderLogoMail">✉ ${T("Envoyer par e-mail")}</button> <small class="muted" translate="no">${esc(ABO.email)}</small>` : ""}</div>` : ""}
  </div>
  <h3>Services de la clinique</h3>
  <div class="card" style="max-width:720px">
    <p class="muted" style="margin-top:0">Ces services sont proposés dans les listes (articles, sorties, équipements, réquisitions). Ajoutez ceux de votre hôpital ou de votre clinique qui manquent.</p>
    <div class="servicesListe" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">${servicesListe().filter(x => x !== "Autre").map(x => (r.services || []).includes(x) && !servicesUtilises().has(x)
      ? `<span class="pill"><span class="notr">${esc(x)}</span> <button type="button" class="sm" data-act="retirerService" data-id="${esc(x)}" title="Retirer ce service" aria-label="Retirer ce service" style="padding:0 6px;min-height:0">✕</button></span>`
      : `<span class="pill">${SERVICES.includes(x) ? esc(x) : `<span class="notr">${esc(x)}</span>`}</span>`).join("")}</div>
    <div class="bar" style="margin:0"><input id="nouveauService" style="flex:1;min-width:200px" placeholder="Nom du service (ex. : Ophtalmologie, Kinésithérapie)" aria-label="Nom de l'autre service"><button type="button" data-act="ajouterService">+ Ajouter le service</button></div>
  </div>
  ${blocAbo()}
  <h3>Compte</h3>
  <div class="card" style="max-width:720px"><p style="margin-top:0">${T("Utilisateur : <b>{u}</b>. Le nom d'utilisateur et le mot de passe sont demandés à chaque ouverture, et après 30 minutes sans activité.", { u: esc((utilisateurCourant() || lireCompte())?.user || "") })}</p>
  ${blocCompteAPSA()}
  <div class="bar" style="margin:0"><button data-act="changerMdp">Changer le nom ou le mot de passe</button><button data-act="deconnexion">🔒 Se déconnecter</button></div>
  <p class="muted" style="margin-bottom:0">Version : ${esc(VERSION_APP)}</p></div>
  ${blocPartage()}
  ${ABO.fournisseur ? `<h3>${T("À propos")}</h3><div class="card" style="max-width:720px">${htmlCredit()}<p class="muted" style="margin-bottom:0">${T("Assistance, abonnement et code d'activation : écrivez sur WhatsApp au numéro ci-dessus.")}</p></div>` : ""}
  <h3>Langue</h3>
  <div class="card" style="max-width:720px"><div class="bar" style="margin:0">${choixLangues("langue", LANGUE)}</div></div>
  <h3>Liste du laboratoire</h3>
  <div class="card" style="max-width:720px"><p style="margin-top:0">${T("Ajoute les {n} intrants et matériels du laboratoire (biochimie, hormonologie, sérologie, microbiologie, phlébotomie, hématologie) comme articles, avec une quantité de 0. Les articles déjà présents (même nom) ne sont pas ajoutés en double.", { n: LISTE_LABO.length })}</p>
  <button class="pri" data-act="listeLabo">Ajouter la liste du laboratoire</button></div>
  <h3>Sauvegarde</h3>
  <div class="card" style="max-width:720px">
    ${PT && !NUAGE ? `<p style="margin-top:0">${T("Les données sont <b>partagées entre les téléphones de l'établissement</b> et gardées en ligne, chiffrées. Téléchargez quand même une sauvegarde de temps en temps.")}</p>` : NUAGE ? `<p style="margin-top:0">${T("Les données sont enregistrées <b>en ligne</b> : on retrouve les mêmes données sur l'ordinateur et sur le téléphone en ouvrant ce même lien. Téléchargez quand même une sauvegarde de temps en temps.")}</p>`
    : `<p style="margin-top:0">${T("Les données sont enregistrées <b>sur cet appareil uniquement</b> ({n} Ko). Faites une sauvegarde régulière : elle permet aussi de transférer les données d'un ordinateur à un téléphone (ou l'inverse) en ouvrant le fichier avec « Restaurer ».", { n: fmtN(taille / 1024) })}</p>`}
    <div class="bar"><button class="pri" data-act="sauvegarder">Télécharger une sauvegarde</button><button data-act="restaurer">Restaurer une sauvegarde…</button></div>
    <p class="muted">${T("{a} articles · {l} entrées (lots) · {s} sorties · {e} équipements · {u} enregistrements d'actes", { a: D.articles.length, l: D.lots.length, s: D.sorties.length, e: D.equipements.length, u: D.utilisations.length })}</p>
  </div>
  <h3>Installer l'application</h3>
  <div class="card" style="max-width:720px">${estInstallee() ? `<p style="margin-top:0">${T("✓ L'application est installée sur cet appareil.")}</p>` : `<button class="pri" data-act="installer">📲 Installer l'application</button>`}
  ${blocAdresse()}</div>
  <h3>Zone sensible</h3>
  <div class="card" style="max-width:720px"><button class="dan" data-act="toutEffacer">Effacer toutes les données de cet appareil</button></div>`;
};

/* ------------------------------------------------------------------ */
/* Formulaires (boîte de dialogue)                                     */
/* ------------------------------------------------------------------ */
const dlg = $("#dlg"), dlgForm = $("#dlgForm");
let surValider = null, apresOk = null;
function ouvrir(html, valider) {
  dlg.classList.remove("large"); apresOk = null;
  dlgForm.innerHTML = html + `<div class="foot" id="dlgFoot"></div>`;
  traduire(dlgForm);
  surValider = valider;
  if (!dlg.open) dlg.showModal();
  const p = dlgForm.querySelector("input:not([type=hidden]),select,textarea"); if (p) p.focus();
}
function pied(boutons) { $("#dlgFoot").innerHTML = boutons; traduire($("#dlgFoot")); }
function fermer() { if (dlg.open) dlg.close(); surValider = null; if (attenteNuage) appliquerNuage(); }
function lireForm() {
  const o = {}; for (const el of dlgForm.elements) if (el.name) o[el.name] = el.value.trim();
  /* « Autre » service : on garde le nom écrit, qui sera proposé dans les listes la fois suivante */
  if (o.service === "Autre" && o.serviceAutre) o.service = o.serviceAutre.charAt(0).toUpperCase() + o.serviceAutre.slice(1);
  delete o.serviceAutre; return o;
}
function confirmer(msg, ok) {
  ouvrir(`<h3>Confirmation</h3><p>${esc(msg)}</p>`, () => { ok(); return true; });
  pied(`<button type="button" data-act="annuler">Annuler</button><button type="submit" class="dan">Confirmer</button>`);
}
dlgForm.addEventListener("submit", e => {
  e.preventDefault();
  if (!surValider) return fermer();
  const suite = !!(e.submitter && e.submitter.dataset.suite);
  const err = surValider(lireForm());
  if (err === true || err === undefined) { const f = apresOk; apresOk = null; fermer(); sauver(); rendre(); if (f) f(suite); }
  else if (typeof err === "string") { const z = $("#dlgErr"); if (z) { z.textContent = T(err); z.hidden = false; } else toast(err); }
});
dlg.addEventListener("cancel", () => { surValider = null; apresOk = null; });
dlg.addEventListener("close", () => { if (attenteNuage) setTimeout(appliquerNuage, 0); });
const zoneErr = `<div class="info" id="dlgErr" hidden style="background:var(--rouge-bg);color:var(--rouge)"></div>`;
const boutonsStd = (suppr) => `${suppr ? `<button type="button" class="dan" data-act="${suppr}" style="margin-right:auto">Supprimer</button>` : ""}<button type="button" data-act="annuler">Annuler</button><button type="submit" class="pri">Enregistrer</button>`;

/* --- Article --- */
function formArticle(a, preset) {
  const n = !a; a = a || Object.assign({ categorie: "Médicament", unite: "unité(s)" }, preset && preset.code ? { code: preset.code } : {});
  ouvrir(`<h3>${n ? "Nouvel article" : "Modifier l'article"}</h3>${zoneErr}
  <div class="f2"><label><span>Nom de l'article *</span><input name="nom" required value="${esc(a.nom)}" placeholder="ex. Paracétamol 500 mg"></label>
  <label><span>Code-barres / référence</span><span class="avecBtn"><input name="code" value="${esc(a.code)}" autocomplete="off"><button type="button" data-act="scanCode" title="Scanner" aria-label="Scanner">📷</button></span></label>
  <label><span>Catégorie</span><select name="categorie">${opts(CATEGORIES, a.categorie)}</select></label>
  <label><span>Service principal</span>${selService(a.service, true)}</label>
  <label><span>Section (ex. Biochimie, Sérologie…)</span><input name="section" value="${esc(a.section)}" list="sections"></label>
  <label><span>Unité</span><input name="unite" value="${esc(a.unite)}" placeholder="comprimé, flacon, boîte, test…" list="unites"></label>
  <label><span>Seuil minimum (alerte stock bas)</span><input name="seuil" type="number" min="0" step="any" value="${esc(a.seuil ?? "")}"></label>
  ${champPrix("prixAchat", "Prix d'achat habituel (par unité, {u})", a.prixAchat)}
  ${champPrix("prixVente", "Prix de vente (par unité, {u})", a.prixVente)}</div>
  ${(a.codes || []).length ? `<p class="muted">${esc(T("Autres codes-barres : {c}", { c: a.codes.join(", ") }))}</p>` : ""}
  <label><span>Remarques</span><textarea name="notes" rows="2">${esc(a.notes)}</textarea></label>
  <datalist id="unites"><option>comprimé</option><option>gélule</option><option>flacon</option><option>ampoule</option><option>boîte</option><option>test</option><option>kit</option><option>tube</option><option>paire</option><option>pièce</option><option>ml</option><option>kit</option><option>litre</option><option>sachet</option></datalist>
  <datalist id="sections">${[...new Set([...SECTIONS_LABO, ...D.articles.map(x => x.section).filter(Boolean)])].map(x => `<option>${esc(x)}</option>`).join("")}</datalist>`, v => {
    if (!v.nom) return "Le nom de l'article est obligatoire.";
    if (D.articles.some(x => x.id !== a.id && x.nom.toLowerCase() === v.nom.toLowerCase())) return "Un article porte déjà ce nom.";
    const autre = v.code && articleParCode(v.code); if (autre && autre.id !== a.id) return T("Ce code est déjà celui de l'article « {a} ».", { a: autre.nom });
    const o = { nom: v.nom, code: v.code, categorie: v.categorie, service: v.service, section: v.section, unite: v.unite || "unité(s)", seuil: num(v.seuil), notes: v.notes, prixAchat: lirePrix(v.prixAchat), prixVente: lirePrix(v.prixVente) };
    if (n) { const nv = { id: uid(), cree: maintenantISO(), ...o }; D.articles.push(nv); if (preset && preset.ensuite) apresOk = () => preset.ensuite(nv); } else { sansArgent(a); Object.assign(a, o, { modifie: maintenantISO() }); }
    toast(n ? "Article créé." : "Article modifié.");
  });
  pied(boutonsStd(n ? "" : "supprArticle"));
  dlgForm.dataset.id = a.id || "";
}

/* --- Entrée (lot) --- */
function formEntree(l, articleId, preset, depuisScan) {
  if (!D.articles.length) { toast("Créez d'abord un article."); return formArticle(); }
  const n = !l; l = l || Object.assign({ articleId: articleId || "", dateEntree: aujourdhui() }, preset || {});
  const fi = fournisseurParNom(l.fournisseur) || {};
  ouvrir(`<h3>${n ? "Nouvelle entrée de stock" : "Modifier l'entrée"}</h3>${zoneErr}
  <label><span>Article *</span><select name="articleId" id="selArt" required><option value="">— choisir —</option>${D.articles.slice().sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map(a => `<option value="${a.id}"${a.id === l.articleId ? " selected" : ""}>${esc(a.nom)} (${esc(T(a.categorie))})</option>`).join("")}</select></label>
  <div class="f2"><label><span>Numéro de lot *</span><input name="numero" required value="${esc(l.numero)}"></label>
  <label><span>Quantité reçue *</span><input name="qte" type="number" min="0" step="any" required value="${esc(l.qte ?? "")}"></label>
  ${champPrix("prixAchat", "Prix d'achat (par unité, {u})", n && !aPrix(l.prixAchat) ? (article(l.articleId) || {}).prixAchat : l.prixAchat)}
  <div class="info" id="totE" hidden></div>
  <label><span>Date de fabrication</span><input name="fabrication" type="date" max="${aujourdhui()}" value="${esc(l.fabrication)}"></label>
  <label><span>Date d'expiration *</span><input name="expiration" type="date" required value="${esc(l.expiration)}"></label>
  <label><span>Date de réception</span><input name="dateEntree" type="date" value="${esc(l.dateEntree)}"></label>
  <label><span>Fabricant (si connu)</span><input name="fabricant" value="${esc(l.fabricant)}" list="fabr"></label></div>
  <fieldset class="blocFourn"><legend>Fournisseur : d'où vient le produit</legend>
  <div class="f2"><label><span>Nom (pharmacie, dépôt pharmaceutique, fabricant ou établissement)</span><input name="fournisseur" value="${esc(l.fournisseur)}" list="fourn" autocomplete="off"></label>
  <label><span>Type de fournisseur</span><select name="type"><option value="">— choisir —</option>${opts(TYPES_FOURN, fi.type || l.type)}</select></label></div>
  <details id="contactsFourn"><summary>Coordonnées du fournisseur (facultatif)</summary>${champsContact(fi, "f_")}</details></fieldset>
  <label><span>Remarque (bon de livraison…)</span><input name="note" value="${esc(l.note)}"></label>
  ${l.lu ? `<div class="info">${esc(T("Lot et date d'expiration lus sur la boîte : vérifiez-les."))}</div>` : ""}
  <div class="info" id="lotExiste" hidden></div>${n ? "" : traceFiche(l)}
  <datalist id="fourn">${nomsFournisseurs().map(f => `<option>${esc(f)}</option>`).join("")}</datalist>
  <datalist id="fabr">${[...new Set(D.lots.map(x => x.fabricant).filter(Boolean))].map(f => `<option>${esc(f)}</option>`).join("")}</datalist>
  <div class="info" id="apercuExp" hidden></div>`, v => {
    if (!v.articleId) return "Choisissez l'article.";
    if (!v.numero) return "Le numéro de lot est obligatoire.";
    if (!v.expiration) return "La date d'expiration est obligatoire.";
    if (v.fabrication && v.fabrication > aujourdhui()) return "La date de fabrication ne peut pas être dans le futur.";
    if (v.fabrication && v.fabrication >= v.expiration) return "La date de fabrication doit être avant la date d'expiration.";
    if (num(v.qte) <= 0) return "La quantité doit être supérieure à 0.";
    if (!n && num(v.qte) < sortiDuLot(l.id)) return T("Impossible : {n} unités de ce lot sont déjà sorties.", { n: fmtN(sortiDuLot(l.id)) });
    if (!n && v.articleId !== l.articleId && sortiDuLot(l.id) > 0) return "Ce lot a déjà des sorties : l'article ne peut plus être changé.";
    if (!aPrix(lirePrix(v.prixAchat))) return "Le prix d'achat est obligatoire (écrivez 0 pour un don gratuit).";
    const errC = verifierContact(v, "f_"); if (errC) return errC;
    const o = { articleId: v.articleId, numero: v.numero, fabrication: v.fabrication, expiration: v.expiration, qte: num(v.qte), dateEntree: v.dateEntree || aujourdhui(), fournisseur: v.fournisseur, fabricant: v.fabricant, note: v.note, prixAchat: lirePrix(v.prixAchat) };
    if (aPrix(o.prixAchat)) { const ar = article(v.articleId); if (ar) ar.prixAchat = o.prixAchat; }
    if (n) D.lots.push({ id: uid(), cree: maintenantISO(), ...o }); else { sansArgent(l); Object.assign(l, o, { modifie: maintenantISO() }); }
    if (v.fournisseur) enregistrerFournisseur(v.fournisseur, { type: v.type, tel: v.f_tel, whatsapp: v.f_whatsapp, site: v.f_site, email: v.f_email, adresse: v.f_adresse });
    toast(n ? "Entrée enregistrée." : "Entrée modifiée.");
    if (depuisScan) {
      /* Même livraison : le fournisseur, la date et la remarque restent remplis pour la boîte suivante */
      scanMem = { fournisseur: v.fournisseur, dateEntree: v.dateEntree, note: v.note, fabricant: "" };
      apresOk = suite => { if (suite) ouvrirScan("entree"); };
    }
    if (n && preset && typeof preset.ensuite === "function") apresOk = () => preset.ensuite();
  });
  pied(depuisScan ? `<button type="button" data-act="annuler">Annuler</button><button type="submit" data-suite="1">Enregistrer et scanner le suivant</button><button type="submit" class="pri">Enregistrer</button>` : boutonsStd(n ? "" : "supprEntree"));
  dlgForm.dataset.id = l.id || "";
  const maj = () => { const e = dlgForm.elements.expiration.value, z = $("#apercuExp"); if (!e) { z.hidden = true; return; } const s = statut(e); z.hidden = false; z.innerHTML = esc(T("Couleur de ce lot :")) + " " + pastille(s); };
  dlgForm.elements.expiration.addEventListener("input", maj); maj();
  /* Fournisseur déjà connu : son type et ses coordonnées se remplissent */
  const el = dlgForm.elements, fin = el.fournisseur;
  fin.addEventListener("change", () => {
    const f = fournisseurParNom(fin.value); if (!f) return;
    if (f.type) el.type.value = f.type;
    for (const k of CHAMPS_CONTACT) if (el["f_" + k]) el["f_" + k].value = f[k] || "";
  });
  const lotEx = () => {
    const z = $("#lotExiste"), num0 = el.numero.value.trim(), aid = el.articleId.value;
    const x = num0 && aid ? D.lots.find(y => y.id !== l.id && y.articleId === aid && memeNom(y.numero, num0)) : null;
    z.hidden = !x; if (x) z.textContent = T("Ce lot existe déjà (reçu le {d}, quantité {n}). Cette entrée sera ajoutée en plus.", { d: fmtD(x.dateEntree), n: fmtN(num(x.qte)) });
  };
  el.numero.addEventListener("input", lotEx); el.articleId.addEventListener("change", lotEx); lotEx();
  /* Prix d'achat : repris de l'article, montant total calculé */
  const totE = () => { const z = $("#totE"), p = lirePrix(el.prixAchat.value), q = num(el.qte.value); z.hidden = !(aPrix(p) && q > 0); if (!z.hidden) z.textContent = T("Montant total : {m}", { m: fmtPrix(p * q) }); };
  el.articleId.addEventListener("change", () => { const ar = article(el.articleId.value); if (ar && aPrix(ar.prixAchat) && !el.prixAchat.value) el.prixAchat.value = ar.prixAchat; totE(); });
  el.qte.addEventListener("input", totE); el.prixAchat.addEventListener("input", totE); totE();
}

/* --- Sortie --- */
function formSortie(s, preset, depuisScan) {
  if (!D.lots.length) { toast("Aucun stock : enregistrez d'abord une entrée."); return formEntree(); }
  const n = !s; s = s || Object.assign({ motif: "vente", date: aujourdhui() }, preset || {});
  ouvrir(`<h3>${n ? "Nouvelle sortie de stock" : "Modifier la sortie"}</h3>${zoneErr}
  <label><span>Article *</span><select name="articleId" id="selArtS" required><option value="">— choisir —</option>${D.articles.filter(a => stockArticle(a.id) > 0 || a.id === s.articleId).sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map(a => `<option value="${a.id}"${a.id === s.articleId ? " selected" : ""}>${esc(a.nom)} — ${fmtN(stockArticle(a.id))} ${esc(a.unite)} ${esc(T("en stock"))}</option>`).join("")}</select></label>
  <label><span>Lot * (le plus proche de la péremption est proposé en premier)</span><select name="lotId" id="selLot" required></select></label>
  <div class="f2"><label><span>Quantité *</span><input name="qte" type="number" min="0" step="any" required value="${esc(s.qte ?? "")}"></label>
  ${champPrix("prixVente", "Prix de vente (par unité, {u})", n && !aPrix(s.prixVente) && MOTIFS_PRIX.has(s.motif || "vente") ? (article(s.articleId) || {}).prixVente : s.prixVente)}
  <label><span>Motif</span><select name="motif" id="selMotif">${MOTIFS_SAISIE.map(([k, v]) => `<option value="${k}"${k === s.motif ? " selected" : ""}>${v}</option>`).join("")}</select></label>
  <label><span>Date</span><input name="date" type="date" value="${esc(s.date)}"></label>
  <label><span>Service demandeur</span>${selService(s.service, true)}</label>
  <label><span>Patient / bénéficiaire</span><input name="beneficiaire" value="${esc(s.beneficiaire)}"></label></div>
  <div class="info" id="totS"></div><div class="info" id="montantS" hidden></div>${n ? "" : traceFiche(s)}`, v => {
    if (!v.articleId) return "Choisissez l'article.";
    if (!v.lotId) return "Choisissez le lot.";
    const q = num(v.qte); if (q <= 0) return "La quantité doit être supérieure à 0.";
    if (MOTIFS_PRIX.has(v.motif) && !aPrix(lirePrix(v.prixVente))) return "Le prix de vente est obligatoire (écrivez 0 si c'est gratuit).";
    const l = lot(v.lotId), dispo = resteLot(l, s.id);
    if (q > dispo + 1e-9) return T("Quantité insuffisante dans ce lot : il reste {n}.", { n: fmtN(dispo) });
    const o = { articleId: v.articleId, lotId: v.lotId, qte: q, motif: v.motif, date: v.date || aujourdhui(), service: v.service, beneficiaire: v.beneficiaire, prixVente: lirePrix(v.prixVente) };
    /* Le dernier prix de vente devient le prix habituel ; les sorties passées gardent leur prix */
    if (MOTIFS_PRIX.has(v.motif) && aPrix(o.prixVente)) { const ar = article(v.articleId); if (ar) ar.prixVente = o.prixVente; }
    if (n) D.sorties.push({ id: uid(), cree: maintenantISO(), ...o }); else { sansArgent(s); Object.assign(s, o, { modifie: maintenantISO() }); }
    const st = statut(l.expiration);
    toast(st.c === "x" ? "Sortie enregistrée — attention : ce lot est périmé !" : n ? "Sortie enregistrée." : "Sortie modifiée.");
    const nouvelle = n ? D.sorties[D.sorties.length - 1] : null;
    apresOk = suite => { if (suite && depuisScan) return ouvrirScan("sortie"); if (nouvelle && MOTIFS_PRIX.has(nouvelle.motif)) ouvrirFacture(modeleFactureSortie(nouvelle)); };
  });
  pied(depuisScan ? `<button type="button" data-act="annuler">Annuler</button><button type="submit" data-suite="1">Enregistrer et scanner le suivant</button><button type="submit" class="pri">Enregistrer</button>` : boutonsStd(n ? "" : "supprSortie"));
  dlgForm.dataset.id = s.id || "";
  const selA = $("#selArtS"), selL = $("#selLot");
  const remplirLots = (garder) => {
    const a = article(selA.value);
    const ls = a ? lotsDe(a.id).map(l => ({ l, r: resteLot(l, s.id), st: statut(l.expiration) })).filter(x => x.r > 0 || x.l.id === s.lotId).sort((x, y) => x.st.j - y.st.j) : [];
    selL.innerHTML = ls.length ? ls.map(x => `<option value="${x.l.id}"${x.l.id === (garder || s.lotId) ? " selected" : ""}>${esc(T("Lot {l} — exp. {d} — reste {n}", { l: x.l.numero + (x.l.fabrication ? " — " + T("fab. {d}", { d: fmtD(x.l.fabrication) }) : ""), d: fmtD(x.l.expiration), n: fmtN(x.r) }))}${x.st.c === "x" ? " — " + esc(T("PÉRIMÉ")) : x.st.c === "r" ? " — " + esc(T("expire bientôt")) : ""}</option>`).join("") : `<option value="">${esc(T("Aucun lot disponible"))}</option>`;
    total();
  };
  const total = () => {
    const a = article(selA.value), l = lot(selL.value), z = $("#totS");
    if (!a) { z.textContent = T("Choisissez un article."); return; }
    z.innerHTML = l ? `${esc(T("Lot {l} :", { l: l.numero }))} ${pastille(statut(l.expiration))}` : esc(T("Aucun lot disponible"));
  };
  selA.addEventListener("change", () => remplirLots());
  selL.addEventListener("change", total);
  remplirLots(s.lotId);
  /* Prix de vente : repris de l'article, montant total calculé */
  const el = dlgForm.elements;
  const montant = () => { const z = $("#montantS"), p = lirePrix(el.prixVente.value), q = num(el.qte.value); z.hidden = !(aPrix(p) && q > 0); if (!z.hidden) z.textContent = T("Montant total : {m}", { m: fmtPrix(p * q) }); };
  selA.addEventListener("change", () => { const ar = article(selA.value); if (ar && aPrix(ar.prixVente) && MOTIFS_PRIX.has(el.motif.value)) el.prixVente.value = ar.prixVente; montant(); });
  el.motif.addEventListener("change", () => { const ar = article(selA.value); if (ar && aPrix(ar.prixVente) && MOTIFS_PRIX.has(el.motif.value) && !el.prixVente.value) el.prixVente.value = ar.prixVente; montant(); });
  el.qte.addEventListener("input", montant); el.prixVente.addEventListener("input", montant); montant();
}

/* --- Équipement --- */
function formEquip(e) {
  const n = !e; e = e || { type: "Appareil", service: "Laboratoire", etat: "Bon état", quantite: 1, dateAchat: aujourdhui() };
  ouvrir(`<h3>${n ? "Nouvel appareil / équipement / instrument" : "Modifier l'équipement"}</h3>${zoneErr}
  <div class="f2"><label><span>Nom *</span><input name="nom" required value="${esc(e.nom)}" placeholder="ex. Fauteuil dentaire, Microscope, Échographe…"></label>
  <label><span>Type</span><select name="type">${opts(TYPES_EQ, e.type)}</select></label>
  <label><span>Service</span>${selService(e.service)}</label>
  <label><span>État</span><select name="etat">${opts(ETATS, e.etat)}</select></label>
  <label><span>Marque / modèle</span><input name="marque" value="${esc(e.marque)}"></label>
  <label><span>Numéro de série</span><input name="serie" value="${esc(e.serie)}"></label>
  <label><span>Quantité</span><input name="quantite" type="number" min="1" step="1" value="${esc(e.quantite)}"></label>
  <label><span>Date d'achat</span><input name="dateAchat" type="date" value="${esc(e.dateAchat)}"></label>
  <label><span>Fournisseur</span><input name="fournisseur" value="${esc(e.fournisseur)}"></label>
  <label><span>Prochaine maintenance</span><input name="maintenance" type="date" value="${esc(e.maintenance)}"></label>
  ${champPrix("prixAchat", "Prix d'achat (par unité, {u})", e.prixAchat)}
  ${champPrix("prixActe", "Prix d'un acte ou examen ({u})", e.prixActe)}</div>
  <label><span>Remarques</span><textarea name="notes" rows="2">${esc(e.notes)}</textarea></label>`, v => {
    if (!v.nom) return "Le nom est obligatoire.";
    const o = { nom: v.nom, type: v.type, service: v.service, etat: v.etat, marque: v.marque, serie: v.serie, quantite: Math.max(1, Math.round(num(v.quantite)) || 1), dateAchat: v.dateAchat, fournisseur: v.fournisseur, maintenance: v.maintenance, notes: v.notes, prixAchat: lirePrix(v.prixAchat), prixActe: lirePrix(v.prixActe) };
    if (n) D.equipements.push({ id: uid(), cree: maintenantISO(), ...o }); else { sansArgent(e); Object.assign(e, o, { modifie: maintenantISO() }); }
    toast(n ? "Équipement enregistré." : "Équipement modifié.");
  });
  pied(boutonsStd(n ? "" : "supprEquip"));
  dlgForm.dataset.id = e.id || "";
}

/* --- Actes réalisés avec un équipement --- */
function formUtil(u, eqId) {
  if (!D.equipements.length) { toast("Enregistrez d'abord un équipement."); return formEquip(); }
  const n = !u; u = u || { equipementId: eqId || "", date: aujourdhui(), actes: 1 };
  ouvrir(`<h3>${n ? "Enregistrer des actes / examens" : "Modifier l'enregistrement"}</h3>${zoneErr}
  <p class="muted" style="margin-top:0">Ex. : 5 échographies réalisées aujourd'hui avec l'échographe, 12 analyses sur l'automate…</p>
  <label><span>Équipement *</span><select name="equipementId" id="selEq">${D.equipements.map(e => `<option value="${e.id}"${e.id === u.equipementId ? " selected" : ""}>${esc(e.nom)} (${esc(T(e.service))})</option>`).join("")}</select></label>
  <div class="f2"><label><span>Date</span><input name="date" type="date" value="${esc(u.date)}"></label>
  <label><span>Nombre d'actes *</span><input name="actes" type="number" min="0" step="1" value="${esc(u.actes)}"></label>
  <label><span>Patient / remarque</span><input name="patient" value="${esc(u.patient)}"></label>
  ${champPrix("prixActe", "Prix d'un acte ou examen ({u})", n && !aPrix(u.prixActe) ? (D.equipements.find(e => e.id === u.equipementId) || D.equipements[0] || {}).prixActe : u.prixActe)}</div>`, v => {
    if (num(v.actes) <= 0) return "Indiquez au moins 1 acte.";
    const o = { equipementId: v.equipementId, date: v.date || aujourdhui(), actes: num(v.actes), patient: v.patient, prixActe: lirePrix(v.prixActe) };
    if (n) D.utilisations.push({ id: uid(), cree: maintenantISO(), ...o }); else { sansArgent(u); Object.assign(u, o, { modifie: maintenantISO() }); }
    toast("Actes enregistrés.");
  });
  pied(boutonsStd(n ? "" : "supprUtil"));
  dlgForm.dataset.id = u.id || "";
  const sq = $("#selEq"); if (sq) sq.addEventListener("change", () => { const e = D.equipements.find(x => x.id === sq.value); if (e && aPrix(e.prixActe)) dlgForm.elements.prixActe.value = e.prixActe; });
}

function histEquip(e) {
  const us = D.utilisations.filter(u => u.equipementId === e.id).sort((a, b) => b.date.localeCompare(a.date));
  const b = bilanEquip(e);
  ouvrir(`<h3>${esc(e.nom)}</h3><p class="muted" style="margin-top:0"><span>${esc(e.type)}</span> · <span>${esc(e.service)}</span>${e.marque ? " · " + esc(e.marque) : ""}${e.serie ? " · S/N " + esc(e.serie) : ""}${e.maintenance ? " · " + esc(T("prochaine maintenance {d}", { d: fmtD(e.maintenance) })) : ""}</p>
  <div class="grid"><div class="card kpi p"><div class="v">${fmtN(b.actes)}</div><div class="l">actes réalisés</div></div><div class="card kpi"><div class="v">${fmtN(num(e.quantite) || 1)}</div><div class="l">quantité</div></div></div>
  <h3>Historique des actes</h3>
  ${us.length ? `<div class="tw"><table><thead><tr><th>Date</th><th class="n">Actes</th><th></th></tr></thead><tbody>${us.map(u => `<tr><td>${fmtD(u.date)}${quand(u, u.date) ? `<div class="muted">${esc(quand(u, u.date))}</div>` : ""}${u.patient ? `<div class="muted">${esc(u.patient)}</div>` : ""}</td><td class="n">${fmtN(num(u.actes))}${aPrix(u.prixActe) ? `<div class="muted">${esc(T("total {m}", { m: fmtPrix(u.prixActe * num(u.actes)) }))}</div>` : ""}</td><td class="acts"><button type="button" class="sm" data-act="factureActe" data-id="${u.id}">🧾 ${esc(T("Facture"))}</button><button type="button" class="sm" data-act="editUtil" data-id="${u.id}">Modifier</button></td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">Aucun acte enregistré.</p>`}`, () => true);
  pied(`<button type="button" data-act="utilEquip" data-id="${e.id}">+ Actes</button><button type="submit" class="pri">Fermer</button>`);
}

function ficheArticle(a) {
  const ls = lotsDe(a.id).map(l => ({ l, a, reste: resteLot(l), s: statut(l.expiration) })).sort((x, y) => x.s.j - y.s.j);
  const b = bilanArticle(a);
  ouvrir(`<h3>${esc(a.nom)}</h3><p class="muted" style="margin-top:0"><span>${esc(a.categorie)}</span>${a.service ? ` · <span>${esc(a.service)}</span>` : ""}</p>
  ${aPrix(a.prixAchat) || aPrix(a.prixVente) ? `<p class="muted">${esc(T("Prix actuels : achat {a}, vente {v}. Chaque entrée et sortie garde le prix du jour où elle a été faite.", { a: fmtPrix(a.prixAchat), v: fmtPrix(a.prixVente) }))}</p>` : ""}
  <div class="grid"><div class="card kpi"><div class="v">${fmtN(b.stock)}</div><div class="l">${esc(a.unite)} ${esc(T("en stock"))}</div></div><div class="card kpi"><div class="v">${fmtN(b.qEnt)}</div><div class="l">reçu au total</div></div><div class="card kpi p"><div class="v">${fmtN(b.qSor)}</div><div class="l">sorti au total</div></div></div>
  <h3>Lots</h3>${legende()}
  ${ls.length ? `<div class="tw"><table><thead><tr><th>Lot</th><th>Fabrication</th><th>Expiration</th><th class="n">Reçu</th><th class="n">Prix d'achat</th><th class="n">Reste</th></tr></thead><tbody>${ls.map(x => `<tr class="l${x.reste > 0 ? x.s.c : "n"}"><td>${esc(x.l.numero)}<div class="muted">${esc(T("reçu le {d}", { d: fmtD(x.l.dateEntree) }))}</div></td><td>${x.l.fabrication ? fmtD(x.l.fabrication) : "—"}</td><td>${x.reste > 0 ? pastille(x.s) : `<span class="pill n">Épuisé</span>`}<div class="muted">${fmtD(x.l.expiration)}</div></td><td class="n">${fmtN(num(x.l.qte))}</td><td class="n">${fmtPrix(x.l.prixAchat)}</td><td class="n">${fmtN(x.reste)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">Aucun lot reçu.</p>`}`, () => true);
  pied(`<button type="button" data-act="entreeArt" data-id="${a.id}">+ Entrée</button>${b.stock > 0 ? `<button type="button" data-act="sortieArt" data-id="${a.id}">− Sortie</button>` : ""}<button type="submit" class="pri">Fermer</button>`);
}

/* ------------------------------------------------------------------ */
/* Réquisitions                                                        */
/* ------------------------------------------------------------------ */
const sansAccent = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
let imprimerApres = false;
const requisition = id => D.requisitions.find(r => r.id === id);
function numeroReq(date) {
  const y = String(date || aujourdhui()).slice(0, 4);
  let max = 0; for (const r of D.requisitions) { const m = /^REQ-(\d{4})-(\d+)$/.exec(r.numero || ""); if (m && m[1] === y) max = Math.max(max, +m[2]); }
  return `REQ-${y}-${String(max + 1).padStart(3, "0")}`;
}
const nomFichierReq = r => `requisition_${r.numero}`;
VUES.requisitions = () => {
  const L = [...D.requisitions].sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.numero || "").localeCompare(a.numero || ""));
  return `<h2>Réquisitions</h2>
  <p class="sub">Demandez des articles : choisissez-les dans la liste de l'application et/ou ajoutez-en d'autres. Ensuite, téléchargez la réquisition en Word (modifiable) ou en PDF, ou imprimez-la.</p>
  <div class="bar noprint"><button class="pri" data-act="nouvelleReq">+ Nouvelle réquisition</button></div>
  ${L.length ? `<div class="tw"><table class="stack"><thead><tr><th>N°</th><th>Date</th><th>Service</th><th>Demandeur</th><th class="n">Articles</th><th>Actions</th></tr></thead><tbody>
  ${L.map(r => `<tr><td><b>${esc(r.numero)}</b></td><td>${fmtD(r.date)}${quand(r, r.date) ? `<div class="muted">${esc(quand(r, r.date))}</div>` : ""}</td><td>${esc(T(r.service || ""))}</td><td>${esc(r.demandeur || "—")}</td><td class="n">${r.lignes.length}</td>
  <td class="acts"><button class="sm" data-act="reqWord" data-id="${r.id}">📄 Word</button><button class="sm" data-act="reqPdf" data-id="${r.id}">📕 PDF</button><button class="sm" data-act="reqImprimer" data-id="${r.id}">🖨 Imprimer</button><button class="sm" data-act="editReq" data-id="${r.id}">Modifier</button></td></tr>`).join("")}
  </tbody></table></div>` : `<div class="card empty">Aucune réquisition pour l'instant.</div>`}`;
};
const ligneLibre = (l = {}) => `<div class="reqLibre"><input class="lN" placeholder="${esc(T("Nom de l'article"))}" aria-label="${esc(T("Nom de l'article"))}" value="${esc(l.nom)}"><input class="lU" placeholder="${esc(T("Unité"))}" aria-label="${esc(T("Unité"))}" value="${esc(l.unite)}"><input class="lQ" type="number" min="0" step="any" inputmode="decimal" placeholder="${esc(T("Qté"))}" aria-label="${esc(T("Quantité demandée"))}" value="${esc(l.qte)}"><input class="lO" placeholder="${esc(T("Observation"))}" aria-label="${esc(T("Observation"))}" value="${esc(l.obs)}"><button type="button" class="sm" data-act="reqSupprLigne" aria-label="${esc(T("Retirer"))}" title="${esc(T("Retirer"))}">✕</button></div>`;
function formReq(r, preset) {
  const n = !r;
  r = r || preset || { date: aujourdhui(), service: "Laboratoire", dest: T("Pharmacie / Magasin"), lignes: [] };
  const deApp = new Map(r.lignes.filter(l => l.articleId && article(l.articleId)).map(l => [l.articleId, l]));
  const libres = r.lignes.filter(l => !(l.articleId && article(l.articleId)));
  const grp = a => a.section || a.categorie || "";
  const arts = [...D.articles].sort((a, b) => grp(a).localeCompare(grp(b)) || a.nom.localeCompare(b.nom));
  const groupes = [...new Set(arts.map(grp))].filter(Boolean);
  ouvrir(`<h3>${n ? "Nouvelle réquisition" : esc(T("Modifier la réquisition {n}", { n: r.numero }))}</h3>${zoneErr}
  <div class="f2"><label><span>Date *</span><input name="date" type="date" value="${esc(r.date)}"></label>
  <label><span>Service demandeur</span>${selService(r.service)}</label>
  <label><span>Demandeur (nom)</span><input name="demandeur" value="${esc(r.demandeur)}"></label>
  <label><span>Adressée à</span><input name="dest" value="${esc(r.dest)}"></label></div>
  <h4 style="margin:6px 0">${T("1. Articles de l'application")} <span class="muted" id="reqCompte"></span></h4>
  ${arts.length ? `<p class="muted" style="margin:0 0 6px">${T("Cochez l'article et écrivez la quantité demandée.")}</p>
  <div class="reqFiltre"><input type="search" id="reqCherche" placeholder="${esc(T("Rechercher un article…"))}" aria-label="${esc(T("Rechercher un article…"))}"><select id="reqSec" aria-label="${esc(T("Section"))}"><option value="">${esc(T("Toutes les sections"))}</option>${groupes.map(g => `<option value="${esc(g)}">${esc(T(g))}</option>`).join("")}</select></div>
  <div class="reqListe">${arts.map(a => { const l = deApp.get(a.id); return `<div class="reqArt${l ? " on" : ""}" data-q="${esc(sansAccent(a.nom + " " + (a.code || "") + " " + grp(a) + " " + T(grp(a))))}" data-s="${esc(grp(a))}"><label><input type="checkbox" class="reqC" data-id="${a.id}"${l ? " checked" : ""}><span><b>${esc(a.nom)}</b><small>${esc(T(grp(a)))} · ${esc(T("Stock : {q} {u}", { q: fmtN(stockArticle(a.id)), u: a.unite || "" }))}</small></span></label><input type="number" class="reqQ" min="0" step="any" inputmode="decimal" value="${l ? esc(l.qte) : ""}" placeholder="${esc(T("Qté"))}" aria-label="${esc(T("Quantité demandée"))} : ${esc(a.nom)}"></div>`; }).join("")}</div>`
    : `<p class="muted">${T("Aucun article dans l'application : ajoutez les articles ci-dessous.")}</p>`}
  <h4 style="margin:14px 0 6px">${T("2. Autres articles (pas encore dans l'application)")}</h4>
  <div id="reqLibres">${(libres.length || arts.length ? libres : [{}]).map(ligneLibre).join("")}</div>
  <button type="button" class="sm" data-act="reqLigne">+ Ajouter un autre article</button>
  <label style="margin-top:12px"><span>Observation</span><textarea name="obs" rows="2">${esc(r.obs)}</textarea></label>`, v => {
    const lignes = [];
    for (const row of dlgForm.querySelectorAll(".reqArt")) {
      const c = row.querySelector(".reqC"); if (!c.checked) continue;
      const a = article(c.dataset.id), q = num(row.querySelector(".reqQ").value);
      if (q <= 0) return T("Indiquez la quantité demandée pour « {a} ».", { a: a.nom });
      lignes.push({ articleId: a.id, nom: a.nom, unite: a.unite || "", stock: stockArticle(a.id), qte: q, obs: (deApp.get(a.id) || {}).obs || "" });
    }
    for (const row of dlgForm.querySelectorAll(".reqLibre")) {
      const g = k => row.querySelector(k).value.trim();
      const nom = g(".lN"), u = g(".lU"), o = g(".lO"), q = num(g(".lQ"));
      if (!nom && !u && !o && !g(".lQ")) continue;
      if (!nom) return "Écrivez le nom de chaque article ajouté.";
      if (q <= 0) return T("Indiquez la quantité demandée pour « {a} ».", { a: nom });
      lignes.push({ nom, unite: u, qte: q, obs: o, stock: null });
    }
    const imp = imprimerApres; imprimerApres = false;
    if (!lignes.length) return "Choisissez au moins un article ou ajoutez-en un.";
    if (!v.date) return "La date est obligatoire.";
    const o = { date: v.date, service: v.service, demandeur: v.demandeur, dest: v.dest, obs: v.obs, lignes };
    let rr = r;
    if (n) { rr = { id: uid(), cree: maintenantISO(), numero: numeroReq(v.date), ...o }; D.requisitions.push(rr); } else Object.assign(r, o, { modifie: maintenantISO() });
    if (imp) setTimeout(() => imprimerReq(rr), 80);
    toast(n ? "Réquisition enregistrée. Téléchargez-la en Word ou en PDF, ou imprimez-la." : "Réquisition modifiée.");
    if (onglet !== "requisitions") setTimeout(() => aller("requisitions"), 0);
  });
  pied(boutonsStd(n ? "" : "supprReq").replace('<button type="submit" class="pri">', '<button type="button" data-act="reqEnregImprimer">🖨 Imprimer</button><button type="submit" class="pri">'));
  dlgForm.dataset.id = r.id || "";
  dlg.classList.add("large");
  majCompteReq();
}
function filtrerReq() {
  const q = sansAccent($("#reqCherche")?.value).trim(), s = $("#reqSec")?.value || "";
  for (const r of dlgForm.querySelectorAll(".reqArt")) r.hidden = !!((q && !r.dataset.q.includes(q)) || (s && r.dataset.s !== s));
}
function majCompteReq() {
  const k = dlgForm.querySelectorAll(".reqC:checked").length, z = $("#reqCompte");
  if (z) z.textContent = k ? T("({n} choisi(s))", { n: k }) : "";
  for (const r of dlgForm.querySelectorAll(".reqArt")) r.classList.toggle("on", r.querySelector(".reqC").checked);
}
dlgForm.addEventListener("input", e => {
  const t = e.target;
  if (t.id === "reqCherche" || t.id === "reqSec") return filtrerReq();
  if (t.classList.contains("reqQ")) { t.closest(".reqArt").querySelector(".reqC").checked = num(t.value) > 0; majCompteReq(); }
  if (t.classList.contains("reqC")) { majCompteReq(); const q = t.closest(".reqArt").querySelector(".reqQ"); if (t.checked && !num(q.value)) q.focus(); }
});
dlgForm.addEventListener("change", e => {
  if (e.target.name === "service") {
    const z = e.target.parentNode.querySelector(".serviceAutre"); if (!z) return;
    z.hidden = e.target.value !== "Autre"; if (!z.hidden) z.querySelector("input").focus();
    return;
  }
  if (e.target.name !== "formule") return;
  const f = formulesActuelles()[+e.target.value] || {};
  for (const u of dlgForm.querySelectorAll(".ussd")) u.textContent = codeUssd(u.dataset.t, u.dataset.c, f);
  for (const a of dlgForm.querySelectorAll("a.payer")) a.href = lienTel(codeUssd(a.dataset.t, a.dataset.c, f));
});
dlgForm.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "reqCherche") e.preventDefault(); });

/* Logo de l'établissement (clinique, hôpital, centre de santé) envoyé dans Réglages.
   Sans logo, les documents et l'en-tête montrent seulement le nom de l'établissement.
   Préparé en JPEG (fond blanc) pour Word et PDF. */
let LOGO_DOC = null; // { bin: chaîne binaire JPEG, u8, w, h }
function preparerLogoDoc() {
  LOGO_DOC = null;
  const src = logoEtab(); if (!src) return;
  const im = new Image();
  im.onload = () => {
    try {
      const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0);
      const bin = atob(c.toDataURL("image/jpeg", 0.92).split(",")[1]), u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      LOGO_DOC = { bin, u8, w: c.width, h: c.height };
    } catch (e) { LOGO_DOC = null; }
  };
  im.src = src;
}
preparerLogoDoc();
const LOGO_H_PT = 62; // hauteur du logo sur les documents (points)

/* Contenu commun du document (Word, PDF, impression), dans la langue choisie */
function reqModele(r) {
  return {
    clinique: D.reglages.clinique || CLINIQUE_DEFAUT,
    titre: T("RÉQUISITION D'ARTICLES"), numero: T("N° {n}", { n: r.numero }),
    infos: [[T("Date"), dateHeure(r.date, r)], [T("Service demandeur"), T(r.service || "")], [T("Demandeur"), r.demandeur || ""], [T("Adressée à"), r.dest || ""]],
    entetes: [T("N°"), T("Article"), T("Unité"), T("Stock actuel"), T("Quantité demandée"), T("Quantité accordée"), T("Observation")],
    lignes: r.lignes.map((l, i) => [String(i + 1), l.nom, l.unite || "", l.stock == null ? "—" : fmtN(l.stock), fmtN(num(l.qte)), "", l.obs || ""]),
    obsTitre: T("Observation"), obs: r.obs || "",
    signatures: [T("Demandé par"), T("Approuvé par"), T("Reçu par")], champsSig: [T("Nom :"), T("Signature :"), T("Date :")],
    edite: editeLe(), titreDoc: `${T("Réquisition")} ${r.numero}`,
  };
}
const ALIGN_REQ = ["center", "left", "left", "right", "right", "right", "left"];

/* --- Impression --- */
function htmlReq(m) {
  if (!m.edite) m.edite = editeLe();
  const A = m.align || ALIGN_REQ, al = i => ` style="text-align:${A[i]}"`;
  return `<div class="docReq">${logoEtab() ? `<img class="dq-logo" src="${esc(logoEtab())}" alt="">` : ""}<div class="dq-cl">${esc(m.clinique)}</div><div class="dq-t">${esc(m.titre)}</div><div class="dq-n">${esc(m.numero)}</div>
  <div class="dq-i">${m.infos.map(([a, b]) => `<div><b>${esc(a)} :</b> ${esc(b)}</div>`).join("")}</div>
  <table><thead><tr>${m.entetes.map((h, i) => `<th${al(i)}>${esc(h)}</th>`).join("")}</tr></thead>
  <tbody>${m.lignes.map(l => `<tr>${l.map((c, i) => `<td${al(i)}>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
  ${m.obs ? `<p><b>${esc(m.obsTitre)} :</b> ${esc(m.obs)}</p>` : ""}
  ${m.notes ? m.notes.map(t => `<p style="font-size:9pt">${esc(t)}</p>`).join("") : ""}
  <div class="dq-s" style="grid-template-columns:repeat(${m.signatures.length},1fr)">${m.signatures.map(s => `<div><b>${esc(s)}</b>${m.champsSig.map(c => `<p>${esc(c)}</p>`).join("")}</div>`).join("")}</div>
  <div class="dq-e">${esc(m.edite)}</div></div>`;
}
function imprimerReq(r) { imprimerModele(reqModele(r)); }
function imprimerModele(m) {
  const z = $("#impression"); z.innerHTML = htmlReq(m);
  document.body.classList.add("imprReq");
  const fin = () => { document.body.classList.remove("imprReq"); z.innerHTML = ""; window.removeEventListener("afterprint", fin); };
  window.addEventListener("afterprint", fin);
  window.print();
}

/* --- Word (.docx) : petit fichier ZIP fabriqué ici, sans bibliothèque --- */
const TABLE_CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u) { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = TABLE_CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function assembler(parts) { const u = new Uint8Array(parts.reduce((t, p) => t + p.length, 0)); let o = 0; for (const p of parts) { u.set(p, o); o += p.length; } return u; }
function zipper(fichiers) {
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  const d = new Date(), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(), tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  for (const [nom, txt] of fichiers) {
    const n = enc.encode(nom), data = typeof txt === "string" ? enc.encode(txt) : txt, crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true);
    h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, n.length, true);
    parts.push(new Uint8Array(h.buffer), n, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(12, tm, true); c.setUint16(14, dt, true);
    c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, n.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), n);
    off += 30 + n.length + data.length;
  }
  const taille = central.reduce((t, p) => t + p.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, fichiers.length, true); e.setUint16(10, fichiers.length, true); e.setUint32(12, taille, true); e.setUint32(16, off, true);
  return assembler([...parts, ...central, new Uint8Array(e.buffer)]);
}
function docxReq(m) {
  if (!m.edite) m.edite = editeLe();
  const x = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const run = (t, o = {}) => String(t ?? "").split("\n").map(p => `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${o.b ? "<w:b/>" : ""}${o.c ? `<w:color w:val="${o.c}"/>` : ""}<w:sz w:val="${o.sz || 20}"/></w:rPr><w:t xml:space="preserve">${x(p)}</w:t></w:r>`).join("<w:r><w:br/></w:r>");
  const para = (runs, o = {}) => `<w:p><w:pPr>${o.bord ? `<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="1450A3"/></w:pBdr>` : ""}<w:spacing w:before="${o.av || 0}" w:after="${o.ap ?? 80}"/>${o.jc ? `<w:jc w:val="${o.jc}"/>` : ""}</w:pPr>${runs}</w:p>`;
  const bords = v => `<w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map(b => `<w:${b} w:val="${v}" w:sz="4" w:space="0" w:color="555555"/>`).join("")}</w:tblBorders>`;
  const table = (W, lignes) => `<w:tbl><w:tblPr><w:tblW w:w="${W.reduce((a, b) => a + b)}" w:type="dxa"/>${bords("single")}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:left w:w="70" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${W.map(w => `<w:gridCol w:w="${w}"/>`).join("")}</w:tblGrid>${lignes}</w:tbl>`;
  const cell = (t, w, o = {}) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${o.fond ? `<w:shd w:val="clear" w:color="auto" w:fill="E6F2F3"/>` : ""}</w:tcPr>${para(run(t, { b: o.b, sz: o.sz || 18 }), { jc: o.jc, ap: o.ap ?? 0 })}</w:tc>`;
  const W = m.W ? m.W.map(v => Math.round(v * 9900)) : [500, 3000, 1000, 1000, 1150, 1150, 2100], A = m.align || ALIGN_REQ, SW = Math.floor(9900 / m.signatures.length);
  const jc = i => A[i] === "right" ? "right" : A[i] === "center" ? "center" : "left";
  const L = LOGO_DOC, cy = LOGO_H_PT * 12700, cx = L ? Math.round(cy * L.w / L.h) : 0;
  const logo = L ? `<w:p><w:pPr><w:spacing w:before="0" w:after="60"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="1" name="Logo"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="logo.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>` : "";
  const corps = [
    logo,
    para(run(m.clinique, { b: true, sz: 30, c: "1450A3" }), { jc: "center", bord: true, ap: 200 }),
    para(run(m.titre, { b: true, sz: 28 }), { jc: "center", ap: 40 }),
    para(run(m.numero, { sz: 22 }), { jc: "center", ap: 200 }),
    ...m.infos.map(([a, b]) => para(run(a + " : ", { b: true, sz: 21 }) + run(b, { sz: 21 }), { ap: 60 })),
    para("", { ap: 80 }),
    table(W, `<w:tr><w:trPr><w:tblHeader/></w:trPr>${m.entetes.map((h, i) => cell(h, W[i], { b: true, fond: true, jc: jc(i) })).join("")}</w:tr>`
      + m.lignes.map(l => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${l.map((c, i) => cell(c, W[i], { jc: jc(i) })).join("")}</w:tr>`).join("")),
    m.obs ? para(run(m.obsTitre + " : ", { b: true, sz: 21 }) + run(m.obs, { sz: 21 }), { av: 200 }) : "",
    ...(m.notes || []).map((t, i) => para(run(t, { sz: 17 }), { av: i ? 0 : 160, ap: 40 })),
    para("", { ap: 200 }),
    table(m.signatures.map(() => SW), `<w:tr><w:trPr><w:cantSplit/></w:trPr>${m.signatures.map(s => `<w:tc><w:tcPr><w:tcW w:w="${SW}" w:type="dxa"/></w:tcPr>${para(run(s, { b: true }), { ap: 160 })}${m.champsSig.map(c => para(run(c), { ap: 280 })).join("")}</w:tc>`).join("")}</w:tr>`),
    para(run(m.edite, { sz: 16, c: "555555" }), { av: 160 }),
  ].join("");
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${corps}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  return zipper([
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
    ["docProps/core.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${x(m.titreDoc)}</dc:title><dc:creator>${x(m.clinique)}</dc:creator></cp:coreProperties>`],
    ["word/document.xml", doc],
    ...(L ? [["word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdLogo" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo.jpg"/></Relationships>`], ["word/media/logo.jpg", L.u8]] : []),
  ]);
}

/* --- PDF : écrit ici, polices Helvetica standard --- */
const LARG_N = "278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,350,556,350,222,556,333,1000,556,556,333,1000,667,333,1000,350,611,350,350,222,222,333,333,350,556,1000,333,1000,500,333,944,350,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500".split(",").map(Number), LARG_G = "278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,350,556,350,278,556,500,1000,556,556,333,1000,667,333,1000,350,611,350,350,278,278,500,500,350,556,1000,333,1000,556,333,944,350,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556".split(",").map(Number);
const WINANSI = { "€": 128, "‚": 130, "ƒ": 131, "„": 132, "…": 133, "†": 134, "‡": 135, "ˆ": 136, "‰": 137, "Š": 138, "‹": 139, "Œ": 140, "Ž": 142, "‘": 145, "’": 146, "“": 147, "”": 148, "•": 149, "–": 150, "—": 151, "˜": 152, "™": 153, "š": 154, "›": 155, "œ": 156, "ž": 158, "Ÿ": 159 };
/* Lettres du lingala, du bambara et du wolof absentes des polices de base du PDF */
const LETTRES_PDF = { "ɛ": "e", "Ɛ": "E", "ɔ": "o", "Ɔ": "O", "ɲ": "ny", "Ɲ": "Ny", "ŋ": "ng", "Ŋ": "Ng" };
/* Le PDF fabriqué ici ne sait écrire que l'alphabet latin : en hindi et en chinois, il est fait en français
   (l'impression et le fichier Word gardent la langue choisie). */
const LANGUES_NON_LATINES = new Set(["hi", "zh"]);
function pourPdf(f) {
  if (!LANGUES_NON_LATINES.has(LANGUE)) return f();
  const l = LANGUE; LANGUE = "fr";
  try { return f(); } finally { LANGUE = l; toast(T("Le PDF est en français. Pour garder votre langue, utilisez Word ou Imprimer.")); }
}
function ansi(s) {
  let o = "";
  for (const ch of String(s ?? "")) {
    let c = ch.codePointAt(0);
    const tr = LETTRES_PDF[ch]; if (tr) { o += tr; continue; }
    if (c === 0x202f || c === 0xa0 || c === 9) c = 32; else if (c === 0x2212) c = 45; else if (WINANSI[ch]) c = WINANSI[ch]; else if (c > 255 || c < 32 || (c >= 127 && c < 160)) c = 63;
    o += String.fromCharCode(c);
  }
  return o;
}
function largeur(s, g, t) { let w = 0; for (let i = 0; i < s.length; i++) w += (g ? LARG_G : LARG_N)[s.charCodeAt(i) - 32] || 556; return w * t / 1000; }
function couper(texte, g, t, max) {
  const out = [];
  for (const par of String(texte ?? "").split("\n")) {
    let ligne = "";
    for (let mot of ansi(par).split(" ")) {
      const essai = ligne ? ligne + " " + mot : mot;
      if (largeur(essai, g, t) <= max) { ligne = essai; continue; }
      if (ligne) out.push(ligne);
      while (largeur(mot, g, t) > max && mot.length > 1) { let k = mot.length; while (k > 1 && largeur(mot.slice(0, k), g, t) > max) k--; out.push(mot.slice(0, k)); mot = mot.slice(k); }
      ligne = mot;
    }
    out.push(ligne);
  }
  return out;
}
const chainePdf = s => "(" + s.replace(/[\\()]/g, "\\$&").replace(/[\x80-\xff]/g, c => "\\" + c.charCodeAt(0).toString(8).padStart(3, "0")) + ")";
function pdfReq(m) {
  if (!m.edite) m.edite = editeLe();
  const PW = 595.28, PH = 841.89, MG = 40, LW = PW - 2 * MG, pages = [];
  let ops, y;
  const page = () => { ops = []; pages.push(ops); y = PH - MG; };
  const f = v => v.toFixed(2);
  const ecrire = (s, x, yy, t, g) => ops.push(`BT /${g ? "F2" : "F1"} ${t} Tf ${f(x)} ${f(yy)} Td ${chainePdf(s)} Tj ET`);
  const centre = (s, yy, t, g) => { for (const l of couper(s, g, t, LW)) { ecrire(l, MG + (LW - largeur(l, g, t)) / 2, yy, t, g); yy -= t * 1.25; } return yy; };
  page();
  const L = LOGO_DOC;
  if (L) { const lh = LOGO_H_PT, lw = lh * L.w / L.h; ops.push(`q ${f(lw)} 0 0 ${f(lh)} ${f((PW - lw) / 2)} ${f(y - lh)} cm /Im1 Do Q`); y -= lh + 4; }
  ops.push("0.078 0.314 0.639 rg"); y = centre(m.clinique, y - 14, 15, true); ops.push("0 g");
  ops.push(`0.078 0.314 0.639 RG 1.5 w ${f(MG)} ${f(y + 6)} m ${f(PW - MG)} ${f(y + 6)} l S 0 G 0.5 w`);
  y = centre(m.titre, y - 18, 14, true);
  y = centre(m.numero, y + 2, 11, false) - 10;
  for (let i = 0; i < m.infos.length; i += 2) {
    for (let j = 0; j < 2; j++) {
      const it = m.infos[i + j]; if (!it) continue;
      const x = MG + j * LW / 2, lab = ansi(it[0] + " : "), lw = largeur(lab, true, 10);
      ecrire(lab, x, y, 10, true); ecrire(couper(it[1], false, 10, LW / 2 - lw - 10)[0] || "", x + lw, y, 10, false);
    }
    y -= 16;
  }
  y -= 6;
  const W = (m.W || [0.05, 0.29, 0.10, 0.10, 0.12, 0.12, 0.22]).map(v => v * LW), A = m.align || ALIGN_REQ, TT = 9, HL = 11.5, PAD = 4;
  const rangee = (cells, g) => {
    const ls = cells.map((c, i) => couper(c, g, TT, W[i] - 2 * PAD)), h = Math.max(...ls.map(l => l.length)) * HL + 2 * PAD;
    if (y - h < MG + 24) { page(); if (!g) rangee(m.entetes, true); }
    if (g) ops.push(`0.902 0.949 0.953 rg ${f(MG)} ${f(y - h)} ${f(LW)} ${f(h)} re f 0 g`);
    let x = MG;
    cells.forEach((c, i) => {
      ops.push(`${f(x)} ${f(y - h)} ${f(W[i])} ${f(h)} re S`);
      ls[i].forEach((l, k) => { const lw = largeur(l, g, TT); ecrire(l, A[i] === "right" ? x + W[i] - PAD - lw : A[i] === "center" ? x + (W[i] - lw) / 2 : x + PAD, y - PAD - (k + 1) * HL + 2.8, TT, g); });
      x += W[i];
    });
    y -= h;
  };
  rangee(m.entetes, true);
  m.lignes.forEach(l => rangee(l, false));
  if (m.obs) {
    y -= 18; const lab = ansi(m.obsTitre + " : ");
    const ls = couper(m.obs, false, 10, LW - largeur(lab, true, 10));
    if (y - ls.length * 13 < MG + 24) { page(); y -= 10; }
    ecrire(lab, MG, y, 10, true); ls.forEach((l, k) => ecrire(l, MG + largeur(lab, true, 10), y - k * 13, 10, false)); y -= (ls.length - 1) * 13;
  }
  for (const t of m.notes || []) for (const l of couper(t, false, 8.5, LW)) { y -= 12; if (y < MG + 30) { page(); y -= 10; } ecrire(l, MG, y, 8.5, false); }
  y -= 22;
  if (y - 100 < MG + 20) page();
  const bw = LW / m.signatures.length;
  m.signatures.forEach((s, i) => {
    const x = MG + i * bw;
    ops.push(`${f(x)} ${f(y - 100)} ${f(bw)} 100 re S`);
    ecrire(couper(s, true, 10, bw - 10)[0], x + 6, y - 15, 10, true);
    m.champsSig.forEach((c, k) => ecrire(couper(c, false, 9.5, bw - 10)[0], x + 6, y - 40 - k * 24, 9.5, false));
  });
  pages.forEach((p, i) => {
    ops = p;
    ecrire(ansi(m.edite), MG, 24, 8, false);
    const pg = ansi(T("Page {i} / {n}", { i: i + 1, n: pages.length }));
    ecrire(pg, PW - MG - largeur(pg, false, 8), 24, 8, false);
  });
  const objs = [];
  objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objs[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  objs[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
  objs[5] = `<< /Title ${chainePdf(ansi(m.titreDoc))} /Author ${chainePdf(ansi(m.clinique))} /Producer (APSA Clinique) >>`;
  const kids = [], imId = 6 + 2 * pages.length;
  if (L) objs[imId] = `<< /Type /XObject /Subtype /Image /Width ${L.w} /Height ${L.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${L.bin.length} >>\nstream\n${L.bin}\nendstream`;
  pages.forEach((p, i) => {
    const pid = 6 + 2 * i, cid = pid + 1, s = p.join("\n");
    kids.push(pid + " 0 R");
    objs[pid] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${L ? ` /XObject << /Im1 ${imId} 0 R >>` : ""} >> /Contents ${cid} 0 R >>`;
    objs[cid] = `<< /Length ${s.length} >>\nstream\n${s}\nendstream`;
  });
  objs[2] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${pages.length} >>`;
  let out = "%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"; const pos = [];
  for (let i = 1; i < objs.length; i++) { pos[i] = out.length; out += `${i} 0 obj\n${objs[i]}\nendobj\n`; }
  const xref = out.length;
  out += `xref\n0 ${objs.length}\n0000000000 65535 f \n` + pos.slice(1).map(o => String(o).padStart(10, "0") + " 00000 n \n").join("") + `trailer\n<< /Size ${objs.length} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  const u = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255;
  return u;
}

/* ------------------------------------------------------------------ */
/* Rapports : consommation, entrées, bilan, réquisition proposée       */
/* ------------------------------------------------------------------ */
/* « Consommation » = ce qui a été utilisé (délivré au patient + usage interne).
   Les périmés, pertes et retours sont comptés à part. */
const CONSO = new Set(["vente", "interne"]);
const PERIODES = [["s", "Semaine"], ["m", "Mois"], ["t", "Trimestre"], ["a", "Année"]];
const TYPES_RAP = [["conso", "📉 Consommation"], ["entrees", "📥 Entrées reçues"], ["bilan", "⚖️ Entrées et sorties"], ["prop", "📝 Réquisition mensuelle proposée"], ["sigl", "🏛 Rapport mensuel (ministère)"]].filter(([k]) => !(INTERNATIONAL && k === "sigl")); /* le rapport SIGL est celui du ministère de la Santé de la RDC */
const isoJ = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
function nomMois(d) {
  if (LANGUE === "rw") return `${RW_MOIS[d.getMonth()]} ${d.getFullYear()}`;
  const t = enLocale(l => d.toLocaleDateString(l, { month: "long", year: "numeric" }));
  return t.charAt(0).toUpperCase() + t.slice(1);
}
/* Début, fin et nom d'une période ; o = décalage (0 = en cours, -1 = précédente…) */
function periode(k, o) {
  const t = dateLocale(aujourdhui()); let d, f, lib;
  if (k === "s") { d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - (t.getDay() + 6) % 7 + 7 * o); f = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 6); }
  else if (k === "m") { d = new Date(t.getFullYear(), t.getMonth() + o, 1); f = new Date(d.getFullYear(), d.getMonth() + 1, 0); }
  else if (k === "t") { d = new Date(t.getFullYear(), Math.floor(t.getMonth() / 3) * 3 + 3 * o, 1); f = new Date(d.getFullYear(), d.getMonth() + 3, 0); }
  else { d = new Date(t.getFullYear() + o, 0, 1); f = new Date(d.getFullYear(), 11, 31); }
  const D1 = isoJ(d), F1 = isoJ(f);
  if (k === "s") lib = T("Semaine du {d} au {f}", { d: fmtD(D1), f: fmtD(F1) });
  else if (k === "m") lib = nomMois(d);
  else if (k === "t") lib = T("Trimestre {n} de {a}", { n: d.getMonth() / 3 + 1, a: d.getFullYear() }) + ` (${fmtD(D1)} – ${fmtD(F1)})`;
  else lib = T("Année {a}", { a: d.getFullYear() });
  return { d: D1, f: F1, lib };
}
const dansPer = (x, p) => !!x && x >= p.d && x <= p.f;
const svNom = s => s || "Non précisé";
const parNom = (a, b) => a.localeCompare(b, "fr");
/* Stock à une date (au début du jour) : entré avant − sorti avant */
function stockAvant(aid, date) {
  const e = D.lots.filter(l => l.articleId === aid && (l.dateEntree || "") < date).reduce((t, l) => t + num(l.qte), 0);
  const s = D.sorties.filter(x => x.articleId === aid && (x.date || "") < date).reduce((t, x) => t + num(x.qte), 0);
  return e - s;
}
/* Stock encore utilisable aujourd'hui (lots non périmés) */
const stockUtilisable = aid => lotsDe(aid).filter(l => statut(l.expiration).c !== "x").reduce((t, l) => t + Math.max(0, resteLot(l)), 0);

function rapConso(p, sv) {
  const g = new Map();
  for (const s of D.sorties) {
    const a = article(s.articleId); if (!a || !dansPer(s.date, p) || (sv && s.service !== sv)) continue;
    const k = svNom(s.service) + "|" + a.id;
    const o = g.get(k) || g.set(k, { sv: svNom(s.service), a, c: 0, p: 0, n: 0 }).get(k);
    if (CONSO.has(s.motif)) o.c += num(s.qte); else o.p += num(s.qte);
    o.n++;
  }
  return [...g.values()].sort((x, y) => parNom(T(x.sv), T(y.sv)) || parNom(x.a.nom, y.a.nom));
}
function rapEntrees(p, fo) {
  const g = new Map();
  for (const l of D.lots) {
    const a = article(l.articleId), f = l.fournisseur || "Non précisé";
    if (!a || !dansPer(l.dateEntree, p) || (fo && f !== fo)) continue;
    const k = f + "|" + a.id;
    const o = g.get(k) || g.set(k, { f, a, q: 0, n: 0 }).get(k);
    o.q += num(l.qte); o.n++;
  }
  return [...g.values()].sort((x, y) => parNom(x.f, y.f) || parNom(x.a.nom, y.a.nom));
}
function rapBilan(p) {
  const fin = isoJ(new Date(dateLocale(p.f).getTime() + 86400000));
  return D.articles.map(a => {
    const deb = stockAvant(a.id, p.d), ent = D.lots.filter(l => l.articleId === a.id && dansPer(l.dateEntree, p)).reduce((t, l) => t + num(l.qte), 0);
    const so = D.sorties.filter(s => s.articleId === a.id && dansPer(s.date, p));
    const c = so.filter(s => CONSO.has(s.motif)).reduce((t, s) => t + num(s.qte), 0), au = so.filter(s => !CONSO.has(s.motif)).reduce((t, s) => t + num(s.qte), 0);
    return { a, deb, ent, c, au, fin: stockAvant(a.id, fin) };
  }).filter(x => x.deb || x.ent || x.c || x.au || x.fin).sort((x, y) => parNom(x.a.nom, y.a.nom));
}
/* Rapport synthèse mensuel de gestion des médicaments (SIGL FOSA, ministère de la Santé, RDC) :
   C stock début du mois, D entrées, E consommé, F perdu / ajustement, G = C + D − E − F, H jours de rupture.
   Le formulaire va au BCZS au plus tard le 5 du mois suivant ; la zone le saisit dans le DHIS2. */
function joursRupture(aid, p) {
  const fin = p.f < aujourdhui() ? p.f : aujourdhui(); if (fin < p.d) return 0;
  const ev = new Map();
  for (const l of D.lots) if (l.articleId === aid && dansPer(l.dateEntree, p)) ev.set(l.dateEntree, (ev.get(l.dateEntree) || 0) + num(l.qte));
  for (const x of D.sorties) if (x.articleId === aid && dansPer(x.date, p)) ev.set(x.date, (ev.get(x.date) || 0) - num(x.qte));
  let st = stockAvant(aid, p.d), n = 0;
  for (let d = dateLocale(p.d); isoJ(d) <= fin; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) { st += ev.get(isoJ(d)) || 0; if (st <= 1e-9) n++; }
  return n;
}
function rapSigl(p) {
  return rapBilan(p).map(x => {
    const so = D.sorties.filter(s => s.articleId === x.a.id && dansPer(s.date, p) && !CONSO.has(s.motif)), g = new Map();
    for (const s of so) g.set(s.motif, (g.get(s.motif) || 0) + num(s.qte));
    const h = joursRupture(x.a.id, p);
    const obs = [...g].map(([m, q]) => `${T(MOTIFS[m] || m)} : ${fmtN(q)}`);
    return { ...x, sdu: x.deb + x.ent - x.c - x.au, h, obs: obs.join(" ; ") };
  });
}
const siglInfos = () => D.reglages.sigl || {};
/* Réquisition proposée : consommation des 3 mois complets précédents.
   Pour toute la clinique (commande au dépôt), le stock utilisable est déduit. */
function rapProp(sv, couv) {
  const M = [-3, -2, -1].map(o => periode("m", o));
  const L = [];
  for (const a of D.articles) {
    const c = M.map(p => D.sorties.filter(s => s.articleId === a.id && CONSO.has(s.motif) && dansPer(s.date, p) && (!sv || s.service === sv)).reduce((t, s) => t + num(s.qte), 0));
    const moy = (c[0] + c[1] + c[2]) / 3; if (!moy) continue;
    const st = stockUtilisable(a.id), q = Math.max(0, Math.ceil(moy * couv - (sv ? 0 : st) - 1e-9));
    L.push({ a, c, moy, st, q });
  }
  return { M, L: L.sort((x, y) => parNom(x.a.nom, y.a.nom)) };
}
function etatRap() {
  if (INTERNATIONAL && filtres.rapT === "sigl") filtres.rapT = "conso";
  return { t: filtres.rapT || "conso", k: filtres.rapK || "m", o: +filtres.rapO || 0, sv: filtres.rapSv || "", fo: filtres.rapF || "", psv: filtres.rapPSv || "", couv: num(filtres.rapCouv) || 1 };
}
/* Un même modèle sert à l'écran, au Word, au PDF, à l'impression et à Excel */
function rapModele() {
  const e = etatRap(), p = periode(e.k, e.o), u = a => T(a.unite || "");
  const base = {
    clinique: D.reglages.clinique || CLINIQUE_DEFAUT, numero: p.lib, obsTitre: T("Observation"), obs: "", notes: [],
    signatures: [T("Établi par"), T("Vérifié par")], champsSig: [T("Nom :"), T("Signature :"), T("Date :")],
    edite: editeLe(), p,
  };
  if (e.t === "conso") {
    const L = rapConso(p, e.sv);
    return Object.assign(base, {
      titre: T("RAPPORT DE CONSOMMATION"), colArt: 1, vide: "Aucune sortie pendant cette période.", L,
      infos: [[T("Période"), p.lib], [T("Service"), e.sv ? T(e.sv) : T("Tous les services")]],
      entetes: [T("Service"), T("Article"), T("Unité"), T("Quantité consommée"), T("Périmés, pertes, retours, écarts"), T("Nombre de sorties")],
      align: ["left", "left", "left", "right", "right", "right"], W: [0.16, 0.30, 0.12, 0.14, 0.16, 0.12],
      lignes: L.map(x => [T(x.sv), x.a.nom, u(x.a), fmtN(x.c), x.p ? fmtN(x.p) : "—", String(x.n)]),
      notes: [T("Consommation = délivré au patient + usage interne. Les périmés, pertes, retours au fournisseur et écarts d'inventaire sont comptés à part.")],
      fichier: `rapport_consommation_${p.d}_${p.f}`,
    });
  }
  if (e.t === "entrees") {
    const L = rapEntrees(p, e.fo);
    return Object.assign(base, {
      titre: T("RAPPORT DES ENTRÉES (ARTICLES REÇUS)"), colArt: 1, vide: "Aucune entrée pendant cette période.", L,
      infos: [[T("Période"), p.lib], [T("Fournisseur / dépôt"), e.fo ? T(e.fo) : T("Tous les fournisseurs")]],
      entetes: [T("Fournisseur / dépôt"), T("Article"), T("Unité"), T("Quantité reçue"), T("Nombre de livraisons (lots)")],
      align: ["left", "left", "left", "right", "right"], W: [0.22, 0.32, 0.12, 0.15, 0.19],
      lignes: L.map(x => [T(x.f), x.a.nom, u(x.a), fmtN(x.q), String(x.n)]),
      fichier: `rapport_entrees_${p.d}_${p.f}`,
    });
  }
  if (e.t === "bilan") {
    const L = rapBilan(p);
    return Object.assign(base, {
      titre: T("BILAN DES ENTRÉES ET DES SORTIES"), colArt: 0, vide: "Aucun mouvement pendant cette période.", L,
      infos: [[T("Période"), p.lib], [T("Articles"), String(L.length)]],
      entetes: [T("Article"), T("Unité"), T("Stock au début"), T("Entrées"), T("Consommé"), T("Périmés, pertes, retours, écarts"), T("Stock à la fin")],
      align: ["left", "left", "right", "right", "right", "right", "right"], W: [0.28, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12],
      lignes: L.map(x => [x.a.nom, u(x.a), fmtN(x.deb), fmtN(x.ent), fmtN(x.c), x.au ? fmtN(x.au) : "—", fmtN(x.fin)]),
      notes: [T("Stock à la fin = stock au début + entrées − consommé − périmés, pertes, retours et écarts d'inventaire (un surplus trouvé à l'inventaire est compté en moins).")],
      fichier: `bilan_entrees_sorties_${p.d}_${p.f}`,
    });
  }
  if (e.t === "sigl") {
    const L = rapSigl(p), si = siglInfos();
    return Object.assign(base, {
      clinique: enteteFacture().nom, titre: T("RAPPORT SYNTHÈSE MENSUEL DE GESTION DES MÉDICAMENTS"), colArt: 1, vide: "Aucun mouvement pendant cette période.", L,
      infos: [[T("Formation sanitaire"), enteteFacture().nom], ...(si.province ? [[T("Province"), si.province]] : []), ...(si.zone ? [[T("Zone de santé"), si.zone]] : []), ...(si.aire ? [[T("Aire de santé"), si.aire]] : []), ...(si.code ? [[T("Code de la formation sanitaire"), si.code]] : []), [T("Mois"), p.lib]],
      entetes: [T("N°"), T("Désignation"), T("Stock début du mois (C)"), T("Entrées du mois (D)"), T("Quantité consommée (E)"), T("Quantité perdue / ajustement (F)"), T("Stock disponible utilisable (G)"), T("Jours de rupture (H)"), T("Observations")],
      align: ["center", "left", "right", "right", "right", "right", "right", "right", "left"], W: [0.05, 0.22, 0.09, 0.09, 0.09, 0.1, 0.1, 0.08, 0.18],
      lignes: L.map((x, i) => [String(i + 1), `${x.a.nom}${x.a.unite ? " (" + T(x.a.unite) + ")" : ""}`, fmtN(x.deb), fmtN(x.ent), fmtN(x.c), fmtN(x.au), fmtN(x.sdu), String(x.h), x.obs]),
      notes: [T("G = C + D − E − F. Vérifiez que G est égal au stock compté à l'inventaire."), T("Consommé = délivré au patient + usage interne. Perdu / ajustement = périmés, pertes, retours et écarts d'inventaire."), T("À remettre au Bureau central de la zone de santé (BCZS) au plus tard le 5 du mois suivant. La zone saisit ces données dans le DHIS2 (SIGL FOSA).")],
      signatures: [T("Responsable de la pharmacie"), T("Titulaire ou médecin directeur")],
      fichier: `rapport_mensuel_SIGL_${p.d.slice(0, 7)}`,
    });
  }
  const { M, L } = rapProp(e.psv, e.couv);
  const per = `${M[0].lib} – ${M[2].lib}`;
  return Object.assign(base, {
    titre: T("RÉQUISITION MENSUELLE PROPOSÉE"), colArt: 0, numero: T("Calculée le {d}", { d: fmtD(aujourdhui()) }), vide: "Aucune consommation enregistrée pendant les 3 derniers mois.", L, M, per,
    infos: [[T("Pour"), e.psv ? T(e.psv) : T("Toute la clinique (commande au dépôt)")], [T("Basée sur"), per], [T("À couvrir"), T("{n} mois", { n: fmtN(e.couv) })]],
    entetes: [T("Article"), T("Unité"), ...M.map(x => x.d.slice(5, 7) + "/" + x.d.slice(0, 4)), T("Moyenne par mois"), T("Stock utilisable"), T("Quantité proposée")],
    align: ["left", "left", "right", "right", "right", "right", "right", "right"], W: [0.24, 0.12, 0.09, 0.09, 0.09, 0.12, 0.12, 0.13],
    lignes: L.map(x => [x.a.nom, u(x.a), fmtN(x.c[0]), fmtN(x.c[1]), fmtN(x.c[2]), fmtN(x.moy), fmtN(x.st), x.q ? fmtN(x.q) : T("Stock suffisant")]),
    notes: [e.psv ? T("Quantité proposée = moyenne mensuelle × mois à couvrir (le stock est gardé à la pharmacie / au magasin).") : T("Quantité proposée = moyenne mensuelle × mois à couvrir − stock utilisable (lots non périmés).")],
    fichier: `requisition_proposee_${aujourdhui()}`,
  });
}
function tableModele(m) {
  return `<div class="tw"><table class="stack rap"><thead><tr>${m.entetes.map((h, i) => `<th${m.align[i] === "right" ? ' class="n"' : ""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>
  ${m.lignes.map(l => `<tr>${l.map((c, i) => `<td${m.align[i] === "right" ? ' class="n"' : ""} data-l="${esc(m.entetes[i])}">${i === m.colArt ? `<b>${esc(c)}</b>` : esc(c)}</td>`).join("")}</tr>`).join("")}
  </tbody></table></div>`;
}
VUES.rapports = () => {
  const e = etatRap(), m = rapModele();
  const bt = (act, id, txt, on) => `<button class="sm${on ? " pri" : ""}" data-act="${act}" data-id="${id}">${esc(T(txt))}</button>`;
  const fourn = [...new Set(D.lots.map(l => l.fournisseur || "Non précisé"))].sort(parNom);
  let resume = "";
  if (e.t === "conso" && !e.sv && m.L.length) {
    const g = new Map(); for (const x of m.L) { const o = g.get(x.sv) || g.set(x.sv, { n: 0, a: 0 }).get(x.sv); o.n += x.n; o.a++; }
    resume = `<h3>${esc(T("Résumé par service"))}</h3><div class="grid">${[...g].map(([s, o]) => `<button class="card kpi rapSv" data-act="rapVoirSv" data-id="${esc(s === "Non précisé" ? "" : s)}"><div class="v">${o.n}</div><div class="l">${esc(T(s))} · ${esc(T("{n} sorties, {a} articles", { n: o.n, a: o.a }))}</div></button>`).join("")}</div>`;
  }
  return `<h2>Rapports</h2>
  <p class="sub">Calculés automatiquement à partir des entrées et des sorties enregistrées. Choisissez le rapport, puis la période.</p>
  <div class="bar noprint rapTypes">${TYPES_RAP.map(([k, t]) => bt("rapType", k, t, e.t === k)).join("")}</div>
  ${e.t !== "prop" ? `<div class="bar noprint">${PERIODES.map(([k, t]) => bt("rapPer", k, t, e.k === k)).join("")}
    <span class="rapNav"><button class="sm" data-act="rapNav" data-id="-1" aria-label="${esc(T("Période précédente"))}" title="${esc(T("Période précédente"))}">◀</button><b>${esc(m.p.lib)}</b><button class="sm" data-act="rapNav" data-id="1" aria-label="${esc(T("Période suivante"))}" title="${esc(T("Période suivante"))}">▶</button>${e.o ? `<button class="sm" data-act="rapNav" data-id="0">${esc(T("Période en cours"))}</button>` : ""}</span></div>` : ""}
  <div class="bar noprint">
  ${e.t === "conso" ? `<select data-f="rapSv" aria-label="Service" style="width:auto"><option value="">${esc(T("Tous les services"))}</option>${servicesListe().map(s => `<option value="${esc(s)}"${s === e.sv ? " selected" : ""}>${esc(T(s))}</option>`).join("")}</select>` : ""}
  ${e.t === "entrees" ? `<select data-f="rapF" aria-label="${esc(T("Fournisseur / dépôt"))}" style="width:auto"><option value="">${esc(T("Tous les fournisseurs"))}</option>${fourn.map(f => `<option value="${esc(f)}"${f === e.fo ? " selected" : ""}>${esc(T(f))}</option>`).join("")}</select>` : ""}
  ${e.t === "prop" ? `<label class="inl"><span>Pour</span><select data-f="rapPSv" style="width:auto"><option value="">${esc(T("Toute la clinique (commande au dépôt)"))}</option>${servicesListe().map(s => `<option value="${esc(s)}"${s === e.psv ? " selected" : ""}>${esc(T(s))}</option>`).join("")}</select></label>
    <label class="inl"><span>À couvrir</span><select data-f="rapCouv" style="width:auto">${[1, 1.5, 2, 3].map(v => `<option value="${v}"${v === e.couv ? " selected" : ""}>${esc(T("{n} mois", { n: fmtN(v) }))}</option>`).join("")}</select></label>` : ""}
  <span class="grow"></span>
  ${e.t === "prop" && m.L.some(x => x.q) ? `<button class="pri" data-act="rapCreerReq">📝 Créer la réquisition</button>` : ""}
  ${e.t === "sigl" ? `<button data-act="siglInfos">🏛 ${esc(T("Province, zone et aire de santé"))}</button>` : ""}
  ${m.L.length ? `<button data-act="rapExcel">Excel</button><button data-act="rapWord">📄 Word</button><button data-act="rapPdf">📕 PDF</button><button data-act="rapImprimer">🖨 Imprimer</button>` : ""}</div>
  ${e.t === "prop" ? `<div class="card info" style="margin-bottom:12px">${esc(T("Basée sur la consommation de {p}.", { p: m.per }))} ${esc(m.notes[0])}</div>` : ""}
  ${e.t === "sigl" ? `<div class="card info" style="margin-bottom:12px">${esc(T("Mêmes colonnes que le formulaire du ministère (SIGL FOSA). L'application prépare le rapport ; c'est vous qui le vérifiez, le signez et le remettez à la zone de santé."))}</div>` : ""}
  ${resume}
  ${e.t === "conso" && !e.sv && m.L.length ? `<h3>${esc(T("Détail par service et par article"))}</h3>` : ""}
  ${m.L.length ? tableModele(m) : `<div class="card empty">${esc(T(m.vide))}</div>`}
  ${m.L.length && e.t !== "prop" ? m.notes.map(t => `<p class="muted">${esc(t)}</p>`).join("") : ""}`;
};
function rapCsv(m) { return csv([[m.titre], [m.numero], ...m.infos.map(([a, b]) => [a, b]), [], m.entetes, ...m.lignes, [], ...m.notes.map(t => [t]), [m.edite || editeLe()]]); }
/* Ouvre le formulaire de réquisition déjà rempli avec les quantités proposées */
function creerReqProposee() {
  const e = etatRap(), { M, L } = rapProp(e.psv, e.couv), per = `${M[0].lib} – ${M[2].lib}`;
  const lignes = L.filter(x => x.q > 0).map(x => ({ articleId: x.a.id, nom: x.a.nom, unite: x.a.unite || "", qte: x.q, obs: T("Moyenne : {m} / mois", { m: fmtN(x.moy) }) }));
  if (!lignes.length) return toast("Le stock suffit : aucune quantité à demander.");
  formReq(null, { date: aujourdhui(), service: e.psv || "Pharmacie", dest: e.psv ? T("Pharmacie / Magasin") : T("Dépôt pharmaceutique"), lignes, obs: T("Proposition calculée sur la consommation de {p} ({n} mois à couvrir).", { p: per, n: fmtN(e.couv) }) });
}

/* ------------------------------------------------------------------ */
/* Exports                                                             */
/* ------------------------------------------------------------------ */
function telecharger(nom, contenu, type) {
  if (DL) {
    DL.save({ filename: nom, data: contenu }).catch(e => { if (e && e.code !== "declined") toast(T("Téléchargement impossible ici ({c}).", { c: e.code || "erreur" })); });
    return;
  }
  const blob = new Blob([contenu], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function csv(lignes) {
  const c = v => { const s = typeof v === "number" ? String(v).replace(".", ",") : String(v ?? ""); return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return "﻿" + lignes.map(l => l.map(c).join(";")).join("\r\n");
}
function exporter(quoi) {
  const d = aujourdhui(); let L;
  if (quoi === "articles") L = [["Article", "Code", "Catégorie", "Service", "Section", "Unité", "Stock", "Seuil", "Péremption la plus proche", "Remarques", "Prix d'achat unitaire", "Prix de vente unitaire", "Monnaie"],
    ...D.articles.map(a => { const p = pireStatut(a.id); return [a.nom, a.code, a.categorie, a.service, a.section, a.unite, stockArticle(a.id), num(a.seuil), p ? p.t : "", a.notes, aPrix(a.prixAchat) ? a.prixAchat : "", aPrix(a.prixVente) ? a.prixVente : "", devise()]; })];
  else if (quoi === "entrees") L = [["Date réception", "Article", "N° lot", "Date de fabrication", "Expiration", "Statut", "Quantité", "Reste", "Fournisseur", "Type de fournisseur", "Téléphone", "Numéro WhatsApp", "Adresse e-mail", "Site web", "Fabricant", "Remarque", "Prix d'achat unitaire", "Montant", "Monnaie"],
    ...D.lots.map(l => { const a = article(l.articleId) || {}, f = fournisseurParNom(l.fournisseur) || {}; return [l.dateEntree, a.nom, l.numero, l.fabrication, l.expiration, statut(l.expiration).t, num(l.qte), resteLot(l), l.fournisseur, f.type ? T(f.type) : "", f.tel, f.whatsapp, f.email, f.site, l.fabricant, l.note, aPrix(l.prixAchat) ? l.prixAchat : "", aPrix(l.prixAchat) ? Math.round(l.prixAchat * num(l.qte) * 100) / 100 : "", devise()]; })];
  else if (quoi === "ventes") L = [["Date", "Heure", "N° de reçu", "Patient ou client", "Téléphone", "Articles", "Montant", "Montant reçu", "Mode de paiement", "Monnaie", "État", "Assurance ou mutuelle", "N° d'adhérent", "Part assurance", "Part patient", "Payé par l'assurance"],
    ...(D.ventes || []).map(v => [v.date, v.heure, v.numero, v.patient, v.tel, v.lignes.map(l => `${l.nom} × ${l.qte}`).join(" ; "), v.total, aPrix(v.recu) ? v.recu : "", T(v.mode), devise(), v.annule ? T("Annulé") : "", v.assureurNom || "", v.adherent || "", v.assureurId ? v.partAssurance : "", partPatient(v), v.assurancePayee ? fmtD(v.assurancePayeeLe) : ""])];
  else if (quoi === "sorties") L = [["Date", "Article", "N° lot", "Fabrication lot", "Expiration lot", "Quantité", "Motif", "Service", "Patient / bénéficiaire", "Prix de vente unitaire", "Montant", "Monnaie"],
    ...D.sorties.map(s => { const a = article(s.articleId) || {}, l = lot(s.lotId) || {}; return [s.date, a.nom, l.numero, l.fabrication, l.expiration, num(s.qte), MOTIFS[s.motif] || s.motif, s.service, s.beneficiaire]; })];
  else if (quoi === "equipements") L = [["Nom", "Type", "Service", "État", "Marque/modèle", "N° série", "Quantité", "Date achat", "Actes", "Prochaine maintenance", "Prix d'achat unitaire", "Prix d'un acte", "Monnaie"],
    ...D.equipements.map(e => { const b = bilanEquip(e); return [e.nom, e.type, e.service, e.etat, e.marque, e.serie, num(e.quantite), e.dateAchat, b.actes, e.maintenance, aPrix(e.prixAchat) ? e.prixAchat : "", aPrix(e.prixActe) ? e.prixActe : "", devise()]; })];
  else if (quoi === "commandes") L = [["N° du bon", "Date", "Fournisseur", "Article", "Quantité", "Unité", "Prix d'achat unitaire", "Montant", "Monnaie", "État", "Livraison souhaitée le"],
    ...commandesListe().flatMap(c => c.lignes.map(l => [c.numero, c.date, c.fournisseur, l.nom, l.qte, l.unite, aPrix(l.prix) ? l.prix : "", aPrix(l.prix) ? Math.round(l.prix * l.qte * 100) / 100 : "", devise(), T(STATUTS_CMD[c.statut] || c.statut), c.livraison || ""]))];
  if (!L) return;
  const src = { entrees: D.lots, sorties: D.sorties, articles: D.articles, equipements: D.equipements }[quoi];
  if (src) L = L.map((ligne, i) => [...ligne, i === 0 ? "Enregistré le" : fiche1(src[i - 1])]);
  L.push([], [editeLe()]);
  const traduits = new Set([...CATEGORIES, ...SERVICES, ...TYPES_EQ, ...ETATS, ...Object.values(MOTIFS)]);
  L = L.map((ligne, i) => ligne.map(c => i === 0 || (typeof c === "string" && traduits.has(c)) ? T(c) : c));
  telecharger(`stock-clinique_${quoi}_${d}.csv`, csv(L), "text/csv;charset=utf-8");
  toast("Fichier exporté (s'ouvre avec Excel).");
}

/* ------------------------------------------------------------------ */
/* Liste des intrants et du matériel de laboratoire                    */
/* [section, article, catégorie, unité, forme, quantité demandée]       */
/* ------------------------------------------------------------------ */
const LISTE_LABO = [
  ["Biochimie", "Glycémie", "Réactif", "boîte", "Bandelettes", "5 boîtes"],
  ["Biochimie", "HbA1c", "Réactif", "boîte", "Cassettes (+ liquide)", "1 boîte"],
  ["Biochimie", "Potassium (Piccolo chem)", "Réactif", "kit", "Liquide", "1 kit (Piccolo chem)"],
  ["Biochimie", "Chlore (Piccolo chem)", "Réactif", "kit", "Liquide", "1 kit (Piccolo chem)"],
  ["Biochimie", "GGT (Erba - Vida pharma)", "Réactif", "kit", "Liquide", "1 kit (Erba, Vida pharma)"],
  ["Biochimie", "XL Multi calibrator (Erba - Vida pharma)", "Réactif", "kit", "", ""],
  ["Biochimie", "Contrôle pathologique Erba", "Réactif", "flacon", "", ""],
  ["Biochimie", "Contrôle pathologique Piccolo Pyramid", "Réactif", "flacon", "", ""],
  ["Biochimie", "Contrôle normal Piccolo Pyramid", "Réactif", "flacon", "", ""],
  ["Biochimie", "Contrôle normal Erba", "Réactif", "flacon", "", ""],
  ["Biochimie", "Seracalibrator Piccolo Pyramid", "Réactif", "flacon", "", ""],
  ["Biochimie", "ALAT (Erba - Vida pharma)", "Réactif", "kit", "Liquide", "1 kit (Erba, Vida pharma)"],
  ["Biochimie", "ASAT (Erba - Vida pharma)", "Réactif", "kit", "Liquide", "1 kit (Erba, Vida pharma)"],
  ["Biochimie", "ALAT (Piccolo chem Pyramid)", "Réactif", "kit", "Liquide", "1 kit"],
  ["Biochimie", "ASAT (Piccolo chem Pyramid)", "Réactif", "kit", "Liquide", "1 kit"],
  ["Biochimie", "Calibrateur et contrôles (pathologique, normal)", "Réactif", "kit", "Liquide", "1 kit (Erba, Vida pharma)"],
  ["Biochimie", "Sodium", "Réactif", "kit", "Liquide", "1 kit (Erba, Vida pharma)"],
  ["Biochimie", "Urée (Erba - Vida pharma)", "Réactif", "kit", "Liquide", "1 kit (Erba, Vida pharma)"],
  ["Biochimie", "Urée (Piccolo chem Pyramid)", "Réactif", "kit", "Liquide", "1 kit"],
  ["Biochimie", "Protéines totales (Piccolo chem Pyramid)", "Réactif", "kit", "Liquide", "1 kit"],
  ["Biochimie", "Créatinine (Erba - Vida pharma)", "Réactif", "kit", "Liquide", "1 kit (Erba, Vida pharma)"],
  ["Biochimie", "Créatinine (Piccolo chem Pyramid)", "Réactif", "kit", "Liquide", "1 kit"],
  ["Biochimie", "Acide urique (Piccolo chem Pyramid)", "Réactif", "kit", "Liquide", "1 kit"],
  ["Biochimie", "Lipase (Piccolo chem Pyramid)", "Réactif", "kit", "Liquide", "1 kit"],
  ["Biochimie", "Segments (Piccolo chem)", "Consommable", "pièce", "Verre", "50 pièces (Piccolo chem)"],
  ["Biochimie", "XL Auto wash (Erba)", "Réactif", "kit", "Liquide", "1 kit (Erba)"],
  ["Biochimie", "Embouts bleus", "Consommable", "sachet", "Plastique", "1 sachet de 1000 pièces"],
  ["Biochimie", "Embouts jaunes", "Consommable", "sachet", "Plastique", "1 sachet de 1000 pièces"],
  ["Biochimie", "Eau distillée", "Produit", "litre", "Liquide", "160 litres"],
  ["Hormonologie", "CA 125", "Réactif", "kit", "", ""],
  ["Hormonologie", "Œstradiol", "Réactif", "kit", "", ""],
  ["Hormonologie", "T3", "Réactif", "kit", "", ""],
  ["Hormonologie", "T4", "Réactif", "kit", "", ""],
  ["Hormonologie", "TSH", "Réactif", "kit", "", ""],
  ["Hormonologie", "LH", "Réactif", "kit", "", ""],
  ["Hormonologie", "FSH", "Réactif", "kit", "Liquide et cassettes", "1 kit"],
  ["Hormonologie", "PSA", "Réactif", "kit", "Liquide et cassettes", "1 kit"],
  ["Hormonologie", "Prolactine", "Réactif", "kit", "Liquide et cassettes", "1 kit"],
  ["Hormonologie", "Bêta-HCG", "Réactif", "kit", "Liquide et cassettes", "1 kit"],
  ["Sérologie", "HBsAg", "Réactif", "test", "Bandelettes", ""],
  ["Sérologie", "ASLO", "Réactif", "test", "Bandelettes", ""],
  ["Sérologie", "Waaler-Rose", "Réactif", "test", "Bandelettes", ""],
  ["Sérologie", "Rubéole", "Réactif", "test", "Cassettes", ""],
  ["Sérologie", "Toxoplasmose (test)", "Réactif", "test", "Bandelettes", ""],
  ["Sérologie", "CRP", "Réactif", "kit", "Liquide", "7 kits"],
  ["Sérologie", "RF (facteur rhumatoïde)", "Réactif", "kit", "Liquide", "1 kit"],
  ["Sérologie", "HCV", "Réactif", "kit", "Bandelettes", "1 kit"],
  ["Sérologie", "HIV (Determine)", "Réactif", "kit", "Bandelettes", "1 kit (100 pièces)"],
  ["Sérologie", "H. pylori (antigène)", "Réactif", "kit", "Cassettes et liquide", "4 kits"],
  ["Microbiologie", "Eau physiologique", "Produit", "ml", "Liquide", "500 ml"],
  ["Microbiologie", "Tubes coniques", "Consommable", "pièce", "Plastique", "500 pièces"],
  ["Microbiologie", "Coloration de Gram (Gram stain)", "Réactif", "kit", "", ""],
  ["Microbiologie", "Lames", "Consommable", "boîte", "Verre", ""],
  ["Microbiologie", "Solution de Giemsa", "Réactif", "flacon", "Liquide", ""],
  ["Microbiologie", "Lamelles", "Consommable", "boîte", "Verre", "1 boîte (1000)"],
  ["Phlébotomie", "Flacons (selles, urines)", "Consommable", "pièce", "Plastique", "300 pièces"],
  ["Phlébotomie", "Enveloppes pour selles et urines", "Consommable", "pièce", "", ""],
  ["Phlébotomie", "Alcool", "Produit", "litre", "Liquide", ""],
  ["Phlébotomie", "Tubes EDTA (humides)", "Consommable", "pièce", "", ""],
  ["Phlébotomie", "Tubes secs", "Consommable", "pièce", "", ""],
  ["Phlébotomie", "Aiguilles G23", "Consommable", "pièce", "", ""],
  ["Phlébotomie", "Aiguilles Vacutainer + adaptateur", "Consommable", "pièce", "", ""],
  ["Phlébotomie", "Ouate", "Consommable", "rouleau", "", ""],
  ["Phlébotomie", "Écouvillons (FV et FU)", "Consommable", "pièce", "", "150 pièces"],
  ["Phlébotomie", "Agrafes", "Consommable", "boîte", "", "2 boîtes"],
  ["Phlébotomie", "JIK (eau de Javel)", "Produit", "litre", "Liquide", "5 litres ou 1 boîte"],
  ["Hématologie", "Cell pack", "Réactif", "litre", "Liquide", "40 litres"],
  ["Hématologie", "Pipettes de Westergren", "Consommable", "pièce", "", ""],
  ["Hématologie", "Groupage sanguin (sérums test)", "Réactif", "kit", "Liquide", "1 kit"],
  ["Hématologie", "Stromatolyser", "Réactif", "litre", "Liquide", "40 litres"],
  ["Hématologie", "Cleaner solution", "Réactif", "flacon", "Liquide", "1 flacon"],
];
const SECTIONS_LABO = [...new Set(LISTE_LABO.map(x => x[0]))];
/* Ajoute les articles de la liste qui n'existent pas encore (même nom). Renvoie le nombre ajouté. */
function ajouterListeLabo() {
  const noms = new Set(D.articles.map(a => a.nom.toLowerCase()));
  let n = 0;
  for (const [section, nom, categorie, unite, forme, demande] of LISTE_LABO) {
    if (noms.has(nom.toLowerCase())) continue;
    const notes = [forme && T("Forme : {f}", { f: forme }), demande && T("Quantité demandée : {q}", { q: demande })].filter(Boolean).join(" · ");
    D.articles.push({ id: uid(), nom, code: "", categorie, service: "Laboratoire", section, unite, seuil: 0, notes });
    noms.add(nom.toLowerCase()); n++;
  }
  return n;
}

/* ------------------------------------------------------------------ */
/* Données d'exemple                                                   */
/* ------------------------------------------------------------------ */
function exemple() {
  const t = dateLocale(aujourdhui());
  const j = n => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const A = (nom, categorie, service, unite, seuil) => { const a = { id: uid(), nom, categorie, service, unite: T(unite), seuil }; D.articles.push(a); return a; };
  const L = (a, numero, exp, qte, entree, fournisseur) => { const l = { id: uid(), articleId: a.id, numero, fabrication: j(Math.min(exp - 730, entree - 30)), expiration: j(exp), qte, dateEntree: j(entree), fournisseur }; D.lots.push(l); return l; };
  const S = (a, l, qte, motif, date, service, benef) => D.sorties.push({ id: uid(), articleId: a.id, lotId: l.id, qte, motif, date: j(date), service, beneficiaire: benef || "" });
  const para = A("Paracétamol 500 mg", "Médicament", "Pharmacie", "comprimé", 200);
  const amox = A("Amoxicilline 500 mg", "Médicament", "Pharmacie", "gélule", 100);
  const glu = A("Réactif glycémie (bandelettes)", "Réactif", "Laboratoire", "test", 50);
  const hiv = A("Test rapide VIH", "Réactif", "Laboratoire", "test", 20);
  const gants = A("Gants d'examen", "Consommable", "Infirmerie", "paire", 100);
  const lido = A("Lidocaïne 2 % (carpule dentaire)", "Médicament", "Dentisterie", "carpule", 30);
  const gel = A("Gel d'échographie 5 L", "Produit", "Imagerie médicale", "bidon", 1);
  const l1 = L(para, "PCM-2408", 400, 1000, -60, "Pharmalab"), l2 = L(para, "PCM-2311", 45, 300, -150, "Pharmalab");
  const l3 = L(amox, "AMX-0925", 20, 200, -90, "Medipharm");
  const l4 = L(glu, "GLU-A17", 75, 100, -40, "BioDiag"), l5 = L(glu, "GLU-A09", -5, 20, -200, "BioDiag");
  const l6 = L(hiv, "HIV-5521", 28, 50, -30, "BioDiag");
  const l7 = L(gants, "GNT-77", 700, 500, -20, "Médico-Express");
  const l8 = L(lido, "LDC-310", 55, 60, -25, "DentaPlus");
  const l9 = L(gel, "GEL-12", 300, 3, -100, "ImagoMed");
  S(para, l2, 120, "vente", -10, "Cabinet médical", "Patient n° 1023"); S(para, l2, 60, "vente", -3, "Infirmerie");
  S(amox, l3, 140, "vente", -15, "Cabinet médical"); S(glu, l4, 55, "vente", -7, "Laboratoire");
  S(hiv, l6, 18, "vente", -5, "Laboratoire"); S(gants, l7, 180, "interne", -2, "Infirmerie");
  S(lido, l8, 22, "vente", -6, "Dentisterie"); S(gel, l9, 1, "interne", -30, "Imagerie médicale");
  const E = (nom, type, service, marque, etat = "Bon état") => { const e = { id: uid(), nom, type, service, marque, serie: "", quantite: 1, dateAchat: j(-400), etat }; D.equipements.push(e); return e; };
  const e1 = E("Fauteuil dentaire", "Équipement", "Dentisterie", "Siger U100");
  const e2 = E("Microscope binoculaire", "Appareil", "Laboratoire", "Olympus CX23");
  const e3 = E("Échographe", "Appareil", "Imagerie médicale", "Mindray DP-10");
  E("Tensiomètre électronique", "Instrument", "Infirmerie", "Omron M3");
  E("Kit d'extraction dentaire", "Instrument", "Dentisterie", "", "À réviser");
  E("Ordinateur de réception", "Informatique", "Réception", "HP");
  E("Centrifugeuse", "Appareil", "Laboratoire", "Hettich EBA 200", "En panne");
  const U = (e, actes, date) => D.utilisations.push({ id: uid(), equipementId: e.id, date: j(date), actes, patient: "" });
  U(e1, 120, -60); U(e1, 95, -20); U(e2, 400, -45); U(e2, 310, -10); U(e3, 85, -50); U(e3, 70, -12);
}

/* ------------------------------------------------------------------ */
/* Événements                                                          */
/* ------------------------------------------------------------------ */
/* Listes déroulantes d'action (data-chg) : le choix déclenche la même action qu'un bouton */
/* Écran de paiement : n'afficher que les moyens du pays choisi (ceux sans pays restent visibles) */
document.addEventListener("change", ev => {
  if (ev.target.id !== "aboPays") return;
  const p = ev.target.value;
  document.querySelectorAll(".moyens .moyen").forEach(m => { m.hidden = !!(p && m.dataset.pays && m.dataset.pays !== p); });
});
document.addEventListener("change", ev => {
  const s = ev.target.closest && ev.target.closest("select[data-chg]"); if (!s) return;
  s.dataset.act = s.dataset.chg; s.dataset.id = s.value; s.click(); delete s.dataset.act;
});
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-o],[data-act]"); if (!b) return;
  if (b.dataset.o) return ouvert ? aller(b.dataset.o) : undefined;
  const act = b.dataset.act, id = b.dataset.id ?? "", cur = dlgForm.dataset.id;
  if (!ouvert && !["langue", "installer", "mdpOublie", "oubliLocal", "annuler", "ouvrirGuide", "guideLangue", "guideAller", "guideDl", "langueAccueil", "accueilGuide", "commencerIci", "accueilCommencer"].includes(act) && !(dlg.open && act === "annuler")) return;
  if (lectureSeule() && !ACTIONS_LECTURE.has(act)) return ouvrirAbonnement("Abonnement terminé : l'application est en lecture seule. Renouvelez l'abonnement pour ajouter ou modifier.");
  const actions = {
    annuler: fermer,
    exemple: () => { exemple(); sauver(); rendre(); toast("Données d'exemple chargées. Vous pourrez tout effacer dans Réglages."); },
    commencerIci: () => commencerIci(id),
    accueilCommencer: () => { accueilVu(); fermer(); commencerIci(cibleCommencer()); },
    parcoursMasquer: () => { D.reglages.parcoursMasque = true; sauver(); rendre(); },
    parcoursVoir: () => commencerIci(""),
    nouvelArticle: () => formArticle(), editArticle: () => formArticle(article(id)), ficheArticle: () => ficheArticle(article(id)),
    nouvelleEntree: () => formEntree(), editEntree: () => formEntree(lot(id)), entreeArt: () => formEntree(null, id),
    nouvelleSortie: () => formSortie(), editSortie: () => { const so = D.sorties.find(s => s.id === id); const vt = so && so.venteId && (D.ventes || []).find(v => v.id === so.venteId); if (vt) { toast(T("Cette sortie vient du reçu {n}. Pour la corriger, annulez le reçu dans Caisse.", { n: vt.numero })); return ouvrirRecu(vt); } if (so && so.motif === "inventaire") { dlgForm.dataset.id = so.id; confirmer(T("Cette ligne est un écart d'inventaire du {d}. La supprimer remet le stock du lot comme avant l'inventaire. Supprimer ?", { d: fmtD(so.date) }), () => { D.sorties = D.sorties.filter(s => s.id !== so.id); toast("Écart d'inventaire supprimé."); }); return; } formSortie(so); }, sortieArt: () => formSortie(null, { articleId: id }),
    sortieLot: () => { const l = lot(id); formSortie(null, { articleId: l.articleId, lotId: l.id }); },
    detruire: () => { const l = lot(id); formSortie(null, { articleId: l.articleId, lotId: l.id, motif: "perime", qte: resteLot(l) }); },
    nouvelEquip: () => formEquip(), editEquip: () => formEquip(equip(id)), histEquip: () => histEquip(equip(id)),
    nouvelleUtil: () => formUtil(), utilEquip: () => formUtil(null, id), editUtil: () => formUtil(D.utilisations.find(u => u.id === id)),
    supprArticle: () => {
      const a = article(cur); const nL = lotsDe(a.id).length;
      confirmer(nL ? T("Supprimer « {a} » ainsi que ses {n} entrée(s) et toutes ses sorties ? Cette action est définitive.", { a: a.nom, n: nL }) : T("Supprimer « {a} » ? Cette action est définitive.", { a: a.nom }), () => {
        const lids = new Set(lotsDe(a.id).map(l => l.id));
        D.sorties = D.sorties.filter(s => s.articleId !== a.id && !lids.has(s.lotId)); D.lots = D.lots.filter(l => l.articleId !== a.id); D.articles = D.articles.filter(x => x.id !== a.id); toast("Article supprimé.");
      });
    },
    supprEntree: () => {
      const l = lot(cur); const ns = D.sorties.filter(s => s.lotId === l.id).length;
      confirmer(ns ? T("Supprimer l'entrée du lot {l} et ses {n} sortie(s) ?", { l: l.numero, n: ns }) : T("Supprimer l'entrée du lot {l} ?", { l: l.numero }), () => { D.sorties = D.sorties.filter(s => s.lotId !== l.id); D.lots = D.lots.filter(x => x.id !== l.id); toast("Entrée supprimée."); });
    },
    supprSortie: () => confirmer(T("Supprimer cette sortie ? La quantité reviendra dans le stock."), () => { D.sorties = D.sorties.filter(s => s.id !== cur); toast("Sortie supprimée."); }),
    supprEquip: () => { const e = equip(cur); confirmer(T("Supprimer « {a} » et son historique d'actes ?", { a: e.nom }), () => { D.utilisations = D.utilisations.filter(u => u.equipementId !== e.id); D.equipements = D.equipements.filter(x => x.id !== e.id); toast("Équipement supprimé."); }); },
    supprUtil: () => confirmer(T("Supprimer cet enregistrement d'actes ?"), () => { D.utilisations = D.utilisations.filter(u => u.id !== cur); }),
    filtrePer: () => { filtres.perC = id; rendre(); },
    listeLabo: () => { const n = ajouterListeLabo(); sauver(); if (n) { filtres.artSv = "Laboratoire"; aller("articles"); } toast(n ? T("{n} articles du laboratoire ajoutés. Enregistrez une entrée pour chacun quand il est reçu (n° de lot et date d'expiration).", { n }) : "Tous les articles de la liste sont déjà présents."); },
    csv: () => exporter(id),
    aller: () => aller(id),
    resumeWa: () => ouvrirResume(),
    copierResume: () => { const t = $("#resumeTxt")?.value || ""; navigator.clipboard?.writeText(t).then(() => toast("Résumé copié. Collez-le dans WhatsApp."), () => toast("Sélectionnez le texte et copiez-le.")) ?? toast("Sélectionnez le texte et copiez-le."); },
    envoyerResume: () => { const t = $("#resumeTxt")?.value || texteResume(); window.open(`https://wa.me/?text=${encodeURIComponent(t)}`, "_blank", "noopener"); },
    invDebut: () => { D.invEnCours = { date: aujourdhui(), comptes: {} }; sauver(); rendre(); toast("Inventaire commencé. Écrivez la quantité trouvée pour chaque lot."); },
    invAbandon: () => confirmer(T("Abandonner l'inventaire en cours ? Les quantités déjà écrites seront effacées. Le stock ne change pas."), () => { delete D.invEnCours; toast("Inventaire abandonné."); }),
    invValider: () => validerInventaire(),
    invFiche: () => imprimerModele(modeleInventaire()),
    invImprimer: () => imprimerModele(modeleInventaire((D.inventaires || []).find(h => h.id === id))),
    invPdf: () => { let m; const pdf = pourPdf(() => { m = modeleInventaire((D.inventaires || []).find(h => h.id === id)); return pdfReq(m); }); telecharger(m.fichier + ".pdf", pdf, "application/pdf"); if (!LANGUES_NON_LATINES.has(LANGUE)) toast("Compte rendu téléchargé en PDF."); },
    invWord: () => { const m = modeleInventaire((D.inventaires || []).find(h => h.id === id)); telecharger(m.fichier + ".docx", docxReq(m), "application/vnd.openxmlformats-officedocument.wordprocessingml.document"); toast("Compte rendu téléchargé en Word (modifiable)."); },
    abonnement: () => ouvrirAbonnement(), aboWhatsapp: () => whatsappAbo(), aboMail: () => whatsappAbo(true), aboAuto: () => payerAuto(), aboPaddle: () => payerPaddle(),
    aboCopier: () => { const ok = () => toast(T("Numéro copié : {n}", { n: id })); navigator.clipboard?.writeText(id).then(ok, () => toast(id)) ?? toast(id); },
    imprimer: () => { document.body.classList.remove("imprReq"); window.print(); },
    nouvelleReq: () => formReq(), editReq: () => formReq(requisition(id)),
    supprReq: () => { const r = requisition(cur); confirmer(T("Supprimer la réquisition {n} ? Cette action est définitive.", { n: r.numero }), () => { D.requisitions = D.requisitions.filter(x => x.id !== r.id); toast("Réquisition supprimée."); }); },
    reqLigne: () => { $("#reqLibres").insertAdjacentHTML("beforeend", ligneLibre()); const l = [...dlgForm.querySelectorAll(".reqLibre .lN")].pop(); if (l) l.focus(); },
    reqSupprLigne: () => b.closest(".reqLibre").remove(),
    reqWord: () => { const r = requisition(id); telecharger(nomFichierReq(r) + ".docx", docxReq(reqModele(r)), "application/vnd.openxmlformats-officedocument.wordprocessingml.document"); toast("Réquisition téléchargée en Word (modifiable)."); },
    reqPdf: () => { const r = requisition(id); telecharger(nomFichierReq(r) + ".pdf", pourPdf(() => pdfReq(reqModele(r))), "application/pdf"); if (!LANGUES_NON_LATINES.has(LANGUE)) toast("Réquisition téléchargée en PDF."); },
    reqImprimer: () => imprimerReq(requisition(id)),
    ouvrirGuide: () => ouvrirGuide(),
    choisirLogo: () => { const i = $("#fichierLogo"); if (i) { i.value = ""; i.click(); } },
    retirerLogo: () => confirmer(T("Retirer le logo de l'établissement ? Le nom de l'établissement s'affichera à sa place."), () => { delete D.reglages.logo; preparerLogoDoc(); toast("Logo retiré."); }),
    demanderLogo: () => demanderLogo(), demanderLogoMail: () => demanderLogo(true),
    langueAccueil: () => { filtres.guideL = id; changerLangue(id); ouvrirAccueil(); },
    accueilGuide: () => { accueilVu(); filtres.guideL = LANGUE; if (ouvert) { fermer(); aller("guide"); } else ouvrirGuide(); },
    guideLangue: () => { filtres.guideL = id; if (dlg.open && !ouvert) { const z = dlgForm.querySelector(".guide"); z.outerHTML = htmlGuide(true); traduire(dlgForm.querySelector(".guide")); } else rendre(); },
    guideAller: () => { const z = document.getElementById("guide-" + id); if (z) z.scrollIntoView({ behavior: "smooth", block: "start" }); },
    guideDl: () => telechargerGuide(id),
    rapAller: () => { filtres.rapT = id; if (id === "sigl") { filtres.rapK = "m"; filtres.rapO = -1; } aller("rapports"); },
    ajouterService: () => {
      const i = $("#nouveauService"), v = (i && i.value || "").trim().replace(/\s+/g, " ");
      if (!v) return toast("Écrivez le nom du service.");
      const nom = v.charAt(0).toUpperCase() + v.slice(1);
      if (servicesListe().some(x => x.toLowerCase() === nom.toLowerCase() || T(x).toLowerCase() === nom.toLowerCase())) return toast("Ce service existe déjà.");
      (D.reglages.services = D.reglages.services || []).push(nom); sauver(); rendre(); toast("Service ajouté.");
    },
    retirerService: () => { D.reglages.services = (D.reglages.services || []).filter(x => x !== id); sauver(); rendre(); },
    propAuto: () => { Object.assign(filtres, { rapT: "prop", rapPSv: "", rapCouv: "1" }); aller("rapports"); },
    propAutoReq: () => { Object.assign(filtres, { rapT: "prop", rapPSv: "", rapCouv: "1" }); creerReqProposee(); },
    rapType: () => { filtres.rapT = id; if (id === "sigl") { filtres.rapK = "m"; filtres.rapO = -1; } rendre(); },
    siglInfos: () => formSiglInfos(),
    rapPer: () => { filtres.rapK = id; filtres.rapO = 0; rendre(); },
    rapNav: () => { filtres.rapO = id === "0" ? 0 : (+filtres.rapO || 0) + +id; rendre(); },
    rapVoirSv: () => { filtres.rapSv = id; rendre(); },
    rapExcel: () => { const m = rapModele(); telecharger(m.fichier + ".csv", rapCsv(m), "text/csv;charset=utf-8"); toast("Rapport téléchargé pour Excel."); },
    rapWord: () => { const m = rapModele(); telecharger(m.fichier + ".docx", docxReq(Object.assign(m, { titreDoc: m.titre })), "application/vnd.openxmlformats-officedocument.wordprocessingml.document"); toast("Rapport téléchargé en Word (modifiable)."); },
    rapPdf: () => { let m; const pdf = pourPdf(() => { m = rapModele(); return pdfReq(Object.assign(m, { titreDoc: m.titre })); }); telecharger(m.fichier + ".pdf", pdf, "application/pdf"); if (!LANGUES_NON_LATINES.has(LANGUE)) toast("Rapport téléchargé en PDF."); },
    rapImprimer: () => imprimerModele(rapModele()),
    rapCreerReq: () => creerReqProposee(),
    reqEnregImprimer: () => { imprimerApres = true; dlgForm.requestSubmit(); imprimerApres = false; },
    langue: () => changerLangue(id),
    sauvegarder: () => { D.reglages.derniereSauvegarde = aujourdhui(); sauver(); telecharger(`sauvegarde-stock-clinique_${aujourdhui()}.json`, JSON.stringify(D, null, 1), "application/json"); toast("Sauvegarde téléchargée."); },
    restaurer: () => $("#fichierImport").click(),
    installer: () => installer(),
    deconnexion: () => verrouiller(),
    changerMdp: () => formMdp(),
    compteAPSA: () => lierAPSA(),
    mdpOublie: () => CPT && CPT.base() && !avecUtilisateurs() ? oubliAPSA() : actions.oubliLocal(),
    oubliLocal: () => PT ? confirmer(T("Un administrateur de l'établissement peut vous donner un nouveau mot de passe (Réglages, sur son téléphone). Sinon, ce téléphone quitte le partage et son compte et ses données sont effacés ici, sans toucher aux autres téléphones. Continuer ?"), () => {
      try { localStorage.removeItem(CLE_COMPTE); localStorage.removeItem(CLE); } catch (e) { }
      PT = null; ecrirePartage(); const r = D.reglages; D = vide(); D.reglages = r; toast("Compte effacé. Créez un nouveau compte.");
    }) : NUAGE ? confirmer(T("Les données en ligne sont partagées avec les autres appareils : elles ne seront pas effacées. Seul le compte de cet appareil est supprimé ; créez ensuite un nouveau compte. Continuer ?"), () => {
      try { localStorage.removeItem(CLE_COMPTE); } catch (e) { }
      toast("Compte supprimé. Créez un nouveau compte.");
    }) : confirmer(T("Sans le mot de passe, l'application ne peut pas être ouverte. La seule solution est d'effacer le compte ET toutes les données de cet appareil, puis de créer un nouveau compte (vous pourrez ensuite restaurer une sauvegarde). Continuer ?"), () => {
      try { localStorage.removeItem(CLE_COMPTE); localStorage.removeItem(CLE); } catch (e) { }
      const r = D.reglages; D = vide(); D.reglages = r; toast("Compte et données effacés. Créez un nouveau compte.");
    }),
    toutEffacer: () => confirmer(T("Effacer TOUTES les données (articles, lots, sorties, équipements) de cet appareil ? Pensez à télécharger une sauvegarde avant.") + (PT ? " " + T("Avec le partage, elles seront aussi effacées sur les autres téléphones.") : ""), () => { const r = D.reglages, us = D.utilisateurs; D = vide(); D.reglages = r; D.utilisateurs = us || []; toast("Données effacées."); }),
  };
  if (ACTIONS_ADMIN.has(act) && !estAdmin()) return toast("Réservé à un administrateur de l'établissement.");
  if (actions[act]) { ev.preventDefault(); actions[act](); }
  else if (actionsPartage[act]) { ev.preventDefault(); actionsPartage[act](id); }
  else if (actionsScan[act]) { ev.preventDefault(); actionsScan[act](id); }
  else if (actionsCaisse[act]) { ev.preventDefault(); actionsCaisse[act](id); }
});
document.addEventListener("input", ev => {
  const f = ev.target.dataset?.f; if (!f) return;
  filtres[f] = ev.target.value;
  const pos = ev.target.selectionStart, isText = ev.target.type === "search";
  rendre();
  const el = document.querySelector(`[data-f="${f}"]`);
  if (el) { el.focus(); if (isText) try { el.setSelectionRange(pos, pos); } catch (e) { } }
});
document.addEventListener("submit", async ev => {
  const id = ev.target.id;
  if (id !== "formConnexion" && id !== "formCreerCompte") return;
  ev.preventDefault();
  const f = new FormData(ev.target), user = String(f.get("user") || "").trim(), mdp = String(f.get("mdp") || "");
  const err = m => { const z = $("#errCompte"); z.textContent = T(m); z.hidden = false; };
  if (!window.crypto || !crypto.subtle) return err("Ce navigateur ne permet pas de protéger l'application par mot de passe. Ouvrez-la depuis son adresse https.");
  const btn = ev.target.querySelector("button[type=submit]"); btn.disabled = true;
  try {
    if (id === "formCreerCompte" && CPT) {
      const d = CPT.lireChamps(ev.target), e = CPT.valider(d); if (e) return err(e);
      if (d.site) return;                                                                    // champ piège rempli : un robot
      const tel = CPT.telephoneComplet(d.indicatif, d.telephone), courriel = d.courriel.toLowerCase();
      const cNouveau = await enregistrerCompte(courriel || tel, d.mdp, { prenom: d.prenom, nom: d.nom, courriel, telephone: tel, apsa: "attente" });
      await ouvrirCleDossiers(cNouveau.user, d.mdp, "admin"); ouvrirSession(cNouveau); toast(T("Compte créé. Bienvenue, {p} !", { p: d.prenom }));
      inscrireAPSA(d);
    } else if (id === "formCreerCompte") {
      if (user.length < 3) return err("Le nom d'utilisateur doit compter au moins 3 caractères.");
      if (mdp.length < 6) return err("Le mot de passe doit compter au moins 6 caractères.");
      if (mdp !== String(f.get("mdp2") || "")) return err("Les deux mots de passe ne sont pas identiques.");
      const cNouveau = await enregistrerCompte(user, mdp); await ouvrirCleDossiers(user, mdp, "admin"); ouvrirSession(cNouveau); toast("Compte créé. Bienvenue !");
    } else {
      const u = await verifier(user, mdp); if (u) { await ouvrirCleDossiers(u.user, mdp, avecUtilisateurs() ? u.role : "admin"); ouvrirSession(u); return; }
      const dev = lireCompte();                                                              // mot de passe changé auprès de l'APSA ?
      if (CPT && CPT.base() && navigator.onLine !== false && (dev ? memeIdentifiant({ courriel: dev.courriel, telephone: dev.telephone }, user) : !avecUtilisateurs())) {
        try { const r = await CPT.connecter(user, mdp, APP_COMPTE); if (await connexionAPSA(r, user, mdp)) return; return; }
        catch (e) { if (!e.horsLigne && e.statut !== 401) return err(e.message); }
      }
      await new Promise(r => setTimeout(r, 800));
      err("Nom d'utilisateur ou mot de passe incorrect.");
      ev.target.elements.mdp.value = ""; ev.target.elements.mdp.focus();
    }
  } finally { btn.disabled = false; }
});
function formMdp() {
  const c = utilisateurCourant() || lireCompte();
  ouvrir(`<h3>Changer le nom ou le mot de passe</h3>${zoneErr}
  <label><span>Mot de passe actuel *</span><input name="ancien" type="password" required autocomplete="current-password"></label>
  <label><span>Nom d'utilisateur *</span><input name="user" required autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(c?.user)}"></label>
  <div class="f2"><label><span>Nouveau mot de passe *</span><input name="mdp" type="password" required autocomplete="new-password"></label>
  <label><span>Confirmer *</span><input name="mdp2" type="password" required autocomplete="new-password"></label></div>`, () => false);
  pied(`<button type="button" data-act="annuler">Annuler</button><button type="button" class="pri" id="btnMdp">Enregistrer</button>`);
  $("#btnMdp").addEventListener("click", async () => {
    const g = n => dlgForm.elements[n].value, v = { ancien: g("ancien"), user: g("user").trim(), mdp: g("mdp"), mdp2: g("mdp2") }, e = m => { const z = $("#dlgErr"); z.textContent = T(m); z.hidden = false; };
    if (!(await verifierContre(c, v.ancien))) return e("Le mot de passe actuel est incorrect.");
    if (v.user.length < 3) return e("Le nom d'utilisateur doit compter au moins 3 caractères.");
    const apsa = CPT && c.telephone && etatAPSA() !== "non";                                 // compte APSA : même règle que le site
    if (apsa) { const er = CPT.mdpOk(v.mdp); if (er) return e(er); }
    else if (v.mdp.length < 6) return e("Le mot de passe doit compter au moins 6 caractères.");
    if (v.mdp !== v.mdp2) return e("Les deux mots de passe ne sont pas identiques.");
    if (apsa) {                                                                              // le mot de passe du site change aussi
      try { await CPT.changerMdp(c.courriel || c.telephone, v.ancien, v.mdp); }
      catch (x) { if (!x.horsLigne && x.statut !== 401) return e(x.message); if (x.horsLigne) toast("Sans internet : sur le site apsasante.com, l'ancien mot de passe reste valable pour le moment."); }
    }
    if (avecUtilisateurs() && v.user.toLowerCase() !== c.user.toLowerCase() && D.utilisateurs.some(x => x.hash !== c.hash && x.user.toLowerCase() === v.user.toLowerCase())) return e("Ce nom d'utilisateur existe déjà.");
    const dev = lireCompte(), estDev = dev && dev.hash === c.hash, rec = (D.utilisateurs || []).find(x => x.hash === c.hash);
    const sel = hex(crypto.getRandomValues(new Uint8Array(16))), iter = 150000, n = { user: v.user, sel, iter, hash: await empreinte(v.mdp, sel, iter) };
    if (estDev || !avecUtilisateurs()) localStorage.setItem(CLE_COMPTE, JSON.stringify({ ...(estDev ? dev : {}), ...n }));
    if (rec) { Object.assign(rec, n); sauver(); }
    if (peutDossiers()) {
      if (!DOS.raw) await ouvrirCleDossiers(c.user, v.ancien, role());
      if (DOS.raw) { retirerCle(c.user); await envelopperCle(v.user, v.mdp); sauver(); }
    }
    noterSession(n.hash);
    fermer(); rendre(); toast("Nom d'utilisateur et mot de passe modifiés.");
  });
}
document.addEventListener("submit", ev => {
  if (ev.target.id !== "formReglages") return;
  ev.preventDefault();
  const f = new FormData(ev.target), r = D.reglages;
  r.clinique = String(f.get("clinique") || "").trim() || CLINIQUE_DEFAUT;
  r.joursRouge = Math.max(1, Math.round(num(f.get("joursRouge"))) || 30);
  r.joursOrange = Math.max(r.joursRouge + 1, Math.round(num(f.get("joursOrange"))) || 90);
  if (f.has("factNom")) r.facture = { nom: String(f.get("factNom") || "").trim(), adresse: String(f.get("factAdresse") || "").trim(), tel: String(f.get("factTel") || "").trim(), email: String(f.get("factEmail") || "").trim(), mention: String(f.get("factMention") || "").trim() };
  if (f.has("devise")) r.devise = String(f.get("devise") || "").trim().toUpperCase().slice(0, 6) || "USD";
  sauver(); rendre(); toast("Réglages enregistrés.");
});
{ const fl = $("#fichierLogo"); if (fl) fl.addEventListener("change", ev => chargerLogo(ev.target.files && ev.target.files[0])); }
$("#fichierImport").addEventListener("change", async ev => {
  const f = ev.target.files[0]; ev.target.value = ""; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!d || !Array.isArray(d.articles) || !Array.isArray(d.lots)) throw new Error("format");
    confirmer(T("Remplacer les données actuelles par la sauvegarde « {f} » ({a} articles, {l} lots, {e} équipements) ?", { f: f.name, a: d.articles.length, l: d.lots.length, e: (d.equipements || []).length }), () => {
      const base = vide(); for (const k of Object.keys(base)) if (d[k] === undefined) d[k] = base[k];
      d.reglages = Object.assign(base.reglages, d.reglages || {}); nettoyerArgent(d);
      if (PT) d.utilisateurs = D.utilisateurs; /* avec le partage, les comptes de l'établissement restent ceux d'aujourd'hui */
      D = d; toast("Sauvegarde restaurée.");
    });
  } catch (e) { toast("Ce fichier n'est pas une sauvegarde valide de APSA Clinique."); }
});
{ const sl = $("#langue"); if (sl) { sl.innerHTML = Object.entries(LANGUES).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join(""); sl.value = LANGUE; sl.addEventListener("change", () => changerLangue(sl.value)); } }
window.addEventListener("hashchange", () => { const h = location.hash.slice(1); if (ONGLETS.some(o => o[0] === h) && h !== onglet) { onglet = h; rendre(); } });
window.addEventListener("storage", e => { if (e.key === CLE) { D = charger(); rendre(); } if (e.key === CLE_PARTAGE) PT = lirePartage(); });

/* ------------------------------------------------------------------ */
/* Installation (PWA) : en 2 clics                                     */
/* ------------------------------------------------------------------ */
/* Adresse publique (https) d'où l'application s'installe ; les navigateurs
   refusent d'installer une page ouverte depuis un fichier ou dans Claude. */
const ADRESSE_INSTALL = INTERNATIONAL ? "https://apsasante.com/international/app/" : "https://apsasante.com/app/";
const QR_INSTALL_INTERNATIONAL = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 33 33" class="qr" role="img" aria-label="QR"><path fill="#fff" d="M0 0h33v33h-33z"/><path class="qrline" stroke="#14161a" d="M2 2.5h7M11 2.5h1M14 2.5h1M16 2.5h2M19 2.5h3M24 2.5h7M2 3.5h1M8 3.5h1M12 3.5h4M17 3.5h3M21 3.5h2M24 3.5h1M30 3.5h1M2 4.5h1M4 4.5h3M8 4.5h1M10 4.5h3M14 4.5h1M17 4.5h1M21 4.5h1M24 4.5h1M26 4.5h3M30 4.5h1M2 5.5h1M4 5.5h3M8 5.5h1M11 5.5h3M16 5.5h1M20 5.5h1M24 5.5h1M26 5.5h3M30 5.5h1M2 6.5h1M4 6.5h3M8 6.5h1M12 6.5h1M17 6.5h6M24 6.5h1M26 6.5h3M30 6.5h1M2 7.5h1M8 7.5h1M11 7.5h1M15 7.5h1M17 7.5h1M20 7.5h3M24 7.5h1M30 7.5h1M2 8.5h7M10 8.5h1M12 8.5h1M14 8.5h1M16 8.5h1M18 8.5h1M20 8.5h1M22 8.5h1M24 8.5h7M10 9.5h3M14 9.5h2M17 9.5h3M21 9.5h2M2 10.5h3M6 10.5h5M12 10.5h2M15 10.5h1M17 10.5h3M21 10.5h4M28 10.5h1M3 11.5h1M5 11.5h1M12 11.5h2M15 11.5h2M18 11.5h3M22 11.5h1M24 11.5h1M27 11.5h1M30 11.5h1M2 12.5h1M4 12.5h2M8 12.5h1M10 12.5h2M16 12.5h1M24 12.5h3M28 12.5h3M3 13.5h4M13 13.5h1M15 13.5h1M17 13.5h1M19 13.5h1M22 13.5h1M24 13.5h2M29 13.5h1M2 14.5h2M5 14.5h2M8 14.5h1M14 14.5h3M18 14.5h2M21 14.5h4M27 14.5h1M29 14.5h2M5 15.5h1M7 15.5h1M10 15.5h2M13 15.5h2M18 15.5h2M22 15.5h3M27 15.5h1M30 15.5h1M2 16.5h2M6 16.5h1M8 16.5h1M12 16.5h4M18 16.5h1M24 16.5h2M27 16.5h1M29 16.5h2M2 17.5h4M7 17.5h1M10 17.5h1M12 17.5h1M14 17.5h3M18 17.5h3M25 17.5h1M27 17.5h1M29 17.5h1M2 18.5h4M8 18.5h1M11 18.5h3M16 18.5h4M22 18.5h4M27 18.5h1M29 18.5h2M3 19.5h4M9 19.5h2M12 19.5h2M18 19.5h3M22 19.5h3M27 19.5h2M30 19.5h1M2 20.5h1M5 20.5h2M8 20.5h3M15 20.5h1M19 20.5h2M22 20.5h2M26 20.5h1M29 20.5h2M3 21.5h1M5 21.5h1M7 21.5h1M9 21.5h1M12 21.5h2M18 21.5h2M22 21.5h4M27 21.5h1M29 21.5h1M2 22.5h1M4 22.5h2M8 22.5h2M14 22.5h1M17 22.5h3M21 22.5h6M10 23.5h6M18 23.5h1M21 23.5h2M26 23.5h1M28 23.5h3M2 24.5h7M10 24.5h1M13 24.5h2M16 24.5h1M19 24.5h1M21 24.5h2M24 24.5h1M26 24.5h2M29 24.5h2M2 25.5h1M8 25.5h1M10 25.5h1M12 25.5h1M14 25.5h4M19 25.5h1M21 25.5h2M26 25.5h2M29 25.5h1M2 26.5h1M4 26.5h3M8 26.5h1M10 26.5h4M16 26.5h4M22 26.5h5M2 27.5h1M4 27.5h3M8 27.5h1M11 27.5h3M16 27.5h1M18 27.5h2M26 27.5h1M28 27.5h3M2 28.5h1M4 28.5h3M8 28.5h1M10 28.5h1M15 28.5h1M18 28.5h1M20 28.5h4M25 28.5h3M30 28.5h1M2 29.5h1M8 29.5h1M10 29.5h1M12 29.5h2M17 29.5h6M29 29.5h1M2 30.5h7M10 30.5h1M14 30.5h1M19 30.5h1M21 30.5h2M24 30.5h1M26 30.5h1M29 30.5h2"/></svg>';
const QR_INSTALL = INTERNATIONAL ? QR_INSTALL_INTERNATIONAL : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 29 29" class="qr" role="img" aria-label="QR"><path fill="#fff" d="M0 0h29v29h-29z"/><path class="qrline" stroke="#14161a" d="M2 2.5h7M10 2.5h4M16 2.5h1M18 2.5h1M20 2.5h7M2 3.5h1M8 3.5h1M13 3.5h2M18 3.5h1M20 3.5h1M26 3.5h1M2 4.5h1M4 4.5h3M8 4.5h1M11 4.5h1M13 4.5h1M15 4.5h1M17 4.5h1M20 4.5h1M22 4.5h3M26 4.5h1M2 5.5h1M4 5.5h3M8 5.5h1M12 5.5h2M15 5.5h1M18 5.5h1M20 5.5h1M22 5.5h3M26 5.5h1M2 6.5h1M4 6.5h3M8 6.5h1M12 6.5h3M16 6.5h1M18 6.5h1M20 6.5h1M22 6.5h3M26 6.5h1M2 7.5h1M8 7.5h1M11 7.5h1M13 7.5h1M15 7.5h1M18 7.5h1M20 7.5h1M26 7.5h1M2 8.5h7M10 8.5h1M12 8.5h1M14 8.5h1M16 8.5h1M18 8.5h1M20 8.5h7M10 9.5h2M14 9.5h2M18 9.5h1M2 10.5h2M5 10.5h2M8 10.5h1M11 10.5h1M14 10.5h1M16 10.5h2M20 10.5h1M26 10.5h1M5 11.5h1M7 11.5h1M9 11.5h2M12 11.5h1M15 11.5h3M19 11.5h1M21 11.5h5M4 12.5h1M6 12.5h1M8 12.5h1M10 12.5h2M14 12.5h2M17 12.5h1M19 12.5h5M26 12.5h1M2 13.5h2M9 13.5h1M16 13.5h2M19 13.5h2M23 13.5h4M2 14.5h1M4 14.5h1M6 14.5h4M11 14.5h2M14 14.5h1M18 14.5h1M20 14.5h2M26 14.5h1M2 15.5h1M5 15.5h2M10 15.5h1M12 15.5h1M14 15.5h1M16 15.5h4M22 15.5h1M25 15.5h1M2 16.5h2M6 16.5h7M15 16.5h3M20 16.5h1M22 16.5h5M2 17.5h1M6 17.5h1M9 17.5h3M13 17.5h1M18 17.5h2M21 17.5h1M23 17.5h2M26 17.5h1M2 18.5h1M4 18.5h2M7 18.5h4M14 18.5h9M24 18.5h2M10 19.5h1M12 19.5h1M14 19.5h2M18 19.5h1M22 19.5h1M24 19.5h2M2 20.5h7M11 20.5h1M13 20.5h2M18 20.5h1M20 20.5h1M22 20.5h1M26 20.5h1M2 21.5h1M8 21.5h1M14 21.5h2M17 21.5h2M22 21.5h1M2 22.5h1M4 22.5h3M8 22.5h1M10 22.5h2M16 22.5h7M2 23.5h1M4 23.5h3M8 23.5h1M10 23.5h1M13 23.5h1M16 23.5h2M19 23.5h2M25 23.5h2M2 24.5h1M4 24.5h3M8 24.5h1M12 24.5h3M16 24.5h2M19 24.5h1M22 24.5h5M2 25.5h1M8 25.5h1M10 25.5h5M16 25.5h2M19 25.5h4M24 25.5h3M2 26.5h7M10 26.5h1M13 26.5h1M18 26.5h1M20 26.5h1M23 26.5h1M26 26.5h1"/></svg>';
let installEvt = null;
const estInstallee = () => matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: window-controls-overlay)").matches || navigator.standalone === true;
const estIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const surAdresseInstall = () => location.href.startsWith(ADRESSE_INSTALL);
function blocAdresse() {
  return `<div class="qrbloc"><div class="qrimg">${QR_INSTALL}</div><div><p style="margin-top:0">${T("Pour installer sur un <b>autre appareil</b> (téléphone, ordinateur) : scannez ce code avec l'appareil photo du téléphone, ou ouvrez cette adresse :")}</p>
  <p><a href="${ADRESSE_INSTALL}" target="_blank" rel="noopener" style="word-break:break-all"><b>${ADRESSE_INSTALL}</b></a></p>
  <p class="muted" style="margin-bottom:0">${T("Une fois installée, l'application s'ouvre depuis son icône et fonctionne <b>sans internet</b>. Les données restent sur chaque appareil : utilisez « Télécharger une sauvegarde » puis « Restaurer » pour les passer d'un appareil à l'autre.")}</p></div></div>`;
}
function majBoutonInstall() {
  const b = $("#btnInstall"); if (!b) return;
  b.hidden = estInstallee();
  b.textContent = T("📲 Installer");
}
async function installer() {
  if (installEvt) {
    installEvt.prompt();
    const r = await installEvt.userChoice.catch(() => null);
    installEvt = null;
    if (r && r.outcome === "accepted") toast("Application installée : retrouvez son icône sur l'écran d'accueil ou le bureau.");
    majBoutonInstall(); if (onglet === "reglages") rendre();
    return;
  }
  let etapes;
  if (!surAdresseInstall() && (NUAGE || location.protocol === "file:" || !/(github\.io|pages\.dev|workers\.dev|apsasante\.com)$/.test(location.hostname)))
    etapes = `<p>${T("Cette page ne peut pas s'installer d'ici. Ouvrez l'adresse ci-dessous sur l'appareil voulu, puis appuyez sur <b>📲 Installer</b> en haut de l'application.")}</p>`;
  else if (estIOS())
    etapes = `<ol class="etapes"><li>${T("Touchez le bouton <b>Partager</b> <span class=\"ico\">⬆︎</span> (en bas de Safari, ou en haut sur iPad).")}</li><li>${T("Touchez <b>« Sur l'écran d'accueil »</b>, puis <b>Ajouter</b>.")}</li></ol><p class="muted">${T("Sur iPhone et iPad, Apple impose ces deux gestes : aucun site ne peut s'installer tout seul. Utilisez Safari.")}</p>`;
  else if (/safari/i.test(navigator.userAgent) && !/chrome|chromium|edg|crios|android/i.test(navigator.userAgent))
    etapes = `<ol class="etapes"><li>${T("Dans le menu <b>Fichier</b> de Safari, choisissez <b>« Ajouter au Dock… »</b>.")}</li><li>${T("Cliquez sur <b>Ajouter</b>.")}</li></ol>`;
  else
    etapes = `<ol class="etapes"><li>${T("Ouvrez le menu du navigateur (⋮ ou ⋯).")}</li><li>${T("Choisissez <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>.")}</li></ol><p class="muted">${T("Si cette option n'apparaît pas, ouvrez l'adresse avec Google Chrome ou Microsoft Edge (ordinateur, Android) ou Safari (iPhone).")}</p>`;
  ouvrir(`<h3>${esc(T("Installer l'application"))}</h3>${etapes}${blocAdresse()}`, () => true);
  pied(`<button type="submit" class="pri">Fermer</button>`);
}
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; majBoutonInstall(); if (onglet === "reglages") rendre(); });
window.addEventListener("appinstalled", () => { installEvt = null; majBoutonInstall(); });
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => { });

/* ------------------------------------------------------------------ */
/* Enregistrement en ligne (quand l'application est ouverte dans Claude) */
/* ------------------------------------------------------------------ */
let NUAGE = null, DL = null, attenteNuage = false, enCours = false, relancer = false, minuterie = null;
const COLS = ["articles", "lots", "sorties", "equipements", "utilisations", "requisitions"];
const distant = {}; let synchro = {};
const stable = v => JSON.stringify(v, (k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, c) => (o[c] = x[c], o), {}) : x);
let dernierEtat = "";
function etat(t) { dernierEtat = t; const z = $("#etatSync"); if (z) z.textContent = T(t); }
function cartographie() {
  const m = { "config/reglages": D.reglages };
  for (const c of COLS) for (const x of D[c]) m[c + "/" + x.id] = x;
  return m;
}
function planifierSync() { clearTimeout(minuterie); minuterie = setTimeout(syncNuage, 400); }
async function ecrire(f) {
  try { return await f(); }
  catch (e) { if (e && (e.code === "unavailable" || e.code === "resource_exhausted")) { await new Promise(r => setTimeout(r, 800 + Math.random() * 1200)); return f(); } throw e; }
}
async function syncNuage() {
  if (enCours) { relancer = true; return; }
  enCours = true; etat("⟳ Enregistrement…");
  try {
    const m = cartographie(), cles = new Set(Object.keys(m));
    for (const k of Object.keys(m)) {
      const j = stable(m[k]);
      if (synchro[k] !== j) { await ecrire(() => NUAGE.doc(k).set(JSON.parse(JSON.stringify(m[k])))); synchro[k] = j; }
    }
    for (const k of Object.keys(synchro)) if (!cles.has(k)) { await ecrire(() => NUAGE.doc(k).delete()); delete synchro[k]; }
    etat("☁ Enregistré en ligne");
  } catch (e) {
    etat("⚠ Non enregistré en ligne");
    toast(e && e.code === "quota_exceeded" ? "Espace en ligne plein : exportez puis supprimez d'anciennes données." : "Enregistrement en ligne impossible pour l'instant : les données restent sur cet appareil.");
  } finally {
    enCours = false;
    if (relancer) { relancer = false; planifierSync(); } else if (attenteNuage) appliquerNuage();
  }
}
function appliquerNuage() {
  if (enCours || dlg.open) { attenteNuage = true; return; }
  attenteNuage = false;
  const d = vide();
  const cfg = distant.config && distant.config.get("reglages");
  if (cfg) d.reglages = Object.assign(d.reglages, cfg);
  const nomChange = !d.reglages.clinique || ANCIENS_NOMS.includes(d.reglages.clinique); if (nomChange) d.reglages.clinique = CLINIQUE_DEFAUT;
  synchro = {};
  if (cfg) synchro["config/reglages"] = stable(cfg);
  for (const c of COLS) for (const [id, x] of distant[c] || []) { d[c].push(Object.assign({}, x)); synchro[c + "/" + id] = stable(x); }
  D = d;
  const aNettoyer = nettoyerArgent(D);
  try { localStorage.setItem(CLE, JSON.stringify(D)); } catch (e) { }
  rendre();
  if (aNettoyer || nomChange) planifierSync();
  initAbo();
}
async function demarrerNuage() {
  if (!window.claude || typeof window.claude.use !== "function") return;
  try { DL = await window.claude.use("downloads"); } catch (e) { DL = null; }
  let db = null;
  try { db = await window.claude.use("db"); } catch (e) { db = null; }
  if (!db) return;
  NUAGE = db; etat("⟳ Connexion…");
  const attendus = new Set([...COLS, "config"]);
  let premier = true;
  const delai = setTimeout(() => { if (premier) etat("⚠ Données en ligne injoignables"); }, 10000);
  const recu = (nom, snap) => {
    const m = new Map(); snap.docs.forEach(x => { if (x.exists) m.set(x.id, x.data()); });
    distant[nom] = m;
    if (premier) {
      attendus.delete(nom);
      if (attendus.size) return;
      premier = false; clearTimeout(delai);
      const videEnLigne = [...COLS, "config"].every(c => !distant[c] || distant[c].size === 0);
      const aDesDonnees = COLS.some(c => D[c].length);
      if (videEnLigne && aDesDonnees) { synchro = {}; syncNuage(); return; }
      if (videEnLigne) { synchro = {}; etat("☁ Prêt (en ligne)"); if (!enCours) syncNuage(); return; }
      etat("☁ Enregistré en ligne");
    }
    if (!enCours) appliquerNuage(); else attenteNuage = true;
  };
  const erreur = e => { etat("⚠ Hors ligne : données sur cet appareil"); console.warn(e); };
  for (const c of [...COLS, "config"]) db.collection(c).onSnapshot(s => recu(c, s), erreur);
  rendre();
}

/* ------------------------------------------------------------------ */
/* Abonnement : essai gratuit, codes d'activation signés par le        */
/* fournisseur (vérifiés ici, même sans internet), renouvellement.      */
/* ------------------------------------------------------------------ */
const ABO = Object.assign({ essaiJours: 30, rappelJours: 14, graceJours: 7, devise: "USD", formules: [], mtn: {}, airtel: {}, carte: {} }, window.STOCK_ABONNEMENT || {});
const CLE_JOUR = "stockCliniqueRDC.jourVu";
let LIC = null, licVerifiee = null;
function ajouterJours(s, n) { const d = dateLocale(s); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
function ecartJours(a, b) { return Math.round((dateLocale(b) - dateLocale(a)) / 86400000); }
/* Date du jour protégée : si l'horloge de l'appareil est reculée, on garde la date la plus récente déjà vue. */
function jourFiable() {
  const a = aujourdhui(); let v = ""; try { v = localStorage.getItem(CLE_JOUR) || ""; } catch (e) { }
  if (D.reglages.jourVu && D.reglages.jourVu > v) v = D.reglages.jourVu;
  if (a >= v) { try { localStorage.setItem(CLE_JOUR, a); } catch (e) { } return a; }
  return v;
}
const nomNormal = t => sansAccent(t).replace(/\s+/g, " ").trim().toUpperCase();
const b64u = { dec: t => { t = t.replace(/-/g, "+").replace(/_/g, "/"); while (t.length % 4) t += "="; return Uint8Array.from(atob(t), c => c.charCodeAt(0)); } };
async function lireCode(code) {
  code = String(code || "").replace(/\s+/g, "");
  const m = /^SC1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(code);
  if (!m) throw "Ce code n'est pas un code d'activation valide. Vérifiez qu'il est copié en entier.";
  if (!crypto.subtle || !ABO.clePublique) throw "Ce navigateur ne permet pas de vérifier le code. Ouvrez l'application depuis son adresse https.";
  const cle = await crypto.subtle.importKey("jwk", ABO.clePublique, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  let ok = false; try { ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, cle, b64u.dec(m[2]), new TextEncoder().encode(m[1])); } catch (e) { ok = false; }
  if (!ok) throw "Ce code n'est pas valide (signature incorrecte). Demandez un nouveau code au fournisseur.";
  const p = JSON.parse(new TextDecoder().decode(b64u.dec(m[1])));
  if (!p || !/^\d{4}-\d{2}-\d{2}$/.test(p.d || "") || !p.c) throw "Ce code n'est pas valide.";
  return p;
}
async function verifierLicenceEnregistree() {
  const code = D.reglages.licence || "";
  if (code === licVerifiee) return;
  licVerifiee = code; LIC = null;
  if (code) try { LIC = await lireCode(code); } catch (e) { LIC = null; }
  if (ouvert && !dlg.open) rendre();
}
function initAbo() {
  let change = false;
  if (!D.reglages.essaiDebut) { D.reglages.essaiDebut = aujourdhui(); change = true; }
  const j = jourFiable(); if (!D.reglages.jourVu || D.reglages.jourVu < j) { D.reglages.jourVu = j; change = true; }
  if (change) sauver();
  verifierLicenceEnregistree();
  /* Retour de la page de paiement Paddle : …/international/app/?paiement=<référence> */
  const q = /[?&]paiement=([0-9a-f-]{36})(?:&|$)/.exec(location.search);
  if (q) {
    if (!D.reglages.paiementEnCours || D.reglages.paiementEnCours.ref !== q[1]) { D.reglages.paiementEnCours = { ref: q[1], depuis: new Date().toISOString(), local: true }; sauver(); }
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) { }
  }
  setTimeout(reprendrePaiement, 1500);
}
function etatAbo() {
  const j = jourFiable();
  const finEssai = ajouterJours(D.reglages.essaiDebut || j, ABO.essaiJours - 1);
  const licOk = LIC && nomNormal(LIC.c) === nomNormal(D.reglages.clinique);
  const abonne = licOk && LIC.d >= finEssai;
  const fin = abonne ? LIC.d : finEssai, reste = ecartJours(j, fin);
  const r = { type: abonne ? "abonne" : "essai", fin, reste, formule: abonne ? LIC.f : "", autreNom: LIC && !licOk ? LIC.c : "" };
  r.etat = reste >= 0 ? (reste < ABO.rappelJours ? "bientot" : "actif") : (-reste <= ABO.graceJours ? "grace" : "expire");
  r.finGrace = ajouterJours(fin, ABO.graceJours);
  return r;
}
const lectureSeule = () => ouvert && etatAbo().etat === "expire";
function banniereAbo() {
  const a = etatAbo(), fin = fmtD(a.fin);
  if (a.etat === "actif" && a.type === "abonne") return "";
  const btn = `<button class="${a.etat === "actif" ? "sm" : "pri sm"}" data-act="abonnement">${a.type === "abonne" ? T("Renouveler l'abonnement") : T("S'abonner")}</button>`;
  let txt, cl;
  if (a.etat === "actif") { cl = "info"; txt = T("Essai gratuit : encore {n} jour(s), jusqu'au {d}.", { n: a.reste + 1, d: fin }); }
  else if (a.etat === "bientot") { cl = "warn"; txt = a.type === "abonne" ? T("Votre abonnement se termine le {d} (dans {n} jour(s)). Pensez à le renouveler.", { d: fin, n: a.reste + 1 }) : T("Essai gratuit : encore {n} jour(s), jusqu'au {d}.", { n: a.reste + 1, d: fin }); }
  else if (a.etat === "grace") { cl = "warn"; txt = T("Abonnement terminé le {d}. Vous pouvez encore travailler jusqu'au {g}, puis l'application passera en lecture seule.", { d: fin, g: fmtD(a.finGrace) }); }
  else { cl = "dan"; txt = T("Abonnement terminé le {d}. L'application est en lecture seule : vous pouvez consulter, imprimer et sauvegarder, mais pas ajouter ni modifier. Renouvelez l'abonnement pour continuer.", { d: fin }); }
  return `<div class="abo-ban ${cl} noprint" role="status"><span>${esc(txt)}</span>${btn}</div>`;
}
/* +243 81 234 5678 → 0812345678 (format local demandé par les codes USSD en RDC ; +250 pour le Rwanda) */
const numLocal = n => { const d = String(n || "").replace(/\D/g, ""); return /^(243|250)\d{9}$/.test(d) ? "0" + d.slice(3) : d; };
const codeUssd = (u, code, f) => u ? u.replace("{code}", code || "").replace(/\*?\{montant\}/, f && f.prix ? m => m.replace("{montant}", f.prix) : "") : "";
const lienTel = code => "tel:" + code.replace(/#/g, "%23");
const prixFormule = f => f.prix ? `${fmtN(f.prix)} ${ABO.devise}` : T("prix à demander au fournisseur");
/* Tarif de lancement : 1 mois au prix réduit pendant les N premiers mois après l'essai gratuit de cette clinique */
function finLancement() {
  const L = ABO.lancement; if (!L || !L.prix || !L.mois) return "";
  const d = dateLocale(ajouterJours(D.reglages.essaiDebut || aujourdhui(), ABO.essaiJours));
  d.setMonth(d.getMonth() + L.mois); d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const enLancement = () => { const f = finLancement(); return !!f && jourFiable() <= f; };
/* Formules affichées aujourd'hui (le prix de 1 mois change à la fin du tarif de lancement) */
function formulesActuelles() {
  const F = (ABO.formules || []).map(f => ({ ...f }));
  if (enLancement() && F[0]) { F[0].prixStandard = F[0].prix; F[0].prix = ABO.lancement.prix; F[0].lancement = true; }
  return F;
}
function detailFormule(f) {
  const parMois = f.prix && f.jours > 40 ? Math.round(f.prix / Math.round(f.jours / 30.5) * 100) / 100 : 0;
  if (f.lancement) return T("Tarif de lancement jusqu'au {d}, puis {p} {u} par mois", { d: fmtD(finLancement()), p: fmtN(f.prixStandard), u: ABO.devise });
  if (f.remise && f.sansRemise) return T("au lieu de {a} {u} : {r} % de réduction, soit {m} {u} par mois", { a: fmtN(f.sansRemise), u: ABO.devise, r: f.remise, m: fmtArgent(parMois) });
  return f.prix && f.jours <= 40 ? T("Paiement chaque mois") : "";
}
/* Moyens de paiement à venir : noms en gris (pas de logos), avec l'annonce d'un communiqué aux abonnés */
function blocBientot() {
  const L = (ABO.bientot || []).filter(Boolean); if (!L.length) return "";
  return `<div class="bientot"><b>⏳ ${T("Bientôt disponibles")}</b><div class="marques notr">${L.map(n => `<span>${esc(n)}</span>`).join("")}</div>
  <p class="muted">${esc(T("Les autres moyens de paiement ({b} et autres) seront disponibles ultérieurement. Un communiqué sera adressé aux abonnés.", { b: L.join(", ") }))}</p></div>`;
}
function ouvrirAbonnement(motif) {
  const a = etatAbo(), cl = D.reglages.clinique || CLINIQUE_DEFAUT, F = formulesActuelles();
  const mtn = ABO.mtn || {}, air = ABO.airtel || {}, carte = ABO.carte || {};
  /* Bloc d'un moyen Mobile Money : numéro, bouton « Payer » qui ouvre le composeur du téléphone
     avec le code déjà écrit (tel:), et bouton « Copier le numéro » */
  const momo = (titre, num, nom, u, pays) => {
    const loc = numLocal(num), code = codeUssd(u, loc, F[0]);
    return `<div class="moyen"${pays ? ` data-pays="${esc(pays)}"` : ""}><b>${titre}</b>${pays ? ` <small class="muted">${esc(pays)}</small>` : ""}<div>${T("Numéro : <b>{c}</b>", { c: esc(num) })}${nom ? ` · ${esc(nom)}` : ""}</div>
    ${u ? `<a class="btn pri payer" href="${esc(lienTel(code))}" data-t="${esc(u)}" data-c="${esc(loc)}">📲 ${T("Payer maintenant")}</a>` : ""}
    <button type="button" class="sm" data-act="aboCopier" data-id="${esc(num)}">📋 ${T("Copier le numéro")}</button>
    ${u ? `<div class="muted">${T("Code composé :")} <b class="ussd" data-t="${esc(u)}" data-c="${esc(loc)}">${esc(code)}</b></div>` : ""}</div>`;
  };
  const moyens = [];
  if (mtn.code) moyens.push(momo("MTN Mobile Money (MoMo)", mtn.code, mtn.nom, mtn.ussd));
  if (air.numero) moyens.push(momo("Airtel Money", air.numero, air.nom, air.ussd));
  for (const m of ABO.mobileMoney || []) if (m && m.numero) moyens.push(momo(esc(m.titre || "Mobile Money"), m.numero, m.nom, m.ussd, m.pays));
  if (/^https:\/\//.test(carte.lien || "")) moyens.push(`<div class="moyen"><b>${T("Carte Visa / Mastercard")}</b><div><a class="btn" href="${esc(carte.lien)}" target="_blank" rel="noopener">💳 ${T("Payer par carte")}</a></div></div>`);
  /* Liens de paiement en ligne (PayPal, Flutterwave, Paystack, Stripe…), pour tous les pays sauf si « pays » est rempli */
  for (const l of ABO.liensPaiement || []) if (l && /^https:\/\//.test(l.lien || "")) moyens.push(`<div class="moyen"${l.pays ? ` data-pays="${esc(l.pays)}"` : ""}><b>${esc(l.titre || T("Payer en ligne"))}</b><div><a class="btn" href="${esc(l.lien)}" target="_blank" rel="noopener">🌍 ${T("Payer en ligne")}</a></div></div>`);
  /* Choix du pays : seulement si les moyens affichés couvrent plusieurs pays */
  const paysMoyens = [...new Set(moyens.map(h => (h.match(/^<div class="moyen" data-pays="([^"]*)"/) || [])[1]).filter(Boolean))];
  const choixPays = paysMoyens.length > 1 ? `<label class="choixPays"><span>${T("Votre pays")}</span><select id="aboPays" class="notr"><option value="">${esc(T("Tous les pays"))}</option>${paysMoyens.map(p => `<option>${p}</option>`).join("")}</select></label>` : "";
  const contact = [ABO.telephone && `<a href="tel:${esc(String(ABO.telephone).replace(/[^\d+]/g, ""))}">📞 ${esc(ABO.telephone)}</a>`, ABO.email && `✉ ${esc(ABO.email)}`].filter(Boolean).join(" · ");
  const etatTxt = a.type === "abonne" ? T("Abonné ({f}) jusqu'au {d}.", { f: a.formule || "", d: fmtD(a.fin) }) : T("Essai gratuit jusqu'au {d}.", { d: fmtD(a.fin) });
  ouvrir(`<h3>💳 ${T("Abonnement")}</h3>${motif ? `<div class="info" style="background:var(--rouge-bg);color:var(--rouge)">${esc(T(motif))}</div>` : ""}${zoneErr}
  <p style="margin-top:0"><b>${esc(cl)}</b><br>${esc(etatTxt)} ${a.etat === "expire" ? `<b style="color:var(--rouge)">${T("Terminé.")}</b>` : ""}</p>
  ${nomNormal(cl) === nomNormal(CLINIQUE_DEFAUT) ? `<div class="info">${esc(T("Écrivez d'abord le vrai nom de votre clinique dans Réglages : le code d'activation est lié à ce nom."))}</div>` : ""}
  ${a.autreNom ? `<div class="info">${esc(T("Le code enregistré est pour « {n} », pas pour le nom de cette clinique. Vérifiez le nom dans Réglages.", { n: a.autreNom }))}</div>` : ""}
  <h4>${T("1. Choisissez la formule")}</h4>
  <div class="formules">${F.map((f, i) => `<label class="formule${f.remise ? " promo" : ""}"><input type="radio" name="formule" value="${i}"${i === 0 ? " checked" : ""}><span><b>${esc(T(f.nom))}${f.remise ? ` <em class="remise">−${f.remise} %</em>` : ""}${f.lancement ? ` <em class="remise">${T("Lancement")}</em>` : ""}</b><strong>${esc(prixFormule(f))}</strong><small>${esc(detailFormule(f))}</small></span></label>`).join("") || `<p class="muted">${T("Formules : à demander au fournisseur.")}</p>`}</div>
  <h4>${T("2. Payez")}</h4>
  ${ABO.paddle ? blocPaddle() : ""}
  ${urlServeur() ? `<div class="moyen auto"><b>⚡ ${T("Paiement automatique (MTN MoMo)")}</b>
    <label style="margin:6px 0"><span>${T("Votre numéro MTN Mobile Money")}</span><input id="aboTel" inputmode="tel" autocomplete="tel" placeholder="078 123 4567" value="${esc(D.reglages.telMomo || "")}"></label>
    <button type="button" class="pri" id="btnAuto" data-act="aboAuto">⚡ ${T("Payer et activer automatiquement")}</button>
    <div class="info" id="aboAutoEtat" role="status" aria-live="polite" ${D.reglages.paiementEnCours ? "" : "hidden"}>${D.reglages.paiementEnCours ? esc(T("Un paiement est en cours de vérification…")) : ""}</div>
    <p class="muted" style="margin:6px 0 0">${T("Une demande de paiement arrive sur ce téléphone : tapez votre code secret MoMo pour confirmer. L'abonnement s'active tout seul, sans code à recopier.")}</p></div>
    ${moyens.length ? `<p style="margin:12px 0 6px"><b>${T("Ou payez vous-même, puis envoyez la preuve (étape 3) :")}</b></p>` : ""}` : ""}
  ${moyens.length ? `${choixPays}<div class="moyens">${moyens.join("")}</div>${mtn.ussd || air.ussd || (ABO.mobileMoney || []).some(m => m && m.numero && m.ussd) ? `<p class="muted">${esc(T("Sur téléphone, « Payer maintenant » ouvre l'appel avec le code Mobile Money déjà écrit (numéro et montant) : appuyez sur Appeler, vérifiez le nom du bénéficiaire, puis confirmez avec votre code secret. Sur ordinateur, envoyez l'argent depuis votre téléphone au numéro indiqué."))}</p>` : ""}<p class="muted">${esc(T("Mettez comme référence ou motif du paiement : {c}", { c: cl }))}</p>` : ABO.paddle ? "" : `<p class="muted">${T("Le fournisseur n'a pas encore indiqué ses moyens de paiement (M-Pesa, Orange Money, Airtel Money, carte). Contactez-le.")}</p>`}
  ${blocBientot()}
  ${ABO.paddle ? "" : `<h4>${T("3. Envoyez la preuve de paiement")}</h4>
  <p class="muted" style="margin-top:0">${T("Envoyez au fournisseur le numéro de transaction reçu par SMS. Il vous répond avec un code d'activation.")}</p>
  ${ABO.whatsapp || ABO.email ? `<label><span>${T("N° de transaction (SMS de paiement)")}</span><input id="aboTrans" autocomplete="off"></label><div style="display:flex;flex-wrap:wrap;gap:8px">${ABO.whatsapp ? `<button type="button" data-act="aboWhatsapp">💬 ${T("Envoyer par WhatsApp")}</button>` : ""}${ABO.email ? `<button type="button" data-act="aboMail">✉ ${T("Envoyer par e-mail")}</button>` : ""}</div><p class="muted" translate="no" style="margin-top:4px">${[ABO.email ? "✉ " + esc(ABO.email) : "", ABO.whatsapp ? "WhatsApp +" + esc(String(ABO.whatsapp).replace(/\D/g, "")) : ""].filter(Boolean).join(" · ")}</p>` : ""}`}
  ${contact ? `<p>${T("Fournisseur")} ${ABO.fournisseur ? `<b>${esc(ABO.fournisseur)}</b>` : ""} : ${contact}</p>` : ""}
  <h4>${ABO.paddle ? T("3. Code d'activation (si vous l'avez reçu autrement)") : T("4. Entrez le code d'activation")}</h4>
  <label><span>${T("Code d'activation")}</span><textarea name="code" rows="3" autocomplete="off" spellcheck="false" placeholder="SC1.…"></textarea></label>`, () => {
    const code = dlgForm.elements.code.value;
    const err = m => { const z = $("#dlgErr"); z.textContent = T(m); z.hidden = false; };
    if (!code.trim()) { err("Collez le code d'activation reçu du fournisseur."); return null; }
    activerCode(code).catch(m => err(typeof m === "string" ? m : "Ce code n'est pas valide."));
    return null;
  });
  pied(`<button type="button" data-act="annuler">Fermer</button><button type="submit" class="pri">${T("Activer")}</button>`);
  dlg.classList.add("large");
  if (D.reglages.paiementEnCours && (urlServeur() || D.reglages.paiementEnCours.local)) suivrePaiement(D.reglages.paiementEnCours.ref);
  if (ABO.paddle) verifierPaddle();
}
/* Enregistre un code d'activation vérifié (saisi à la main ou reçu du serveur de paiement) */
async function activerCode(code) {
  const p = await lireCode(code);
  if (nomNormal(p.c) !== nomNormal(D.reglages.clinique)) throw T("Ce code est pour « {n} ». Le nom de cette clinique doit être exactement le même (Réglages).", { n: p.c });
  if (LIC && nomNormal(LIC.c) === nomNormal(p.c) && p.d < LIC.d) throw T("Ce code se termine le {d}, avant l'abonnement actuel. Utilisez le code le plus récent.", { d: fmtD(p.d) });
  D.reglages.licence = String(code).replace(/\s+/g, ""); LIC = p; licVerifiee = D.reglages.licence;
  sauver(); if (dlg.open) fermer(); rendre(); toast(T("Abonnement activé jusqu'au {d}. Merci !", { d: fmtD(p.d) }));
  return p;
}
/* --- Paiement automatique : le serveur envoie la demande MTN MoMo, puis renvoie le code signé --- */
const urlServeur = () => String(ABO.serveur || "").trim().replace(/\/+$/, "");
let suiviPaiement = null;
/* Message du paiement automatique : dans la fenêtre Abonnement si elle est ouverte, sinon en bas de l'écran */
function montrer(t, ko) {
  const z = dlg.open && $("#aboAutoEtat");
  if (!z) { if (ko) toast(t); return; }
  z.hidden = false; z.style.background = ko ? "var(--rouge-bg)" : ""; z.style.color = ko ? "var(--rouge)" : ""; z.textContent = t;
}
async function payerAuto() {
  const tel = ($("#aboTel")?.value || "").trim(), i = +(dlgForm.querySelector("[name=formule]:checked")?.value || 0);
  if (!/\d{9}/.test(tel.replace(/\D/g, ""))) return montrer(T("Écrivez votre numéro MTN Mobile Money (ex. 078 123 4567)."), true);
  D.reglages.telMomo = tel; sauver();
  const b = $("#btnAuto"); if (b) b.disabled = true;
  montrer(T("Envoi de la demande de paiement…"));
  try {
    const r = await fetch(urlServeur() + "/api/payer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clinique: D.reglages.clinique, formule: i, telephone: tel, licence: D.reglages.licence || "" }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ref) { if (b) b.disabled = false; return montrer(T(j.erreur || "Le service de paiement ne répond pas. Réessayez plus tard ou payez par la méthode manuelle."), true); }
    D.reglages.paiementEnCours = { ref: j.ref, depuis: new Date().toISOString() }; sauver();
    montrer(T("Demande envoyée : {m} {d}. Regardez votre téléphone et confirmez avec votre code secret MoMo. L'abonnement s'activera tout seul.", { m: fmtN(j.montant), d: j.devise }));
    suivrePaiement(j.ref);
  } catch (e) { if (b) b.disabled = false; montrer(T("Pas de connexion au service de paiement. Vérifiez internet, ou payez par la méthode manuelle ci-dessous."), true); }
}
let refSuivie = null;
function suivrePaiement(ref) {
  if (refSuivie === ref) return;
  clearTimeout(suiviPaiement); refSuivie = ref;
  /* Paiement Paddle (édition internationale) : le programme de paiement est sur le même site (…/api/) */
  const api = D.reglages.paiementEnCours && D.reglages.paiementEnCours.local ? "api" : urlServeur() + "/api";
  const debut = Date.now(), dire = montrer;
  const tour = async () => {
    if (refSuivie !== ref) return;
    let j = { statut: "attente" };
    try { const r = await fetch(api + "/statut/" + ref, { cache: "no-store" }); if (r.ok || r.status === 404) j = await r.json(); if (r.status === 404) j.statut = "echec"; } catch (e) { }
    if (j.statut !== "attente") refSuivie = null;
    if (j.statut === "paye") {
      delete D.reglages.paiementEnCours; sauver();
      try { await activerCode(j.code); } catch (m) { dire(typeof m === "string" ? m : T("Ce code n'est pas valide."), true); }
    } else if (j.statut === "echec") {
      delete D.reglages.paiementEnCours; sauver();
      dire(T("Paiement non abouti ({r}). Vous pouvez réessayer.", { r: j.raison || j.erreur || "—" }), true);
      const b = $("#btnAuto"); if (b) b.disabled = false;
    } else if (Date.now() - debut < 5 * 60e3) suiviPaiement = setTimeout(tour, 4000);
    else { refSuivie = null; dire(T("Toujours en attente de confirmation. Si vous avez payé, rouvrez « Abonnement » plus tard : l'activation se fera toute seule.")); const b = $("#btnAuto"); if (b) b.disabled = false; }
  };
  tour();
}
/* À l'ouverture : un paiement confirmé pendant que l'application était fermée est récupéré */
function reprendrePaiement() {
  const p = D.reglages.paiementEnCours;
  if (!p || !(urlServeur() || p.local)) return;
  if (Date.now() - Date.parse(p.depuis) > 3 * 86400e3) { delete D.reglages.paiementEnCours; sauver(); return; }
  suivrePaiement(p.ref);
}
/* --- Paiement en ligne par Paddle (édition internationale) ---
   Le programme de paiement du site crée la commande, Paddle encaisse (carte, PayPal, Apple Pay, Google Pay
   selon le pays), puis le site renvoie le code d'activation signé par APSA : l'abonnement s'active tout seul. */
let paddleEnService = null;      // null : pas encore vérifié ; true / false : réponse du site
function blocPaddle() {
  return `<div class="moyen auto paddle"><b>💳 ${T("Paiement en ligne sécurisé")}</b>
    <p class="muted" style="margin:4px 0 8px">${T("Carte bancaire (Visa, Mastercard…), PayPal, Apple Pay ou Google Pay, selon votre pays. Le paiement est encaissé par Paddle, revendeur agréé des applications APSA.")}</p>
    <label style="margin:6px 0"><span>${T("Nom du titulaire de l'abonnement")}</span><input id="aboNom" autocomplete="name" value="${esc(D.reglages.nomTitulaire || "")}"></label>
    <button type="button" class="pri" id="btnAuto" data-act="aboPaddle"${paddleEnService === false ? " disabled" : ""}>💳 ${T("Payer et activer automatiquement")}</button>
    <div class="info" id="aboAutoEtat" role="status" aria-live="polite" ${D.reglages.paiementEnCours || paddleEnService === false ? "" : "hidden"}>${D.reglages.paiementEnCours ? esc(T("Un paiement est en cours de vérification…")) : paddleEnService === false ? esc(T("Le paiement en ligne n'est pas encore ouvert. Contactez APSA pour recevoir un code d'activation.")) : ""}</div>
    <p class="muted" style="margin:6px 0 0">${T("Après le paiement, revenez dans l'application : l'abonnement s'active tout seul, sans code à recopier.")}</p></div>`;
}
async function verifierPaddle() {
  if (paddleEnService !== null) return paddleEnService;
  try {
    const r = await fetch("api/moyens?app=stock", { cache: "no-store" });
    const j = /json/.test(r.headers.get("content-type") || "") ? await r.json() : {};
    paddleEnService = Array.isArray(j.moyens) && j.moyens.includes("paddle");
  } catch (e) { return null; }      // hors ligne : on réessaiera à la prochaine ouverture
  if (!paddleEnService && dlg.open && $("#btnAuto")?.dataset.act === "aboPaddle") {
    $("#btnAuto").disabled = true;
    if (!D.reglages.paiementEnCours) montrer(T("Le paiement en ligne n'est pas encore ouvert. Contactez APSA pour recevoir un code d'activation."));
  }
  return paddleEnService;
}
async function payerPaddle() {
  const nom = ($("#aboNom")?.value || "").trim(), i = +(dlgForm.querySelector("[name=formule]:checked")?.value || 0);
  if (nomNormal(D.reglages.clinique || "") === nomNormal(CLINIQUE_DEFAUT)) return montrer(T("Écrivez d'abord le vrai nom de votre clinique dans Réglages : le code d'activation est lié à ce nom."), true);
  if (!nom) return montrer(T("Écrivez le nom du titulaire de l'abonnement."), true);
  D.reglages.nomTitulaire = nom; sauver();
  const b = $("#btnAuto"); if (b) b.disabled = true;
  montrer(T("Ouverture de la page de paiement sécurisée…"));
  try {
    const r = await fetch("api/payer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ app: "stock", formule: i, moyen: "paddle", structure: D.reglages.clinique, nom, telephone: "" }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ref || !/^https:\/\//.test(j.url || "")) { if (b) b.disabled = false; return montrer(T(j.erreur || "Le service de paiement ne répond pas. Réessayez plus tard."), true); }
    D.reglages.paiementEnCours = { ref: j.ref, depuis: new Date().toISOString(), local: true }; sauver();
    location.href = j.url;          // page de paiement Paddle ; retour ici avec ?paiement=<référence>
  } catch (e) { if (b) b.disabled = false; montrer(T("Pas de connexion au service de paiement. Vérifiez internet."), true); }
}
function whatsappAbo(parMail) {
  const F = formulesActuelles(), i = +(dlgForm.querySelector("[name=formule]:checked")?.value || 0), f = F[i] || {};
  const tr = ($("#aboTrans")?.value || "").trim();
  const msg = `Bonjour, je souhaite activer / renouveler l'abonnement APSA Clinique.\nClinique : ${D.reglages.clinique}\nFormule : ${f.nom || ""}${f.prix ? ` (${f.prix} ${ABO.devise})` : ""}\nN° de transaction : ${tr || "…"}`;
  if (parMail || !ABO.whatsapp) { if (ABO.email) envoyerAPSA("Abonnement APSA Clinique", msg); return; }
  window.open(`https://wa.me/${String(ABO.whatsapp).replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
}
function blocAbo() {
  const a = etatAbo();
  const t = a.type === "abonne" ? T("Abonné ({f}) jusqu'au {d}.", { f: a.formule || "", d: fmtD(a.fin) }) : T("Essai gratuit jusqu'au {d}.", { d: fmtD(a.fin) });
  const prix = formulesActuelles().filter(f => f.prix).map(f => `<li><b>${esc(T(f.nom))}</b> : ${esc(prixFormule(f))}${f.remise ? ` (−${f.remise} %)` : ""} — ${esc(detailFormule(f))}</li>`).join("");
  return `<h3>Abonnement</h3><div class="card" style="max-width:720px"><p style="margin-top:0">${esc(t)}${a.etat === "expire" ? ` <b style="color:var(--rouge)">${T("Terminé.")}</b>` : ""}</p>${prix ? `<ul class="prixAbo">${prix}</ul>` : ""}
  <button class="pri" data-act="abonnement">${a.type === "abonne" ? T("Renouveler l'abonnement") : T("S'abonner")}</button> <button data-act="abonnement">${T("Entrer un code d'activation")}</button></div>`;
}
const ACTIONS_LECTURE = new Set(["commencerIci", "parcoursVoir", "parcoursMasquer", "patOuvrir", "patFermer", "patVoir", "patImpr", "patPdf", "exaImpr", "exaPdf", "laboFiltre", "comptaCsv", "comptaPdf", "comptaImpr", "cmdVoir", "cmdImpr", "cmdPdf", "cmdWord", "cmdWa", "cmdMail", "factureSortie", "factureActe", "factImpr", "factPdf", "factWa", "assListe", "assReleve", "assReleveImpr", "assRelevePdf", "assReleveCsv", "voirRecu", "recuImprimer", "recuPdf", "recuWa", "scanArticle", "scanFermer", "scanValider", "scanTorche", "listeFourn", "ptSync", "ptQuitter", "ptCopier", "ptRejoindre", "annuler", "langue", "installer", "deconnexion", "changerMdp", "mdpOublie", "oubliLocal", "compteAPSA", "csv", "imprimer", "sauvegarder", "reqWord", "reqPdf", "reqImprimer", "ouvrirGuide", "guideLangue", "guideAller", "guideDl", "langueAccueil", "accueilGuide", "demanderLogo", "demanderLogoMail", "rapAller", "propAuto", "rapType", "rapPer", "rapNav", "rapVoirSv", "rapExcel", "rapWord", "rapPdf", "rapImprimer", "ficheArticle", "histEquip", "filtrePer", "abonnement", "aboWhatsapp", "aboMail", "aboCopier", "aboAuto", "aboPaddle", "aller", "resumeWa", "copierResume", "envoyerResume", "invFiche", "invImprimer", "invPdf", "invWord"]);

/* ------------------------------------------------------------------ */
/* Partage entre les téléphones d'un même établissement                */
/* ------------------------------------------------------------------ */
/* Chaque téléphone garde toutes les données et marche sans internet. Dès qu'il y a
   une connexion, il envoie ses changements au serveur de l'APSA et reçoit ceux des
   autres. Les données partent chiffrées avec une clé tirée du code de partage : le
   serveur ne peut pas les lire. Pour un même enregistrement modifié sur deux
   téléphones, la modification la plus récente l'emporte ; les entrées et sorties
   de stock sont des lignes séparées, elles s'additionnent. */
const URL_PARTAGE = ABO.partage || (/^https:\/\//.test(ABO.site || "") ? ABO.site.replace(/\/+$/, "") + "/api/partage" : "");
const COLS_PARTAGE = [...COLS, "inventaires", "utilisateurs", "fournisseurs", "ventes", "assureurs", "commandes", "dossiers", "clesDossiers", "compta"];
const REGLAGES_LOCAUX = ["derniereSauvegarde", "paiementEnCours", "telMomo"];
const ID_OK = /^[\w.-]{1,80}$/;
const ALPHA = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function ecrirePartage() { try { if (PT) localStorage.setItem(CLE_PARTAGE, JSON.stringify(PT)); else localStorage.removeItem(CLE_PARTAGE); } catch (e) { } }
const empreinteTexte = t => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
const normCode = t => String(t || "").toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1").replace(/[^0-9A-Z]/g, "").split("").filter(c => ALPHA.includes(c)).join("");
const afficherCode = c => normCode(c).replace(/(.{5})(?=.)/g, "$1-");
function nouveauCode() { return [...crypto.getRandomValues(new Uint8Array(20))].map(x => ALPHA[x & 31]).join(""); }
const reglagesPartages = () => { const r = Object.assign({}, D.reglages); for (const k of REGLAGES_LOCAUX) delete r[k]; return r; };
function cartePartage() {
  const m = { "config/reglages": reglagesPartages() };
  for (const c of COLS_PARTAGE) for (const x of D[c] || []) if (x && ID_OK.test(String(x.id || ""))) m[c + "/" + x.id] = x;
  return m;
}
/* Repère ce qui a changé sur ce téléphone depuis la dernière synchronisation, avec l'heure du changement */
function noterChangements() {
  if (!PT) return;
  const m = cartePartage(), now = Date.now(), A = PT.attente;
  for (const k in m) {
    const h = empreinteTexte(stable(m[k]));
    if (PT.base[k] === h) { delete A[k]; continue; }
    if (!A[k] || A[k].h !== h) A[k] = { t: now, h };
  }
  for (const k in PT.base) if (!(k in m) && !(A[k] && A[k].del)) A[k] = { t: now, del: 1 };
  for (const k in A) if (!(k in m) && !(k in PT.base)) delete A[k];
  ecrirePartage();
}
const b64 = { enc: u => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }, dec: t => Uint8Array.from(atob(t), c => c.charCodeAt(0)) };
const clesCache = {};
async function clesPartage(code) {
  const c = normCode(code); if (clesCache[c]) return clesCache[c];
  const dig = async t => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)));
  const aes = await crypto.subtle.importKey("raw", await dig("cle:" + c), "AES-GCM", false, ["encrypt", "decrypt"]);
  return (clesCache[c] = { salle: hex(await dig("salle:" + c)), auth: hex(await dig("auth:" + c)), aes });
}
async function chiffrer(k, o) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k.aes, new TextEncoder().encode(JSON.stringify(o))));
  const u = new Uint8Array(12 + ct.length); u.set(iv); u.set(ct, 12); return b64.enc(u);
}
async function dechiffrer(k, v) {
  const u = b64.dec(v);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.subarray(0, 12) }, k.aes, u.subarray(12))));
}
async function appelPartage(chemin, corps) {
  const r = await fetch(URL_PARTAGE + "/" + chemin, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.erreur || "HTTP " + r.status); e.statut = r.status; e.inconnu = !!j.inconnu; throw e; }
  return j;
}
function placerLocal(k, v) {
  const i = k.indexOf("/"), col = k.slice(0, i), id = k.slice(i + 1);
  if (k === "config/reglages") { const loc = {}; for (const c of REGLAGES_LOCAUX) if (c in D.reglages) loc[c] = D.reglages[c]; D.reglages = Object.assign(vide().reglages, v, loc); return; }
  if (!COLS_PARTAGE.includes(col)) return;
  const arr = D[col] || (D[col] = []), n = arr.findIndex(x => x && String(x.id) === id);
  if (v === null) { if (n >= 0) arr.splice(n, 1); } else if (n >= 0) arr[n] = v; else arr.push(v);
}
var ptEnCours = false, ptRelancer = false, ptMinut = null, ptDernierEssai = 0, ptRendre = false;
function planifierPartage(ms) { if (!PT || PT.perdu) return; clearTimeout(ptMinut); ptMinut = setTimeout(() => syncPartage(), ms ?? 1500); }
/* Envoie les changements de ce téléphone et reçoit ceux des autres. Renvoie true si tout s'est bien passé. */
async function syncPartage(opts = {}) {
  if (!PT || !URL_PARTAGE || NUAGE || (PT.perdu && !opts.creer)) return false;
  if (ptEnCours) { ptRelancer = true; return false; }
  noterChangements();
  if (navigator.onLine === false) { etat("⚠ Hors ligne : les changements partiront plus tard"); return false; }
  ptEnCours = true; ptDernierEssai = Date.now(); etat("⟳ Synchronisation…");
  const moi = PT;
  try {
    const k = await clesPartage(moi.code);
    let creer = !!opts.creer, tour = 0, encore = true, recu = false;
    while (encore && tour++ < 60) {
      const m = cartePartage(), envoi = []; let taille = 0;
      for (const [key, a] of Object.entries(moi.attente)) {
        if (taille > 1500000) break;
        if (!a.del && !(key in m)) continue;
        const v = a.del ? "" : await chiffrer(k, m[key]);
        envoi.push({ k: key, t: a.t, del: a.del ? 1 : 0, v, h: a.h }); taille += v.length + 60;
      }
      const j = await appelPartage("sync", { salle: k.salle, auth: k.auth, creer, depuis: moi.seq || 0, appareil: moi.appareil, changes: envoi.map(c => ({ k: c.k, t: c.t, del: c.del, v: c.v })) });
      if (PT !== moi) return false;
      creer = false;
      for (const c of envoi) {
        const a = moi.attente[c.k];
        if (c.del) delete moi.base[c.k]; else moi.base[c.k] = c.h;
        if (a && (c.del ? a.del : a.h === c.h)) delete moi.attente[c.k];
      }
      for (const r of j.rows || []) {
        if (moi.attente[r.k]) continue; /* changement fait ici pendant l'envoi : il partira au tour suivant */
        if (r.del) { placerLocal(r.k, null); delete moi.base[r.k]; recu = true; continue; }
        let v; try { v = await dechiffrer(k, r.v); } catch (e) { continue; }
        const h = empreinteTexte(stable(v)), cur = cartePartage()[r.k];
        if (!cur || empreinteTexte(stable(cur)) !== h) { placerLocal(r.k, v); recu = true; }
        moi.base[r.k] = r.k === "config/reglages" ? empreinteTexte(stable(reglagesPartages())) : h;
      }
      moi.seq = j.seq;
      encore = !!j.encore || (envoi.length > 0 && Object.keys(moi.attente).length > 0);
      ecrirePartage();
    }
    moi.dernier = Date.now(); delete moi.perdu; ecrirePartage();
    if (recu) {
      nettoyerArgent(D);
      try { localStorage.setItem(CLE, JSON.stringify(D)); } catch (e) { }
      initAbo();
      if (ouvert && !sessionValide()) { verrouiller(); toast("Votre compte a été modifié sur un autre téléphone. Reconnectez-vous."); }
      else if (dlg.open) ptRendre = true; else rendre();
    } else if (onglet === "reglages" && !dlg.open) rendre();
    etat("⇅ Synchronisé");
    return true;
  } catch (e) {
    if (e.statut === 404 && e.inconnu && PT === moi) { moi.perdu = true; ecrirePartage(); etat("⚠ Partage arrêté"); toast("Le code de partage a changé ou le partage a été supprimé. Demandez le nouveau code à l'administrateur."); if (!dlg.open) rendre(); }
    else if (e.statut === 403) { etat("⚠ Code de partage refusé"); }
    else if (e.statut) { etat("⚠ Partage indisponible pour l'instant"); console.warn(e); }
    else etat("⚠ Hors ligne : les changements partiront plus tard");
    if (opts.creer || opts.signaler) throw e;
    return false;
  } finally {
    ptEnCours = false;
    if (ptRelancer) { ptRelancer = false; planifierPartage(300); }
  }
}
dlg.addEventListener("close", () => { if (ptRendre) { ptRendre = false; setTimeout(rendre, 0); } });
window.addEventListener("online", () => planifierPartage(500));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && Date.now() - ptDernierEssai > 20000) planifierPartage(300); });
setInterval(() => { if (PT && document.visibilityState !== "hidden" && Date.now() - ptDernierEssai > 100000) syncPartage(); }, 120000);

/* Utilisateurs de l'établissement (partagés entre les téléphones) */
const ROLES = { admin: "Administrateur", soignant: "Personnel soignant", personnel: "Personnel" };
function compteDansListe(c, role) {
  if (!c) return;
  D.utilisateurs = D.utilisateurs || [];
  if (D.utilisateurs.some(u => u.hash === c.hash)) return;
  D.utilisateurs.push({ id: uid(), user: c.user, sel: c.sel, iter: c.iter, hash: c.hash, role });
}
function messagePartage(e) {
  return e && e.statut ? (e.message || "Le partage a rencontré un problème. Réessayez plus tard.") : "Pas de connexion internet. Réessayez quand le téléphone est connecté.";
}
async function creerPartage(code) {
  const ancien = PT;
  PT = { code, seq: 0, base: {}, attente: {}, appareil: (ancien && ancien.appareil) || uid() };
  if (!(D.utilisateurs || []).length) compteDansListe(utilisateurCourant() || lireCompte(), "admin");
  try { localStorage.setItem(CLE, JSON.stringify(D)); } catch (e) { }
  ecrirePartage();
  try { await syncPartage({ creer: true }); }
  catch (e) { PT = ancien; ecrirePartage(); throw e; }
  return ancien;
}
function dlgCode(titre) {
  const c = afficherCode(PT.code);
  ouvrir(`<h3>${esc(T(titre))}</h3><p>${T("Donnez ce code seulement aux personnes de votre établissement. Sur leur téléphone : Réglages, « Rejoindre avec un code ».")}</p>
  <p class="codePartage notr">${esc(c)}</p>
  <p class="muted">${T("Notez-le dans un endroit sûr : avec ce code, on peut voir et modifier le stock de l'établissement.")}</p>`, () => true);
  pied(`<button type="button" data-act="ptCopier">${T("Copier le code")}</button><button type="submit" class="pri">${T("Fermer")}</button>`);
}
function dlgRejoindre() {
  const aDesDonnees = D.articles.length || D.lots.length || D.equipements.length;
  ouvrir(`<h3>${T("Rejoindre le partage de l'établissement")}</h3>${zoneErr}
  <label><span>${T("Code de partage")}</span><input name="code" class="notr" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX"></label>
  ${aDesDonnees ? `<fieldset class="choixPartage"><label><input type="radio" name="mode" value="remplacer" checked> ${T("Remplacer les données de ce téléphone par celles de l'établissement (conseillé)")}</label>
  <label><input type="radio" name="mode" value="ajouter"> ${T("Ajouter les données de ce téléphone à celles de l'établissement")}</label></fieldset>` : ""}`, () => false);
  pied(`<button type="button" data-act="annuler">Annuler</button><button type="button" class="pri" id="btnRejoindre">${T("Rejoindre")}</button>`);
  $("#btnRejoindre").addEventListener("click", async ev => {
    const e = m => { const z = $("#dlgErr"); z.textContent = T(m); z.hidden = false; };
    const code = normCode(dlgForm.elements.code.value), mode = (dlgForm.querySelector("input[name=mode]:checked") || {}).value || "remplacer";
    if (code.length !== 20) return e("Le code de partage compte 20 lettres et chiffres. Vérifiez-le.");
    ev.target.disabled = true;
    try {
      const k = await clesPartage(code);
      await appelPartage("sync", { salle: k.salle, auth: k.auth, depuis: 1e15, changes: [] });
    } catch (er) { ev.target.disabled = false; return e(er.inconnu ? "Ce code de partage n'existe pas. Vérifiez-le auprès de l'administrateur." : messagePartage(er)); }
    if (mode === "remplacer") { const r = D.reglages, loc = {}; for (const c of REGLAGES_LOCAUX) if (c in r) loc[c] = r[c]; D = vide(); Object.assign(D.reglages, loc); }
    if (!D.utilisateurs) D.utilisateurs = [];
    PT = { code, seq: 0, base: {}, attente: {}, appareil: (PT && PT.appareil) || uid() };
    compteDansListe(utilisateurCourant() || lireCompte(), "personnel");
    try { localStorage.setItem(CLE, JSON.stringify(D)); } catch (er) { }
    ecrirePartage(); fermer(); rendre();
    toast("Téléphone relié au partage. Réception des données…");
    syncPartage();
  });
}
function dlgUtilisateur(u) {
  ouvrir(`<h3>${T(u ? "Nouveau mot de passe" : "Ajouter un utilisateur")}</h3>${zoneErr}
  ${u ? `<p><b class="notr">${esc(u.user)}</b></p>` : `<label><span>Nom d'utilisateur</span><input name="user" required autocomplete="off" autocapitalize="none" spellcheck="false"></label>`}
  <div class="f2"><label><span>Mot de passe</span><input name="mdp" type="password" required autocomplete="new-password"></label>
  <label><span>Confirmer le mot de passe</span><input name="mdp2" type="password" required autocomplete="new-password"></label></div>
  ${u ? "" : `<label><span>${T("Rôle")}</span><select name="role"><option value="personnel">${T(ROLES.personnel)}</option><option value="soignant">${T(ROLES.soignant)}</option><option value="admin">${T(ROLES.admin)}</option></select></label>
  <p class="muted">${T("Personnel : travaille sur le stock. Personnel soignant : ouvre aussi les dossiers patients et le laboratoire. Administrateur : voit aussi le code de partage, gère les utilisateurs et peut tout effacer.")}</p>`}`, () => false);
  pied(`<button type="button" data-act="annuler">Annuler</button><button type="button" class="pri" id="btnUtil">Enregistrer</button>`);
  $("#btnUtil").addEventListener("click", async () => {
    const g = n => (dlgForm.elements[n] || {}).value || "", e = m => { const z = $("#dlgErr"); z.textContent = T(m); z.hidden = false; };
    const user = u ? u.user : g("user").trim(), mdp = g("mdp");
    if (user.length < 3) return e("Le nom d'utilisateur doit compter au moins 3 caractères.");
    if (mdp.length < 6) return e("Le mot de passe doit compter au moins 6 caractères.");
    if (mdp !== g("mdp2")) return e("Les deux mots de passe ne sont pas identiques.");
    if (!u && D.utilisateurs.some(x => x.user.toLowerCase() === user.toLowerCase())) return e("Ce nom d'utilisateur existe déjà.");
    const sel = hex(crypto.getRandomValues(new Uint8Array(16))), iter = 150000, hash = await empreinte(mdp, sel, iter);
    const r = u ? u.role : (["admin", "soignant"].includes(g("role")) ? g("role") : "personnel");
    if (u) Object.assign(u, { sel, iter, hash }); else D.utilisateurs.push({ id: uid(), user, sel, iter, hash, role: r });
    let note = "";
    if (ROLES_DOSSIERS.has(r)) { if (DOS.raw) await envelopperCle(user, mdp); else note = " " + T("Ouvrez d'abord les dossiers patients sur ce téléphone pour lui en donner l'accès."); } else retirerCle(user);
    fermer(); sauver(); rendre(); toast(T(u ? "Mot de passe modifié." : "Utilisateur ajouté.") + note);
  });
}
function blocPartage() {
  if (!URL_PARTAGE || NUAGE) return "";
  const adm = estAdmin();
  if (!PT) return `<h3>${T("Partager entre téléphones")}</h3><div class="card" style="max-width:720px">
  <p style="margin-top:0">${T("Plusieurs personnes de l'établissement voient et mettent à jour le même stock, chacune sur son téléphone. Sans internet, l'application marche comme d'habitude : les changements partent quand la connexion revient.")}</p>
  <div class="bar" style="margin:0">${adm ? `<button class="pri" data-act="ptCreer">${T("🔗 Créer le partage")}</button>` : ""}<button data-act="ptRejoindre">${T("Rejoindre avec un code")}</button></div>
  <p class="muted" style="margin-bottom:0">${T("Les données partent chiffrées : seuls les téléphones qui ont le code peuvent les lire.")}</p></div>`;
  const util = adm ? `<h4>${T("Utilisateurs de l'établissement")}</h4>
  <p class="muted" style="margin-top:0">${T("Chaque personne se connecte avec son nom et son mot de passe, sur n'importe quel téléphone du partage.")}</p>
  <div class="tablewrap"><table><tbody>${(D.utilisateurs || []).map(u => `<tr><td class="notr"><b>${esc(u.user)}</b></td><td>${T(ROLES[u.role] || ROLES.personnel)}</td><td class="acts"><button class="sm" data-act="ptRole" data-id="${esc(u.id)}">${T(u.role === "admin" ? "Mettre en personnel" : u.role === "soignant" ? "Mettre en administrateur" : "Mettre en personnel soignant")}</button><button class="sm" data-act="ptMdp" data-id="${esc(u.id)}">${T("Nouveau mot de passe")}</button><button class="sm" data-act="ptRetirer" data-id="${esc(u.id)}">${T("Retirer")}</button></td></tr>`).join("")}</tbody></table></div>
  <button data-act="ptAjouter">${T("+ Ajouter un utilisateur")}</button>` : `<p class="muted">${T("Votre rôle : {r}.", { r: T(ROLES[role()] || ROLES.personnel) })}</p>`;
  return `<h3>${T("Partager entre téléphones")}</h3><div class="card" style="max-width:720px">
  ${PT.perdu ? `<div class="info" style="background:var(--rouge-bg);color:var(--rouge)">${T("Le code de partage a changé ou le partage a été supprimé. Demandez le nouveau code à l'administrateur.")}</div>`
    : `<p style="margin-top:0">${T("✓ Partage actif.")} ${PT.dernier ? T("Dernière synchronisation : {d}.", { d: new Date(PT.dernier).toLocaleString(LANGUES[LANGUE]?.[1] || "fr") }) : T("Pas encore synchronisé.")} ${Object.keys(PT.attente).length ? T("{n} changements attendent la connexion.", { n: Object.keys(PT.attente).length }) : ""}</p>`}
  ${adm && !PT.perdu ? `<p>${T("Code de partage :")} <b class="codePartage notr">${esc(afficherCode(PT.code))}</b></p>` : ""}
  <div class="bar">${PT.perdu ? `<button class="pri" data-act="ptRejoindre">${T("Rejoindre avec un code")}</button>` : `<button class="pri" data-act="ptSync">${T("⇅ Synchroniser maintenant")}</button>`}${adm && !PT.perdu ? `<button data-act="ptCopier">${T("Copier le code")}</button><button data-act="ptChanger">${T("Changer le code")}</button>` : ""}<button data-act="ptQuitter">${T("Arrêter le partage sur ce téléphone")}</button></div>
  ${util}</div>`;
}
const actionsPartage = {
  ptCreer: () => confirmer(T("Créer le partage de l'établissement ? Un code secret sera créé : donnez-le seulement aux personnes de votre établissement. Les données de ce téléphone partiront, chiffrées, sur le serveur de l'APSA."), () => {
    setTimeout(async () => {
      try { await creerPartage(nouveauCode()); rendre(); dlgCode("Partage créé"); }
      catch (e) { rendre(); toast(messagePartage(e)); }
    }, 0);
  }),
  ptRejoindre: () => dlgRejoindre(),
  ptSync: async () => { try { await syncPartage({ signaler: true }); toast("Synchronisé."); } catch (e) { toast(messagePartage(e)); } },
  ptCopier: () => { const c = afficherCode(PT.code); navigator.clipboard?.writeText(c).then(() => toast("Code copié."), () => toast(c)) ?? toast(c); },
  ptChanger: () => confirmer(T("Changer le code de partage ? Les autres téléphones devront entrer le nouveau code. À faire si un téléphone est perdu ou si une personne quitte l'établissement."), () => {
    setTimeout(async () => {
      const ancien = PT;
      try {
        await creerPartage(nouveauCode());
        try { const k = await clesPartage(ancien.code); await appelPartage("suppr", { salle: k.salle, auth: k.auth }); } catch (e) { console.warn(e); }
        rendre(); dlgCode("Nouveau code de partage");
      } catch (e) { rendre(); toast(messagePartage(e)); }
    }, 0);
  }),
  ptQuitter: () => confirmer(T("Arrêter le partage sur ce téléphone ? Les données restent ici et sur les autres téléphones, mais ne seront plus mises à jour ici."), () => { PT = null; ecrirePartage(); etat(""); toast("Partage arrêté sur ce téléphone."); }),
  ptAjouter: () => dlgUtilisateur(),
  ptMdp: id => { const u = (D.utilisateurs || []).find(x => x.id === id); if (u) dlgUtilisateur(u); },
  ptRole: id => {
    const u = D.utilisateurs.find(x => x.id === id); if (!u) return;
    if (u.role === "admin" && D.utilisateurs.filter(x => x.role === "admin").length < 2) return toast("Il faut garder au moins un administrateur.");
    /* personnel → personnel soignant → administrateur → personnel */
    u.role = u.role === "personnel" || !u.role ? "soignant" : u.role === "soignant" ? "admin" : "personnel";
    if (!ROLES_DOSSIERS.has(u.role)) retirerCle(u.user);
    sauver(); rendre();
    if (ROLES_DOSSIERS.has(u.role) && !clesDossiers().some(x => x.id === idCle(u.user))) { toast(T("Donnez un nouveau mot de passe à {u} pour lui ouvrir les dossiers patients.", { u: u.user })); dlgUtilisateur(u); }
  },
  ptRetirer: id => {
    const u = D.utilisateurs.find(x => x.id === id); if (!u) return;
    if (u.role === "admin" && D.utilisateurs.filter(x => x.role === "admin").length < 2) return toast("Il faut garder au moins un administrateur.");
    if (u.hash === sessionCourante()) return toast("Vous ne pouvez pas retirer votre propre compte.");
    confirmer(T("Retirer {u} ? Cette personne ne pourra plus se connecter sur les téléphones du partage.", { u: u.user }), () => { D.utilisateurs = D.utilisateurs.filter(x => x.id !== id); });
  },
};
const ACTIONS_ADMIN = new Set(["comptaAjout", "comptaModif", "comptaSuppr", "venteAnnuler", "ptCreer", "ptCopier", "ptChanger", "ptAjouter", "ptMdp", "ptRole", "ptRetirer", "toutEffacer", "restaurer"]);

/* ------------------------------------------------------------------ */
/* Fournisseurs : fiche avec type et coordonnées (partagée)            */
/* ------------------------------------------------------------------ */
const TYPES_FOURN = ["Pharmacie", "Dépôt pharmaceutique", "Fabricant / laboratoire", "Établissement de santé", "Centrale d'achat", "Programme, ONG ou don", "Autre"];
const memeNom = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
const fournisseurParNom = nom => nom ? (D.fournisseurs || []).find(f => memeNom(f.nom, nom)) || null : null;
function nomsFournisseurs() {
  const m = new Map();
  for (const f of D.fournisseurs || []) if (f.nom) m.set(f.nom.trim().toLowerCase(), f.nom.trim());
  for (const l of D.lots) if (l.fournisseur && !m.has(l.fournisseur.trim().toLowerCase())) m.set(l.fournisseur.trim().toLowerCase(), l.fournisseur.trim());
  return [...m.values()].sort((a, b) => a.localeCompare(b, "fr"));
}
const lienSite = s => { s = String(s || "").trim(); return !s ? "" : /^https?:\/\//i.test(s) ? s : "https://" + s; };
const chiffresTel = s => String(s || "").replace(/[^\d]/g, "");
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CHAMPS_CONTACT = ["tel", "whatsapp", "site", "email", "adresse"];
function liensContact(f) {
  if (!f) return "";
  const l = [];
  if (f.tel) l.push(`<a href="tel:${esc(f.tel.replace(/[^\d+]/g, ""))}">📞 ${esc(f.tel)}</a>`);
  if (f.whatsapp && chiffresTel(f.whatsapp)) l.push(`<a href="https://wa.me/${chiffresTel(f.whatsapp)}" target="_blank" rel="noopener">💬 ${esc(f.whatsapp)}</a>`);
  if (f.email) l.push(`<a href="mailto:${esc(f.email)}">✉️ ${esc(f.email)}</a>`);
  if (f.site) l.push(`<a href="${esc(lienSite(f.site))}" target="_blank" rel="noopener">🌐 ${esc(f.site)}</a>`);
  if (f.adresse) l.push(`<span>📍 ${esc(f.adresse)}</span>`);
  return l.length ? `<div class="contacts">${l.join("")}</div>` : "";
}
/* Champs de coordonnées (formulaire fournisseur et entrée de stock) */
const champsContact = (f, prefixe = "") => `<div class="f2">
  <label><span>Téléphone</span><input name="${prefixe}tel" type="tel" inputmode="tel" value="${esc(f.tel)}" placeholder="+243…"></label>
  <label><span>Numéro WhatsApp</span><input name="${prefixe}whatsapp" type="tel" inputmode="tel" value="${esc(f.whatsapp)}" placeholder="+243…"></label>
  <label><span>Adresse e-mail</span><input name="${prefixe}email" type="email" inputmode="email" value="${esc(f.email)}" placeholder="nom@exemple.com"></label>
  <label><span>Site web</span><input name="${prefixe}site" type="url" inputmode="url" value="${esc(f.site)}" placeholder="www.exemple.com"></label>
  <label><span>Adresse (ville, quartier)</span><input name="${prefixe}adresse" value="${esc(f.adresse)}"></label></div>`;
function verifierContact(v, prefixe = "") {
  const e = v[prefixe + "email"];
  if (e && !EMAIL_OK.test(e)) return "L'adresse e-mail du fournisseur n'est pas valide.";
}
/* Crée ou met à jour la fiche d'un fournisseur (renvoie la fiche) */
function enregistrerFournisseur(nom, champs, ancien) {
  nom = String(nom || "").trim(); if (!nom) return null;
  D.fournisseurs = D.fournisseurs || [];
  let f = ancien || fournisseurParNom(nom);
  if (!f) { f = { id: uid(), cree: maintenantISO(), nom }; D.fournisseurs.push(f); }
  const avant = f.nom;
  f.nom = nom;
  for (const k of ["type", ...CHAMPS_CONTACT]) if (champs[k] !== undefined) f[k] = champs[k];
  /* Nom changé : les entrées déjà enregistrées suivent */
  if (avant && avant !== nom) for (const l of D.lots) if (memeNom(l.fournisseur, avant)) l.fournisseur = nom;
  return f;
}
function formFournisseur(f, retour) {
  const n = !f; f = f || { type: "" };
  ouvrir(`<h3>${n ? "Nouveau fournisseur" : "Modifier le fournisseur"}</h3>${zoneErr}
  <p class="muted" style="margin-top:0">Pharmacie, dépôt pharmaceutique, fabricant ou établissement d'où viennent les produits.</p>
  <div class="f2"><label><span>Nom du fournisseur *</span><input name="nom" required value="${esc(f.nom)}"></label>
  <label><span>Type de fournisseur</span><select name="type"><option value="">— choisir —</option>${opts(TYPES_FOURN, f.type)}</select></label></div>
  ${champsContact(f)}
  <label><span>Remarques</span><textarea name="notes" rows="2">${esc(f.notes)}</textarea></label>`, v => {
    if (!v.nom) return "Le nom du fournisseur est obligatoire.";
    const autre = fournisseurParNom(v.nom); if (autre && autre !== f && !n) return "Un fournisseur porte déjà ce nom.";
    if (n && autre) return "Un fournisseur porte déjà ce nom.";
    const err = verifierContact(v); if (err) return err;
    enregistrerFournisseur(v.nom, { type: v.type, tel: v.tel, whatsapp: v.whatsapp, site: v.site, email: v.email, adresse: v.adresse }, n ? null : f);
    const fi = fournisseurParNom(v.nom); if (fi) fi.notes = v.notes;
    toast(n ? "Fournisseur ajouté." : "Fournisseur modifié.");
    if (retour) apresOk = () => listeFournisseurs();
  });
  const nl = n ? 0 : D.lots.filter(l => memeNom(l.fournisseur, f.nom)).length;
  pied(`${!n && !nl ? `<button type="button" class="dan" data-act="supprFourn" style="margin-right:auto">Supprimer</button>` : ""}<button type="button" data-act="${retour ? "listeFourn" : "annuler"}">Annuler</button><button type="submit" class="pri">Enregistrer</button>`);
  dlgForm.dataset.id = f.id || "";
}
function listeFournisseurs() {
  /* Les fournisseurs écrits dans d'anciennes entrées reçoivent une fiche */
  for (const nom of nomsFournisseurs()) if (!fournisseurParNom(nom)) enregistrerFournisseur(nom, {});
  const fs = (D.fournisseurs || []).slice().sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  ouvrir(`<h3>Fournisseurs</h3>
  <p class="muted" style="margin-top:0">Pharmacies, dépôts pharmaceutiques, fabricants et établissements d'où viennent vos produits, avec leurs coordonnées.</p>
  ${fs.length ? `<div class="tw"><table class="stack"><thead><tr><th>Fournisseur</th><th>Coordonnées</th><th class="n">Entrées</th><th></th></tr></thead><tbody>${fs.map(f => `<tr><td><b class="notr">${esc(f.nom)}</b>${f.type ? `<div class="muted">${esc(T(f.type))}</div>` : ""}</td><td>${liensContact(f) || `<span class="muted">—</span>`}</td><td class="n">${D.lots.filter(l => memeNom(l.fournisseur, f.nom)).length}</td><td class="acts"><button type="button" class="sm" data-act="editFourn" data-id="${f.id}">Modifier</button></td></tr>`).join("")}</tbody></table></div>`
    : `<div class="card empty">Aucun fournisseur pour l'instant.</div>`}`, () => true);
  dlg.classList.add("large");
  pied(`<button type="button" data-act="nouveauFourn">+ Nouveau fournisseur</button><button type="submit" class="pri">Fermer</button>`);
  dlgForm.dataset.id = "";
  if (D.fournisseurs && D.fournisseurs.length !== fs.length) sauver();
}

/* ------------------------------------------------------------------ */
/* Scanner : codes-barres, QR codes et DataMatrix par la caméra         */
/* Lecteur intégré du navigateur (BarcodeDetector) s'il existe, sinon   */
/* ZXing (zxing.min.js). Tout se passe sur le téléphone, sans internet. */
/* ------------------------------------------------------------------ */
/* Clé de comparaison : un même produit peut être lu en EAN-13, UPC-A ou GTIN-14 (zéros en tête) */
function cleCode(c) {
  const s = String(c || "").trim();
  if (!s) return "";
  return /^\d{6,14}$/.test(s) ? s.replace(/^0+/, "") || "0" : s.toUpperCase();
}
/* Lecture des codes GS1 des boîtes de médicaments : GTIN (01), lot (10), expiration (17),
   fabrication (11), série (21). Formats : brut (DataMatrix), entre parenthèses, ou lien GS1 (QR). */
function analyserGS1(brut) {
  let s = String(brut || "").trim();
  if (!s) return null;
  const r = {}, date = v => {
    if (!/^\d{6}$/.test(v)) return "";
    const a = 2000 + +v.slice(0, 2), m = +v.slice(2, 4); let j = +v.slice(4, 6);
    if (m < 1 || m > 12) return "";
    if (!j) j = new Date(Date.UTC(a, m, 0)).getUTCDate();
    return `${a}-${String(m).padStart(2, "0")}-${String(j).padStart(2, "0")}`;
  };
  const poser = (ai, v) => {
    v = String(v || "").trim(); if (!v) return;
    if (ai === "01" || ai === "02") { if (/^\d{14}$/.test(v)) r.gtin = v; }
    else if (ai === "10") r.lot = v.slice(0, 20);
    else if (ai === "17") { const d = date(v); if (d) r.exp = d; }
    else if (ai === "11") { const d = date(v); if (d) r.fab = d; }
    else if (ai === "21") r.serie = v.slice(0, 20);
  };
  /* Lien GS1 (QR code) : https://…/01/<GTIN>/10/<lot>?17=AAMMJJ */
  const u = /^https?:\/\/[^/?#]+([^?#]*)(?:\?([^#]*))?/i.exec(s);
  if (u) {
    const p = u[1].split("/").filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch (e) { return x; } });
    const i = p.indexOf("01"); if (i < 0 || !/^\d{14}$/.test(p[i + 1] || "")) return null;
    for (let k = i; k + 1 < p.length; k += 2) poser(p[k], p[k + 1]);
    for (const kv of (u[2] || "").split("&")) { const [k, v] = kv.split("="); if (/^\d{2}$/.test(k || "")) try { poser(k, decodeURIComponent(v || "")); } catch (e) { } }
    return r.gtin ? r : null;
  }
  /* Forme lisible : (01)03600000000017(17)270630(10)AB12 */
  if (/^\(\d{2,4}\)/.test(s)) {
    for (const m of s.matchAll(/\((\d{2,4})\)([^(]*)/g)) poser(m[1], m[2]);
    return r.gtin || r.lot ? r : null;
  }
  /* Forme brute : préfixe de symbologie (]d2, ]Q3, ]C1, ]e0) et séparateurs GS (caractère 29) */
  const avecPrefixe = /^\][A-Za-z]\d/.test(s) || s.charCodeAt(0) === 29;
  s = s.replace(/^\][A-Za-z]\d/, "").replace(/^\x1d+/, "");
  if (!/^0[12]\d{14}/.test(s) || (!avecPrefixe && s.length < 16 && !s.includes("\x1d"))) return null;
  if (!avecPrefixe && s.length === 14) return null;
  let i = 0;
  while (i < s.length) {
    if (s[i] === "\x1d") { i++; continue; }
    const p2 = s.substr(i, 2);
    let lai = 2, fixe = 0;
    const F2 = { "00": 18, "01": 14, "02": 14, "03": 14, "04": 16, "20": 2 };
    if (F2[p2]) fixe = F2[p2];
    else if (/^1[1-9]$/.test(p2)) fixe = 6;
    else if (/^(10|21|22|30|37|9\d)$/.test(p2)) fixe = 0;
    else if (/^3[1-6]$/.test(p2)) { lai = 4; fixe = 6; }
    else if (p2 === "41") { lai = 3; fixe = 13; }
    else if (/^(23|24|25|40|42|71)$/.test(p2)) lai = 3;
    else if (s.substr(i, 4) === "7003") { lai = 4; fixe = 10; }
    else if (/^(70|72|80|81|82)$/.test(p2)) lai = 4;
    else break;
    const ai = s.substr(i, lai); i += lai;
    let v;
    if (fixe) { v = s.substr(i, fixe); i += fixe; }
    else { const g = s.indexOf("\x1d", i); v = g < 0 ? s.slice(i) : s.slice(i, g); i = g < 0 ? s.length : g + 1; }
    poser(ai, v);
  }
  return r.gtin ? r : null;
}
function infoCode(t) {
  t = String(t || "").replace(/[\r\n]+/g, "").trim();
  const g = analyserGS1(t);
  return { brut: t, g: g || {}, code: g && g.gtin ? g.gtin : t.replace(/\x1d/g, "").slice(0, 120) };
}
function articleParCode(code) {
  const k = cleCode(code); if (!k) return null;
  return D.articles.find(a => cleCode(a.code) === k || (a.codes || []).some(c => cleCode(c) === k)) || null;
}
function ajouterCode(a, code) {
  if (!a || !code) return;
  sansArgent(a);
  if (!a.code) a.code = code;
  else if (cleCode(a.code) !== cleCode(code) && !(a.codes || []).some(c => cleCode(c) === cleCode(code))) a.codes = [...(a.codes || []), code];
}

const FORMATS_SCAN = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "code_93", "itf", "codabar", "qr_code", "data_matrix"];
const TITRES_SCAN = { vente: "📷 Scanner un produit vendu", entree: "📷 Scanner une entrée", sortie: "📷 Scanner une sortie", chercher: "📷 Scanner un article", code: "📷 Scanner le code de l'article" };
const dlgScan = $("#dlgScan");
let scan = null, scanMem = {}, scanInconnu = null;
/* Retour à chaque scan : clic + voyant vert si réussi, son grave + voyant rouge sinon, et vibration courte */
function son(ok) {
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = son.c || (son.c = new C()); if (c.state === "suspended") c.resume();
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = "square"; o.frequency.value = ok ? 2200 : 180;
    g.gain.setValueAtTime(ok ? 0.25 : 0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + (ok ? 0.035 : 0.35));
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + (ok ? 0.04 : 0.36));
  } catch (e) { }
}
function voyant(etat, msg) {
  const l = $("#scanLampe"), v = dlgScan && dlgScan.querySelector(".scanVue");
  if (l) { l.className = "lampe " + (etat || ""); l.title = etat === "ok" ? T("Code lu") : etat === "ko" ? T("Code non lu") : ""; }
  if (v) v.dataset.etat = etat || "";
  if (msg) etatScan(msg);
  if (etat) { son(etat === "ok"); try { if (navigator.vibrate) navigator.vibrate(etat === "ok" ? 60 : [90, 60, 90]); } catch (e) { } }
}
/* Décodage d'une image (luminance) avec ZXing ; sert aussi aux tests */
function decoderZXing(Z, lecteur, lum, w, h) {
  try { return lecteur.decodeWithState(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.RGBLuminanceSource(lum, w, h)))).getText(); }
  catch (e) { return null; } finally { try { lecteur.reset(); } catch (e) { } }
}
function lecteurZXing() {
  const Z = window.ZXing; if (!Z || !Z.MultiFormatReader) return null;
  const F = Z.BarcodeFormat, h = new Map();
  h.set(Z.DecodeHintType.POSSIBLE_FORMATS, [F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E, F.CODE_128, F.CODE_39, F.CODE_93, F.ITF, F.CODABAR, F.QR_CODE, F.DATA_MATRIX]);
  h.set(Z.DecodeHintType.TRY_HARDER, true);
  const r = new Z.MultiFormatReader(); r.setHints(h);
  return { Z, r };
}
async function lecteurCodes() {
  if ("BarcodeDetector" in window) {
    try {
      const sup = await window.BarcodeDetector.getSupportedFormats();
      const f = FORMATS_SCAN.filter(x => sup.includes(x));
      if (f.length) { const d = new window.BarcodeDetector({ formats: f }); return async v => { const r = await d.detect(v); return r && r[0] ? r[0].rawValue : null; }; }
    } catch (e) { }
  }
  const zx = lecteurZXing(); if (!zx) return null;
  const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });
  return async v => {
    const w0 = v.videoWidth, h0 = v.videoHeight; if (!w0 || !h0 || !cx) return null;
    const k = Math.min(1, 900 / Math.max(w0, h0)), w = cv.width = Math.round(w0 * k), h = cv.height = Math.round(h0 * k);
    cx.drawImage(v, 0, 0, w, h);
    const px = cx.getImageData(0, 0, w, h).data, lum = new Uint8ClampedArray(w * h);
    for (let i = 0, j = 0; i < lum.length; i++, j += 4) lum[i] = (px[j] * 77 + px[j + 1] * 150 + px[j + 2] * 29) >> 8;
    return decoderZXing(zx.Z, zx.r, lum, w, h);
  };
}
function etatScan(msg) { const e = $("#scanEtat"); if (e) e.textContent = T(msg); }
async function demarrerCamera() {
  const s = scan;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return voyant("ko", "Caméra indisponible ici. Tapez le code ci-dessous.");
  let flux;
  try { flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); }
  catch (e) { if (scan !== s) return; return voyant("ko", e && e.name === "NotAllowedError" ? "La caméra est refusée. Autorisez-la dans le navigateur, ou tapez le code ci-dessous." : "Caméra indisponible ici. Tapez le code ci-dessous."); }
  if (scan !== s) { flux.getTracks().forEach(t => t.stop()); return; }
  s.flux = flux;
  const v = $("#scanVideo"); v.srcObject = flux; v.muted = true; v.setAttribute("playsinline", "");
  try { await v.play(); } catch (e) { }
  try { const tr = flux.getVideoTracks()[0], cap = tr.getCapabilities ? tr.getCapabilities() : {}; if (cap.torch) $("#scanTorche").hidden = false; } catch (e) { }
  s.lire = await lecteurCodes();
  if (scan !== s) return;
  if (!s.lire) return voyant("ko", "Lecture automatique indisponible ici. Tapez le code ci-dessous.");
  etatScan("Montrez le code-barres ou le QR code à la caméra.");
  boucleScan(s);
}
function boucleScan(s) {
  if (!s.debut) s.debut = Date.now();
  s.minuteur = setTimeout(async () => {
    if (scan !== s) return;
    let t = null; try { t = await s.lire($("#scanVideo")); } catch (e) { }
    if (scan !== s) return;
    if (t) return codeLu(t);
    /* Rien lu depuis 10 secondes : voyant rouge et conseil, puis on continue */
    if (Date.now() - s.debut > 10000) { s.debut = Date.now(); voyant("ko", "Code pas encore lu : rapprochez la boîte, évitez les reflets, ou tapez le code."); setTimeout(() => { if (scan === s) voyant(""); }, 1500); }
    boucleScan(s);
  }, 200);
}
function fermerScan() {
  const s = scan; scan = null;
  if (s) { clearTimeout(s.minuteur); if (s.flux) s.flux.getTracks().forEach(t => t.stop()); }
  const v = $("#scanVideo"); if (v) v.srcObject = null;
  if (dlgScan && dlgScan.open) dlgScan.close();
}
function ouvrirScan(mode) {
  if (!dlgScan) return;
  fermerScan();
  if (mode !== "code" && dlg.open) fermer();
  scan = { mode };
  dlgScan.innerHTML = `<div class="scanTete"><span id="scanLampe" class="lampe" aria-hidden="true"></span><b>${esc(T(TITRES_SCAN[mode] || TITRES_SCAN.entree))}</b><button type="button" class="sm" data-act="scanFermer">${esc(T("Fermer"))}</button></div>
  <div class="scanVue"><video id="scanVideo" playsinline muted></video><div class="scanCadre"></div></div>
  <p id="scanEtat" class="muted" role="status">${esc(T("Ouverture de la caméra…"))}</p>
  <button type="button" id="scanTorche" class="sm" data-act="scanTorche" hidden>🔦 ${esc(T("Lampe"))}</button>
  <div class="bar" style="margin-top:8px"><input id="scanSaisie" class="grow" autocomplete="off" enterkeyhint="done" placeholder="${esc(T("Ou tapez le code (chiffres sous le code-barres)"))}" aria-label="${esc(T("Code du produit"))}"><button type="button" class="pri" data-act="scanValider">${esc(T("Valider"))}</button></div>
  <p class="muted" style="font-size:.85em;margin-bottom:0">${esc(T("Un lecteur de codes-barres USB ou Bluetooth marche aussi : il écrit le code dans ce champ."))}</p>`;
  dlgScan.showModal();
  demarrerCamera();
}
function codeLu(brut) {
  const t = String(brut || "").trim(), s = scan;
  if (!t || !infoCode(t).code) return voyant("ko", "Code non valable. Recommencez ou tapez le code.");
  if (!s || s.lu) return;
  s.lu = true; clearTimeout(s.minuteur);
  voyant("ok", "Code lu ✓");
  /* Le voyant vert reste visible un instant, puis la fiche s'ouvre */
  setTimeout(() => { if (scan !== s) return; fermerScan(); traiterCode(t, s.mode); }, 450);
}
function traiterCode(t, mode) {
  const ic = infoCode(t), a = articleParCode(ic.code);
  if (!ic.code) return;
  if (mode === "code") {
    const inp = dlgForm.elements.code;
    if (inp) { inp.value = ic.code; inp.dispatchEvent(new Event("input", { bubbles: true })); }
    return toast(T("Code lu : {c}", { c: ic.code }));
  }
  if (mode === "vente") {
    if (!a) { toast(T("Produit inconnu : {c}. Enregistrez-le d'abord avec une entrée de stock.", { c: ic.code })); return formVente(); }
    if (stockVendable(a.id) <= 0) { toast(T("Plus de stock pour « {a} ».", { a: a.nom })); return formVente(); }
    const g = ic.g || {}, lp = g.lot ? lotsDe(a.id).find(x => memeNom(x.numero, g.lot) && resteLot(x) > 0) : null;
    ajouterLigneVente(a, lp ? lp.id : ""); return formVente();
  }
  if (!a) return dlgInconnu(ic, mode);
  if (mode === "chercher") return ficheArticle(a);
  if (mode === "sortie") return sortieScannee(a, ic);
  return entreeScannee(a, ic);
}
function entreeScannee(a, ic) {
  const g = ic.g || {};
  formEntree(null, a.id, Object.assign({}, scanMem, { numero: g.lot || "", expiration: g.exp || "", fabrication: g.fab || "", lu: !!(g.lot || g.exp) }), true);
}
function sortieScannee(a, ic) {
  if (stockArticle(a.id) <= 0) { ouvrirScan("sortie"); return voyant("ko", T("Plus de stock pour « {a} ».", { a: a.nom })); }
  const g = ic.g || {};
  const l = g.lot ? lotsDe(a.id).find(x => memeNom(x.numero, g.lot) && resteLot(x) > 0) : null;
  formSortie(null, { articleId: a.id, lotId: l ? l.id : undefined }, true);
}
function dlgInconnu(ic, mode) {
  scanInconnu = { ic, mode };
  const arts = D.articles.slice().sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  ouvrir(`<h3>Produit inconnu</h3>${zoneErr}
  <p>${esc(T("Aucun article n'a ce code :"))} <b class="notr">${esc(ic.code)}</b></p>
  ${ic.g && (ic.g.lot || ic.g.exp) ? `<p class="muted">${esc(T("Lu sur la boîte : lot {l}, expiration {d}.", { l: ic.g.lot || "—", d: ic.g.exp ? fmtD(ic.g.exp) : "—" }))}</p>` : ""}
  ${mode === "sortie" ? `<p class="info">${esc(T("Pour une sortie, le produit doit déjà être en stock. Faites d'abord son entrée."))}</p>` : ""}
  <p class="muted">${esc(T("Créez un nouvel article avec ce code, ou ajoutez ce code à un article qui existe déjà (même médicament, autre boîte ou autre fabricant)."))}</p>
  ${arts.length ? `<label><span>Article existant</span><select name="articleId"><option value="">— choisir —</option>${arts.map(a => `<option value="${a.id}">${esc(a.nom)}</option>`).join("")}</select></label>` : ""}`, v => {
    if (!v.articleId) return "Choisissez l'article.";
    const a = article(v.articleId); ajouterCode(a, ic.code);
    toast(T("Code ajouté à « {a} ».", { a: a.nom }));
    apresOk = () => mode === "chercher" ? ficheArticle(a) : mode === "sortie" ? sortieScannee(a, ic) : entreeScannee(a, ic);
  });
  pied(`<button type="button" data-act="annuler">Annuler</button><button type="button" data-act="scanNouvelArticle">+ Nouvel article avec ce code</button>${arts.length ? `<button type="submit" class="pri">Ajouter le code</button>` : ""}`);
}

const actionsScan = {
  scanEntree: () => ouvrirScan("entree"),
  scanSortie: () => ouvrirScan("sortie"),
  scanArticle: () => ouvrirScan("chercher"),
  scanCode: () => ouvrirScan("code"),
  scanFermer: () => { const m = scan && scan.mode; fermerScan(); if (m === "vente" && venteEnCours) formVente(); },
  scanValider: () => { const i = $("#scanSaisie"); if (i && i.value.trim()) codeLu(i.value); else { voyant("ko", "Tapez d'abord le code."); if (i) i.focus(); } },
  scanTorche: async () => { try { const tr = scan.flux.getVideoTracks()[0]; scan.torche = !scan.torche; await tr.applyConstraints({ advanced: [{ torch: scan.torche }] }); } catch (e) { } },
  scanNouvelArticle: () => {
    const s = scanInconnu; if (!s) return;
    formArticle(null, { code: s.ic.code, ensuite: a => s.mode === "chercher" ? ficheArticle(a) : entreeScannee(a, s.ic) });
  },
  listeFourn: () => listeFournisseurs(),
  nouveauFourn: () => formFournisseur(null, true),
  editFourn: id => formFournisseur((D.fournisseurs || []).find(f => f.id === id), true),
  supprFourn: () => {
    const f = (D.fournisseurs || []).find(x => x.id === dlgForm.dataset.id); if (!f) return;
    confirmer(T("Supprimer le fournisseur « {f} » ?", { f: f.nom }), () => { D.fournisseurs = D.fournisseurs.filter(x => x !== f); toast("Fournisseur supprimé."); apresOk = () => listeFournisseurs(); return true; });
  },
};
if (dlgScan) {
  dlgScan.addEventListener("close", () => { if (scan) fermerScan(); });
  dlgScan.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "scanSaisie") { e.preventDefault(); actionsScan.scanValider(); } });
}
window.__stockScan = { analyserGS1, cleCode, infoCode, decoderZXing, lecteurZXing };

/* ------------------------------------------------------------------ */
/* Caisse : vente au patient, encaissement et reçu                      */
/* Chaque vente crée les sorties de stock (lots qui expirent en premier) */
/* et garde son reçu (imprimer, PDF, WhatsApp).                         */
/* ------------------------------------------------------------------ */
const MODES_PAIEMENT = ["Espèces", "Mobile Money", "Carte bancaire", "Crédit (paiera plus tard)", "Autre"];
let venteEnCours = null;
const ventesListe = () => D.ventes || (D.ventes = []);
const heureMaintenant = () => new Date().toTimeString().slice(0, 8);
function numeroRecu(date) {
  const p = "R" + date.replace(/-/g, "").slice(2), n = ventesListe().filter(v => String(v.numero || "").startsWith(p)).length + 1;
  const app = PT && PT.appareil ? "-" + String(PT.appareil).replace(/[^\w]/g, "").slice(0, 2).toUpperCase() : "";
  return `${p}-${String(n).padStart(3, "0")}${app}`;
}
/* Lots à utiliser pour une quantité : le lot lu sur la boîte d'abord, puis ceux qui expirent en premier (jamais un lot périmé) */
function repartirLots(articleId, qte, lotPref, deja) {
  const pris = deja || {};
  const ls = lotsDe(articleId).map(l => ({ l, r: resteLot(l) - (pris[l.id] || 0), st: statut(l.expiration) }))
    .filter(x => x.r > 1e-9 && x.st.c !== "x").sort((a, b) => (b.l.id === lotPref) - (a.l.id === lotPref) || a.st.j - b.st.j);
  const res = []; let reste = qte;
  for (const x of ls) { if (reste <= 1e-9) break; const q = Math.min(reste, x.r); res.push({ lot: x.l, qte: Math.round(q * 1000) / 1000 }); pris[x.l.id] = (pris[x.l.id] || 0) + q; reste -= q; }
  return reste > 1e-9 ? null : res;
}
const stockVendable = id => lotsDe(id).filter(l => statut(l.expiration).c !== "x").reduce((t, l) => t + Math.max(0, resteLot(l)), 0);
function lireVente() {
  const v = venteEnCours; if (!v || !dlg.open) return;
  const el = dlgForm.elements;
  for (const k of ["patient", "tel", "mode", "recu", "remarque", "assureur", "taux", "adherent"]) if (el[k]) v[k] = el[k].value;
  v.lignes.forEach((l, i) => { if (el["q_" + i]) l.qte = el["q_" + i].value; if (el["p_" + i]) l.prix = el["p_" + i].value; });
}
function ajouterLigneVente(a, lotPref) {
  const v = venteEnCours; if (!v || !a) return;
  const ex = v.lignes.find(l => l.articleId === a.id);
  if (ex) ex.qte = String(num(ex.qte) + 1);
  else v.lignes.push({ articleId: a.id, qte: "1", prix: aPrix(a.prixVente) ? String(a.prixVente) : "", lotPref: lotPref || "" });
}
const totalVente = v => v.lignes.reduce((t, l) => t + (aPrix(lirePrix(l.prix)) ? lirePrix(l.prix) * num(l.qte) : 0), 0);
function formVente(nouvelle) {
  if (nouvelle || !venteEnCours) venteEnCours = { patient: "", tel: "", mode: "Espèces", recu: "", remarque: "", assureur: "", taux: "", adherent: "", lignes: [] };
  const v = venteEnCours, dispo = D.articles.filter(a => stockVendable(a.id) > 0).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  ouvrir(`<h3>Nouvelle vente</h3>${zoneErr}<div id="zoneVente">
  <div class="f2"><label><span>Patient ou client</span><input name="patient" value="${esc(v.patient)}" autocomplete="off"></label>
  <label><span>Téléphone (pour envoyer le reçu)</span><input name="tel" type="tel" inputmode="tel" value="${esc(v.tel)}" placeholder="+243…"></label></div>
  ${v.lignes.length ? `<div class="tw"><table class="lignesVente"><thead><tr><th>Article</th><th class="n">Quantité</th><th class="n">${esc(T("Prix ({u})", { u: devise() }))}</th><th class="n">Montant</th><th></th></tr></thead><tbody>
  ${v.lignes.map((l, i) => { const a = article(l.articleId) || { nom: "?" }; const m = aPrix(lirePrix(l.prix)) ? lirePrix(l.prix) * num(l.qte) : null;
    return `<tr><td><b class="notr">${esc(a.nom)}</b><div class="muted">${esc(T("en stock : {n}", { n: fmtN(stockVendable(l.articleId)) }))}</div></td>
    <td class="n"><input name="q_${i}" type="number" min="0" step="any" inputmode="decimal" value="${esc(l.qte)}" style="width:5.5em"></td>
    <td class="n"><input name="p_${i}" type="number" min="0" step="any" inputmode="decimal" value="${esc(l.prix)}" style="width:6.5em"></td>
    <td class="n" id="mt_${i}">${m === null ? "—" : fmtPrix(m)}</td>
    <td><button type="button" class="sm dan" data-act="venteRetirer" data-id="${i}" aria-label="Retirer">✕</button></td></tr>`; }).join("")}
  </tbody></table></div>` : `<p class="muted">${esc(T("Ajoutez les produits vendus : choisissez-les dans la liste ou scannez-les."))}</p>`}
  <div class="bar"><select name="ajout" class="grow" aria-label="${esc(T("Produit à ajouter"))}"><option value="">${esc(T("— ajouter un produit —"))}</option>${dispo.map(a => `<option value="${a.id}">${esc(a.nom)} (${fmtN(stockVendable(a.id))} ${esc(a.unite)})</option>`).join("")}</select>
  <button type="button" data-act="venteAjouter">+ Ajouter</button><button type="button" class="pri" data-act="scanVente">📷 Scanner</button></div>
  <fieldset class="blocFourn"><legend>Assurance ou mutuelle</legend>
  <div class="f2"><label><span>Assurance ou mutuelle</span><select name="assureur"><option value="">${esc(T("Aucune : le patient paie tout"))}</option>${assureursListe().slice().sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map(a => `<option value="${a.id}"${a.id === v.assureur ? " selected" : ""}>${esc(a.nom)}</option>`).join("")}</select></label>
  <label><span>Part payée par l'assurance (%)</span><input name="taux" type="number" min="0" max="100" step="any" value="${esc(v.taux)}"></label>
  <label><span>N° d'adhérent ou de carte</span><input name="adherent" value="${esc(v.adherent)}"></label></div>
  <button type="button" class="sm" data-act="assListeVente">🛡 ${esc(T("Gérer les assurances"))}</button></fieldset>
  <div class="totalVente" id="totalVente">${esc(T("Total : {m}", { m: fmtPrix(totalVente(v)) }))}</div>
  <div class="partsVente" id="partsVente" hidden></div>
  <div class="f2"><label><span>Mode de paiement</span><select name="mode">${opts(MODES_PAIEMENT, v.mode)}</select></label>
  <label><span>${esc(T("Montant reçu ({u})", { u: devise() }))}</span><input name="recu" type="number" min="0" step="any" inputmode="decimal" value="${esc(v.recu)}"></label></div>
  <div class="info" id="monnaie" hidden></div>
  <label><span>Remarque</span><input name="remarque" value="${esc(v.remarque)}"></label></div>`, f => {
    lireVente();
    if (!v.lignes.length) return "Ajoutez au moins un produit.";
    for (const l of v.lignes) {
      const a = article(l.articleId); if (!a) return "Produit introuvable.";
      if (num(l.qte) <= 0) return T("Quantité manquante pour « {a} ».", { a: a.nom });
      if (!aPrix(lirePrix(l.prix))) return T("Prix de vente manquant pour « {a} ».", { a: a.nom });
    }
    /* Répartition sur les lots, tout ou rien */
    const pris = {}, parts = [];
    for (const l of v.lignes) {
      const a = article(l.articleId), r = repartirLots(a.id, num(l.qte), l.lotPref, pris);
      if (!r) return T("Stock insuffisant pour « {a} » : il reste {n} {u} (lots non périmés).", { a: a.nom, n: fmtN(stockVendable(a.id)), u: a.unite });
      parts.push({ l, a, r });
    }
    const date = aujourdhui(), id = uid(), total = Math.round(totalVente(v) * 100) / 100;
    const as = v.assureur ? assureur(v.assureur) : null, taux = as ? num(v.taux) : 0;
    if (as && (v.taux === "" || taux < 0 || taux > 100)) return "La part de l'assurance doit être entre 0 et 100 %.";
    const pa = as ? Math.round(total * taux) / 100 : 0, pp = Math.round((total - pa) * 100) / 100;
    const recu = lirePrix(v.recu);
    if (v.mode === "Espèces" && aPrix(recu) && recu + 1e-9 < pp) return T("Le montant reçu est plus petit que le total ({m}).", { m: fmtPrix(pp) });
    const vente = { id, cree: maintenantISO(), numero: numeroRecu(date), date, heure: heureMaintenant(), patient: v.patient.trim(), tel: v.tel.trim(), mode: v.mode, recu: aPrix(recu) ? recu : null, total, remarque: v.remarque.trim(), lignes: [], sortieIds: [], par: (utilisateurCourant() || {}).user || "" };
    if (as) Object.assign(vente, { assureurId: as.id, assureurNom: as.nom, taux, adherent: v.adherent.trim(), partAssurance: pa, partPatient: pp });
    for (const { l, a, r } of parts) {
      const prix = lirePrix(l.prix);
      vente.lignes.push({ articleId: a.id, nom: a.nom, unite: a.unite, qte: num(l.qte), prix, lots: r.map(x => x.lot.numero) });
      for (const x of r) { const sid = uid(); D.sorties.push({ id: sid, cree: maintenantISO(), articleId: a.id, lotId: x.lot.id, qte: x.qte, motif: "vente", date, service: "", beneficiaire: vente.patient || T("Vente {n}", { n: vente.numero }), prixVente: prix, venteId: id }); vente.sortieIds.push(sid); }
      a.prixVente = prix;
    }
    ventesListe().push(vente);
    venteEnCours = null;
    toast(T("Vente enregistrée : reçu {n}.", { n: vente.numero }));
    apresOk = () => ouvrirRecu(vente);
  });
  dlg.classList.add("large");
  pied(`<button type="button" data-act="venteAbandon">Annuler</button><button type="submit" class="pri">💰 Encaisser et faire le reçu</button>`);
  dlgForm.dataset.id = "";
  const el = dlgForm.elements;
  const maj = () => {
    lireVente();
    v.lignes.forEach((l, i) => { const z = $("#mt_" + i); if (z) z.textContent = aPrix(lirePrix(l.prix)) ? fmtPrix(lirePrix(l.prix) * num(l.qte)) : "—"; });
    const tt = totalVente(v), r = lirePrix(v.recu), z = $("#monnaie"), as = v.assureur ? assureur(v.assureur) : null;
    const pa = as ? Math.round(tt * num(v.taux)) / 100 : 0, t = tt - pa, zp = $("#partsVente");
    $("#totalVente").textContent = T("Total : {m}", { m: fmtPrix(tt) });
    zp.hidden = !as; if (as) zp.textContent = T("Part assurance : {a} · Part patient à payer : {p}", { a: fmtPrix(pa), p: fmtPrix(t) });
    z.hidden = !(aPrix(r) && r > 0);
    if (!z.hidden) z.textContent = r + 1e-9 >= t ? T("Monnaie à rendre : {m}", { m: fmtPrix(r - t) }) : T("Il manque {m}.", { m: fmtPrix(t - r) });
  };
  $("#zoneVente").addEventListener("input", maj); maj();
  el.assureur.addEventListener("change", () => { const a = assureur(el.assureur.value); el.taux.value = a ? a.taux : ""; maj(); });
  if (el.ajout) el.ajout.addEventListener("change", () => { if (el.ajout.value) actionsCaisse.venteAjouter(); });
}
/* En-tête des factures : nom (Réglages, sinon nom de l'établissement), adresse, téléphone, e-mail, mention */
function enteteFacture() {
  const f = D.reglages.facture || {}, infos = [];
  if (f.adresse) infos.push([T("Adresse"), f.adresse]);
  if (f.tel) infos.push([T("Téléphone"), f.tel]);
  if (f.email) infos.push([T("Adresse e-mail"), f.email]);
  if (f.mention) infos.push([T("Mention"), f.mention]);
  return { nom: f.nom || D.reglages.clinique || CLINIQUE_DEFAUT, infos };
}
function numeroFacture(date) {
  const p = "F" + date.replace(/-/g, "").slice(2), n = [...D.sorties, ...D.utilisations].filter(x => String(x.numeroFacture || "").startsWith(p)).length + 1;
  const app = PT && PT.appareil ? "-" + String(PT.appareil).replace(/[^\w]/g, "").slice(0, 2).toUpperCase() : "";
  return `${p}-${String(n).padStart(3, "0")}${app}`;
}
function modeleFacture(x, lignes, infos, fichier) {
  const tot = lignes.reduce((t, l) => t + (aPrix(l.prix) ? l.prix * l.qte : 0), 0);
  return {
    clinique: enteteFacture().nom, titre: T("FACTURE"), numero: T("Facture n° {n}", { n: x.numeroFacture }), titreDoc: T("Facture n° {n}", { n: x.numeroFacture }),
    infos: [...enteteFacture().infos, [T("Date"), dateHeure(x.date, x)], ...infos],
    entetes: [T("N°"), T("Article"), T("Quantité"), T("Prix unitaire"), T("Montant")], align: ["center", "left", "right", "right", "right"], W: [0.06, 0.44, 0.14, 0.18, 0.18],
    lignes: lignes.map((l, i) => [String(i + 1), l.nom, `${fmtN(l.qte)} ${l.unite || ""}`.trim(), fmtPrix(l.prix), aPrix(l.prix) ? fmtPrix(l.prix * l.qte) : "—"]),
    obsTitre: "", obs: "", notes: [T("Total : {m}", { m: fmtPrix(tot) }), T("Merci de votre confiance.")],
    signatures: [T("Pour l'établissement"), T("Reçu par")], champsSig: [T("Nom :"), T("Signature :")],
    edite: editeLe() + " · APSA Clinique · APSA", fichier: `facture_${x.numeroFacture}`,
  };
}
function modeleFactureSortie(s) {
  if (!s.numeroFacture) s.numeroFacture = numeroFacture(s.date || aujourdhui());
  const a = article(s.articleId) || { nom: "?" }, l = lot(s.lotId) || {};
  const infos = [[T("Patient / bénéficiaire"), s.beneficiaire || "—"], ...(s.service ? [[T("Service"), T(s.service)]] : []), [T("Motif"), T(MOTIFS[s.motif] || s.motif)]];
  return modeleFacture(s, [{ nom: a.nom + (l.numero ? " (" + T("lot {l}", { l: l.numero }) + ")" : ""), qte: num(s.qte), unite: a.unite, prix: s.prixVente }], infos);
}
function modeleFactureActe(u) {
  if (!u.numeroFacture) u.numeroFacture = numeroFacture(u.date || aujourdhui());
  const e = D.equipements.find(x => x.id === u.equipementId) || { nom: "?" };
  return modeleFacture(u, [{ nom: T("Actes avec : {e}", { e: e.nom }), qte: num(u.actes), unite: "", prix: u.prixActe }], [[T("Patient / bénéficiaire"), u.patient || "—"], ...(e.service ? [[T("Service"), T(e.service)]] : [])]);
}
let factureOuverte = null;
function ouvrirFacture(m) {
  factureOuverte = m;
  ouvrir(`<h3>${esc(m.titreDoc)}</h3><div class="recuApercu">${htmlReq(m)}</div>`, () => true);
  dlg.classList.add("large");
  pied(`<button type="button" data-act="factWa">💬 WhatsApp</button><button type="button" data-act="factPdf">📕 PDF</button><button type="button" data-act="factImpr">🖨 Imprimer</button><button type="submit" class="pri">Fermer</button>`);
  sauver();
}
function texteFacture(m) { return [m.clinique, m.numero, ...m.infos.map(([a, b]) => `${a} : ${b}`), ...m.lignes.map(l => `• ${l[1]} × ${l[2]} = ${l[4]}`), ...m.notes, m.edite || editeLe()].join("\n"); }
function modeleRecu(v) {
  const lignes = v.lignes.map((l, i) => [String(i + 1), l.nom + (l.lots && l.lots.length ? " (" + T("lot {l}", { l: l.lots.join(", ") }) + ")" : ""), `${fmtN(l.qte)} ${l.unite || ""}`.trim(), fmtPrix(l.prix), fmtPrix(l.prix * l.qte)]);
  const notes = [T("Total : {m}", { m: fmtPrix(v.total) })];
  if (v.assureurId) notes.push(T("Part payée par {a} ({t} %) : {m}", { a: v.assureurNom, t: fmtN(v.taux), m: fmtPrix(v.partAssurance) }) + (v.adherent ? " · " + T("N° d'adhérent : {n}", { n: v.adherent }) : ""), T("Part payée par le patient : {m}", { m: fmtPrix(partPatient(v)) }));
  if (aPrix(v.recu)) notes.push(T("Montant reçu : {m}", { m: fmtPrix(v.recu) }), T("Monnaie rendue : {m}", { m: fmtPrix(Math.max(0, v.recu - partPatient(v))) }));
  if (v.annule) notes.push(T("REÇU ANNULÉ le {d}", { d: fmtD(v.annuleLe) }));
  notes.push(T("Merci de votre confiance."));
  return {
    clinique: enteteFacture().nom, titre: T("FACTURE"), numero: T("Facture n° {n}", { n: v.numero }), titreDoc: T("Facture n° {n}", { n: v.numero }),
    infos: [...enteteFacture().infos, [T("Date"), `${fmtD(v.date)} ${v.heure || ""}`.trim()], [T("Patient ou client"), v.patient || "—"], ...(v.tel ? [[T("Téléphone"), v.tel]] : []), [T("Mode de paiement"), T(v.mode)], ...(v.par ? [[T("Caissier"), v.par]] : [])],
    entetes: [T("N°"), T("Article"), T("Quantité"), T("Prix unitaire"), T("Montant")],
    align: ["center", "left", "right", "right", "right"], W: [0.06, 0.44, 0.14, 0.18, 0.18],
    lignes, obsTitre: T("Remarque"), obs: v.remarque || "", notes,
    signatures: [T("Caissier")], champsSig: [T("Signature :")],
    edite: editeLe() + " · APSA Clinique · APSA", fichier: `recu_${v.numero}`,
  };
}
function texteRecu(v) {
  const L = [enteteFacture().nom, T("Facture n° {n}", { n: v.numero }) + ` · ${fmtD(v.date)} ${v.heure || ""}`];
  if (v.patient) L.push(T("Patient ou client") + " : " + v.patient);
  for (const l of v.lignes) L.push(`• ${l.nom} × ${fmtN(l.qte)} = ${fmtPrix(l.prix * l.qte)}`);
  L.push(T("Total : {m}", { m: fmtPrix(v.total) }) + ` (${T(v.mode)})`);
  if (v.assureurId) L.push(T("Part payée par {a} ({t} %) : {m}", { a: v.assureurNom, t: fmtN(v.taux), m: fmtPrix(v.partAssurance) }), T("Part payée par le patient : {m}", { m: fmtPrix(partPatient(v)) }));
  if (v.annule) L.push(T("REÇU ANNULÉ le {d}", { d: fmtD(v.annuleLe) }));
  L.push(T("Merci de votre confiance."));
  return L.join("\n");
}
function ouvrirRecu(v) {
  if (!v) return;
  ouvrir(`<h3>${esc(T("Reçu n° {n}", { n: v.numero }))}</h3>${v.annule ? `<div class="info" style="background:var(--rouge-bg);color:var(--rouge)">${esc(T("REÇU ANNULÉ le {d}", { d: fmtD(v.annuleLe) }))}</div>` : ""}
  <div class="recuApercu">${htmlReq(modeleRecu(v))}</div>`, () => true);
  dlg.classList.add("large");
  pied(`${v.annule ? "" : `<button type="button" class="dan" data-act="venteAnnuler" data-id="${v.id}" style="margin-right:auto">Annuler le reçu</button>`}<button type="button" data-act="recuWa" data-id="${v.id}">💬 WhatsApp</button><button type="button" data-act="recuPdf" data-id="${v.id}">📕 PDF</button><button type="button" data-act="recuImprimer" data-id="${v.id}">🖨 Imprimer</button><button type="submit" class="pri">Fermer</button>`);
  dlgForm.dataset.id = v.id;
}
VUES.caisse = () => {
  const j = filtres.caisseJour || aujourdhui();
  const vs = ventesListe().filter(v => v.date === j).sort((a, b) => String(b.heure || "").localeCompare(String(a.heure || "")) || String(b.numero).localeCompare(String(a.numero)));
  const ok = vs.filter(v => !v.annule), tot = ok.reduce((t, v) => t + partPatient(v), 0), totAss = ok.reduce((t, v) => t + partAssurance(v), 0);
  const parMode = MODES_PAIEMENT.map(m => [m, ok.filter(v => v.mode === m).reduce((t, v) => t + partPatient(v), 0)]).filter(x => x[1] > 0);
  const dues = assureursListe().reduce((t, a) => t + aReclamer(a).reduce((s, v) => s + partAssurance(v), 0), 0);
  return `<h2>Caisse</h2>
  <p class="sub">Vendez aux patients, encaissez et donnez le reçu. Le stock baisse tout seul, en prenant d'abord les lots qui expirent le plus tôt.</p>
  <div class="bar noprint"><button class="pri" data-act="nouvelleVente">💰 Nouvelle vente</button><button class="pri" data-act="scanVenteNouvelle">📷 Scanner</button>
  <button data-act="assListe">🛡 Assurances</button><input type="date" data-f="caisseJour" value="${esc(j)}" aria-label="${esc(T("Jour"))}" style="width:auto"><button data-act="csv" data-id="ventes">Exporter (Excel)</button></div>
  <div class="grid"><div class="card kpi g"><div class="v">${fmtPrix(tot)}</div><div class="l">${esc(T("encaissé le {d}", { d: fmtD(j) }))}</div></div>
  <div class="card kpi"><div class="v">${ok.length}</div><div class="l">${esc(T("ventes"))}</div></div>
  ${totAss ? `<div class="card kpi"><div class="v">${fmtPrix(totAss)}</div><div class="l">${esc(T("part des assurances ce jour"))}</div></div>` : ""}
  ${dues ? `<button class="card kpi o" data-act="assListe"><div class="v">${fmtPrix(dues)}</div><div class="l">${esc(T("à réclamer aux assurances"))}</div></button>` : ""}
  ${parMode.map(([m, t]) => `<div class="card kpi"><div class="v">${fmtPrix(t)}</div><div class="l">${esc(T(m))}</div></div>`).join("")}</div>
  ${vs.length ? `<div class="tw"><table class="stack"><thead><tr><th>Heure</th><th>N° de reçu</th><th>Patient ou client</th><th>Articles</th><th class="n">Montant</th><th>Paiement</th><th class="noprint"></th></tr></thead><tbody>
  ${vs.map(v => `<tr${v.annule ? ` class="annule"` : ""}><td>${esc(v.heure || "")}</td><td class="notr">${esc(v.numero)}</td><td>${esc(v.patient || "—")}</td><td>${v.lignes.map(l => `<div><span class="notr">${esc(l.nom)}</span> × ${fmtN(l.qte)}</div>`).join("")}</td>
  <td class="n">${fmtPrix(v.total)}${v.assureurId ? `<div class="muted">${esc(T("dont {a} : {m}", { a: v.assureurNom, m: fmtPrix(v.partAssurance) }))}</div>` : ""}${v.annule ? `<div><span class="pill r">${esc(T("Annulé"))}</span></div>` : ""}</td><td>${esc(T(v.mode))}</td>
  <td class="acts noprint"><button class="sm" data-act="voirRecu" data-id="${v.id}">${esc(T("Reçu"))}</button></td></tr>`).join("")}
  </tbody></table></div>` : `<div class="card empty">${esc(T("Aucune vente ce jour-là."))}</div>`}`;
};
const actionsCaisse = {
  factureSortie: id => { const s = D.sorties.find(x => x.id === id); if (!s) return; const vt = s.venteId && ventesListe().find(v => v.id === s.venteId); if (vt) return ouvrirRecu(vt); ouvrirFacture(modeleFactureSortie(s)); },
  factureActe: id => { const u = D.utilisations.find(x => x.id === id); if (u) ouvrirFacture(modeleFactureActe(u)); },
  factImpr: () => factureOuverte && imprimerModele(factureOuverte),
  factPdf: () => { const m = factureOuverte; if (!m) return; telecharger(m.fichier + ".pdf", pourPdf(() => pdfReq(m)), "application/pdf"); if (!LANGUES_NON_LATINES.has(LANGUE)) toast("Facture téléchargée en PDF."); },
  factWa: () => { const m = factureOuverte; if (m) window.open(`https://wa.me/?text=${encodeURIComponent(texteFacture(m))}`, "_blank", "noopener"); },
  nouvelleVente: () => formVente(true),
  scanVenteNouvelle: () => { venteEnCours = { patient: "", tel: "", mode: "Espèces", recu: "", remarque: "", lignes: [] }; ouvrirScan("vente"); },
  scanVente: () => { lireVente(); ouvrirScan("vente"); },
  venteAjouter: () => { lireVente(); const s = dlgForm.elements.ajout; const a = s && article(s.value); if (!a) return; ajouterLigneVente(a); formVente(); },
  venteRetirer: id => { lireVente(); venteEnCours.lignes.splice(+id, 1); formVente(); },
  venteAbandon: () => { venteEnCours = null; fermer(); },
  assListeVente: () => { lireVente(); listeAssureurs(); },
  venteReprendre: () => formVente(),
  voirRecu: id => ouvrirRecu(ventesListe().find(v => v.id === id)),
  recuImprimer: id => imprimerModele(modeleRecu(ventesListe().find(v => v.id === id))),
  recuPdf: id => { const v = ventesListe().find(x => x.id === id); const m = modeleRecu(v); telecharger(m.fichier + ".pdf", pourPdf(() => pdfReq(m)), "application/pdf"); if (!LANGUES_NON_LATINES.has(LANGUE)) toast("Reçu téléchargé en PDF."); },
  recuWa: id => { const v = ventesListe().find(x => x.id === id); const n = chiffresTel(v.tel); window.open(`https://wa.me/${n}?text=${encodeURIComponent(texteRecu(v))}`, "_blank", "noopener"); },
  venteAnnuler: id => {
    const v = ventesListe().find(x => x.id === id); if (!v || v.annule) return;
    confirmer(T("Annuler le reçu n° {n} ? Les produits reviennent dans le stock et le montant n'est plus compté.", { n: v.numero }), () => {
      const ids = new Set(v.sortieIds || []); D.sorties = D.sorties.filter(s => !ids.has(s.id) && s.venteId !== v.id);
      v.annule = true; v.annuleLe = aujourdhui(); v.annulePar = (utilisateurCourant() || {}).user || "";
      toast(T("Reçu {n} annulé.", { n: v.numero })); apresOk = () => ouvrirRecu(v); return true;
    });
  },
};

/* ------------------------------------------------------------------ */
/* Assurances et mutuelles : part assurance / part patient, relevés     */
/* ------------------------------------------------------------------ */
const TYPES_ASSUREUR = ["Assurance", "Mutuelle de santé", "Employeur", "Programme ou ONG", "Autre"];
const assureursListe = () => D.assureurs || (D.assureurs = []);
const assureur = id => assureursListe().find(a => a.id === id) || null;
const partAssurance = v => num(v.partAssurance);
const partPatient = v => v.partPatient !== undefined && v.partPatient !== null ? num(v.partPatient) : num(v.total);
const aReclamer = a => ventesListe().filter(v => !v.annule && v.assureurId === a.id && !v.assurancePayee && partAssurance(v) > 0);
function formAssureur(a) {
  const n = !a; a = a || { type: "Mutuelle de santé", taux: 80 };
  ouvrir(`<h3>${n ? "Nouvelle assurance ou mutuelle" : "Modifier l'assurance ou la mutuelle"}</h3>${zoneErr}
  <div class="f2"><label><span>Nom *</span><input name="nom" required value="${esc(a.nom)}"></label>
  <label><span>Type</span><select name="type">${opts(TYPES_ASSUREUR, a.type)}</select></label>
  <label><span>Part payée par l'assurance (%)</span><input name="taux" type="number" min="0" max="100" step="any" value="${esc(a.taux ?? "")}"></label>
  <label><span>Téléphone</span><input name="tel" type="tel" value="${esc(a.tel)}"></label>
  <label><span>Adresse e-mail</span><input name="email" type="email" value="${esc(a.email)}"></label></div>
  <label><span>Remarques</span><textarea name="notes" rows="2">${esc(a.notes)}</textarea></label>`, v => {
    if (!v.nom) return "Le nom est obligatoire.";
    if (assureursListe().some(x => x.id !== a.id && memeNom(x.nom, v.nom))) return "Une assurance porte déjà ce nom.";
    const t = num(v.taux); if (v.taux === "" || t < 0 || t > 100) return "La part de l'assurance doit être entre 0 et 100 %.";
    if (v.email && !EMAIL_OK.test(v.email)) return "L'adresse e-mail n'est pas valide.";
    const o = { nom: v.nom, type: v.type, taux: t, tel: v.tel, email: v.email, notes: v.notes };
    if (n) assureursListe().push({ id: uid(), cree: maintenantISO(), ...o }); else Object.assign(a, o, { modifie: maintenantISO() });
    toast(n ? "Assurance ajoutée." : "Assurance modifiée.");
    apresOk = () => listeAssureurs();
  });
  const nv = n ? 0 : ventesListe().filter(v => v.assureurId === a.id).length;
  pied(`${!n && !nv ? `<button type="button" class="dan" data-act="assSuppr" style="margin-right:auto">Supprimer</button>` : ""}<button type="button" data-act="assListe">Annuler</button><button type="submit" class="pri">Enregistrer</button>`);
  dlgForm.dataset.id = a.id || "";
}
function listeAssureurs() {
  const as = assureursListe().slice().sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  ouvrir(`<h3>Assurances et mutuelles</h3>
  <p class="muted" style="margin-top:0">La part de l'assurance est notée sur chaque vente. Le relevé liste ce que chaque assurance doit encore : imprimez-le ou envoyez-le, puis marquez-le payé.</p>
  ${as.length ? `<div class="tw"><table class="stack"><thead><tr><th>Assurance ou mutuelle</th><th class="n">Part</th><th class="n">À réclamer</th><th></th></tr></thead><tbody>${as.map(a => { const r = aReclamer(a), t = r.reduce((s, v) => s + partAssurance(v), 0);
    return `<tr><td><b class="notr">${esc(a.nom)}</b><div class="muted">${esc(T(a.type || ""))}${a.tel ? " · " + esc(a.tel) : ""}</div></td><td class="n">${fmtN(num(a.taux))} %</td><td class="n">${fmtPrix(t)}<div class="muted">${esc(T("{n} vente(s)", { n: r.length }))}</div></td>
    <td class="acts"><button type="button" class="sm" data-act="assReleve" data-id="${a.id}">${esc(T("Relevé"))}</button><button type="button" class="sm" data-act="assEdit" data-id="${a.id}">${esc(T("Modifier"))}</button></td></tr>`; }).join("")}</tbody></table></div>`
    : `<div class="card empty">${esc(T("Aucune assurance pour l'instant."))}</div>`}`, () => true);
  dlg.classList.add("large");
  pied(`<button type="button" data-act="assNouveau">+ Nouvelle assurance ou mutuelle</button>${venteEnCours ? `<button type="submit" class="pri" data-act="venteReprendre">${esc(T("Retour à la vente"))}</button>` : `<button type="submit" class="pri">Fermer</button>`}`);
  dlgForm.dataset.id = "";
}
function modeleReleve(a) {
  const vs = aReclamer(a).sort((x, y) => (x.date + x.heure).localeCompare(y.date + y.heure));
  const tot = vs.reduce((s, v) => s + partAssurance(v), 0);
  return {
    clinique: D.reglages.clinique || CLINIQUE_DEFAUT, titre: T("RELEVÉ DES SOINS À REMBOURSER"), numero: a.nom, titreDoc: T("Relevé : {a}", { a: a.nom }),
    infos: [[T("Assurance ou mutuelle"), a.nom], [T("Date"), fmtD(aujourdhui())], [T("Nombre de reçus"), String(vs.length)], [T("Total à rembourser"), fmtPrix(tot)]],
    entetes: [T("Date"), T("N° de reçu"), T("Patient ou client"), T("N° d'adhérent"), T("Total"), T("Part assurance")],
    align: ["left", "left", "left", "left", "right", "right"], W: [0.13, 0.17, 0.24, 0.16, 0.15, 0.15],
    lignes: vs.map(v => [fmtD(v.date), v.numero, v.patient || "—", v.adherent || "—", fmtPrix(v.total), fmtPrix(partAssurance(v))]),
    obsTitre: "", obs: "", notes: [T("Total à rembourser : {m}", { m: fmtPrix(tot) })],
    signatures: [T("Pour l'établissement"), T("Pour l'assurance")], champsSig: [T("Nom :"), T("Signature :"), T("Date :")],
    edite: editeLe() + " · APSA Clinique · APSA", fichier: `releve_${a.nom.replace(/[^\w-]+/g, "_")}_${aujourdhui()}`,
  };
}
function ouvrirReleve(a) {
  const vs = aReclamer(a);
  ouvrir(`<h3>${esc(T("Relevé : {a}", { a: a.nom }))}</h3><div class="recuApercu">${htmlReq(modeleReleve(a))}</div>`, () => true);
  dlg.classList.add("large");
  pied(`<button type="button" data-act="assListe">Retour</button>${vs.length ? `<button type="button" data-act="assPaye" data-id="${a.id}">${esc(T("✓ Marquer comme payé"))}</button><button type="button" data-act="assReleveCsv" data-id="${a.id}">Excel</button><button type="button" data-act="assRelevePdf" data-id="${a.id}">📕 PDF</button><button type="button" data-act="assReleveImpr" data-id="${a.id}">🖨 Imprimer</button>` : ""}<button type="submit" class="pri">Fermer</button>`);
  dlgForm.dataset.id = a.id;
}
Object.assign(actionsCaisse, {
  assListe: () => listeAssureurs(),
  assNouveau: () => formAssureur(null),
  assEdit: id => formAssureur(assureur(id)),
  assSuppr: () => { const a = assureur(dlgForm.dataset.id); if (!a) return; confirmer(T("Supprimer « {a} » ?", { a: a.nom }), () => { D.assureurs = assureursListe().filter(x => x !== a); toast("Assurance supprimée."); apresOk = () => listeAssureurs(); return true; }); },
  assReleve: id => ouvrirReleve(assureur(id)),
  assReleveImpr: id => imprimerModele(modeleReleve(assureur(id))),
  assRelevePdf: id => { const m = modeleReleve(assureur(id)); telecharger(m.fichier + ".pdf", pourPdf(() => pdfReq(m)), "application/pdf"); if (!LANGUES_NON_LATINES.has(LANGUE)) toast("Relevé téléchargé en PDF."); },
  assReleveCsv: id => { const m = modeleReleve(assureur(id)); telecharger(m.fichier + ".csv", csv([m.entetes, ...m.lignes]), "text/csv;charset=utf-8"); },
  assPaye: id => {
    const a = assureur(id), vs = aReclamer(a), t = vs.reduce((s, v) => s + partAssurance(v), 0);
    confirmer(T("« {a} » a payé {m} pour {n} reçu(s) ? Ces reçus seront marqués payés.", { a: a.nom, m: fmtPrix(t), n: vs.length }), () => {
      const j = aujourdhui(); for (const v of vs) { v.assurancePayee = true; v.assurancePayeeLe = j; }
      toast("Relevé marqué payé."); apresOk = () => listeAssureurs(); return true;
    });
  },
});

/* ------------------------------------------------------------------ */
/* Bons de commande aux fournisseurs (étape 4, 19 décembre 2026)       */
/* L'application propose les articles sous le seuil ; le bon est envoyé */
/* par l'utilisateur lui-même (WhatsApp, e-mail, PDF, papier).          */
/* ------------------------------------------------------------------ */
const STATUTS_CMD = { brouillon: "Préparé", envoye: "Envoyé", recu: "Reçu", annule: "Annulé" };
const commandesListe = () => (D.commandes = D.commandes || []);
let cmdEnCours = null, commandeOuverte = null;
function numeroCommande(date) {
  const p = "BC" + date.replace(/-/g, "").slice(2), n = commandesListe().filter(c => String(c.numero || "").startsWith(p)).length + 1;
  const app = PT && PT.appareil ? "-" + String(PT.appareil).replace(/[^\w]/g, "").slice(0, 2).toUpperCase() : "";
  return `${p}-${String(n).padStart(3, "0")}${app}`;
}
/* Dernier fournisseur chez qui l'article a été acheté */
function dernierFournisseur(aid) {
  const l = lotsDe(aid).filter(x => x.fournisseur).sort((a, b) => String(b.dateEntree || "").localeCompare(String(a.dateEntree || "")))[0];
  return l ? l.fournisseur : "";
}
/* Articles sous le seuil, avec la quantité proposée : de quoi revenir à 2 fois le seuil,
   ou 1 mois de consommation moyenne si elle est plus grande */
function articlesACommander(fourn) {
  const prop = new Map(rapProp("", 1).L.map(x => [x.a.id, x.q]));
  return D.articles.map(a => {
    const s = num(a.seuil), st = stockUtilisable(a.id);
    if (!(s > 0 && st <= s)) return null;
    const f = dernierFournisseur(a.id);
    if (fourn !== undefined && f !== fourn) return null;
    return { a, st, s, f, q: Math.max(1, Math.ceil(2 * s - st), prop.get(a.id) || 0) };
  }).filter(Boolean).sort((x, y) => parNom(x.a.nom, y.a.nom));
}
const ligneCmd = (a, qte) => ({ articleId: a.id, qte: String(qte), prix: aPrix(a.prixAchat) ? String(a.prixAchat) : "" });
const totalCmd = c => c.lignes.reduce((t, l) => t + (aPrix(lirePrix(l.prix)) ? lirePrix(l.prix) * num(l.qte) : 0), 0);
function lireCmd() {
  const c = cmdEnCours; if (!c || !dlg.open) return;
  const el = dlgForm.elements;
  for (const k of ["fournisseur", "date", "livraison", "remarque"]) if (el[k]) c[k] = el[k].value;
  c.lignes.forEach((l, i) => { if (el["cq_" + i]) l.qte = el["cq_" + i].value; if (el["cp_" + i]) l.prix = el["cp_" + i].value; });
}
function formCommande(c) {
  if (c) cmdEnCours = { id: c.id, fournisseur: c.fournisseur, date: c.date, livraison: c.livraison || "", remarque: c.remarque || "", lignes: c.lignes.map(l => ({ articleId: l.articleId, qte: String(l.qte), prix: aPrix(l.prix) ? String(l.prix) : "" })) };
  const v = cmdEnCours, f = fournisseurParNom(v.fournisseur);
  ouvrir(`<h3>${v.id ? "Modifier le bon de commande" : "Nouveau bon de commande"}</h3>${zoneErr}<div id="zoneCmd">
  <div class="f2"><label><span>Fournisseur *</span><input name="fournisseur" list="listeFourn" required value="${esc(v.fournisseur)}" autocomplete="off"></label>
  <label><span>Date</span><input name="date" type="date" value="${esc(v.date)}"></label>
  <label><span>Livraison souhaitée le</span><input name="livraison" type="date" value="${esc(v.livraison)}"></label></div>
  <datalist id="listeFourn">${nomsFournisseurs().map(n => `<option value="${esc(n)}">`).join("")}</datalist>
  ${f ? liensContact(f) : ""}
  ${v.lignes.length ? `<div class="tw"><table class="lignesVente"><thead><tr><th>Article</th><th class="n">Quantité</th><th class="n">${esc(T("Prix ({u})", { u: devise() }))}</th><th class="n">Montant</th><th></th></tr></thead><tbody>
  ${v.lignes.map((l, i) => { const a = article(l.articleId) || { nom: "?" }; const m = aPrix(lirePrix(l.prix)) ? lirePrix(l.prix) * num(l.qte) : null;
    return `<tr><td><b class="notr">${esc(a.nom)}</b><div class="muted">${esc(T("en stock : {n}", { n: fmtN(stockUtilisable(l.articleId)) }))}${num(a.seuil) ? " · " + esc(T("Seuil")) + " " + fmtN(num(a.seuil)) : ""}</div></td>
    <td class="n"><input name="cq_${i}" type="number" min="0" step="any" inputmode="decimal" value="${esc(l.qte)}" style="width:5.5em"></td>
    <td class="n"><input name="cp_${i}" type="number" min="0" step="any" inputmode="decimal" value="${esc(l.prix)}" style="width:6.5em"></td>
    <td class="n" id="cm_${i}">${m === null ? "—" : fmtPrix(m)}</td>
    <td><button type="button" class="sm dan" data-act="cmdRetirer" data-id="${i}" aria-label="Retirer">✕</button></td></tr>`; }).join("")}
  </tbody></table></div>` : `<p class="muted">${esc(T("Ajoutez les produits à commander."))}</p>`}
  <div class="bar"><select name="ajoutCmd" class="grow" aria-label="${esc(T("Produit à ajouter"))}"><option value="">${esc(T("— ajouter un produit —"))}</option>${D.articles.slice().sort((a, b) => parNom(a.nom, b.nom)).map(a => `<option value="${a.id}">${esc(a.nom)} (${fmtN(stockUtilisable(a.id))} ${esc(a.unite)})</option>`).join("")}</select>
  <button type="button" data-act="cmdAjouter">+ Ajouter</button><button type="button" data-act="cmdSousSeuil">📉 ${esc(T("Ajouter les articles sous le seuil"))}</button></div>
  <div class="totalVente" id="totalCmd">${esc(T("Total estimé : {m}", { m: fmtPrix(totalCmd(v)) }))}</div>
  <label><span>Remarque</span><input name="remarque" value="${esc(v.remarque)}"></label></div>`, () => {
    lireCmd();
    if (!v.fournisseur.trim()) return "Écrivez le fournisseur.";
    const lignes = v.lignes.filter(l => num(l.qte) > 0);
    if (!lignes.length) return "Ajoutez au moins un produit.";
    for (const l of lignes) if (l.prix !== "" && !(lirePrix(l.prix) >= 0)) return T("Prix invalide pour « {a} ».", { a: (article(l.articleId) || {}).nom || "?" });
    const o = { fournisseur: v.fournisseur.trim(), date: v.date || aujourdhui(), livraison: v.livraison || "", remarque: v.remarque.trim(),
      lignes: lignes.map(l => { const a = article(l.articleId) || {}; return { articleId: l.articleId, nom: a.nom || "?", unite: a.unite || "", qte: num(l.qte), prix: aPrix(lirePrix(l.prix)) ? lirePrix(l.prix) : null }; }) };
    let c = v.id && commandesListe().find(x => x.id === v.id);
    if (c) Object.assign(c, o, { modifie: maintenantISO() });
    else { c = { id: uid(), cree: maintenantISO(), numero: numeroCommande(o.date), statut: "brouillon", recues: 0, par: (utilisateurCourant() || {}).user || "", ...o }; commandesListe().push(c); }
    if (!fournisseurParNom(o.fournisseur)) enregistrerFournisseur(o.fournisseur, {});
    cmdEnCours = null;
    toast(T("Bon de commande {n} enregistré.", { n: c.numero }));
    apresOk = () => ouvrirCommande(c);
  });
  dlg.classList.add("large");
  pied(`<button type="button" data-act="cmdAbandon">Annuler</button><button type="submit" class="pri">Enregistrer le bon de commande</button>`);
  const z = $("#zoneCmd");
  z.addEventListener("input", () => {
    lireCmd();
    v.lignes.forEach((l, i) => { const e = $("#cm_" + i); if (e) e.textContent = aPrix(lirePrix(l.prix)) ? fmtPrix(lirePrix(l.prix) * num(l.qte)) : "—"; });
    $("#totalCmd").textContent = T("Total estimé : {m}", { m: fmtPrix(totalCmd(v)) });
  });
  dlgForm.elements.ajoutCmd.addEventListener("change", () => { if (dlgForm.elements.ajoutCmd.value) actionsCaisse.cmdAjouter(); });
  dlgForm.elements.fournisseur.addEventListener("change", () => { lireCmd(); formCommande(); });
}
function nouvelleCommande(fourn) {
  cmdEnCours = { fournisseur: fourn || "", date: aujourdhui(), livraison: "", remarque: "", lignes: articlesACommander(fourn === undefined || fourn === null ? undefined : fourn).map(x => ligneCmd(x.a, x.q)) };
  formCommande();
}
function modeleCommande(c) {
  const f = fournisseurParNom(c.fournisseur) || {};
  const infosF = [[T("Fournisseur"), c.fournisseur], ...(f.tel ? [[T("Téléphone"), f.tel]] : []), ...(f.email ? [[T("Adresse e-mail"), f.email]] : []), ...(f.adresse ? [[T("Adresse"), f.adresse]] : [])];
  const tot = c.lignes.reduce((t, l) => t + (aPrix(l.prix) ? l.prix * l.qte : 0), 0);
  const notes = [T("Total estimé : {m}", { m: fmtPrix(tot) })];
  if (c.statut === "annule") notes.push(T("BON DE COMMANDE ANNULÉ"));
  notes.push(T("Merci de confirmer la disponibilité, les prix et la date de livraison."));
  return {
    clinique: enteteFacture().nom, titre: T("BON DE COMMANDE"), numero: T("Bon de commande n° {n}", { n: c.numero }), titreDoc: T("Bon de commande n° {n}", { n: c.numero }),
    infos: [...enteteFacture().infos, [T("Date"), dateHeure(c.date, c)], ...infosF, ...(c.livraison ? [[T("Livraison souhaitée le"), fmtD(c.livraison)]] : [])],
    entetes: [T("N°"), T("Article"), T("Quantité"), T("Prix unitaire"), T("Montant")], align: ["center", "left", "right", "right", "right"], W: [0.06, 0.44, 0.14, 0.18, 0.18],
    lignes: c.lignes.map((l, i) => [String(i + 1), l.nom, `${fmtN(l.qte)} ${l.unite || ""}`.trim(), aPrix(l.prix) ? fmtPrix(l.prix) : "—", aPrix(l.prix) ? fmtPrix(l.prix * l.qte) : "—"]),
    obsTitre: T("Remarque"), obs: c.remarque || "", notes,
    signatures: [T("Pour l'établissement"), T("Pour le fournisseur")], champsSig: [T("Nom :"), T("Signature :")],
    edite: editeLe() + " · APSA Clinique · APSA", fichier: `bon_de_commande_${c.numero}`,
  };
}
function texteCommande(c) {
  const m = modeleCommande(c);
  return [m.clinique, m.numero, `${T("Date")} : ${dateHeure(c.date, c)}`, ...(c.livraison ? [`${T("Livraison souhaitée le")} : ${fmtD(c.livraison)}`] : []), "",
    ...c.lignes.map(l => `• ${l.nom} : ${fmtN(l.qte)} ${l.unite || ""}`.trim() + (aPrix(l.prix) ? ` × ${fmtPrix(l.prix)}` : "")), "", ...m.notes, ...(c.remarque ? [c.remarque] : []), m.edite].join("\n");
}
const pilleCmd = s => `<span class="pill ${s === "recu" ? "g" : s === "annule" ? "r" : s === "envoye" ? "o" : ""}">${esc(T(STATUTS_CMD[s] || s))}</span>`;
function ouvrirCommande(c) {
  if (!c) return; commandeOuverte = c;
  const f = fournisseurParNom(c.fournisseur) || {};
  const actif = c.statut !== "annule" && c.statut !== "recu";
  ouvrir(`<h3>${esc(T("Bon de commande n° {n}", { n: c.numero }))} ${pilleCmd(c.statut)}</h3>
  ${c.envoyeLe ? `<p class="muted">${esc(T("Envoyé le {d} à {h}", { d: fmtD(jourLocal(c.envoyeLe)), h: hms(c.envoyeLe) }))}</p>` : ""}
  ${c.statut === "envoye" && c.recues ? `<p class="muted">${esc(T("Entrées déjà enregistrées : {n} sur {m}", { n: c.recues, m: c.lignes.length }))}</p>` : ""}
  ${liensContact(f)}
  <div class="recuApercu">${htmlReq(modeleCommande(c))}</div>`, () => true);
  dlg.classList.add("large");
  pied(`${actif ? `<button type="button" class="dan" data-act="cmdAnnuler" data-id="${c.id}" style="margin-right:auto">Annuler le bon</button>` : ""}
  ${actif ? `<button type="button" data-act="cmdModifier" data-id="${c.id}">Modifier</button>` : ""}
  <button type="button" data-act="cmdWa" data-id="${c.id}">💬 WhatsApp</button>${f.email ? `<button type="button" data-act="cmdMail" data-id="${c.id}">✉️ E-mail</button>` : ""}
  <button type="button" data-act="cmdPdf" data-id="${c.id}">📕 PDF</button><button type="button" data-act="cmdWord" data-id="${c.id}">📄 Word</button><button type="button" data-act="cmdImpr" data-id="${c.id}">🖨 Imprimer</button>
  ${c.statut === "brouillon" ? `<button type="button" data-act="cmdEnvoye" data-id="${c.id}">✓ Marquer comme envoyé</button>` : ""}
  ${actif ? `<button type="button" class="pri" data-act="cmdRecevoir" data-id="${c.id}">📦 Réception : enregistrer les entrées</button>` : `<button type="submit" class="pri">Fermer</button>`}`);
}
/* Réception : une fiche d'entrée par ligne (lot et date d'expiration à remplir), l'une après l'autre */
function recevoirCommande(c) {
  const i = c.recues || 0;
  if (i >= c.lignes.length) { c.statut = "recu"; c.recuLe = maintenantISO(); sauver(); rendre(); toast(T("Commande {n} reçue : toutes les entrées sont enregistrées.", { n: c.numero })); return; }
  const l = c.lignes[i], a = article(l.articleId);
  if (!a) { c.recues = i + 1; return recevoirCommande(c); }
  formEntree(null, a.id, { qte: l.qte, prixAchat: aPrix(l.prix) ? l.prix : undefined, fournisseur: c.fournisseur, note: T("Bon de commande n° {n}", { n: c.numero }),
    ensuite: () => { c.recues = i + 1; if (c.statut === "brouillon") c.statut = "envoye"; sauver(); recevoirCommande(c); } });
  toast(T("Article {i} sur {n} : écrivez le lot et la date d'expiration.", { i: i + 1, n: c.lignes.length }));
}
VUES.commandes = () => {
  const bas = articlesACommander(), parF = {};
  for (const x of bas) (parF[x.f] = parF[x.f] || []).push(x);
  const cs = commandesListe().slice().sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.numero).localeCompare(String(a.numero)));
  return `<h2>Commandes</h2>
  <p class="sub">Quand un article passe sous son seuil, l'application le propose ici. Préparez le bon de commande, envoyez-le au fournisseur, puis enregistrez la livraison.</p>
  <div class="bar noprint"><button class="pri" data-act="cmdNouvelle">+ Nouveau bon de commande</button><button data-act="listeFourn">🏭 Fournisseurs</button><button data-act="csv" data-id="commandes">Exporter (Excel)</button></div>
  <h3>${esc(T("Articles sous le seuil ({n})", { n: bas.length }))}</h3>
  ${bas.length ? `<div class="tw"><table class="stack"><thead><tr><th>Article</th><th class="n">En stock</th><th class="n">Seuil</th><th class="n">${esc(T("À commander"))}</th><th>${esc(T("Dernier fournisseur"))}</th></tr></thead><tbody>
  ${bas.map(x => `<tr class="lr"><td><b class="notr">${esc(x.a.nom)}</b></td><td class="n">${fmtN(x.st)} ${esc(x.a.unite)}</td><td class="n">${fmtN(x.s)}</td><td class="n">${fmtN(x.q)}</td><td>${esc(x.f || "—")}</td></tr>`).join("")}
  </tbody></table></div>
  <div class="bar noprint">${Object.keys(parF).sort(parNom).map(f => `<button data-act="cmdPourFourn" data-id="${esc(f)}">🛒 ${esc(f ? T("Bon pour {f} ({n})", { f, n: parF[f].length }) : T("Bon sans fournisseur connu ({n})", { n: parF[f].length }))}</button>`).join("")}</div>`
  : `<div class="card empty">${esc(T("Aucun article sous le seuil. Écrivez un seuil minimum sur chaque article pour que l'application vous prévienne."))}</div>`}
  <h3>${esc(T("Bons de commande"))}</h3>
  ${cs.length ? `<div class="tw"><table class="stack"><thead><tr><th>N°</th><th>Date</th><th>Fournisseur</th><th class="n">Articles</th><th class="n">${esc(T("Total estimé"))}</th><th>État</th><th class="noprint"></th></tr></thead><tbody>
  ${cs.map(c => `<tr${c.statut === "annule" ? ` class="annule"` : ""}><td class="notr"><b>${esc(c.numero)}</b></td><td>${fmtD(c.date)}${quand(c, c.date) ? `<div class="muted">${esc(quand(c, c.date))}</div>` : ""}</td><td>${esc(c.fournisseur)}</td><td class="n">${c.lignes.length}</td><td class="n">${fmtPrix(c.lignes.reduce((t, l) => t + (aPrix(l.prix) ? l.prix * l.qte : 0), 0))}</td><td>${pilleCmd(c.statut)}</td>
  <td class="acts noprint"><button class="sm" data-act="cmdVoir" data-id="${c.id}">${esc(T("Voir"))}</button></td></tr>`).join("")}
  </tbody></table></div>` : `<div class="card empty">${esc(T("Aucun bon de commande pour l'instant."))}</div>`}`;
};
Object.assign(actionsCaisse, {
  cmdNouvelle: () => nouvelleCommande(),
  cmdPourFourn: id => nouvelleCommande(id || ""),
  cmdAjouter: () => { lireCmd(); const s = dlgForm.elements.ajoutCmd; const a = s && article(s.value); if (!a || !cmdEnCours) return; if (!cmdEnCours.lignes.some(l => l.articleId === a.id)) cmdEnCours.lignes.push(ligneCmd(a, Math.max(1, Math.ceil(2 * num(a.seuil) - stockUtilisable(a.id))))); formCommande(); },
  cmdSousSeuil: () => { lireCmd(); if (!cmdEnCours) return; let n = 0; for (const x of articlesACommander()) if (!cmdEnCours.lignes.some(l => l.articleId === x.a.id)) { cmdEnCours.lignes.push(ligneCmd(x.a, x.q)); n++; } formCommande(); toast(n ? T("{n} article(s) ajouté(s).", { n }) : T("Aucun autre article sous le seuil.")); },
  cmdRetirer: id => { lireCmd(); if (cmdEnCours) cmdEnCours.lignes.splice(+id, 1); formCommande(); },
  cmdAbandon: () => { cmdEnCours = null; fermer(); },
  cmdVoir: id => ouvrirCommande(commandesListe().find(c => c.id === id)),
  cmdModifier: id => formCommande(commandesListe().find(c => c.id === id)),
  cmdImpr: id => imprimerModele(modeleCommande(commandesListe().find(c => c.id === id))),
  cmdPdf: id => { const c = commandesListe().find(x => x.id === id); if (!c) return; let m; const pdf = pourPdf(() => { m = modeleCommande(c); return pdfReq(m); }); telecharger(m.fichier + ".pdf", pdf, "application/pdf"); if (!LANGUES_NON_LATINES.has(LANGUE)) toast("Bon de commande téléchargé en PDF."); },
  cmdWord: id => { const c = commandesListe().find(x => x.id === id); if (!c) return; const m = modeleCommande(c); telecharger(m.fichier + ".docx", docxReq(m), "application/vnd.openxmlformats-officedocument.wordprocessingml.document"); toast("Bon de commande téléchargé en Word (modifiable)."); },
  cmdWa: id => { const c = commandesListe().find(x => x.id === id); if (!c) return; const f = fournisseurParNom(c.fournisseur) || {}; const num_ = chiffresTel(f.whatsapp || ""); window.open(`https://wa.me/${num_}?text=${encodeURIComponent(texteCommande(c))}`, "_blank", "noopener"); },
  cmdMail: id => { const c = commandesListe().find(x => x.id === id); if (!c) return; const f = fournisseurParNom(c.fournisseur) || {}; if (!f.email) return; window.open(`mailto:${encodeURIComponent(f.email)}?subject=${encodeURIComponent(T("Bon de commande n° {n}", { n: c.numero }) + " · " + enteteFacture().nom)}&body=${encodeURIComponent(texteCommande(c))}`, "_blank"); },
  cmdEnvoye: id => { const c = commandesListe().find(x => x.id === id); if (!c) return; c.statut = "envoye"; c.envoyeLe = maintenantISO(); sauver(); rendre(); ouvrirCommande(c); toast("Bon de commande marqué envoyé."); },
  cmdRecevoir: id => { const c = commandesListe().find(x => x.id === id); if (c) recevoirCommande(c); },
  cmdAnnuler: id => { const c = commandesListe().find(x => x.id === id); if (!c) return; confirmer(T("Annuler le bon de commande n° {n} ? Il reste dans la liste, marqué annulé.", { n: c.numero }), () => { c.statut = "annule"; c.annuleLe = maintenantISO(); toast(T("Bon de commande {n} annulé.", { n: c.numero })); }); },
});

/* ------------------------------------------------------------------ */
/* Dossiers patients chiffrés, laboratoire et comptabilité (étape 6)   */
/* ------------------------------------------------------------------ */
/* Chaque dossier est chiffré (AES-GCM 256 bits) avec la « clé des dossiers ». Cette clé n'est gardée
   que chiffrée, une fois pour chaque compte autorisé (administrateur, personnel soignant), avec une
   clé tirée de son mot de passe (PBKDF2-SHA-256). Les dossiers ne sont en clair qu'en mémoire,
   pendant la session. Sans le mot de passe d'un compte autorisé, personne ne peut les lire. */
const ROLES_DOSSIERS = new Set(["admin", "soignant"]);
const DOS = { raw: null, cle: null, cache: new Map(), enCours: new Set() };
const clesDossiers = () => (D.clesDossiers = D.clesDossiers || []);
const dossiersListe = () => (D.dossiers = D.dossiers || []);
/* L'identifiant de la clé ne montre pas le nom d'utilisateur (il part en clair vers le serveur de partage) */
const idCle = u => "k" + empreinteTexte("dossiers:" + String(u || "").trim().toLowerCase());
const peutDossiers = () => ROLES_DOSSIERS.has(role());
const dossiersOuverts = () => !!DOS.cle && peutDossiers();
const octets = s => new TextEncoder().encode(s);
async function cleMdp(mdp, sel, iter) {
  const k = await crypto.subtle.importKey("raw", octets(mdp), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: octets("dossiers:" + sel), iterations: iter }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function aesChiffrer(cle, u8) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cle, u8));
  const o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return b64.enc(o);
}
async function aesDechiffrer(cle, s) { const u = b64.dec(s); return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.subarray(0, 12) }, cle, u.subarray(12))); }
async function poserCle(raw) { DOS.raw = raw; DOS.cle = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]); DOS.cache.clear(); DOS.enCours.clear(); }
function fermerDossiers() { DOS.raw = null; DOS.cle = null; DOS.cache.clear(); DOS.enCours.clear(); }
/* Donne l'accès aux dossiers à un compte : la clé est chiffrée avec son mot de passe */
async function envelopperCle(user, mdp) {
  if (!DOS.raw || !window.crypto || !crypto.subtle) return false;
  const sel = hex(crypto.getRandomValues(new Uint8Array(16))), iter = 150000;
  const o = { id: idCle(user), sel, iter, w: await aesChiffrer(await cleMdp(mdp, sel, iter), DOS.raw), maj: maintenantISO() };
  const L = clesDossiers(), i = L.findIndex(x => x.id === o.id); if (i >= 0) L[i] = o; else L.push(o);
  return true;
}
function retirerCle(user) { const L = clesDossiers(), i = L.findIndex(x => x.id === idCle(user)); if (i >= 0) L.splice(i, 1); }
/* À la connexion : ouvre la clé des dossiers ; la crée au tout premier usage */
async function ouvrirCleDossiers(user, mdp, roleU) {
  try {
    if (!window.crypto || !crypto.subtle || !ROLES_DOSSIERS.has(roleU)) return false;
    const e = clesDossiers().find(x => x.id === idCle(user));
    if (e) { await poserCle(await aesDechiffrer(await cleMdp(mdp, e.sel, e.iter), e.w)); return true; }
    if (!clesDossiers().length && !dossiersListe().length) { await poserCle(crypto.getRandomValues(new Uint8Array(32))); await envelopperCle(user, mdp); sauver(); return true; }
  } catch (err) { }
  return false;
}
/* Déchiffre en mémoire les dossiers nouveaux ou changés (sur ce téléphone ou un autre) */
function majCache() {
  if (!DOS.cle) return;
  const ids = new Set();
  for (const d of dossiersListe()) {
    ids.add(d.id); const c = DOS.cache.get(d.id);
    if ((c && (c.local || c.v === d.v)) || DOS.enCours.has(d.v)) continue;
    DOS.enCours.add(d.v); const cle = DOS.cle;
    aesDechiffrer(cle, d.v).then(u => {
      if (DOS.cle !== cle) return; const cur = DOS.cache.get(d.id); if (cur && cur.local) return;
      DOS.cache.set(d.id, { v: d.v, rec: JSON.parse(new TextDecoder().decode(u)) });
      if (["patients", "labo"].includes(onglet) && !dlg.open) rendre();
    }).catch(() => { }).finally(() => DOS.enCours.delete(d.v));
  }
  for (const [id, c] of [...DOS.cache]) if (!ids.has(id) && !c.local) DOS.cache.delete(id);
}
const patientsListe = () => { majCache(); return [...DOS.cache.values()].map(c => c.rec).filter(Boolean); };
const patient = id => { const c = DOS.cache.get(id); return c && c.rec; };
async function persisterDossier(rec) {
  DOS.cache.set(rec.id, { v: null, rec, local: true });
  const cle = DOS.cle; if (!cle) return;
  const v = await aesChiffrer(cle, octets(JSON.stringify(rec)));
  const L = dossiersListe(), o = { id: rec.id, v, maj: maintenantISO() }, i = L.findIndex(x => x.id === rec.id);
  if (i >= 0) L[i] = o; else L.push(o);
  DOS.cache.set(rec.id, { v, rec });
  sauver();
}
function numeroPatient() {
  const n = patientsListe().reduce((m, p) => Math.max(m, +(String(p.numero || "").match(/^P(\d+)/) || [0, 0])[1]), 0) + 1;
  const app = PT && PT.appareil ? "-" + String(PT.appareil).replace(/[^\w]/g, "").slice(0, 2).toUpperCase() : "";
  return "P" + String(n).padStart(5, "0") + app;
}
const agePatient = p => { if (!p.naissance) return p.age ? T("{n} an(s)", { n: p.age }) : ""; const a = new Date(aujourdhui()).getFullYear() - new Date(p.naissance).getFullYear() - (aujourdhui().slice(5) < p.naissance.slice(5) ? 1 : 0); return a >= 1 ? T("{n} an(s)", { n: a }) : T("moins d'un an"); };
const SEXES = ["Féminin", "Masculin"];
function blocVerrouDossiers() {
  if (!peutDossiers()) return `<div class="card empty">${esc(T("Les dossiers patients sont réservés aux administrateurs et au personnel soignant."))}</div>`;
  const u = utilisateurCourant(), aCle = u && clesDossiers().some(x => x.id === idCle(u.user)), vide_ = !clesDossiers().length && !dossiersListe().length;
  if (!aCle && !vide_) return `<div class="card empty">${esc(T("Votre compte n'a pas encore accès aux dossiers. Un administrateur doit vous donner un nouveau mot de passe dans Réglages."))}</div>`;
  return `<div class="card"><h3 style="margin-top:0">🔒 ${esc(T("Dossiers protégés"))}</h3>
  <p>${esc(T("Les dossiers patients sont chiffrés. Écrivez votre mot de passe pour les ouvrir sur ce téléphone."))}</p>
  <div class="bar"><input type="password" id="mdpDossiers" autocomplete="current-password" aria-label="${esc(T("Mot de passe"))}" class="grow"><button class="pri" data-act="patOuvrir">${esc(T("Ouvrir les dossiers"))}</button></div></div>`;
}
VUES.patients = () => {
  const tete = `<h2>Patients</h2><p class="sub">Dossiers des patients : identité, visites et examens. Ils sont chiffrés et seuls les administrateurs et le personnel soignant peuvent les ouvrir.</p>`;
  if (!dossiersOuverts()) return tete + blocVerrouDossiers();
  const q = (filtres.patQ || "").trim().toLowerCase();
  const L = patientsListe().filter(p => !q || [p.nom, p.numero, p.tel].some(x => String(x || "").toLowerCase().includes(q))).sort((a, b) => parNom(a.nom || "", b.nom || ""));
  const der = p => [...(p.visites || []), ...(p.examens || [])].map(x => x.date).sort().pop();
  return tete + `<div class="bar noprint"><button class="pri" data-act="patNouveau">+ Nouveau patient</button><input type="search" data-f="patQ" value="${esc(filtres.patQ || "")}" placeholder="${esc(T("Nom, n° de dossier ou téléphone"))}" class="grow"><button data-act="patFermer">🔒 ${esc(T("Fermer les dossiers"))}</button></div>
  ${L.length ? `<div class="tw"><table class="stack"><thead><tr><th>N°</th><th>${esc(T("Nom"))}</th><th>${esc(T("Sexe et âge"))}</th><th>Téléphone</th><th>${esc(T("Dernière visite"))}</th><th class="noprint"></th></tr></thead><tbody>
  ${L.map(p => `<tr><td class="notr"><b>${esc(p.numero)}</b></td><td class="notr">${esc(p.nom)}</td><td>${esc([p.sexe ? T(p.sexe) : "", agePatient(p)].filter(Boolean).join(", "))}</td><td class="notr">${esc(p.tel || "")}</td><td>${der(p) ? fmtD(der(p)) : "—"}</td><td class="acts noprint"><button class="sm" data-act="patVoir" data-id="${p.id}">${esc(T("Ouvrir"))}</button></td></tr>`).join("")}
  </tbody></table></div>` : `<div class="card empty">${esc(T(q ? "Aucun patient ne correspond." : "Aucun dossier pour l'instant."))}</div>`}`;
};
function formPatient(p) {
  const n = !p; p = p || {};
  ouvrir(`<h3>${n ? "Nouveau patient" : "Modifier le dossier"}</h3>${zoneErr}
  <div class="f2"><label><span>Nom complet *</span><input name="nom" required value="${esc(p.nom)}" autocomplete="off"></label>
  <label><span>Sexe</span><select name="sexe"><option value=""></option>${SEXES.map(s => `<option value="${s}"${s === p.sexe ? " selected" : ""}>${esc(T(s))}</option>`).join("")}</select></label>
  <label><span>Date de naissance</span><input name="naissance" type="date" max="${aujourdhui()}" value="${esc(p.naissance)}"></label>
  <label><span>Âge (si la date n'est pas connue)</span><input name="age" type="number" min="0" max="130" value="${esc(p.age)}"></label>
  <label><span>Téléphone</span><input name="tel" type="tel" inputmode="tel" value="${esc(p.tel)}" placeholder="+243…"></label>
  <label><span>Adresse</span><input name="adresse" value="${esc(p.adresse)}"></label></div>
  <label><span>Allergies</span><input name="allergies" value="${esc(p.allergies)}"></label>
  <label><span>Antécédents</span><textarea name="antecedents" rows="2">${esc(p.antecedents || "")}</textarea></label>
  <label><span>Remarque</span><textarea name="notes" rows="2">${esc(p.notes || "")}</textarea></label>
  ${n ? "" : traceFiche(p)}`, v => {
    if (!dossiersOuverts()) return "Les dossiers sont fermés. Ouvrez-les avec votre mot de passe.";
    if (!v.nom.trim()) return "Écrivez le nom du patient.";
    const o = { nom: v.nom.trim(), sexe: v.sexe, naissance: v.naissance, age: v.age, tel: v.tel.trim(), adresse: v.adresse.trim(), allergies: v.allergies.trim(), antecedents: v.antecedents.trim(), notes: v.notes.trim() };
    const rec = n ? { id: uid(), numero: numeroPatient(), cree: maintenantISO(), par: (utilisateurCourant() || {}).user || "", visites: [], examens: [], ...o } : Object.assign({}, p, o, { modifie: maintenantISO() });
    persisterDossier(rec);
    toast(n ? T("Dossier {n} créé.", { n: rec.numero }) : "Dossier modifié.");
    apresOk = () => ficheDossier(rec.id);
  });  pied(boutonsStd(""));
}
function ficheDossier(id) {
  const p = patient(id); if (!p) return;
  const vis = (p.visites || []).slice().sort((a, b) => String(b.date + b.cree).localeCompare(String(a.date + a.cree)));
  const exa = (p.examens || []).slice().sort((a, b) => String(b.date + b.cree).localeCompare(String(a.date + a.cree)));
  ouvrir(`<h3 class="notr">${esc(p.nom)} · ${esc(p.numero)}</h3>
  <p class="muted">${esc([p.sexe ? T(p.sexe) : "", agePatient(p), p.tel, p.adresse].filter(Boolean).join(" · "))}</p>
  ${p.allergies ? `<div class="info" style="background:var(--rouge-bg);color:var(--rouge)">${esc(T("Allergies : {a}", { a: p.allergies }))}</div>` : ""}
  ${p.antecedents ? `<p><b>${esc(T("Antécédents"))} :</b> ${esc(p.antecedents)}</p>` : ""}
  <div class="bar"><button type="button" class="pri" data-act="visNouvelle" data-id="${p.id}">+ ${esc(T("Visite"))}</button><button type="button" class="pri" data-act="exaNouveau" data-id="${p.id}">🔬 + ${esc(T("Examen"))}</button><button type="button" data-act="patModifier" data-id="${p.id}">Modifier</button><button type="button" data-act="patImpr" data-id="${p.id}">🖨 Imprimer</button><button type="button" data-act="patPdf" data-id="${p.id}">📕 PDF</button></div>
  <h3>${esc(T("Visites ({n})", { n: vis.length }))}</h3>
  ${vis.length ? vis.map(x => `<div class="card" style="margin-bottom:8px"><b>${esc(dateHeure(x.date, x))}</b>${x.par ? ` · <span class="notr">${esc(x.par)}</span>` : ""}<button type="button" class="sm" data-act="visModifier" data-id="${p.id}|${x.id}" style="float:right">Modifier</button>
    ${x.motif ? `<div><b>${esc(T("Motif"))} :</b> ${esc(x.motif)}</div>` : ""}${x.examen ? `<div><b>${esc(T("Examen clinique"))} :</b> ${esc(x.examen)}</div>` : ""}${x.diagnostic ? `<div><b>${esc(T("Diagnostic"))} :</b> ${esc(x.diagnostic)}</div>` : ""}${x.traitement ? `<div><b>${esc(T("Traitement"))} :</b> ${esc(x.traitement)}</div>` : ""}</div>`).join("") : `<p class="muted">${esc(T("Aucune visite."))}</p>`}
  <h3>${esc(T("Examens de laboratoire ({n})", { n: exa.length }))}</h3>
  ${exa.length ? `<div class="tw"><table class="stack"><thead><tr><th>Date</th><th>${esc(T("Examen"))}</th><th>${esc(T("Résultat"))}</th><th class="noprint"></th></tr></thead><tbody>${exa.map(x => `<tr><td>${esc(dateHeure(x.date, x))}</td><td>${esc(x.examen)}</td><td>${x.statut === "rendu" ? esc([x.resultat, x.unite].filter(Boolean).join(" ")) + (x.interpretation ? ` <span class="pill ${/Anormal|Positif/.test(x.interpretation) ? "r" : "g"}">${esc(T(x.interpretation))}</span>` : "") : `<span class="pill o">${esc(T("En attente"))}</span>`}</td><td class="acts noprint"><button type="button" class="sm" data-act="exaResultat" data-id="${p.id}|${x.id}">${esc(T(x.statut === "rendu" ? "Modifier" : "Résultat"))}</button>${x.statut === "rendu" ? `<button type="button" class="sm" data-act="exaImpr" data-id="${p.id}|${x.id}">🖨</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">${esc(T("Aucun examen."))}</p>`}
  ${traceFiche(p)}`, () => true);
  dlg.classList.add("large");
  pied(`<button type="submit" class="pri">Fermer</button>`);
}
function formVisite(p, x) {
  const n = !x; x = x || { date: aujourdhui() };
  ouvrir(`<h3>${n ? "Nouvelle visite" : "Modifier la visite"}</h3><p class="notr muted">${esc(p.nom)} · ${esc(p.numero)}</p>${zoneErr}
  <label><span>Date</span><input name="date" type="date" max="${aujourdhui()}" value="${esc(x.date)}"></label>
  <label><span>Motif de la visite *</span><input name="motif" required value="${esc(x.motif)}"></label>
  <label><span>Examen clinique</span><textarea name="examen" rows="2">${esc(x.examen || "")}</textarea></label>
  <label><span>Diagnostic</span><input name="diagnostic" value="${esc(x.diagnostic)}"></label>
  <label><span>Traitement</span><textarea name="traitement" rows="2">${esc(x.traitement || "")}</textarea></label>
  ${n ? "" : traceFiche(x)}`, v => {
    if (!dossiersOuverts()) return "Les dossiers sont fermés. Ouvrez-les avec votre mot de passe.";
    if (!v.motif.trim()) return "Écrivez le motif de la visite.";
    const o = { date: v.date || aujourdhui(), motif: v.motif.trim(), examen: v.examen.trim(), diagnostic: v.diagnostic.trim(), traitement: v.traitement.trim() };
    const rec = Object.assign({}, p, { visites: (p.visites || []).slice() });
    if (n) rec.visites.push({ id: uid(), cree: maintenantISO(), par: (utilisateurCourant() || {}).user || "", ...o });
    else rec.visites = rec.visites.map(y => y.id === x.id ? Object.assign({}, y, o, { modifie: maintenantISO() }) : y);
    persisterDossier(rec); toast(n ? "Visite enregistrée." : "Visite modifiée.");
    apresOk = () => ficheDossier(p.id);
  });  pied(boutonsStd(""));
}
const EXAMENS_LABO = ["Goutte épaisse (paludisme)", "TDR paludisme", "Hémoglobine", "Numération formule sanguine (NFS)", "Vitesse de sédimentation", "Groupe sanguin et rhésus", "Glycémie", "HbA1c", "Créatinine", "Urée", "Transaminases (ALAT, ASAT)", "Test VIH (dépistage)", "Syphilis (RPR ou TDR)", "Hépatite B (AgHBs)", "Hépatite C", "Widal (fièvre typhoïde)", "Test de grossesse", "Examen d'urine (bandelette)", "Examen des selles", "Crachat (BAAR, tuberculose)", "CRP", "Potassium", "Chlore"];
const INTERPRETATIONS = ["Normal", "Anormal", "Négatif", "Positif"];
function formExamen(p, x, resultat) {
  const n = !x; x = x || { date: aujourdhui() };
  const reactifs = D.articles.filter(a => /Réactif|Consommable/i.test(a.categorie || "") || a.service === "Laboratoire").sort((a, b) => parNom(a.nom, b.nom));
  const avecPatient = !!p;
  ouvrir(`<h3>${n ? "Demande d'examen" : resultat ? "Résultat de l'examen" : "Modifier l'examen"}</h3>${zoneErr}
  ${avecPatient ? `<p class="notr muted">${esc(p.nom)} · ${esc(p.numero)}</p>` : `<label><span>Patient *</span><select name="patientId" required><option value="">— choisir —</option>${patientsListe().sort((a, b) => parNom(a.nom || "", b.nom || "")).map(q => `<option value="${q.id}">${esc(q.nom)} (${esc(q.numero)})</option>`).join("")}</select></label>`}
  <div class="f2"><label><span>Examen *</span><input name="examen" list="listeExamens" required value="${esc(x.examen)}" autocomplete="off"></label>
  <label><span>Date de la demande</span><input name="date" type="date" max="${aujourdhui()}" value="${esc(x.date)}"></label></div>
  <datalist id="listeExamens">${EXAMENS_LABO.map(e => `<option value="${esc(T(e))}">`).join("")}</datalist>
  <fieldset class="blocFourn"><legend>Résultat</legend>
  <div class="f2"><label><span>Résultat</span><input name="resultat" value="${esc(x.resultat)}"></label>
  <label><span>Unité</span><input name="unite" value="${esc(x.unite)}"></label>
  <label><span>Valeurs normales</span><input name="normes" value="${esc(x.normes)}"></label>
  <label><span>Interprétation</span><select name="interpretation"><option value=""></option>${INTERPRETATIONS.map(i => `<option value="${i}"${i === x.interpretation ? " selected" : ""}>${esc(T(i))}</option>`).join("")}</select></label></div>
  <label><span>Remarque du laboratoire</span><input name="remarque" value="${esc(x.remarque)}"></label></fieldset>
  ${x.sortieId ? `<p class="muted">${esc(T("Réactif déjà retiré du stock."))}</p>` : `<fieldset class="blocFourn"><legend>Réactif utilisé (facultatif)</legend>
  <div class="f2"><label><span>Réactif ou consommable</span><select name="reactifId"><option value="">${esc(T("Aucun"))}</option>${reactifs.map(a => `<option value="${a.id}"${a.id === x.reactifId ? " selected" : ""}>${esc(a.nom)} (${fmtN(stockVendable(a.id))} ${esc(a.unite)})</option>`).join("")}</select></label>
  <label><span>Quantité utilisée</span><input name="reactifQte" type="number" min="0" step="any" value="${esc(x.reactifQte ?? "")}"></label></div>
  <p class="muted">${esc(T("Le réactif est retiré du stock quand le résultat est enregistré."))}</p></fieldset>`}
  ${n ? "" : traceFiche(x)}`, v => {
    if (!dossiersOuverts()) return "Les dossiers sont fermés. Ouvrez-les avec votre mot de passe.";
    const pp = p || patient(v.patientId); if (!pp) return "Choisissez le patient.";
    if (!v.examen.trim()) return "Écrivez l'examen demandé.";
    const rendu = !!v.resultat.trim();
    const o = { examen: v.examen.trim(), date: v.date || aujourdhui(), resultat: v.resultat.trim(), unite: v.unite.trim(), normes: v.normes.trim(), interpretation: v.interpretation, remarque: v.remarque.trim(), statut: rendu ? "rendu" : "demande" };
    if (!x.sortieId) { o.reactifId = v.reactifId || ""; o.reactifQte = num(v.reactifQte) || ""; }
    let ex = n ? { id: uid(), cree: maintenantISO(), par: (utilisateurCourant() || {}).user || "", ...o } : Object.assign({}, x, o, { modifie: maintenantISO() });
    if (rendu && !ex.rendu) { ex.rendu = maintenantISO(); ex.technicien = (utilisateurCourant() || {}).user || ""; }
    if (rendu && !ex.sortieId && ex.reactifId && num(ex.reactifQte) > 0) {
      const parts = repartirLots(ex.reactifId, num(ex.reactifQte));
      if (!parts) return T("Stock insuffisant pour le réactif choisi : il reste {n}.", { n: fmtN(stockVendable(ex.reactifId)) });
      const sid = uid();
      parts.forEach((pa, i) => D.sorties.push({ id: i ? uid() : sid, cree: maintenantISO(), articleId: ex.reactifId, lotId: pa.lot.id, qte: pa.qte, date: aujourdhui(), motif: "interne", service: "Laboratoire", beneficiaire: T("Examen de laboratoire") }));
      ex.sortieId = sid;
    }
    const rec = Object.assign({}, pp, { examens: (pp.examens || []).slice() });
    if (n) rec.examens.push(ex); else rec.examens = rec.examens.map(y => y.id === ex.id ? ex : y);
    persisterDossier(rec);
    toast(rendu ? "Résultat enregistré." : "Demande d'examen enregistrée.");
    apresOk = () => onglet === "labo" ? null : ficheDossier(pp.id);
  });  pied(boutonsStd(""));
}
function modeleDossier(p) {
  const lignes = [...(p.visites || []).map(x => [dateHeure(x.date, x), T("Visite"), [x.motif, x.diagnostic && T("Diagnostic") + " : " + x.diagnostic, x.traitement && T("Traitement") + " : " + x.traitement].filter(Boolean).join(" · ")]),
    ...(p.examens || []).map(x => [dateHeure(x.date, x), T("Examen"), x.examen + (x.statut === "rendu" ? " : " + [x.resultat, x.unite, x.interpretation && T(x.interpretation)].filter(Boolean).join(" ") : " (" + T("En attente") + ")")])].sort((a, b) => b[0].localeCompare(a[0]));
  return {
    clinique: enteteFacture().nom, titre: T("DOSSIER DU PATIENT"), numero: T("Dossier n° {n}", { n: p.numero }), titreDoc: T("Dossier n° {n}", { n: p.numero }),
    infos: [[T("Nom"), p.nom], [T("Sexe et âge"), [p.sexe ? T(p.sexe) : "", agePatient(p)].filter(Boolean).join(", ") || "—"], ...(p.tel ? [[T("Téléphone"), p.tel]] : []), ...(p.adresse ? [[T("Adresse"), p.adresse]] : []), ...(p.allergies ? [[T("Allergies"), p.allergies]] : []), ...(p.antecedents ? [[T("Antécédents"), p.antecedents]] : [])],
    entetes: [T("Date"), T("Type"), T("Détail")], align: ["left", "left", "left"], W: [0.24, 0.14, 0.62], lignes,
    obsTitre: T("Remarque"), obs: p.notes || "", notes: [T("Document confidentiel : informations médicales du patient.")],
    signatures: [T("Le soignant")], champsSig: [T("Nom :"), T("Signature :")], edite: editeLe() + " · APSA Clinique · APSA", fichier: `dossier_${p.numero}`,
  };
}
function modeleExamen(p, x) {
  return {
    clinique: enteteFacture().nom, titre: T("RÉSULTAT D'EXAMEN DE LABORATOIRE"), numero: `${p.nom} · ${p.numero}`, titreDoc: T("Résultat d'examen"),
    infos: [...enteteFacture().infos, [T("Patient"), p.nom], [T("Dossier n° {n}", { n: p.numero }), [p.sexe ? T(p.sexe) : "", agePatient(p)].filter(Boolean).join(", ")], [T("Demandé le"), dateHeure(x.date, x)], ...(x.rendu ? [[T("Résultat rendu le"), `${fmtD(jourLocal(x.rendu))} ${hms(x.rendu)}`]] : [])],
    entetes: [T("Examen"), T("Résultat"), T("Unité"), T("Valeurs normales"), T("Interprétation")], align: ["left", "left", "left", "left", "left"], W: [0.3, 0.2, 0.12, 0.2, 0.18],
    lignes: [[x.examen, x.resultat || "—", x.unite || "", x.normes || "", x.interpretation ? T(x.interpretation) : ""]],
    obsTitre: T("Remarque"), obs: x.remarque || "", notes: [T("Document confidentiel : informations médicales du patient.")],
    signatures: [T("Le technicien de laboratoire")], champsSig: [T("Nom :"), T("Signature :")], edite: editeLe() + " · APSA Clinique · APSA", fichier: `examen_${p.numero}_${x.date}`,
  };
}
VUES.labo = () => {
  const tete = `<h2>Laboratoire</h2><p class="sub">Demandes d'examens et résultats des patients. Le réactif utilisé peut être retiré du stock en même temps.</p>`;
  if (!dossiersOuverts()) return tete + blocVerrouDossiers();
  const tous = filtres.laboTous === "1";
  const L = patientsListe().flatMap(p => (p.examens || []).map(x => ({ p, x }))).filter(o => tous || o.x.statut !== "rendu").sort((a, b) => String(b.x.date + b.x.cree).localeCompare(String(a.x.date + a.x.cree)));
  const att = patientsListe().reduce((t, p) => t + (p.examens || []).filter(x => x.statut !== "rendu").length, 0);
  return tete + `<div class="bar noprint"><button class="pri" data-act="exaNouveauLabo">🔬 ${esc(T("Nouvelle demande d'examen"))}</button>
  <button class="sm${tous ? "" : " pri"}" data-act="laboFiltre" data-id="0">${esc(T("En attente ({n})", { n: att }))}</button><button class="sm${tous ? " pri" : ""}" data-act="laboFiltre" data-id="1">${esc(T("Tous les examens"))}</button></div>
  ${L.length ? `<div class="tw"><table class="stack"><thead><tr><th>Date</th><th>Patient</th><th>${esc(T("Examen"))}</th><th>${esc(T("Résultat"))}</th><th class="noprint"></th></tr></thead><tbody>
  ${L.map(({ p, x }) => `<tr><td>${esc(dateHeure(x.date, x))}</td><td class="notr">${esc(p.nom)}<div class="muted">${esc(p.numero)}</div></td><td>${esc(x.examen)}</td><td>${x.statut === "rendu" ? esc([x.resultat, x.unite].filter(Boolean).join(" ")) : `<span class="pill o">${esc(T("En attente"))}</span>`}</td>
  <td class="acts noprint"><button class="sm" data-act="exaResultat" data-id="${p.id}|${x.id}">${esc(T(x.statut === "rendu" ? "Modifier" : "Résultat"))}</button>${x.statut === "rendu" ? `<button class="sm" data-act="exaImpr" data-id="${p.id}|${x.id}">🖨</button><button class="sm" data-act="exaPdf" data-id="${p.id}|${x.id}">PDF</button>` : ""}</td></tr>`).join("")}
  </tbody></table></div>` : `<div class="card empty">${esc(T(tous ? "Aucun examen pour l'instant." : "Aucun examen en attente."))}</div>`}`;
};
/* Comptabilité simple : recettes et dépenses du mois */
const CAT_RECETTES = ["Consultations", "Examens de laboratoire", "Actes et soins", "Hospitalisation", "Subvention ou don", "Autre recette"];
const CAT_DEPENSES = ["Salaires et primes", "Loyer", "Électricité et eau", "Carburant et transport", "Communication", "Entretien et réparations", "Fournitures de bureau", "Impôts et taxes", "Autre dépense"];
const comptaListe = () => (D.compta = D.compta || []);
function mouvementsCompta(mois) {
  const dans = d => String(d || "").slice(0, 7) === mois, L = [];
  for (const v of ventesListe()) if (!v.annule && dans(v.date)) L.push({ auto: 1, type: "recette", date: v.date, cree: v.cree, cat: T("Ventes de la caisse"), lib: T("Facture n° {n}", { n: v.numero }), m: partPatient(v), mode: T(v.mode) });
  for (const v of ventesListe()) if (!v.annule && v.assurancePayee && dans(v.assurancePayeeLe)) L.push({ auto: 1, type: "recette", date: v.assurancePayeeLe, cat: T("Paiements des assurances"), lib: `${v.assureurNom || ""} · ${v.numero}`, m: partAssurance(v), mode: "" });
  for (const l of D.lots) if (aPrix(l.prixAchat) && dans(l.dateEntree)) { const a = article(l.articleId) || {}; L.push({ auto: 1, type: "depense", date: l.dateEntree, cree: l.cree, cat: T("Achats de stock"), lib: `${a.nom || "?"} (${T("lot {l}", { l: l.numero })})`, m: Math.round(l.prixAchat * num(l.qte) * 100) / 100, mode: l.fournisseur || "" }); }
  for (const c of comptaListe()) if (dans(c.date)) L.push({ id: c.id, type: c.type, date: c.date, cree: c.cree, cat: T(c.categorie), lib: c.libelle, m: num(c.montant), mode: c.mode ? T(c.mode) : "" });
  return L.sort((a, b) => String(a.date + (a.cree || "")).localeCompare(String(b.date + (b.cree || ""))));
}
const moisCompta = () => filtres.comptaMois || aujourdhui().slice(0, 7);
VUES.compta = () => {
  const tete = `<h2>Comptabilité</h2><p class="sub">Recettes et dépenses du mois. Les ventes de la caisse, les paiements des assurances et les achats de stock sont comptés tout seuls ; ajoutez le reste à la main.</p>`;
  if (PT && !estAdmin()) return tete + `<div class="card empty">${esc(T("La comptabilité est réservée aux administrateurs."))}</div>`;
  const mois = moisCompta(), L = mouvementsCompta(mois);
  const rec = L.filter(x => x.type === "recette").reduce((t, x) => t + x.m, 0), dep = L.filter(x => x.type === "depense").reduce((t, x) => t + x.m, 0);
  return tete + `<div class="bar noprint"><button class="pri" data-act="comptaAjout" data-id="recette">+ ${esc(T("Recette"))}</button><button class="pri" data-act="comptaAjout" data-id="depense">+ ${esc(T("Dépense"))}</button>
  <input type="month" data-f="comptaMois" value="${esc(mois)}" aria-label="${esc(T("Mois"))}" style="width:auto"><button data-act="comptaCsv">Excel</button><button data-act="comptaPdf">📕 PDF</button><button data-act="comptaImpr">🖨 Imprimer</button></div>
  <div class="grid"><div class="card kpi g"><div class="v">${fmtPrix(rec)}</div><div class="l">${esc(T("Recettes"))}</div></div><div class="card kpi r"><div class="v">${fmtPrix(dep)}</div><div class="l">${esc(T("Dépenses"))}</div></div><div class="card kpi${rec - dep < 0 ? " r" : ""}"><div class="v">${fmtPrix(rec - dep)}</div><div class="l">${esc(T("Solde du mois"))}</div></div></div>
  ${L.length ? `<div class="tw"><table class="stack"><thead><tr><th>Date</th><th>${esc(T("Catégorie"))}</th><th>${esc(T("Libellé"))}</th><th class="n">${esc(T("Recette"))}</th><th class="n">${esc(T("Dépense"))}</th><th class="noprint"></th></tr></thead><tbody>
  ${L.map(x => `<tr><td>${esc(dateHeure(x.date, x))}</td><td>${esc(x.cat)}</td><td>${esc(x.lib || "")}${x.mode ? `<div class="muted">${esc(x.mode)}</div>` : ""}</td><td class="n">${x.type === "recette" ? fmtPrix(x.m) : ""}</td><td class="n">${x.type === "depense" ? fmtPrix(x.m) : ""}</td><td class="acts noprint">${x.id ? `<button class="sm" data-act="comptaModif" data-id="${x.id}">Modifier</button>` : `<span class="muted">${esc(T("automatique"))}</span>`}</td></tr>`).join("")}
  </tbody></table></div>` : `<div class="card empty">${esc(T("Aucune recette ni dépense ce mois-ci."))}</div>`}`;
};
function formCompta(type, c) {
  const n = !c; c = c || { type, date: aujourdhui(), mode: "Espèces" }; type = c.type;
  const cats = type === "recette" ? CAT_RECETTES : CAT_DEPENSES;
  ouvrir(`<h3>${type === "recette" ? (n ? "Nouvelle recette" : "Modifier la recette") : (n ? "Nouvelle dépense" : "Modifier la dépense")}</h3>${zoneErr}
  <div class="f2"><label><span>Date</span><input name="date" type="date" value="${esc(c.date)}"></label>
  <label><span>Catégorie</span><select name="categorie">${opts(cats, c.categorie)}</select></label>
  <label><span>${esc(T("Montant ({u}) *", { u: devise() }))}</span><input name="montant" type="number" min="0" step="any" inputmode="decimal" required value="${esc(c.montant ?? "")}"></label>
  <label><span>Mode de paiement</span><select name="mode">${opts(MODES_PAIEMENT, c.mode)}</select></label></div>
  <label><span>Libellé</span><input name="libelle" value="${esc(c.libelle)}"></label>${n ? "" : traceFiche(c)}`, v => {
    const m = lirePrix(v.montant); if (!(m > 0)) return "Écrivez un montant plus grand que 0.";
    const o = { type, date: v.date || aujourdhui(), categorie: v.categorie, montant: m, mode: v.mode, libelle: v.libelle.trim() };
    if (n) comptaListe().push({ id: uid(), cree: maintenantISO(), par: (utilisateurCourant() || {}).user || "", ...o }); else Object.assign(c, o, { modifie: maintenantISO() });
    toast(type === "recette" ? "Recette enregistrée." : "Dépense enregistrée.");
  });
  pied(boutonsStd(n ? "" : "comptaSuppr"));
  dlgForm.dataset.id = c.id || "";
}
function modeleCompta() {
  const mois = moisCompta(), L = mouvementsCompta(mois), rec = L.filter(x => x.type === "recette").reduce((t, x) => t + x.m, 0), dep = L.filter(x => x.type === "depense").reduce((t, x) => t + x.m, 0);
  return {
    clinique: enteteFacture().nom, titre: T("RECETTES ET DÉPENSES DU MOIS"), numero: nomMois(dateLocale(mois + "-01")), titreDoc: T("Recettes et dépenses"),
    infos: [...enteteFacture().infos, [T("Recettes"), fmtPrix(rec)], [T("Dépenses"), fmtPrix(dep)], [T("Solde du mois"), fmtPrix(rec - dep)]],
    entetes: [T("Date"), T("Catégorie"), T("Libellé"), T("Recette"), T("Dépense")], align: ["left", "left", "left", "right", "right"], W: [0.18, 0.2, 0.32, 0.15, 0.15],
    lignes: L.map(x => [dateHeure(x.date, x), x.cat, x.lib || "", x.type === "recette" ? fmtPrix(x.m) : "", x.type === "depense" ? fmtPrix(x.m) : ""]),
    obsTitre: "", obs: "", notes: [T("Les ventes de la caisse, les paiements des assurances et les achats de stock sont repris automatiquement.")],
    signatures: [T("Établi par"), T("Vérifié par")], champsSig: [T("Nom :"), T("Signature :")], edite: editeLe() + " · APSA Clinique · APSA", fichier: `comptabilite_${mois}`,
  };
}
const exaPar = id => { const [pid, xid] = String(id).split("|"), p = patient(pid); return { p, x: p && (p.examens || []).find(e => e.id === xid) }; };
Object.assign(actionsCaisse, {
  patOuvrir: async () => {
    const el = $("#mdpDossiers"), mdp = el ? el.value : "", u = utilisateurCourant(); if (!u || !mdp) return;
    if (!(await verifierContre(u, mdp))) { toast("Mot de passe incorrect."); return; }
    if (await ouvrirCleDossiers(u.user, mdp, role())) { toast("Dossiers ouverts."); rendre(); } else toast("Impossible d'ouvrir les dossiers avec ce compte.");
  },
  patFermer: () => { fermerDossiers(); rendre(); toast("Dossiers fermés."); },
  patNouveau: () => dossiersOuverts() && formPatient(),
  patVoir: id => ficheDossier(id),
  patModifier: id => { const p = patient(id); if (p) formPatient(p); },
  patImpr: id => { const p = patient(id); if (p) imprimerModele(modeleDossier(p)); },
  patPdf: id => { const p = patient(id); if (!p) return; let m; const pdf = pourPdf(() => { m = modeleDossier(p); return pdfReq(m); }); telecharger(m.fichier + ".pdf", pdf, "application/pdf"); },
  visNouvelle: id => { const p = patient(id); if (p) formVisite(p); },
  visModifier: id => { const [pid, vid] = String(id).split("|"), p = patient(pid); if (p) formVisite(p, (p.visites || []).find(v => v.id === vid)); },
  exaNouveau: id => { const p = patient(id); if (p) formExamen(p); },
  exaNouveauLabo: () => { if (!dossiersOuverts()) return; if (!patientsListe().length) { toast("Créez d'abord le dossier du patient."); return formPatient(); } formExamen(null); },
  exaResultat: id => { const { p, x } = exaPar(id); if (x) formExamen(p, x, true); },
  exaImpr: id => { const { p, x } = exaPar(id); if (x) imprimerModele(modeleExamen(p, x)); },
  exaPdf: id => { const { p, x } = exaPar(id); if (!x) return; let m; const pdf = pourPdf(() => { m = modeleExamen(p, x); return pdfReq(m); }); telecharger(m.fichier + ".pdf", pdf, "application/pdf"); },
  laboFiltre: id => { filtres.laboTous = id; rendre(); },
  comptaAjout: id => formCompta(id === "depense" ? "depense" : "recette"),
  comptaModif: id => { const c = comptaListe().find(x => x.id === id); if (c) formCompta(c.type, c); },
  comptaSuppr: () => { const id = dlgForm.dataset.id, c = comptaListe().find(x => x.id === id); if (!c) return; confirmer(T("Supprimer cette ligne ({m}) ?", { m: fmtPrix(c.montant) }), () => { comptaListe().splice(comptaListe().indexOf(c), 1); toast("Ligne supprimée."); }); },
  comptaCsv: () => { const m = modeleCompta(); telecharger(m.fichier + ".csv", rapCsv(m), "text/csv;charset=utf-8"); toast("Fichier exporté (s'ouvre avec Excel)."); },
  comptaPdf: () => { let m; const pdf = pourPdf(() => { m = modeleCompta(); return pdfReq(m); }); telecharger(m.fichier + ".pdf", pdf, "application/pdf"); },
  comptaImpr: () => imprimerModele(modeleCompta()),
});

/* Démarrage */
{ const h = location.hash.slice(1); if (ONGLETS.some(o => o[0] === h)) onglet = h; }
initAbo();
rendre();
demarrerNuage();
if (PT) planifierPartage(800);
const COMMENCER_URL = /[?&]commencer=1\b/.test(location.search);
const cibleCommencer = () => ouvert ? "" : (lireCompte() || avecUtilisateurs() ? "connexion" : "creer");
/* ?installer=1 : arrivée depuis le bouton « Installer » du site de l'APSA. La fenêtre d'installation s'ouvre tout de suite
   (un toucher sur « Installer » suffit : le navigateur exige ce geste avant d'ouvrir sa propre fenêtre). */
const INSTALLER_URL = /[?&]installer=1\b/.test(location.search);
if (INSTALLER_URL && !COMMENCER_URL && !estInstallee()) {
  try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) { }
  setTimeout(() => {
    if (installEvt) { ouvrir(`<h3>${esc(T("📲 Installer l'application"))}</h3>`, () => { installer(); return true; }); pied(`<button type="submit" class="pri">${esc(T("📲 Installer"))}</button>`); }
    else installer();
  }, 1200);
}
else if (COMMENCER_URL) { try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) { } commencerIci(cibleCommencer()); }
else try { if (!localStorage.getItem(CLE_ACCUEIL)) ouvrirAccueil(); } catch (e) { }
/* Rafraîchit les couleurs quand la date change (application laissée ouverte) */
let jour = aujourdhui();
setInterval(() => { if (aujourdhui() !== jour) { jour = aujourdhui(); initAbo(); if (!dlg.open) rendre(); } }, 60000);

window.StockClinique = { rapModele, rapProp, periode, etatAbo, lireCode, docxReq, pdfReq, reqModele, requisition, donnees: () => D, statut, bilanArticle, bilanEquip, stockArticle };
}
