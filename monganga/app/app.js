/* Monganga — application d'aide à la consultation médicale (PROTOTYPE), créée par APSA.
   Deux versions dans la même application :
   - Patient : tri et orientation, pistes expliquées, examens suggérés, lecture des résultats,
     résumé pour un soignant. Jamais d'ordonnance sans médecin.
   - Soignant : aide à la décision, traitement et posologie calculés, que le soignant accepte
     ou refuse ; filet de sécurité vert / jaune / rouge ; ordonnance et lettre de référence.
   Les dossiers sont chiffrés sur le téléphone (AES-GCM, clé tirée du code secret par PBKDF2).
   Rien n'est envoyé sur internet. */
"use strict";
const B = window.MG_BASE;
const CLE_COFFRE = "monganga-coffre-v1";
const CLE_VU = "monganga-avertissement-vu";
let S = null;            // données déchiffrées en mémoire
let CLE = null;          // clé AES en mémoire
let ANONYME = false;     // mode sans enregistrement
let C = null;            // consultation en cours
let ESSAIS = 0;
let VU = false;
let DERNIERE_ACTIVITE = Date.now();

/* ---------- Outils ---------- */
const $ = s => document.querySelector(s);
function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function uid(p) { return (p || "") + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function maintenant() { return new Date().toISOString(); }
function dateHeure(iso) { const d = new Date(iso); const z = n => String(n).padStart(2, "0"); return z(d.getDate()) + "/" + z(d.getMonth() + 1) + "/" + d.getFullYear() + " à " + z(d.getHours()) + ":" + z(d.getMinutes()) + ":" + z(d.getSeconds()); }
function dateCourte(iso) { const d = new Date(iso); const z = n => String(n).padStart(2, "0"); return z(d.getDate()) + "/" + z(d.getMonth() + 1) + "/" + d.getFullYear(); }
function toast(m) { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); }
const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
/* Boîte de dialogue dans la page (remplace alert, confirm et prompt, bloqués dans certains cadres) */
function demander(titre, o) {
  o = o || {};
  return new Promise(res => {
    const d = document.createElement("div"); d.className = "voile";
    d.innerHTML = `<div class="modale"><p><b>${esc(titre)}</b></p>${o.texte ? `<p>${esc(o.texte)}</p>` : ""}${typeof o.champ === "string" ? `<label>${esc(o.champ)}</label>` : ""}${o.champ ? `<input id="dm_v" type="${o.type || "text"}" ${o.type === "password" ? 'inputmode="numeric" maxlength="8"' : ""} placeholder="${esc(o.indice || "")}">` : ""}${o.champ2 ? `<label>${esc(o.champ2)}</label>${o.type2 === "text" ? `<input id="dm_v2" type="text">` : `<input id="dm_v2" type="password" inputmode="numeric" maxlength="8">`}` : ""}<button class="btn ${o.danger ? "rouge" : ""}" id="dm_ok">${esc(o.ok || "OK")}</button> ${o.seulOk ? "" : `<button class="btn second" id="dm_no">Annuler</button>`}</div>`;
    document.body.appendChild(d);
    d.querySelector("#dm_ok").onclick = () => { const v = o.champ ? d.querySelector("#dm_v").value : true, v2 = o.champ2 ? d.querySelector("#dm_v2").value : null; d.remove(); res(o.champ2 ? [v, v2] : v); };
    if (!o.seulOk) d.querySelector("#dm_no").onclick = () => { d.remove(); res(null); };
  });
}
function pro() { return S && S.reglages.mode === "pro"; }
function num(v) { const n = parseFloat(String(v == null ? "" : v).replace(",", ".")); return isNaN(n) ? null : n; }
function journal(a) { if (C) { C.journal = C.journal || []; C.journal.push({ t: maintenant(), a }); } }

/* ---------- Langues ---------- */
const T = k => window.MG_T(k);
function L() { return window.MG_LANG[window.MG_LANGUE] || window.MG_LANG.fr; }
function qTexte(k) { return (L().F && L().F[k]) || B.F[k].q; }
function dangerTexte(id, fr) { return (L().dangers && L().dangers[id]) || fr; }
function motifNom(m) { return (L().motifs && L().motifs[m.id]) || m.nom; }
function urgTexte(n) { const u = L().urg && L().urg[n]; return u ? { nom: u[0], patient: u[1] } : { nom: B.URGENCES[n].nom, patient: B.URGENCES[n].patient }; }
function dire(texte, code) {
  if (!window.speechSynthesis) return;
  const lg = (window.MG_LANG[code || window.MG_LANGUE] || {}).voix || "fr-FR";
  const voix = speechSynthesis.getVoices(), ok = voix.some(v => v.lang && v.lang.toLowerCase().startsWith(lg.slice(0, 2)));
  const u = new SpeechSynthesisUtterance(texte); u.lang = ok ? lg : "fr-FR"; speechSynthesis.cancel(); speechSynthesis.speak(u);
}
const ICONES = { fievre: "🌡️", resp: "🫁", orl: "👂", diarrhee: "🚽", ventre: "🤢", tete: "🤕", poitrine: "❤️", uro: "🚻", peau: "🩹", yeux: "👁️", fatigue: "😩", articulations: "🦴", convulsions: "⚡", grossesse: "🤰", humeur: "😔" };

