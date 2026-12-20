/* Boyekoli — application de cours et de préparation aux examens (RDC), créée par APSA.
   Étape 2 : quand le serveur Boyekoli répond (/api/), comptes, cours, fichiers, paiements et
   cours en direct sont partagés entre tous les téléphones. Sans serveur (page d'essai),
   l'application garde le mode de l'étape 1 : tout reste sur le téléphone. */
"use strict";
const C = window.BOY_CONFIG;
const LECONS = window.BOY_LECONS || [];
const CLE = "boyekoli-donnees-v1";
const CLE_ADMIN = "boyekoli-cle-admin";
const CLE_CACHE = "boyekoli-cache-serveur";
const CLE_ATTENTE = "boyekoli-resultats-a-envoyer";
let EN_LIGNE = false;      // le serveur Boyekoli répond
let HORS_LIGNE = false;    // version en ligne, mais pas d'internet en ce moment
let SALLE = null;          // cours en direct ouvert

/* ---------- Données ---------- */
function vide() {
  return { version: 1, comptes: [], session: null, resultats: [], vues: {}, coursProfs: [], directs: [], demandes: [], codesUtilises: [], codesGeneres: [], reglages: {}, adminPin: null };
}
let D = (() => { try { return Object.assign(vide(), JSON.parse(localStorage.getItem(CLE) || "{}")); } catch (e) { return vide(); } })();
function sauver() { if (EN_LIGNE) { try { localStorage.setItem(CLE_CACHE, JSON.stringify(D)); } catch (e) {} } else localStorage.setItem(CLE, JSON.stringify(D)); }

