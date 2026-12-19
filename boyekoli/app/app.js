/* Boyekoli — application de cours et de préparation aux examens (RDC), créée par APSA.
   Étape 1 : tout fonctionne sur le téléphone (données dans le navigateur, hors ligne).
   Étape 2 prévue : serveur partagé (comptes et cours visibles d'un téléphone à l'autre). */
"use strict";
const C = window.BOY_CONFIG;
const LECONS = window.BOY_LECONS || [];
const CLE = "boyekoli-donnees-v1";
const CLE_ADMIN = "boyekoli-cle-admin";

/* ---------- Données ---------- */
function vide() {
  return { version: 1, comptes: [], session: null, resultats: [], vues: {}, coursProfs: [], directs: [], demandes: [], codesUtilises: [], codesGeneres: [], reglages: {}, adminPin: null };
}
let D = (() => { try { return Object.assign(vide(), JSON.parse(localStorage.getItem(CLE) || "{}")); } catch (e) { return vide(); } })();
function sauver() { localStorage.setItem(CLE, JSON.stringify(D)); }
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
function identifiant(c) { return c.codeConnexion || chiffres(c.tel); }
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
  else if (m.role === "enseignant") liens = [["#/prof", "Mon espace"], ["#/prof/cours", "Nouveau cours"], ["#/cours", "Catalogue"], ["#/guide", "Guide"], ["#/sortir", "Quitter"]];
  else liens = [["#/admin", "Administration"], ["#/cours", "Catalogue"], ["#/tarifs", "Tarifs"], ["#/guide", "Guide"], ["#/sortir", "Quitter"]];
  const h = location.hash || "#/";
  $("#menu").innerHTML = liens.map(([u, t]) => `<a href="${u}" class="${h === u ? "actif" : ""}">${t}</a>`).join("");
}
function rendre() {
  const h = (location.hash || "#/").slice(1); const parts = h.split("/").filter(Boolean);
  const cle = parts.length ? parts[0] + (parts[1] && VUES[parts[0] + "/" + parts[1]] ? "/" + parts[1] : "") : "";
  const f = VUES[cle] || VUES[""];
  menu();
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
    if (D.comptes.some(c => c.tel && chiffres(c.tel) === chiffres(tel))) return toast("Ce numéro a déjà un compte sur ce téléphone : connecte-toi.");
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
    <p class="petit">Étape 1 de Boyekoli : les comptes sont enregistrés sur ce téléphone. Le partage entre téléphones arrive à l'étape 2.</p>`);
  $("#ok").onclick = async () => {
    const id = $("#id").value.trim().toUpperCase(), h = await sha("boyekoli|" + $("#pin").value.trim());
    const c = D.comptes.find(x => (x.codeConnexion && x.codeConnexion === id) || (x.tel && chiffres(x.tel) === chiffres(id) && chiffres(id).length >= 9));
    if (!c || c.pin !== h) return toast("Identifiant ou code secret incorrect.");
    D.session = c.id; sauver(); aller("#/");
  };
};
VUES["sortir"] = () => { D.session = null; sauver(); aller("#/"); };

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
  const r = { id: uid("r"), compteId: m.id, type, refId, titre, score, total, date, code }; D.resultats.push(r); sauver(); return r;
}
VUES["lecon"] = (id) => {
  const l = LECONS.find(x => x.id === id); if (!l) return V("<p>Leçon introuvable.</p>");
  const m = moi(); const acces = m && m.role === "eleve" ? actif(m) : !!(m && m.role !== "eleve");
  if (m && m.role === "eleve") { D.vues[m.id] = D.vues[m.id] || {}; D.vues[m.id][id] = Date.now(); sauver(); }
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
    <div class="carte"><h3>Cours en direct</h3><p class="petit">Avec la formule Plus.</p><a class="btn" href="#/directs">Planning</a></div>
  </div>
  <div class="carte"><h3>Poser une question à un enseignant</h3><p class="petit">Photo du devoir, réponse sous 24 h : arrive à l'étape 2 avec le serveur partagé.</p></div>`);
};
VUES["directs"] = () => {
  const m = moi(); const ok = m && (m.role !== "eleve" || formuleActive(m) === "plus");
  const ds = D.directs.filter(d => d.date > Date.now() - 3 * 3600e3).sort((a, b) => a.date - b.date);
  V(`<h1>Cours en direct</h1>${ok ? "" : `<div class="carte orange">Les cours en direct sont réservés à la formule Plus. <a href="#/abonnement">Voir les formules</a></div>`}
  ${ds.length ? ds.map(d => `<div class="carte"><b>${esc(d.titre)}</b><br><span class="petit">${esc(NIVEAUX[d.niveau])} · ${esc(d.matiere)} · ${dateH(d.date)} · ${esc((compte(d.profId) || {}).nom || "")}</span><br>${ok && /^https:\/\//.test(d.lien) ? `<a class="btn" href="${esc(d.lien)}" target="_blank" rel="noopener">Rejoindre</a>` : ""}</div>`).join("") : "<p>Aucun cours en direct prévu pour le moment.</p>"}`);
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
  <label>Opérateur</label><select id="op">${mm.map(x => `<option>${esc(x.titre)}</option>`).join("")}</select>
  <label>Référence de la transaction</label><input id="ref" placeholder="Ex. : CI261219.1530.A12345">
  <button class="btn" id="env">Envoyer la preuve à APSA par WhatsApp</button><div id="wa"></div>
  <p class="petit">Identifiant à donner à APSA : <b>${esc(identifiant(e))}</b></p></div>
  <div class="carte"><h3>J'ai reçu mon code d'activation</h3><textarea id="code" placeholder="Colle ici le code reçu d'APSA (il commence par BOY1.)"></textarea><button class="btn bleu" id="act">Activer</button></div>
  <p class="petit">Le paiement automatique (sans code) arrivera quand APSA aura son compte marchand.</p>`);
  const maj = () => {
    const f = trouverFormule($("#f").value), mois = +$("#d").value, fam = !!($("#fam") && $("#fam").checked);
    $("#d").disabled = !(f.id === "essentiel" || f.id === "plus");
    const p = prixFormule(f, mois, fam); $("#tot").textContent = fc(p); $("#totu").textContent = "(" + usd(p) + ")"; $("#det").textContent = f.detail; return { f, mois, p };
  };
  ["#f", "#d", "#fam"].forEach(s => $(s) && ($(s).onchange = maj)); maj();
  $("#env").onclick = () => {
    const { f, mois, p } = maj(); const ref = $("#ref").value.trim(); if (!ref) return toast("Écris la référence de la transaction.");
    D.demandes.push({ id: uid("p"), compteId: e.id, ident: identifiant(e), nom: e.nom, formule: f.id, mois, montant: p, operateur: $("#op").value, reference: ref, date: Date.now(), statut: "envoyee" }); sauver();
    const txt = `Bonjour APSA, voici ma preuve de paiement Boyekoli.\nÉlève : ${e.nom}\nIdentifiant : ${identifiant(e)}\nFormule : ${f.nom}${(f.id === "essentiel" || f.id === "plus") ? " (" + mois + " mois)" : ""}\nMontant : ${fc(p)}\nOpérateur : ${$("#op").value}\nRéférence : ${ref}`;
    const url = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(txt);
    $("#wa").innerHTML = `<a class="btn orange" href="${url}" target="_blank" rel="noopener">Ouvrir WhatsApp et envoyer</a>`;
    try { window.open(url, "_blank", "noopener"); } catch (e) {}
  };
  $("#act").onclick = async () => { const r = await activerCode($("#code").value.trim(), e); toast(r.msg); if (r.ok) rendre(); };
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
    let code; do { code = codeEnfant(); } while (D.comptes.some(c => c.codeConnexion === code));
    D.comptes.push({ id: uid("c"), role: "eleve", nom, parentId: m.id, codeConnexion: code, niveau: $("#niv").value, option: $("#opt").value, pin: await sha("boyekoli|" + pin), cree: Date.now(), essaiFin: Date.now() + reglage("essaiJours") * 864e5 });
    sauver(); toast("Enfant inscrit. Code : " + code); rendre();
  };
  document.querySelectorAll("[data-as]").forEach(b => b.onclick = () => { D.session = b.dataset.as; sauver(); aller("#/eleve"); });
  document.querySelectorAll("[data-rap]").forEach(b => b.onclick = () => {
    const e = compte(b.dataset.rap); const sem = Date.now() - 7 * 864e5; const rs = D.resultats.filter(r => r.compteId === e.id && r.date > sem);
    const txt = `Boyekoli : rapport de la semaine pour ${e.nom}\n${rs.length} exercice(s) cette semaine.\n` + rs.map(r => `- ${r.titre} : ${r.score}/${r.total} (${dateJ(r.date)})`).join("\n");
    const url = "https://wa.me/?text=" + encodeURIComponent(txt);
    b.insertAdjacentHTML("afterend", ` <a class="btn petit orange" href="${url}" target="_blank" rel="noopener">Ouvrir WhatsApp</a>`);
    try { window.open(url, "_blank", "noopener"); } catch (e) {}
  });
};

/* ---------- Espace enseignant ---------- */
VUES["prof"] = () => {
  const m = moi(); if (!m || m.role !== "enseignant") return aller("#/");
  const mes = D.coursProfs.filter(c => c.profId === m.id); const dirs = D.directs.filter(d => d.profId === m.id);
  const st = { attente: `<span class="badge attente">vérification APSA en cours</span>`, valide: `<span class="badge ok">enseignant vérifié par APSA</span>`, refuse: `<span class="badge non">profil refusé</span>` }[m.statut || "attente"];
  const notes = mes.flatMap(c => c.notes || []); const moyN = notes.length ? (notes.reduce((a, n) => a + n.note, 0) / notes.length).toFixed(1).replace(".", ",") : null;
  V(`<h1>Bonjour ${esc(m.nom)}</h1><p>${st} ${moyN ? `<span class="badge">note moyenne ${moyN} / 5 (${notes.length} avis)</span>` : ""}</p>
  ${m.noteAdmin ? `<div class="carte orange">Message d'APSA : ${esc(m.noteAdmin)}</div>` : ""}
  <div class="carte"><h3>Mes cours</h3>${mes.map(c => `<div><a href="#/coursprof/${c.id}">${esc(c.titre)}</a> ${badgeStatut(c.statut)} <span class="petit">${esc(NIVEAUX[c.niveau])} · ${esc(c.matiere)}</span></div>`).join("") || "<p class='petit'>Aucun cours publié.</p>"}<a class="btn" href="#/prof/cours">Nouveau cours</a></div>
  <div class="carte"><h3>Mes cours en direct</h3>${dirs.map(d => `<div>${esc(d.titre)} · ${dateH(d.date)}</div>`).join("") || "<p class='petit'>Aucun.</p>"}
  <label>Titre</label><input id="dt"><label>Classe</label><select id="dn">${Object.entries(NIVEAUX).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
  <label>Matière</label><input id="dm"><label>Date et heure</label><input id="dd" type="datetime-local"><label>Lien de la salle (Google Meet, Jitsi, Zoom… commençant par https://)</label><input id="dl">
  <button class="btn" id="dadd">Programmer</button></div>
  <div class="carte"><h3>Mes gains</h3><p class="petit">${esc(reglage("offreLancementProfs"))} Les abonnements sont retenus sur les gains, jamais payés d'avance. ${reglage("partEnseignants")} % des abonnements Essentiel et Plus vont au fonds des enseignants, partagé selon l'usage des leçons ; sur une séance individuelle, l'enseignant garde ${reglage("partSeance")} %. Le calcul des gains et les versements Mobile Money arrivent avec le serveur partagé (étape 2).</p></div>
  <div class="carte"><h3>Mon profil</h3><p class="petit">${esc(m.profil.matieres)} · ${esc(m.profil.classes)} · ${esc(m.profil.ville)}<br>En ligne : ${fc(m.profil.tarifLigne || 0)} / h · À domicile : ${fc(m.profil.tarifDomicile || 0)} / h</p></div>`);
  $("#dadd").onclick = () => {
    const lien = $("#dl").value.trim(); if (!$("#dt").value || !$("#dd").value) return toast("Écris le titre, la date et l'heure.");
    if (lien && !/^https:\/\//.test(lien)) return toast("Le lien doit commencer par https://");
    D.directs.push({ id: uid("d"), profId: m.id, titre: $("#dt").value, niveau: $("#dn").value, matiere: $("#dm").value, date: new Date($("#dd").value).getTime(), lien }); sauver(); rendre();
  };
};
function badgeStatut(s) { return { attente: `<span class="badge attente">en attente de validation</span>`, valide: `<span class="badge ok">validé</span>`, refuse: `<span class="badge non">refusé</span>` }[s] || ""; }
VUES["prof/cours"] = () => {
  const m = moi(); if (!m || m.role !== "enseignant") return aller("#/");
  const qs = [];
  V(`<h1>Nouveau cours</h1><div class="carte">
  <label>Titre du cours</label><input id="t"><label>Classe</label><select id="n">${Object.entries(NIVEAUX).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
  <label>Option</label><select id="o">${Object.entries(OPTIONS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
  <label>Matière</label><input id="m"><label>Chapitre du programme officiel</label><input id="ch" placeholder="Ex. : module MSVT 6.12, la méiose">
  <label>Résumé du cours</label><textarea id="d"></textarea>
  <label>Fichiers (PDF, Word, audio, vidéo)</label><input id="f" type="file" multiple accept=".pdf,.doc,.docx,audio/*,video/*">
  <p class="petit">Conseil : vidéos courtes et légères (moins de 20 Mo) pour que les élèves puissent les télécharger.</p></div>
  <div class="carte"><h3>Exercices (questions à choix multiples)</h3><div id="lq"></div>
  <label>Question</label><input id="qq">${[0, 1, 2, 3, 4].map(i => `<label>Proposition ${i + 1}${i === 4 ? " (facultative)" : ""}</label><input id="qo${i}">`).join("")}
  <label>Numéro de la bonne réponse</label><input id="qb" type="number" min="1" max="5" value="1"><button class="btn second" id="qadd">Ajouter la question</button></div>
  <button class="btn" id="pub">Envoyer à APSA pour validation</button>`);
  const lq = () => $("#lq").innerHTML = qs.map((q, i) => `<div class="petit">${i + 1}. ${esc(q[0])} → ${esc(q[1][q[2]])}</div>`).join("");
  $("#qadd").onclick = () => {
    const opts = [0, 1, 2, 3, 4].map(i => $("#qo" + i).value.trim()).filter(Boolean); const b = +$("#qb").value - 1;
    if (!$("#qq").value.trim() || opts.length < 3 || b < 0 || b >= opts.length) return toast("Écris la question, au moins 3 propositions et le bon numéro.");
    qs.push([$("#qq").value.trim(), opts, b]); ["#qq", "#qo0", "#qo1", "#qo2", "#qo3", "#qo4"].forEach(s => $(s).value = ""); lq();
  };
  $("#pub").onclick = async () => {
    if (!$("#t").value.trim() || !$("#m").value.trim()) return toast("Écris le titre et la matière.");
    const fichiers = [];
    for (const f of $("#f").files) { const cle = uid("f"); await fichierMettre(cle, f); fichiers.push({ nom: f.name, type: f.type, taille: f.size, cle }); }
    D.coursProfs.push({ id: uid("k"), profId: m.id, titre: $("#t").value.trim(), niveau: $("#n").value, option: $("#o").value, matiere: $("#m").value.trim(), chapitre: $("#ch").value.trim(), description: $("#d").value.trim(), fichiers, qcm: qs, statut: "attente", cree: Date.now(), notes: [] });
    sauver(); toast("Cours envoyé à APSA pour validation."); aller("#/prof");
  };
};
VUES["coursprof"] = (id) => {
  const c = D.coursProfs.find(x => x.id === id); if (!c) return V("<p>Cours introuvable.</p>");
  const m = moi(); const p = compte(c.profId) || {};
  const peutVoir = c.statut === "valide" || (m && (m.id === c.profId || m.role === "admin"));
  if (!peutVoir) return V("<p>Ce cours attend la validation d'APSA.</p>");
  const acces = !m || m.role !== "eleve" ? !!m : actif(m);
  V(`<p><a href="#/cours">← Cours</a></p><h1>${esc(c.titre)}</h1><p>${badgeStatut(c.statut)} <span class="petit">${esc(NIVEAUX[c.niveau])} · ${esc(c.matiere)} · ${esc(c.chapitre)} · par ${esc(p.nom || "")}${p.statut === "valide" ? " (vérifié par APSA)" : ""}</span></p>
  <div class="carte"><p>${esc(c.description).replace(/\n/g, "<br>")}</p></div>
  <div class="carte"><h3>Fichiers</h3>${c.fichiers.map(f => `<div>${esc(f.nom)} <span class="petit">(${Math.round(f.taille / 1024)} Ko)</span> ${acces ? `<button class="btn petit second" data-f="${f.cle}" data-n="${esc(f.nom)}">Ouvrir</button>` : `<span class="petit">réservé aux abonnés</span>`}</div>`).join("") || "<p class='petit'>Aucun fichier.</p>"}<div id="lect"></div></div>
  ${c.qcm.length ? `<h2>Exercices</h2><div id="zq">${qcmHtml(c.qcm, "c", acces ? null : 2)}</div><button class="btn" id="val">Valider</button><div id="res"></div>` : ""}
  ${m && m.role === "eleve" ? `<div class="carte"><h3>Noter ce cours</h3>${[1, 2, 3, 4, 5].map(n => `<button class="btn petit second" data-note="${n}">${n} ★</button>`).join("")}</div>` : ""}`);
  document.querySelectorAll("[data-f]").forEach(b => b.onclick = async () => {
    const blob = await fichierLire(b.dataset.f); if (!blob) return toast("Fichier absent de ce téléphone.");
    const url = URL.createObjectURL(blob); const t = blob.type || "";
    $("#lect").innerHTML = t.startsWith("audio") ? `<audio controls src="${url}" style="width:100%"></audio>` : t.startsWith("video") ? `<video controls src="${url}" style="width:100%"></video>` : `<a class="btn" href="${url}" download="${esc(b.dataset.n)}">Télécharger ${esc(b.dataset.n)}</a>`;
  });
  if ($("#zq")) { const z = $("#zq"); brancherQcm(z); $("#val").onclick = async () => { const n = acces ? c.qcm.length : Math.min(2, c.qcm.length); const bons = corriger(z, c.qcm, n); $("#val").disabled = true; const r = await enregistrerResultat("cours", c.id, c.titre, bons, n); $("#res").innerHTML = `<div class="carte verte"><div class="score">${bons} / ${n}</div>${r ? `<a class="btn" href="#/fiche/${r.id}">Fiche de résultat</a>` : ""}</div>`; }; }
  document.querySelectorAll("[data-note]").forEach(b => b.onclick = () => { c.notes = (c.notes || []).filter(n => n.compteId !== m.id); c.notes.push({ compteId: m.id, note: +b.dataset.note, date: Date.now() }); sauver(); toast("Merci pour ta note."); });
};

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
    <p class="petit">Étape 1 : ces chiffres concernent ce téléphone. Avec le serveur partagé (étape 2), ils couvriront tous les utilisateurs.</p>`);
  } else if (onglet === "profs") {
    V(tete + (profs.map(p => `<div class="carte"><b>${esc(p.nom)}</b> ${{ attente: '<span class="badge attente">à vérifier</span>', valide: '<span class="badge ok">vérifié</span>', refuse: '<span class="badge non">refusé</span>' }[p.statut || "attente"]}<br>
      <span class="petit">${esc(p.tel)} · ${esc(p.profil.matieres)} · ${esc(p.profil.classes)} · ${esc(p.profil.ville)}<br>Diplômes : ${esc(p.profil.diplomes)}<br>Langues : ${esc(p.profil.langues)}</span>
      <label>Message à l'enseignant</label><input data-msg="${p.id}" value="${esc(p.noteAdmin || "")}">
      <button class="btn petit" data-v="${p.id}">Valider</button> <button class="btn petit rouge" data-r="${p.id}">Refuser</button></div>`).join("") || "<p>Aucun enseignant inscrit sur ce téléphone.</p>")
      + `<div class="carte petit">À vérifier avant de valider : pièce d'identité, diplômes, test écrit dans la matière et leçon de démonstration de 10 minutes.</div>`);
    const st = (id, s) => { const p = compte(id); p.statut = s; p.noteAdmin = document.querySelector(`[data-msg="${id}"]`).value; sauver(); rendre(); };
    document.querySelectorAll("[data-v]").forEach(b => b.onclick = () => st(b.dataset.v, "valide"));
    document.querySelectorAll("[data-r]").forEach(b => b.onclick = () => st(b.dataset.r, "refuse"));
  } else if (onglet === "coursa") {
    V(tete + `<h2>Cours des enseignants</h2>` + (D.coursProfs.map(c => `<div class="carte"><a href="#/coursprof/${c.id}">${esc(c.titre)}</a> ${badgeStatut(c.statut)}<br><span class="petit">${esc((compte(c.profId) || {}).nom || "")} · ${esc(NIVEAUX[c.niveau])} · ${esc(c.matiere)} · ${c.fichiers.length} fichier(s) · ${c.qcm.length} question(s)</span><br>
      <button class="btn petit" data-cv="${c.id}">Valider</button> <button class="btn petit rouge" data-cr="${c.id}">Refuser</button></div>`).join("") || "<p>Aucun cours envoyé.</p>")
      + `<h2>Leçons provisoires APSA</h2><div class="carte">${LECONS.map(l => `<div><a href="#/lecon/${l.id}">${esc(l.titre)}</a> <span class="petit">${esc(NIVEAUX[l.niveau])}</span> <span class="badge attente">en attente de validation par des enseignants</span></div>`).join("")}</div>`);
    document.querySelectorAll("[data-cv]").forEach(b => b.onclick = () => { D.coursProfs.find(c => c.id === b.dataset.cv).statut = "valide"; sauver(); rendre(); });
    document.querySelectorAll("[data-cr]").forEach(b => b.onclick = () => { D.coursProfs.find(c => c.id === b.dataset.cr).statut = "refuse"; sauver(); rendre(); });
  } else if (onglet === "paiements") {
    V(tete + `<p class="petit">Vérifie chaque paiement dans ton relevé Airtel Money avant de créer un code. Les preuves arrivent surtout par WhatsApp ; celles de ce téléphone sont listées ici.</p>` + (D.demandes.slice().reverse().map(d => `<div class="carte"><b>${esc(d.nom)}</b> (${esc(d.ident)}) · ${esc((trouverFormule(d.formule) || {}).nom || d.formule)} · ${fc(d.montant)}<br><span class="petit">${esc(d.operateur)} · réf. ${esc(d.reference)} · ${dateH(d.date)} · ${esc(d.statut)}</span><br><a class="btn petit" href="#/admin/codes/${encodeURIComponent(d.ident)}/${d.formule}/${d.mois || 1}">Créer le code</a></div>`).join("") || "<p>Aucune demande sur ce téléphone.</p>"));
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
    if ($("#fk")) $("#fk").onchange = async () => { try { const j = JSON.parse(await $("#fk").files[0].text()); const jwk = j.jwk || j; await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]); localStorage.setItem(CLE_ADMIN, JSON.stringify(jwk)); toast("Clé chargée."); rendre(); } catch (e) { toast("Fichier de clé non valide."); } };
    if ($("#oub")) $("#oub").onclick = () => { localStorage.removeItem(CLE_ADMIN); rendre(); };
    if ($("#nk")) $("#nk").onclick = async () => {
      const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
      const priv = await crypto.subtle.exportKey("jwk", k.privateKey); const pub = await crypto.subtle.exportKey("jwk", k.publicKey);
      localStorage.setItem(CLE_ADMIN, JSON.stringify(priv));
      const pubTxt = JSON.stringify({ kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y });
      const fichier = URL.createObjectURL(new Blob([JSON.stringify({ usage: "Boyekoli APSA : clé privée qui signe les codes d'activation. À garder secrète.", jwk: priv }, null, 1)], { type: "application/json" }));
      $("#pk").innerHTML = `<p><b>Clé créée et gardée sur ce téléphone.</b></p>
        <a class="btn" href="${fichier}" download="cle-privee-boyekoli-APSA.json">Télécharger la copie de secours (secrète)</a>
        <p class="petit">Clé publique à envoyer pour la mise à jour de Boyekoli (elle n'est pas secrète) :</p><p class="code">${esc(pubTxt)}</p><button class="btn second" id="cpk">Copier la clé publique</button>
        <p class="petit">Les codes créés avec cette clé marchent déjà sur ce téléphone. Sur les autres téléphones, ils marcheront quand la clé publique aura été ajoutée à Boyekoli.</p>`;
      $("#cpk").onclick = () => navigator.clipboard.writeText(pubTxt).then(() => toast("Clé publique copiée."));
    };
    $("#gen").onclick = async () => {
      const ident = $("#ci").value.trim().toUpperCase().startsWith("E-") ? $("#ci").value.trim().toUpperCase() : chiffres($("#ci").value);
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
    <p class="petit">Étape 1 : ces tarifs changent sur ce téléphone. Pour tous les utilisateurs, ils se règlent dans config.js (ou par le serveur à l'étape 2).</p></div>`);
    $("#sv").onclick = () => {
      D.reglages.formulesEleve = fe.map((f, i) => Object.assign({}, f, { prix: +document.querySelector(`[data-fe="${i}"]`).value || f.prix }));
      D.reglages.formulesEnseignant = fp.map((f, i) => Object.assign({}, f, { prix: +document.querySelector(`[data-fp="${i}"]`).value || f.prix }));
      D.reglages.remiseFamille = +$("#rf").value; D.reglages.essaiJours = +$("#ej").value; D.reglages.tauxDollar = +$("#tx").value || C.tauxDollar; sauver(); toast("Tarifs enregistrés.");
    };
    $("#rz").onclick = () => { D.reglages = {}; sauver(); rendre(); };
  } else if (onglet === "admins") {
    const ads = D.comptes.filter(c => c.role === "admin" && c.ident);
    V(tete + `<div class="carte"><h3>Administrateurs de ce téléphone</h3>${ads.map(a => `<div>${esc(a.nom)} · <b>${esc(a.ident)}</b> ${a.principal ? '<span class="badge ok">principal</span>' : ""} ${a.aChanger ? '<span class="badge attente">mot de passe provisoire</span>' : ""}
      ${a.id !== m.id ? `<button class="btn petit second" data-raz="${a.id}">Mot de passe provisoire</button>${a.principal ? "" : ` <button class="btn petit rouge" data-sup="${a.id}">Retirer</button>`}` : '<span class="petit">(toi)</span>'}</div>`).join("")}</div>
    <div class="carte verte"><h3>Ajouter un administrateur</h3><label>Nom</label><input id="nn"><label>Identifiant</label><input id="ni" autocapitalize="none">
    <label>Mot de passe provisoire (au moins 8 caractères), à lui donner de vive voix</label><input id="np" type="password" autocomplete="new-password">
    <button class="btn" id="add">Ajouter</button><p class="petit">À sa première connexion, il choisira son propre mot de passe. Étape 1 : un administrateur ajouté ici entre seulement sur ce téléphone ; les comptes partagés arrivent à l'étape 2.</p><div id="raz"></div></div>`);
    $("#add").onclick = async () => {
      const nom = $("#nn").value.trim(), ident = $("#ni").value.trim().toLowerCase(), mdp = $("#np").value;
      if (!nom || ident.length < 3 || mdp.length < 8) return toast("Nom, identifiant (3 caractères) et mot de passe provisoire (8 caractères).");
      if (ads.some(a => a.ident === ident)) return toast("Cet identifiant existe déjà.");
      D.comptes.push({ id: uid("c"), role: "admin", nom, ident, pin: await sha("boyekoli-admin|" + ident + "|" + mdp), aChanger: true, cree: Date.now() }); sauver(); toast("Administrateur ajouté."); rendre();
    };
    document.querySelectorAll("[data-sup]").forEach(b => b.onclick = () => { D.comptes = D.comptes.filter(c => c.id !== b.dataset.sup); sauver(); rendre(); });
    document.querySelectorAll("[data-raz]").forEach(b => b.onclick = () => {
      const a = compte(b.dataset.raz);
      $("#raz").innerHTML = `<label>Nouveau mot de passe provisoire pour ${esc(a.ident)}</label><input id="rp" type="password" autocomplete="new-password"><button class="btn petit" id="rok">Enregistrer</button>`;
      $("#rok").onclick = async () => { const mdp = $("#rp").value; if (mdp.length < 8) return toast("Au moins 8 caractères."); a.pin = await sha("boyekoli-admin|" + a.ident + "|" + mdp); a.aChanger = true; sauver(); toast("Mot de passe provisoire enregistré."); rendre(); };
    });
  } else if (onglet === "donnees") {
    V(tete + `<div class="carte"><h3>Sauvegarde</h3><p class="petit">Enregistre toutes les données de ce téléphone (comptes, résultats, cours, demandes) dans un fichier. Les fichiers PDF, audio et vidéo des enseignants ne sont pas inclus.</p>
    <button class="btn" id="ex">Télécharger la sauvegarde</button><label>Restaurer une sauvegarde</label><input type="file" id="im" accept=".json"></div>`);
    $("#ex").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(D, null, 1)], { type: "application/json" })); a.download = "boyekoli-sauvegarde-" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); };
    $("#im").onchange = async () => { try { const j = JSON.parse(await $("#im").files[0].text()); let okr = true; try { okr = confirm("Remplacer les données de ce téléphone par cette sauvegarde ?"); } catch (e) {} if (okr === false) return; D = Object.assign(vide(), j); sauver(); toast("Sauvegarde restaurée."); rendre(); } catch (e) { toast("Fichier non valide."); } };
  }
};