/* ---------- Coffre chiffré ---------- */
const enc = new TextEncoder(), dec = new TextDecoder();
function b64(buf) { let s = ""; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
function deb64(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
async function deriver(pin, sel) {
  const base = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: sel, iterations: 150000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
function videS() { return { version: 1, reglages: { mode: "patient", langue: "fr", soignant: "", profession: "", ordre: "", structure: "", adresse: "", telStructure: "", ville: "", urgence: "", declarePro: false }, profils: [], consultations: [] }; }
let ENREG = null;
function sauver() {
  if (ANONYME || !CLE) return;
  clearTimeout(ENREG);
  ENREG = setTimeout(async () => {
    try {
      const c = JSON.parse(LS.get(CLE_COFFRE));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, CLE, enc.encode(JSON.stringify(S)));
      if (!LS.set(CLE_COFFRE, JSON.stringify({ v: 1, sel: c.sel, iv: b64(iv), ct: b64(ct) }))) throw new Error();
    } catch (e) { toast("Enregistrement impossible : la mémoire du téléphone est peut-être pleine (photos ?)."); }
  }, 300);
}
async function creerCoffre(pin) {
  const sel = crypto.getRandomValues(new Uint8Array(16));
  CLE = await deriver(pin, sel); S = videS();
  if (!LS.set(CLE_COFFRE, JSON.stringify({ v: 1, sel: b64(sel), iv: "", ct: "" }))) toast("Ce navigateur ne permet pas d'enregistrer : utilisez le mode anonyme ou ouvrez Monganga à son adresse.");
  sauver();
}
async function ouvrirCoffre(pin) {
  const c = JSON.parse(LS.get(CLE_COFFRE));
  const cle = await deriver(pin, deb64(c.sel));
  if (!c.ct) { CLE = cle; S = videS(); return true; }
  try {
    const clair = await crypto.subtle.decrypt({ name: "AES-GCM", iv: deb64(c.iv) }, cle, deb64(c.ct));
    S = Object.assign(videS(), JSON.parse(dec.decode(clair))); S.reglages = Object.assign(videS().reglages, S.reglages); CLE = cle; return true;
  } catch (e) { return false; }
}
function verrouiller() { S = null; CLE = null; C = null; ANONYME = false; location.hash = ""; rendre(); }
setInterval(() => { if (S && !ANONYME && Date.now() - DERNIERE_ACTIVITE > 10 * 60 * 1000) { verrouiller(); toast("Monganga s'est verrouillée après 10 minutes sans activité."); } }, 30000);
["click", "keydown", "touchstart"].forEach(ev => document.addEventListener(ev, () => { DERNIERE_ACTIVITE = Date.now(); }, { passive: true }));

/* ---------- Écran de déverrouillage ---------- */
function ecranCode() {
  const existe = !!LS.get(CLE_COFFRE);
  if (!window.crypto || !crypto.subtle) return `<div class="carte orange"><b>Ce navigateur ne permet pas le chiffrement.</b><p>Ouvrez Monganga avec Chrome à jour, à une adresse qui commence par https.</p></div>`;
  return `<div class="carte" style="max-width:440px;margin:20px auto">
    <h1>${existe ? "Ouvrir Monganga" : "Bienvenue dans Monganga"}</h1>
    <p class="petit">${existe ? "Entrez votre code secret pour ouvrir vos dossiers. Ils sont chiffrés sur ce téléphone." : "Choisissez un code secret de 4 à 8 chiffres. Il chiffre vos dossiers de santé sur ce téléphone. Personne ne peut le retrouver : si vous l'oubliez, les dossiers sont perdus."}</p>
    <label>Code secret</label><input id="pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8">
    ${existe ? "" : `<label>Confirmer le code</label><input id="pin2" type="password" inputmode="numeric" autocomplete="off" maxlength="8">`}
    <button class="btn" onclick="App.code(${existe})">${existe ? "Ouvrir" : "Créer mes dossiers chiffrés"}</button>
    <hr><p class="petit">Pour un simple essai, sans rien garder sur le téléphone :</p>
    <button class="btn second" onclick="App.anonyme()">Essayer sans enregistrer (mode anonyme)</button>
    ${existe ? `<p class="petit" style="margin-top:14px">Code oublié ? <a href="#" onclick="App.effacerTout(true);return false">Effacer toutes les données de ce téléphone</a></p>` : ""}
  </div>`;
}

/* ---------- Avertissement ---------- */
function modaleAvertissement() {
  if (LS.get(CLE_VU) || VU) return "";
  return `<div class="voile"><div class="modale">
    <h2>Avant de commencer</h2>
    <p><b>Monganga est un prototype en essai.</b> Elle n'a pas encore les autorisations des autorités sanitaires de la RD Congo.</p>
    <p><b>Elle ne remplace pas un médecin ni un infirmier.</b> Elle propose des pistes et une orientation ; seul un soignant peut poser un diagnostic et prescrire.</p>
    <p><b>En cas d'urgence,</b> allez tout de suite au centre de santé ou à l'hôpital le plus proche.</p>
    <p class="petit">Le contenu médical est provisoire et doit être validé par le comité scientifique d'APSA.</p>
    <button class="btn" onclick="App.vu()">J'ai compris</button>
  </div></div>`;
}

/* ---------- Profils et âge ---------- */
function ageMois(p) { if (!p) return 360; if (p.naissance) { const d = new Date(p.naissance), n = new Date(); return Math.max(0, (n.getFullYear() - d.getFullYear()) * 12 + n.getMonth() - d.getMonth() - (n.getDate() < d.getDate() ? 1 : 0)); } return (num(p.ans) || 0) * 12 + (num(p.mois) || 0); }
function ageTexte(p) { const m = ageMois(p); if (m < 24) return m + " mois"; return Math.floor(m / 12) + " ans"; }
function profil(id) { return S.profils.find(p => p.id === id) || null; }
function ctxPatient(p) { return { poids: num((C && C.vitaux && C.vitaux.poids) || p.poids), ageMois: ageMois(p), enceinte: !!p.enceinte, sexe: p.sexe }; }

/* ---------- Silhouette du corps ---------- */
const GEO = {
  face: [
    ["tete", "e", 100, 38, 24, 30], ["gorge", "r", 90, 68, 20, 16],
    ["epaule_d", "e", 58, 94, 13, 10], ["epaule_g", "e", 142, 94, 13, 10],
    ["poitrine_d", "r", 66, 86, 23, 56], ["poitrine_c", "r", 89, 86, 22, 56], ["poitrine_g", "r", 111, 86, 23, 56],
    ["hypocondre_d", "r", 66, 142, 23, 30], ["epigastre", "r", 89, 142, 22, 30], ["hypocondre_g", "r", 111, 142, 23, 30],
    ["flanc_d", "r", 66, 172, 23, 30], ["ombilic", "r", 89, 172, 22, 30], ["flanc_g", "r", 111, 172, 23, 30],
    ["fid", "r", 66, 202, 23, 30], ["hypogastre", "r", 89, 202, 22, 30], ["fig", "r", 111, 202, 23, 30],
    ["genital", "r", 86, 232, 28, 22],
    ["bras_d", "r", 42, 104, 18, 58], ["coude_d", "e", 50, 168, 10, 8], ["avantbras_d", "r", 38, 176, 18, 54], ["main_d", "e", 46, 244, 11, 13],
    ["bras_g", "r", 140, 104, 18, 58], ["coude_g", "e", 150, 168, 10, 8], ["avantbras_g", "r", 144, 176, 18, 54], ["main_g", "e", 154, 244, 11, 13],
    ["cuisse_d", "r", 68, 254, 30, 82], ["genou_d", "e", 83, 344, 14, 10], ["jambe_d", "r", 72, 354, 22, 58], ["pied_d", "e", 83, 422, 15, 9],
    ["cuisse_g", "r", 102, 254, 30, 82], ["genou_g", "e", 117, 344, 14, 10], ["jambe_g", "r", 106, 354, 22, 58], ["pied_g", "e", 117, 422, 15, 9]
  ],
  dos: [
    ["tete", "e", 100, 38, 24, 30], ["nuque", "r", 90, 68, 20, 16],
    ["epaule_g", "e", 58, 94, 13, 10], ["epaule_d", "e", 142, 94, 13, 10],
    ["dos_haut_g", "r", 66, 86, 34, 64], ["dos_haut_d", "r", 100, 86, 34, 64],
    ["lombe_g", "r", 66, 150, 34, 45], ["lombe_d", "r", 100, 150, 34, 45], ["sacrum", "r", 66, 195, 68, 37],
    ["fesse_g", "r", 66, 232, 34, 26], ["fesse_d", "r", 100, 232, 34, 26],
    ["bras_g", "r", 42, 104, 18, 58], ["coude_g", "e", 50, 168, 10, 8], ["avantbras_g", "r", 38, 176, 18, 54], ["main_g", "e", 46, 244, 11, 13],
    ["bras_d", "r", 140, 104, 18, 58], ["coude_d", "e", 150, 168, 10, 8], ["avantbras_d", "r", 144, 176, 18, 54], ["main_d", "e", 154, 244, 11, 13],
    ["cuisse_g", "r", 68, 258, 30, 78], ["genou_g", "e", 83, 344, 14, 10], ["jambe_g", "r", 72, 354, 22, 58], ["pied_g", "e", 83, 422, 15, 9],
    ["cuisse_d", "r", 102, 258, 30, 78], ["genou_d", "e", 117, 344, 14, 10], ["jambe_d", "r", 106, 354, 22, 58], ["pied_d", "e", 117, 422, 15, 9]
  ],
  visage: [
    ["front", "e", 100, 48, 50, 22], ["tempe_d", "e", 42, 86, 14, 20], ["tempe_g", "e", 158, 86, 14, 20],
    ["oeil_d", "e", 72, 94, 17, 10], ["oeil_g", "e", 128, 94, 17, 10], ["oreille_d", "e", 22, 112, 10, 22], ["oreille_g", "e", 178, 112, 10, 22],
    ["nez", "e", 100, 120, 12, 18], ["bouche", "e", 100, 156, 25, 10], ["machoire", "e", 100, 183, 42, 9], ["gorge", "r", 80, 198, 40, 20]
  ],
  ventre: [
    ["hypocondre_d", "r", 0, 0, 100, 100], ["epigastre", "r", 100, 0, 100, 100], ["hypocondre_g", "r", 200, 0, 100, 100],
    ["flanc_d", "r", 0, 100, 100, 100], ["ombilic", "r", 100, 100, 100, 100], ["flanc_g", "r", 200, 100, 100, 100],
    ["fid", "r", 0, 200, 100, 100], ["hypogastre", "r", 100, 200, 100, 100], ["fig", "r", 200, 200, 100, 100]
  ]
};
function couleurIntensite(i) { if (i == null) return null; return i >= 7 ? "#d63c2f" : i >= 4 ? "#f08c2e" : "#f2c94c"; }
function svgCorps(vue, douleurs, cliquable, taille) {
  const dz = {}; (douleurs || []).forEach(d => { dz[d.zone] = d; });
  const vb = vue === "visage" ? "0 0 200 220" : vue === "ventre" ? "0 0 300 300" : "0 0 200 440";
  let s = `<svg viewBox="${vb}" class="corps" style="max-width:${taille || 300}px" role="img" aria-label="Silhouette du corps">`;
  if (vue === "visage") s += `<ellipse cx="100" cy="112" rx="72" ry="92" fill="#fbefe4" stroke="#c9a88a"/>`;
  if (vue === "face" || vue === "dos") s += `<path d="M76 84 Q100 74 124 84 L136 86 L136 256 L64 256 L64 86 Z" fill="#fbefe4" stroke="none"/>`;
  for (const [id, t, a, b, c, d] of GEO[vue]) {
    const fill = couleurIntensite(dz[id] && dz[id].intensite) || (vue === "ventre" ? "#fdf6ee" : "#f6e3d1");
    const attrs = `data-zone="${id}" fill="${fill}" stroke="#8a6a50" stroke-width="${vue === "ventre" ? 2 : 1}" class="${cliquable ? "zone" : ""}"${cliquable ? ` onclick="App.zone('${id}','${vue}')"` : ""}`;
    s += t === "e" ? `<ellipse cx="${a}" cy="${b}" rx="${c}" ry="${d}" ${attrs}><title>${esc(B.ZONES[id].nom)}</title></ellipse>` : `<rect x="${a}" y="${b}" width="${c}" height="${d}" rx="${vue === "ventre" ? 6 : 5}" ${attrs}><title>${esc(B.ZONES[id].nom)}</title></rect>`;
    if (vue === "ventre") { const z = B.ZONES[id]; s += `<text x="${a + 50}" y="${b + 45}" text-anchor="middle" font-size="12" pointer-events="none" fill="#3a2a1d">${esc(z.nom.length > 22 ? z.nom.slice(0, 22) + "…" : z.nom)}</text><text x="${a + 50}" y="${b + 63}" text-anchor="middle" font-size="10" pointer-events="none" fill="#7a5a40">${esc(z.med)}</text>`; }
  }
  if (vue === "face") s += `<text x="20" y="300" font-size="11" fill="#5b6470">Droite</text><text x="150" y="300" font-size="11" fill="#5b6470">Gauche</text>`;
  if (vue === "dos") s += `<text x="20" y="300" font-size="11" fill="#5b6470">Gauche</text><text x="150" y="300" font-size="11" fill="#5b6470">Droite</text>`;
  return s + "</svg>";
}

/* ---------- Moteur médical ---------- */
function constats(c, p) {
  const f = new Set(), m = ageMois(p), v = c.vitaux || {};
  Object.entries(c.reponses || {}).forEach(([k, r]) => { if (r === "oui") f.add(k); });
  (c.douleurs || []).forEach(d => {
    (B.ZONES[d.zone].f || []).forEach(x => f.add(x));
    if (d.zone.startsWith("poitrine") && d.type === "Serrement ou pression") f.add("douleur_thoracique_serrement");
    if (d.zone.startsWith("poitrine") && ["bras_g", "machoire", "epaule_g", "avantbras_g"].includes(d.irradiation)) f.add("douleur_bras_gauche");
    if (["ombilic", "epigastre"].includes(d.zone) && d.irradiation === "fid") { f.add("douleur_migration"); f.add("douleur_fid"); }
    const loc = d.locaux || [];
    if (loc.includes("Rougeur") && (loc.includes("Chaleur") || loc.includes("Gonflement"))) f.add("rougeur_chaude_gonflee");
    if (loc.includes("Plaie")) f.add("plaie");
    if (loc.includes("Démangeaison")) f.add("demangeaisons");
  });
  const t = num(v.temp); if (t != null) { if (t >= 37.5) f.add("fievre"); if (t >= 39) f.add("fievre_elevee"); if (t < 35.5) f.add("hypothermie"); }
  if (B.respRapide(m, num(v.fr))) f.add("resp_rapide");
  const sat = num(v.spo2); if (sat != null && sat < 90) f.add("spo2_bas");
  const sy = num(v.tas), di = num(v.tad); if ((sy && sy >= 140) || (di && di >= 90)) f.add("ta_elevee"); if ((sy && sy >= 180) || (di && di >= 110)) f.add("ta_tres_elevee");
  const g = glycemie(c); if (g != null) { if (g < 0.7) f.add("hypoglycemie"); if (g >= (v.ajeun ? 1.26 : 2.0)) f.add("hyperglycemie"); }
  const pb = num(v.pb); if (pb != null && m >= 6 && m < 60) { if (pb < 115) f.add("pb_rouge"); else if (pb < 125) f.add("pb_jaune"); }
  if (v.tirage || (c.dangers || []).includes("e_tirage")) f.add("tirage");
  if (v.stridor || (c.dangers || []).includes("e_stridor")) f.add("stridor");
  if (p.enceinte) f.add("enceinte");
  (p.antecedents || []).forEach(a => { const map = { drepanocytose: "drepano_connu", asthme: "asthme_antecedent", vih: "vih_connu", epilepsie: "convulsions_recurrentes" }; if (map[a]) f.add(map[a]); });
  return f;
}
function glycemie(c) {
  const r = c.resultats && c.resultats.glycemie; const v = c.vitaux || {};
  let g = num(r != null ? r : v.glyc); if (g == null) return null;
  if ((r != null ? c.unitesGlyc : v.unite) === "mmol") g = g / 5.55;
  return g;
}
function effetsResultats(c, p) {
  const e = {}, r = c.resultats || {}, add = (id, x) => { e[id] = (e[id] || 0) + x; };
  for (const [id, val] of Object.entries(r)) {
    const ex = B.EXAMENS[id]; if (!ex || val === "" || val == null) continue;
    if (ex.type === "choix" && ex.effets[val]) Object.entries(ex.effets[val]).forEach(([m, x]) => add(m, x));
  }
  const hb = num(r.hb); if (hb != null) { const s = B.seuilHb(Object.assign({ ageMois: ageMois(p) }, p)); if (hb < 7) add("anemie", 6); else if (hb < s) add("anemie", 3); else add("anemie", -4); }
  const gb = num(r.gb); if (gb != null && gb > 12000) ["pneumonie", "pneumonie_grave", "appendicite", "meningite", "pyelonephrite", "infection_peau"].forEach(m => add(m, 1));
  const crp = num(r.crp);
  if (crp != null) { const bact = ["pneumonie", "pneumonie_grave", "pyelonephrite", "appendicite", "meningite", "infection_peau", "otite"];
    if (crp >= 80) { bact.forEach(m => add(m, 2)); add("rhume", -1); } else if (crp >= 40) bact.forEach(m => add(m, 1)); else if (crp < 10) { add("rhume", 1); add("pneumonie", -2); add("pyelonephrite", -1); } }
  const g = glycemie(c); if (r.glycemie != null && g != null && g >= 2.0) add("diabete", 3);
  const bu = r.bandelette || []; if (Array.isArray(bu)) {
    if (bu.includes("nitrites")) { add("cystite", 3); add("pyelonephrite", 2); }
    if (bu.includes("leuco")) { add("cystite", 1.5); add("pyelonephrite", 1); }
    if (bu.includes("prot") && p.enceinte) add("preeclampsie", 3);
    if (bu.includes("glucose")) add("diabete", 2);
  }
  return e;
}
function analyser(c, p) {
  const f = constats(c, p), t = B.tranche(ageMois(p)), m = ageMois(p), eff = effetsResultats(c, p), rep = c.reponses || {};
  const res = [];
  for (const mal of B.MAL) {
    const pr = mal.ages[t]; if (!pr) continue;
    if (mal.sexe && p.sexe && mal.sexe !== p.sexe) continue;
    if (mal.grossesse && !p.enceinte) continue;
    if (mal.ageMin != null && m < mal.ageMin) continue;
    if (mal.ageMax != null && m > mal.ageMax) continue;
    if (!(mal.requis || []).every(g => g.some(x => f.has(x)))) continue;
    let s = Math.log(pr); const pour = [], contre = [];
    for (const [k, w] of Object.entries(mal.poids)) {
      if (f.has(k)) { s += w; if (w > 0) pour.push(k); else contre.push(k); }
    }
    for (const k of (mal.cles || [])) if (!f.has(k) && rep[k] === "non") { s -= (mal.poids[k] || 2) * 0.8; contre.push(k); }
    if (eff[mal.id]) s += eff[mal.id];
    res.push({ m: mal, s, pour, contre, eff: eff[mal.id] || 0 });
  }
  const max = Math.max(...res.map(r => r.s), 0); let tot = 0;
  // température 2 : évite des pourcentages trop tranchés, qui donneraient une fausse impression de certitude
  res.forEach(r => { r.e = Math.exp((r.s - max) / 2); tot += r.e; });
  res.forEach(r => { r.p = tot ? r.e / tot : 0; });
  res.sort((a, b) => b.p - a.p);
  return { f, liste: res, urgence: urgence(c, p, f, res) };
}
function urgenceMaladie(r, f) { let u = r.m.urg; for (const [si, niv] of (r.m.urgSi || [])) if (si.some(x => f.has(x))) u = Math.min(u, niv); return u; }
function urgence(c, p, f, res) {
  const raisons = []; let u = 5;
  const baisse = (n, r) => { if (n < u) u = n; raisons.push([n, r]); };
  if ((c.dangers || []).length) baisse(1, "Signe de danger");
  if (f.has("spo2_bas")) baisse(1, "Manque d'oxygène (saturation < 90 %)");
  if (f.has("hypoglycemie")) baisse(f.has("confusion") ? 1 : 2, "Glycémie basse");
  if (f.has("ta_tres_elevee")) baisse(2, "Tension très élevée");
  if (f.has("pb_rouge")) baisse(2, "Malnutrition aiguë sévère");
  if (f.has("hypothermie")) baisse(2, "Température basse");
  if (ageMois(p) < 2 && f.has("fievre")) baisse(1, "Fièvre chez un bébé de moins de 2 mois");
  if (ageMois(p) < 60 && f.has("fievre_elevee")) baisse(3, "Fièvre élevée chez un jeune enfant");
  const hyps = res.filter((r, i) => r.p >= 0.15 || i === 0 || (r.m.nePasManquer && r.p >= 0.08));
  hyps.forEach(r => baisse(urgenceMaladie(r, f), r.m.simple));
  if (!res.length) baisse(3, "Aucune piste claire : un examen par un soignant est nécessaire");
  return { niveau: u, raisons };
}
function niveauTexte(p) { return p >= 0.45 ? "Très probable" : p >= 0.2 ? "Probable" : p >= 0.08 ? "Possible" : "Moins probable"; }
function libelle(k) { const x = B.F[k]; if (!x) return k; return pro() ? x.p : (x.q ? x.q.replace(/^Avez-vous |^Êtes-vous |^Y a-t-il /, "").replace(/ \?$/, "") : x.p); }

/* ---------- Navigation ---------- */
function rendre() {
  const m = $("#contenu"), nav = $("#nav");
  if (!S) { nav.innerHTML = ""; m.innerHTML = ecranCode() + modaleAvertissement(); return; }
  const h = (location.hash || "#accueil").slice(1), [ecran, arg] = h.split("/");
  const liens = [["accueil", T("nav_accueil")], ["consult", T("nav_consult")], ["dossiers", T("nav_dossiers")], ["biblio", pro() ? "Bibliothèque" : T("nav_biblio")], ["reglages", T("nav_reglages")]];
  nav.innerHTML = liens.map(([k, n]) => `<a href="#${k}" class="${ecran === k ? "actif" : ""}">${esc(n)}</a>`).join("") + (ANONYME ? `<span class="badge non">Mode anonyme</span>` : `<a href="#" onclick="App.verrouiller();return false">🔒 ${esc(T("verrouiller"))}</a>`);
  MG_ABO_DEMARRER();
  if ((ecran === "consult" || ecran === "valider") && !MG_ABO_ETAT().ouvert) { m.innerHTML = MG_ABO_BLOQUE() + modaleAvertissement(); window.scrollTo(0, 0); return; }
  const E = { abonnement: MG_ABO_ECRAN, valider: ecranValider, accueil: ecranAccueil, consult: ecranConsult, dossiers: ecranDossiers, profil: ecranProfil, voir: ecranVoir, biblio: ecranBiblio, maladie: ecranMaladie, reglages: ecranReglages, imprimer: ecranImprimer };
  m.innerHTML = (E[ecran] || ecranAccueil)(arg) + modaleAvertissement();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", rendre);

/* ---------- Accueil ---------- */
/* Choix de la version avec une image pour chaque choix (illustrations originales APSA, en SVG, légères et hors ligne) */
function choixVersion() {
  const m = S.reglages.mode === "pro" ? "pro" : "patient", vu = !!S.reglages.versionChoisie;
  const carte = (v, img, titre, texte, alt) => `<button class="choix-version ${vu && m === v ? "actif" : ""}" onclick="App.choisirVersion('${v}')" aria-pressed="${vu && m === v}">
    <img src="img/${img}.svg" alt="${alt}" width="320" height="220">
    <b>${titre}</b><span>${texte}</span>${vu && m === v ? `<em>Version choisie</em>` : ""}</button>`;
  return `<div class="choix-versions">
    ${carte("patient", "patients", "Je suis un patient", "Pour moi ou ma famille : savoir s'il faut consulter, où et quand.", "Une femme, un homme et un enfant fatigués assis sur un banc devant la salle de consultation")}
    ${carte("pro", "soignant", "Je suis un soignant", "Médecin, infirmier, dentiste, sage-femme et autres professionnels de santé.", "Un soignant en blouse blanche assis à son bureau, un stéthoscope autour du cou")}
  </div>`;
}
function ecranAccueil() {
  const enCours = S.consultations.find(c => c.statut === "en cours");
  const suivis = S.consultations.filter(c => c.suivi && c.statut === "terminée" && !c.suiviFait && new Date(c.suivi) <= new Date(Date.now() + 86400000));
  if (!S.reglages.versionChoisie && !S.consultations.length && !S.profils.length) return `<h1>Bienvenue dans Monganga</h1><p>Qui êtes-vous ? Choisissez votre version. Vous pourrez la changer plus tard dans Réglages.</p>${choixVersion()}`;
  return `<h1>${pro() ? "Espace soignant" : "Bonjour"}</h1>
  ${MG_ABO_BANDEAU()}
  <div class="carte ${pro() ? "bleue" : "verte"}">
    <b>${pro() ? "Version soignants" : "Version patients"}</b>
    <p class="petit">${pro() ? "Aide à la décision : hypothèses, examens, traitement et posologie à accepter ou refuser, ordonnance et lettre de référence. La décision reste la vôtre." : "Monganga vous aide à savoir s'il faut consulter, où et quand, et vous explique les pistes possibles. Elle ne donne pas d'ordonnance : seul un soignant peut prescrire."}</p>
    <a class="btn" href="#consult" onclick="App.nouvelle()">${enCours ? "Nouvelle consultation" : "Commencer une consultation"}</a>
    ${enCours ? `<a class="btn second" href="#consult" onclick="App.reprendre('${enCours.id}')">Reprendre la consultation en cours</a>` : ""}
  </div>
  <div class="carte rouge"><b>Urgence ?</b> Si la personne a du mal à respirer, convulse, est inconsciente, saigne beaucoup ou a une forte douleur dans la poitrine : allez tout de suite au centre de santé ou à l'hôpital.${S.reglages.urgence ? `<br>Numéro d'urgence de votre ville : <b>${esc(S.reglages.urgence)}</b>` : ""}</div>
  ${suivis.length ? `<div class="carte orange"><b>Contrôles à faire</b>${suivis.map(c => { const p = profil(c.profilId); return `<div class="ligne-suivi">${esc(p ? p.nom : "?")} · ${esc(c.resume || "")} · prévu le ${dateCourte(c.suivi)} <button class="btn petit" onclick="App.suiviFait('${c.id}')">Fait</button></div>`; }).join("")}</div>` : ""}
  <div class="grille">
    <a class="tuile" href="#dossiers"><b>Dossiers</b><span>${S.profils.length} personne(s), ${S.consultations.filter(c => c.statut === "terminée").length} consultation(s)</span></a>
    <a class="tuile" href="#biblio"><b>${pro() ? "Bibliothèque médicale" : "Comprendre les maladies"}</b><span>${B.MAL.length} fiches</span></a>
    ${pro() ? `<a class="tuile" href="#valider"><b>Téléconsultations</b><span>Valider les demandes d'ordonnance des patients</span></a>` : ""}
    <a class="tuile" href="#abonnement"><b>Abonnement</b><span>${(a => a.abonne ? "Abonné jusqu'au " + dateCourte(a.fin + "T12:00:00") : a.essai ? "Essai gratuit : " + a.reste + " jour(s)" : "Essai terminé")(MG_ABO_ETAT())}</span></a>
    <a class="tuile" href="#reglages"><b>Changer de version</b><span>${pro() ? "Passer à la version patients" : "Je suis un soignant"}</span></a>
  </div>`;
}

/* ---------- Consultation : étapes ---------- */
const ETAPES = [["profil", "Qui consulte"], ["danger", "Signes de danger"], ["corps", "Où ça fait mal"], ["questions", "Questions"], ["mesures", "Mesures"], ["hypotheses", "Pistes et examens"], ["resultats", "Résultats d'examens"], ["conduite", pro() ? "Conduite à tenir" : "Que faire"]];
function etapesBarre() {
  const i = ETAPES.findIndex(e => e[0] === C.etape);
  return `<div class="etapes">${ETAPES.map((e, k) => `<span class="${k < i ? "fait" : k === i ? "ici" : ""}" ${k <= (C.max || 0) ? `onclick="App.aller('${e[0]}')"` : ""}>${k + 1}. ${e[1]}</span>`).join("")}</div>`;
}
function nouvelleConsult() {
  C = { id: uid("c"), date: maintenant(), mode: S.reglages.mode, statut: "en cours", etape: "profil", max: 0, profilId: null, dangers: [], douleurs: [], motifs: [], reponses: {}, vitaux: {}, resultats: {}, decisions: {}, traitements: {}, photos: [], journal: [] };
  journal("Consultation commencée (" + (pro() ? "version soignants" : "version patients") + ")");
  S.consultations.push(C); sauver();
}
function ecranConsult() {
  if (!C) { const e = S.consultations.find(c => c.statut === "en cours"); if (e) C = e; else nouvelleConsult(); }
  const p = profil(C.profilId);
  const ent = `<div class="enpatient">${p ? `<b>${esc(p.nom)}</b> · ${p.sexe === "F" ? "Femme" : "Homme"} · ${ageTexte(p)}${p.enceinte ? " · enceinte" : ""}${ctxPatient(p).poids ? " · " + ctxPatient(p).poids + " kg" : ""}` : "Nouvelle consultation"}</div>`;
  const E = { profil: etapeProfil, danger: etapeDanger, corps: etapeCorps, questions: etapeQuestions, mesures: etapeMesures, hypotheses: etapeHypotheses, resultats: etapeResultats, conduite: etapeConduite };
  return etapesBarre() + ent + E[C.etape](p);
}
function aller(e) { const i = ETAPES.findIndex(x => x[0] === e); C.etape = e; C.max = Math.max(C.max || 0, i); journal("Étape : " + ETAPES[i][1]); sauver(); rendre(); }

/* 1. Profil */
function etapeProfil() {
  const liste = S.profils.map(p => `<button class="choix" onclick="App.choisirProfil('${p.id}')"><b>${esc(p.nom)}</b><br><span class="petit">${p.sexe === "F" ? "Femme" : "Homme"} · ${ageTexte(p)}${p.enceinte ? " · enceinte" : ""}</span></button>`).join("");
  return `<h1>Qui consulte ?</h1>${S.profils.length ? `<div class="grille">${liste}</div><h2>Ou une nouvelle personne</h2>` : ""}${formProfil({})}`;
}
function formProfil(p) {
  const ant = ["hta", "diabete", "drepanocytose", "vih", "tuberculose", "asthme", "epilepsie", "maladie_coeur", "maladie_reins"];
  const antN = { hta: "Hypertension", diabete: "Diabète", drepanocytose: "Drépanocytose", vih: "VIH", tuberculose: "Tuberculose (passée ou en cours)", asthme: "Asthme", epilepsie: "Épilepsie", maladie_coeur: "Maladie du cœur", maladie_reins: "Maladie des reins" };
  return `<div class="carte"><input type="hidden" id="p_id" value="${esc(p.id || "")}">
    <label>Nom ou surnom</label><input id="p_nom" value="${esc(p.nom || "")}" placeholder="Ex. : Maman Furaha, ou Bébé Amani">
    <div class="deux"><div><label>Sexe</label><select id="p_sexe"><option value="F" ${p.sexe === "F" ? "selected" : ""}>Femme / fille</option><option value="M" ${p.sexe === "M" ? "selected" : ""}>Homme / garçon</option></select></div>
    <div><label>Date de naissance (si connue)</label><input id="p_naiss" type="date" value="${esc(p.naissance || "")}"></div></div>
    <div class="deux"><div><label>Ou âge : années</label><input id="p_ans" inputmode="numeric" value="${esc(p.ans || "")}"></div><div><label>et mois (bébé)</label><input id="p_mois" inputmode="numeric" value="${esc(p.mois || "")}"></div></div>
    <label>Poids en kg (indispensable pour les enfants et les doses)</label><input id="p_poids" inputmode="decimal" value="${esc(p.poids || "")}">
    <label class="case"><input type="checkbox" id="p_enceinte" ${p.enceinte ? "checked" : ""}> Enceinte en ce moment</label>
    <label class="case"><input type="checkbox" id="p_allaite" ${p.allaite ? "checked" : ""}> Allaite en ce moment</label>
    <label>Maladies connues (facultatif)</label><div class="cases">${ant.map(a => `<label class="case"><input type="checkbox" class="p_ant" value="${a}" ${(p.antecedents || []).includes(a) ? "checked" : ""}> ${antN[a]}</label>`).join("")}</div>
    <label>Allergies à des médicaments</label><input id="p_allergies" value="${esc(p.allergies || "")}" placeholder="Ex. : pénicilline">
    <label>Médicaments pris en ce moment</label><input id="p_traitements" value="${esc(p.traitements || "")}">
    <button class="btn" onclick="App.enregistrerProfil()">Continuer</button>
  </div>`;
}
function enregistrerProfil() {
  const nom = $("#p_nom").value.trim(); if (!nom) return toast("Écrivez un nom ou un surnom.");
  const ans = $("#p_ans").value, mois = $("#p_mois").value, naiss = $("#p_naiss").value;
  if (!naiss && !ans && !mois) return toast("Indiquez la date de naissance ou l'âge.");
  const id = $("#p_id").value || uid("p");
  let p = profil(id); if (!p) { p = { id, cree: maintenant() }; S.profils.push(p); }
  Object.assign(p, { nom, sexe: $("#p_sexe").value, naissance: naiss, ans, mois, poids: $("#p_poids").value, enceinte: $("#p_enceinte").checked && $("#p_sexe").value === "F", allaite: $("#p_allaite").checked, antecedents: [...document.querySelectorAll(".p_ant:checked")].map(x => x.value), allergies: $("#p_allergies").value, traitements: $("#p_traitements").value });
  if (C && C.statut === "en cours" && (C.etape === "profil")) { C.profilId = id; journal("Personne : " + nom); aller("danger"); } else { sauver(); location.hash = "#profil/" + id; }
}

/* 2. Signes de danger */
function listeDangers(p) {
  const m = ageMois(p); let l = m < 2 ? B.DANGERS.nn : m < 60 ? B.DANGERS.enf : B.DANGERS.adulte;
  if (m >= 60 && m < 180) l = B.DANGERS.enf.filter(d => ["e_conv", "e_letha", "e_vomit"].includes(d[0])).concat(B.DANGERS.adulte.filter(d => !["a_thorax", "a_avc", "a_suicide"].includes(d[0])));
  if (p.enceinte) l = B.DANGERS.grossesse.concat(l.filter(d => d[0] !== "a_saign"));
  return l;
}
function etapeDanger(p) {
  return `<h1>${esc(T("t_danger"))}</h1><p>${esc(T("danger_intro"))}</p>
  <div class="carte rouge-clair">${listeDangers(p).map(([id, t]) => `<label class="case grande"><input type="checkbox" class="dg" value="${id}" ${(C.dangers || []).includes(id) ? "checked" : ""}> ${esc(dangerTexte(id, t))}${pro() && dangerTexte(id, t) !== t ? `<br><span class="petit">${esc(t)}</span>` : ""}</label>`).join("")}</div>
  <button class="btn rouge" onclick="App.validerDangers()">${esc(T("valider"))}</button> <button class="btn second" onclick="document.querySelectorAll('.dg').forEach(x=>x.checked=false);App.validerDangers()">${esc(T("aucun_signe"))}</button>
  ${C.dangers.length ? alerteDanger(p) : ""}`;
}
function alerteDanger(p) {
  const suic = C.dangers.includes("a_suicide");
  return `<div class="carte urgence" id="urgence">
    <h2>⚠ Urgence : ${pro() ? "référer immédiatement" : "allez tout de suite au centre de santé ou à l'hôpital"}</h2>
    ${pro() ? `<p>Signe(s) de danger : ${C.dangers.map(d => esc((listeDangers(p).find(x => x[0] === d) || [d, d])[1])).join(" ; ")}.</p><p>Stabiliser, donner le traitement avant transfert selon le protocole (PCIME, paludisme grave…), écrire la lettre de référence et organiser le transport.</p>` : `<p>Ne restez pas à la maison. Faites-vous accompagner. N'attendez pas la fin de l'application.</p>`}
    ${suic ? `<p><b>Pensées de se faire du mal :</b> ne restez pas seul. Parlez tout de suite à une personne de confiance et allez voir un soignant aujourd'hui. Votre vie compte.</p>` : ""}
    ${S.reglages.urgence ? `<p>Numéro d'urgence enregistré : <b>${esc(S.reglages.urgence)}</b></p>` : ""}
    <button class="btn" onclick="App.aller('corps')">${pro() ? "Continuer pour préparer la référence" : "Continuer quand même (pour préparer un résumé à montrer au soignant)"}</button>
  </div>`;
}
function validerDangers() {
  C.dangers = [...document.querySelectorAll(".dg:checked")].map(x => x.value);
  journal(C.dangers.length ? "Signes de danger : " + C.dangers.join(", ") : "Aucun signe de danger");
  sauver();
  if (C.dangers.length) { rendre(); setTimeout(() => { const u = $("#urgence"); if (u) u.scrollIntoView(); }, 50); } else aller("corps");
}

/* 3. Silhouette et motifs */
let VUE = "face";
function etapeCorps(p) {
  const motifs = B.MOTIFS.filter(m => !m.grossesse || p.enceinte);
  return `<div class="carte orange"><b>${esc(T("t_problemes"))}</b><p class="petit">${esc(T("choisir_problemes"))}</p>
    <button class="btn micro" onclick="App.voix()">${esc(T("parler"))}</button>
    ${C.plainte ? `<p class="petit">« ${esc(C.plainte)} »</p>` : ""}
    <div class="picto">${motifs.map(m => `<button class="${C.motifs.includes(m.id) ? "on" : ""}" onclick="App.picto('${m.id}',this)"><span>${ICONES[m.id] || "•"}</span>${esc(motifNom(m))}</button>`).join("")}</div></div>
  <h1>${esc(T("t_corps"))}</h1>
  <p>${esc(T("corps_intro"))}</p>
  <div class="vues"><button class="btn petit ${VUE === "face" ? "" : "second"}" onclick="App.vue('face')">${esc(T("de_face"))}</button><button class="btn petit ${VUE === "dos" ? "" : "second"}" onclick="App.vue('dos')">${esc(T("de_dos"))}</button><button class="btn petit ${VUE === "visage" ? "" : "second"}" onclick="App.vue('visage')">${esc(T("agrandir_tete"))}</button><button class="btn petit ${VUE === "ventre" ? "" : "second"}" onclick="App.vue('ventre')">${esc(T("agrandir_ventre"))}</button></div>
  <div class="corps-boite">${svgCorps(VUE, C.douleurs, true)}
    ${VUE === "visage" ? `<div><button class="btn petit second" onclick="App.zone('tete','visage')">Haut ou arrière de la tête</button> <button class="btn petit second" onclick="App.zone('nuque','visage')">Nuque</button></div>` : ""}
    <div class="legende"><span style="background:#f2c94c"></span> légère (0 à 3) <span style="background:#f08c2e"></span> moyenne (4 à 6) <span style="background:#d63c2f"></span> forte (7 à 10)</div>
  </div>
  ${listeDouleurs()}
  <button class="btn" onclick="App.validerCorps()">${esc(T("continuer"))}</button>`;
}
function listeDouleurs() {
  if (!C.douleurs.length) return `<p class="petit">Aucune douleur indiquée. Si vous n'avez mal nulle part, passez simplement à la suite.</p>`;
  return `<div class="carte"><b>Douleurs enregistrées</b>${C.douleurs.map(d => `<div class="douleur"><span class="pastille" style="background:${couleurIntensite(d.intensite)}"></span><b>${esc(B.ZONES[d.zone].nom)}</b> <span class="petit">(${esc(B.ZONES[d.zone].med)})</span><br><span class="petit">${resumeDouleur(d)}</span> <button class="btn petit second" onclick="App.zone('${d.zone}')">Modifier</button></div>`).join("")}</div>`;
}
function resumeDouleur(d) {
  const p = [];
  if (d.type) p.push(d.type.toLowerCase()); p.push(d.intensite + " sur 10");
  if (d.depuisN) p.push("depuis " + d.depuisN + " " + d.depuisU);
  if (d.rythme) p.push(d.rythme);
  if (d.irradiation) p.push("s'étend vers : " + B.ZONES[d.irradiation].nom.toLowerCase());
  if ((d.aggrave || []).length) p.push("aggravée par : " + d.aggrave.join(", ").toLowerCase());
  if ((d.locaux || []).length) p.push("à cet endroit : " + d.locaux.join(", ").toLowerCase());
  return esc(p.join(" · "));
}
function zone(id, vue) {
  if (id === "tete" && vue === "face") { VUE = "visage"; return rendre(); }
  const z = B.ZONES[id], d = C.douleurs.find(x => x.zone === id) || { zone: id, intensite: 5 };
  const visages = ["😀", "🙂", "😐", "😕", "😟", "😣", "😖", "😫", "😩", "😭", "😱"];
  const div = document.createElement("div"); div.className = "voile"; div.id = "modaleZone";
  div.innerHTML = `<div class="modale">
    <h2>${esc(z.nom)}</h2><p class="petit">${esc(z.med)}</p>
    <label>Comment est la douleur ?</label><div class="cases">${B.TYPES_DOULEUR.map(t => `<label class="case puce ${d.type === t ? "on" : ""}"><input type="radio" name="z_type" value="${t}" ${d.type === t ? "checked" : ""} onchange="document.querySelectorAll('[name=z_type]').forEach(x=>x.parentNode.classList.toggle('on',x.checked))"> ${t}</label>`).join("")}</div>
    <label>Force de la douleur : <b id="z_val">${d.intensite}</b> sur 10 <span id="z_vis" style="font-size:24px">${visages[d.intensite]}</span></label>
    <input type="range" id="z_int" min="0" max="10" value="${d.intensite}" oninput="document.getElementById('z_val').textContent=this.value;document.getElementById('z_vis').textContent='${visages.join("|")}'.split('|')[this.value]">
    <div class="deux"><div><label>Depuis combien de temps ?</label><input id="z_n" inputmode="numeric" value="${esc(d.depuisN || "")}"></div>
    <div><label>&nbsp;</label><select id="z_u">${["heures", "jours", "semaines", "mois"].map(u => `<option ${d.depuisU === u ? "selected" : ""}>${u}</option>`).join("")}</select></div></div>
    <label>Elle est…</label><select id="z_r"><option value="">—</option><option ${d.rythme === "continue" ? "selected" : ""}>continue</option><option ${d.rythme === "par moments" ? "selected" : ""}>par moments</option></select>
    <label>Va-t-elle vers un autre endroit ?</label><select id="z_irr"><option value="">Non</option>${Object.entries(B.ZONES).filter(([k]) => k !== id).map(([k, v]) => `<option value="${k}" ${d.irradiation === k ? "selected" : ""}>${esc(v.nom)}</option>`).join("")}</select>
    <label>Elle augmente avec…</label><div class="cases">${B.AGGRAVE.map(a => `<label class="case"><input type="checkbox" class="z_ag" value="${a}" ${(d.aggrave || []).includes(a) ? "checked" : ""}> ${a}</label>`).join("")}</div>
    <label>À cet endroit, il y a aussi…</label><div class="cases">${B.LOCAUX.map(a => `<label class="case"><input type="checkbox" class="z_lo" value="${a}" ${(d.locaux || []).includes(a) ? "checked" : ""}> ${a}</label>`).join("")}</div>
    <button class="btn" onclick="App.enregistrerZone('${id}')">Enregistrer</button>
    ${C.douleurs.find(x => x.zone === id) ? `<button class="btn rouge" onclick="App.retirerZone('${id}')">Retirer cette douleur</button>` : ""}
    <button class="btn second" onclick="document.getElementById('modaleZone').remove()">Annuler</button>
  </div>`;
  document.body.appendChild(div);
}
function enregistrerZone(id) {
  const t = document.querySelector("[name=z_type]:checked");
  const d = { zone: id, type: t ? t.value : "", intensite: +$("#z_int").value, depuisN: $("#z_n").value, depuisU: $("#z_u").value, rythme: $("#z_r").value, irradiation: $("#z_irr").value, aggrave: [...document.querySelectorAll(".z_ag:checked")].map(x => x.value), locaux: [...document.querySelectorAll(".z_lo:checked")].map(x => x.value), t: maintenant() };
  C.douleurs = C.douleurs.filter(x => x.zone !== id).concat(d);
  journal("Douleur : " + B.ZONES[id].med + ", " + d.intensite + "/10");
  $("#modaleZone").remove(); sauver(); rendre();
}
function retirerZone(id) { C.douleurs = C.douleurs.filter(x => x.zone !== id); journal("Douleur retirée : " + B.ZONES[id].med); $("#modaleZone").remove(); sauver(); rendre(); }
function validerCorps() {
  if (!C.motifs.length && !C.douleurs.length && !Object.values(C.reponses).includes("oui")) return toast("Choisissez au moins un problème, dites-le avec la voix, ou touchez l'endroit qui fait mal.");
  journal("Motifs : " + C.motifs.join(", ")); aller("questions");
}
function picto(id, el) {
  const on = !C.motifs.includes(id);
  C.motifs = on ? C.motifs.concat(id) : C.motifs.filter(x => x !== id);
  el.classList.toggle("on", on); sauver();
  if (on) dire(motifNom(B.MOTIFS.find(m => m.id === id)));
}

/* ---------- Plainte dite à la voix ou écrite ---------- */
let RECO = null;
function voix() {
  const langs = Object.entries(window.MG_LANG);
  const div = document.createElement("div"); div.className = "voile"; div.id = "modaleVoix";
  div.innerHTML = `<div class="modale"><h2>${esc(T("voix_titre"))}</h2><p class="petit">${esc(T("voix_intro"))}</p>
    <label>Langue</label><select id="v_lang">${langs.map(([k, l]) => `<option value="${k}" ${k === window.MG_LANGUE ? "selected" : ""}>${esc(l.nom)}${l.reco ? "" : " (écrit ou images)"}</option>`).join("")}</select>
    <button class="btn micro" id="v_btn" onclick="App.voixParler()">${esc(T("voix_parler"))}</button>
    <p class="petit" id="v_msg"></p>
    <textarea id="v_txt" placeholder="…">${esc(C.plainte || "")}</textarea>
    <button class="btn" onclick="App.voixComprendre()">${esc(T("voix_comprendre"))}</button> <button class="btn second" onclick="App.voixFermer()">Fermer</button>
    <div id="v_res"></div></div>`;
  document.body.appendChild(div);
}
function voixParler() {
  const code = $("#v_lang").value, Lg = window.MG_LANG[code], SR = window.SpeechRecognition || window.webkitSpeechRecognition, msg = $("#v_msg");
  if (!SR || !Lg.reco) { msg.textContent = T("voix_indispo"); return; }
  if (RECO) { try { RECO.stop(); } catch (e) { } RECO = null; return; }
  const base = $("#v_txt").value.trim();
  RECO = new SR(); RECO.lang = Lg.reco; RECO.interimResults = true; RECO.continuous = false;
  RECO.onresult = e => { let s = ""; for (const r of e.results) s += r[0].transcript; $("#v_txt").value = (base + " " + s).trim(); };
  RECO.onerror = e => { msg.textContent = e.error === "language-not-supported" ? T("voix_indispo") : e.error === "not-allowed" ? "Autorisez l'accès au micro pour Monganga dans le navigateur." : e.error === "network" ? "La reconnaissance de la voix demande internet en ce moment. Écrivez, ou choisissez avec les images." : "Je n'ai pas entendu. Réessayez."; };
  RECO.onend = () => { RECO = null; const b = $("#v_btn"); if (b) b.textContent = T("voix_parler"); };
  try { RECO.start(); msg.textContent = T("voix_ecoute"); $("#v_btn").textContent = "⏹"; } catch (e) { msg.textContent = T("voix_indispo"); }
}
function voixComprendre() {
  const txt = $("#v_txt").value.trim(), code = $("#v_lang").value, res = $("#v_res");
  const ks = window.MG_COMPRENDRE(txt, code).filter(k => B.F[k]);
  if (!ks.length) { res.innerHTML = `<p class="rouge-t">${esc(T("voix_rien"))}</p>`; return; }
  const Lg = window.MG_LANG[code], nom = k => (Lg.F && Lg.F[k]) || (pro() ? B.F[k].p : libelle(k));
  res.innerHTML = `<div class="compris"><b>${esc(T("voix_compris"))}</b>${ks.map(k => `<label class="case"><input type="checkbox" class="v_k" value="${k}" checked> ${esc(nom(k))}${pro() ? ` <span class="petit">(${esc(B.F[k].p)})</span>` : ""}</label>`).join("")}</div>
    <button class="btn second" onclick="App.voixRelire()">${esc(T("voix_relire"))}</button> <button class="btn" onclick="App.voixConfirmer()">${esc(T("voix_confirmer"))}</button>`;
  App.voixRelire();
}
function voixRelire() {
  const code = $("#v_lang").value, Lg = window.MG_LANG[code];
  const l = [...document.querySelectorAll(".v_k:checked")].map(x => ((Lg.F && Lg.F[x.value]) || libelle(x.value)).replace(/ \?$/, ""));
  if (l.length) dire((Lg.ui && Lg.ui.voix_lu || T("voix_lu")) + " " + l.join(". "), code);
}
function voixConfirmer() {
  const ks = [...document.querySelectorAll(".v_k:checked")].map(x => x.value);
  C.plainte = $("#v_txt").value.trim(); C.plainteLangue = $("#v_lang").value;
  ks.forEach(k => {
    C.reponses[k] = "oui";
    const m = MOTIF_PAR_CONSTAT[k] || (B.MOTIFS.find(x => x.q.includes(k) && !x.grossesse) || {}).id;
    if (m && !C.motifs.includes(m)) C.motifs.push(m);
  });
  journal("Plainte comprise (" + C.plainteLangue + ") : " + ks.join(", "));
  if (RECO) { try { RECO.stop(); } catch (e) { } }
  $("#modaleVoix").remove(); sauver(); rendre();
}

/* 4. Questions */
const MOTIF_PAR_CONSTAT = { douleur_thorax: "poitrine", douleur_abdo: "ventre", cephalees: "tete", douleur_lombaire: "uro", douleur_pelvienne: "uro", otalgie: "orl", mal_gorge: "orl", douleur_articulaire: "articulations", douleur_oeil: "yeux", douleur_genitale: "uro", douleur_hypocondre_droit: "ventre", douleur_epigastre: "ventre", douleur_fid: "ventre", douleur_sinus: "orl" };
function questionAutorisee(k, p) {
  const m = ageMois(p);
  if (["ecoulement_uretral"].includes(k)) return p.sexe === "M" && m >= 120;
  if (["ecoulement_vaginal", "retard_regles", "saignement_vaginal"].includes(k)) return p.sexe === "F" && m >= 120;
  if (["ulcere_genital", "contact_mpox"].includes(k)) return m >= 120 || k === "contact_mpox";
  if (["tristesse_2sem", "perte_interet"].includes(k)) return m >= 120;
  if (["faiblesse_un_cote", "trouble_parole", "douleur_thoracique_serrement", "douleur_bras_gauche", "orthopnee"].includes(k)) return m >= 180;
  if (k === "retard_regles" && p.enceinte) return false;
  return true;
}
function questionsA(p) {
  const f = constats(C, p), motifs = new Set(C.motifs);
  f.forEach(k => { if (MOTIF_PAR_CONSTAT[k]) motifs.add(MOTIF_PAR_CONSTAT[k]); });
  const qs = [];
  B.MOTIFS.forEach(m => { if (motifs.has(m.id)) m.q.forEach(k => { if (!qs.includes(k)) qs.push(k); }); });
  (C.extra || []).forEach(k => { if (!qs.includes(k)) qs.push(k); });
  return qs.filter(k => B.F[k] && B.F[k].q && questionAutorisee(k, p) && !(f.has(k) && C.reponses[k] !== "oui"));
}
function etapeQuestions(p) {
  const qs = questionsA(p);
  const enfant = ageMois(p) < 180;
  return `<h1>${esc(T("t_questions"))}</h1><p class="petit">${esc(T(enfant ? "questions_enfant" : "questions_intro"))}</p>
  ${qs.map(k => { const r = C.reponses[k]; return `<div class="question"><div>${esc(qTexte(k))} <button class="btn petit second" onclick="App.dire(this.parentNode.firstChild.textContent)" aria-label="Écouter">🔊</button>${pro() ? `<br><span class="petit">${esc(B.F[k].p)}</span>` : ""}</div>
    <div class="trois">${[["oui", T("oui")], ["non", T("non")], ["nsp", T("nsp")]].map(([v, n]) => `<button class="rep ${r === v ? "on " + v : ""}" onclick="App.repondre('${k}','${v}',this)">${esc(n)}</button>`).join("")}</div></div>`; }).join("")}
  <button class="btn" onclick="App.aller('mesures')">${esc(T("continuer"))}</button>`;
}
function repondre(k, v, el) {
  C.reponses[k] = v; sauver();
  el.parentNode.querySelectorAll(".rep").forEach(b => b.className = "rep"); el.className = "rep on " + v;
}

/* 5. Mesures */
let CHRONO = null;
function etapeMesures(p) {
  const v = C.vitaux, m = ageMois(p);
  return `<h1>Mesures</h1><p class="petit">Remplissez seulement ce que vous pouvez mesurer. ${pro() ? "" : "Au centre de santé, le soignant fera ces mesures."}</p>
  <div class="carte">
    <div class="deux"><div><label>Température (°C)</label><input id="v_temp" inputmode="decimal" value="${esc(v.temp || "")}"></div>
    <div><label>Poids (kg)</label><input id="v_poids" inputmode="decimal" value="${esc(v.poids || p.poids || "")}"></div></div>
    <label>Respirations par minute</label><div class="ligne"><input id="v_fr" inputmode="numeric" value="${esc(v.fr || "")}"><button class="btn petit bleu" onclick="App.chrono()">Minuteur 60 s</button></div>
    <p class="petit" id="chrono">Comptez les mouvements du ventre ou de la poitrine pendant 60 secondes, l'enfant calme.</p>
    <div class="deux"><div><label>Pouls (battements par minute)</label><input id="v_pouls" inputmode="numeric" value="${esc(v.pouls || "")}"></div>
    <div><label>Saturation en oxygène (%)</label><input id="v_spo2" inputmode="numeric" value="${esc(v.spo2 || "")}"></div></div>
    <div class="deux"><div><label>Tension : maximum (mmHg)</label><input id="v_tas" inputmode="numeric" value="${esc(v.tas || "")}"></div>
    <div><label>Tension : minimum (mmHg)</label><input id="v_tad" inputmode="numeric" value="${esc(v.tad || "")}"></div></div>
    <label class="case"><input type="checkbox" id="v_ta2" ${v.ta2 ? "checked" : ""}> Tension élevée déjà retrouvée lors d'une autre mesure</label>
    <div class="deux"><div><label>Glycémie</label><input id="v_glyc" inputmode="decimal" value="${esc(v.glyc || "")}"></div>
    <div><label>Unité</label><select id="v_unite"><option value="gl" ${v.unite !== "mmol" ? "selected" : ""}>g/L</option><option value="mmol" ${v.unite === "mmol" ? "selected" : ""}>mmol/L</option></select></div></div>
    <label class="case"><input type="checkbox" id="v_ajeun" ${v.ajeun ? "checked" : ""}> Glycémie à jeun</label>
    ${m >= 6 && m < 60 ? `<label>Périmètre brachial (mm, ruban MUAC)</label><input id="v_pb" inputmode="numeric" value="${esc(v.pb || "")}">` : ""}
    ${pro() || m < 60 ? `<label class="case"><input type="checkbox" id="v_tirage" ${v.tirage ? "checked" : ""}> Tirage sous-costal observé</label><label class="case"><input type="checkbox" id="v_stridor" ${v.stridor ? "checked" : ""}> Stridor au repos</label>` : ""}
  </div>
  <div class="carte"><b>Photos pour le soignant</b> <span class="petit">(peau, plaie, œil ; 3 au plus). Monganga ne fait pas de diagnostic à partir des photos : elles servent au soignant.</span>
    <div class="photos">${C.photos.map((ph, i) => `<div><img src="${ph.src}" alt="photo ${i + 1}"><button class="btn petit rouge" onclick="App.retirerPhoto(${i})">Retirer</button></div>`).join("")}</div>
    ${C.photos.length < 3 ? `<input type="file" accept="image/*" capture="environment" onchange="App.photo(this)">` : ""}
  </div>
  <button class="btn" onclick="App.validerMesures()">Voir les pistes</button>`;
}
function chrono() {
  clearInterval(CHRONO); let s = 60; const el = $("#chrono"); el.textContent = "Comptez… 60 s";
  CHRONO = setInterval(() => { s--; el.textContent = s > 0 ? "Comptez… " + s + " s" : "Terminé : écrivez le nombre compté."; if (s <= 0) { clearInterval(CHRONO); if (navigator.vibrate) navigator.vibrate(400); } }, 1000);
}
function lireMesures() {
  const g = id => { const e = $(id); return e ? (e.type === "checkbox" ? e.checked : e.value) : undefined; };
  Object.assign(C.vitaux, { temp: g("#v_temp"), poids: g("#v_poids"), fr: g("#v_fr"), pouls: g("#v_pouls"), spo2: g("#v_spo2"), tas: g("#v_tas"), tad: g("#v_tad"), ta2: g("#v_ta2"), glyc: g("#v_glyc"), unite: g("#v_unite"), ajeun: g("#v_ajeun"), pb: g("#v_pb"), tirage: g("#v_tirage"), stridor: g("#v_stridor") });
}
function validerMesures() {
  lireMesures();
  const p = profil(C.profilId); if (C.vitaux.poids && !p.poids) p.poids = C.vitaux.poids;
  journal("Mesures enregistrées"); aller("hypotheses");
}
function photo(inp) {
  const f = inp.files && inp.files[0]; if (!f) return; lireMesures();
  const img = new Image(), url = URL.createObjectURL(f);
  img.onload = () => { const max = 700, r = Math.min(1, max / Math.max(img.width, img.height)); const cv = document.createElement("canvas"); cv.width = img.width * r; cv.height = img.height * r; cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); C.photos.push({ src: cv.toDataURL("image/jpeg", 0.6), t: maintenant() }); URL.revokeObjectURL(url); journal("Photo ajoutée"); sauver(); rendre(); };
  img.src = url;
}
function retirerPhoto(i) { lireMesures(); C.photos.splice(i, 1); journal("Photo retirée"); sauver(); rendre(); }

/* 6. Pistes et examens */
function blocUrgence(u) {
  const n = B.URGENCES[u.niveau], tr = pro() ? { nom: n.nom, patient: n.pro } : urgTexte(u.niveau);
  return `<div class="carte niveau" style="border-left:8px solid ${n.couleur}"><div class="niv" style="color:${n.couleur}">${u.niveau} / 5 : ${esc(tr.nom)}</div>
  <p>${esc(tr.patient)}</p><p class="petit">Pourquoi : ${esc([...new Set(u.raisons.filter(r => r[0] === u.niveau).map(r => r[1]))].join(" ; ") || "ensemble des réponses")}</p></div>`;
}
/* Examens sobres : on classe chaque examen selon ce qu'il apporte aux pistes (probabilité de la piste
   × force de l'effet du résultat, plus de poids pour les maladies à ne pas manquer), divisé par son coût
   et sa difficulté d'accès. On propose d'abord 3 examens au plus ; les autres seulement si besoin. */
const COUT = { "Gratuit": 1, "$": 1, "$$": 1.6, "$$$": 2.5 };
function examensSobres(liste) {
  const fait = C.resultats || {}, val = {};
  liste.forEach((r, i) => {
    if (i > 5 && !(r.m.nePasManquer && r.p >= 0.05)) return;
    (r.m.examens || []).forEach(e => {
      const x = B.EXAMENS[e]; let apport = 1.5;
      if (x.type === "choix") { apport = 0; Object.values(x.effets).forEach(ef => { if (ef[r.m.id] != null) apport = Math.max(apport, Math.abs(ef[r.m.id])); }); if (!apport) apport = 1; }
      val[e] = (val[e] || 0) + r.p * apport * (r.m.nePasManquer ? 1.5 : 1);
    });
  });
  const cand = Object.keys(val).filter(e => !(e in fait)).map(e => ({ e, v: val[e] / (COUT[B.EXAMENS[e].cout] || 1) / [1, 1, 1.3, 1.8][B.EXAMENS[e].niveau] })).sort((a, b) => b.v - a.v);
  const labo = cand.filter(c => B.EXAMENS[c.e].type !== "info"), seuil = labo.length ? labo[0].v * 0.25 : 0;
  const premiere = labo.filter(c => c.v >= seuil && c.v >= 0.25).slice(0, 3).map(c => c.e);
  return { mesures: cand.filter(c => B.EXAMENS[c.e].type === "info").map(c => c.e), premiere, deuxieme: labo.filter(c => !premiere.includes(c.e)).map(c => c.e) };
}
function examensProposes(liste) { const s = examensSobres(liste); return s.premiere.concat(Object.keys(C.resultats || {}).filter(e => B.EXAMENS[e])); }
function tableExamens(ids) {
  return `<table class="tab"><tr><th>Examen</th><th>Pourquoi</th><th>Où, coût</th></tr>${ids.map(e => { const x = B.EXAMENS[e]; return `<tr><td><b>${esc(x.nom)}</b></td><td>${esc(x.pourquoi)}</td><td>${["", "Centre de santé (test rapide)", "Laboratoire", "Hôpital, imagerie"][x.niveau]} · ${esc(x.cout)}</td></tr>`; }).join("")}</table>`;
}
function blocIncertitude(a) {
  const nb = Object.keys(C.resultats || {}).length; if (!nb) return "";
  const top = a.liste[0], autresNpm = a.liste.slice(1).filter(r => r.m.nePasManquer && r.p >= 0.1);
  const incertains = a.liste.filter(r => r.p >= 0.12 && r.p < 0.6);
  const s = examensSobres(a.liste);
  if (top && top.p >= 0.6 && !autresNpm.length) return `<div class="carte verte"><b>Avec ${nb} résultat(s) d'examen</b><p>La piste « ${esc(pro() ? top.m.nom : top.m.simple)} » est nettement en tête. D'autres examens ne sont pas nécessaires pour le moment, sauf si l'état ne s'améliore pas.</p></div>`;
  return `<div class="carte orange"><b>Avec ${nb} résultat(s) d'examen, il reste une incertitude</b><p>${incertains.length ? "Entre : " + incertains.map(r => esc(pro() ? r.m.nom : r.m.simple)).join(", ") + "." : "Aucune piste ne se détache."}${autresNpm.length ? " Une maladie à ne pas manquer reste possible : " + autresNpm.map(r => esc(pro() ? r.m.nom : r.m.simple)).join(", ") + "." : ""}</p>${s.premiere.length ? `<p>L'examen qui aiderait le plus maintenant : <b>${esc(B.EXAMENS[s.premiere[0]].nom)}</b>.</p>` : `<p>L'examen clinique par un soignant reste indispensable.</p>`}</div>`;
}
function questionsPreciser(a, p) {
  const out = [];
  a.liste.slice(0, 3).forEach(r => {
    const ks = (r.m.cles || []).concat(Object.entries(r.m.poids).sort((x, y) => y[1] - x[1]).map(x => x[0]));
    ks.forEach(k => { if (out.length < 6 && B.F[k] && B.F[k].q && !(k in C.reponses) && !a.f.has(k) && questionAutorisee(k, p) && !out.includes(k)) out.push(k); });
  });
  return out;
}
function etapeHypotheses(p) {
  const a = analyser(C, p); C.analyse = { urgence: a.urgence.niveau, top: a.liste.slice(0, 5).map(r => ({ id: r.m.id, p: Math.round(r.p * 100) })) }; sauver();
  const montrer = a.liste.filter((r, i) => i === 0 || (i < 5 && r.p >= 0.02) || (r.m.nePasManquer && r.p >= 0.03));
  const prec = questionsPreciser(a, p), ex = examensSobres(a.liste);
  return `<h1>${pro() ? "Hypothèses diagnostiques" : esc(T("t_pistes"))}</h1>
  ${blocUrgence(a.urgence)}
  ${pro() ? "" : `<div class="carte orange petit">${esc(T("pas_diagnostic"))}</div>`}
  ${blocIncertitude(a)}
  <p class="petit">La barre compare les pistes entre elles, parmi les ${B.MAL.length} maladies que connaît cette version de Monganga. Ce n'est pas une certitude.</p>
  ${montrer.length ? montrer.map(r => carteHypothese(r, p)).join("") : `<div class="carte">Aucune piste claire avec ces réponses. Un examen par un soignant est nécessaire.</div>`}
  ${prec.length ? `<div class="carte bleue"><b>Pour préciser</b><p class="petit">${prec.length} question(s) de plus aideraient à mieux classer les pistes.</p><button class="btn bleu" onclick="App.preciser(${JSON.stringify(prec).replace(/"/g, "&quot;")})">Répondre</button></div>` : ""}
  <h2>${pro() ? "Examens paracliniques proposés" : "Examens que le soignant pourra demander"}</h2>
  <p class="petit">Monganga propose d'abord le plus petit nombre d'examens utiles et accessibles, classés selon ce qu'ils apportent et leur coût. Les autres ne servent que si les premiers ne suffisent pas.</p>
  ${ex.mesures.length ? `<p><b>Mesures à faire d'abord (gratuites) :</b> ${ex.mesures.map(e => esc(B.EXAMENS[e].nom)).join(" ; ")}</p>` : ""}
  ${ex.premiere.length ? `<h3>En premier</h3>${tableExamens(ex.premiere)}` : `<p class="petit">${Object.keys(C.resultats || {}).length ? "Pas d'autre examen proposé pour le moment." : "Pas d'examen de laboratoire particulier proposé : l'examen clinique suffit pour commencer."}</p>`}
  ${ex.deuxieme.length ? `<details class="carte"><summary><b>Seulement si les premiers résultats ne suffisent pas (${ex.deuxieme.length})</b></summary>${tableExamens(ex.deuxieme)}</details>` : ""}
  <p><button class="btn" onclick="App.aller('resultats')">J'ai des résultats d'examens à entrer</button> <button class="btn ${pro() ? "bleu" : "second"}" onclick="App.aller('conduite')">${pro() ? "Conduite à tenir" : "Que faire maintenant ?"}</button></p>`;
}
function carteHypothese(r, p) {
  const dec = C.decisions[r.m.id];
  const pc = Math.round(r.p * 100);
  return `<div class="carte hyp ${r.m.nePasManquer ? "npm" : ""}">
    <div class="hyp-t"><b>${esc(pro() ? r.m.nom : r.m.simple)}</b> ${r.m.nePasManquer ? `<span class="badge non">À ne pas manquer</span>` : ""} <span class="badge">${niveauTexte(r.p)}</span></div>
    <div class="barre"><div style="width:${Math.max(3, pc)}%;background:${r.m.nePasManquer ? "#b3261e" : "#0c7a4e"}"></div></div>
    ${r.pour.length ? `<div class="petit"><b>Va dans ce sens :</b> ${r.pour.map(k => esc(libelle(k))).join(" ; ")}</div>` : ""}
    ${r.contre.length ? `<div class="petit"><b>Va contre :</b> ${r.contre.map(k => esc(libelle(k))).join(" ; ")}</div>` : ""}
    ${r.eff ? `<div class="petit"><b>Résultats d'examens :</b> ${r.eff > 0 ? "rendent cette piste plus probable" : "rendent cette piste moins probable"}</div>` : ""}
    ${pro() ? `<div class="decision">${dec ? `<span class="badge ${dec.statut === "accepte" ? "ok" : "non"}">${dec.statut === "accepte" ? "Retenu" : "Écarté" + (dec.raison ? " : " + esc(dec.raison) : "")}</span> <button class="btn petit second" onclick="App.decider('${r.m.id}',null)">Changer</button>` : `<button class="btn petit" onclick="App.decider('${r.m.id}','accepte')">Retenir</button> <button class="btn petit second" onclick="App.decider('${r.m.id}','refuse')">Écarter</button>`} <a class="petit" href="#maladie/${r.m.id}">Voir la fiche</a></div>` : `<a class="petit" href="#maladie/${r.m.id}">En savoir plus</a>`}
  </div>`;
}
async function decider(id, statut) {
  if (statut === null) { delete C.decisions[id]; journal("Décision annulée : " + id); sauver(); return rendre(); }
  let raison = ""; if (statut === "refuse") { const r = await demander("Pourquoi écartez-vous cette hypothèse ? (facultatif, aide à améliorer Monganga)", { champ: true }); if (r === null) return; raison = r; }
  C.decisions[id] = { statut, raison, t: maintenant() }; journal((statut === "accepte" ? "Hypothèse retenue : " : "Hypothèse écartée : ") + id + (raison ? " (" + raison + ")" : "")); sauver(); rendre();
}
function preciser(ks) { C.extra = (C.extra || []).concat(ks); aller("questions"); }

/* 7. Résultats d'examens */
function etapeResultats(p) {
  const a = analyser(C, p), props = examensProposes(a.liste).filter(e => B.EXAMENS[e].type !== "info");
  const tous = Object.keys(B.EXAMENS).filter(e => B.EXAMENS[e].type !== "info");
  const autres = tous.filter(e => !props.includes(e));
  const champ = e => { const x = B.EXAMENS[e], v = C.resultats[e];
    let c = "";
    if (x.type === "choix") c = `<select data-ex="${e}"><option value="">Pas fait</option>${Object.entries(x.options).map(([k, n]) => `<option value="${k}" ${v === k ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>`;
    else if (x.type === "nombre") c = `<div class="ligne"><input data-ex="${e}" inputmode="decimal" value="${esc(v || "")}" placeholder="valeur"><span class="unite">${e === "glycemie" ? `<select id="u_glyc"><option value="gl" ${C.unitesGlyc !== "mmol" ? "selected" : ""}>g/L</option><option value="mmol" ${C.unitesGlyc === "mmol" ? "selected" : ""}>mmol/L</option></select>` : esc(x.unite)}</span></div>`;
    else if (x.type === "multi") c = `<div class="cases">${Object.entries(x.options).map(([k, n]) => `<label class="case"><input type="checkbox" data-exm="${e}" value="${k}" ${(v || []).includes(k) ? "checked" : ""}> ${esc(n)}</label>`).join("")}</div>`;
    return `<div class="exam"><b>${esc(x.nom)}</b>${e === "widal" ? `<div class="petit rouge-t">${esc(x.pourquoi)}</div>` : ""}${c}${interpretation(e, p)}</div>`; };
  return `<h1>Résultats d'examens</h1><p class="petit">Entrez les résultats rapportés du laboratoire. Monganga les compare aux valeurs normales et met à jour les pistes.</p>
  <div class="carte"><h2>Examens proposés</h2>${props.length ? props.map(champ).join("") : `<p class="petit">Aucun.</p>`}</div>
  <details class="carte"><summary><b>Autres examens</b></summary>${autres.map(champ).join("")}</details>
  <button class="btn" onclick="App.validerResultats()">Mettre à jour les pistes</button>`;
}
function interpretation(e, p) {
  const v = C.resultats[e]; if (v == null || v === "" || (Array.isArray(v) && !v.length)) return "";
  const P = Object.assign({ ageMois: ageMois(p) }, p); let t = "", cl = "ok";
  if (e === "hb") { const n = num(v), s = B.seuilHb(P); if (n == null) return ""; if (n < 7) { t = "Anémie sévère (moins de 7 g/dL) : prise en charge urgente."; cl = "non"; } else if (n < s) { t = "Anémie (valeur normale à partir de " + s + " g/dL pour cette personne)."; cl = "attente"; } else t = "Dans les valeurs normales (≥ " + s + " g/dL)."; }
  else if (e === "glycemie") { const g = glycemie(C); if (g == null) return ""; if (g < 0.7) { t = "Glycémie basse (hypoglycémie) : donner du sucre si la personne peut avaler, urgence si confusion."; cl = "non"; } else if (g >= 2.0) { t = "Glycémie très élevée (≥ 2 g/L) : diabète probable, à confirmer."; cl = "non"; } else if (g >= 1.26 && C.vitaux.ajeun) { t = "Glycémie à jeun élevée (≥ 1,26 g/L) : diabète possible, à confirmer par une 2e mesure."; cl = "attente"; } else t = "Valeur sans alerte."; }
  else if (e === "crp") { const n = num(v); if (n == null) return ""; if (n >= 80) { t = "CRP très élevée : infection bactérienne probable."; cl = "non"; } else if (n >= 40) { t = "CRP élevée : infection bactérienne possible."; cl = "attente"; } else if (n < 10) t = "CRP normale : une infection bactérienne grave est peu probable."; else t = "CRP modérément élevée : souvent une infection virale."; }
  else if (e === "gb") { const n = num(v); if (n == null) return ""; if (n > 12000) { t = "Globules blancs élevés : en faveur d'une infection bactérienne."; cl = "attente"; } else if (n < 4000) { t = "Globules blancs bas : à interpréter par un médecin."; cl = "attente"; } else t = "Dans les valeurs habituelles (4 000 à 12 000)."; }
  else if (e === "creatinine" && v === "haute") { t = "Reins à surveiller : certains médicaments sont à éviter (metformine, nitrofurantoïne…)."; cl = "non"; }
  else if (e === "vih" && v === "pos") { t = "Test réactif : à confirmer selon l'algorithme national, avec conseil. Le traitement est gratuit."; cl = "attente"; }
  else if (B.EXAMENS[e].type === "choix") { t = "Résultat noté : " + B.EXAMENS[e].options[v] + "."; cl = "attente"; }
  else if (e === "bandelette") t = "Résultat noté : " + v.map(k => B.EXAMENS.bandelette.options[k]).join(", ") + ".";
  return t ? `<div class="interp ${cl}">${esc(t)}</div>` : "";
}
function validerResultats() {
  document.querySelectorAll("[data-ex]").forEach(el => { const e = el.dataset.ex; if (el.value === "") delete C.resultats[e]; else C.resultats[e] = el.value; });
  const ms = {}; document.querySelectorAll("[data-exm]").forEach(el => { ms[el.dataset.exm] = ms[el.dataset.exm] || []; if (el.checked) ms[el.dataset.exm].push(el.value); });
  Object.entries(ms).forEach(([k, l]) => { if (l.length) C.resultats[k] = l; else delete C.resultats[k]; });
  const u = $("#u_glyc"); if (u) C.unitesGlyc = u.value;
  journal("Résultats d'examens : " + Object.keys(C.resultats).join(", ")); aller("hypotheses");
}