/* ---------- Serveur partagé (étape 2) ---------- */
async function api(chemin, o) {
  o = o || {};
  if (HORS_LIGNE && chemin !== "etat") throw new Error("Pas de connexion internet. Réessaie quand tu es connecté.");
  const opt = { method: o.method || (o.corps !== undefined ? "POST" : "GET"), headers: { "X-Boyekoli": "1" }, credentials: "same-origin" };
  if (o.corps !== undefined) { opt.headers["Content-Type"] = "application/json"; opt.body = JSON.stringify(o.corps); }
  if (o.brut) { opt.body = o.brut; opt.headers["Content-Type"] = "application/octet-stream"; }
  let r; try { r = await fetch("/api/" + chemin, opt); } catch (e) { throw new Error("Pas de connexion internet. Réessaie quand tu es connecté."); }
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) throw new Error((j && j.erreur) || "Erreur du serveur (" + r.status + ").");
  return j;
}
function appliquerEtat(e) {
  const garder = { codesGeneres: D.codesGeneres || [] };
  D = Object.assign(vide(), garder, { comptes: e.comptes || [], session: e.moi ? e.moi.id : null, coursProfs: e.coursProfs || [], directs: e.directs || [], resultats: e.resultats || [], vues: e.vues || {}, demandes: e.demandes || [], reglages: e.reglages || {}, capacites: e.capacites || {}, installe: !!e.installe });
  sauver(); DERNIERE_LECTURE = Date.now();
}
async function recharger() { appliquerEtat(await api("etat")); }
/* Mise à jour discrète : en revenant sur un tableau de bord, on relit le serveur (au plus toutes les 15 s) */
let DERNIERE_LECTURE = Date.now();
const VUES_A_JOUR = ["", "eleve", "parent", "prof", "admin", "directs", "cours", "resultats", "tarifs"];
function relireEnFond(cle) {
  if (!EN_LIGNE || HORS_LIGNE || Date.now() - DERNIERE_LECTURE < 15000 || !VUES_A_JOUR.includes(cle)) return;
  DERNIERE_LECTURE = Date.now(); const h = location.hash; const avant = JSON.stringify([D.session, D.comptes, D.coursProfs, D.directs, D.demandes, D.resultats.length]);
  api("etat").then(e => { appliquerEtat(e); if (location.hash === h && !SALLE && JSON.stringify([D.session, D.comptes, D.coursProfs, D.directs, D.demandes, D.resultats.length]) !== avant && !document.querySelector("input:focus, textarea:focus, select:focus")) rendre(); }).catch(() => {});
}
async function viderAttente() {
  let l = []; try { l = JSON.parse(localStorage.getItem(CLE_ATTENTE) || "[]"); } catch (e) {}
  if (!l.length || !moi()) return;
  const reste = [];
  for (const r of l) { if (r.compteId !== D.session) { reste.push(r); continue; } try { await api("resultats", { corps: r }); } catch (e) { reste.push(r); } }
  localStorage.setItem(CLE_ATTENTE, JSON.stringify(reste));
  if (reste.length < l.length) await recharger();
}
async function agir(promesse, msg) { try { const r = await promesse; if (msg) toast(msg); return r; } catch (e) { toast(e.message); return null; } }
function uid(p) { return (p || "") + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function moi() { return D.comptes.find(c => c.id === D.session) || null; }
function compte(id) { return D.comptes.find(c => c.id === id) || null; }
function reglage(cle) { return D.reglages[cle] !== undefined ? D.reglages[cle] : C[cle]; }

/* ---------- Outils ---------- */
const $ = s => document.querySelector(s);
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function gras(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
function fc(n) { return Math.round(n).toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ") + " FC"; }
function usd(n) { return "environ " + (n / reglage("tauxDollar")).toFixed(n / reglage("tauxDollar") < 10 ? 1 : 0).replace(".", ",") + " $"; }
function dateH(t) { const d = new Date(t); return d.toLocaleDateString("fr-FR") + " à " + d.toLocaleTimeString("fr-FR"); }
function dateJ(t) { return new Date(t).toLocaleDateString("fr-FR"); }
function toast(m) { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); }
async function sha(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
function b64u(buf) { let s = ""; new Uint8Array(buf).forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function deb64u(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; const b = atob(s); return Uint8Array.from(b, c => c.charCodeAt(0)); }
function chiffres(t) { return String(t || "").replace(/\D/g, ""); }
function codeEnfant() { const a = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; let s = "E-"; for (let i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
function tel9(t) { const d = chiffres(t); return d.length > 9 ? d.slice(-9) : d; }   // +243 970…, 0970… et 970… : même numéro
function identifiant(c) { return c.codeConnexion || tel9(c.tel); }
function formulesDirect() { return reglage("formulesEleve").filter(f => f.direct).map(f => f.id); }
function aAccesDirect(m, d) { if (!m) return false; if (EN_LIGNE) return !!d.acces; if (m.role !== "eleve") return true; return formulesDirect().includes(formuleActive(m)) && (!d.niveau || d.niveau === m.niveau); }
const NIVEAUX = { "6P": "6e primaire (ENAFEP)", "4H": "4e année des humanités (Examen d'État)" };
const OPTIONS = { toutes: "Toutes options", scientifique: "Scientifique (biologie-chimie, math-physique)", commerciale: "Commerciale et gestion", pedagogique: "Pédagogique", litteraire: "Littéraire (latin-philo)", sociale: "Sociale", technique: "Technique (électricité…)" };
const ROLES = { eleve: "Élève", parent: "Parent", enseignant: "Enseignant", admin: "Administrateur APSA" };

/* ---------- Abonnement ---------- */
function actif(c) { const n = Date.now(); return (c.abonnement && c.abonnement.fin > n) || (c.essaiFin && c.essaiFin > n); }
function formuleActive(c) {
  const n = Date.now();
  if (c.abonnement && c.abonnement.fin > n) return c.abonnement.formule;
  if (c.essaiFin && c.essaiFin > n) return "plus";
  return null;
}
function etatAbonnement(c) {
  const n = Date.now();
  if (c.abonnement && c.abonnement.fin > n) { const f = trouverFormule(c.abonnement.formule); return `<span class="badge ok">${esc(f ? f.nom : c.abonnement.formule)} jusqu'au ${dateJ(c.abonnement.fin)}</span>`; }
  if (c.essaiFin && c.essaiFin > n) return `<span class="badge ok">Essai gratuit Plus jusqu'au ${dateJ(c.essaiFin)}</span>`;
  return `<span class="badge non">Formule Découverte (gratuite et limitée)</span>`;
}
function trouverFormule(id) { return reglage("formulesEleve").find(f => f.id === id); }
function prixFormule(f, mois, famille) {
  let p = f.prix;
  if (f.id === "essentiel" || f.id === "plus") { const d = reglage("durees").find(x => x.mois === mois) || { mois: 1, remise: 0 }; p = f.prix * d.mois * (1 - d.remise / 100); }
  if (famille) p = p * (1 - reglage("remiseFamille") / 100);
  return Math.round(p / 100) * 100;
}
function joursFormule(f, mois) { return (f.id === "essentiel" || f.id === "plus") ? 31 * mois : f.jours; }

/* ---------- Fichiers des enseignants (IndexedDB) ---------- */
function idb() { return new Promise((ok, ko) => { const r = indexedDB.open("boyekoli", 1); r.onupgradeneeded = () => r.result.createObjectStore("fichiers"); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); }
async function fichierMettre(cle, blob) { const db = await idb(); return new Promise((ok, ko) => { const t = db.transaction("fichiers", "readwrite"); t.objectStore("fichiers").put(blob, cle); t.oncomplete = ok; t.onerror = () => ko(t.error); }); }
async function fichierLire(cle) { const db = await idb(); return new Promise((ok, ko) => { const r = db.transaction("fichiers").objectStore("fichiers").get(cle); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); }

/* ---------- Navigation ---------- */
const VUES = {};
function aller(h) { if (location.hash === h) rendre(); else location.hash = h; }
function menu() {
  const m = moi(); let liens;
  if (!m) liens = [["#/", "Accueil"], ["#/cours", "Cours"], ["#/tarifs", "Tarifs"], ["#/connexion", "Se connecter"], ["#/admin", "Admin APSA"], ["#/guide", "Guide"]];
  else if (m.role === "eleve") liens = [["#/eleve", "Mon espace"], ["#/cours", "Cours"], ["#/examens", "Examens blancs"], ["#/resultats", "Résultats"], ["#/directs", "En direct"], ["#/abonnement", "Abonnement"], ["#/guide", "Guide"], ["#/sortir", "Quitter"]];
  else if (m.role === "parent") liens = [["#/parent", "Mes enfants"], ["#/cours", "Cours"], ["#/tarifs", "Tarifs"], ["#/guide", "Guide"], ["#/sortir", "Quitter"]];
  else if (m.role === "enseignant") liens = [["#/prof", "Mon espace"], ["#/prof/cours", "Nouveau cours"], ["#/directs", "En direct"], ["#/cours", "Catalogue"], ["#/guide", "Guide"], ["#/sortir", "Quitter"]];
  else liens = [["#/admin", "Administration"], ["#/cours", "Catalogue"], ["#/tarifs", "Tarifs"], ["#/guide", "Guide"], ["#/sortir", "Quitter"]];
  const h = location.hash || "#/";
  $("#menu").innerHTML = liens.map(([u, t]) => `<a href="${u}" class="${h === u ? "actif" : ""}">${t}</a>`).join("") + (HORS_LIGNE ? `<span class="horsligne">hors ligne</span>` : "");
}
function rendre() {
  if (SALLE) { SALLE.fermer(); SALLE = null; }
  const h = (location.hash || "#/").slice(1); const parts = h.split("/").filter(Boolean);
  const cle = parts.length ? parts[0] + (parts[1] && VUES[parts[0] + "/" + parts[1]] ? "/" + parts[1] : "") : "";
  const f = VUES[cle] || VUES[""];
  menu(); relireEnFond(cle.split("/")[0] === "admin" ? (["", "bord", "profs", "coursa", "paiements", "admins"].includes(parts[1] || "") ? "admin" : "x") : cle);
  const arg = cle.includes("/") ? parts.slice(2) : parts.slice(1);
  $("#vue").innerHTML = ""; window.scrollTo(0, 0);
  try { f(...arg.map(decodeURIComponent)); } catch (e) { console.error(e); $("#vue").innerHTML = `<div class="carte">Erreur : ${esc(e.message)}</div>`; }
}
window.addEventListener("hashchange", rendre);
function V(html) { $("#vue").innerHTML = html; }
function bandeauProvisoire() { return `<span class="badge attente">Leçon provisoire APSA · en attente de validation par des enseignants</span>`; }

/* ---------- Accueil ---------- */
VUES[""] = () => {
  const m = moi();
  if (m) { aller({ eleve: "#/eleve", parent: "#/parent", enseignant: "#/prof", admin: "#/admin" }[m.role]); return; }
  V(`<h1>Bienvenue sur Boyekoli</h1>
  <p>${esc(C.slogan)}. Les leçons suivent les programmes officiels de la RDC, avec des exercices corrigés et des examens blancs pour l'ENAFEP et l'Examen d'État.</p>
  <div class="grille">
    <div class="carte verte"><h3>Je suis élève</h3><p class="petit">Leçons, exercices, examens blancs, résultats à imprimer.</p><a class="btn" href="#/inscription/eleve">Créer mon compte</a></div>
    <div class="carte verte"><h3>Je suis parent</h3><p class="petit">J'inscris mes enfants, je paie une fois pour tous et je suis leurs progrès.</p><a class="btn" href="#/inscription/parent">Créer mon compte</a></div>
    <div class="carte verte"><h3>Je suis enseignant</h3><p class="petit">Je publie mes cours (PDF, Word, audio, vidéo) et mes exercices, j'anime des cours en direct.</p><a class="btn" href="#/inscription/enseignant">Créer mon compte</a></div>
  </div>
  <div class="carte"><b>Déjà inscrit ?</b> <a class="btn second" href="#/connexion">Se connecter</a>
  <a class="btn second" href="#/cours">Voir les cours sans compte</a> <a class="btn second" href="#/tarifs">Tarifs</a> <a class="btn second" href="#/guide">Guide d'utilisation</a></div>
  <div class="carte"><b>Administrateur APSA</b> <a class="btn bleu" href="#/admin">Espace administrateur</a> <span class="petit">Première fois : tu crées ici le compte administrateur.</span></div>`);
};

/* ---------- Inscription et connexion ---------- */
VUES["inscription"] = (role) => {
  if (!ROLES[role] || role === "admin") role = "eleve";
  const nivSel = `<label>Classe</label><select id="niv">${Object.entries(NIVEAUX).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
    <label>Option (humanités)</label><select id="opt">${Object.entries(OPTIONS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>`;
  const prof = `<label>Matières enseignées</label><input id="mat" placeholder="Ex. : mathématiques, physique">
    <label>Classes</label><input id="cls" placeholder="Ex. : 6e primaire, 3e et 4e humanités scientifiques">
    <label>Ville et quartier</label><input id="ville" placeholder="Ex. : Goma, Himbi">
    <label>Diplômes et expérience</label><textarea id="dip" placeholder="Ex. : licence en mathématiques, 8 ans d'enseignement à l'institut …"></textarea>
    <label>Langues d'explication</label><input id="lng" placeholder="Ex. : français, swahili">
    <label>Tarif d'une heure en ligne (FC)</label><input id="tl" type="number" min="0" placeholder="7000">
    <label>Tarif d'une heure à domicile (FC)</label><input id="tp" type="number" min="0" placeholder="9000">`;
  V(`<h1>Créer un compte ${esc(ROLES[role].toLowerCase())}</h1>
  <div class="carte">
    <label>Nom complet</label><input id="nom" autocomplete="name">
    <label>Numéro de téléphone (il sert d'identifiant)</label><input id="tel" inputmode="tel" placeholder="+243 …">
    ${role === "eleve" ? nivSel + `<p class="petit">Un élève mineur peut aussi être inscrit par son parent, depuis l'espace parent.</p>` : ""}
    ${role === "enseignant" ? prof : ""}
    <label>Code secret (4 à 6 chiffres)</label><input id="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password">
    <button class="btn" id="ok">Créer mon compte</button>
  </div>`);
  $("#ok").onclick = async () => {
    const nom = $("#nom").value.trim(), tel = $("#tel").value.trim(), pin = $("#pin").value.trim();
    if (!nom || chiffres(tel).length < 9) return toast("Écris ton nom et un numéro de téléphone complet.");
    if (!/^\d{4,6}$/.test(pin)) return toast("Le code secret doit avoir 4 à 6 chiffres.");
    if (EN_LIGNE) {
      const corps = { role, nom, tel, pin };
      if (role === "eleve") { corps.niveau = $("#niv").value; corps.option = $("#opt").value; }
      if (role === "enseignant") corps.profil = { matieres: $("#mat").value, classes: $("#cls").value, ville: $("#ville").value, diplomes: $("#dip").value, langues: $("#lng").value, tarifLigne: +$("#tl").value || 0, tarifDomicile: +$("#tp").value || 0 };
      $("#ok").disabled = true; const e = await agir(api("inscription", { corps })); $("#ok").disabled = false;
      if (e) { appliquerEtat(e); toast("Compte créé."); aller("#/"); }
      return;
    }
    if (D.comptes.some(c => c.tel && tel9(c.tel) === tel9(tel))) return toast("Ce numéro a déjà un compte sur ce téléphone : connecte-toi.");
    const c = { id: uid("c"), role, nom, tel, pin: await sha("boyekoli|" + pin), cree: Date.now() };
    if (role === "eleve") { c.niveau = $("#niv").value; c.option = $("#opt").value; c.essaiFin = Date.now() + reglage("essaiJours") * 864e5; }
    if (role === "enseignant") { c.profil = { matieres: $("#mat").value, classes: $("#cls").value, ville: $("#ville").value, diplomes: $("#dip").value, langues: $("#lng").value, tarifLigne: +$("#tl").value || 0, tarifDomicile: +$("#tp").value || 0 }; c.statut = "attente"; }
    D.comptes.push(c); D.session = c.id; sauver(); toast("Compte créé."); aller("#/");
  };
};
VUES["connexion"] = () => {
  V(`<h1>Se connecter</h1><div class="carte">
    <label>Numéro de téléphone, ou code de l'enfant (E-…)</label><input id="id">
    <label>Code secret</label><input id="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password">
    <button class="btn" id="ok">Se connecter</button></div>
    <p class="petit">${EN_LIGNE ? "Ton compte marche sur tous les téléphones : connecte-toi avec ton numéro (ou le code E-… de l'enfant) et ton code secret." : "Page d'essai : les comptes sont enregistrés sur ce téléphone seulement."}</p>`);
  $("#ok").onclick = async () => {
    if (EN_LIGNE) { const e = await agir(api("connexion", { corps: { id: $("#id").value.trim(), pin: $("#pin").value.trim() } })); if (e) { appliquerEtat(e); await viderAttente(); aller("#/"); } return; }
    const id = $("#id").value.trim().toUpperCase(), h = await sha("boyekoli|" + $("#pin").value.trim());
    const c = D.comptes.find(x => (x.codeConnexion && x.codeConnexion === id) || (x.tel && tel9(x.tel) === tel9(id) && chiffres(id).length >= 9));
    if (!c || c.pin !== h) return toast("Identifiant ou code secret incorrect.");
    D.session = c.id; sauver(); aller("#/");
  };
};
VUES["sortir"] = async () => { if (EN_LIGNE) { const e = await agir(api("sortie", { corps: {} })); if (e) appliquerEtat(e); else { D.session = null; sauver(); } } else { D.session = null; sauver(); } aller("#/"); };

/* ---------- Catalogue et leçons ---------- */
function leconsPour(niveau, option) { return LECONS.filter(l => (!niveau || l.niveau === niveau) && (!option || option === "toutes" || l.option === "toutes" || l.option === option)); }
function coursValides(niveau) { return D.coursProfs.filter(c => c.statut === "valide" && (!niveau || c.niveau === niveau)); }
VUES["cours"] = () => {
  const m = moi(); const niv = m && m.niveau; const opt = m && m.option;
  const bloc = (k) => {
    const ls = leconsPour(k, k === niv ? opt : null);
    const parMat = {}; ls.forEach(l => (parMat[l.matiere] = parMat[l.matiere] || []).push(l));
    return `<h2>${NIVEAUX[k]}</h2>` + Object.entries(parMat).map(([mat, arr]) => `<div class="carte"><h3>${esc(mat)}</h3>${arr.map(l => `<div><a href="#/lecon/${l.id}">${esc(l.titre)}</a> <span class="badge attente">provisoire</span></div>`).join("")}</div>`).join("")
      + coursValides(k).map(c => `<div class="carte"><h3>${esc(c.matiere)}</h3><a href="#/coursprof/${c.id}">${esc(c.titre)}</a> <span class="badge ok">cours d'enseignant</span> <span class="petit">par ${esc((compte(c.profId) || {}).nom || "un enseignant")}</span></div>`).join("");
  };
  V(`<h1>Cours</h1><p class="petit">Les 12 leçons actuelles sont des leçons provisoires écrites par APSA. Elles seront remplacées ou complétées par les leçons des enseignants de carrière.</p>
    ${niv ? bloc(niv) : Object.keys(NIVEAUX).map(bloc).join("")}`);
};
function qcmHtml(qs, prefixe, verrouApres) {
  const N = "12345";
  return qs.map((q, i) => {
    const lettres = q[1].length === 5 ? N : "ABCD"; const v = verrouApres !== null && i >= verrouApres;
    return `<div class="qcm ${v ? "verrou" : ""}" data-i="${i}"><b>${i + 1}.</b> ${esc(q[0])}${q[1].map((o, k) => `<label class="opt" data-k="${k}">${lettres[k]}. ${esc(o)}</label>`).join("")}${v ? `<p class="petit">Question réservée aux abonnés.</p>` : ""}</div>`;
  }).join("");
}
function brancherQcm(zone) {
  zone.querySelectorAll(".qcm:not(.verrou) .opt").forEach(o => o.onclick = () => {
    if (zone.dataset.fini) return;
    o.parentElement.querySelectorAll(".opt").forEach(x => x.classList.remove("choisi")); o.classList.add("choisi");
  });
}
function corriger(zone, qs, n) {
  let bons = 0; zone.dataset.fini = "1";
  [...zone.querySelectorAll(".qcm")].slice(0, n).forEach((d, i) => {
    const ch = d.querySelector(".opt.choisi"); const bon = qs[i][2];
    d.querySelectorAll(".opt")[bon].classList.add("juste");
    if (ch && +ch.dataset.k === bon) bons++; else if (ch) ch.classList.add("faux");
  });
  return bons;
}
async function enregistrerResultat(type, refId, titre, score, total) {
  const m = moi(); if (!m) return null;
  const date = Date.now(); const code = (await sha([m.id, refId, score, total, date, "boyekoli"].join("|"))).slice(0, 10).toUpperCase();
  if (EN_LIGNE) {
    try { const r = await api("resultats", { corps: { type, refId, titre, score, total, date } }); D.resultats.push(r); sauver(); return r; }
    catch (e) {
      const r = { id: uid("r"), compteId: m.id, type, refId, titre, score, total, date, code, enAttente: true };
      let l = []; try { l = JSON.parse(localStorage.getItem(CLE_ATTENTE) || "[]"); } catch (x) {} l.push(r); localStorage.setItem(CLE_ATTENTE, JSON.stringify(l));
      D.resultats.push(r); sauver(); toast("Pas de connexion : la note sera envoyée au serveur plus tard."); return r;
    }
  }
  const r = { id: uid("r"), compteId: m.id, type, refId, titre, score, total, date, code }; D.resultats.push(r); sauver(); return r;
}
VUES["lecon"] = (id) => {
  const l = LECONS.find(x => x.id === id); if (!l) return V("<p>Leçon introuvable.</p>");
  const m = moi(); const acces = m && m.role === "eleve" ? actif(m) : !!(m && m.role !== "eleve");
  if (m && m.role === "eleve") { D.vues[m.id] = D.vues[m.id] || {}; D.vues[m.id][id] = Date.now(); sauver(); if (EN_LIGNE) api("vues", { corps: { lecon: id } }).catch(() => {}); }
  const libre = acces ? null : 3;
  V(`<p class="cache-impression"><a href="#/cours">← Cours</a></p>
  <div class="seul-impression entete-doc"><img src="logo-apsa.png" alt="APSA"><div><b>Boyekoli</b></div><div class="coord">Tél. et WhatsApp : ${esc(C.telephone)} · ${esc(C.email)}</div></div>
  ${bandeauProvisoire()}
  <h1>${esc(l.titre)}</h1><p class="petit">${esc(NIVEAUX[l.niveau])} · ${esc(l.matiere)} · durée conseillée : ${esc(l.duree)}</p>
  <div class="carte"><h3>Ce que tu vas apprendre</h3><ul>${l.objectifs.map(o => `<li>${gras(o)}</li>`).join("")}</ul></div>
  <div class="carte verte"><h3>À retenir</h3><ul>${l.retenir.map(o => `<li>${gras(o)}</li>`).join("")}</ul></div>
  <div class="carte"><h3>Je comprends, pas à pas</h3>${l.explication.map(o => `<p>${gras(o)}</p>`).join("")}</div>
  <div class="carte"><h3>Exemples résolus</h3>${l.exemples.map((e, i) => `<p><b>Exemple ${i + 1}.</b> ${gras(e[0])}</p><p style="color:var(--vert)">Solution : ${gras(e[1])}</p>`).join("")}</div>
  <h2>Je m'exerce : 10 questions type examen</h2>
  ${acces ? "" : `<div class="carte orange cache-impression">Sans abonnement, tu peux faire les 3 premières questions. <a href="#/abonnement">Voir les formules</a></div>`}
  <div id="zq">${qcmHtml(l.qcm, "q", libre)}</div>
  <div class="cache-impression"><button class="btn" id="val">Valider mes réponses</button></div>
  <div id="res"></div>
  <div class="carte cache-impression"><b>Documents</b><br>
    ${acces ? `<a class="btn second" href="${esc(l.pdf)}" download>Télécharger la leçon en PDF</a>` : `<span class="petit">Le PDF imprimable est réservé aux abonnés.</span>`}
    <button class="btn second" onclick="window.print()">Imprimer cette page</button></div>`);
  const zone = $("#zq"); brancherQcm(zone);
  $("#val").onclick = async () => {
    const n = acces ? l.qcm.length : 3; const bons = corriger(zone, l.qcm, n); $("#val").disabled = true;
    const r = await enregistrerResultat("lecon", l.id, l.titre, bons, n);
    $("#res").innerHTML = `<div class="carte verte"><div class="score">${bons} / ${n}</div>
      <p>${bons / n >= .8 ? "Très bien !" : bons / n >= .5 ? "Bien. Revois les questions ratées." : "Relis « À retenir » et recommence."}</p>
      ${acces ? `<h3>Petit défi</h3><p>${gras(l.defi)}</p><details><summary>Voir la correction du défi</summary><p>${gras(l.defi_corr)}</p></details>` : ""}
      ${r ? `<a class="btn" href="#/fiche/${r.id}">Fiche de résultat à imprimer</a>` : `<p class="petit">Crée un compte élève pour garder tes résultats.</p>`}
      <button class="btn second" onclick="location.reload()">Recommencer</button></div>`;
  };
};

/* ---------- Examens blancs ---------- */
VUES["examens"] = () => {
  const m = moi(); const niv = m && m.niveau;
  V(`<h1>Préparation aux examens</h1>
  <div class="carte verte"><h3>ENAFEP (6e primaire)</h3><p class="petit">Examen blanc de 20 questions tirées au hasard, 20 minutes, note immédiate.</p><a class="btn" href="#/examen/6P">Commencer</a></div>
  <div class="carte verte"><h3>Examen d'État (4e année des humanités)</h3><p class="petit">Examen blanc de 20 questions : culture générale et ton option.</p>
    <select id="op">${Object.entries(OPTIONS).map(([k, v]) => `<option value="${k}" ${m && m.option === k ? "selected" : ""}>${v}</option>`).join("")}</select>
    <button class="btn" id="go">Commencer</button></div>
  <p class="petit">${niv ? "" : "Connecte-toi comme élève pour garder ta note."} Les examens blancs sont réservés aux abonnés (ou pendant l'essai gratuit).</p>`);
  $("#go").onclick = () => aller("#/examen/4H/" + $("#op").value);
};
VUES["examen"] = (niv, opt) => {
  const m = moi(); if (!m || m.role !== "eleve") return V(`<div class="carte">Connecte-toi avec un compte élève pour passer un examen blanc. <a class="btn" href="#/connexion">Se connecter</a></div>`);
  if (!actif(m)) return V(`<div class="carte orange">Les examens blancs sont réservés aux abonnés. <a class="btn" href="#/abonnement">Voir les formules</a></div>`);
  let pool = []; leconsPour(niv, opt || "toutes").forEach(l => l.qcm.forEach(q => pool.push(q)));
  coursValides(niv).forEach(c => (c.qcm || []).forEach(q => pool.push(q)));
  pool = pool.sort(() => Math.random() - .5).slice(0, 20);
  if (!pool.length) return V("<p>Pas encore de questions pour cette classe.</p>");
  const titre = niv === "6P" ? "Examen blanc ENAFEP" : "Examen blanc d'État · " + OPTIONS[opt || "toutes"];
  let reste = pool.length * 60;
  V(`<h1>${esc(titre)}</h1><div class="chrono" id="ch"></div><div id="zq">${qcmHtml(pool, "e", null)}</div><button class="btn" id="val">Terminer et corriger</button><div id="res"></div>`);
  const zone = $("#zq"); brancherQcm(zone);
  const tic = () => { const mm = Math.floor(reste / 60), ss = reste % 60; $("#ch") && ($("#ch").textContent = `Temps restant : ${mm} min ${String(ss).padStart(2, "0")} s`); if (reste-- <= 0) fin(); };
  const t = setInterval(tic, 1000); tic();
  let fini = false;
  async function fin() {
    if (fini) return; fini = true; clearInterval(t);
    const bons = corriger(zone, pool, pool.length); $("#val").disabled = true;
    const r = await enregistrerResultat("examen", niv + (opt ? "-" + opt : ""), titre, bons, pool.length);
    $("#res").innerHTML = `<div class="carte verte"><div class="score">${bons} / ${pool.length}</div><p>Les bonnes réponses sont en vert.</p><a class="btn" href="#/fiche/${r.id}">Fiche de résultat à imprimer</a> <a class="btn second" href="#/examens">Nouvel examen</a></div>`;
    if ($("#res").scrollIntoView) $("#res").scrollIntoView({ behavior: "smooth" });
  }
  $("#val").onclick = fin;
  window.addEventListener("hashchange", () => clearInterval(t), { once: true });
};

/* ---------- Résultats ---------- */
function tableauResultats(cid) {
  const rs = D.resultats.filter(r => r.compteId === cid).sort((a, b) => b.date - a.date);
  if (!rs.length) return `<p class="petit">Pas encore de résultat.</p>`;
  return `<table class="tab"><tr><th>Date et heure</th><th>Exercice</th><th>Note</th><th class="cache-impression"></th></tr>${rs.map(r => `<tr><td>${dateH(r.date)}</td><td>${esc(r.titre)}</td><td>${r.score} / ${r.total}</td><td class="cache-impression"><a href="#/fiche/${r.id}">Fiche</a></td></tr>`).join("")}</table>`;
}
VUES["resultats"] = (cid) => {
  const m = moi(); if (!m) return aller("#/connexion");
  const e = cid ? compte(cid) : m; if (!e || (e.id !== m.id && e.parentId !== m.id && m.role !== "admin")) return V("<p>Accès refusé.</p>");
  V(`<div class="seul-impression entete-doc"><img src="logo-apsa.png" alt="APSA"><div><b>Boyekoli</b></div><div class="coord">Tél. et WhatsApp : ${esc(C.telephone)} · ${esc(C.email)}</div></div>
  <h1>Résultats de ${esc(e.nom)}</h1><p class="petit">${esc(NIVEAUX[e.niveau] || "")} · imprimé le ${dateH(Date.now())}</p>${tableauResultats(e.id)}
  <p class="cache-impression"><button class="btn second" onclick="window.print()">Imprimer</button></p>`);
};
VUES["fiche"] = (rid) => {
  const r = D.resultats.find(x => x.id === rid); if (!r) return V("<p>Résultat introuvable.</p>");
  const e = compte(r.compteId) || {};
  V(`<div class="carte" style="max-width:640px;margin:auto">
    <div class="entete-doc"><img src="logo-apsa.png" alt="APSA"><h2 style="margin:6px 0">Boyekoli</h2><div class="coord">Tél. et WhatsApp : ${esc(C.telephone)} · ${esc(C.email)} · ${esc(C.sites[0])}</div></div>
    <h1 style="text-align:center">Fiche de résultat</h1>
    <table class="tab"><tr><th>Élève</th><td>${esc(e.nom || "")}</td></tr><tr><th>Classe</th><td>${esc(NIVEAUX[e.niveau] || "")}${e.option && e.niveau === "4H" ? " · " + esc(OPTIONS[e.option]) : ""}</td></tr>
    <tr><th>Exercice</th><td>${esc(r.titre)}</td></tr><tr><th>Note</th><td><b>${r.score} / ${r.total}</b> (${Math.round(100 * r.score / r.total)} %)</td></tr>
    <tr><th>Date et heure</th><td>${dateH(r.date)}</td></tr><tr><th>Code de vérification</th><td class="code">${esc(r.code)}</td></tr></table>
    <p class="petit">Signature du parent : ……………………………………</p>
    <p class="cache-impression"><button class="btn" onclick="window.print()">Imprimer</button> <a class="btn second" href="#/resultats">Tous mes résultats</a></p></div>`);
};

/* ---------- Espace élève ---------- */
VUES["eleve"] = () => {
  const m = moi(); if (!m || m.role !== "eleve") return aller("#/");
  const ls = leconsPour(m.niveau, m.option); const vues = D.vues[m.id] || {};
  const afaire = ls.filter(l => !vues[l.id]).slice(0, 4);
  const rs = D.resultats.filter(r => r.compteId === m.id); const moy = rs.length ? Math.round(100 * rs.reduce((a, r) => a + r.score / r.total, 0) / rs.length) : null;
  V(`<h1>Bonjour ${esc(m.nom.split(" ")[0])}</h1>
  <p>${esc(NIVEAUX[m.niveau])}${m.niveau === "4H" ? " · " + esc(OPTIONS[m.option]) : ""} ${etatAbonnement(m)}</p>
  ${m.codeConnexion ? `<p class="petit">Ton code de connexion : <b>${esc(m.codeConnexion)}</b></p>` : ""}
  <div class="carte verte"><h3>Mon programme de la semaine</h3>${afaire.length ? afaire.map(l => `<div><a href="#/lecon/${l.id}">${esc(l.titre)}</a> <span class="petit">${esc(l.matiere)}</span></div>`).join("") : "<p>Tu as ouvert toutes les leçons disponibles. Passe un examen blanc !</p>"}</div>
  <div class="grille">
    <div class="carte"><h3>Leçons</h3><p>${ls.length} leçon(s) pour ta classe</p><a class="btn" href="#/cours">Ouvrir</a></div>
    <div class="carte"><h3>Examens blancs</h3><p>${m.niveau === "6P" ? "ENAFEP" : "Examen d'État"}</p><a class="btn" href="#/examen/${m.niveau}${m.niveau === "4H" ? "/" + m.option : ""}">Commencer</a></div>
    <div class="carte"><h3>Mes résultats</h3><p>${rs.length} exercice(s)${moy !== null ? " · moyenne " + moy + " %" : ""}</p><a class="btn" href="#/resultats">Voir</a></div>
    <div class="carte"><h3>Cours en direct</h3><p class="petit">Accompagnement en direct par les enseignants (formule Plus).</p><a class="btn" href="#/directs">Planning</a></div>
  </div>
  <div class="carte"><h3>Poser une question à un enseignant</h3><p class="petit">Photo du devoir, réponse sous 24 h : arrive à l'étape 2 avec le serveur partagé.</p></div>`);
};
const STATUT_DIRECT = { prevu: "prévu", en_cours: "en direct maintenant", fini: "terminé", annule: "annulé" };
VUES["directs"] = () => {
  const m = moi();
  const ds = D.directs.filter(d => d.statut !== "annule" && (d.statut === "en_cours" || (d.date + (d.duree || 60) * 60e3) > Date.now() - 3600e3) && d.statut !== "fini").sort((a, b) => a.date - b.date);
  const eleveSans = m && m.role === "eleve" && !ds.some(d => aAccesDirect(m, d)) && !formulesDirect().includes(formuleActive(m));
  V(`<h1>Cours en direct</h1>
  <p class="petit">L'enseignant fait cours en vidéo et en son, en direct. Les élèves l'écoutent, posent leurs questions par écrit ou à voix haute quand l'enseignant leur donne la parole. Réservé à l'accompagnement en direct (formule Plus) de la classe concernée.</p>
  ${eleveSans || !m ? `<div class="carte orange">Pour suivre les cours en direct, il faut la formule Plus (accompagnement en direct). <a href="#/abonnement">Voir les formules</a></div>` : ""}
  ${ds.length ? ds.map(d => { const ok = aAccesDirect(m, d); const ext = d.mode === "lien";
    return `<div class="carte ${d.statut === "en_cours" ? "verte" : ""}"><b>${esc(d.titre)}</b> ${d.statut === "en_cours" ? '<span class="badge ok">en direct maintenant</span>' : ""}<br><span class="petit">${esc(NIVEAUX[d.niveau] || "")} · ${esc(d.matiere)} · ${dateH(d.date)} · ${d.duree || 60} min · ${esc((compte(d.profId) || {}).nom || "")}</span><br>
    ${ok ? (ext && !EN_LIGNE ? (/^https:\/\//.test(d.lien || "") ? `<a class="btn" href="${esc(d.lien)}" target="_blank" rel="noopener">Rejoindre</a>` : "") : `<a class="btn" href="#/salle/${d.id}">${m && m.id === d.profId ? "Ouvrir ma salle" : "Entrer dans la salle"}</a>`) : `<span class="petit">Réservé aux abonnés de cette classe.</span>`}</div>`; }).join("") : "<p>Aucun cours en direct prévu pour le moment.</p>"}
  ${m && m.role === "enseignant" ? `<p><a class="btn second" href="#/prof">Programmer un cours en direct</a></p>` : ""}`);
};

/* ---------- Abonnement et paiement manuel ---------- */
VUES["abonnement"] = (cid) => {
  const m = moi(); if (!m) return aller("#/connexion");
  const e = cid ? compte(cid) : m; if (!e || (e.id !== m.id && e.parentId !== m.id)) return V("<p>Accès refusé.</p>");
  const enfants = m.role === "parent" ? D.comptes.filter(c => c.parentId === m.id) : [];
  const famillePossible = enfants.length >= 2;
  const fs = reglage("formulesEleve").filter(f => !(f.id === "pack-enafep" && e.niveau !== "6P") && !((f.id === "pack-etat" || f.id === "annee-etat") && e.niveau !== "4H"));
  const mm = reglage("mobileMoney").filter(x => x.numero);
  V(`<h1>Abonnement de ${esc(e.nom)}</h1><p>${etatAbonnement(e)}</p>
  <div class="carte"><label>Formule</label><select id="f">${fs.map(f => `<option value="${f.id}">${esc(f.nom)} : ${fc(f.prix)}${f.jours > 40 ? "" : " par mois"}</option>`).join("")}</select>
  <p class="petit" id="det"></p>
  <label>Durée (Essentiel et Plus)</label><select id="d">${reglage("durees").map(d => `<option value="${d.mois}">${d.mois} mois${d.remise ? " (−" + d.remise + " %)" : ""}</option>`).join("")}</select>
  ${famillePossible ? `<label><input type="checkbox" id="fam" style="width:auto"> 2e enfant ou plus de la famille (−${reglage("remiseFamille")} %)</label>` : ""}
  <p>Total à payer : <b id="tot"></b> <span class="petit" id="totu"></span></p></div>
  <div class="carte verte"><h3>Payer par Mobile Money</h3>
  <ol><li>Envoie le montant à APSA : ${mm.map(x => `<b>${esc(x.titre)}</b> ${esc(x.numero)}${x.nom ? " (" + esc(x.nom) + ")" : ""}`).join(" ; ")}.</li>
  <li>Écris ci-dessous la référence du message de confirmation reçu.</li>
  <li>Envoie la preuve à APSA par WhatsApp. APSA te répond avec un <b>code d'activation</b>.</li></ol>
  ${(reglage("bientot") || []).length ? `<div class="bientot"><b>⏳ Bientôt disponibles</b><div class="marques">${reglage("bientot").map(n => `<span>${esc(n)}</span>`).join("")}</div><p class="petit">Les autres moyens de paiement (${esc(reglage("bientot").join(", "))} et autres) seront disponibles ultérieurement. Un communiqué sera adressé aux abonnés.</p></div>` : ""}
  <label>Opérateur</label><select id="op">${mm.map(x => `<option>${esc(x.titre)}</option>`).join("")}</select>
  <label>Référence de la transaction</label><input id="ref" placeholder="Ex. : CI261219.1530.A12345">
  <button class="btn" id="env">Envoyer la preuve à APSA par WhatsApp</button><div id="wa"></div>
  <p class="petit">Identifiant à donner à APSA : <b>${esc(identifiant(e))}</b></p></div>
  <div class="carte"><h3>J'ai reçu mon code d'activation</h3><textarea id="code" placeholder="Colle ici le code reçu d'APSA (il commence par BOY1.)"></textarea><button class="btn bleu" id="act">Activer</button></div>
  <p class="petit">${EN_LIGNE ? "APSA peut aussi activer ton abonnement directement après avoir vérifié ton paiement : tu n'as alors rien à coller." : ""} Le paiement automatique (sans code) arrivera quand APSA aura son compte marchand.</p>`);
  const maj = () => {
    const f = trouverFormule($("#f").value), mois = +$("#d").value, fam = !!($("#fam") && $("#fam").checked);
    $("#d").disabled = !(f.id === "essentiel" || f.id === "plus");
    const p = prixFormule(f, mois, fam); $("#tot").textContent = fc(p); $("#totu").textContent = "(" + usd(p) + ")"; $("#det").textContent = f.detail; return { f, mois, p };
  };
  ["#f", "#d", "#fam"].forEach(s => $(s) && ($(s).onchange = maj)); maj();
  $("#env").onclick = () => {
    const { f, mois, p } = maj(); const ref = $("#ref").value.trim(); if (!ref) return toast("Écris la référence de la transaction.");
    if (EN_LIGNE) { api("demandes", { corps: { compteId: e.id, formule: f.id, mois, montant: p, operateur: $("#op").value, reference: ref } }).then(appliquerEtat).catch(x => toast(x.message)); }
    else { D.demandes.push({ id: uid("p"), compteId: e.id, ident: identifiant(e), nom: e.nom, formule: f.id, mois, montant: p, operateur: $("#op").value, reference: ref, date: Date.now(), statut: "envoyee" }); sauver(); }
    const txt = `Bonjour APSA, voici ma preuve de paiement Boyekoli.\nÉlève : ${e.nom}\nIdentifiant : ${identifiant(e)}\nFormule : ${f.nom}${(f.id === "essentiel" || f.id === "plus") ? " (" + mois + " mois)" : ""}\nMontant : ${fc(p)}\nOpérateur : ${$("#op").value}\nRéférence : ${ref}`;
    const url = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(txt);
    $("#wa").innerHTML = `<a class="btn orange" href="${url}" target="_blank" rel="noopener">Ouvrir WhatsApp et envoyer</a>`;
    try { window.open(url, "_blank", "noopener"); } catch (e) {}
  };
  $("#act").onclick = async () => {
    if (EN_LIGNE) { const r = await agir(api("activer", { corps: { compteId: e.id, code: $("#code").value.trim() } })); if (r) { appliquerEtat(r); toast(r.message || "Abonnement activé."); rendre(); } return; }
    const r = await activerCode($("#code").value.trim(), e); toast(r.msg); if (r.ok) rendre();
  };
};
function clesPubliques() {
  const l = [].concat(C.clesPubliques || [], C.clePublique ? [C.clePublique] : []);
  try { const a = JSON.parse(localStorage.getItem(CLE_ADMIN) || "null"); if (a && a.x && a.y) l.push({ kty: "EC", crv: "P-256", x: a.x, y: a.y }); } catch (e) {}
  return l;
}
async function verifierSignature(sig, data) {
  for (const k of clesPubliques()) {
    try { const cle = await crypto.subtle.importKey("jwk", k, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]); if (await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, cle, sig, data)) return true; } catch (e) {}
  }
  return false;
}
async function activerCode(code, e) {
  try {
    const [v, p, s] = code.replace(/\s+/g, "").split("."); if (v !== "BOY1" || !p || !s) return { ok: false, msg: "Ce code n'a pas le bon format." };
    const ok = await verifierSignature(deb64u(s), new TextEncoder().encode(p));
    if (!ok) return { ok: false, msg: "Code non valide." };
    const d = JSON.parse(new TextDecoder().decode(deb64u(p)));
    if (d.c !== identifiant(e)) return { ok: false, msg: "Ce code est prévu pour un autre identifiant (" + d.c + ")." };
    if (D.codesUtilises.includes(d.n)) return { ok: false, msg: "Ce code a déjà été utilisé." };
    const base = Math.max(Date.now(), (e.abonnement && e.abonnement.fin) || 0);
    e.abonnement = { formule: d.f, fin: base + d.j * 864e5, depuis: Date.now() }; D.codesUtilises.push(d.n);
    D.demandes.filter(x => x.compteId === e.id && x.statut === "envoyee").forEach(x => x.statut = "activee"); sauver();
    return { ok: true, msg: "Abonnement activé jusqu'au " + dateJ(e.abonnement.fin) + "." };
  } catch (err) { return { ok: false, msg: "Code non valide." }; }
}

/* ---------- Espace parent ---------- */
VUES["parent"] = () => {
  const m = moi(); if (!m || m.role !== "parent") return aller("#/");
  const enfants = D.comptes.filter(c => c.parentId === m.id);
  V(`<h1>Mes enfants</h1>
  ${enfants.map(e => {
    const rs = D.resultats.filter(r => r.compteId === e.id); const moy = rs.length ? Math.round(100 * rs.reduce((a, r) => a + r.score / r.total, 0) / rs.length) + " %" : "pas encore de note";
    const vues = Object.keys(D.vues[e.id] || {}).length;
    return `<div class="carte"><h3>${esc(e.nom)}</h3><p class="petit">${esc(NIVEAUX[e.niveau])}${e.niveau === "4H" ? " · " + esc(OPTIONS[e.option]) : ""}<br>Code de connexion : <b>${esc(e.codeConnexion)}</b></p>
    <p>${etatAbonnement(e)}</p><p>${vues} leçon(s) ouverte(s) · ${rs.length} exercice(s) · moyenne : ${moy}</p>
    <a class="btn petit" href="#/resultats/${e.id}">Résultats</a> <a class="btn petit" href="#/abonnement/${e.id}">Payer l'abonnement</a>
    <button class="btn petit second" data-rap="${e.id}">Rapport sur WhatsApp</button> <button class="btn petit second" data-as="${e.id}">Ouvrir son espace</button></div>`;
  }).join("") || "<p>Aucun enfant inscrit pour le moment.</p>"}
  <div class="carte verte"><h3>Inscrire un enfant</h3>
  <label>Nom de l'enfant</label><input id="nom">
  <label>Classe</label><select id="niv">${Object.entries(NIVEAUX).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
  <label>Option (humanités)</label><select id="opt">${Object.entries(OPTIONS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
  <label>Code secret de l'enfant (4 chiffres)</label><input id="pin" type="password" inputmode="numeric" maxlength="6">
  <button class="btn" id="add">Inscrire</button><p class="petit">L'enfant reçoit un code de connexion (E-…). Il se connecte avec ce code et son code secret, sans adresse e-mail.</p></div>`);
  $("#add").onclick = async () => {
    const nom = $("#nom").value.trim(), pin = $("#pin").value.trim(); if (!nom) return toast("Écris le nom de l'enfant.");
    if (!/^\d{4,6}$/.test(pin)) return toast("Le code secret doit avoir 4 à 6 chiffres.");
    if (EN_LIGNE) { const r = await agir(api("enfants", { corps: { nom, niveau: $("#niv").value, option: $("#opt").value, pin } })); if (r) { appliquerEtat(r); toast("Enfant inscrit. Code : " + r.code); rendre(); } return; }
    let code; do { code = codeEnfant(); } while (D.comptes.some(c => c.codeConnexion === code));
    D.comptes.push({ id: uid("c"), role: "eleve", nom, parentId: m.id, codeConnexion: code, niveau: $("#niv").value, option: $("#opt").value, pin: await sha("boyekoli|" + pin), cree: Date.now(), essaiFin: Date.now() + reglage("essaiJours") * 864e5 });
    sauver(); toast("Enfant inscrit. Code : " + code); rendre();
  };
  document.querySelectorAll("[data-as]").forEach(b => b.onclick = async () => {
    if (EN_LIGNE) { const r = await agir(api("enfants/" + b.dataset.as + "/ouvrir", { corps: {} })); if (r) { appliquerEtat(r); aller("#/eleve"); } return; }
    D.session = b.dataset.as; sauver(); aller("#/eleve");
  });
  document.querySelectorAll("[data-rap]").forEach(b => b.onclick = () => {
    const e = compte(b.dataset.rap); const sem = Date.now() - 7 * 864e5; const rs = D.resultats.filter(r => r.compteId === e.id && r.date > sem);
    const txt = `Boyekoli : rapport de la semaine pour ${e.nom}\n${rs.length} exercice(s) cette semaine.\n` + rs.map(r => `- ${r.titre} : ${r.score}/${r.total} (${dateJ(r.date)})`).join("\n");
    const url = "https://wa.me/?text=" + encodeURIComponent(txt);
    b.insertAdjacentHTML("afterend", ` <a class="btn petit orange" href="${url}" target="_blank" rel="noopener">Ouvrir WhatsApp</a>`);
    try { window.open(url, "_blank", "noopener"); } catch (e) {}
  });
};

/* ---------- Espace enseignant ---------- */
const MIME_EXT = { pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", ogg: "audio/ogg", opus: "audio/ogg", wav: "audio/wav", amr: "audio/amr", mp4: "video/mp4", m4v: "video/mp4", webm: "video/webm", "3gp": "video/3gpp", mov: "video/quicktime", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" };
function typeFichier(f) { const ext = (String(f.name || "").split(".").pop() || "").toLowerCase(); return f.type || MIME_EXT[ext] || "application/octet-stream"; }
function taille(n) { return n >= 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " Mo" : Math.max(1, Math.round(n / 1024)) + " Ko"; }
/* Envoi d'un fichier au serveur par parties de 6 Mo (reprise automatique si la connexion coupe) */
async function envoyerFichier(coursId, fichier, nom, prog) {
  const a = await api("cours/" + coursId + "/fichiers", { corps: { nom, type: typeFichier(fichier), taille: fichier.size } });
  for (let n = 0; n < a.parties; n++) {
    const part = fichier.slice(n * a.partie, Math.min(fichier.size, (n + 1) * a.partie));
    for (let essai = 1; ; essai++) {
      try { await api("fichiers/" + a.id + "/parties/" + n, { method: "PUT", brut: part }); break; }
      catch (e) { if (essai >= 5) throw new Error("Envoi interrompu (" + nom + ") : " + e.message); if (prog) prog(n / a.parties, "Connexion coupée, nouvel essai…"); await new Promise(r => setTimeout(r, 2500 * essai)); }
    }
    if (prog) prog((n + 1) / a.parties);
  }
  await api("fichiers/" + a.id + "/terminer", { corps: {} });
  return a.id;
}
function barre(id) { return `<div class="barre" id="${id}" hidden><div></div><span></span></div>`; }
function majBarre(id, frac, texte) { const b = document.getElementById(id); if (!b) return; b.hidden = false; b.firstElementChild.style.width = Math.round(frac * 100) + "%"; b.lastElementChild.textContent = texte || Math.round(frac * 100) + " %"; }

VUES["prof"] = () => {
  const m = moi(); if (!m || m.role !== "enseignant") return aller("#/");
  const mes = D.coursProfs.filter(c => c.profId === m.id); const dirs = D.directs.filter(d => d.profId === m.id && d.statut !== "annule").sort((a, b) => b.date - a.date);
  const st = { attente: `<span class="badge attente">vérification APSA en cours</span>`, valide: `<span class="badge ok">enseignant vérifié par APSA</span>`, refuse: `<span class="badge non">profil refusé</span>` }[m.statut || "attente"];
  const notes = mes.flatMap(c => c.notes || []); const moyN = notes.length ? (notes.reduce((a, n) => a + n.note, 0) / notes.length).toFixed(1).replace(".", ",") : null;
  const integre = !EN_LIGNE || (D.capacites && D.capacites.direct);
  const peutDirect = !EN_LIGNE || m.statut === "valide";
  V(`<h1>Bonjour ${esc(m.nom)}</h1><p>${st} ${moyN ? `<span class="badge">note moyenne ${moyN} / 5 (${notes.length} avis)</span>` : ""}</p>
  ${m.noteAdmin ? `<div class="carte orange">Message d'APSA : ${esc(m.noteAdmin)}</div>` : ""}
  <div class="carte"><h3>Mes cours (PDF, Word, audio, vidéo)</h3>${mes.map(c => `<div><a href="#/coursprof/${c.id}">${esc(c.titre)}</a> ${badgeStatut(c.statut)} <span class="petit">${esc(NIVEAUX[c.niveau] || "")} · ${esc(c.matiere)} · ${(c.fichiers || []).length} fichier(s)</span></div>`).join("") || "<p class='petit'>Aucun cours publié.</p>"}<a class="btn" href="#/prof/cours">Nouveau cours</a></div>
  <div class="carte"><h3>Mes cours en direct</h3>
  ${dirs.map(d => `<div>${esc(d.titre)} · ${dateH(d.date)} · <span class="petit">${STATUT_DIRECT[d.statut] || ""}</span> ${d.statut !== "fini" ? `<a class="btn petit" href="#/salle/${d.id}">Ouvrir la salle</a>` : ""}</div>`).join("") || "<p class='petit'>Aucun.</p>"}
  ${peutDirect ? `<label>Titre</label><input id="dt" placeholder="Ex. : Révision des dérivées"><label>Classe</label><select id="dn">${Object.entries(NIVEAUX).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
  <label>Matière</label><input id="dm"><label>Date et heure</label><input id="dd" type="datetime-local"><label>Durée</label><select id="du"><option value="45">45 minutes</option><option value="60" selected>1 heure</option><option value="90">1 h 30</option><option value="120">2 heures</option></select>
  <label>Salle</label><select id="dmode">${integre ? `<option value="integre">Salle vidéo Boyekoli (dans l'application, réservée aux abonnés)</option>` : ""}<option value="lien">Lien d'une autre salle (Google Meet, Zoom, Jitsi…)</option></select>
  <div id="zlien" ${integre ? "hidden" : ""}><label>Lien de la salle (commence par https://)</label><input id="dl"></div>
  <button class="btn" id="dadd">Programmer</button>` : `<p class="petit">Tu pourras programmer des cours en direct dès qu'APSA aura vérifié ton profil.</p>`}</div>
  <div class="carte"><h3>Mes gains</h3><p class="petit">${esc(reglage("offreLancementProfs"))} Les abonnements sont retenus sur les gains, jamais payés d'avance. ${reglage("partEnseignants")} % des abonnements Essentiel et Plus vont au fonds des enseignants, partagé selon l'usage des leçons ; sur une séance individuelle, l'enseignant garde ${reglage("partSeance")} %. Le calcul des gains et les versements Mobile Money arriveront à l'étape 3.</p></div>
  <div class="carte"><h3>Mon profil</h3><p class="petit">${esc((m.profil || {}).matieres)} · ${esc((m.profil || {}).classes)} · ${esc((m.profil || {}).ville)}<br>En ligne : ${fc((m.profil || {}).tarifLigne || 0)} / h · À domicile : ${fc((m.profil || {}).tarifDomicile || 0)} / h</p></div>`);
  if (!$("#dadd")) return;
  $("#dmode").onchange = () => { $("#zlien").hidden = $("#dmode").value !== "lien"; };
  $("#dadd").onclick = async () => {
    const mode = $("#dmode").value, lien = $("#dl").value.trim(); if (!$("#dt").value.trim() || !$("#dd").value) return toast("Écris le titre, la date et l'heure.");
    if (mode === "lien" && !/^https:\/\//.test(lien)) return toast("Le lien doit commencer par https://");
    const d = { titre: $("#dt").value.trim(), niveau: $("#dn").value, matiere: $("#dm").value.trim(), date: new Date($("#dd").value).getTime(), duree: +$("#du").value, mode, lien: mode === "lien" ? lien : undefined };
    if (EN_LIGNE) { const e = await agir(api("directs", { corps: d }), "Cours en direct programmé."); if (e) { appliquerEtat(e); rendre(); } return; }
    D.directs.push(Object.assign({ id: uid("d"), profId: m.id, statut: "prevu" }, d)); sauver(); rendre();
  };
};
function badgeStatut(s) { return { attente: `<span class="badge attente">en attente de validation</span>`, valide: `<span class="badge ok">validé</span>`, refuse: `<span class="badge non">refusé</span>` }[s] || ""; }
VUES["prof/cours"] = () => {
  const m = moi(); if (!m || m.role !== "enseignant") return aller("#/");
  const qs = []; const max = EN_LIGNE && D.capacites ? D.capacites.maxFichier : 0;
  V(`<h1>Nouveau cours</h1><div class="carte">
  <label>Titre du cours</label><input id="t"><label>Classe</label><select id="n">${Object.entries(NIVEAUX).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
  <label>Option</label><select id="o">${Object.entries(OPTIONS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
  <label>Matière</label><input id="m"><label>Chapitre du programme officiel</label><input id="ch" placeholder="Ex. : module MSVT 6.12, la méiose">
  <label>Résumé du cours</label><textarea id="d"></textarea>
  <label>Fichiers : PDF, Word, PowerPoint, audio (mp3, m4a…), vidéo (mp4…)</label><input id="f" type="file" multiple accept=".pdf,.doc,.docx,.ppt,.pptx,audio/*,video/*,.mp3,.m4a,.mp4">
  <div id="lf" class="petit"></div>
  <p class="petit">Conseil : des vidéos courtes (10 à 15 minutes) et légères, filmées en 480p, pour que les élèves les regardent même avec une petite connexion.${max ? " Taille maximale : " + taille(max) + " par fichier." : ""}</p></div>
  <div class="carte"><h3>Exercices (questions à choix multiples)</h3><div id="lq"></div>
  <label>Question</label><input id="qq">${[0, 1, 2, 3, 4].map(i => `<label>Proposition ${i + 1}${i === 4 ? " (facultative)" : ""}</label><input id="qo${i}">`).join("")}
  <label>Numéro de la bonne réponse</label><input id="qb" type="number" min="1" max="5" value="1"><button class="btn second" id="qadd">Ajouter la question</button></div>
  ${barre("prog")}<button class="btn" id="pub">Envoyer à APSA pour validation</button>`);
  $("#f").onchange = () => { $("#lf").innerHTML = [...$("#f").files].map(f => `${esc(f.name)} (${taille(f.size)})${max && f.size > max ? ' <b style="color:var(--rouge)">trop lourd</b>' : ""}`).join("<br>"); };
  const lq = () => $("#lq").innerHTML = qs.map((q, i) => `<div class="petit">${i + 1}. ${esc(q[0])} → ${esc(q[1][q[2]])}</div>`).join("");
  $("#qadd").onclick = () => {
    const opts = [0, 1, 2, 3, 4].map(i => $("#qo" + i).value.trim()).filter(Boolean); const b = +$("#qb").value - 1;
    if (!$("#qq").value.trim() || opts.length < 3 || b < 0 || b >= opts.length) return toast("Écris la question, au moins 3 propositions et le bon numéro.");
    qs.push([$("#qq").value.trim(), opts, b]); ["#qq", "#qo0", "#qo1", "#qo2", "#qo3", "#qo4"].forEach(s => $(s).value = ""); lq();
  };
  $("#pub").onclick = async () => {
    if (!$("#t").value.trim() || !$("#m").value.trim()) return toast("Écris le titre et la matière.");
    const infos = { titre: $("#t").value.trim(), niveau: $("#n").value, option: $("#o").value, matiere: $("#m").value.trim(), chapitre: $("#ch").value.trim(), description: $("#d").value.trim(), qcm: qs };
    const liste = [...$("#f").files];
    if (EN_LIGNE) {
      if (max && liste.some(f => f.size > max)) return toast("Un fichier est trop lourd : réduis la vidéo ou coupe-la en plusieurs parties.");
      $("#pub").disabled = true;
      try {
        const { id } = await api("cours", { corps: infos });
        const tot = liste.reduce((a, f) => a + f.size, 0) || 1; let fait = 0;
        for (const f of liste) { await envoyerFichier(id, f, f.name, (x, msg) => majBarre("prog", (fait + x * f.size) / tot, msg || "Envoi de " + f.name + " : " + Math.round(((fait + x * f.size) / tot) * 100) + " %")); fait += f.size; }
        await recharger(); toast("Cours envoyé à APSA pour validation."); aller("#/prof");
      } catch (e) { toast(e.message); $("#pub").disabled = false; }
      return;
    }
    const fichiers = [];
    for (const f of liste) { const cle = uid("f"); await fichierMettre(cle, f); fichiers.push({ nom: f.name, type: f.type, taille: f.size, cle }); }
    D.coursProfs.push(Object.assign({ id: uid("k"), profId: m.id, fichiers, statut: "attente", cree: Date.now(), notes: [] }, infos));
    sauver(); toast("Cours envoyé à APSA pour validation."); aller("#/prof");
  };
};
function lecteurFichier(f) {
  const url = "/api/fichiers/" + encodeURIComponent(f.id); const t = f.type || "";
  if (t.startsWith("video")) return `<video controls preload="metadata" playsinline src="${url}" style="width:100%;max-height:70vh;background:#000"></video>`;
  if (t.startsWith("audio")) return `<audio controls preload="metadata" src="${url}" style="width:100%"></audio>`;
  if (t.startsWith("image")) return `<img src="${url}" alt="${esc(f.nom)}" style="max-width:100%">`;
  if (t === "application/pdf") return `<a class="btn" href="${url}" target="_blank" rel="noopener">Lire le PDF</a>`;
  return "";
}
VUES["coursprof"] = (id) => {
  const c = D.coursProfs.find(x => x.id === id); if (!c) return V("<p>Cours introuvable.</p>");
  const m = moi(); const p = compte(c.profId) || {};
  const peutVoir = c.statut === "valide" || (m && (m.id === c.profId || m.role === "admin"));
  if (!peutVoir) return V("<p>Ce cours attend la validation d'APSA.</p>");
  const acces = !m ? false : m.role === "eleve" ? actif(m) : m.role === "parent" ? D.comptes.some(e => e.parentId === m.id && actif(e)) : true;
  const fs = c.fichiers || [];
  const ligne = (f) => EN_LIGNE
    ? `<div class="fichier"><b>${esc(f.nom)}</b> <span class="petit">(${taille(f.taille)})</span><br>${acces ? `${lecteurFichier(f)} <a class="btn petit second" href="/api/fichiers/${encodeURIComponent(f.id)}" download="${esc(f.nom)}">Télécharger</a>` : `<span class="petit">réservé aux abonnés</span>`}</div>`
    : `<div>${esc(f.nom)} <span class="petit">(${taille(f.taille)})</span> ${acces ? `<button class="btn petit second" data-f="${f.cle}" data-n="${esc(f.nom)}">Ouvrir</button>` : `<span class="petit">réservé aux abonnés</span>`}</div>`;
  V(`<p><a href="#/cours">← Cours</a></p><h1>${esc(c.titre)}</h1><p>${badgeStatut(c.statut)} <span class="petit">${esc(NIVEAUX[c.niveau] || "")} · ${esc(c.matiere)}${c.chapitre ? " · " + esc(c.chapitre) : ""} · par ${esc(p.nom || "")}${p.statut === "valide" ? " (vérifié par APSA)" : ""}</span></p>
  ${c.description ? `<div class="carte"><p>${esc(c.description).replace(/\n/g, "<br>")}</p></div>` : ""}
  <div class="carte"><h3>Fichiers du cours</h3>${fs.map(ligne).join("") || "<p class='petit'>Aucun fichier.</p>"}<div id="lect"></div>
  ${!acces ? `<p class="petit">${m ? "Abonne-toi pour lire les vidéos, écouter les audios et télécharger les PDF." : "Connecte-toi pour ouvrir les fichiers."} <a href="#/abonnement">Voir les formules</a></p>` : ""}</div>
  ${(c.qcm || []).length ? `<h2>Exercices</h2><div id="zq">${qcmHtml(c.qcm, "c", acces ? null : 2)}</div><button class="btn" id="val">Valider</button><div id="res"></div>` : ""}
  ${m && m.role === "eleve" ? `<div class="carte"><h3>Noter ce cours</h3>${[1, 2, 3, 4, 5].map(n => `<button class="btn petit second" data-note="${n}">${n} ★</button>`).join("")}</div>` : ""}
  ${m && (m.id === c.profId || m.role === "admin") && EN_LIGNE ? `<div class="carte"><h3>Ajouter des fichiers</h3><input id="af" type="file" multiple accept=".pdf,.doc,.docx,.ppt,.pptx,audio/*,video/*">${barre("prog2")}<button class="btn second" id="aok">Envoyer</button></div>` : ""}`);
  document.querySelectorAll("[data-f]").forEach(b => b.onclick = async () => {
    const blob = await fichierLire(b.dataset.f); if (!blob) return toast("Fichier absent de ce téléphone.");
    const url = URL.createObjectURL(blob); const t = blob.type || "";
    $("#lect").innerHTML = t.startsWith("audio") ? `<audio controls src="${url}" style="width:100%"></audio>` : t.startsWith("video") ? `<video controls src="${url}" style="width:100%"></video>` : `<a class="btn" href="${url}" download="${esc(b.dataset.n)}">Télécharger ${esc(b.dataset.n)}</a>`;
  });
  if ($("#zq")) { const z = $("#zq"); brancherQcm(z); $("#val").onclick = async () => { const n = acces ? c.qcm.length : Math.min(2, c.qcm.length); const bons = corriger(z, c.qcm, n); $("#val").disabled = true; const r = await enregistrerResultat("cours", c.id, c.titre, bons, n); $("#res").innerHTML = `<div class="carte verte"><div class="score">${bons} / ${n}</div>${r ? `<a class="btn" href="#/fiche/${r.id}">Fiche de résultat</a>` : ""}</div>`; }; }
  document.querySelectorAll("[data-note]").forEach(b => b.onclick = () => {
    if (EN_LIGNE) { api("cours/" + c.id + "/note", { corps: { note: +b.dataset.note } }).then(() => toast("Merci pour ta note.")).catch(e => toast(e.message)); return; }
    c.notes = (c.notes || []).filter(n => n.compteId !== m.id); c.notes.push({ compteId: m.id, note: +b.dataset.note, date: Date.now() }); sauver(); toast("Merci pour ta note.");
  });
  if ($("#aok")) $("#aok").onclick = async () => {
    const liste = [...$("#af").files]; if (!liste.length) return toast("Choisis au moins un fichier."); $("#aok").disabled = true;
    try { for (const f of liste) await envoyerFichier(c.id, f, f.name, (x, msg) => majBarre("prog2", x, msg || f.name + " : " + Math.round(x * 100) + " %")); await recharger(); toast("Fichiers ajoutés."); rendre(); }
    catch (e) { toast(e.message); $("#aok").disabled = false; }
  };
};

/* ---------- Salle de cours en direct (vidéo et son par Cloudflare Realtime) ---------- */
const QUALITES = { leger: { nom: "Vidéo légère (petite connexion)", w: 320, h: 180, fps: 12, debit: 180000 }, normal: { nom: "Vidéo normale", w: 640, h: 360, fps: 20, debit: 500000 }, son: { nom: "Son seulement", son: true } };
function connexionLente() { const c = navigator.connection; return !!(c && (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || ""))); }
function contraintesVideo(q, face) { return { width: { ideal: q.w }, height: { ideal: q.h }, frameRate: { ideal: q.fps, max: q.fps }, facingMode: face || "user" }; }
VUES["salle"] = (id) => {
  const m = moi(); if (!m) return aller("#/connexion");
  const d = D.directs.find(x => x.id === id);
  if (!EN_LIGNE) {
    return V(`<p><a href="#/directs">← Cours en direct</a></p><div class="carte orange">La salle vidéo Boyekoli marche sur la version en ligne de l'application (serveur partagé). Sur cette page d'essai, utilise un lien de salle.${d && d.lien ? ` <a class="btn" href="${esc(d.lien)}" target="_blank" rel="noopener">Ouvrir le lien</a>` : ""}</div>`);
  }
  V(`<p><a href="#/directs">← Cours en direct</a></p><div id="salle"><p>Connexion à la salle…</p></div>`);
  ouvrirSalle(id).catch(e => { const z = $("#salle"); if (z) z.innerHTML = `<div class="carte orange">${esc(e.message)}</div>${e.message.includes("formule Plus") ? '<a class="btn" href="#/abonnement">Voir les formules</a>' : ""}`; });
};
async function ouvrirSalle(id) {
  const e = await api("salle/" + id + "/entrer", { corps: {} });
  const d = e.direct; const m = moi(); const prof = e.prof;
  const S = { id, prof, ice: e.ice, tirees: new Map(), parMid: {}, file: Promise.resolve(), apres: 0, sonSeul: !prof && connexionLente(), recoit: false, ferme: false, qualite: connexionLente() ? "leger" : "normal", face: "user", parole: false };
  SALLE = S;
  const tete = `<h1>${esc(d.titre)}</h1><p class="petit">${esc(NIVEAUX[d.niveau] || "")} · ${esc(d.matiere || "")} · ${dateH(d.date)} · ${d.duree || 60} min · ${esc((compte(d.profId) || {}).nom || "")}</p>`;
  if (d.mode === "lien") {
    $("#salle").innerHTML = tete + `<div class="carte verte"><p>Ce cours se passe dans une salle extérieure choisie par l'enseignant.</p>${/^https:\/\//.test(d.lien || "") ? `<a class="btn" href="${esc(d.lien)}" target="_blank" rel="noopener">Ouvrir la salle</a>` : ""}</div>`;
    S.fermer = () => {}; return;
  }
  if (!e.integre) { $("#salle").innerHTML = tete + `<div class="carte orange">La salle vidéo n'est pas encore réglée sur le serveur. APSA doit ajouter les réglages du service vidéo dans Cloudflare.</div>`; S.fermer = () => {}; return; }
  $("#salle").innerHTML = tete + `
  <div class="ecran"><video id="vprof" autoplay playsinline muted></video><div id="vinfo" class="vinfo">${prof ? "Ta caméra s'affichera ici." : "En attente de l'enseignant…"}</div></div>
  <div id="sons" hidden></div>
  <div class="carte" id="cmd">${prof ? `
    <label>Qualité</label><select id="q">${Object.entries(QUALITES).map(([k, q]) => `<option value="${k}" ${k === S.qualite ? "selected" : ""}>${q.nom}</option>`).join("")}</select>
    <label><input type="checkbox" id="enr" style="width:auto"> Enregistrer le cours pour les élèves absents (envoyé à APSA à la fin)</label>
    <button class="btn" id="go">Démarrer le cours en direct</button>
    <span id="encours" hidden><button class="btn second" id="cam">Changer de caméra</button> ${navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia ? `<button class="btn second" id="ecr">Montrer mon écran</button>` : ""} <button class="btn second" id="micp">Couper mon micro</button> <button class="btn rouge" id="fin">Terminer le cours</button></span>
    <p class="petit">Conseil : place le téléphone sur un support, face à toi ou face au tableau, dans un endroit calme et bien éclairé.</p>` : `
    <button class="btn" id="join">Rejoindre le cours</button>
    <label><input type="checkbox" id="sonseul" style="width:auto" ${S.sonSeul ? "checked" : ""}> Son seulement (connexion faible, consomme peu de données)</label>
    <button class="btn second" id="main">Lever la main</button> <button class="btn second" id="parler" hidden>Parler</button>
    <p class="petit" id="infoParole"></p>`}
  </div>
  <div class="grille2"><div class="carte"><h3>Questions et messages</h3><div id="chat" class="chat"></div><div class="ligne"><input id="msg" maxlength="500" placeholder="Écris ta question…"><button class="btn" id="env">Envoyer</button></div></div>
  <div class="carte"><h3>Présents <span id="nb" class="petit"></span></h3><div id="pres" class="petit"></div></div></div>
  ${barre("prog3")}`;
  S.fermer = () => {
    S.ferme = true; clearInterval(S.minuteur); clearInterval(S.dessin);
    if (S.enreg && S.enreg.state !== "inactive") try { S.enreg.stop(); } catch (x) {}
    [S.flux, S.ecran, S.micEleve].forEach(f => f && f.getTracks().forEach(t => t.stop()));
    [S.pcPub, S.pcRec, S.pcMic].forEach(pc => { try { pc && pc.close(); } catch (x) {} });
    if ((S.pcPub || S.pcMic) && !S.termine) api("salle/" + S.id + "/retirer", { corps: {} }).catch(() => {});
  };
  $("#env").onclick = envoyerMessage; $("#msg").onkeydown = ev => { if (ev.key === "Enter") envoyerMessage(); };
  async function envoyerMessage() { const t = $("#msg").value.trim(); if (!t) return; $("#msg").value = ""; await agir(api("salle/" + S.id + "/message", { corps: { texte: t } })); rafraichir(); }
  if (prof) {
    $("#go").onclick = () => demarrerProf(S, d).catch(x => toast(x.message || "La caméra ou le micro n'est pas disponible."));
    $("#q").onchange = () => changerQualite(S, $("#q").value).catch(x => toast(x.message));
  } else {
    $("#join").onclick = () => { S.recoit = true; $("#join").hidden = true; debloquerSon(); rafraichir(); };
    $("#sonseul").onchange = () => { S.sonSeul = $("#sonseul").checked; S.tirees.forEach((v, k) => { if (v.kind === "video") retirerPiste(S, k); }); rafraichir(); };
    $("#main").onclick = async () => { S.main = !S.main; $("#main").textContent = S.main ? "Baisser la main" : "Lever la main"; await agir(api("salle/" + S.id + "/main", { corps: { levee: S.main } })); };
    $("#parler").onclick = () => basculerMicEleve(S).catch(x => toast(x.message || "Le micro n'est pas disponible."));
  }
  async function rafraichir() {
    if (S.ferme) return;
    let x; try { x = await api("salle/" + S.id + "/etat?apres=" + S.apres); } catch (err) { $("#vinfo") && ($("#vinfo").textContent = "Connexion faible… nouvel essai."); return; }
    if (S.ferme) return;
    if (x.statut === "fini") { S.termine = true; S.fermer(); SALLE = null; const z = $("#cmd"); if (z) z.innerHTML = `<p><b>Le cours est terminé.</b> Merci d'avoir participé.</p>${prof && S.blobEnr ? "" : `<a class="btn second" href="#/directs">Retour</a>`}`; return; }
    if (x.messages.length) { S.apres = x.messages[x.messages.length - 1].id; const ch = $("#chat"); ch.insertAdjacentHTML("beforeend", x.messages.map(mm => `<div><b>${esc(mm.nom)}</b> <span class="petit">${new Date(mm.date).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span><br>${esc(mm.texte)}</div>`).join("")); ch.scrollTop = ch.scrollHeight; }
    $("#nb").textContent = "(" + x.presents.length + ")";
    $("#pres").innerHTML = x.presents.map(p => `<div>${p.role === "prof" ? "👩‍🏫 " : ""}${esc(p.nom)}${p.main ? ' <span class="badge attente">main levée</span>' : ""}${p.parole && p.role !== "prof" ? ' <span class="badge ok">a la parole</span>' : ""}
      ${prof && p.role !== "prof" ? (p.parole ? `<button class="btn petit second" data-par="${p.compteId}" data-v="0">Retirer la parole</button>` : `<button class="btn petit second" data-par="${p.compteId}" data-v="1">Donner la parole</button>`) : ""}</div>`).join("");
    document.querySelectorAll("[data-par]").forEach(b => b.onclick = async () => { await agir(api("salle/" + S.id + "/parole", { corps: { compteId: b.dataset.par, parole: b.dataset.v === "1" } })); rafraichir(); });
    if (!prof) {
      S.parole = x.parole; $("#parler").hidden = !S.parole; $("#infoParole").textContent = S.parole ? "L'enseignant t'a donné la parole : appuie sur « Parler »." : "";
      if (!S.parole && S.micEleve) { S.micEleve.getTracks().forEach(t => t.stop()); S.micEleve = null; try { S.pcMic.close(); } catch (z) {} S.pcMic = null; S.sessMic = null; $("#parler").textContent = "Parler"; }
      if (!S.parole && S.main === true && x.presents.some(p => p.compteId === m.id && !p.main)) { S.main = false; $("#main").textContent = "Lever la main"; }
      const pv = x.pistes.find(p => p.prof && p.kind === "video"); if (!pv && $("#vinfo")) { $("#vinfo").hidden = false; $("#vinfo").textContent = x.statut === "en_cours" ? (S.sonSeul ? "Son seulement : la vidéo est coupée pour économiser les données." : "L'enseignant parle sans vidéo.") : "En attente de l'enseignant…"; }
    }
    if (S.recoit) {
      const actives = new Set(x.pistes.map(p => p.id));
      [...S.tirees.keys()].forEach(k => { if (!actives.has(k)) retirerPiste(S, k); });
      const nouvelles = x.pistes.filter(p => p.compteId !== m.id && !S.tirees.has(p.id) && !(S.sonSeul && p.kind === "video"));
      if (nouvelles.length) tirer(S, nouvelles);
    }
  }
  S.rafraichir = rafraichir;
  rafraichir(); S.minuteur = setInterval(rafraichir, prof ? 4000 : 6000);
}
function debloquerSon() { document.querySelectorAll("#sons audio, #vprof").forEach(a => { const p = a.play && a.play(); if (p && p.catch) p.catch(() => {}); }); }
function retirerPiste(S, id) {
  const t = S.tirees.get(id); if (!t) return; S.tirees.delete(id);
  if (t.el && t.el.id !== "vprof") t.el.remove(); else if (t.el) { t.el.srcObject = null; const i = $("#vinfo"); if (i) { i.hidden = false; i.textContent = "La vidéo de l'enseignant est coupée."; } }
}
function nouvellePC(S) { return new RTCPeerConnection({ iceServers: S.ice, bundlePolicy: "max-bundle" }); }
function tirer(S, pistes) {
  pistes.forEach(p => S.tirees.set(p.id, { kind: p.kind, attente: true }));
  S.file = S.file.then(async () => {
    if (S.ferme) return;
    if (!S.pcRec) { S.pcRec = nouvellePC(S); S.pcRec.ontrack = ev => brancher(S, ev); }
    const r = await api("salle/" + S.id + "/tirer", { corps: { sessionId: S.sessRec, pistes: pistes.map(p => p.id) } });
    if (!r.sessionId) { pistes.forEach(p => S.tirees.delete(p.id)); return; }
    S.sessRec = r.sessionId;
    r.pistes.forEach(p => { if (p.erreur || !p.id) S.tirees.delete(p.id); else { S.parMid[p.mid] = p; S.tirees.set(p.id, { kind: p.kind, mid: p.mid }); } });
    if (r.sdp) {
      await S.pcRec.setRemoteDescription({ type: "offer", sdp: r.sdp });
      await S.pcRec.setLocalDescription(await S.pcRec.createAnswer());
      if (r.renegocier) await api("salle/" + S.id + "/renego", { corps: { sessionId: S.sessRec, sdp: S.pcRec.localDescription.sdp } });
    }
  }).catch(err => { pistes.forEach(p => S.tirees.delete(p.id)); toast(err.message || "Connexion vidéo interrompue."); });
}
function brancher(S, ev) {
  const p = S.parMid[ev.transceiver && ev.transceiver.mid]; if (!p) return;
  const t = S.tirees.get(p.id); if (!t) return;
  const flux = new MediaStream([ev.track]);
  if (p.kind === "video") { const v = $("#vprof"); if (!v) return; v.srcObject = flux; t.el = v; const i = $("#vinfo"); if (i) i.hidden = true; const x = v.play(); if (x && x.catch) x.catch(() => {}); }
  else { const a = document.createElement("audio"); a.autoplay = true; a.srcObject = flux; $("#sons").appendChild(a); t.el = a; const x = a.play(); if (x && x.catch) x.catch(() => { const i = $("#infoParole"); if (i) i.innerHTML = `<button class="btn orange" onclick="debloquerSon();this.remove()">Activer le son</button>`; }); }
}
async function publier(S, pc, flux, prefixe) {
  let tr;
  const etape = S.file.then(async () => {
    tr = flux.getTracks().map(t => pc.addTransceiver(t, { direction: "sendonly" }));
    await pc.setLocalDescription(await pc.createOffer());
    const pistes = tr.map(t => ({ mid: t.mid, trackName: prefixe + "-" + t.sender.track.kind + "-" + Math.random().toString(36).slice(2, 8), kind: t.sender.track.kind }));
    const r = await api("salle/" + S.id + "/publier", { corps: { sessionId: pc === S.pcPub ? S.sessPub : S.sessMic, sdp: pc.localDescription.sdp, pistes } });
    if (pc === S.pcPub) S.sessPub = r.sessionId; else S.sessMic = r.sessionId;
    await pc.setRemoteDescription({ type: "answer", sdp: r.sdp });
  });
  S.file = etape.catch(() => {});
  await etape;
  return tr;
}
async function reglerDebit(S) {
  const q = QUALITES[S.qualite]; if (!S.pcPub) return;
  for (const s of S.pcPub.getSenders()) {
    if (!s.track || s.track.kind !== "video") continue;
    const p = s.getParameters(); p.encodings = p.encodings && p.encodings.length ? p.encodings : [{}];
    p.encodings[0].maxBitrate = q.debit || 150000; p.encodings[0].maxFramerate = q.fps || 12;
    try { await s.setParameters(p); } catch (e) {}
  }
}
async function demarrerProf(S, d) {
  const q = QUALITES[S.qualite];
  S.flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: q.son ? false : contraintesVideo(q, S.face) });
  const v = $("#vprof"); v.srcObject = S.flux; v.muted = true; $("#vinfo").hidden = !!S.flux.getVideoTracks().length; if (q.son) $("#vinfo").textContent = "Son seulement : les élèves t'entendent.";
  S.pcPub = nouvellePC(S);
  const fluxEnvoi = new MediaStream([...S.flux.getAudioTracks(), ...S.flux.getVideoTracks()]);
  if (!fluxEnvoi.getVideoTracks().length) { const c = document.createElement("canvas"); c.width = 16; c.height = 9; c.getContext("2d").fillRect(0, 0, 16, 9); const t = c.captureStream(1).getVideoTracks()[0]; t.enabled = false; fluxEnvoi.addTrack(t); S.videoVide = t; }
  const tr = await publier(S, S.pcPub, fluxEnvoi, "prof");
  S.envoiVideo = tr.find(t => t.sender.track && t.sender.track.kind === "video");
  if (S.videoVide) await S.envoiVideo.sender.replaceTrack(null);
  await reglerDebit(S);
  S.recoit = true;  // entendre les élèves qui ont la parole
  $("#go").hidden = true; $("#encours").hidden = false; $("#q").disabled = false;
  if ($("#enr").checked) demarrerEnregistrement(S);
  $("#enr").disabled = true;
  $("#cam").onclick = () => changerCamera(S).catch(x => toast(x.message));
  if ($("#ecr")) $("#ecr").onclick = () => montrerEcran(S).catch(() => toast("Partage d'écran annulé."));
  $("#micp").onclick = () => { const a = S.flux.getAudioTracks()[0]; if (!a) return; a.enabled = !a.enabled; $("#micp").textContent = a.enabled ? "Couper mon micro" : "Rallumer mon micro"; };
  $("#fin").onclick = () => terminerProf(S, d);
  S.rafraichir();
}
async function remplacerVideo(S, piste) {
  const ancien = S.flux.getVideoTracks()[0]; if (ancien) { S.flux.removeTrack(ancien); ancien.stop(); }
  if (piste) S.flux.addTrack(piste);
  if (S.envoiVideo) await S.envoiVideo.sender.replaceTrack(piste || null);
  const v = $("#vprof"); v.srcObject = S.flux; $("#vinfo").hidden = !!piste; if (!piste) $("#vinfo").textContent = "Son seulement : les élèves t'entendent.";
  await reglerDebit(S);
}
async function changerQualite(S, k) {
  S.qualite = k; if (!S.flux) return; const q = QUALITES[k];
  if (q.son) return remplacerVideo(S, null);
  const cur = S.flux.getVideoTracks()[0];
  if (cur && !S.ecran) { await cur.applyConstraints(contraintesVideo(q, S.face)).catch(() => {}); return reglerDebit(S); }
  if (!cur) { const f = await navigator.mediaDevices.getUserMedia({ video: contraintesVideo(q, S.face) }); return remplacerVideo(S, f.getVideoTracks()[0]); }
}
async function changerCamera(S) {
  S.face = S.face === "user" ? "environment" : "user"; const q = QUALITES[S.qualite]; if (q.son) return toast("Choisis d'abord une qualité vidéo.");
  const f = await navigator.mediaDevices.getUserMedia({ video: contraintesVideo(q, S.face) });
  if (S.ecran) { S.ecran.getTracks().forEach(t => t.stop()); S.ecran = null; }
  await remplacerVideo(S, f.getVideoTracks()[0]);
}
async function montrerEcran(S) {
  if (S.ecran) { S.ecran.getTracks().forEach(t => t.stop()); S.ecran = null; $("#ecr").textContent = "Montrer mon écran"; const f = await navigator.mediaDevices.getUserMedia({ video: contraintesVideo(QUALITES[S.qualite] || QUALITES.leger, S.face) }); return remplacerVideo(S, f.getVideoTracks()[0]); }
  S.ecran = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 8 } });
  const t = S.ecran.getVideoTracks()[0]; t.onended = () => { if (S.ecran) montrerEcran(S).catch(() => {}); };
  const ancien = S.flux.getVideoTracks()[0]; if (ancien) { S.flux.removeTrack(ancien); ancien.stop(); }
  if (S.envoiVideo) await S.envoiVideo.sender.replaceTrack(t);
  $("#vprof").srcObject = new MediaStream([t]); $("#vinfo").hidden = true; $("#ecr").textContent = "Revenir à la caméra";
}
/* Enregistrement pour les absents : on filme l'aperçu (caméra ou écran) dans un dessin, avec le micro */
function demarrerEnregistrement(S) {
  if (typeof MediaRecorder === "undefined") return toast("Ce téléphone ne sait pas enregistrer la vidéo.");
  const c = document.createElement("canvas"); c.width = 640; c.height = 360; const g = c.getContext("2d"); const v = $("#vprof");
  S.dessin = setInterval(() => { g.fillStyle = "#0c1f3a"; g.fillRect(0, 0, c.width, c.height); if (v.videoWidth) { const r = Math.min(c.width / v.videoWidth, c.height / v.videoHeight); const w = v.videoWidth * r, h = v.videoHeight * r; g.drawImage(v, (c.width - w) / 2, (c.height - h) / 2, w, h); } }, 100);
  const flux = new MediaStream([c.captureStream(10).getVideoTracks()[0], ...S.flux.getAudioTracks()]);
  const type = ["video/webm;codecs=vp8,opus", "video/webm", "video/mp4"].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
  S.morceaux = []; S.enreg = new MediaRecorder(flux, type ? { mimeType: type, videoBitsPerSecond: 250000, audioBitsPerSecond: 32000 } : undefined);
  S.enreg.ondataavailable = e => { if (e.data && e.data.size) S.morceaux.push(e.data); };
  S.enreg.start(10000); toast("Enregistrement en cours.");
}
async function terminerProf(S, d) {
  let ok = true; try { ok = confirm("Terminer le cours pour tout le monde ?"); } catch (e) {} if (ok === false) return;
  const enr = S.enreg && S.enreg.state !== "inactive" ? new Promise(r => { S.enreg.onstop = r; S.enreg.stop(); }) : null;
  if (enr) await enr;
  await agir(api("salle/" + S.id + "/terminer", { corps: {} }));
  S.termine = true; S.fermer(); SALLE = null;
  const z = $("#cmd"); if (!z) return;
  if (!S.morceaux || !S.morceaux.length) { z.innerHTML = `<p><b>Cours terminé.</b></p><a class="btn second" href="#/prof">Retour à mon espace</a>`; return; }
  const blob = new Blob(S.morceaux, { type: (S.morceaux[0].type || "video/webm").split(";")[0] });
  const ext = blob.type.includes("mp4") ? "mp4" : "webm";
  z.innerHTML = `<p><b>Cours terminé.</b> Enregistrement : ${taille(blob.size)}.</p><button class="btn" id="envr">Envoyer l'enregistrement à APSA</button> <a class="btn second" id="garde" download="cours-${d.id}.${ext}">Garder sur ce téléphone</a>`;
  $("#garde").href = URL.createObjectURL(blob);
  $("#envr").onclick = async () => {
    $("#envr").disabled = true;
    try {
      const { id } = await api("cours", { corps: { titre: "Cours en direct enregistré : " + d.titre, niveau: d.niveau, option: "toutes", matiere: d.matiere || "", chapitre: "", description: "Enregistrement du cours en direct du " + dateH(d.date) + ".", qcm: [], replay: d.id } });
      await envoyerFichier(id, blob, "cours-en-direct-" + new Date(d.date).toISOString().slice(0, 10) + "." + ext, (x, msg) => majBarre("prog3", x, msg || "Envoi : " + Math.round(x * 100) + " %"));
      await recharger(); toast("Enregistrement envoyé à APSA pour validation."); aller("#/prof");
    } catch (e) { toast(e.message); $("#envr").disabled = false; }
  };
}
async function basculerMicEleve(S) {
  if (S.micEleve) { const a = S.micEleve.getAudioTracks()[0]; a.enabled = !a.enabled; $("#parler").textContent = a.enabled ? "Couper mon micro" : "Parler"; return; }
  S.micEleve = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  S.pcMic = nouvellePC(S);
  await publier(S, S.pcMic, S.micEleve, "eleve");
  $("#parler").textContent = "Couper mon micro";
}

/* ---------- Tarifs ---------- */
VUES["tarifs"] = () => {
  V(`<h1>Tarifs</h1><p class="petit">Prix proposés par APSA, en francs congolais. Essai gratuit de la formule Plus pendant ${reglage("essaiJours")} jours à l'inscription.</p>
  <h2>Élèves</h2>${reglage("formulesEleve").map(f => `<div class="carte"><b>${esc(f.nom)}</b> : ${fc(f.prix)}${f.jours > 40 ? "" : " par mois"} <span class="petit">(${usd(f.prix)})</span><br><span class="petit">${esc(f.detail)}</span></div>`).join("")}
  <div class="carte verte petit">Réductions : ${reglage("durees").filter(d => d.remise).map(d => d.mois + " mois −" + d.remise + " %").join(", ")} (Essentiel et Plus). À partir du 2e enfant d'une famille : −${reglage("remiseFamille")} %. Découverte : gratuite, quelques questions par leçon.</div>
  <h2>Enseignants</h2>${reglage("formulesEnseignant").map(f => `<div class="carte"><b>${esc(f.nom)}</b> : ${fc(f.prix)} par mois, retenus sur les gains<br><span class="petit">${esc(f.detail)}</span></div>`).join("")}
  <p class="petit">${esc(reglage("offreLancementProfs"))}</p>`);
};

/* ---------- Administration APSA ---------- */
VUES["admin"] = function (onglet, pi, pf, pm) {
  const m = moi();
  if (!m || m.role !== "admin") {
    if (EN_LIGNE) return adminEnLigne();
    const admins = D.comptes.filter(c => c.role === "admin" && c.ident);
    if (!admins.length) {
      V(`<h1>Créer le compte administrateur APSA</h1><div class="carte verte"><p>Aucun administrateur n'existe encore sur ce téléphone. Crée le compte principal : c'est toi qui choisis l'identifiant et le mot de passe. Ils ne sont envoyés nulle part.</p>
      <label>Ton nom</label><input id="an" autocomplete="name">
      <label>Identifiant (ex. : jacques.apsa ou ton numéro)</label><input id="ai" autocomplete="username" autocapitalize="none">
      <label>Mot de passe (au moins 8 caractères)</label><input id="ap" type="password" autocomplete="new-password">
      <label>Répète le mot de passe</label><input id="ap2" type="password" autocomplete="new-password">
      <button class="btn" id="ok">Créer le compte administrateur</button></div>`);
      $("#ok").onclick = async () => {
        const nom = $("#an").value.trim(), ident = $("#ai").value.trim().toLowerCase(), mdp = $("#ap").value;
        if (!nom || ident.length < 3) return toast("Écris ton nom et un identifiant d'au moins 3 caractères.");
        if (mdp.length < 8) return toast("Le mot de passe doit avoir au moins 8 caractères.");
        if (mdp !== $("#ap2").value) return toast("Les deux mots de passe ne sont pas pareils.");
        D.comptes = D.comptes.filter(c => !(c.role === "admin" && !c.ident));
        const c = { id: uid("c"), role: "admin", nom, ident, pin: await sha("boyekoli-admin|" + ident + "|" + mdp), principal: true, cree: Date.now() };
        D.comptes.push(c); D.session = c.id; delete D.adminPin; sauver(); toast("Compte administrateur créé."); aller("#/admin");
      };
      return;
    }
    V(`<h1>Administrateur APSA</h1><div class="carte"><label>Identifiant</label><input id="ai" autocomplete="username" autocapitalize="none">
      <label>Mot de passe</label><input id="ap" type="password" autocomplete="current-password">
      <button class="btn" id="ok">Entrer</button>
      <p class="petit">Mot de passe oublié : un autre administrateur de ce téléphone peut te donner un mot de passe provisoire (Administration > Administrateurs).</p></div>`);
    $("#ok").onclick = async () => {
      const ident = $("#ai").value.trim().toLowerCase(); const c = admins.find(x => x.ident === ident);
      if (!c || c.pin !== await sha("boyekoli-admin|" + ident + "|" + $("#ap").value)) return toast("Identifiant ou mot de passe incorrect.");
      D.session = c.id; sauver(); aller("#/admin");
    };
    return;
  }
  if (m.aChanger) {
    V(`<h1>Choisis ton mot de passe</h1><div class="carte"><p>Ton mot de passe actuel est provisoire. Choisis le tien.</p>
      <label>Nouveau mot de passe (au moins 8 caractères)</label><input id="np" type="password" autocomplete="new-password"><label>Répète-le</label><input id="np2" type="password" autocomplete="new-password"><button class="btn" id="ok">Enregistrer</button></div>`);
    $("#ok").onclick = async () => {
      const mdp = $("#np").value; if (mdp.length < 8) return toast("Au moins 8 caractères."); if (mdp !== $("#np2").value) return toast("Les deux mots de passe ne sont pas pareils.");
      if (EN_LIGNE) { const e = await agir(api("motdepasse", { corps: { mdp } }), "Mot de passe enregistré."); if (e) { appliquerEtat(e); rendre(); } return; }
      m.pin = await sha("boyekoli-admin|" + m.ident + "|" + mdp); delete m.aChanger; sauver(); toast("Mot de passe enregistré."); rendre();
    };
    return;
  }
  onglet = onglet || "bord";
  const ongl = [["bord", "Tableau de bord"], ["profs", "Enseignants"], ["coursa", "Cours"], ["paiements", "Paiements"], ["codes", "Codes d'activation"], ["tarifsa", "Tarifs"], ["admins", "Administrateurs"], ["donnees", "Sauvegarde"]];
  const tete = `<h1>Administration APSA</h1><p>${ongl.map(([k, t]) => `<a class="btn petit ${k === onglet ? "" : "second"}" href="#/admin/${k}">${t}</a>`).join("")}</p>`;
  const profs = D.comptes.filter(c => c.role === "enseignant");
  if (onglet === "bord") {
    const el = D.comptes.filter(c => c.role === "eleve");
    V(tete + `<div class="grille"><div class="carte"><b>${el.length}</b> élève(s), dont ${el.filter(c => c.abonnement && c.abonnement.fin > Date.now()).length} abonné(s)</div>
    <div class="carte"><b>${D.comptes.filter(c => c.role === "parent").length}</b> parent(s)</div><div class="carte"><b>${profs.length}</b> enseignant(s), ${profs.filter(p => p.statut === "attente").length} à vérifier</div>
    <div class="carte"><b>${D.coursProfs.filter(c => c.statut === "attente").length}</b> cours à valider</div><div class="carte"><b>${D.demandes.filter(d => d.statut === "envoyee").length}</b> paiement(s) en attente</div><div class="carte"><b>${LECONS.length}</b> leçons provisoires APSA</div></div>
    <div class="carte"><b>${D.coursProfs.reduce((a, c) => a + (c.fichiers || []).length, 0)}</b> fichier(s) de cours · <b>${D.directs.filter(d => d.statut === "prevu" || d.statut === "en_cours").length}</b> cours en direct à venir</div>
    <p class="petit">${EN_LIGNE ? "Chiffres de tous les utilisateurs de Boyekoli (serveur partagé)." : "Page d'essai : ces chiffres concernent ce téléphone seulement."}</p>`);
  } else if (onglet === "profs") {
    V(tete + (profs.map(p => `<div class="carte"><b>${esc(p.nom)}</b> ${{ attente: '<span class="badge attente">à vérifier</span>', valide: '<span class="badge ok">vérifié</span>', refuse: '<span class="badge non">refusé</span>' }[p.statut || "attente"]}<br>
      <span class="petit">${esc(p.tel)} · ${esc((p.profil || {}).matieres)} · ${esc((p.profil || {}).classes)} · ${esc((p.profil || {}).ville)}<br>Diplômes : ${esc((p.profil || {}).diplomes)}<br>Langues : ${esc((p.profil || {}).langues)}</span>
      <label>Message à l'enseignant</label><input data-msg="${p.id}" value="${esc(p.noteAdmin || "")}">
      <button class="btn petit" data-v="${p.id}">Valider</button> <button class="btn petit rouge" data-r="${p.id}">Refuser</button></div>`).join("") || "<p>Aucun enseignant inscrit sur ce téléphone.</p>")
      + `<div class="carte petit">À vérifier avant de valider : pièce d'identité, diplômes, test écrit dans la matière et leçon de démonstration de 10 minutes.</div>`);
    const st = async (id, s) => {
      const note = document.querySelector(`[data-msg="${id}"]`).value;
      if (EN_LIGNE) { const e = await agir(api("admin/profs/" + id, { corps: { statut: s, noteAdmin: note } }), s === "valide" ? "Enseignant validé." : "Enseignant refusé."); if (e) { appliquerEtat(e); rendre(); } return; }
      const p = compte(id); p.statut = s; p.noteAdmin = note; sauver(); rendre();
    };
    document.querySelectorAll("[data-v]").forEach(b => b.onclick = () => st(b.dataset.v, "valide"));
    document.querySelectorAll("[data-r]").forEach(b => b.onclick = () => st(b.dataset.r, "refuse"));
  } else if (onglet === "coursa") {
    V(tete + `<h2>Cours des enseignants</h2>` + (D.coursProfs.map(c => `<div class="carte"><a href="#/coursprof/${c.id}">${esc(c.titre)}</a> ${badgeStatut(c.statut)}<br><span class="petit">${esc((compte(c.profId) || {}).nom || "")} · ${esc(NIVEAUX[c.niveau])} · ${esc(c.matiere)} · ${(c.fichiers || []).length} fichier(s) · ${(c.qcm || []).length} question(s)</span><br>
      <button class="btn petit" data-cv="${c.id}">Valider</button> <button class="btn petit rouge" data-cr="${c.id}">Refuser</button></div>`).join("") || "<p>Aucun cours envoyé.</p>")
      + `<h2>Leçons provisoires APSA</h2><div class="carte">${LECONS.map(l => `<div><a href="#/lecon/${l.id}">${esc(l.titre)}</a> <span class="petit">${esc(NIVEAUX[l.niveau])}</span> <span class="badge attente">en attente de validation par des enseignants</span></div>`).join("")}</div>`);
    const stc = async (id, s) => {
      if (EN_LIGNE) { const e = await agir(api("admin/cours/" + id, { corps: { statut: s } }), s === "valide" ? "Cours validé : les abonnés le voient." : "Cours refusé."); if (e) { appliquerEtat(e); rendre(); } return; }
      D.coursProfs.find(c => c.id === id).statut = s; sauver(); rendre();
    };
    document.querySelectorAll("[data-cv]").forEach(b => b.onclick = () => stc(b.dataset.cv, "valide"));
    document.querySelectorAll("[data-cr]").forEach(b => b.onclick = () => stc(b.dataset.cr, "refuse"));
  } else if (onglet === "paiements") {
    V(tete + `<p class="petit">Vérifie chaque paiement dans ton relevé Airtel Money avant d'activer un abonnement. ${EN_LIGNE ? "Toutes les preuves envoyées depuis l'application sont listées ici ; « Paiement vérifié : activer » ouvre l'abonnement tout de suite, sans code." : "Les preuves arrivent surtout par WhatsApp ; celles de ce téléphone sont listées ici."}</p>` + (D.demandes.slice().reverse().map(d => `<div class="carte"><b>${esc(d.nom)}</b> (${esc(d.ident)}) · ${esc((trouverFormule(d.formule) || {}).nom || d.formule)} · ${fc(d.montant)}<br><span class="petit">${esc(d.operateur)} · réf. ${esc(d.reference)} · ${dateH(d.date)} · ${esc(d.statut)}</span><br>${EN_LIGNE && d.statut === "envoyee" ? `<button class="btn petit" data-act="${d.id}">Paiement vérifié : activer</button> ` : ""}<a class="btn petit second" href="#/admin/codes/${encodeURIComponent(d.ident)}/${d.formule}/${d.mois || 1}">Créer un code</a></div>`).join("") || `<p>Aucune demande${EN_LIGNE ? "" : " sur ce téléphone"}.</p>`));
    document.querySelectorAll("[data-act]").forEach(b => b.onclick = async () => {
      const d = D.demandes.find(x => x.id === b.dataset.act); const f = trouverFormule(d.formule); if (!f) return toast("Formule inconnue.");
      let ok = true; try { ok = confirm(`Activer ${f.nom} pour ${d.nom} ? Vérifie d'abord le paiement de ${fc(d.montant)} (réf. ${d.reference}) dans ton relevé.`); } catch (e) {} if (ok === false) return;
      const e = await agir(api("admin/activer", { corps: { compteId: d.compteId, formule: f.id, jours: joursFormule(f, d.mois || 1) } }), "Abonnement activé."); if (e) { appliquerEtat(e); rendre(); }
    });
  } else if (onglet === "codes") {
    const cle = localStorage.getItem(CLE_ADMIN);
    V(tete + `<div class="carte">${cle ? `<span class="badge ok">Clé APSA chargée sur ce téléphone</span> <button class="btn petit second" id="oub">Retirer la clé</button>` : `<p>Pour créer des codes, ce téléphone a besoin de la clé privée APSA. Elle reste sur ce téléphone et n'est jamais envoyée.</p>
      <label>Charger un fichier de clé privée APSA</label><input type="file" id="fk" accept=".json,application/json">
      <p class="petit">Pas encore de clé ? Crée-la ici : l'application garde la clé privée sur ce téléphone, te propose d'en télécharger une copie de secours, et affiche la clé publique à envoyer pour la mise à jour de Boyekoli.</p>
      <button class="btn second" id="nk">Créer une nouvelle clé APSA</button><div id="pk"></div>`}</div>
    <div class="carte"><label>Identifiant de l'élève (téléphone ou code E-…)</label><input id="ci" value="${esc(pi || "")}">
    <label>Formule</label><select id="cf">${reglage("formulesEleve").map(f => `<option value="${f.id}" ${f.id === pf ? "selected" : ""}>${esc(f.nom)}</option>`).join("")}</select>
    <label>Durée (Essentiel et Plus)</label><select id="cm">${reglage("durees").map(d => `<option value="${d.mois}" ${String(d.mois) === pm ? "selected" : ""}>${d.mois} mois</option>`).join("")}</select>
    <button class="btn" id="gen" ${cle ? "" : "disabled"}>Créer le code</button><div id="out"></div></div>
    <div class="carte"><h3>Derniers codes créés</h3>${D.codesGeneres.slice(-10).reverse().map(g => `<div class="petit">${dateH(g.date)} · ${esc(g.ident)} · ${esc(g.formule)}</div>`).join("") || "<p class='petit'>Aucun.</p>"}</div>`);
    const envoyerCle = (jwk) => EN_LIGNE ? api("admin/cle", { corps: { cle: { kty: "EC", crv: "P-256", x: jwk.x, y: jwk.y } } }).catch(e => toast(e.message)) : null;
    if (cle && EN_LIGNE) { try { envoyerCle(JSON.parse(cle)); } catch (e) {} }
    if ($("#fk")) $("#fk").onchange = async () => { try { const j = JSON.parse(await $("#fk").files[0].text()); const jwk = j.jwk || j; await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]); localStorage.setItem(CLE_ADMIN, JSON.stringify(jwk)); await envoyerCle(jwk); toast("Clé chargée."); rendre(); } catch (e) { toast("Fichier de clé non valide."); } };
    if ($("#oub")) $("#oub").onclick = () => { localStorage.removeItem(CLE_ADMIN); rendre(); };
    if ($("#nk")) $("#nk").onclick = async () => {
      const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
      const priv = await crypto.subtle.exportKey("jwk", k.privateKey); const pub = await crypto.subtle.exportKey("jwk", k.publicKey);
      localStorage.setItem(CLE_ADMIN, JSON.stringify(priv)); await envoyerCle(pub);
      const pubTxt = JSON.stringify({ kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y });
      const fichier = URL.createObjectURL(new Blob([JSON.stringify({ usage: "Boyekoli APSA : clé privée qui signe les codes d'activation. À garder secrète.", jwk: priv }, null, 1)], { type: "application/json" }));
      $("#pk").innerHTML = `<p><b>Clé créée et gardée sur ce téléphone.</b></p>
        <a class="btn" href="${fichier}" download="cle-privee-boyekoli-APSA.json">Télécharger la copie de secours (secrète)</a>
        ${EN_LIGNE ? `<p class="petit">La clé publique a été envoyée au serveur : les codes créés avec cette clé marchent sur tous les téléphones.</p>` : `<p class="petit">Clé publique à envoyer pour la mise à jour de Boyekoli (elle n'est pas secrète) :</p><p class="code">${esc(pubTxt)}</p><button class="btn second" id="cpk">Copier la clé publique</button>
        <p class="petit">Les codes créés avec cette clé marchent déjà sur ce téléphone. Sur les autres téléphones, ils marcheront quand la clé publique aura été ajoutée à Boyekoli.</p>`}`;
      if ($("#cpk")) $("#cpk").onclick = () => navigator.clipboard.writeText(pubTxt).then(() => toast("Clé publique copiée."));
    };
    $("#gen").onclick = async () => {
      const ident = $("#ci").value.trim().toUpperCase().startsWith("E-") ? $("#ci").value.trim().toUpperCase() : tel9($("#ci").value);
      if (!ident) return toast("Écris l'identifiant.");
      const f = trouverFormule($("#cf").value); const mois = +$("#cm").value;
      const charge = { v: 1, c: ident, f: f.id, j: joursFormule(f, mois), d: new Date().toISOString().slice(0, 10), n: uid("") };
      const p = b64u(new TextEncoder().encode(JSON.stringify(charge)));
      const k = await crypto.subtle.importKey("jwk", JSON.parse(localStorage.getItem(CLE_ADMIN)), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
      const s = b64u(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, new TextEncoder().encode(p)));
      const code = "BOY1." + p + "." + s; D.codesGeneres.push({ date: Date.now(), ident, formule: f.nom + (f.id === "essentiel" || f.id === "plus" ? " " + mois + " mois" : ""), code }); sauver();
      const txt = `Boyekoli : voici ton code d'activation (${f.nom}). Ouvre Abonnement, colle le code et appuie sur Activer.\n\n${code}`;
      $("#out").innerHTML = `<p class="code">${esc(code)}</p><button class="btn second" id="cp">Copier</button> <a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">Partager par WhatsApp</a>`;
      $("#cp").onclick = () => navigator.clipboard.writeText(code).then(() => toast("Code copié."));
    };
  } else if (onglet === "tarifsa") {
    const fe = reglage("formulesEleve"), fp = reglage("formulesEnseignant");
    V(tete + `<div class="carte"><h3>Formules élève (FC)</h3>${fe.map((f, i) => `<label>${esc(f.nom)}</label><input type="number" data-fe="${i}" value="${f.prix}">`).join("")}
    <h3>Formules enseignant (FC par mois)</h3>${fp.map((f, i) => `<label>${esc(f.nom)}</label><input type="number" data-fp="${i}" value="${f.prix}">`).join("")}
    <label>Réduction famille (%)</label><input type="number" id="rf" value="${reglage("remiseFamille")}"><label>Jours d'essai gratuit</label><input type="number" id="ej" value="${reglage("essaiJours")}">
    <label>Taux : francs congolais pour 1 dollar</label><input type="number" id="tx" value="${reglage("tauxDollar")}">
    <button class="btn" id="sv">Enregistrer</button> <button class="btn second" id="rz">Revenir aux tarifs d'origine</button>
    <p class="petit">${EN_LIGNE ? "Les tarifs enregistrés ici s'appliquent à tous les utilisateurs." : "Page d'essai : ces tarifs changent sur ce téléphone seulement."}</p></div>`);
    $("#sv").onclick = async () => {
      D.reglages.formulesEleve = fe.map((f, i) => Object.assign({}, f, { prix: +document.querySelector(`[data-fe="${i}"]`).value || f.prix }));
      D.reglages.formulesEnseignant = fp.map((f, i) => Object.assign({}, f, { prix: +document.querySelector(`[data-fp="${i}"]`).value || f.prix }));
      D.reglages.remiseFamille = +$("#rf").value; D.reglages.essaiJours = +$("#ej").value; D.reglages.tauxDollar = +$("#tx").value || C.tauxDollar;
      if (EN_LIGNE) { const e = await agir(api("admin/reglages", { corps: D.reglages }), "Tarifs enregistrés pour tous."); if (e) appliquerEtat(e); return; }
      sauver(); toast("Tarifs enregistrés.");
    };
    $("#rz").onclick = async () => {
      if (EN_LIGNE) { const e = await agir(api("admin/reglages", { corps: { formulesEleve: null, formulesEnseignant: null, remiseFamille: null, essaiJours: null, tauxDollar: null, durees: null } }), "Tarifs d'origine remis."); if (e) appliquerEtat(e); rendre(); return; }
      D.reglages = {}; sauver(); rendre();
    };
  } else if (onglet === "admins") {
    const ads = D.comptes.filter(c => c.role === "admin" && c.ident);
    V(tete + `<div class="carte"><h3>Administrateurs${EN_LIGNE ? "" : " de ce téléphone"}</h3>${ads.map(a => `<div>${esc(a.nom)} · <b>${esc(a.ident)}</b> ${a.principal ? '<span class="badge ok">principal</span>' : ""} ${a.aChanger ? '<span class="badge attente">mot de passe provisoire</span>' : ""}
      ${a.id !== m.id ? `<button class="btn petit second" data-raz="${a.id}">Mot de passe provisoire</button>${a.principal ? "" : ` <button class="btn petit rouge" data-sup="${a.id}">Retirer</button>`}` : '<span class="petit">(toi)</span>'}</div>`).join("")}</div>
    <div class="carte verte"><h3>Ajouter un administrateur</h3><label>Nom</label><input id="nn"><label>Identifiant</label><input id="ni" autocapitalize="none">
    <label>Mot de passe provisoire (au moins 8 caractères), à lui donner de vive voix</label><input id="np" type="password" autocomplete="new-password">
    <button class="btn" id="add">Ajouter</button><p class="petit">À sa première connexion, il choisira son propre mot de passe. ${EN_LIGNE ? "Il peut entrer depuis n'importe quel téléphone." : "Page d'essai : il entre seulement sur ce téléphone."}</p><div id="raz"></div></div>`);
    $("#add").onclick = async () => {
      const nom = $("#nn").value.trim(), ident = $("#ni").value.trim().toLowerCase(), mdp = $("#np").value;
      if (!nom || ident.length < 3 || mdp.length < 8) return toast("Nom, identifiant (3 caractères) et mot de passe provisoire (8 caractères).");
      if (ads.some(a => a.ident === ident)) return toast("Cet identifiant existe déjà.");
      if (EN_LIGNE) { const e = await agir(api("admin/admins", { corps: { nom, ident, mdp } }), "Administrateur ajouté."); if (e) { appliquerEtat(e); rendre(); } return; }
      D.comptes.push({ id: uid("c"), role: "admin", nom, ident, pin: await sha("boyekoli-admin|" + ident + "|" + mdp), aChanger: true, cree: Date.now() }); sauver(); toast("Administrateur ajouté."); rendre();
    };
    document.querySelectorAll("[data-sup]").forEach(b => b.onclick = async () => {
      if (EN_LIGNE) { const e = await agir(api("admin/admins/" + b.dataset.sup, { method: "DELETE" }), "Administrateur retiré."); if (e) { appliquerEtat(e); rendre(); } return; }
      D.comptes = D.comptes.filter(c => c.id !== b.dataset.sup); sauver(); rendre();
    });
    document.querySelectorAll("[data-raz]").forEach(b => b.onclick = () => {
      const a = compte(b.dataset.raz);
      $("#raz").innerHTML = `<label>Nouveau mot de passe provisoire pour ${esc(a.ident)}</label><input id="rp" type="password" autocomplete="new-password"><button class="btn petit" id="rok">Enregistrer</button>`;
      $("#rok").onclick = async () => { const mdp = $("#rp").value; if (mdp.length < 8) return toast("Au moins 8 caractères.");
        if (EN_LIGNE) { const e = await agir(api("admin/admins/" + a.id + "/raz", { corps: { mdp } }), "Mot de passe provisoire enregistré."); if (e) { appliquerEtat(e); rendre(); } return; }
        a.pin = await sha("boyekoli-admin|" + a.ident + "|" + mdp); a.aChanger = true; sauver(); toast("Mot de passe provisoire enregistré."); rendre(); };
    });
  } else if (onglet === "donnees") {
    if (EN_LIGNE) return V(tete + `<div class="carte"><h3>Sauvegarde du serveur</h3><p class="petit">Télécharge toutes les données de Boyekoli (comptes sans les codes secrets, cours, résultats, paiements, cours en direct) dans un fichier. Les fichiers PDF, audio et vidéo restent sur le serveur. Garde ce fichier en lieu sûr : il contient les noms et numéros des utilisateurs.</p><a class="btn" href="/api/admin/export" download>Télécharger la sauvegarde</a></div>`);
    V(tete + `<div class="carte"><h3>Sauvegarde</h3><p class="petit">Enregistre toutes les données de ce téléphone (comptes, résultats, cours, demandes) dans un fichier. Les fichiers PDF, audio et vidéo des enseignants ne sont pas inclus.</p>
    <button class="btn" id="ex">Télécharger la sauvegarde</button><label>Restaurer une sauvegarde</label><input type="file" id="im" accept=".json"></div>`);
    $("#ex").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(D, null, 1)], { type: "application/json" })); a.download = "boyekoli-sauvegarde-" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); };
    $("#im").onchange = async () => { try { const j = JSON.parse(await $("#im").files[0].text()); let okr = true; try { okr = confirm("Remplacer les données de ce téléphone par cette sauvegarde ?"); } catch (e) {} if (okr === false) return; D = Object.assign(vide(), j); sauver(); toast("Sauvegarde restaurée."); rendre(); } catch (e) { toast("Fichier non valide."); } };
  }
};

function adminEnLigne() {
  if (!D.installe) {
    V(`<h1>Créer le compte administrateur APSA</h1><div class="carte verte"><p>Aucun administrateur n'existe encore sur le serveur Boyekoli. Crée le compte principal : c'est toi qui choisis l'identifiant et le mot de passe.</p>
    <label>Code d'installation (celui que tu as choisi dans Cloudflare, réglage CODE_INSTALLATION)</label><input id="ac" type="password" autocomplete="off">
    <label>Ton nom</label><input id="an" autocomplete="name">
    <label>Identifiant (ex. : jacques.apsa)</label><input id="ai" autocomplete="username" autocapitalize="none">
    <label>Mot de passe (au moins 8 caractères)</label><input id="ap" type="password" autocomplete="new-password">
    <label>Répète le mot de passe</label><input id="ap2" type="password" autocomplete="new-password">
    <button class="btn" id="ok">Créer le compte administrateur</button></div>`);
    $("#ok").onclick = async () => {
      const mdp = $("#ap").value; if (mdp.length < 8) return toast("Le mot de passe doit avoir au moins 8 caractères."); if (mdp !== $("#ap2").value) return toast("Les deux mots de passe ne sont pas pareils.");
      const e = await agir(api("admin/installer", { corps: { code: $("#ac").value, nom: $("#an").value.trim(), ident: $("#ai").value.trim(), mdp } }), "Compte administrateur créé.");
      if (e) { appliquerEtat(e); aller("#/admin"); }
    };
    return;
  }
  V(`<h1>Administrateur APSA</h1><div class="carte"><label>Identifiant</label><input id="ai" autocomplete="username" autocapitalize="none">
    <label>Mot de passe</label><input id="ap" type="password" autocomplete="current-password"><button class="btn" id="ok">Entrer</button>
    <p class="petit">Mot de passe oublié : un autre administrateur peut te donner un mot de passe provisoire (Administration > Administrateurs).</p></div>`);
  $("#ok").onclick = async () => { const e = await agir(api("admin/connexion", { corps: { ident: $("#ai").value.trim(), mdp: $("#ap").value } })); if (e) { appliquerEtat(e); aller("#/admin"); } };
}

/* ---------- Guide d'utilisation ---------- */
VUES["guide"] = () => {
  V(`<div class="carte"><div class="entete-doc"><img src="logo-apsa.png" alt="APSA — Actions pour la Promotion de la Santé en Afrique"><h1 style="margin:6px 0">Boyekoli · Guide d'utilisation</h1>
  <div class="coord">Tél. et WhatsApp : ${esc(C.telephone)} · ${esc(C.email)}<br>Sites : ${C.sites.map(esc).join(" · ")}<br>${esc(C.adresse)}</div></div></div>
  <div class="carte"><h3>À quoi sert Boyekoli ?</h3><p>Boyekoli aide les élèves de la 6e primaire et de la dernière année des humanités à réviser : leçons alignées sur les programmes officiels, exercices corrigés, examens blancs de l'ENAFEP et de l'Examen d'État, et cours d'enseignants vérifiés par APSA.</p></div>
  <div class="carte"><h3>Élève</h3><ol><li>Crée ton compte (ou demande à ton parent de t'inscrire), choisis ta classe et ton option.</li><li>Ouvre « Mon programme de la semaine » et lis la leçon.</li><li>Fais les 10 questions, appuie sur « Valider », regarde la correction.</li><li>Passe un examen blanc chronométré, puis imprime ta fiche de résultat.</li></ol></div>
  <div class="carte"><h3>Parent</h3><ol><li>Crée ton compte avec ton numéro de téléphone.</li><li>Inscris chaque enfant : il reçoit un code de connexion E-….</li><li>Paie l'abonnement par Airtel Money au +243 999 870 833, envoie la preuve à APSA par WhatsApp et colle le code d'activation reçu. Les autres moyens de paiement (Visa, M-Pesa, Orange Money, Mastercard, PayPal, MTN Mobile Money et autres) seront disponibles ultérieurement. Un communiqué sera adressé aux abonnés.</li><li>Suis les notes de chaque enfant et partage son rapport de la semaine.</li></ol></div>
  <div class="carte"><h3>Enseignant</h3><ol><li>Crée ton compte avec tes matières, classes, diplômes et tarifs.</li><li>APSA vérifie ton profil (identité, diplômes, leçon de démonstration).</li><li>Publie tes cours (PDF, Word, PowerPoint, audio, vidéo) et tes exercices : APSA les valide, puis les élèves abonnés les lisent, les écoutent et les regardent sur leur téléphone.</li><li>Programme un cours en direct (date, heure, classe), puis le jour venu ouvre « Ma salle » et appuie sur « Démarrer le cours en direct ». Les élèves abonnés à l'accompagnement en direct (formule Plus) te voient et t'entendent ; tu peux leur donner la parole et enregistrer le cours pour les absents.</li></ol></div>
  <div class="carte"><h3>Cours en direct (élève)</h3><ol><li>Ouvre « En direct » et entre dans la salle à l'heure du cours.</li><li>Appuie sur « Rejoindre le cours ». Avec une petite connexion, coche « Son seulement ».</li><li>Écris tes questions, ou lève la main : quand l'enseignant te donne la parole, appuie sur « Parler ».</li></ol></div>
  <div class="carte"><h3>Administrateur APSA</h3><ol><li>Sur l'accueil, appuie sur « Espace administrateur ».</li><li>La première fois, crée le compte administrateur : ton nom, un identifiant et un mot de passe que tu choisis.</li><li>Ensuite, entre avec cet identifiant et ce mot de passe. Dans « Administrateurs », tu peux ajouter d'autres administrateurs avec un mot de passe provisoire.</li></ol></div>
  <div class="carte"><h3>Installer Boyekoli sur le téléphone</h3><p>Dans Chrome, ouvre le menu ⋮ puis « Ajouter à l'écran d'accueil ». Les leçons déjà ouvertes restent disponibles sans internet.</p></div>
  <div class="carte"><h3>Bon à savoir</h3><ul><li>Les 12 leçons actuelles sont <b>provisoires</b> : écrites par APSA, elles attendent la validation d'enseignants de carrière.</li><li>${EN_LIGNE ? "Ton compte, tes résultats et tes cours sont gardés sur le serveur Boyekoli : tu les retrouves sur n'importe quel téléphone." : "Page d'essai : les comptes et résultats restent sur le téléphone utilisé."}</li></ul>
  <p><a class="btn second" href="guide/Guide-utilisation-Boyekoli.pdf" download>Guide en PDF</a> <a class="btn second" href="guide/Guide-utilisation-Boyekoli.docx" download>Guide en Word</a> <button class="btn second" onclick="window.print()">Imprimer</button></p></div>`);
};

/* ---------- Démarrage ---------- */
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
async function demarrer() {
  try {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null; const t = setTimeout(() => ctrl && ctrl.abort(), 8000);
    const r = await fetch("/api/etat", { credentials: "same-origin", headers: { "X-Boyekoli": "1" }, signal: ctrl ? ctrl.signal : undefined }); clearTimeout(t);
    if (r.ok && (r.headers.get("content-type") || "").includes("json")) { const e = await r.json(); if (e && e.serveur) { EN_LIGNE = true; appliquerEtat(e); viderAttente().catch(() => {}); } }
  } catch (e) {
    let c = null; try { c = JSON.parse(localStorage.getItem(CLE_CACHE) || "null"); } catch (x) {}
    if (c && location.protocol === "https:") { EN_LIGNE = true; HORS_LIGNE = true; D = Object.assign(vide(), c); }
  }
  rendre();
}
demarrer();
