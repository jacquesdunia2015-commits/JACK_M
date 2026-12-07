/* Stock Clinique — gestion des stocks d'une clinique médicale.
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
const CLE = "stockClinique.v1";
const SERVICES = ["Dentisterie", "Laboratoire", "Infirmerie", "Cabinet médical", "Imagerie médicale", "Réception", "Pharmacie", "Maternité", "Autre"];
const CATEGORIES = ["Médicament", "Réactif", "Consommable", "Produit", "Autre"];
const TYPES_EQ = ["Appareil", "Équipement", "Instrument", "Mobilier", "Informatique", "Autre"];
const ETATS = ["Bon état", "À réviser", "En panne", "Hors service"];
const MOTIFS = {
  vente: "Vente / facturé au patient",
  interne: "Usage interne (non facturé)",
  perime: "Périmé / détruit",
  perte: "Perte / casse",
  retour: "Retour fournisseur",
};
const ONGLETS = [
  ["accueil", "Tableau de bord"],
  ["articles", "Articles & stock"],
  ["entrees", "Entrées"],
  ["sorties", "Sorties"],
  ["peremptions", "Péremptions"],
  ["equipements", "Équipements"],
  ["finances", "Finances"],
  ["reglages", "Réglages & sauvegarde"],
];

/* ------------------------------------------------------------------ */
/* Données                                                             */
/* ------------------------------------------------------------------ */
function vide() {
  return {
    version: 1,
    reglages: { clinique: "Ma clinique", devise: "$", joursRouge: 30, joursOrange: 90, v2: true },
    articles: [], lots: [], sorties: [], equipements: [], utilisations: [],
  };
}
let D = charger();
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
      return d;
    }
  } catch (e) { console.error(e); }
  return vide();
}
function sauver() {
  try { localStorage.setItem(CLE, JSON.stringify(D)); }
  catch (e) { if (!NUAGE) toast("⚠ Impossible d'enregistrer : mémoire du navigateur pleine ou bloquée. Faites une sauvegarde."); }
  if (NUAGE) planifierSync();
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ------------------------------------------------------------------ */
/* Utilitaires                                                         */
/* ------------------------------------------------------------------ */
const $ = s => document.querySelector(s);

/* ------------------------------------------------------------------ */
/* Langues                                                             */
/* ------------------------------------------------------------------ */
const LANGUES = { fr: ["Français", "fr-FR"], en: ["English", "en-GB"], rw: ["Ikinyarwanda", "fr-FR"], sw: ["Kiswahili", "sw-TZ"] };
const CLE_LANGUE = "stockClinique.langue";
let LANGUE = (() => {
  try { const l = localStorage.getItem(CLE_LANGUE); if (LANGUES[l]) return l; } catch (e) { }
  const n = (navigator.language || "fr").slice(0, 2).toLowerCase();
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
  const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentNode && /^(TEXTAREA|SCRIPT|STYLE)$/.test(n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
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
  document.documentElement.lang = l;
  rendre();
}
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isFinite(n) ? n : 0; };
const fmtN = n => enLocale(l => (Math.round(n * 100) / 100).toLocaleString(l, { maximumFractionDigits: 2 }));
const money = n => fmtN(n) + " " + D.reglages.devise;
function aujourdhui() {
  const t = new Date();
  return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
}
function dateLocale(s) { if (!s) return null; const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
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

function bilanArticle(a, du, au) {
  const dans = d => (!du || d >= du) && (!au || d <= au);
  const lots = lotsDe(a.id);
  const ent = lots.filter(l => dans(l.dateEntree));
  const qEnt = ent.reduce((t, l) => t + num(l.qte), 0);
  const coutAchat = ent.reduce((t, l) => t + num(l.qte) * num(l.prixAchat), 0);
  const sor = D.sorties.filter(s => s.articleId === a.id && dans(s.date));
  const qSor = sor.reduce((t, s) => t + num(s.qte), 0);
  const ventes = sor.filter(s => s.motif === "vente");
  const qVendu = ventes.reduce((t, s) => t + num(s.qte), 0);
  const recette = ventes.reduce((t, s) => t + num(s.qte) * num(s.prixVente), 0);
  const coutVendu = ventes.reduce((t, s) => t + num(s.qte) * num(lot(s.lotId)?.prixAchat ?? a.prixAchat), 0);
  const pertes = sor.filter(s => s.motif === "perime" || s.motif === "perte")
    .reduce((t, s) => t + num(s.qte) * num(lot(s.lotId)?.prixAchat ?? a.prixAchat), 0);
  const stock = stockArticle(a.id);
  const valeurStock = lots.reduce((t, l) => t + Math.max(0, resteLot(l)) * num(l.prixAchat), 0);
  const valeurVente = stock * num(a.prixVente);
  return { qEnt, coutAchat, qSor, qVendu, recette, coutVendu, benef: recette - coutVendu, pertes, stock, valeurStock, valeurVente };
}
function bilanEquip(e, du, au) {
  const dans = d => (!du || d >= du) && (!au || d <= au);
  const us = D.utilisations.filter(u => u.equipementId === e.id && dans(u.date));
  const actes = us.reduce((t, u) => t + num(u.actes), 0);
  const recette = us.reduce((t, u) => t + num(u.actes) * num(u.prixActe), 0);
  const recetteTotale = D.utilisations.filter(u => u.equipementId === e.id).reduce((t, u) => t + num(u.actes) * num(u.prixActe), 0);
  const cout = num(e.coutAchat) * Math.max(1, num(e.quantite) || 1);
  return { actes, recette, cout, recetteTotale, amorti: cout > 0 ? recetteTotale / cout : 0, net: recetteTotale - cout };
}

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */
let onglet = "accueil";
const filtres = {};
function nav() {
  const nAlertes = lotsActifs().filter(x => x.s.c === "r" || x.s.c === "x").length;
  $("#tabs").innerHTML = ONGLETS.map(([k, t]) =>
    `<button role="tab" data-o="${k}" aria-selected="${k === onglet}">${t}${k === "peremptions" && nAlertes ? `<span class="badge">${nAlertes}</span>` : ""}</button>`).join("");
  $("#nomClinique").textContent = T(D.reglages.clinique || "Stock Clinique");
  $("#dateJour").textContent = dateLongue(new Date());
  const sl = $("#langue"); if (sl && sl.value !== LANGUE) sl.value = LANGUE;
  document.documentElement.lang = LANGUE;
}
function aller(o) {
  onglet = o; if (location.hash !== "#" + o) history.replaceState(null, "", "#" + o);
  rendre(); $("#vue").focus({ preventScroll: true }); window.scrollTo(0, 0);
}
function rendre() {
  nav();
  const f = VUES[onglet] || VUES.accueil;
  $("#vue").innerHTML = f();
  traduire($("#tabs")); traduire($("#vue"));
  if (dernierEtat) { const z = $("#etatSync"); if (z) z.textContent = T(dernierEtat); }
  const t = document.querySelector('#tabs [aria-selected="true"]');
  if (t) t.scrollIntoView({ block: "nearest", inline: "nearest" });
}

/* ------------------------------------------------------------------ */
/* Vues                                                                */
/* ------------------------------------------------------------------ */
const VUES = {};

VUES.accueil = () => {
  const act = lotsActifs();
  const n = c => act.filter(x => x.s.c === c).length;
  const bas = D.articles.filter(a => num(a.seuil) > 0 && stockArticle(a.id) <= num(a.seuil));
  let valStock = 0, recette = 0, benef = 0;
  for (const a of D.articles) { const b = bilanArticle(a); valStock += b.valeurStock; recette += b.recette; benef += b.benef; }
  let recEq = 0; for (const e of D.equipements) recEq += bilanEquip(e).recetteTotale;
  const urg = act.filter(x => x.s.c === "r" || x.s.c === "x" || x.s.c === "o").sort((a, b) => a.s.j - b.s.j).slice(0, 12);
  const debut = !D.articles.length && !D.equipements.length;
  return `
  <h2>Tableau de bord</h2>
  <p class="sub">Vue d'ensemble du stock, des péremptions et de l'argent entré en caisse.</p>
  ${debut ? `<div class="card info" style="margin-bottom:14px">
     ${T("<b>Bienvenue !</b> Pour commencer : 1) créez vos articles (médicaments, réactifs, consommables) dans « Articles & stock » ; 2) enregistrez chaque livraison dans « Entrées » avec son numéro de lot et sa date d'expiration ; 3) enregistrez chaque sortie dans « Sorties » ; 4) inscrivez vos appareils dans « Équipements ».")}
     <div class="bar"><button class="pri" data-act="exemple">Charger des données d'exemple</button><button data-act="nouvelArticle">+ Premier article</button></div></div>` : ""}
  <div class="grid">
    <div class="card kpi r"><div class="v">${n("x") + n("r")}</div><div class="l">${T("lots périmés ou expirant dans ≤ {n} jours", { n: D.reglages.joursRouge })}</div></div>
    <div class="card kpi o"><div class="v">${n("o")}</div><div class="l">${T("lots expirant dans ≤ {n} jours", { n: D.reglages.joursOrange })}</div></div>
    <div class="card kpi g"><div class="v">${n("g")}</div><div class="l">lots à péremption lointaine</div></div>
    <div class="card kpi p"><div class="v">${bas.length}</div><div class="l">articles sous le seuil minimum</div></div>
  </div>
  <div class="grid" style="margin-top:12px">
    <div class="card kpi"><div class="v">${money(valStock)}</div><div class="l">valeur du stock (prix d'achat)</div></div>
    <div class="card kpi"><div class="v">${money(recette)}</div><div class="l">recettes des ventes de produits</div></div>
    <div class="card kpi"><div class="v">${money(benef)}</div><div class="l">bénéfice sur les produits vendus</div></div>
    <div class="card kpi"><div class="v">${money(recEq)}</div><div class="l">recettes générées par les équipements</div></div>
  </div>
  <div class="bar noprint" style="margin-top:16px">
    <button class="pri" data-act="nouvelleEntree">+ Entrée de stock</button>
    <button class="pri" data-act="nouvelleSortie">− Sortie de stock</button>
    <button data-act="nouvelArticle">+ Article</button>
    <button data-act="nouvelEquip">+ Équipement</button>
  </div>
  <h3>À surveiller en priorité</h3>
  ${urg.length ? tableLots(urg, false) : `<div class="card empty">${T("Aucun lot n'expire dans les {n} prochains jours.", { n: D.reglages.joursOrange })}</div>`}
  ${bas.length ? `<h3>Stock bas (sous le seuil)</h3>
  <div class="tw"><table class="stack"><thead><tr><th>Article</th><th>Catégorie</th><th class="n">En stock</th><th class="n">Seuil</th></tr></thead><tbody>
  ${bas.map(a => `<tr class="lr"><td>${esc(a.nom)}</td><td>${esc(a.categorie)}</td><td class="n">${fmtN(stockArticle(a.id))} ${esc(a.unite)}</td><td class="n">${fmtN(num(a.seuil))}</td></tr>`).join("")}
  </tbody></table></div>` : ""}`;
};

function legende() {
  const r = D.reglages;
  return `<div class="legend"><span><span class="dot g"></span>${T("Vert : plus de {n} jours (≈ {m} mois)", { n: r.joursOrange, m: Math.round(r.joursOrange / 30) })}</span>
  <span><span class="dot o"></span>${T("Orange : {a} à {b} jours (≈ {m} mois ou moins)", { a: r.joursRouge + 1, b: r.joursOrange, m: Math.round(r.joursOrange / 30) })}</span>
  <span><span class="dot r"></span>${T("Rouge : {n} jours ou moins (≈ {m} mois)", { n: r.joursRouge, m: Math.round(r.joursRouge / 30) })}</span>
  <span><span class="dot x"></span>Périmé</span></div>`;
}
function tableLots(rows, actions = true) {
  return `<div class="tw"><table class="stack"><thead><tr><th>Article</th><th>N° de lot</th><th>Expiration</th><th>État</th><th class="n">Reste</th><th class="n">Valeur (achat)</th><th>Service</th>${actions ? `<th class="noprint"></th>` : ""}</tr></thead><tbody>
  ${rows.map(({ l, a, reste, s }) => `<tr class="l${s.c}"><td><b>${esc(a.nom)}</b><div class="muted">${esc(a.categorie)}</div></td><td>${esc(l.numero)}</td><td>${fmtD(l.expiration)}</td>
  <td>${pastille(s)}</td><td class="n">${fmtN(reste)} ${esc(a.unite)}</td><td class="n">${money(reste * num(l.prixAchat))}</td><td>${esc(a.service || "")}</td>
  ${actions ? `<td class="acts noprint"><button class="sm" data-act="sortieLot" data-id="${l.id}">Sortir</button>${s.c === "x" ? `<button class="sm dan" data-act="detruire" data-id="${l.id}">Déclarer périmé</button>` : ""}</td>` : ""}</tr>`).join("")}
  </tbody></table></div>`;
}

VUES.articles = () => {
  const q = (filtres.art || "").toLowerCase(), cat = filtres.artCat || "", sv = filtres.artSv || "";
  const liste = D.articles.filter(a => (!q || (a.nom + " " + (a.code || "")).toLowerCase().includes(q)) && (!cat || a.categorie === cat) && (!sv || a.service === sv))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  return `<h2>Articles & stock</h2>
  <p class="sub">Médicaments, réactifs, consommables et produits : prix d'achat, prix de vente au patient et quantité en stock.</p>
  <div class="bar noprint">
    <input class="grow" type="search" placeholder="Rechercher un article…" data-f="art" value="${esc(filtres.art || "")}" aria-label="Rechercher">
    <select data-f="artCat" aria-label="Catégorie" style="width:auto"><option value="">Toutes catégories</option>${opts(CATEGORIES, cat)}</select>
    <select data-f="artSv" aria-label="Service" style="width:auto"><option value="">Tous services</option>${opts(SERVICES, sv)}</select>
    <button class="pri" data-act="nouvelArticle">+ Nouvel article</button>
    <button data-act="csv" data-id="articles">Exporter (Excel)</button>
  </div>
  ${liste.length ? `<div class="tw"><table class="stack"><thead><tr><th>Article</th><th>Catégorie</th><th>Service</th><th class="n">En stock</th><th>Péremption la plus proche</th><th class="n">Prix d'achat</th><th class="n">Prix de vente</th><th class="n">Marge unit.</th><th class="noprint"></th></tr></thead><tbody>
  ${liste.map(a => {
    const st = stockArticle(a.id), p = pireStatut(a.id), bas = num(a.seuil) > 0 && st <= num(a.seuil);
    return `<tr class="${p ? "l" + p.c : ""}"><td><b>${esc(a.nom)}</b>${a.code ? `<div class="muted">${T("Code : {c}", { c: esc(a.code) })}</div>` : ""}</td><td>${esc(a.categorie)}</td><td>${esc(a.service || "—")}</td>
    <td class="n">${fmtN(st)} ${esc(a.unite)}${bas ? ` <span class="pill r">Stock bas</span>` : ""}</td><td>${p ? pastille(p) : `<span class="muted">—</span>`}</td>
    <td class="n">${money(num(a.prixAchat))}</td><td class="n">${money(num(a.prixVente))}</td><td class="n">${money(num(a.prixVente) - num(a.prixAchat))}</td>
    <td class="acts noprint"><button class="sm" data-act="ficheArticle" data-id="${a.id}">Lots</button><button class="sm" data-act="editArticle" data-id="${a.id}">Modifier</button></td></tr>`;
  }).join("")}</tbody></table></div>` : `<div class="card empty">${q || cat || sv ? T("Aucun article ne correspond à ce filtre.") : T("Aucun article pour l'instant.")}</div>`}`;
};

VUES.entrees = () => {
  const q = (filtres.ent || "").toLowerCase();
  const liste = D.lots.map(l => ({ l, a: article(l.articleId) })).filter(x => x.a && (!q || (x.a.nom + " " + x.l.numero + " " + (x.l.fournisseur || "")).toLowerCase().includes(q)))
    .sort((x, y) => (y.l.dateEntree || "").localeCompare(x.l.dateEntree || ""));
  const tot = liste.reduce((t, x) => t + num(x.l.qte) * num(x.l.prixAchat), 0);
  return `<h2>Entrées de stock</h2>
  <p class="sub">Chaque livraison reçue, avec son numéro de lot, sa date d'expiration et son prix d'achat.</p>
  <div class="bar noprint"><input class="grow" type="search" placeholder="Rechercher (article, lot, fournisseur)…" data-f="ent" value="${esc(filtres.ent || "")}" aria-label="Rechercher">
  <button class="pri" data-act="nouvelleEntree">+ Nouvelle entrée</button><button data-act="csv" data-id="entrees">Exporter (Excel)</button></div>
  ${liste.length ? `<div class="tw"><table class="stack"><thead><tr><th>Date</th><th>Article</th><th>N° de lot</th><th>Expiration</th><th class="n">Quantité</th><th class="n">Prix achat unit.</th><th class="n">Coût total</th><th>Fournisseur</th><th class="noprint"></th></tr></thead><tbody>
  ${liste.map(({ l, a }) => { const s = statut(l.expiration); return `<tr><td>${fmtD(l.dateEntree)}</td><td><b>${esc(a.nom)}</b></td><td>${esc(l.numero)}</td><td>${pastille(s)}<div class="muted">${fmtD(l.expiration)}</div></td>
  <td class="n">${fmtN(num(l.qte))} ${esc(a.unite)}<div class="muted">${T("reste {n}", { n: fmtN(resteLot(l)) })}</div></td><td class="n">${money(num(l.prixAchat))}</td><td class="n">${money(num(l.qte) * num(l.prixAchat))}</td><td>${esc(l.fournisseur || "—")}</td>
  <td class="acts noprint"><button class="sm" data-act="editEntree" data-id="${l.id}">Modifier</button></td></tr>`; }).join("")}
  <tr class="tot"><td colspan="6">Total des achats affichés</td><td class="n">${money(tot)}</td><td colspan="2"></td></tr></tbody></table></div>` : `<div class="card empty">Aucune entrée enregistrée.</div>`}`;
};

VUES.sorties = () => {
  const q = (filtres.sor || "").toLowerCase(), m = filtres.sorM || "";
  const liste = D.sorties.map(s => ({ s, a: article(s.articleId), l: lot(s.lotId) }))
    .filter(x => x.a && (!m || x.s.motif === m) && (!q || (x.a.nom + " " + (x.l?.numero || "") + " " + (x.s.beneficiaire || "") + " " + (x.s.service || "")).toLowerCase().includes(q)))
    .sort((x, y) => (y.s.date || "").localeCompare(x.s.date || ""));
  const tot = liste.filter(x => x.s.motif === "vente").reduce((t, x) => t + num(x.s.qte) * num(x.s.prixVente), 0);
  return `<h2>Sorties de stock</h2>
  <p class="sub">Chaque sortie est rattachée à un lot précis. Les ventes au patient entrent dans la caisse.</p>
  <div class="bar noprint"><input class="grow" type="search" placeholder="Rechercher (article, lot, patient, service)…" data-f="sor" value="${esc(filtres.sor || "")}" aria-label="Rechercher">
  <select data-f="sorM" style="width:auto" aria-label="Motif"><option value="">Tous motifs</option>${Object.entries(MOTIFS).map(([k, v]) => `<option value="${k}"${k === m ? " selected" : ""}>${v}</option>`).join("")}</select>
  <button class="pri" data-act="nouvelleSortie">− Nouvelle sortie</button><button data-act="csv" data-id="sorties">Exporter (Excel)</button></div>
  ${liste.length ? `<div class="tw"><table class="stack"><thead><tr><th>Date</th><th>Article</th><th>N° de lot</th><th class="n">Quantité</th><th>Motif</th><th>Service / patient</th><th class="n">Prix vente unit.</th><th class="n">Montant encaissé</th><th class="noprint"></th></tr></thead><tbody>
  ${liste.map(({ s, a, l }) => `<tr><td>${fmtD(s.date)}</td><td><b>${esc(a.nom)}</b></td><td>${esc(l?.numero || "—")}${l ? `<div class="muted">${T("exp. {d}", { d: fmtD(l.expiration) })}</div>` : ""}</td>
  <td class="n">${fmtN(num(s.qte))} ${esc(a.unite)}</td><td>${s.motif === "vente" ? `<span class="pill g">Vente</span>` : `<span class="pill n">${esc(MOTIFS[s.motif] || s.motif)}</span>`}</td>
  <td>${esc(s.service || "")}${s.beneficiaire ? `<div class="muted">${esc(s.beneficiaire)}</div>` : ""}</td>
  <td class="n">${s.motif === "vente" ? money(num(s.prixVente)) : "—"}</td><td class="n">${s.motif === "vente" ? money(num(s.qte) * num(s.prixVente)) : "—"}</td>
  <td class="acts noprint"><button class="sm" data-act="editSortie" data-id="${s.id}">Modifier</button></td></tr>`).join("")}
  <tr class="tot"><td colspan="7">Total encaissé (ventes affichées)</td><td class="n">${money(tot)}</td><td></td></tr></tbody></table></div>` : `<div class="card empty">Aucune sortie enregistrée.</div>`}`;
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

VUES.equipements = () => {
  const sv = filtres.eqSv || "", q = (filtres.eq || "").toLowerCase();
  const liste = D.equipements.filter(e => (!sv || e.service === sv) && (!q || (e.nom + " " + (e.marque || "") + " " + (e.serie || "")).toLowerCase().includes(q)))
    .sort((a, b) => (a.service || "").localeCompare(b.service || "", "fr") || a.nom.localeCompare(b.nom, "fr"));
  const parSv = SERVICES.map(s => ({ s, n: D.equipements.filter(e => e.service === s).length })).filter(x => x.n);
  return `<h2>Appareils, équipements et instruments</h2>
  <p class="sub">Inventaire par service, coût d'achat et argent rapporté par les actes réalisés avec chaque appareil.</p>
  <div class="bar noprint"><input class="grow" type="search" placeholder="Rechercher (nom, marque, n° de série)…" data-f="eq" value="${esc(filtres.eq || "")}" aria-label="Rechercher">
  <select data-f="eqSv" style="width:auto" aria-label="Service"><option value="">Tous services</option>${opts(SERVICES, sv)}</select>
  <button class="pri" data-act="nouvelEquip">+ Nouvel équipement</button><button data-act="nouvelleUtil">+ Actes réalisés</button><button data-act="csv" data-id="equipements">Exporter (Excel)</button></div>
  ${parSv.length ? `<div class="legend">${parSv.map(x => `<span><b>${esc(x.s)}</b> : ${x.n}</span>`).join("")}</div>` : ""}
  ${liste.length ? `<div class="tw"><table class="stack"><thead><tr><th>Équipement</th><th>Service</th><th>État</th><th class="n">Qté</th><th class="n">Coût d'achat</th><th class="n">Prix par acte</th><th class="n">Actes</th><th class="n">Recettes</th><th>Amorti</th><th class="noprint"></th></tr></thead><tbody>
  ${liste.map(e => { const b = bilanEquip(e); const pc = Math.min(100, b.amorti * 100);
    const ec = e.etat === "Bon état" ? "g" : e.etat === "À réviser" ? "o" : "r";
    return `<tr><td><b>${esc(e.nom)}</b><div class="muted"><span>${esc(e.type)}</span>${e.marque ? " · " + esc(e.marque) : ""}${e.serie ? " · S/N " + esc(e.serie) : ""}</div></td><td>${esc(e.service)}</td>
    <td><span class="pill ${ec}">${esc(e.etat)}</span></td><td class="n">${fmtN(num(e.quantite) || 1)}</td><td class="n">${money(b.cout)}</td><td class="n">${num(e.prixActe) ? money(num(e.prixActe)) : "—"}</td>
    <td class="n">${fmtN(b.actes)}</td><td class="n">${money(b.recetteTotale)}</td>
    <td>${b.cout ? `<div class="meter" title="${Math.round(b.amorti * 100)} %"><i style="width:${pc}%"></i></div><div class="muted">${Math.round(b.amorti * 100)} % ${b.net >= 0 ? "· " + T("rentabilisé") : ""}</div>` : "—"}</td>
    <td class="acts noprint"><button class="sm" data-act="utilEquip" data-id="${e.id}">+ Actes</button><button class="sm" data-act="histEquip" data-id="${e.id}">Historique</button><button class="sm" data-act="editEquip" data-id="${e.id}">Modifier</button></td></tr>`; }).join("")}
  </tbody></table></div>` : `<div class="card empty">${sv || q ? T("Aucun équipement ne correspond à ce filtre.") : T("Aucun équipement enregistré.")}</div>`}`;
};

VUES.finances = () => {
  const du = filtres.du || "", au = filtres.au || "", vue = filtres.finV || "produits";
  const per = `<div class="bar noprint"><label style="margin:0">Du <input type="date" data-f="du" value="${esc(du)}"></label><label style="margin:0">Au <input type="date" data-f="au" value="${esc(au)}"></label>
    <button data-act="periode" data-id="mois">Ce mois</button><button data-act="periode" data-id="annee">Cette année</button><button data-act="periode" data-id="">Tout</button>
    <button class="${vue === "produits" ? "pri" : ""}" data-act="finV" data-id="produits">Produits</button><button class="${vue === "equip" ? "pri" : ""}" data-act="finV" data-id="equip">Équipements</button>
    <button data-act="csv" data-id="${vue === "equip" ? "finEquip" : "finProduits"}">Exporter (Excel)</button><button data-act="imprimer">Imprimer</button></div>`;
  let corps = "";
  if (vue === "equip") {
    const rows = D.equipements.map(e => ({ e, b: bilanEquip(e, du, au) })).sort((x, y) => y.b.recette - x.b.recette);
    const T = rows.reduce((t, { b }) => ({ actes: t.actes + b.actes, recette: t.recette + b.recette, cout: t.cout + b.cout, tot: t.tot + b.recetteTotale }), { actes: 0, recette: 0, cout: 0, tot: 0 });
    const parSv = {}; rows.forEach(({ e, b }) => { parSv[e.service] = (parSv[e.service] || 0) + b.recette; });
    const maxSv = Math.max(1, ...Object.values(parSv));
    corps = `<div class="grid"><div class="card kpi p"><div class="v">${money(T.recette)}</div><div class="l">recettes des équipements sur la période</div></div>
      <div class="card kpi"><div class="v">${fmtN(T.actes)}</div><div class="l">actes réalisés</div></div>
      <div class="card kpi"><div class="v">${money(T.cout)}</div><div class="l">coût d'achat total du parc</div></div>
      <div class="card kpi ${T.tot >= T.cout ? "g" : "o"}"><div class="v">${money(T.tot - T.cout)}</div><div class="l">résultat cumulé (recettes totales − achats)</div></div></div>
      ${Object.keys(parSv).length ? `<h3>Recettes par service</h3><div class="card">${Object.entries(parSv).sort((a, b) => b[1] - a[1]).map(([s, v]) => `<div style="display:grid;grid-template-columns:minmax(0,10em) minmax(0,1fr) auto;gap:10px;align-items:center;margin:6px 0"><span>${esc(s)}</span><div class="meter"><i style="width:${(v / maxSv) * 100}%"></i></div><b style="white-space:nowrap">${money(v)}</b></div>`).join("")}</div>` : ""}
      <h3>Détail par équipement</h3>
      ${rows.length ? `<div class="tw"><table class="stack"><thead><tr><th>Équipement</th><th>Service</th><th class="n">Coût d'achat</th><th class="n">Actes (période)</th><th class="n">Recettes (période)</th><th class="n">Recettes totales</th><th class="n">Résultat</th></tr></thead><tbody>
      ${rows.map(({ e, b }) => `<tr><td><b>${esc(e.nom)}</b></td><td>${esc(e.service)}</td><td class="n">${money(b.cout)}</td><td class="n">${fmtN(b.actes)}</td><td class="n">${money(b.recette)}</td><td class="n">${money(b.recetteTotale)}</td><td class="n" style="color:${b.net >= 0 ? "var(--vert)" : "var(--rouge)"}">${money(b.net)}</td></tr>`).join("")}
      <tr class="tot"><td colspan="2">Total</td><td class="n">${money(T.cout)}</td><td class="n">${fmtN(T.actes)}</td><td class="n">${money(T.recette)}</td><td class="n">${money(T.tot)}</td><td class="n">${money(T.tot - T.cout)}</td></tr></tbody></table></div>` : `<div class="card empty">Aucun équipement.</div>`}`;
  } else {
    const rows = D.articles.map(a => ({ a, b: bilanArticle(a, du, au) })).sort((x, y) => y.b.recette - x.b.recette);
    const T = rows.reduce((t, { b }) => { for (const k in b) t[k] = (t[k] || 0) + b[k]; return t; }, {});
    const parCat = {}; rows.forEach(({ a, b }) => { parCat[a.categorie] = (parCat[a.categorie] || 0) + b.recette; });
    const maxC = Math.max(1, ...Object.values(parCat));
    corps = `<div class="grid"><div class="card kpi p"><div class="v">${money(T.recette || 0)}</div><div class="l">argent encaissé (ventes aux patients)</div></div>
      <div class="card kpi"><div class="v">${money(T.coutAchat || 0)}</div><div class="l">dépenses d'achat (entrées)</div></div>
      <div class="card kpi g"><div class="v">${money(T.benef || 0)}</div><div class="l">bénéfice sur ventes (recette − coût des produits vendus)</div></div>
      <div class="card kpi r"><div class="v">${money(T.pertes || 0)}</div><div class="l">pertes (périmés, casse)</div></div></div>
      ${Object.keys(parCat).length ? `<h3>Recettes par catégorie</h3><div class="card">${Object.entries(parCat).sort((a, b) => b[1] - a[1]).map(([s, v]) => `<div style="display:grid;grid-template-columns:minmax(0,10em) minmax(0,1fr) auto;gap:10px;align-items:center;margin:6px 0"><span>${esc(s)}</span><div class="meter"><i style="width:${(v / maxC) * 100}%"></i></div><b style="white-space:nowrap">${money(v)}</b></div>`).join("")}</div>` : ""}
      <h3>Ce que chaque article a fait rentrer dans la caisse</h3>
      ${rows.length ? `<div class="scroll tw"><table><thead><tr><th>Article</th><th class="n">Qté entrée</th><th class="n">Coût d'achat</th><th class="n">Qté vendue</th><th class="n">Recette (caisse)</th><th class="n">Coût des vendus</th><th class="n">Bénéfice</th><th class="n">Pertes</th><th class="n">Stock restant</th><th class="n">Valeur restante</th></tr></thead><tbody>
      ${rows.map(({ a, b }) => `<tr><td><b>${esc(a.nom)}</b><div class="muted"><span>${esc(a.categorie)}</span>${b.stock <= 0 && b.qEnt + b.qSor > 0 ? " · " + T("stock épuisé") : ""}</div></td><td class="n">${fmtN(b.qEnt)}</td><td class="n">${money(b.coutAchat)}</td><td class="n">${fmtN(b.qVendu)}</td><td class="n"><b>${money(b.recette)}</b></td><td class="n">${money(b.coutVendu)}</td><td class="n" style="color:${b.benef >= 0 ? "var(--vert)" : "var(--rouge)"}">${money(b.benef)}</td><td class="n">${b.pertes ? money(b.pertes) : "—"}</td><td class="n">${fmtN(b.stock)} ${esc(a.unite)}</td><td class="n">${money(b.valeurStock)}</td></tr>`).join("")}
      <tr class="tot"><td>Total</td><td></td><td class="n">${money(T.coutAchat || 0)}</td><td></td><td class="n">${money(T.recette || 0)}</td><td class="n">${money(T.coutVendu || 0)}</td><td class="n">${money(T.benef || 0)}</td><td class="n">${money(T.pertes || 0)}</td><td></td><td class="n">${money(T.valeurStock || 0)}</td></tr></tbody></table></div>
      <p class="muted">Le stock restant et sa valeur sont toujours calculés à la date d'aujourd'hui. Le bénéfice utilise le prix d'achat du lot réellement sorti.</p>` : `<div class="card empty">Aucun article.</div>`}`;
  }
  const sousTitre = du && au ? T("Coûts d'achat, prix de revente et argent entré en caisse — du {a} au {b}.", { a: fmtD(du), b: fmtD(au) })
    : du ? T("Coûts d'achat, prix de revente et argent entré en caisse — depuis le {a}.", { a: fmtD(du) })
    : au ? T("Coûts d'achat, prix de revente et argent entré en caisse — jusqu'au {b}.", { b: fmtD(au) })
    : T("Coûts d'achat, prix de revente et argent entré en caisse — depuis le début.");
  return `<h2>Finances</h2><p class="sub">${sousTitre}</p>${per}${corps}`;
};

VUES.reglages = () => {
  const r = D.reglages;
  let taille = 0; try { taille = (localStorage.getItem(CLE) || "").length; } catch (e) { }
  return `<h2>Réglages & sauvegarde</h2><p class="sub">Paramètres de la clinique, seuils d'alerte et sauvegarde des données.</p>
  <form class="card" id="formReglages" style="max-width:720px"><div class="f2">
    <label><span>Nom de la clinique</span><input name="clinique" value="${esc(r.clinique)}"></label>
    <label><span>Monnaie (ex. $, FC, €, FCFA)</span><input name="devise" value="${esc(r.devise)}"></label>
    <label><span>Rouge si expiration dans moins de (jours)</span><input name="joursRouge" type="number" min="1" value="${r.joursRouge}"></label>
    <label><span>Orange si expiration dans moins de (jours)</span><input name="joursOrange" type="number" min="2" value="${r.joursOrange}"></label>
  </div><button class="pri" type="submit">Enregistrer les réglages</button></form>
  <h3>Langue</h3>
  <div class="card" style="max-width:720px"><div class="bar" style="margin:0">${Object.entries(LANGUES).map(([k, v]) => `<button class="${k === LANGUE ? "pri" : ""}" data-act="langue" data-id="${k}">${v[0]}</button>`).join("")}</div></div>
  <h3>Sauvegarde</h3>
  <div class="card" style="max-width:720px">
    ${NUAGE ? `<p style="margin-top:0">${T("Les données sont enregistrées <b>en ligne</b> : on retrouve les mêmes données sur l'ordinateur et sur le téléphone en ouvrant ce même lien. Téléchargez quand même une sauvegarde de temps en temps.")}</p>`
    : `<p style="margin-top:0">${T("Les données sont enregistrées <b>sur cet appareil uniquement</b> ({n} Ko). Faites une sauvegarde régulière : elle permet aussi de transférer les données d'un ordinateur à un téléphone (ou l'inverse) en ouvrant le fichier avec « Restaurer ».", { n: fmtN(taille / 1024) })}</p>`}
    <div class="bar"><button class="pri" data-act="sauvegarder">Télécharger une sauvegarde</button><button data-act="restaurer">Restaurer une sauvegarde…</button></div>
    <p class="muted">${T("{a} articles · {l} entrées (lots) · {s} sorties · {e} équipements · {u} enregistrements d'actes", { a: D.articles.length, l: D.lots.length, s: D.sorties.length, e: D.equipements.length, u: D.utilisations.length })}</p>
  </div>
  <h3>Installer l'application</h3>
  <div class="card" style="max-width:720px"><p style="margin-top:0">${T("<b>Sur téléphone Android (Chrome)</b> : menu ⋮ → « Ajouter à l'écran d'accueil » / « Installer l'application ».<br><b>Sur iPhone (Safari)</b> : bouton Partager → « Sur l'écran d'accueil ».<br><b>Sur ordinateur (Chrome, Edge)</b> : icône d'installation à droite de la barre d'adresse.<br>Une fois ouverte une première fois, l'application fonctionne <b>sans internet</b>.")}</p>
  ${installEvt ? `<button class="pri" data-act="installer">Installer maintenant</button>` : ""}</div>
  <h3>Zone sensible</h3>
  <div class="card" style="max-width:720px"><button class="dan" data-act="toutEffacer">Effacer toutes les données de cet appareil</button></div>`;
};

/* ------------------------------------------------------------------ */
/* Formulaires (boîte de dialogue)                                     */
/* ------------------------------------------------------------------ */
const dlg = $("#dlg"), dlgForm = $("#dlgForm");
let surValider = null;
function ouvrir(html, valider) {
  dlgForm.innerHTML = html + `<div class="foot" id="dlgFoot"></div>`;
  traduire(dlgForm);
  surValider = valider;
  if (!dlg.open) dlg.showModal();
  const p = dlgForm.querySelector("input:not([type=hidden]),select,textarea"); if (p) p.focus();
}
function pied(boutons) { $("#dlgFoot").innerHTML = boutons; traduire($("#dlgFoot")); }
function fermer() { if (dlg.open) dlg.close(); surValider = null; if (attenteNuage) appliquerNuage(); }
function lireForm() { const o = {}; for (const el of dlgForm.elements) if (el.name) o[el.name] = el.value.trim(); return o; }
function confirmer(msg, ok) {
  ouvrir(`<h3>Confirmation</h3><p>${esc(msg)}</p>`, () => { ok(); return true; });
  pied(`<button type="button" data-act="annuler">Annuler</button><button type="submit" class="dan">Confirmer</button>`);
}
dlgForm.addEventListener("submit", e => {
  e.preventDefault();
  if (!surValider) return fermer();
  const err = surValider(lireForm());
  if (err === true || err === undefined) { fermer(); sauver(); rendre(); }
  else if (typeof err === "string") { const z = $("#dlgErr"); if (z) { z.textContent = T(err); z.hidden = false; } else toast(err); }
});
dlg.addEventListener("cancel", () => { surValider = null; });
dlg.addEventListener("close", () => { if (attenteNuage) setTimeout(appliquerNuage, 0); });
const zoneErr = `<div class="info" id="dlgErr" hidden style="background:var(--rouge-bg);color:var(--rouge)"></div>`;
const boutonsStd = (suppr) => `${suppr ? `<button type="button" class="dan" data-act="${suppr}" style="margin-right:auto">Supprimer</button>` : ""}<button type="button" data-act="annuler">Annuler</button><button type="submit" class="pri">Enregistrer</button>`;

/* --- Article --- */
function formArticle(a) {
  const n = !a; a = a || { categorie: "Médicament", unite: "unité(s)" };
  ouvrir(`<h3>${n ? "Nouvel article" : "Modifier l'article"}</h3>${zoneErr}
  <div class="f2"><label><span>Nom de l'article *</span><input name="nom" required value="${esc(a.nom)}" placeholder="ex. Paracétamol 500 mg"></label>
  <label><span>Code / référence</span><input name="code" value="${esc(a.code)}"></label>
  <label><span>Catégorie</span><select name="categorie">${opts(CATEGORIES, a.categorie)}</select></label>
  <label><span>Service principal</span><select name="service"><option value="">—</option>${opts(SERVICES, a.service)}</select></label>
  <label><span>Unité</span><input name="unite" value="${esc(a.unite)}" placeholder="comprimé, flacon, boîte, test…" list="unites"></label>
  <label><span>Seuil minimum (alerte stock bas)</span><input name="seuil" type="number" min="0" step="any" value="${esc(a.seuil ?? "")}"></label>
  <label><span>${T("Prix d'achat unitaire ({d})", { d: esc(D.reglages.devise) })}</span><input name="prixAchat" type="number" min="0" step="any" value="${esc(a.prixAchat ?? "")}"></label>
  <label><span>${T("Prix de vente au patient ({d})", { d: esc(D.reglages.devise) })}</span><input name="prixVente" type="number" min="0" step="any" value="${esc(a.prixVente ?? "")}"></label></div>
  <label><span>Remarques</span><textarea name="notes" rows="2">${esc(a.notes)}</textarea></label>
  <datalist id="unites"><option>comprimé</option><option>gélule</option><option>flacon</option><option>ampoule</option><option>boîte</option><option>test</option><option>kit</option><option>tube</option><option>paire</option><option>pièce</option><option>ml</option></datalist>`, v => {
    if (!v.nom) return "Le nom de l'article est obligatoire.";
    if (D.articles.some(x => x.id !== a.id && x.nom.toLowerCase() === v.nom.toLowerCase())) return "Un article porte déjà ce nom.";
    const o = { nom: v.nom, code: v.code, categorie: v.categorie, service: v.service, unite: v.unite || "unité(s)", seuil: num(v.seuil), prixAchat: num(v.prixAchat), prixVente: num(v.prixVente), notes: v.notes };
    if (n) D.articles.push({ id: uid(), ...o }); else Object.assign(a, o);
    toast(n ? "Article créé." : "Article modifié.");
  });
  pied(boutonsStd(n ? "" : "supprArticle"));
  dlgForm.dataset.id = a.id || "";
}

/* --- Entrée (lot) --- */
function formEntree(l, articleId) {
  if (!D.articles.length) { toast("Créez d'abord un article."); return formArticle(); }
  const n = !l; l = l || { articleId: articleId || "", dateEntree: aujourdhui() };
  const a0 = article(l.articleId);
  ouvrir(`<h3>${n ? "Nouvelle entrée de stock" : "Modifier l'entrée"}</h3>${zoneErr}
  <label><span>Article *</span><select name="articleId" id="selArt" required><option value="">— choisir —</option>${D.articles.slice().sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map(a => `<option value="${a.id}"${a.id === l.articleId ? " selected" : ""}>${esc(a.nom)} (${esc(T(a.categorie))})</option>`).join("")}</select></label>
  <div class="f2"><label><span>Numéro de lot *</span><input name="numero" required value="${esc(l.numero)}"></label>
  <label><span>Date d'expiration *</span><input name="expiration" type="date" required value="${esc(l.expiration)}"></label>
  <label><span>Quantité reçue *</span><input name="qte" type="number" min="0" step="any" required value="${esc(l.qte ?? "")}"></label>
  <label><span>${T("Prix d'achat unitaire ({d})", { d: esc(D.reglages.devise) })}</span><input name="prixAchat" id="inPA" type="number" min="0" step="any" value="${esc(l.prixAchat ?? a0?.prixAchat ?? "")}"></label>
  <label><span>Date de réception</span><input name="dateEntree" type="date" value="${esc(l.dateEntree)}"></label>
  <label><span>Fournisseur</span><input name="fournisseur" value="${esc(l.fournisseur)}" list="fourn"></label></div>
  <label><span>Remarque (n° facture, bon de livraison…)</span><input name="note" value="${esc(l.note)}"></label>
  <datalist id="fourn">${[...new Set(D.lots.map(x => x.fournisseur).filter(Boolean))].map(f => `<option>${esc(f)}</option>`).join("")}</datalist>
  <div class="info" id="apercuExp" hidden></div>`, v => {
    if (!v.articleId) return "Choisissez l'article.";
    if (!v.numero) return "Le numéro de lot est obligatoire.";
    if (!v.expiration) return "La date d'expiration est obligatoire.";
    if (num(v.qte) <= 0) return "La quantité doit être supérieure à 0.";
    if (!n && num(v.qte) < sortiDuLot(l.id)) return T("Impossible : {n} unités de ce lot sont déjà sorties.", { n: fmtN(sortiDuLot(l.id)) });
    if (!n && v.articleId !== l.articleId && sortiDuLot(l.id) > 0) return "Ce lot a déjà des sorties : l'article ne peut plus être changé.";
    const o = { articleId: v.articleId, numero: v.numero, expiration: v.expiration, qte: num(v.qte), prixAchat: num(v.prixAchat), dateEntree: v.dateEntree || aujourdhui(), fournisseur: v.fournisseur, note: v.note };
    if (n) D.lots.push({ id: uid(), ...o }); else Object.assign(l, o);
    toast(n ? "Entrée enregistrée." : "Entrée modifiée.");
  });
  pied(boutonsStd(n ? "" : "supprEntree"));
  dlgForm.dataset.id = l.id || "";
  const maj = () => { const e = dlgForm.elements.expiration.value, z = $("#apercuExp"); if (!e) { z.hidden = true; return; } const s = statut(e); z.hidden = false; z.innerHTML = esc(T("Couleur de ce lot :")) + " " + pastille(s); };
  dlgForm.elements.expiration.addEventListener("input", maj); maj();
  $("#selArt").addEventListener("change", e => { const a = article(e.target.value); if (a && !$("#inPA").value) $("#inPA").value = a.prixAchat || ""; });
}

/* --- Sortie --- */
function formSortie(s, preset) {
  if (!D.lots.length) { toast("Aucun stock : enregistrez d'abord une entrée."); return formEntree(); }
  const n = !s; s = s || Object.assign({ motif: "vente", date: aujourdhui() }, preset || {});
  ouvrir(`<h3>${n ? "Nouvelle sortie de stock" : "Modifier la sortie"}</h3>${zoneErr}
  <label><span>Article *</span><select name="articleId" id="selArtS" required><option value="">— choisir —</option>${D.articles.filter(a => stockArticle(a.id) > 0 || a.id === s.articleId).sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map(a => `<option value="${a.id}"${a.id === s.articleId ? " selected" : ""}>${esc(a.nom)} — ${fmtN(stockArticle(a.id))} ${esc(a.unite)} ${esc(T("en stock"))}</option>`).join("")}</select></label>
  <label><span>Lot * (le plus proche de la péremption est proposé en premier)</span><select name="lotId" id="selLot" required></select></label>
  <div class="f2"><label><span>Quantité *</span><input name="qte" type="number" min="0" step="any" required value="${esc(s.qte ?? "")}"></label>
  <label><span>Motif</span><select name="motif" id="selMotif">${Object.entries(MOTIFS).map(([k, v]) => `<option value="${k}"${k === s.motif ? " selected" : ""}>${v}</option>`).join("")}</select></label>
  <label><span>${T("Prix de vente unitaire ({d})", { d: esc(D.reglages.devise) })}</span><input name="prixVente" id="inPV" type="number" min="0" step="any" value="${esc(s.prixVente ?? "")}"></label>
  <label><span>Date</span><input name="date" type="date" value="${esc(s.date)}"></label>
  <label><span>Service demandeur</span><select name="service"><option value="">—</option>${opts(SERVICES, s.service)}</select></label>
  <label><span>Patient / bénéficiaire / n° facture</span><input name="beneficiaire" value="${esc(s.beneficiaire)}"></label></div>
  <div class="info" id="totS"></div>`, v => {
    if (!v.articleId) return "Choisissez l'article.";
    if (!v.lotId) return "Choisissez le lot.";
    const q = num(v.qte); if (q <= 0) return "La quantité doit être supérieure à 0.";
    const l = lot(v.lotId), dispo = resteLot(l, s.id);
    if (q > dispo + 1e-9) return T("Quantité insuffisante dans ce lot : il reste {n}.", { n: fmtN(dispo) });
    const o = { articleId: v.articleId, lotId: v.lotId, qte: q, motif: v.motif, prixVente: v.motif === "vente" ? num(v.prixVente) : 0, date: v.date || aujourdhui(), service: v.service, beneficiaire: v.beneficiaire };
    if (n) D.sorties.push({ id: uid(), ...o }); else Object.assign(s, o);
    const st = statut(l.expiration);
    toast(st.c === "x" ? "Sortie enregistrée — attention : ce lot est périmé !" : n ? "Sortie enregistrée." : "Sortie modifiée.");
  });
  pied(boutonsStd(n ? "" : "supprSortie"));
  dlgForm.dataset.id = s.id || "";
  const selA = $("#selArtS"), selL = $("#selLot"), pv = $("#inPV"), mo = $("#selMotif");
  const remplirLots = (garder) => {
    const a = article(selA.value);
    const ls = a ? lotsDe(a.id).map(l => ({ l, r: resteLot(l, s.id), st: statut(l.expiration) })).filter(x => x.r > 0 || x.l.id === s.lotId).sort((x, y) => x.st.j - y.st.j) : [];
    selL.innerHTML = ls.length ? ls.map(x => `<option value="${x.l.id}"${x.l.id === (garder || s.lotId) ? " selected" : ""}>${esc(T("Lot {l} — exp. {d} — reste {n}", { l: x.l.numero, d: fmtD(x.l.expiration), n: fmtN(x.r) }))}${x.st.c === "x" ? " — " + esc(T("PÉRIMÉ")) : x.st.c === "r" ? " — " + esc(T("expire bientôt")) : ""}</option>`).join("") : `<option value="">${esc(T("Aucun lot disponible"))}</option>`;
    if (a && !pv.value) pv.value = a.prixVente || "";
    total();
  };
  const total = () => {
    const a = article(selA.value), l = lot(selL.value), z = $("#totS");
    pv.closest("label").style.display = mo.value === "vente" ? "" : "none";
    if (!a) { z.textContent = T("Choisissez un article."); return; }
    const q = num(dlgForm.elements.qte.value);
    let t = l ? `${esc(T("Lot {l} :", { l: l.numero }))} ${pastille(statut(l.expiration))} ` : "";
    t += mo.value === "vente" ? ` — ${esc(T("Montant encaissé :"))} <b>${money(q * num(pv.value))}</b>` : " — " + esc(T("Sortie non facturée."));
    z.innerHTML = t;
  };
  selA.addEventListener("change", () => { pv.value = ""; remplirLots(); });
  selL.addEventListener("change", total); mo.addEventListener("change", total);
  dlgForm.elements.qte.addEventListener("input", total); pv.addEventListener("input", total);
  remplirLots(s.lotId);
}

/* --- Équipement --- */
function formEquip(e) {
  const n = !e; e = e || { type: "Appareil", service: "Laboratoire", etat: "Bon état", quantite: 1, dateAchat: aujourdhui() };
  ouvrir(`<h3>${n ? "Nouvel appareil / équipement / instrument" : "Modifier l'équipement"}</h3>${zoneErr}
  <div class="f2"><label><span>Nom *</span><input name="nom" required value="${esc(e.nom)}" placeholder="ex. Fauteuil dentaire, Microscope, Échographe…"></label>
  <label><span>Type</span><select name="type">${opts(TYPES_EQ, e.type)}</select></label>
  <label><span>Service</span><select name="service">${opts(SERVICES, e.service)}</select></label>
  <label><span>État</span><select name="etat">${opts(ETATS, e.etat)}</select></label>
  <label><span>Marque / modèle</span><input name="marque" value="${esc(e.marque)}"></label>
  <label><span>Numéro de série</span><input name="serie" value="${esc(e.serie)}"></label>
  <label><span>Quantité</span><input name="quantite" type="number" min="1" step="1" value="${esc(e.quantite)}"></label>
  <label><span>Date d'achat</span><input name="dateAchat" type="date" value="${esc(e.dateAchat)}"></label>
  <label><span>${T("Coût d'achat unitaire ({d})", { d: esc(D.reglages.devise) })}</span><input name="coutAchat" type="number" min="0" step="any" value="${esc(e.coutAchat ?? "")}"></label>
  <label><span>${T("Prix facturé par acte / examen ({d})", { d: esc(D.reglages.devise) })}</span><input name="prixActe" type="number" min="0" step="any" value="${esc(e.prixActe ?? "")}"></label>
  <label><span>Fournisseur</span><input name="fournisseur" value="${esc(e.fournisseur)}"></label>
  <label><span>Prochaine maintenance</span><input name="maintenance" type="date" value="${esc(e.maintenance)}"></label></div>
  <label><span>Remarques</span><textarea name="notes" rows="2">${esc(e.notes)}</textarea></label>`, v => {
    if (!v.nom) return "Le nom est obligatoire.";
    const o = { nom: v.nom, type: v.type, service: v.service, etat: v.etat, marque: v.marque, serie: v.serie, quantite: Math.max(1, Math.round(num(v.quantite)) || 1), dateAchat: v.dateAchat, coutAchat: num(v.coutAchat), prixActe: num(v.prixActe), fournisseur: v.fournisseur, maintenance: v.maintenance, notes: v.notes };
    if (n) D.equipements.push({ id: uid(), ...o }); else Object.assign(e, o);
    toast(n ? "Équipement enregistré." : "Équipement modifié.");
  });
  pied(boutonsStd(n ? "" : "supprEquip"));
  dlgForm.dataset.id = e.id || "";
}

/* --- Actes réalisés avec un équipement --- */
function formUtil(u, eqId) {
  if (!D.equipements.length) { toast("Enregistrez d'abord un équipement."); return formEquip(); }
  const n = !u; u = u || { equipementId: eqId || "", date: aujourdhui(), actes: 1 };
  const e0 = equip(u.equipementId);
  ouvrir(`<h3>${n ? "Enregistrer des actes / examens" : "Modifier l'enregistrement"}</h3>${zoneErr}
  <p class="muted" style="margin-top:0">Ex. : 5 échographies réalisées aujourd'hui avec l'échographe, 12 analyses sur l'automate…</p>
  <label><span>Équipement *</span><select name="equipementId" id="selEq">${D.equipements.map(e => `<option value="${e.id}"${e.id === u.equipementId ? " selected" : ""}>${esc(e.nom)} (${esc(T(e.service))})</option>`).join("")}</select></label>
  <div class="f2"><label><span>Date</span><input name="date" type="date" value="${esc(u.date)}"></label>
  <label><span>Nombre d'actes *</span><input name="actes" type="number" min="0" step="1" value="${esc(u.actes)}"></label>
  <label><span>${T("Prix par acte ({d})", { d: esc(D.reglages.devise) })}</span><input name="prixActe" id="inPAc" type="number" min="0" step="any" value="${esc(u.prixActe ?? e0?.prixActe ?? D.equipements[0].prixActe ?? "")}"></label>
  <label><span>Patient / remarque</span><input name="patient" value="${esc(u.patient)}"></label></div>
  <div class="info" id="totU"></div>`, v => {
    if (num(v.actes) <= 0) return "Indiquez au moins 1 acte.";
    const o = { equipementId: v.equipementId, date: v.date || aujourdhui(), actes: num(v.actes), prixActe: num(v.prixActe), patient: v.patient };
    if (n) D.utilisations.push({ id: uid(), ...o }); else Object.assign(u, o);
    toast("Actes enregistrés.");
  });
  pied(boutonsStd(n ? "" : "supprUtil"));
  dlgForm.dataset.id = u.id || "";
  const tot = () => { $("#totU").innerHTML = `${esc(T("Recette :"))} <b>${money(num(dlgForm.elements.actes.value) * num(dlgForm.elements.prixActe.value))}</b>`; };
  $("#selEq").addEventListener("change", ev => { const e = equip(ev.target.value); $("#inPAc").value = e?.prixActe || ""; tot(); });
  dlgForm.elements.actes.addEventListener("input", tot); dlgForm.elements.prixActe.addEventListener("input", tot); tot();
}

function histEquip(e) {
  const us = D.utilisations.filter(u => u.equipementId === e.id).sort((a, b) => b.date.localeCompare(a.date));
  const b = bilanEquip(e);
  ouvrir(`<h3>${esc(e.nom)}</h3><p class="muted" style="margin-top:0"><span>${esc(e.type)}</span> · <span>${esc(e.service)}</span>${e.marque ? " · " + esc(e.marque) : ""}${e.serie ? " · S/N " + esc(e.serie) : ""}${e.maintenance ? " · " + esc(T("prochaine maintenance {d}", { d: fmtD(e.maintenance) })) : ""}</p>
  <div class="grid"><div class="card kpi"><div class="v">${money(b.cout)}</div><div class="l">coût d'achat</div></div><div class="card kpi p"><div class="v">${money(b.recetteTotale)}</div><div class="l">recettes cumulées</div></div></div>
  <h3>Historique des actes</h3>
  ${us.length ? `<div class="tw"><table><thead><tr><th>Date</th><th class="n">Actes</th><th class="n">Recette</th><th></th></tr></thead><tbody>${us.map(u => `<tr><td>${fmtD(u.date)}${u.patient ? `<div class="muted">${esc(u.patient)}</div>` : ""}</td><td class="n">${fmtN(num(u.actes))}</td><td class="n">${money(num(u.actes) * num(u.prixActe))}</td><td class="acts"><button type="button" class="sm" data-act="editUtil" data-id="${u.id}">Modifier</button></td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">Aucun acte enregistré.</p>`}`, () => true);
  pied(`<button type="button" data-act="utilEquip" data-id="${e.id}">+ Actes</button><button type="submit" class="pri">Fermer</button>`);
}

function ficheArticle(a) {
  const ls = lotsDe(a.id).map(l => ({ l, a, reste: resteLot(l), s: statut(l.expiration) })).sort((x, y) => x.s.j - y.s.j);
  const b = bilanArticle(a);
  ouvrir(`<h3>${esc(a.nom)}</h3><p class="muted" style="margin-top:0"><span>${esc(a.categorie)}</span>${a.service ? ` · <span>${esc(a.service)}</span>` : ""} · ${esc(T("achat {p}", { p: money(num(a.prixAchat)) }))} · ${esc(T("vente {p}", { p: money(num(a.prixVente)) }))}</p>
  <div class="grid"><div class="card kpi"><div class="v">${fmtN(b.stock)}</div><div class="l">${esc(a.unite)} ${esc(T("en stock"))}</div></div><div class="card kpi p"><div class="v">${money(b.recette)}</div><div class="l">entré en caisse</div></div></div>
  <h3>Lots</h3>${legende()}
  ${ls.length ? `<div class="tw"><table><thead><tr><th>Lot</th><th>Expiration</th><th class="n">Reçu</th><th class="n">Reste</th></tr></thead><tbody>${ls.map(x => `<tr class="l${x.reste > 0 ? x.s.c : "n"}"><td>${esc(x.l.numero)}<div class="muted">${esc(T("reçu le {d}", { d: fmtD(x.l.dateEntree) }))}</div></td><td>${x.reste > 0 ? pastille(x.s) : `<span class="pill n">Épuisé</span>`}<div class="muted">${fmtD(x.l.expiration)}</div></td><td class="n">${fmtN(num(x.l.qte))}</td><td class="n">${fmtN(x.reste)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">Aucun lot reçu.</p>`}`, () => true);
  pied(`<button type="button" data-act="entreeArt" data-id="${a.id}">+ Entrée</button>${b.stock > 0 ? `<button type="button" data-act="sortieArt" data-id="${a.id}">− Sortie</button>` : ""}<button type="submit" class="pri">Fermer</button>`);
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
  if (quoi === "articles") L = [["Article", "Code", "Catégorie", "Service", "Unité", "Stock", "Seuil", "Prix achat", "Prix vente", "Péremption la plus proche"],
    ...D.articles.map(a => { const p = pireStatut(a.id); return [a.nom, a.code, a.categorie, a.service, a.unite, stockArticle(a.id), num(a.seuil), num(a.prixAchat), num(a.prixVente), p ? p.t : ""]; })];
  else if (quoi === "entrees") L = [["Date réception", "Article", "N° lot", "Expiration", "Statut", "Quantité", "Reste", "Prix achat unit.", "Coût total", "Fournisseur", "Remarque"],
    ...D.lots.map(l => { const a = article(l.articleId) || {}; return [l.dateEntree, a.nom, l.numero, l.expiration, statut(l.expiration).t, num(l.qte), resteLot(l), num(l.prixAchat), num(l.qte) * num(l.prixAchat), l.fournisseur, l.note]; })];
  else if (quoi === "sorties") L = [["Date", "Article", "N° lot", "Expiration lot", "Quantité", "Motif", "Prix vente unit.", "Montant encaissé", "Service", "Patient / bénéficiaire"],
    ...D.sorties.map(s => { const a = article(s.articleId) || {}, l = lot(s.lotId) || {}; return [s.date, a.nom, l.numero, l.expiration, num(s.qte), MOTIFS[s.motif] || s.motif, num(s.prixVente), s.motif === "vente" ? num(s.qte) * num(s.prixVente) : 0, s.service, s.beneficiaire]; })];
  else if (quoi === "equipements") L = [["Nom", "Type", "Service", "État", "Marque/modèle", "N° série", "Quantité", "Date achat", "Coût achat unit.", "Prix par acte", "Actes", "Recettes", "Prochaine maintenance"],
    ...D.equipements.map(e => { const b = bilanEquip(e); return [e.nom, e.type, e.service, e.etat, e.marque, e.serie, num(e.quantite), e.dateAchat, num(e.coutAchat), num(e.prixActe), b.actes, b.recetteTotale, e.maintenance]; })];
  else if (quoi === "finProduits") L = [["Article", "Catégorie", "Qté entrée", "Coût d'achat", "Qté vendue", "Recette", "Coût des vendus", "Bénéfice", "Pertes", "Stock restant", "Valeur restante"],
    ...D.articles.map(a => { const b = bilanArticle(a, filtres.du, filtres.au); return [a.nom, a.categorie, b.qEnt, b.coutAchat, b.qVendu, b.recette, b.coutVendu, b.benef, b.pertes, b.stock, b.valeurStock]; })];
  else if (quoi === "finEquip") L = [["Équipement", "Service", "Coût d'achat", "Actes (période)", "Recettes (période)", "Recettes totales", "Résultat"],
    ...D.equipements.map(e => { const b = bilanEquip(e, filtres.du, filtres.au); return [e.nom, e.service, b.cout, b.actes, b.recette, b.recetteTotale, b.net]; })];
  if (!L) return;
  const traduits = new Set([...CATEGORIES, ...SERVICES, ...TYPES_EQ, ...ETATS, ...Object.values(MOTIFS)]);
  L = L.map((ligne, i) => ligne.map(c => i === 0 || (typeof c === "string" && traduits.has(c)) ? T(c) : c));
  telecharger(`stock-clinique_${quoi}_${d}.csv`, csv(L), "text/csv;charset=utf-8");
  toast("Fichier exporté (s'ouvre avec Excel).");
}

/* ------------------------------------------------------------------ */
/* Données d'exemple                                                   */
/* ------------------------------------------------------------------ */
function exemple() {
  const t = dateLocale(aujourdhui());
  const j = n => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const A = (nom, categorie, service, unite, prixAchat, prixVente, seuil) => { const a = { id: uid(), nom, categorie, service, unite: T(unite), prixAchat, prixVente, seuil }; D.articles.push(a); return a; };
  const L = (a, numero, exp, qte, entree, fournisseur) => { const l = { id: uid(), articleId: a.id, numero, expiration: j(exp), qte, prixAchat: a.prixAchat, dateEntree: j(entree), fournisseur }; D.lots.push(l); return l; };
  const S = (a, l, qte, motif, date, service, benef) => D.sorties.push({ id: uid(), articleId: a.id, lotId: l.id, qte, motif, prixVente: motif === "vente" ? a.prixVente : 0, date: j(date), service, beneficiaire: benef || "" });
  const para = A("Paracétamol 500 mg", "Médicament", "Pharmacie", "comprimé", 0.02, 0.1, 200);
  const amox = A("Amoxicilline 500 mg", "Médicament", "Pharmacie", "gélule", 0.05, 0.25, 100);
  const glu = A("Réactif glycémie (bandelettes)", "Réactif", "Laboratoire", "test", 0.3, 2, 50);
  const hiv = A("Test rapide VIH", "Réactif", "Laboratoire", "test", 0.9, 5, 20);
  const gants = A("Gants d'examen", "Consommable", "Infirmerie", "paire", 0.08, 0, 100);
  const lido = A("Lidocaïne 2 % (carpule dentaire)", "Médicament", "Dentisterie", "carpule", 0.6, 3, 30);
  const gel = A("Gel d'échographie 5 L", "Produit", "Imagerie médicale", "bidon", 9, 0, 1);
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
  const E = (nom, type, service, marque, coutAchat, prixActe, etat = "Bon état") => { const e = { id: uid(), nom, type, service, marque, serie: "", quantite: 1, dateAchat: j(-400), coutAchat, prixActe, etat }; D.equipements.push(e); return e; };
  const e1 = E("Fauteuil dentaire", "Équipement", "Dentisterie", "Siger U100", 4500, 15);
  const e2 = E("Microscope binoculaire", "Appareil", "Laboratoire", "Olympus CX23", 1200, 3);
  const e3 = E("Échographe", "Appareil", "Imagerie médicale", "Mindray DP-10", 9000, 25);
  E("Tensiomètre électronique", "Instrument", "Infirmerie", "Omron M3", 60, 0);
  E("Kit d'extraction dentaire", "Instrument", "Dentisterie", "", 250, 0, "À réviser");
  E("Ordinateur de réception", "Informatique", "Réception", "HP", 700, 0);
  E("Centrifugeuse", "Appareil", "Laboratoire", "Hettich EBA 200", 1500, 0, "En panne");
  const U = (e, actes, date) => D.utilisations.push({ id: uid(), equipementId: e.id, date: j(date), actes, prixActe: e.prixActe, patient: "" });
  U(e1, 120, -60); U(e1, 95, -20); U(e2, 400, -45); U(e2, 310, -10); U(e3, 85, -50); U(e3, 70, -12);
}

/* ------------------------------------------------------------------ */
/* Événements                                                          */
/* ------------------------------------------------------------------ */
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-o],[data-act]"); if (!b) return;
  if (b.dataset.o) return aller(b.dataset.o);
  const act = b.dataset.act, id = b.dataset.id ?? "", cur = dlgForm.dataset.id;
  const actions = {
    annuler: fermer,
    exemple: () => { exemple(); sauver(); rendre(); toast("Données d'exemple chargées. Vous pourrez tout effacer dans Réglages."); },
    nouvelArticle: () => formArticle(), editArticle: () => formArticle(article(id)), ficheArticle: () => ficheArticle(article(id)),
    nouvelleEntree: () => formEntree(), editEntree: () => formEntree(lot(id)), entreeArt: () => formEntree(null, id),
    nouvelleSortie: () => formSortie(), editSortie: () => formSortie(D.sorties.find(s => s.id === id)), sortieArt: () => formSortie(null, { articleId: id }),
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
    finV: () => { filtres.finV = id; rendre(); },
    periode: () => {
      const t = aujourdhui();
      if (id === "mois") { filtres.du = t.slice(0, 8) + "01"; filtres.au = t; } else if (id === "annee") { filtres.du = t.slice(0, 5) + "01-01"; filtres.au = t; } else { filtres.du = filtres.au = ""; }
      rendre();
    },
    csv: () => exporter(id),
    imprimer: () => window.print(),
    langue: () => changerLangue(id),
    sauvegarder: () => { telecharger(`sauvegarde-stock-clinique_${aujourdhui()}.json`, JSON.stringify(D, null, 1), "application/json"); toast("Sauvegarde téléchargée."); },
    restaurer: () => $("#fichierImport").click(),
    installer: async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; rendre(); },
    toutEffacer: () => confirmer(T("Effacer TOUTES les données (articles, lots, sorties, équipements) de cet appareil ? Pensez à télécharger une sauvegarde avant."), () => { const r = D.reglages; D = vide(); D.reglages = r; toast("Données effacées."); }),
  };
  if (actions[act]) { ev.preventDefault(); actions[act](); }
});
document.addEventListener("input", ev => {
  const f = ev.target.dataset?.f; if (!f) return;
  filtres[f] = ev.target.value;
  const pos = ev.target.selectionStart, isText = ev.target.type === "search";
  rendre();
  const el = document.querySelector(`[data-f="${f}"]`);
  if (el) { el.focus(); if (isText) try { el.setSelectionRange(pos, pos); } catch (e) { } }
});
document.addEventListener("submit", ev => {
  if (ev.target.id !== "formReglages") return;
  ev.preventDefault();
  const f = new FormData(ev.target), r = D.reglages;
  r.clinique = String(f.get("clinique") || "").trim() || "Ma clinique";
  r.devise = String(f.get("devise") || "").trim() || "$";
  r.joursRouge = Math.max(1, Math.round(num(f.get("joursRouge"))) || 30);
  r.joursOrange = Math.max(r.joursRouge + 1, Math.round(num(f.get("joursOrange"))) || 90);
  sauver(); rendre(); toast("Réglages enregistrés.");
});
$("#fichierImport").addEventListener("change", async ev => {
  const f = ev.target.files[0]; ev.target.value = ""; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!d || !Array.isArray(d.articles) || !Array.isArray(d.lots)) throw new Error("format");
    confirmer(T("Remplacer les données actuelles par la sauvegarde « {f} » ({a} articles, {l} lots, {e} équipements) ?", { f: f.name, a: d.articles.length, l: d.lots.length, e: (d.equipements || []).length }), () => {
      const base = vide(); for (const k of Object.keys(base)) if (d[k] === undefined) d[k] = base[k];
      d.reglages = Object.assign(base.reglages, d.reglages || {}); D = d; toast("Sauvegarde restaurée.");
    });
  } catch (e) { toast("Ce fichier n'est pas une sauvegarde valide de Stock Clinique."); }
});
{ const sl = $("#langue"); if (sl) { sl.innerHTML = Object.entries(LANGUES).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join(""); sl.value = LANGUE; sl.addEventListener("change", () => changerLangue(sl.value)); } }
window.addEventListener("hashchange", () => { const h = location.hash.slice(1); if (ONGLETS.some(o => o[0] === h) && h !== onglet) { onglet = h; rendre(); } });
window.addEventListener("storage", e => { if (e.key === CLE) { D = charger(); rendre(); } });

/* Installation (PWA) */
let installEvt = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; if (onglet === "reglages") rendre(); });
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => { });

/* ------------------------------------------------------------------ */
/* Enregistrement en ligne (quand l'application est ouverte dans Claude) */
/* ------------------------------------------------------------------ */
let NUAGE = null, DL = null, attenteNuage = false, enCours = false, relancer = false, minuterie = null;
const COLS = ["articles", "lots", "sorties", "equipements", "utilisations"];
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
  synchro = {};
  if (cfg) synchro["config/reglages"] = stable(cfg);
  for (const c of COLS) for (const [id, x] of distant[c] || []) { d[c].push(Object.assign({}, x)); synchro[c + "/" + id] = stable(x); }
  D = d;
  try { localStorage.setItem(CLE, JSON.stringify(D)); } catch (e) { }
  rendre();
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

/* Démarrage */
{ const h = location.hash.slice(1); if (ONGLETS.some(o => o[0] === h)) onglet = h; }
rendre();
demarrerNuage();
/* Rafraîchit les couleurs quand la date change (application laissée ouverte) */
let jour = aujourdhui();
setInterval(() => { if (aujourdhui() !== jour) { jour = aujourdhui(); if (!dlg.open) rendre(); } }, 60000);

window.StockClinique = { donnees: () => D, statut, bilanArticle, bilanEquip, stockArticle };
}