/* 8. Conduite à tenir */
function hypothesesRetenues(a) {
  const acc = a.liste.filter(r => C.decisions[r.m.id] && C.decisions[r.m.id].statut === "accepte");
  if (acc.length) return acc;
  return a.liste.filter((r, i) => (i === 0 || r.p >= 0.2) && !(C.decisions[r.m.id] && C.decisions[r.m.id].statut === "refuse"));
}
function traitementsProposes(hyps, p) {
  const ctx = ctxPatient(p), out = [], vus = {};
  hyps.forEach(r => (r.m.pro.traitements || []).forEach(([med, ind]) => {
    if (med === "amox_enfant" && ctx.ageMois >= 180) return;
    if (med === "amox_adulte" && ctx.ageMois < 180) return;
    if (med === "artesunate_rectal" && ctx.ageMois >= 72) return;
    if (med === "al" && hyps.some(h => h.m.id === "palu_grave")) return; // paludisme grave : pas de traitement oral d'abord
    const cle = med; if (vus[cle]) { vus[cle].pour.push(r.m.nom); return; }
    const d = B.MEDS[med].dose(ctx); const o = { med, ind, pour: [r.m.nom], d }; vus[cle] = o; out.push(o);
  }));
  return out;
}
function securite(a, p, props) {
  const al = [], acc = props.filter(t => C.traitements[t.med] && C.traitements[t.med].statut === "accepte").map(t => t.med), r = C.resultats, f = a.f;
  const add = (n, t) => al.push({ n, t });
  if ((C.dangers.length || a.urgence.niveau === 1) && !C.refere) add("rouge", "Signe de danger ou urgence de niveau 1 : la référence immédiate n'est pas encore notée.");
  if (acc.some(m => ["al", "artesunate_inj", "artesunate_rectal"].includes(m)) && (r.tdr_palu === "neg" || r.ge === "neg") && !(r.tdr_palu === "pos" || r.ge === "pos")) add("rouge", "Antipaludique accepté alors que le TDR ou la goutte épaisse est négatif.");
  if (acc.includes("al") && !r.tdr_palu && !r.ge) add("jaune", "Antipaludique accepté sans test : l'OMS recommande de tester avant de traiter.");
  if ((f.has("fievre") || f.has("fievre_declaree")) && !r.tdr_palu && !r.ge) add("jaune", "Fièvre en zone de paludisme : le TDR n'est pas encore noté.");
  const antibio = acc.filter(m => B.MEDS[m].classe === "antibiotique");
  const ret = hypothesesRetenues(a).map(x => x.m.id);
  if (antibio.length && ret.every(id => ["rhume", "gastroenterite", "angine", "varicelle", "palu_simple"].includes(id))) add("jaune", "Antibiotique accepté alors que les diagnostics retenus n'en demandent pas en général (résistance aux antibiotiques).");
  if (antibio.length && num(r.crp) != null && num(r.crp) < 10) add("jaune", "Antibiotique accepté avec une CRP normale : vérifier l'indication.");
  if (acc.some(m => ["metformine", "nitrofurantoine"].includes(m))) { if (r.creatinine === "haute") add("rouge", "Créatinine élevée : metformine ou nitrofurantoïne à revoir."); else if (!r.creatinine) add("jaune", "Créatinine non connue avant metformine ou nitrofurantoïne."); }
  if (acc.includes("amlodipine") && !C.vitaux.ta2) add("jaune", "Hypertension à confirmer par une 2e mesure un autre jour avant de commencer un traitement à vie.");
  if (ctxPatient(p).ageMois < 180 && !ctxPatient(p).poids) add("rouge", "Poids de l'enfant manquant : les doses ne peuvent pas être calculées.");
  if (p.allergies && acc.length) add("jaune", "Allergie signalée (" + p.allergies + ") : vérifier chaque médicament.");
  if (p.enceinte && acc.length) add("jaune", "Femme enceinte : vérifier chaque médicament selon le trimestre.");
  if (f.has("hypoglycemie")) add("rouge", "Glycémie basse : donner du sucre ou du glucose maintenant.");
  return al;
}