/* ---------- Guide d'utilisation ---------- */
VUES["guide"] = () => {
  V(`<div class="carte"><div class="entete-doc"><img src="logo-apsa.png" alt="APSA — Actions pour la Promotion de la Santé en Afrique"><h1 style="margin:6px 0">Boyekoli · Guide d'utilisation</h1>
  <div class="coord">Tél. et WhatsApp : ${esc(C.telephone)} · ${esc(C.email)}<br>Sites : ${C.sites.map(esc).join(" · ")}<br>${esc(C.adresse)}</div></div></div>
  <div class="carte"><h3>À quoi sert Boyekoli ?</h3><p>Boyekoli aide les élèves de la 6e primaire et de la dernière année des humanités à réviser : leçons alignées sur les programmes officiels, exercices corrigés, examens blancs de l'ENAFEP et de l'Examen d'État, et cours d'enseignants vérifiés par APSA.</p></div>
  <div class="carte"><h3>Élève</h3><ol><li>Crée ton compte (ou demande à ton parent de t'inscrire), choisis ta classe et ton option.</li><li>Ouvre « Mon programme de la semaine » et lis la leçon.</li><li>Fais les 10 questions, appuie sur « Valider », regarde la correction.</li><li>Passe un examen blanc chronométré, puis imprime ta fiche de résultat.</li></ol></div>
  <div class="carte"><h3>Parent</h3><ol><li>Crée ton compte avec ton numéro de téléphone.</li><li>Inscris chaque enfant : il reçoit un code de connexion E-….</li><li>Paie l'abonnement par Airtel Money, envoie la preuve à APSA par WhatsApp et colle le code d'activation reçu.</li><li>Suis les notes de chaque enfant et partage son rapport de la semaine.</li></ol></div>
  <div class="carte"><h3>Enseignant</h3><ol><li>Crée ton compte avec tes matières, classes, diplômes et tarifs.</li><li>APSA vérifie ton profil (identité, diplômes, leçon de démonstration).</li><li>Publie tes cours (PDF, Word, audio, vidéo) et tes exercices : APSA les valide avant publication.</li><li>Programme tes cours en direct avec un lien Google Meet, Jitsi ou Zoom.</li></ol></div>
  <div class="carte"><h3>Administrateur APSA</h3><ol><li>Sur l'accueil, appuie sur « Espace administrateur ».</li><li>La première fois, crée le compte administrateur : ton nom, un identifiant et un mot de passe que tu choisis.</li><li>Ensuite, entre avec cet identifiant et ce mot de passe. Dans « Administrateurs », tu peux ajouter d'autres administrateurs avec un mot de passe provisoire.</li></ol></div>
  <div class="carte"><h3>Installer Boyekoli sur le téléphone</h3><p>Dans Chrome, ouvre le menu ⋮ puis « Ajouter à l'écran d'accueil ». Les leçons déjà ouvertes restent disponibles sans internet.</p></div>
  <div class="carte"><h3>Bon à savoir</h3><ul><li>Les 12 leçons actuelles sont <b>provisoires</b> : écrites par APSA, elles attendent la validation d'enseignants de carrière.</li><li>Étape 1 : les comptes et résultats restent sur le téléphone utilisé. Le partage entre téléphones arrive à l'étape 2.</li></ul>
  <p><a class="btn second" href="guide/Guide-utilisation-Boyekoli.pdf" download>Guide en PDF</a> <a class="btn second" href="guide/Guide-utilisation-Boyekoli.docx" download>Guide en Word</a> <button class="btn second" onclick="window.print()">Imprimer</button></p></div>`);
};

/* ---------- Démarrage ---------- */
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
rendre();