/* ---------- Ordonnance pratique ----------
   Les médicaments et les doses viennent UNIQUEMENT de la table de doses (base.js), jamais inventés par l'IA.
   Soignant : ordonnance pré-remplie, modifiable, vérifiée, signée, imprimable.
   Patient : la proposition part au médecin sous forme de code ; il valide ou corrige en un clic et renvoie un
   code signé (ECDSA P-256) ; le patient voit l'ordonnance seulement après cette validation. */
function ligneDepuisMed(med, p) {
  const m = B.MEDS[med], ctx = ctxPatient(p), d = m.dose(ctx);
  return { id: uid("l"), med, nom: m.nom, dci: m.dci || "", forme: (m.formeP ? m.formeP(ctx) : m.forme) || "", voie: m.voie || "", poso: d.texte, duree: m.duree || "", qte: m.qte ? m.qte(ctx) : "", bloque: !!d.bloque, libre: false, nonSubst: false };
}
function syncOrdo(p) {
  C.ordo = C.ordo || [];
  const acc = Object.entries(C.traitements || {}).filter(([k, t]) => t.statut === "accepte").map(([k]) => k);
  C.ordo = C.ordo.filter(l => l.libre || acc.includes(l.med));
  acc.forEach(med => { if (!C.ordo.some(l => l.med === med)) C.ordo.push(ligneDepuisMed(med, p)); });
}
function verifOrdo(lignes, pat) {
  const al = [], add = (n, t) => al.push({ n, t }), norm = window.MG_NORM, allerg = norm(pat.allergies || "");
  const motsAllergie = allerg.split(/[^a-z]+/).filter(w => w.length >= 4);
  const noms = {};
  lignes.forEach(l => {
    const n = norm(l.nom), m = l.med && B.MEDS[l.med];
    if (B.CONTROLES.some(x => n.includes(x))) add("bloque", l.nom + " : médicament sous contrôle spécial. Il ne se prescrit pas avec Monganga (ordonnance papier réglementaire).");
    if (m && (m.allerg || []).some(k => allerg.includes(k) || (k.startsWith("penicill") && /penicill|amoxi|ampicil/.test(allerg)))) add("rouge", l.nom + " : allergie signalée (" + pat.allergies + ").");
    else if (motsAllergie.some(w => n.includes(w))) add("rouge", l.nom + " : le nom ressemble à une allergie signalée (" + pat.allergies + ").");
    if (l.libre) add("jaune", l.nom + " : ligne ajoutée à la main ; Monganga n'a pas vérifié la dose.");
    if (l.bloque) add("rouge", l.nom + " : la dose n'a pas pu être calculée (" + l.poso + ").");
    if (m && m.ciGrossesse && pat.enceinte) add("rouge", l.nom + " : contre-indiqué pendant la grossesse.");
    if (m && ["metformine", "nitrofurantoine"].includes(l.med) && pat.creatinineHaute) add("rouge", l.nom + " : créatinine élevée, à revoir.");
    if (noms[n]) add("jaune", l.nom + " : écrit deux fois."); noms[n] = 1;
    if (!l.poso.trim()) add("rouge", l.nom + " : posologie vide.");
    if (!String(l.qte || "").trim()) add("jaune", l.nom + " : quantité à délivrer à compléter (nombre de boîtes, flacons ou comprimés).");
    if (!String(l.duree || "").trim()) add("jaune", l.nom + " : durée du traitement à compléter.");
  });
  B.INTERACTIONS.forEach(([a, b, t]) => { if (lignes.some(l => a.includes(l.med)) && lignes.some(l => b.includes(l.med))) add("jaune", t); });
  if (pat.ageMois < 180 && !pat.poids && lignes.length) add("rouge", "Poids de l'enfant manquant : les doses ne peuvent pas être vérifiées.");
  return al;
}
function patOrdo(p) { const c = ctxPatient(p); return { allergies: p.allergies || "", enceinte: !!p.enceinte, ageMois: c.ageMois, poids: c.poids, creatinineHaute: (C && C.resultats && C.resultats.creatinine) === "haute" }; }
function editeurOrdo(lignes, cible, verrou) {
  return `<div class="ordo-ed">${lignes.map(l => `<div class="carte ligne-ordo">
      <div class="deux"><div><label>Médicament</label><input value="${esc(l.nom)}" ${verrou || !l.libre ? "readonly" : ""} onchange="App.ordoChamp('${cible}','${l.id}','nom',this.value)"></div>
      <div><label>Quantité à délivrer</label><input value="${esc(l.qte)}" ${verrou ? "readonly" : ""} onchange="App.ordoChamp('${cible}','${l.id}','qte',this.value)"></div></div>
      ${l.dci ? `<p class="petit">DCI : <b>${esc(l.dci)}</b> · ${esc(l.forme)}</p>` : ""}
      <label>Posologie (dose, nombre de prises par jour, moment)</label><textarea ${verrou ? "readonly" : ""} onchange="App.ordoChamp('${cible}','${l.id}','poso',this.value)">${esc(l.poso)}</textarea>
      <div class="deux"><div><label>Voie</label><input value="${esc(l.voie || "")}" ${verrou ? "readonly" : ""} placeholder="orale, rectale, cutanée…" onchange="App.ordoChamp('${cible}','${l.id}','voie',this.value)"></div>
      <div><label class="case"><input type="checkbox" ${l.nonSubst ? "checked" : ""} ${verrou ? "disabled" : ""} onchange="App.ordoChamp('${cible}','${l.id}','nonSubst',this.checked)"> Non substituable</label></div></div>
      <div class="deux"><div><label>Durée</label><input value="${esc(l.duree)}" ${verrou ? "readonly" : ""} onchange="App.ordoChamp('${cible}','${l.id}','duree',this.value)"></div>
      <div>${verrou ? "" : `<label>&nbsp;</label><button class="btn petit rouge" onclick="App.ordoRetirer('${cible}','${l.id}')">Retirer</button>`}</div></div>
      ${l.libre ? `<span class="badge non">Ligne à la main : dose non vérifiée par Monganga</span>` : `<span class="badge ok">Dose calculée par Monganga (table provisoire)</span>`}
    </div>`).join("") || `<p class="petit">Aucun médicament pour l'instant.</p>`}
    ${verrou ? "" : `<button class="btn petit second" onclick="App.ordoAjouter('${cible}')">+ Ajouter un médicament à la main</button>`}</div>`;
}
function lignesCible(cible) { if (cible === "consult") return C.ordo; const t = (S.teleconsults || []).find(x => x.id === cible); return t ? t.lignes : []; }
function apresModifOrdo(cible) {
  if (cible === "consult") { if (C.ordoSignee) { C.ordoSignee = null; journal("Ordonnance modifiée : signature retirée"); } }
  else { const t = S.teleconsults.find(x => x.id === cible); if (t && t.reponse) { t.reponse = null; } }
  sauver();
}
function blocOrdoPro(p, rougesNonLus) {
  syncOrdo(p);
  const al = verifOrdo(C.ordo, patOrdo(p)), bloque = al.some(x => x.n === "bloque"), r = S.reglages, sig = C.ordoSignee;
  return `<h2>Ordonnance</h2><p class="petit">Pré-remplie avec les traitements acceptés. Vous pouvez modifier la posologie, la durée et la quantité, retirer ou ajouter un médicament, puis signer.</p>
  ${editeurOrdo(C.ordo, "consult", !!sig)}
  ${al.map(x => `<div class="alerte ${x.n === "jaune" ? "jaune" : "rouge"}">${x.n === "jaune" ? "🟡" : "🔴"} ${esc(x.t)}</div>`).join("")}
  ${sig ? `<div class="alerte vert">🟢 Signée par ${esc(sig.nom)} (n° d'Ordre ${esc(sig.ordre)}) le ${dateHeure(sig.t)}. <button class="btn petit second" onclick="App.designer()">Modifier</button></div>`
    : `<button class="btn" ${!C.ordo.length || bloque || rougesNonLus ? "disabled" : ""} onclick="App.signer()">Signer l'ordonnance</button>${!r.soignant || !r.ordre ? `<p class="petit rouge-t">Avant de signer, écrivez votre nom et votre numéro d'Ordre dans Réglages.</p>` : ""}${rougesNonLus ? `<p class="petit rouge-t">Lisez et cochez d'abord les alertes rouges du filet de sécurité.</p>` : ""}`}
  <p><button class="btn bleu" ${sig ? "" : "disabled"} onclick="App.imprimer('ordonnance')">Imprimer ou enregistrer l'ordonnance en PDF</button></p>`;
}

/* Codes de téléconsultation (compressés, encodés) */
function b64url(u) { return b64(u).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function deb64url(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return deb64(s); }
async function flux(bytes, T) { const s = new Blob([bytes]).stream().pipeThrough(new T("deflate-raw")); return new Uint8Array(await new Response(s).arrayBuffer()); }
async function encoder(obj, pre) {
  const b = enc.encode(JSON.stringify(obj));
  if (window.CompressionStream) return pre + "1:" + b64url(await flux(b, CompressionStream));
  return pre + "0:" + b64url(b);
}
async function decoder(code, pre) {
  code = String(code || "").trim().replace(/\s+/g, "");
  const m = code.match(new RegExp("^" + pre + "([01]):(.+)$")); if (!m) throw new Error("Ce code n'est pas un code Monganga valide.");
  let b = deb64url(m[2]); if (m[1] === "1") { if (!window.DecompressionStream) throw new Error("Ce navigateur ne peut pas lire ce code."); b = await flux(b, DecompressionStream); }
  return JSON.parse(dec.decode(b));
}
async function cleSignature() {
  if (S.cleSignature) return S.cleSignature;
  const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  S.cleSignature = { priv: await crypto.subtle.exportKey("jwk", k.privateKey), pub: await crypto.subtle.exportKey("jwk", k.publicKey) }; sauver();
  return S.cleSignature;
}
async function signerObjet(p) {
  const k = await cleSignature(), priv = await crypto.subtle.importKey("jwk", k.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, priv, enc.encode(JSON.stringify(p)));
  return { p, pub: { kty: k.pub.kty, crv: k.pub.crv, x: k.pub.x, y: k.pub.y }, sig: b64url(sig) };
}
async function verifierObjet(o) {
  const pub = await crypto.subtle.importKey("jwk", Object.assign({ ext: true }, o.pub), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  return crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pub, deb64url(o.sig), enc.encode(JSON.stringify(o.p)));
}
async function empreinte(pub) { const h = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(pub.x + pub.y))); return [...h.slice(0, 4)].map(x => x.toString(16).padStart(2, "0")).join("").toUpperCase(); }

/* Patient : demande d'ordonnance */
function demandeDepuis(c, p) {
  const a = analyser(c, p), hyps = a.liste.filter((r, i) => i === 0 || r.p >= 0.2).slice(0, 3), ctx = ctxPatient(p);
  const props = traitementsProposes(hyps, p).filter(t => !t.d.bloque).map(t => { const l = ligneDepuisMed(t.med, p); return { med: l.med, nom: l.nom, dci: l.dci, forme: l.forme, voie: l.voie, poso: l.poso, duree: l.duree, qte: l.qte }; });
  return { t: "demande", v: 1, id: c.demande ? c.demande.id : uid("d"), date: maintenant(),
    patient: { nom: p.nom, sexe: p.sexe, age: ageTexte(p), ageMois: ctx.ageMois, poids: ctx.poids, enceinte: !!p.enceinte, allaite: !!p.allaite, allergies: p.allergies || "", antecedents: p.antecedents || [], traitements: p.traitements || "" },
    plaintes: Object.entries(c.reponses || {}).filter(e => e[1] === "oui").map(e => B.F[e[0]] ? (B.F[e[0]].p || B.F[e[0]].q || e[0]) : e[0]),
    douleurs: (c.douleurs || []).map(d => B.ZONES[d.zone].med + " " + d.intensite + "/10" + (d.type ? " (" + d.type.toLowerCase() + ")" : "") + (d.depuisN ? ", depuis " + d.depuisN + " " + d.depuisU : "")),
    dangers: c.dangers || [], vitaux: texteVitaux(c), creatinineHaute: (c.resultats || {}).creatinine === "haute",
    resultats: Object.entries(c.resultats || {}).map(([e, v]) => B.EXAMENS[e].nom + " : " + (B.EXAMENS[e].type === "choix" ? B.EXAMENS[e].options[v] : Array.isArray(v) ? v.map(k => B.EXAMENS[e].options[k]).join(", ") : v + " " + (B.EXAMENS[e].unite || ""))),
    urgence: a.urgence.niveau, hypotheses: hyps.map(r => ({ id: r.m.id, nom: r.m.nom, p: Math.round(r.p * 100) })), propositions: props };
}
function carteOrdoPatient(c) {
  if (c.ordoValidee) { const o = c.ordoValidee;
    if (o.statut === "refusee") return `<div class="carte orange"><b>Réponse du médecin</b><p>Le médecin ${esc(o.medecin.nom)} demande que vous soyez examiné en personne : ${esc(o.conseils || "")}</p></div>`;
    return `<div class="carte verte"><b>Ordonnance validée par un médecin</b><p class="petit">Signée par ${esc(o.medecin.nom)} (${esc(o.medecin.profession || "médecin")}, n° d'Ordre déclaré ${esc(o.medecin.ordre)}) le ${dateHeure(o.date)}. Signature vérifiée : le contenu n'a pas été modifié depuis. Empreinte du signataire : ${esc(o.empreinte)}. Dans ce prototype, APSA ne vérifie pas encore l'identité des médecins.</p>
      ${o.lignes.map(l => `<div class="ligne-patient"><b>${esc(l.nom)}</b>${l.qte ? " · " + esc(l.qte) : ""}<br>${esc(l.poso)}${l.duree ? " · " + esc(l.duree) : ""}${l.med && B.MEDS[l.med] && B.MEDS[l.med].expl ? `<br><span class="petit">${esc(B.MEDS[l.med].expl)}</span>` : ""}</div>`).join("")}
      ${o.conseils ? `<p><b>Conseils du médecin :</b> ${esc(o.conseils)}</p>` : ""}
      <button class="btn bleu" onclick="App.imprimerVoir('${c.id}','ordovalidee')">Imprimer ou enregistrer en PDF</button></div>`; }
  if (c.demande) return `<div class="carte bleue"><b>En attente de la validation d'un médecin</b>
    <p class="petit">Envoyez ce code à votre médecin (par exemple par WhatsApp). Il l'ouvre dans Monganga, version soignants, vérifie, corrige si besoin, et vous renvoie un code de réponse. La téléconsultation intégrée avec des médecins inscrits à l'Ordre n'est pas encore ouverte.</p>
    <textarea readonly class="code" id="code_dem_${c.id}">${esc(c.demandeCode || "")}</textarea>
    <button class="btn petit" onclick="App.copier('code_dem_${c.id}')">Copier le code</button> <button class="btn petit second" onclick="App.partagerCode('${c.id}')">Partager</button>
    <label>Coller ici la réponse du médecin</label><textarea id="rep_${c.id}" class="code" placeholder="MGR1:…"></textarea>
    <button class="btn" onclick="App.ouvrirReponse('${c.id}')">Ouvrir la réponse</button></div>`;
  return `<div class="carte"><b>Médicaments</b><p>Monganga prépare une proposition d'ordonnance selon vos plaintes et vos résultats, mais <b>vous ne la recevez qu'après la validation d'un médecin</b>. Évitez de prendre des antibiotiques ou des antipaludiques sans test et sans avis d'un soignant.</p>
    <button class="btn bleu" onclick="App.demanderOrdo('${c.id}')">Demander une ordonnance à un médecin</button></div>`;
}

/* Soignant : valider une demande de téléconsultation */
function ecranValider(id) {
  if (!pro()) return `<div class="carte orange">Cette page est réservée à la version soignants (Réglages).</div>`;
  S.teleconsults = S.teleconsults || [];
  const t = id && S.teleconsults.find(x => x.id === id);
  if (!t) return `<h1>Demandes de téléconsultation</h1>
    <div class="carte"><label>Coller le code reçu du patient</label><textarea id="code_in" class="code" placeholder="MGD1:…"></textarea><button class="btn" onclick="App.ouvrirDemande()">Ouvrir la demande</button></div>
    ${S.teleconsults.slice().reverse().map(x => `<a class="carte lien" href="#valider/${x.id}"><b>${esc(x.demande.patient.nom)}</b> · ${esc(x.demande.patient.age)} · reçue le ${dateHeure(x.recue)}<br><span class="petit">${x.reponse ? (x.reponse.p.statut === "validee" ? "Validée" : "Refusée") + " le " + dateHeure(x.reponse.p.date) : "À traiter"}</span></a>`).join("")}`;
  const d = t.demande, pt = d.patient, al = verifOrdo(t.lignes, { allergies: pt.allergies, enceinte: pt.enceinte, ageMois: pt.ageMois, poids: pt.poids, creatinineHaute: d.creatinineHaute }), bloque = al.some(x => x.n === "bloque");
  return `<p><a class="btn petit second" href="#valider">← Toutes les demandes</a></p><h1>Demande de ${esc(pt.nom)}</h1>
  <div class="carte"><p><b>${pt.sexe === "F" ? "Femme" : "Homme"}, ${esc(pt.age)}</b>${pt.poids ? " · " + esc(pt.poids) + " kg" : ""}${pt.enceinte ? " · <b>enceinte</b>" : ""}${pt.allaite ? " · allaite" : ""}<br>Allergies : ${esc(pt.allergies || "aucune signalée")} · Maladies connues : ${esc((pt.antecedents || []).join(", ") || "aucune")} · Traitements en cours : ${esc(pt.traitements || "aucun")}</p>
    ${d.dangers.length ? `<p class="rouge-t"><b>Signes de danger signalés :</b> ${esc(d.dangers.join(", "))}</p>` : ""}
    <p><b>Plaintes :</b> ${esc(d.plaintes.join(" ; ") || "—")}</p><p><b>Douleurs :</b> ${esc(d.douleurs.join(" ; ") || "—")}</p>
    <p><b>Mesures :</b> ${esc(d.vitaux || "—")}</p><p><b>Résultats :</b> ${esc(d.resultats.join(" ; ") || "aucun")}</p>
    <p><b>Hypothèses de Monganga :</b> ${esc(d.hypotheses.map(h => h.nom + " (" + h.p + " %)").join(", ") || "—")} · urgence ${d.urgence}/5</p></div>
  ${d.urgence <= 2 || d.dangers.length ? `<div class="alerte rouge">🔴 Urgence ${d.urgence}/5 : une consultation en personne est probablement nécessaire.</div>` : ""}
  <h2>Ordonnance proposée</h2>${editeurOrdo(t.lignes, t.id, !!t.reponse)}
  ${al.map(x => `<div class="alerte ${x.n === "jaune" ? "jaune" : "rouge"}">${x.n === "jaune" ? "🟡" : "🔴"} ${esc(x.t)}</div>`).join("")}
  <label>Conseils pour le patient</label><textarea id="conseils" ${t.reponse ? "readonly" : ""}>${esc(t.conseils || "")}</textarea>
  ${t.reponse ? `<div class="alerte vert">🟢 Réponse signée le ${dateHeure(t.reponse.p.date)}. Envoyez ce code au patient :</div><textarea readonly class="code" id="code_rep">${esc(t.code)}</textarea><button class="btn" onclick="App.copier('code_rep')">Copier le code de réponse</button> <button class="btn second" onclick="App.annulerReponse('${t.id}')">Modifier</button>`
    : `<p><button class="btn" ${!t.lignes.length || bloque ? "disabled" : ""} onclick="App.repondreDemande('${t.id}','validee')">Valider et signer</button> <button class="btn rouge" onclick="App.repondreDemande('${t.id}','refusee')">Refuser : le patient doit venir</button></p>${!S.reglages.soignant || !S.reglages.ordre ? `<p class="petit rouge-t">Écrivez d'abord votre nom et votre numéro d'Ordre dans Réglages.</p>` : ""}`}`;
}

function etapeConduite(p) {
  const a = analyser(C, p), hyps = hypothesesRetenues(a);
  C.resume = hyps.map(h => h.m.simple).slice(0, 2).join(", ") || "Sans piste claire";
  return pro() ? conduitePro(a, hyps, p) : conduitePatient(a, hyps, p);
}
function conduitePro(a, hyps, p) {
  const props = traitementsProposes(hyps, p), al = securite(a, p, props);
  const rouges = al.filter(x => x.n === "rouge"), lu = C.alertesLues;
  const refer = hyps.some(h => h.m.pro.referer) || a.urgence.niveau <= 2;
  return `<h1>Conduite à tenir</h1>${blocUrgence(a.urgence)}
  <div class="carte"><b>Diagnostics ${Object.values(C.decisions).some(d => d.statut === "accepte") ? "retenus" : "proposés (aucun n'est encore retenu)"}</b><ul>${hyps.map(h => `<li>${esc(h.m.nom)}</li>`).join("") || "<li>Aucun</li>"}</ul><button class="btn petit second" onclick="App.aller('hypotheses')">Revoir les hypothèses</button></div>
  <h2>Filet de sécurité</h2>
  ${al.length ? al.map(x => `<div class="alerte ${x.n}">${x.n === "rouge" ? "🔴" : "🟡"} ${esc(x.t)}</div>`).join("") : `<div class="alerte vert">🟢 Aucune alerte avec les informations données.</div>`}
  ${rouges.length ? `<label class="case"><input type="checkbox" ${lu ? "checked" : ""} onchange="App.alertesLues(this.checked)"> J'ai lu les alertes rouges et j'en tiens compte</label>` : ""}
  <h2>Traitement proposé</h2>
  ${props.length ? props.map(t => { const m = B.MEDS[t.med], st = C.traitements[t.med]; return `<div class="carte trt"><b>${esc(m.nom)}</b><div class="petit">Pour : ${esc(t.pour.join(", "))} · ${esc(t.ind)}</div>
    <div class="dose ${t.d.bloque ? "bloque" : ""}">${esc(t.d.texte)}</div>${t.d.alerte ? `<div class="petit rouge-t">${esc(t.d.alerte)}</div>` : ""}
    <div class="decision">${st ? `<span class="badge ${st.statut === "accepte" ? "ok" : "non"}">${st.statut === "accepte" ? "Accepté" : "Refusé" + (st.raison ? " : " + esc(st.raison) : "")}</span> <button class="btn petit second" onclick="App.traiter('${t.med}',null)">Changer</button>` : t.d.bloque ? `<span class="badge non">Dose non calculable</span> <button class="btn petit second" onclick="App.traiter('${t.med}','refuse')">Noter refusé</button>` : `<button class="btn petit" onclick="App.traiter('${t.med}','accepte')">Accepter</button> <button class="btn petit second" onclick="App.traiter('${t.med}','refuse')">Refuser</button>`}</div></div>`; }).join("") : `<p class="petit">Pas de médicament calculé pour ces diagnostics dans cette version : suivre le protocole national.</p>`}
  ${hyps.map(h => `<div class="carte petit"><b>${esc(h.m.nom)} :</b> ${esc(h.m.pro.conseils)}</div>`).join("")}
  <h2>Référence</h2>
  <div class="carte ${refer ? "rouge-clair" : ""}">${refer ? "<b>Une référence est recommandée.</b> " : ""}<label class="case"><input type="checkbox" ${C.refere ? "checked" : ""} onchange="App.referer(this.checked)"> Je réfère ce patient</label>${C.refere ? `<label>Vers quelle structure ?</label><input id="ref_vers" value="${esc(C.refereVers || "")}" onchange="App.refVers(this.value)" placeholder="Ex. : Hôpital général de référence">` : ""}</div>
  ${blocOrdoPro(p, rouges.length && !lu)}
  <h2>Autres documents</h2>
  <p><button class="btn bleu" onclick="App.imprimer('reference')">Lettre de référence</button> <button class="btn second" onclick="App.imprimer('resume')">Résumé de consultation</button></p>
  <button class="btn" onclick="App.terminer()">Terminer et enregistrer la consultation</button>`;
}
function conduitePatient(a, hyps, p) {
  const u = a.urgence.niveau;
  return `<h1>${esc(T("t_que_faire"))}</h1>${blocUrgence(a.urgence)}
  ${hyps.length ? `<div class="carte"><b>Pistes principales</b>${hyps.slice(0, 3).map(h => `<p><b>${esc(h.m.simple)}</b> : ${esc(h.m.patient)}</p>`).join("")}</div>` : ""}
  ${u <= 2 ? `<div class="carte rouge-clair"><b>Médicaments</b><p>Avec ce niveau d'urgence, il faut être examiné en personne aujourd'hui : la téléconsultation ne suffit pas.</p></div>` : carteOrdoPatient(C)}
  <div class="carte rouge-clair"><b>Allez tout de suite au centre de santé ou à l'hôpital si :</b><ul><li>la respiration devient difficile ou très rapide ;</li><li>il y a des convulsions, une grande somnolence ou une confusion ;</li><li>la personne ne peut plus boire, vomit tout, ou urine très peu ;</li><li>la douleur devient très forte, ou la fièvre ne baisse pas après 2 jours ;</li><li>il y a un saignement, ou pour un enfant, s'il devient plus malade.</li></ul></div>
  <div class="carte"><b>Résumé pour le soignant</b><p class="petit">À montrer à votre soignant si vous allez en consultation.</p>
    <button class="btn bleu" onclick="App.imprimer('resume')">Voir le résumé pour le soignant</button> <button class="btn second" onclick="App.partager()">Partager le résumé</button></div>
  <button class="btn" onclick="App.terminer()">Terminer et enregistrer</button>`;
}
async function traiter(med, statut) {
  if (statut === null) { delete C.traitements[med]; journal("Décision de traitement annulée : " + med); sauver(); return rendre(); }
  let raison = ""; if (statut === "refuse") { const r = await demander("Pourquoi refusez-vous ce traitement ? (facultatif)", { champ: true }); if (r === null) return; raison = r; }
  const p = profil(C.profilId), d = B.MEDS[med].dose(ctxPatient(p));
  C.traitements[med] = { statut, raison, texte: d.texte, nom: B.MEDS[med].nom, t: maintenant() };
  journal((statut === "accepte" ? "Traitement accepté : " : "Traitement refusé : ") + B.MEDS[med].nom + (raison ? " (" + raison + ")" : "")); if (C.ordoSignee) { C.ordoSignee = null; journal("Ordonnance modifiée : signature retirée"); } syncOrdo(p); sauver(); rendre();
}
function terminer() {
  const p = profil(C.profilId), a = analyser(C, p);
  C.statut = "terminée"; C.fin = maintenant();
  C.analyse = { urgence: a.urgence.niveau, top: a.liste.slice(0, 5).map(r => ({ id: r.m.id, p: Math.round(r.p * 100) })) };
  if (a.urgence.niveau >= 3) C.suivi = new Date(Date.now() + 2 * 86400000).toISOString();
  journal("Consultation terminée"); const id = C.id; sauver(); C = null; toast("Consultation enregistrée" + (ANONYME ? " (mode anonyme : rien n'est gardé après fermeture)" : "") + ".");
  location.hash = "#voir/" + id;
}

/* ---------- Documents imprimables ---------- */
function entete(titre) {
  const r = S.reglages;
  return `<div class="doc-entete"><img src="logo-apsa.png" alt="APSA"><div><b>${esc(r.structure || "Structure de santé (à renseigner dans Réglages)")}</b><br>${esc(r.ville || "")}</div></div>
  <div class="filigrane">PROTOTYPE MONGANGA · NON AUTORISÉ · NE PAS UTILISER POUR SOIGNER</div>
  <h1 class="doc-titre">${esc(titre)}</h1>`;
}
function blocPatient(c, p) {
  return `<p><b>Patient :</b> ${esc(p.nom)} · ${p.sexe === "F" ? "Femme" : "Homme"} · ${ageTexte(p)}${ctxPatient(p).poids ? " · " + ctxPatient(p).poids + " kg" : ""}${p.enceinte ? " · enceinte" : ""}<br><b>Date :</b> ${dateHeure(c.date)}${p.allergies ? `<br><b>Allergies :</b> ${esc(p.allergies)}` : ""}</p>`;
}
function texteVitaux(c) {
  const v = c.vitaux || {}, l = [];
  if (v.temp) l.push("T° " + v.temp + " °C"); if (v.fr) l.push("FR " + v.fr + "/min"); if (v.pouls) l.push("Pouls " + v.pouls + "/min"); if (v.spo2) l.push("SpO2 " + v.spo2 + " %");
  if (v.tas) l.push("TA " + v.tas + "/" + (v.tad || "?") + " mmHg"); if (v.glyc) l.push("Glycémie " + v.glyc + " " + (v.unite === "mmol" ? "mmol/L" : "g/L")); if (v.pb) l.push("PB " + v.pb + " mm"); if (v.poids) l.push("Poids " + v.poids + " kg");
  return l.join(" · ");
}
/* Ordonnance conforme aux mentions habituelles d'une ordonnance médicale (OMS, Guide de la bonne prescription ;
   usages de l'Ordre des médecins). Aucun modèle officiel propre à la RD Congo n'a été trouvé : à confirmer avec le CNOM et l'ACOREP. */
function numeroOrdo() { const d = new Date(), z = n => String(n).padStart(2, "0"); const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let x = ""; const r = crypto.getRandomValues(new Uint8Array(5)); r.forEach(v => x += a[v % a.length]); return "MG-" + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + "-" + x; }
function initiales(nom) { return String(nom || "").split(/\s+/).filter(Boolean).map(w => w[0].toUpperCase() + ".").join(""); }
function qrSvg(texte) {
  if (!window.qrcode) return "";
  try { window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs["UTF-8"]; const q = window.qrcode(0, "M"); q.addData(texte); q.make(); return q.createSvgTag({ cellSize: 2, margin: 2, scalable: false }); } catch (e) { return ""; }
}
function docOrdonnance(c, p, valide) {
  const v = valide ? c.ordoValidee : null, r = S.reglages, ctx = ctxPatient(p);
  const sg = v ? Object.assign({ t: v.date, numero: v.numero }, v.medecin) : c.ordoSignee;
  const lignes = v ? v.lignes : (c.ordo || []);
  const st = sg && sg.structure ? { nom: sg.structure, adresse: v ? v.medecin.adresse : r.adresse, tel: v ? v.medecin.tel : r.telStructure, ville: v ? v.medecin.ville : r.ville } : { nom: r.structure, adresse: r.adresse, tel: r.telStructure, ville: r.ville };
  const num = sg && sg.numero ? sg.numero : "(attribué à la signature)";
  const qrTexte = ["ORDONNANCE MONGANGA (PROTOTYPE APSA)", "N° " + num, "Date : " + (sg ? dateHeure(sg.t) : "non signée"), "Prescripteur : " + (sg ? sg.nom + " · Ordre " + sg.ordre : "—"),
    "Patient : " + initiales(p.nom) + " · " + ageTexte(p), "Médicaments : " + lignes.map(l => l.dci || l.nom).join(", "), v ? "Signature électronique vérifiée, empreinte " + v.empreinte : "", "Vérification en ligne : pas encore disponible"].filter(Boolean).join("\n");
  const ligne = (l, i) => `<li><b>${esc(l.dci ? l.dci.toUpperCase() : l.nom)}</b>${l.forme ? `, ${esc(l.forme)}` : ""}${l.nonSubst ? ` <b class="rouge-t">· NON SUBSTITUABLE</b>` : ""}
      <br>Posologie : ${esc(l.poso)}${l.voie ? `<br>Voie : ${esc(l.voie)}` : ""}<br>Durée du traitement : ${esc(l.duree || "………")}<br>Quantité à délivrer : <b>${esc(l.qte || "………")}</b>
      ${v && l.med && B.MEDS[l.med] && B.MEDS[l.med].expl ? `<br><i>Pour le patient : ${esc(B.MEDS[l.med].expl)}</i>` : ""}</li>`;
  return `<div class="doc-entete"><img src="logo-apsa.png" alt="APSA"><div><b>${esc(st.nom || "Structure de santé (à renseigner dans Réglages)")}</b><br>${esc([st.adresse, st.ville].filter(Boolean).join(", "))}${st.tel ? "<br>Tél. : " + esc(st.tel) : ""}</div></div>
  <div class="filigrane">PROTOTYPE MONGANGA · NON AUTORISÉ · NE PAS UTILISER POUR SOIGNER</div>
  <div class="ordo-tete"><div><h2>ORDONNANCE MÉDICALE</h2><p>N° <b>${esc(num)}</b><br>Date et heure : <b>${sg ? dateHeure(sg.t) : dateHeure(maintenant())}</b>${v ? "<br>Téléconsultation" : ""}</p></div><div class="qr">${sg ? qrSvg(qrTexte) : ""}</div></div>
  <div class="ordo-cadres"><div><b>Prescripteur</b><br>${esc(sg ? sg.nom : r.soignant || "………")}<br>Qualité : ${esc((sg ? sg.profession : r.profession) || "………")}<br>N° d'inscription à l'Ordre : ${esc((sg ? sg.ordre : r.ordre) || "………")}</div>
    <div><b>Patient</b><br>${esc(p.nom)}<br>${p.sexe === "F" ? "Femme" : "Homme"} · ${ageTexte(p)}${ctx.poids ? " · Poids : " + ctx.poids + " kg" : (ctx.ageMois < 180 ? " · Poids : ………" : "")}${p.enceinte ? "<br><b>Enceinte</b>" : ""}${p.allaite ? "<br>Allaite" : ""}<br>Allergies : ${esc(p.allergies || "aucune connue")}</div></div>
  ${lignes.length ? `<ol class="ordo">${lignes.map(ligne).join("")}</ol>` : "<p>Aucun médicament.</p>"}
  <p class="ordo-fin">Fin de l'ordonnance : ${lignes.length} (${["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"][lignes.length] || lignes.length}) médicament${lignes.length > 1 ? "s" : ""}. Aucune ligne ne peut être ajoutée en dessous.</p><div class="barre"></div>
  ${v && v.conseils ? `<p><b>Conseils :</b> ${esc(v.conseils)}</p>` : ""}
  <div class="signature"><p>${sg ? "Signé électroniquement le " + dateHeure(sg.t) + (v ? "<br>Signature électronique vérifiée, empreinte " + esc(v.empreinte) : "") : "<b>Non signée</b>"}</p><div class="cachet">Signature et cachet du prescripteur</div></div>
  <p class="ordo-pied">Établie avec Monganga · APSA</p>`;
}

function docConsult(c, p, type) {
  const a = analyser(c, p), hyps = (() => { const Cs = C; C = c; const h = hypothesesRetenues(a); C = Cs; return h; })();
  const r = S.reglages, signe = `<div class="signature"><p>${type === "ordonnance" ? "Prescripteur" : "Soignant"} : ${esc(r.soignant || "………………………")} ${r.profession ? "(" + esc(r.profession) + ")" : ""}<br>N° d'inscription à l'Ordre : ${esc(r.ordre || "………………")}</p><p>Signature et cachet :<br><br><br></p></div>`;
  const pied = `<p class="petit doc-pied">Document produit le ${dateHeure(maintenant())} avec Monganga (APSA), prototype non autorisé. Il ne remplace pas l'examen et la décision d'un soignant.</p>`;
  const douleurs = (c.douleurs || []).length ? `<div class="doc-corps">${svgCorps("face", c.douleurs, false, 120)}${svgCorps("dos", c.douleurs, false, 120)}</div><ul>${c.douleurs.map(d => `<li><b>${esc(B.ZONES[d.zone].med)}</b> : ${resumeDouleur(d)}</li>`).join("")}</ul>` : "<p>Pas de douleur localisée.</p>";
  const plaintes = Object.entries(c.reponses || {}).filter(([k, v]) => v === "oui").map(([k]) => B.F[k] ? B.F[k].p : k);
  if (type === "ordonnance" || type === "ordovalidee") return docOrdonnance(c, p, type === "ordovalidee");
  const corps = `<h2>Motif et plaintes</h2><p>${esc((c.motifs || []).map(m => (B.MOTIFS.find(x => x.id === m) || {}).nom).filter(Boolean).join(", ") || "—")}</p>${plaintes.length ? `<p>${esc(plaintes.join(" ; "))}.</p>` : ""}
    ${(c.dangers || []).length ? `<p class="rouge-t"><b>Signes de danger :</b> ${esc(c.dangers.map(d => { for (const l of Object.values(B.DANGERS)) { const x = l.find(y => y[0] === d); if (x) return x[1]; } return d; }).join(" ; "))}</p>` : ""}
    <h2>Localisation des douleurs</h2>${douleurs}
    <h2>Mesures</h2><p>${esc(texteVitaux(c) || "Non mesurées")}</p>
    <h2>Examens</h2><p>${Object.entries(c.resultats || {}).map(([e, v]) => esc(B.EXAMENS[e].nom + " : " + (B.EXAMENS[e].type === "choix" ? B.EXAMENS[e].options[v] : Array.isArray(v) ? v.map(k => B.EXAMENS[e].options[k]).join(", ") : v + " " + (B.EXAMENS[e].unite || "")))).join("<br>") || "Aucun résultat"}</p>
    <h2>${pro() ? "Hypothèses" : "Pistes proposées par Monganga (à vérifier)"}</h2><ul>${hyps.map(h => `<li>${esc(pro() ? h.m.nom : h.m.simple)}</li>`).join("") || "<li>Aucune piste claire</li>"}</ul>
    <p><b>Niveau d'urgence :</b> ${a.urgence.niveau} sur 5 (${esc(B.URGENCES[a.urgence.niveau].nom)})</p>
    ${Object.values(c.traitements || {}).filter(t => t.statut === "accepte").length ? `<h2>Traitement donné</h2><ul>${Object.values(c.traitements).filter(t => t.statut === "accepte").map(t => `<li>${esc(t.nom)} : ${esc(t.texte)}</li>`).join("")}</ul>` : ""}
    ${(c.photos || []).length ? `<h2>Photos</h2><div class="photos">${c.photos.map(ph => `<img src="${ph.src}" alt="photo">`).join("")}</div>` : ""}`;
  if (type === "reference") return entete("Lettre de référence") + blocPatient(c, p) + `<p><b>Référé vers :</b> ${esc(c.refereVers || "…………………………")}</p><p>Cher confrère, chère consœur, je vous adresse ce patient pour prise en charge. Voici le résumé de la consultation.</p>` + corps + signe + pied;
  return entete(pro() ? "Résumé de consultation" : "Résumé pour le soignant") + blocPatient(c, p) + corps + (pro() ? signe : "") + pied;
}
let IMPRESSION = null;
function imprimer(type) { IMPRESSION = { id: C ? C.id : IMPRESSION && IMPRESSION.id, type }; journal("Document : " + type); sauver(); location.hash = "#imprimer"; }
function ecranImprimer() {
  if (!IMPRESSION) return "<p>Rien à imprimer.</p>";
  const c = S.consultations.find(x => x.id === IMPRESSION.id), p = c && profil(c.profilId); if (!c || !p) return "<p>Consultation introuvable.</p>";
  const avert = /^ordo/.test(IMPRESSION.type) ? `<div class="alerte jaune no-print">🟡 Prototype non autorisé : les doses viennent d'une table provisoire, à valider par le comité scientifique APSA. La vérification en ligne du code QR n'existe pas encore. Relisez chaque ligne avant de signer et de remettre l'ordonnance.</div>` : "";
  return avert + `<div class="no-print"><button class="btn" onclick="window.print()">Imprimer ou enregistrer en PDF</button> <button class="btn second" onclick="App.copierDoc()">Copier le texte</button> <button class="btn second" onclick="history.back()">Retour</button></div><div class="document">${docConsult(c, p, IMPRESSION.type)}</div>`;
}
function texteResume(c, p) {
  const a = analyser(c, p);
  return "Résumé Monganga (APSA, prototype, ne remplace pas un soignant)\n" + p.nom + ", " + ageTexte(p) + (p.enceinte ? ", enceinte" : "") + "\nDate : " + dateHeure(c.date) +
    "\nDouleurs : " + ((c.douleurs || []).map(d => B.ZONES[d.zone].med + " " + d.intensite + "/10").join(", ") || "aucune") +
    "\nPlaintes : " + Object.entries(c.reponses || {}).filter(e => e[1] === "oui").map(e => B.F[e[0]].p).join(", ") +
    "\nMesures : " + (texteVitaux(c) || "non mesurées") +
    "\nPistes : " + a.liste.slice(0, 3).map(r => r.m.simple).join(", ") + "\nNiveau d'urgence : " + a.urgence.niveau + "/5";
}
async function partager() {
  const p = profil(C.profilId), t = texteResume(C, p);
  if (navigator.share) { try { await navigator.share({ title: "Résumé Monganga", text: t }); journal("Résumé partagé"); sauver(); return; } catch (e) { } }
  try { await navigator.clipboard.writeText(t); toast("Résumé copié : vous pouvez le coller dans un message à votre soignant."); journal("Résumé copié"); sauver(); } catch (e) { toast("Partage impossible sur ce téléphone."); }
}

/* ---------- Dossiers ---------- */
function ecranDossiers() {
  return `<h1>Dossiers</h1><p class="petit">${ANONYME ? "Mode anonyme : ces dossiers disparaîtront quand vous fermerez Monganga." : "Chiffrés sur ce téléphone avec votre code secret."}</p>
  ${S.profils.length ? S.profils.map(p => { const cs = S.consultations.filter(c => c.profilId === p.id && c.statut === "terminée"); return `<a class="carte lien" href="#profil/${p.id}"><b>${esc(p.nom)}</b> · ${p.sexe === "F" ? "F" : "M"} · ${ageTexte(p)}<br><span class="petit">${cs.length} consultation(s)${cs.length ? " · dernière le " + dateCourte(cs[cs.length - 1].date) : ""}</span></a>`; }).join("") : "<p>Aucun dossier pour le moment.</p>"}
  <a class="btn" href="#consult" onclick="App.nouvelle()">Nouvelle consultation</a>`;
}
function ecranProfil(id) {
  const p = profil(id); if (!p) return "<p>Dossier introuvable.</p>";
  const cs = S.consultations.filter(c => c.profilId === id && c.statut === "terminée").reverse();
  const dern = cs[0];
  return `<h1>${esc(p.nom)}</h1><p>${p.sexe === "F" ? "Femme" : "Homme"} · ${ageTexte(p)}${p.poids ? " · " + esc(p.poids) + " kg" : ""}${p.enceinte ? " · enceinte" : ""}</p>
  ${(p.antecedents || []).length ? `<p class="petit">Maladies connues : ${esc(p.antecedents.join(", "))}</p>` : ""}${p.allergies ? `<p class="petit">Allergies : ${esc(p.allergies)}</p>` : ""}
  ${dern && dern.douleurs.length ? `<div class="carte"><b>Douleurs à la dernière consultation (${dateCourte(dern.date)})</b><div class="doc-corps">${svgCorps("face", dern.douleurs, false, 130)}${svgCorps("dos", dern.douleurs, false, 130)}</div></div>` : ""}
  <h2>Consultations</h2>${cs.length ? cs.map(c => `<a class="carte lien" href="#voir/${c.id}"><b>${dateHeure(c.date)}</b> · ${c.mode === "pro" ? "soignant" : "patient"}<br><span class="petit">${esc(c.resume || "")} · urgence ${c.analyse ? c.analyse.urgence : "?"}/5${c.suivi ? " · contrôle le " + dateCourte(c.suivi) : ""}</span></a>`).join("") : "<p class='petit'>Aucune consultation terminée.</p>"}
  <h2>Modifier</h2>${formProfil(p)}
  <button class="btn rouge" onclick="App.supprimerProfil('${id}')">Supprimer ce dossier</button>`;
}
function ecranVoir(id) {
  const c = S.consultations.find(x => x.id === id), p = c && profil(c.profilId); if (!c || !p) return "<p>Consultation introuvable.</p>";
  return `<p><button class="btn second petit" onclick="location.hash='#profil/${p.id}'">← Dossier de ${esc(p.nom)}</button>
  ${c.mode === "pro" ? `<button class="btn bleu petit" onclick="App.imprimerVoir('${id}','reference')">Lettre de référence</button>` : ""} <button class="btn petit" onclick="App.imprimerVoir('${id}','resume')">Résumé</button></p>
  ${c.mode !== "pro" ? carteOrdoPatient(c) : (c.ordoSignee ? `<p><button class="btn bleu petit" onclick="App.imprimerVoir('${id}','ordonnance')">Ordonnance signée</button></p>` : "")}
  <div class="document">${docConsult(c, p, "resume")}</div>
  <details class="carte"><summary><b>Journal (date et heure de chaque action)</b></summary><table class="tab">${(c.journal || []).map(j => `<tr><td>${dateHeure(j.t)}</td><td>${esc(j.a)}</td></tr>`).join("")}</table></details>`;
}

/* ---------- Bibliothèque ---------- */
function ecranBiblio() {
  const g = {}; B.MAL.forEach(m => { (g[m.groupe] = g[m.groupe] || []).push(m); });
  return `<h1>${pro() ? "Bibliothèque médicale" : "Comprendre les maladies"}</h1><p class="petit">${esc(B.statut)}</p>
  ${Object.entries(g).map(([k, l]) => `<h2>${esc(k)}</h2><div class="grille">${l.map(m => `<a class="tuile" href="#maladie/${m.id}"><b>${esc(pro() ? m.nom : m.simple)}</b>${m.nePasManquer ? `<span class="rouge-t">À ne pas manquer</span>` : ""}</a>`).join("")}</div>`).join("")}`;
}
function ecranMaladie(id) {
  const m = B.MAL.find(x => x.id === id); if (!m) return "<p>Fiche introuvable.</p>";
  const signes = Object.entries(m.poids).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => B.F[x[0]].p);
  return `<p><button class="btn second petit" onclick="history.back()">← Retour</button></p><h1>${esc(pro() ? m.nom : m.simple)}</h1>
  <p><span class="badge">${esc(m.groupe)}</span> ${m.nePasManquer ? `<span class="badge non">À ne pas manquer</span>` : ""} <span class="badge" style="color:${B.URGENCES[m.urg].couleur}">Urgence habituelle : ${esc(B.URGENCES[m.urg].nom)}</span></p>
  <div class="carte"><b>Signes</b><p>${esc(signes.join(" ; "))}</p></div>
  <div class="carte"><b>Examens utiles</b><ul>${(m.examens || []).map(e => `<li>${esc(B.EXAMENS[e].nom)}</li>`).join("") || "<li>Examen clinique</li>"}</ul></div>
  ${pro() ? `<div class="carte"><b>Conduite</b><p>${esc(m.pro.conseils)}</p>${(m.pro.traitements || []).length ? `<ul>${m.pro.traitements.map(([md, ind]) => `<li>${esc(B.MEDS[md].nom)} : ${esc(ind)}</li>`).join("")}</ul>` : ""}${m.pro.referer ? "<p><b>Référence recommandée.</b></p>" : ""}</div>` : `<div class="carte"><b>Conseils</b><p>${esc(m.patient)}</p></div>`}
  <p class="petit">Source de rédaction : ${esc(m.source)}. Fiche provisoire, à valider par le comité scientifique.</p>`;
}

/* ---------- Réglages ---------- */
function ecranReglages() {
  const r = S.reglages;
  return `<h1>Réglages</h1>
  <div class="carte"><h2>Version</h2>
    ${choixVersion()}
    <p class="petit">La version soignants affiche les traitements et les doses. Elle est réservée aux professionnels de santé.</p></div>
  <div class="carte"><h2>Soignant et structure</h2>
    <label>Nom du soignant</label><input id="r_soignant" value="${esc(r.soignant)}">
    <label>Profession</label><input id="r_profession" value="${esc(r.profession)}" placeholder="Ex. : infirmier titulaire, médecin">
    <label>Numéro d'inscription à l'Ordre</label><input id="r_ordre" value="${esc(r.ordre)}">
    <label>Nom de la structure (en-tête des documents)</label><input id="r_structure" value="${esc(r.structure)}">
    <label>Adresse de la structure</label><input id="r_adresse" value="${esc(r.adresse || "")}" placeholder="Avenue, numéro, quartier, commune">
    <label>Téléphone de la structure</label><input id="r_telStructure" value="${esc(r.telStructure || "")}" inputmode="tel">
    <label>Ville</label><input id="r_ville" value="${esc(r.ville)}">
    <label>Numéro d'urgence de votre ville (vérifié par vous)</label><input id="r_urgence" value="${esc(r.urgence)}">
    <button class="btn" onclick="App.enregistrerReglages()">Enregistrer</button></div>
  ${ANONYME ? "" : `<div class="carte"><h2>Sécurité</h2><button class="btn second" onclick="App.changerCode()">Changer le code secret</button> <button class="btn second" onclick="App.verrouiller()">Verrouiller maintenant</button></div>`}
  <div class="carte"><h2>Abonnement</h2><p class="petit">30 jours d'essai gratuit, puis abonnement mensuel payé par Airtel Money.</p><a class="btn second" href="#abonnement">Voir mon abonnement</a></div>
  <div class="carte"><h2>Mes données</h2><p class="petit">Rien n'est envoyé sur internet. Vous pouvez tout effacer à tout moment.</p><button class="btn rouge" onclick="App.effacerTout(false)">Effacer toutes mes données</button></div>
  <div class="carte"><h2>À propos</h2><p>Monganga (« médecin » en lingala) · ${esc(B.version)}</p><p class="petit">${esc(B.statut)} Références de rédaction : OMS (PCIME, paludisme, HEARTS, PEN, AWaRe, mhGAP), programmes nationaux de la RD Congo.</p>
    <p class="petit">Application créée par APSA, Actions pour la Promotion de la Santé en Afrique · Tél. et WhatsApp : +243 999 870 833 · contact@apsasante.com</p>
    <p><a class="btn petit second" href="guide/Guide-utilisation-Monganga.pdf" target="_blank">Guide d'utilisation (PDF)</a> <a class="btn petit second" href="guide/Guide-utilisation-Monganga.docx">Guide (Word)</a></p></div>`;
}
async function mode(m) {
  if (m === "pro" && !S.reglages.declarePro) {
    if (!(await demander("La version soignants est réservée aux professionnels de santé (médecins, infirmiers, dentistes, sages-femmes et autres). Confirmez-vous être un professionnel de santé ?", { ok: "Oui, je suis soignant" }))) return rendre();
    S.reglages.declarePro = true;
  }
  S.reglages.mode = m; sauver(); toast(m === "pro" ? "Version soignants" : "Version patients"); rendre();
}
function enregistrerReglages() { ["soignant", "profession", "ordre", "structure", "adresse", "telStructure", "ville", "urgence"].forEach(k => { S.reglages[k] = $("#r_" + k).value.trim(); }); sauver(); toast("Réglages enregistrés."); }
async function changerCode() {
  const r = await demander("Nouveau code secret (4 à 8 chiffres)", { champ: true, type: "password", champ2: "Confirmez le nouveau code" }); if (!r) return; const a = r[0]; if (!/^\d{4,8}$/.test(a)) return toast("Le code doit avoir 4 à 8 chiffres.");
  if (r[1] !== a) return toast("Les deux codes sont différents.");
  const sel = crypto.getRandomValues(new Uint8Array(16)); CLE = await deriver(a, sel);
  LS.set(CLE_COFFRE, JSON.stringify({ v: 1, sel: b64(sel), iv: "", ct: "" })); sauver(); toast("Code changé.");
}
async function effacerTout(depuisCode) {
  if (!(await demander("Effacer TOUTES les données de Monganga sur ce téléphone ? Cette action est définitive.", { ok: "Effacer tout", danger: true }))) return;
  LS.del(CLE_COFFRE); S = null; CLE = null; C = null; ANONYME = false; location.hash = ""; toast("Toutes les données ont été effacées."); rendre();
}

/* ---------- Actions exposées ---------- */
window.App = {
  ...window.MG_ABO_ACTIONS,
  async choisirVersion(v) { await mode(v); if (S.reglages.mode === v) { S.reglages.versionChoisie = true; sauver(); rendre(); } },
  rendre, verrouiller, aller, zone, enregistrerZone, retirerZone, validerDangers, validerCorps, repondre, chrono, validerMesures, photo, retirerPhoto,
  voix, voixParler, voixComprendre, voixRelire, voixConfirmer, picto, dire,
  voixFermer() { if (RECO) { try { RECO.stop(); } catch (e) { } } const m = $("#modaleVoix"); if (m) m.remove(); },
  langue(code) { window.MG_LANGUE = code; LS.set("monganga-langue", code); document.documentElement.lang = code; if (S) { S.reglages.langue = code; sauver(); } const st = (window.MG_LANG[code] || {}).statut; if (code !== "fr" && st) toast(window.MG_LANG[code].nom + " : " + st + ". Ce qui n'est pas traduit reste en français."); rendre(); },
  decider, preciser, validerResultats, traiter, terminer, imprimer, partager, enregistrerProfil, mode, enregistrerReglages, changerCode, effacerTout,
  async code(existe) {
    const pin = $("#pin").value;
    if (!/^\d{4,8}$/.test(pin)) return toast("Le code doit avoir 4 à 8 chiffres.");
    if (!existe) { if ($("#pin2").value !== pin) return toast("Les deux codes sont différents."); await creerCoffre(pin); toast("Vos dossiers chiffrés sont prêts."); return rendre(); }
    if (ESSAIS >= 5) return toast("Trop d'essais. Attendez 30 secondes.");
    const ok = await ouvrirCoffre(pin);
    if (!ok) { ESSAIS++; if (ESSAIS >= 5) setTimeout(() => { ESSAIS = 0; }, 30000); return toast("Code incorrect."); }
    ESSAIS = 0; rendre();
  },
  vu() { VU = true; LS.set(CLE_VU, "1"); rendre(); },
  async copierDoc() { const d = $(".document"); try { await navigator.clipboard.writeText(d.innerText); toast("Texte copié."); } catch (e) { toast("Copie impossible ici."); } },
  anonyme() { ANONYME = true; S = videS(); toast("Mode anonyme : rien ne sera gardé."); rendre(); },
  nouvelle() { const e = S.consultations.find(c => c.statut === "en cours"); if (e && !(e.profilId || e.douleurs.length)) S.consultations = S.consultations.filter(x => x !== e); else if (e) { e.statut = "abandonnée"; } nouvelleConsult(); VUE = "face"; setTimeout(rendre, 0); },
  reprendre(id) { C = S.consultations.find(c => c.id === id); setTimeout(rendre, 0); },
  choisirProfil(id) { C.profilId = id; journal("Personne : " + profil(id).nom); aller("danger"); },
  vue(v) { VUE = v; rendre(); },
  alertesLues(v) { C.alertesLues = v; journal(v ? "Alertes rouges lues" : "Alertes rouges non lues"); sauver(); rendre(); },
  referer(v) { C.refere = v; journal(v ? "Patient référé" : "Référence annulée"); sauver(); rendre(); },
  refVers(v) { C.refereVers = v; journal("Référé vers : " + v); sauver(); },
  suiviFait(id) { const c = S.consultations.find(x => x.id === id); c.suiviFait = maintenant(); sauver(); rendre(); },
  async supprimerProfil(id) { if (!(await demander("Supprimer ce dossier et toutes ses consultations ?", { ok: "Supprimer", danger: true }))) return; S.profils = S.profils.filter(p => p.id !== id); S.consultations = S.consultations.filter(c => c.profilId !== id); sauver(); location.hash = "#dossiers"; },
  imprimerVoir(id, type) { IMPRESSION = { id, type }; location.hash = "#imprimer"; },
  ordoChamp(cible, id, champ, v) { const l = lignesCible(cible).find(x => x.id === id); if (!l) return; l[champ] = v; if (cible === "consult") journal("Ordonnance : " + l.nom + ", " + champ + " modifié"); apresModifOrdo(cible); rendre(); },
  async ordoRetirer(cible, id) { const ls = lignesCible(cible), l = ls.find(x => x.id === id); if (!l) return;
    if (cible === "consult" && l.med && C.traitements && C.traitements[l.med]) { C.traitements[l.med].statut = "refuse"; C.traitements[l.med].raison = "retiré de l'ordonnance"; }
    ls.splice(ls.indexOf(l), 1); if (cible === "consult") journal("Ordonnance : " + l.nom + " retiré"); apresModifOrdo(cible); rendre(); },
  async ordoAjouter(cible) {
    const r = await demander("Ajouter un médicament à la main", { champ: "Nom générique (DCI), forme et dosage (ex. : Ibuprofène comprimé 400 mg)", champ2: "Posologie (ex. : 1 comprimé 3 fois par jour après le repas)", type2: "text", ok: "Ajouter" });
    if (!r || !r[0] || !r[0].trim()) return; const nom = r[0].trim(), n = window.MG_NORM(nom);
    if (B.CONTROLES.some(x => n.includes(x))) { await demander("Médicament sous contrôle spécial", { texte: nom + " ne peut pas être prescrit avec Monganga. Il demande une ordonnance papier réglementaire.", ok: "Compris", seulOk: true }); return; }
    lignesCible(cible).push({ id: uid("l"), med: null, nom, dci: "", forme: "", voie: "", poso: (r[1] || "").trim(), duree: "", qte: "", libre: true, nonSubst: false });
    if (cible === "consult") journal("Ordonnance : ligne ajoutée à la main, " + nom); apresModifOrdo(cible); rendre(); },
  async signer() {
    const r = S.reglages; if (!r.soignant || !r.ordre) { toast("Écrivez votre nom et votre numéro d'Ordre dans Réglages."); location.hash = "#reglages"; return; }
    const p = profil(C.profilId), al = verifOrdo(C.ordo, patOrdo(p));
    if (al.some(x => x.n === "bloque")) return;
    const ok = await demander("Signer l'ordonnance", { texte: "Vous signez en tant que " + r.soignant + " (n° d'Ordre " + r.ordre + "). Vous confirmez avoir vérifié chaque médicament, sa dose et sa durée" + (al.length ? ", ainsi que les " + al.length + " alerte(s) affichée(s)" : "") + ".", ok: "Je signe" });
    if (!ok) return; C.ordoSignee = { nom: r.soignant, ordre: r.ordre, profession: r.profession || "", structure: r.structure || "", t: maintenant(), numero: numeroOrdo() }; journal("Ordonnance signée par " + r.soignant); sauver(); rendre(); },
  designer() { C.ordoSignee = null; journal("Signature retirée pour modifier l'ordonnance"); sauver(); rendre(); },
  async demanderOrdo(id) {
    const c = S.consultations.find(x => x.id === id), p = profil(c.profilId);
    const ok = await demander("Demander une ordonnance", { texte: "Monganga va préparer un code avec vos plaintes, vos mesures, vos résultats et une proposition de médicaments. Vous l'enverrez vous-même à un médecin de votre choix. Le code contient des informations de santé : ne l'envoyez qu'à un soignant.", ok: "Préparer le code" });
    if (!ok) return; const d = demandeDepuis(c, p); c.demande = { id: d.id, t: maintenant() }; c.demandeCode = await encoder(d, "MGD"); journal("Demande d'ordonnance préparée"); sauver(); rendre(); },
  async copier(idEl) { const e = document.getElementById(idEl); try { await navigator.clipboard.writeText(e.value); toast("Code copié."); } catch (er) { e.select(); toast("Sélectionnez le code et copiez-le."); } },
  async partagerCode(id) { const c = S.consultations.find(x => x.id === id), t = "Demande d'ordonnance Monganga (à ouvrir dans Monganga, version soignants) :\n" + c.demandeCode;
    if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { } }
    location.href = "https://wa.me/?text=" + encodeURIComponent(t); },
  async ouvrirReponse(id) {
    const c = S.consultations.find(x => x.id === id), code = (document.getElementById("rep_" + id) || {}).value;
    try { const o = await decoder(code, "MGR");
      if (!o || !o.p || o.p.t !== "reponse") throw new Error("Ce code n'est pas une réponse de médecin.");
      if (o.p.demandeId !== c.demande.id) throw new Error("Cette réponse correspond à une autre demande.");
      if (!(await verifierObjet(o))) throw new Error("La signature ne correspond pas : la réponse a peut-être été modifiée.");
      c.ordoValidee = Object.assign({}, o.p, { empreinte: await empreinte(o.pub) }); journal("Réponse du médecin reçue : " + (o.p.statut === "validee" ? "ordonnance validée" : "examen en personne demandé")); sauver(); rendre();
    } catch (e) { toast(e.message || "Code illisible."); } },
  async ouvrirDemande() {
    const code = ($("#code_in") || {}).value;
    try { const d = await decoder(code, "MGD"); if (!d || d.t !== "demande") throw new Error("Ce code n'est pas une demande d'ordonnance.");
      S.teleconsults = S.teleconsults || []; let t = S.teleconsults.find(x => x.demande.id === d.id);
      if (!t) { t = { id: uid("t"), recue: maintenant(), demande: d, lignes: (d.propositions || []).map(l => Object.assign({ id: uid("l"), libre: !l.med || !B.MEDS[l.med] }, l)), conseils: "" }; S.teleconsults.push(t); }
      sauver(); location.hash = "#valider/" + t.id;
    } catch (e) { toast(e.message || "Code illisible."); } },
  async repondreDemande(id, statut) {
    const t = S.teleconsults.find(x => x.id === id), r = S.reglages;
    if (!r.soignant || !r.ordre) { toast("Écrivez votre nom et votre numéro d'Ordre dans Réglages."); location.hash = "#reglages"; return; }
    t.conseils = ($("#conseils") || {}).value || "";
    if (statut === "refusee" && !t.conseils.trim()) { const x = await demander("Pourquoi le patient doit-il venir ?", { champ: "Message pour le patient", ok: "Envoyer" }); if (!x || !x.trim()) return; t.conseils = x; }
    if (statut === "validee") { const ok = await demander("Valider et signer", { texte: "Vous signez cette ordonnance de téléconsultation en tant que " + r.soignant + " (n° d'Ordre " + r.ordre + ") pour " + t.demande.patient.nom + ".", ok: "Je signe" }); if (!ok) return; }
    const charge = { t: "reponse", v: 1, demandeId: t.demande.id, statut, numero: numeroOrdo(), lignes: statut === "validee" ? t.lignes.map(l => ({ med: l.med, nom: l.nom, dci: l.dci || "", forme: l.forme || "", voie: l.voie || "", poso: l.poso, duree: l.duree, qte: l.qte, libre: !!l.libre, nonSubst: !!l.nonSubst })) : [], conseils: t.conseils,
      medecin: { nom: r.soignant, profession: r.profession || "", ordre: r.ordre, structure: r.structure || "", adresse: r.adresse || "", tel: r.telStructure || "", ville: r.ville || "" }, date: maintenant() };
    t.reponse = await signerObjet(charge); t.code = await encoder(t.reponse, "MGR"); sauver(); rendre(); },
  annulerReponse(id) { const t = S.teleconsults.find(x => x.id === id); t.reponse = null; t.code = ""; sauver(); rendre(); }
};

(function () { const sel = $("#langue"); const c = LS.get("monganga-langue") || "fr"; window.MG_LANGUE = window.MG_LANG[c] ? c : "fr"; document.documentElement.lang = window.MG_LANGUE; sel.innerHTML = Object.entries(window.MG_LANG).map(([k, l]) => `<option value="${k}" ${k === window.MG_LANGUE ? "selected" : ""}>${esc(l.nom)}</option>`).join(""); })();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => { });
rendre();
