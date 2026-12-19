/* Boyekoli — serveur partagé (étape 2), créé pour APSA.
   Cloudflare Worker + base D1 (comptes, cours, paiements, directs) + fichiers des enseignants.
   - Fichiers : dans D1 par morceaux (sans carte bancaire) ou dans R2 si le lien FICHIERS existe.
   - Directs vidéo : Cloudflare Realtime (SFU). Réglages secrets : SFU_APP_ID et SFU_APP_SECRET.
   - Premier administrateur : réglage secret CODE_INSTALLATION (choisi par APSA dans Cloudflare).
   Aucun mot de passe n'est écrit dans ce code. */

const MORCEAU = 1572864;            // 1,5 Mio par ligne D1 (une ligne D1 doit rester sous 2 Mo)
const PARTIE = MORCEAU * 4;         // 6 Mio par envoi depuis le téléphone (R2 demande au moins 5 Mio)
const MAX_D1 = 80 * 1024 * 1024;    // taille maximale d'un fichier rangé dans D1
const MAX_R2 = 500 * 1024 * 1024;   // taille maximale d'un fichier rangé dans R2
const JOUR = 864e5;
const SESSION_JOURS = 60;
const ITERATIONS = 10000;           // PBKDF2 : reste dans la limite de temps du plan gratuit
const TYPES_OK = /^(application\/pdf|audio\/[\w.+-]+|video\/[\w.+-]+|image\/(png|jpeg|webp)|application\/msword|application\/vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|presentationml\.presentation)|application\/vnd\.ms-powerpoint)$/;
const FORMULES_DIRECT_DEFAUT = ["plus"];

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS comptes (id TEXT PRIMARY KEY, role TEXT NOT NULL, ident TEXT UNIQUE NOT NULL, parent TEXT, pin TEXT NOT NULL, data TEXT NOT NULL, cree INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS comptes_parent ON comptes(parent)`,
  `CREATE TABLE IF NOT EXISTS sessions (jeton TEXT PRIMARY KEY, compte_id TEXT NOT NULL, expire INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS tentatives (cle TEXT PRIMARY KEY, n INTEGER NOT NULL, debut INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS cours (id TEXT PRIMARY KEY, prof_id TEXT NOT NULL, statut TEXT NOT NULL, data TEXT NOT NULL, cree INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS notes (cours_id TEXT NOT NULL, compte_id TEXT NOT NULL, note INTEGER NOT NULL, date INTEGER NOT NULL, PRIMARY KEY (cours_id, compte_id))`,
  `CREATE TABLE IF NOT EXISTS fichiers (id TEXT PRIMARY KEY, cours_id TEXT NOT NULL, prof_id TEXT NOT NULL, nom TEXT NOT NULL, type TEXT NOT NULL, taille INTEGER NOT NULL, stockage TEXT NOT NULL, upload_id TEXT, complet INTEGER NOT NULL DEFAULT 0, cree INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS morceaux (fichier_id TEXT NOT NULL, n INTEGER NOT NULL, octets BLOB NOT NULL, PRIMARY KEY (fichier_id, n))`,
  `CREATE TABLE IF NOT EXISTS parties (fichier_id TEXT NOT NULL, n INTEGER NOT NULL, etag TEXT NOT NULL, PRIMARY KEY (fichier_id, n))`,
  `CREATE TABLE IF NOT EXISTS directs (id TEXT PRIMARY KEY, prof_id TEXT NOT NULL, statut TEXT NOT NULL, debut INTEGER NOT NULL, data TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS salle_sessions (session_id TEXT PRIMARY KEY, direct_id TEXT NOT NULL, compte_id TEXT NOT NULL, cree INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS pistes (id INTEGER PRIMARY KEY AUTOINCREMENT, direct_id TEXT NOT NULL, compte_id TEXT NOT NULL, session_id TEXT NOT NULL, track TEXT NOT NULL, kind TEXT NOT NULL, actif INTEGER NOT NULL, cree INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS pistes_direct ON pistes(direct_id, actif)`,
  `CREATE TABLE IF NOT EXISTS presence (direct_id TEXT NOT NULL, compte_id TEXT NOT NULL, nom TEXT NOT NULL, role TEXT NOT NULL, main INTEGER NOT NULL DEFAULT 0, parole INTEGER NOT NULL DEFAULT 0, vu INTEGER NOT NULL, PRIMARY KEY (direct_id, compte_id))`,
  `CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, direct_id TEXT NOT NULL, compte_id TEXT NOT NULL, nom TEXT NOT NULL, texte TEXT NOT NULL, cree INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS messages_direct ON messages(direct_id, id)`,
  `CREATE TABLE IF NOT EXISTS resultats (id TEXT PRIMARY KEY, compte_id TEXT NOT NULL, data TEXT NOT NULL, date INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS resultats_compte ON resultats(compte_id)`,
  `CREATE TABLE IF NOT EXISTS vues (compte_id TEXT NOT NULL, lecon TEXT NOT NULL, date INTEGER NOT NULL, PRIMARY KEY (compte_id, lecon))`,
  `CREATE TABLE IF NOT EXISTS demandes (id TEXT PRIMARY KEY, compte_id TEXT NOT NULL, par TEXT NOT NULL, statut TEXT NOT NULL, data TEXT NOT NULL, date INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS codes_utilises (nonce TEXT PRIMARY KEY, compte_id TEXT NOT NULL, date INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS reglages (cle TEXT PRIMARY KEY, valeur TEXT NOT NULL)`,
];

let pret = null;
function initialiser(db) {
  if (!pret) pret = db.batch(SCHEMA.map(s => db.prepare(s))).catch(e => { pret = null; throw e; });
  return pret;
}

/* ---------- Outils ---------- */
class Refus extends Error { constructor(msg, statut) { super(msg); this.statut = statut || 400; } }
const refus = (m, s) => { throw new Refus(m, s); };
function json(d, statut, entetes) {
  return new Response(JSON.stringify(d), { status: statut || 200, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }, entetes || {}) });
}
function uid(p) { const a = new Uint8Array(9); crypto.getRandomValues(a); return (p || "") + Date.now().toString(36) + [...a].map(x => (x % 36).toString(36)).join(""); }
function hex(buf) { return [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, "0")).join(""); }
async function sha(s) { return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))); }
function b64u(buf) { let s = ""; new Uint8Array(buf).forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function deb64u(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; const b = atob(s); return Uint8Array.from(b, c => c.charCodeAt(0)); }
function chiffres(t) { return String(t || "").replace(/\D/g, ""); }
// Numéro de téléphone : les 9 derniers chiffres (+243 970 000 001, 0970000001 et 970000001 donnent le même compte)
function tel9(t) { const d = chiffres(t); return d.length > 9 ? d.slice(-9) : d; }
function texte(v, max) { return String(v == null ? "" : v).trim().slice(0, max || 200); }
function egal(a, b) { if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
function lireJSON(t, d) { try { return JSON.parse(t); } catch (e) { return d; } }

async function hacher(mdp, sel) {
  sel = sel || b64u(crypto.getRandomValues(new Uint8Array(16)));
  const cle = await crypto.subtle.importKey("raw", new TextEncoder().encode(mdp), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(sel), iterations: ITERATIONS }, cle, 256);
  return `pbkdf2$${ITERATIONS}$${sel}$${b64u(bits)}`;
}
async function verifierMdp(mdp, stocke) {
  const [, , sel] = String(stocke).split("$"); if (!sel) return false;
  return egal(await hacher(mdp, sel), stocke);
}

/* ---------- Comptes ---------- */
function compteDe(ligne) {
  if (!ligne) return null;
  const d = lireJSON(ligne.data, {});
  return Object.assign(d, { id: ligne.id, role: ligne.role, parentId: ligne.parent || undefined, cree: ligne.cree });
}
async function lireCompte(env, id) { return compteDe(await env.DB.prepare("SELECT * FROM comptes WHERE id = ?").bind(id).first()); }
async function ecrireCompte(env, c) {
  const { id, role, parentId, cree, ...reste } = c;
  await env.DB.prepare("UPDATE comptes SET data = ? WHERE id = ?").bind(JSON.stringify(reste), id).run();
}
function public_(c) { return { id: c.id, role: c.role, nom: c.nom, statut: c.statut }; }

async function moi(req, env) {
  const m = /(?:^|;\s*)boy_s=([A-Za-z0-9_-]+)/.exec(req.headers.get("Cookie") || "");
  if (!m) return null;
  const ligne = await env.DB.prepare("SELECT c.* , s.expire FROM sessions s JOIN comptes c ON c.id = s.compte_id WHERE s.jeton = ?").bind(await sha(m[1])).first();
  if (!ligne || ligne.expire < Date.now()) return null;
  return compteDe(ligne);
}
async function ouvrirSession(env, compteId, url) {
  const jeton = b64u(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare("INSERT INTO sessions (jeton, compte_id, expire) VALUES (?, ?, ?)").bind(await sha(jeton), compteId, Date.now() + SESSION_JOURS * JOUR).run();
  const secure = new URL(url).protocol === "https:" ? "; Secure" : "";
  return `boy_s=${jeton}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_JOURS * 86400}${secure}`;
}
const COOKIE_VIDE = "boy_s=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0";

async function limiter(env, cles) {
  const n = Date.now();
  for (const cle of cles) {
    const t = await env.DB.prepare("SELECT * FROM tentatives WHERE cle = ?").bind(cle).first();
    if (t && n - t.debut < 15 * 60e3 && t.n >= 10) refus("Trop d'essais. Réessaie dans 15 minutes.", 429);
  }
}
async function echec(env, cles) {
  const n = Date.now();
  for (const cle of cles) await env.DB.prepare(`INSERT INTO tentatives (cle, n, debut) VALUES (?, 1, ?) ON CONFLICT(cle) DO UPDATE SET n = CASE WHEN ? - debut > 900000 THEN 1 ELSE n + 1 END, debut = CASE WHEN ? - debut > 900000 THEN ? ELSE debut END`).bind(cle, n, n, n, n).run();
}
async function reussite(env, cles) { for (const cle of cles) await env.DB.prepare("DELETE FROM tentatives WHERE cle = ?").bind(cle).run(); }

/* ---------- Réglages et abonnements ---------- */
async function reglages(env) {
  const { results } = await env.DB.prepare("SELECT * FROM reglages").all();
  const r = {}; results.forEach(l => r[l.cle] = lireJSON(l.valeur, null)); return r;
}
function formuleActive(c) {
  const n = Date.now();
  if (c.abonnement && c.abonnement.fin > n) return c.abonnement.formule;
  if (c.essaiFin && c.essaiFin > n) return "plus";
  return null;
}
function actif(c) { return !!formuleActive(c); }
function formulesDirect(r) {
  if (Array.isArray(r.formulesEleve) && r.formulesEleve.some(f => "direct" in f)) return r.formulesEleve.filter(f => f.direct).map(f => f.id);
  return FORMULES_DIRECT_DEFAUT;
}
function accesDirect(m, d, r) {
  if (!m) return false;
  if (m.role === "admin" || m.id === d.prof_id) return true;
  if (m.role !== "eleve") return false;
  const f = formuleActive(m); if (!f || !formulesDirect(r).includes(f)) return false;
  return !d.niveau || d.niveau === m.niveau;
}
async function enfantsActifs(env, parentId) {
  const { results } = await env.DB.prepare("SELECT * FROM comptes WHERE parent = ?").bind(parentId).all();
  return results.map(compteDe).some(actif);
}
async function accesFichiers(env, m, cours) {
  if (!m) return false;
  if (m.role === "admin" || m.id === cours.prof_id) return true;
  if (cours.statut !== "valide") return false;
  if (m.role === "eleve") return actif(m);
  if (m.role === "enseignant") return m.statut === "valide";
  if (m.role === "parent") return enfantsActifs(env, m.id);
  return false;
}

/* ---------- État envoyé au téléphone ---------- */
function coursPourClient(l, fichiers, notes) {
  const d = lireJSON(l.data, {});
  return Object.assign(d, { id: l.id, profId: l.prof_id, statut: l.statut, cree: l.cree,
    fichiers: fichiers.filter(f => f.cours_id === l.id && f.complet).map(f => ({ id: f.id, nom: f.nom, type: f.type, taille: f.taille })),
    notes: notes.filter(n => n.cours_id === l.id).map(n => ({ compteId: n.compte_id, note: n.note })) });
}
function directPourClient(l, m, r) {
  const d = lireJSON(l.data, {}); const acces = accesDirect(m, Object.assign({}, d, { prof_id: l.prof_id }), r);
  const o = Object.assign(d, { id: l.id, profId: l.prof_id, statut: l.statut, date: l.debut, acces });
  if (!acces) delete o.lien;
  return o;
}
async function etat(env, m) {
  const r = await reglages(env); const db = env.DB;
  const out = { serveur: true, moi: null, comptes: [], coursProfs: [], directs: [], resultats: [], vues: {}, demandes: [], reglages: {},
    capacites: { direct: !!(env.SFU_APP_ID && env.SFU_APP_SECRET), stockage: env.FICHIERS ? "r2" : "d1", maxFichier: env.FICHIERS ? MAX_R2 : MAX_D1, partie: PARTIE },
    installe: !!(await db.prepare("SELECT id FROM comptes WHERE role = 'admin' LIMIT 1").first()) };
  ["formulesEleve", "formulesEnseignant", "remiseFamille", "essaiJours", "tauxDollar", "durees"].forEach(k => { if (r[k] != null) out.reglages[k] = r[k]; });
  const admin = m && m.role === "admin";
  const coursL = (await db.prepare(admin ? "SELECT * FROM cours ORDER BY cree DESC" : "SELECT * FROM cours WHERE statut = 'valide' OR prof_id = ? ORDER BY cree DESC").bind(...(admin ? [] : [m ? m.id : ""])).all()).results;
  const ids = coursL.map(c => c.id);
  const fich = ids.length ? (await db.prepare(`SELECT id, cours_id, nom, type, taille, complet FROM fichiers WHERE cours_id IN (${ids.map(() => "?").join(",")})`).bind(...ids).all()).results : [];
  const notes = ids.length ? (await db.prepare(`SELECT * FROM notes WHERE cours_id IN (${ids.map(() => "?").join(",")})`).bind(...ids).all()).results : [];
  out.coursProfs = coursL.map(l => coursPourClient(l, fich, notes));
  const dirL = (await db.prepare("SELECT * FROM directs WHERE statut != 'annule' AND debut > ? ORDER BY debut").bind(Date.now() - 30 * JOUR).all()).results;
  out.directs = dirL.map(l => directPourClient(l, m, r));
  const profIds = new Set([...coursL.map(c => c.prof_id), ...dirL.map(d => d.prof_id)]);
  let comptes = [];
  if (admin) comptes = (await db.prepare("SELECT * FROM comptes ORDER BY cree").all()).results.map(compteDe);
  else {
    if (m) comptes.push(m);
    if (m && m.role === "parent") comptes.push(...(await db.prepare("SELECT * FROM comptes WHERE parent = ?").bind(m.id).all()).results.map(compteDe));
    const manquants = [...profIds].filter(id => !comptes.some(c => c.id === id));
    if (manquants.length) comptes.push(...(await db.prepare(`SELECT * FROM comptes WHERE id IN (${manquants.map(() => "?").join(",")})`).bind(...manquants).all()).results.map(compteDe).map(public_));
  }
  out.comptes = comptes;
  if (m) {
    out.moi = m;
    const suivis = m.role === "parent" ? comptes.filter(c => c.parentId === m.id).map(c => c.id).concat(m.id) : [m.id];
    const q = admin ? db.prepare("SELECT * FROM resultats ORDER BY date DESC LIMIT 500") : db.prepare(`SELECT * FROM resultats WHERE compte_id IN (${suivis.map(() => "?").join(",")}) ORDER BY date DESC LIMIT 1000`).bind(...suivis);
    out.resultats = (await q.all()).results.map(l => Object.assign(lireJSON(l.data, {}), { id: l.id, compteId: l.compte_id, date: l.date }));
    const vq = admin ? null : db.prepare(`SELECT * FROM vues WHERE compte_id IN (${suivis.map(() => "?").join(",")})`).bind(...suivis);
    if (vq) (await vq.all()).results.forEach(v => { (out.vues[v.compte_id] = out.vues[v.compte_id] || {})[v.lecon] = v.date; });
    const dq = admin ? db.prepare("SELECT * FROM demandes ORDER BY date DESC LIMIT 300") : db.prepare("SELECT * FROM demandes WHERE par = ? OR compte_id = ? ORDER BY date DESC LIMIT 50").bind(m.id, m.id);
    out.demandes = (await dq.all()).results.map(l => Object.assign(lireJSON(l.data, {}), { id: l.id, compteId: l.compte_id, statut: l.statut, date: l.date }));
  }
  return out;
}

/* ---------- Codes d'activation (signés par la clé privée d'APSA, qui reste sur son téléphone) ---------- */
async function verifierCode(env, r, code) {
  const [v, p, s] = String(code || "").replace(/\s+/g, "").split(".");
  if (v !== "BOY1" || !p || !s) refus("Ce code n'a pas le bon format.");
  const cles = [].concat(r.clesPubliques || [], lireJSON(env.CLES_PUBLIQUES || "[]", []));
  for (const k of cles) {
    try {
      const cle = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: k.x, y: k.y }, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
      if (await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, cle, deb64u(s), new TextEncoder().encode(p))) return JSON.parse(new TextDecoder().decode(deb64u(p)));
    } catch (e) { /* clé suivante */ }
  }
  refus("Code non valide.");
}
async function prolonger(env, c, formule, jours) {
  const base = Math.max(Date.now(), (c.abonnement && c.abonnement.fin) || 0);
  c.abonnement = { formule, fin: base + jours * JOUR, depuis: Date.now() };
  await ecrireCompte(env, c);
  await env.DB.prepare("UPDATE demandes SET statut = 'activee' WHERE compte_id = ? AND statut = 'envoyee'").bind(c.id).run();
}

/* ---------- Cloudflare Realtime (SFU) ---------- */
async function sfu(env, methode, chemin, corps) {
  const base = (env.SFU_URL || "https://rtc.live.cloudflare.com/v1") + "/apps/" + env.SFU_APP_ID;
  const r = await fetch(base + chemin, { method: methode, headers: { Authorization: "Bearer " + env.SFU_APP_SECRET, "Content-Type": "application/json" }, body: corps ? JSON.stringify(corps) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errorCode) refus("Le service vidéo a refusé la demande (" + (j.errorDescription || r.status) + ").", 502);
  return j;
}
async function serveursIce(env) {
  const l = [{ urls: "stun:stun.cloudflare.com:3478" }];
  if (env.TURN_KEY_ID && env.TURN_KEY_TOKEN) {
    try {
      const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`, { method: "POST", headers: { Authorization: "Bearer " + env.TURN_KEY_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify({ ttl: 14400 }) });
      const j = await r.json();
      const s = j.iceServers; if (Array.isArray(s)) l.push(...s); else if (s) l.push(s);
    } catch (e) { /* STUN seul */ }
  }
  return l;
}
async function sessionSalle(env, m, d, sessionId) {
  if (sessionId) {
    const s = await env.DB.prepare("SELECT * FROM salle_sessions WHERE session_id = ?").bind(sessionId).first();
    if (!s || s.compte_id !== m.id || s.direct_id !== d.id) refus("Session vidéo inconnue.", 403);
    return sessionId;
  }
  const j = await sfu(env, "POST", "/sessions/new");
  await env.DB.prepare("INSERT INTO salle_sessions (session_id, direct_id, compte_id, cree) VALUES (?, ?, ?, ?)").bind(j.sessionId, d.id, m.id, Date.now()).run();
  return j.sessionId;
}

/* ---------- Fichiers ---------- */
function plage(req, total) {
  const h = req.headers.get("Range"); const x = h && /^bytes=(\d*)-(\d*)$/.exec(h.trim());
  if (!x) return null;
  let debut, fin;
  if (x[1] === "") { const n = +x[2]; debut = Math.max(0, total - n); fin = total - 1; }
  else { debut = +x[1]; fin = x[2] === "" ? total - 1 : Math.min(+x[2], total - 1); }
  if (debut > fin || debut >= total) return "invalide";
  return { debut, fin };
}
function entetesFichier(f) {
  const type = TYPES_OK.test(f.type) ? f.type : "application/octet-stream";
  const enLigne = /^(application\/pdf|audio\/|video\/|image\/)/.test(type);
  return { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox", "Content-Disposition": `${enLigne ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(f.nom)}` };
}
async function servirFichier(req, env, f) {
  const h = entetesFichier(f); let p = plage(req, f.taille);
  if (p === "invalide") return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${f.taille}` } });
  if (f.stockage === "r2") {
    if (!env.FICHIERS) refus("Stockage des fichiers indisponible.", 503);
    const o = await env.FICHIERS.get("fichiers/" + f.id, p ? { range: { offset: p.debut, length: p.fin - p.debut + 1 } } : undefined);
    if (!o) refus("Fichier introuvable.", 404);
    if (p) return new Response(o.body, { status: 206, headers: Object.assign(h, { "Content-Range": `bytes ${p.debut}-${p.fin}/${f.taille}`, "Content-Length": String(p.fin - p.debut + 1) }) });
    return new Response(o.body, { headers: Object.assign(h, { "Content-Length": String(f.taille) }) });
  }
  if (p) {
    p.fin = Math.min(p.fin, p.debut + 4 * MORCEAU - 1);   // au plus 6 Mio par réponse : le lecteur redemande la suite
    const a = Math.floor(p.debut / MORCEAU), b = Math.floor(p.fin / MORCEAU);
    const { results } = await env.DB.prepare("SELECT n, octets FROM morceaux WHERE fichier_id = ? AND n BETWEEN ? AND ? ORDER BY n").bind(f.id, a, b).all();
    const sortie = new Uint8Array(p.fin - p.debut + 1);
    for (const l of results) {
      const o = new Uint8Array(l.octets); const pos = l.n * MORCEAU;
      const de = Math.max(p.debut, pos), a2 = Math.min(p.fin, pos + o.length - 1);
      if (a2 >= de) sortie.set(o.subarray(de - pos, a2 - pos + 1), de - p.debut);
    }
    return new Response(sortie, { status: 206, headers: Object.assign(h, { "Content-Range": `bytes ${p.debut}-${p.fin}/${f.taille}`, "Content-Length": String(sortie.length) }) });
  }
  const total = Math.ceil(f.taille / MORCEAU); let n = 0;
  const flux = new ReadableStream({
    async pull(ctrl) {
      if (n >= total) return ctrl.close();
      const { results } = await env.DB.prepare("SELECT n, octets FROM morceaux WHERE fichier_id = ? AND n BETWEEN ? AND ? ORDER BY n").bind(f.id, n, n + 3).all();
      results.forEach(l => ctrl.enqueue(new Uint8Array(l.octets))); n += 4;
    },
  });
  return new Response(flux, { headers: Object.assign(h, { "Content-Length": String(f.taille) }) });
}
async function lireCorps(req, max) {
  const lecteur = req.body.getReader(); const morceaux = []; let total = 0;
  for (;;) { const { done, value } = await lecteur.read(); if (done) break; total += value.length; if (total > max) refus("Partie trop grande.", 413); morceaux.push(value); }
  const out = new Uint8Array(total); let pos = 0; morceaux.forEach(m => { out.set(m, pos); pos += m.length; }); return out;
}
async function supprimerFichier(env, f) {
  if (f.stockage === "r2" && env.FICHIERS) {
    try { if (!f.complet && f.upload_id) await env.FICHIERS.resumeMultipartUpload("fichiers/" + f.id, f.upload_id).abort(); } catch (e) {}
    await env.FICHIERS.delete("fichiers/" + f.id);
  }
  await env.DB.batch([env.DB.prepare("DELETE FROM morceaux WHERE fichier_id = ?").bind(f.id), env.DB.prepare("DELETE FROM parties WHERE fichier_id = ?").bind(f.id), env.DB.prepare("DELETE FROM fichiers WHERE id = ?").bind(f.id)]);
}

/* ---------- Routes ---------- */
async function routes(req, env, url) {
  const db = env.DB; const chemin = url.pathname.replace(/^\/api\//, "").split("/").filter(Boolean).map(decodeURIComponent);
  const M = req.method; const [a, b, c, d2] = chemin;
  if (M !== "GET" && M !== "HEAD" && req.headers.get("X-Boyekoli") !== "1") refus("Demande refusée.", 403);
  const corps = (M === "POST" || (M === "PUT" && !(a === "fichiers" && c === "parties"))) ? await req.json().catch(() => ({})) : {};
  const m = await moi(req, env);
  const r = await reglages(env);
  const ip = req.headers.get("CF-Connecting-IP") || "local";
  const exiger = (role) => { if (!m) refus("Connecte-toi d'abord.", 401); if (role && m.role !== role && !(Array.isArray(role) && role.includes(m.role))) refus("Accès refusé.", 403); return m; };

  if (a === "etat" && M === "GET") return json(await etat(env, m));

  if (a === "inscription" && M === "POST") {
    const role = ["eleve", "parent", "enseignant"].includes(corps.role) ? corps.role : refus("Rôle inconnu.");
    const nom = texte(corps.nom, 80), tel = texte(corps.tel, 30), pin = String(corps.pin || "");
    if (!nom || chiffres(tel).length < 9) refus("Écris ton nom et un numéro de téléphone complet.");
    if (!/^\d{4,6}$/.test(pin)) refus("Le code secret doit avoir 4 à 6 chiffres.");
    await limiter(env, ["ip:" + ip]);
    if (await db.prepare("SELECT id FROM comptes WHERE ident = ?").bind(tel9(tel)).first()) refus("Ce numéro a déjà un compte : connecte-toi.");
    const id = uid("c"); const data = { nom, tel };
    if (role === "eleve") { data.niveau = texte(corps.niveau, 4); data.option = texte(corps.option, 20); data.essaiFin = Date.now() + (r.essaiJours != null ? +r.essaiJours : 7) * JOUR; }
    if (role === "enseignant") { const p = corps.profil || {}; data.profil = { matieres: texte(p.matieres), classes: texte(p.classes), ville: texte(p.ville, 80), diplomes: texte(p.diplomes, 600), langues: texte(p.langues, 80), tarifLigne: +p.tarifLigne || 0, tarifDomicile: +p.tarifDomicile || 0 }; data.statut = "attente"; }
    await db.prepare("INSERT INTO comptes (id, role, ident, parent, pin, data, cree) VALUES (?, ?, ?, NULL, ?, ?, ?)").bind(id, role, tel9(tel), await hacher(pin), JSON.stringify(data), Date.now()).run();
    await echec(env, ["ip:" + ip]); // compte les créations par adresse (10 par quart d'heure au plus)
    const cookie = await ouvrirSession(env, id, req.url);
    return json(await etat(env, await lireCompte(env, id)), 200, { "Set-Cookie": cookie });
  }
  if (a === "connexion" && M === "POST") {
    const brut = texte(corps.id, 40).toUpperCase(); const ident = brut.startsWith("E-") ? brut : tel9(brut);
    const cles = ["id:" + ident, "ip:" + ip]; await limiter(env, cles);
    const l = ident ? await db.prepare("SELECT * FROM comptes WHERE ident = ? AND role != 'admin'").bind(ident).first() : null;
    if (!l || !(await verifierMdp(String(corps.pin || ""), l.pin))) { await echec(env, cles); refus("Identifiant ou code secret incorrect.", 401); }
    await reussite(env, ["id:" + ident]);
    const cookie = await ouvrirSession(env, l.id, req.url);
    return json(await etat(env, compteDe(l)), 200, { "Set-Cookie": cookie });
  }
  if (a === "sortie" && M === "POST") {
    const x = /(?:^|;\s*)boy_s=([A-Za-z0-9_-]+)/.exec(req.headers.get("Cookie") || "");
    if (x) await db.prepare("DELETE FROM sessions WHERE jeton = ?").bind(await sha(x[1])).run();
    return json(await etat(env, null), 200, { "Set-Cookie": COOKIE_VIDE });
  }

  /* Administrateurs */
  if (a === "admin" && b === "installer" && M === "POST") {
    if (await db.prepare("SELECT id FROM comptes WHERE role = 'admin' LIMIT 1").first()) refus("Le compte administrateur principal existe déjà.");
    if (!env.CODE_INSTALLATION) refus("Le code d'installation n'est pas encore réglé dans Cloudflare (réglage secret CODE_INSTALLATION).", 503);
    await limiter(env, ["installer", "ip:" + ip]);
    if (!egal(String(corps.code || ""), String(env.CODE_INSTALLATION))) { await echec(env, ["installer", "ip:" + ip]); refus("Code d'installation incorrect.", 401); }
    const nom = texte(corps.nom, 80), ident = texte(corps.ident, 40).toLowerCase(), mdp = String(corps.mdp || "");
    if (!nom || ident.length < 3) refus("Écris ton nom et un identifiant d'au moins 3 caractères.");
    if (mdp.length < 8) refus("Le mot de passe doit avoir au moins 8 caractères.");
    const id = uid("c");
    await db.prepare("INSERT INTO comptes (id, role, ident, parent, pin, data, cree) VALUES (?, 'admin', ?, NULL, ?, ?, ?)").bind(id, "admin:" + ident, await hacher(mdp), JSON.stringify({ nom, ident, principal: true }), Date.now()).run();
    const cookie = await ouvrirSession(env, id, req.url);
    return json(await etat(env, await lireCompte(env, id)), 200, { "Set-Cookie": cookie });
  }
  if (a === "admin" && b === "connexion" && M === "POST") {
    const ident = texte(corps.ident, 40).toLowerCase(); const cles = ["admin:" + ident, "ip:" + ip]; await limiter(env, cles);
    const l = await db.prepare("SELECT * FROM comptes WHERE ident = ? AND role = 'admin'").bind("admin:" + ident).first();
    if (!l || !(await verifierMdp(String(corps.mdp || ""), l.pin))) { await echec(env, cles); refus("Identifiant ou mot de passe incorrect.", 401); }
    await reussite(env, ["admin:" + ident]);
    const cookie = await ouvrirSession(env, l.id, req.url);
    return json(await etat(env, compteDe(l)), 200, { "Set-Cookie": cookie });
  }
  if (a === "motdepasse" && M === "POST") {
    exiger("admin"); const mdp = String(corps.mdp || ""); if (mdp.length < 8) refus("Au moins 8 caractères.");
    await db.prepare("UPDATE comptes SET pin = ? WHERE id = ?").bind(await hacher(mdp), m.id).run();
    delete m.aChanger; await ecrireCompte(env, m); return json(await etat(env, m));
  }
  if (a === "admin" && M !== "GET" || a === "admin" && b === "export") {
    exiger("admin");
    if (b === "profs" && c) {
      const p = await lireCompte(env, c); if (!p || p.role !== "enseignant") refus("Enseignant introuvable.", 404);
      if (["attente", "valide", "refuse"].includes(corps.statut)) p.statut = corps.statut;
      p.noteAdmin = texte(corps.noteAdmin, 300); await ecrireCompte(env, p);
    } else if (b === "cours" && c) {
      if (!["attente", "valide", "refuse"].includes(corps.statut)) refus("Statut inconnu.");
      await db.prepare("UPDATE cours SET statut = ? WHERE id = ?").bind(corps.statut, c).run();
    } else if (b === "activer") {
      const e = await lireCompte(env, texte(corps.compteId, 40)); if (!e || e.role !== "eleve") refus("Élève introuvable.", 404);
      const jours = Math.round(+corps.jours); if (!(jours > 0 && jours <= 1100)) refus("Durée non valide.");
      await prolonger(env, e, texte(corps.formule, 30), jours);
    } else if (b === "cle") {
      const k = corps.cle || {}; if (k.kty !== "EC" || k.crv !== "P-256" || !k.x || !k.y) refus("Clé non valide.");
      const l = (r.clesPubliques || []).filter(x => x.x !== k.x); l.push({ kty: "EC", crv: "P-256", x: k.x, y: k.y });
      await db.prepare("INSERT INTO reglages (cle, valeur) VALUES ('clesPubliques', ?) ON CONFLICT(cle) DO UPDATE SET valeur = excluded.valeur").bind(JSON.stringify(l)).run();
    } else if (b === "reglages") {
      for (const k of ["formulesEleve", "formulesEnseignant", "remiseFamille", "essaiJours", "tauxDollar", "durees"]) {
        if (corps[k] === null) await db.prepare("DELETE FROM reglages WHERE cle = ?").bind(k).run();
        else if (corps[k] !== undefined) await db.prepare("INSERT INTO reglages (cle, valeur) VALUES (?, ?) ON CONFLICT(cle) DO UPDATE SET valeur = excluded.valeur").bind(k, JSON.stringify(corps[k])).run();
      }
    } else if (b === "admins" && !c) {
      const nom = texte(corps.nom, 80), ident = texte(corps.ident, 40).toLowerCase(), mdp = String(corps.mdp || "");
      if (!nom || ident.length < 3 || mdp.length < 8) refus("Nom, identifiant (3 caractères) et mot de passe provisoire (8 caractères).");
      if (await db.prepare("SELECT id FROM comptes WHERE ident = ?").bind("admin:" + ident).first()) refus("Cet identifiant existe déjà.");
      await db.prepare("INSERT INTO comptes (id, role, ident, parent, pin, data, cree) VALUES (?, 'admin', ?, NULL, ?, ?, ?)").bind(uid("c"), "admin:" + ident, await hacher(mdp), JSON.stringify({ nom, ident, aChanger: true }), Date.now()).run();
    } else if (b === "admins" && c && d2 === "raz") {
      const x = await lireCompte(env, c); if (!x || x.role !== "admin" || x.id === m.id) refus("Administrateur introuvable.", 404);
      const mdp = String(corps.mdp || ""); if (mdp.length < 8) refus("Au moins 8 caractères.");
      x.aChanger = true; await ecrireCompte(env, x); await db.prepare("UPDATE comptes SET pin = ? WHERE id = ?").bind(await hacher(mdp), x.id).run();
      await db.prepare("DELETE FROM sessions WHERE compte_id = ?").bind(x.id).run();
    } else if (b === "admins" && c && M === "DELETE") {
      const x = await lireCompte(env, c); if (!x || x.role !== "admin" || x.principal || x.id === m.id) refus("Cet administrateur ne peut pas être retiré.");
      await db.batch([db.prepare("DELETE FROM sessions WHERE compte_id = ?").bind(x.id), db.prepare("DELETE FROM comptes WHERE id = ?").bind(x.id)]);
    } else if (b === "export") {
      const tables = ["comptes", "cours", "notes", "directs", "resultats", "vues", "demandes", "codes_utilises", "reglages"]; const out = { boyekoli: "sauvegarde du serveur", date: new Date().toISOString() };
      for (const t of tables) out[t] = (await db.prepare(`SELECT * FROM ${t}`).all()).results.map(l => { const { pin, ...reste } = l; return reste; });
      out.fichiers = (await db.prepare("SELECT id, cours_id, prof_id, nom, type, taille, stockage, complet, cree FROM fichiers").all()).results;
      return json(out, 200, { "Content-Disposition": `attachment; filename="boyekoli-serveur-${out.date.slice(0, 10)}.json"` });
    } else refus("Action inconnue.", 404);
    return json(await etat(env, m));
  }

  /* Élèves, parents */
  if (a === "vues" && M === "POST") { exiger("eleve"); await db.prepare("INSERT INTO vues (compte_id, lecon, date) VALUES (?, ?, ?) ON CONFLICT(compte_id, lecon) DO UPDATE SET date = excluded.date").bind(m.id, texte(corps.lecon, 20), Date.now()).run(); return json({ ok: true }); }
  if (a === "resultats" && M === "POST") {
    exiger("eleve");
    const score = Math.max(0, Math.round(+corps.score || 0)), total = Math.max(1, Math.round(+corps.total || 1)); if (score > total || total > 200) refus("Résultat non valide.");
    const date = Math.min(Date.now(), Math.round(+corps.date || Date.now())); const refId = texte(corps.refId, 60);
    const res = { type: texte(corps.type, 10), refId, titre: texte(corps.titre, 160), score, total, code: (await sha([m.id, refId, score, total, date, "boyekoli"].join("|"))).slice(0, 10).toUpperCase() };
    const id = uid("r"); await db.prepare("INSERT INTO resultats (id, compte_id, data, date) VALUES (?, ?, ?, ?)").bind(id, m.id, JSON.stringify(res), date).run();
    return json(Object.assign(res, { id, compteId: m.id, date }));
  }
  if (a === "demandes" && M === "POST") {
    exiger(["eleve", "parent"]); const e = await lireCompte(env, texte(corps.compteId, 40));
    if (!e || (e.id !== m.id && e.parentId !== m.id)) refus("Accès refusé.", 403);
    const dm = { ident: e.codeConnexion || tel9(e.tel), nom: e.nom, formule: texte(corps.formule, 30), mois: +corps.mois || 1, montant: Math.round(+corps.montant || 0), operateur: texte(corps.operateur, 40), reference: texte(corps.reference, 80) };
    if (!dm.reference) refus("Écris la référence de la transaction.");
    await db.prepare("INSERT INTO demandes (id, compte_id, par, statut, data, date) VALUES (?, ?, ?, 'envoyee', ?, ?)").bind(uid("p"), e.id, m.id, JSON.stringify(dm), Date.now()).run();
    return json(await etat(env, m));
  }
  if (a === "activer" && M === "POST") {
    exiger(["eleve", "parent"]); const e = await lireCompte(env, texte(corps.compteId, 40));
    if (!e || (e.id !== m.id && e.parentId !== m.id)) refus("Accès refusé.", 403);
    await limiter(env, ["code:" + m.id]);
    let p; try { p = await verifierCode(env, r, corps.code); } catch (x) { await echec(env, ["code:" + m.id]); throw x; }
    const ident = e.codeConnexion || tel9(e.tel);
    if (p.c !== ident) refus("Ce code est prévu pour un autre identifiant (" + p.c + ").");
    const ins = await db.prepare("INSERT OR IGNORE INTO codes_utilises (nonce, compte_id, date) VALUES (?, ?, ?)").bind(String(p.n), e.id, Date.now()).run();
    if (!ins.meta.changes) refus("Ce code a déjà été utilisé.");
    await prolonger(env, e, texte(p.f, 30), Math.min(1100, Math.max(1, +p.j || 0)));
    return json(Object.assign(await etat(env, m.id === e.id ? await lireCompte(env, m.id) : m), { message: "Abonnement activé jusqu'au " + new Date(e.abonnement.fin).toLocaleDateString("fr-FR") + "." }));
  }
  if (a === "enfants" && !b && M === "POST") {
    exiger("parent"); const nom = texte(corps.nom, 80), pin = String(corps.pin || "");
    if (!nom) refus("Écris le nom de l'enfant."); if (!/^\d{4,6}$/.test(pin)) refus("Le code secret doit avoir 4 à 6 chiffres.");
    const lettres = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; let code;
    for (;;) { const x = crypto.getRandomValues(new Uint8Array(6)); code = "E-" + [...x].map(v => lettres[v % lettres.length]).join(""); if (!(await db.prepare("SELECT id FROM comptes WHERE ident = ?").bind(code).first())) break; }
    const data = { nom, codeConnexion: code, niveau: texte(corps.niveau, 4), option: texte(corps.option, 20), essaiFin: Date.now() + (r.essaiJours != null ? +r.essaiJours : 7) * JOUR };
    await db.prepare("INSERT INTO comptes (id, role, ident, parent, pin, data, cree) VALUES (?, 'eleve', ?, ?, ?, ?, ?)").bind(uid("c"), code, m.id, await hacher(pin), JSON.stringify(data), Date.now()).run();
    return json(Object.assign(await etat(env, m), { code }));
  }
  if (a === "enfants" && b && c === "ouvrir" && M === "POST") {
    exiger("parent"); const e = await lireCompte(env, b); if (!e || e.parentId !== m.id) refus("Accès refusé.", 403);
    const cookie = await ouvrirSession(env, e.id, req.url);
    return json(await etat(env, e), 200, { "Set-Cookie": cookie });
  }

  /* Cours des enseignants et fichiers */
  if (a === "cours" && !b && M === "POST") {
    exiger("enseignant");
    const qcm = (Array.isArray(corps.qcm) ? corps.qcm : []).slice(0, 60).map(q => [texte(q[0], 400), (Array.isArray(q[1]) ? q[1] : []).slice(0, 5).map(o => texte(o, 200)), Math.round(+q[2] || 0)]).filter(q => q[0] && q[1].length >= 2 && q[2] >= 0 && q[2] < q[1].length);
    const data = { titre: texte(corps.titre, 160), niveau: texte(corps.niveau, 4), option: texte(corps.option, 20), matiere: texte(corps.matiere, 80), chapitre: texte(corps.chapitre, 160), description: texte(corps.description, 4000), qcm, replay: corps.replay ? texte(corps.replay, 40) : undefined };
    if (!data.titre || !data.matiere) refus("Écris le titre et la matière.");
    const id = uid("k"); await db.prepare("INSERT INTO cours (id, prof_id, statut, data, cree) VALUES (?, ?, 'attente', ?, ?)").bind(id, m.id, JSON.stringify(data), Date.now()).run();
    return json({ id });
  }
  if (a === "cours" && b && c === "note" && M === "POST") {
    exiger("eleve"); const note = Math.round(+corps.note); if (!(note >= 1 && note <= 5)) refus("Note de 1 à 5.");
    await db.prepare("INSERT INTO notes (cours_id, compte_id, note, date) VALUES (?, ?, ?, ?) ON CONFLICT(cours_id, compte_id) DO UPDATE SET note = excluded.note, date = excluded.date").bind(b, m.id, note, Date.now()).run();
    return json({ ok: true });
  }
  if (a === "cours" && b && c === "fichiers" && M === "POST") {
    exiger("enseignant"); const k = await db.prepare("SELECT * FROM cours WHERE id = ?").bind(b).first(); if (!k || k.prof_id !== m.id) refus("Cours introuvable.", 404);
    const taille = Math.round(+corps.taille || 0), max = env.FICHIERS ? MAX_R2 : MAX_D1;
    if (!(taille > 0)) refus("Fichier vide.");
    if (taille > max) refus(`Fichier trop lourd : ${Math.round(max / 1048576)} Mo au maximum.`, 413);
    const nom = texte(corps.nom, 160).replace(/[\\/\r\n"]/g, "_") || "fichier"; const type = TYPES_OK.test(corps.type) ? corps.type : (/\.docx?$/i.test(nom) ? "application/msword" : refus("Type de fichier non accepté : PDF, Word, PowerPoint, audio, vidéo ou image."));
    const id = uid("f"); let uploadId = null;
    if (env.FICHIERS && taille > PARTIE) uploadId = (await env.FICHIERS.createMultipartUpload("fichiers/" + id, { httpMetadata: { contentType: type } })).uploadId;
    await db.prepare("INSERT INTO fichiers (id, cours_id, prof_id, nom, type, taille, stockage, upload_id, complet, cree) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)").bind(id, b, m.id, nom, type, taille, env.FICHIERS ? "r2" : "d1", uploadId, Date.now()).run();
    return json({ id, partie: PARTIE, parties: Math.ceil(taille / PARTIE) });
  }
  if (a === "fichiers" && b) {
    const f = await db.prepare("SELECT * FROM fichiers WHERE id = ?").bind(b).first(); if (!f) refus("Fichier introuvable.", 404);
    if ((M === "GET" || M === "HEAD") && !c) {
      const k = await db.prepare("SELECT * FROM cours WHERE id = ?").bind(f.cours_id).first();
      if (!f.complet || !k) refus("Fichier pas encore disponible.", 404);
      if (!(await accesFichiers(env, m, k))) refus(m ? "Ce fichier est réservé aux abonnés." : "Connecte-toi pour ouvrir ce fichier.", m ? 403 : 401);
      return servirFichier(req, env, f);
    }
    exiger(); if (f.prof_id !== m.id && m.role !== "admin") refus("Accès refusé.", 403);
    const parties = Math.ceil(f.taille / PARTIE);
    if (c === "parties" && M === "PUT") {
      const n = Math.round(+d2); if (!(n >= 0 && n < parties) || f.complet) refus("Partie non valide.");
      const attendu = n < parties - 1 ? PARTIE : f.taille - PARTIE * (parties - 1);
      const octets = await lireCorps(req, PARTIE);
      if (octets.length !== attendu) refus(`Partie incomplète (${octets.length} octets reçus sur ${attendu}).`);
      if (f.stockage === "r2") {
        if (!f.upload_id) await env.FICHIERS.put("fichiers/" + f.id, octets, { httpMetadata: { contentType: f.type } });
        else { const p = await env.FICHIERS.resumeMultipartUpload("fichiers/" + f.id, f.upload_id).uploadPart(n + 1, octets); await db.prepare("INSERT OR REPLACE INTO parties (fichier_id, n, etag) VALUES (?, ?, ?)").bind(f.id, n, p.etag).run(); }
      } else {
        const ops = []; for (let k = 0; k * MORCEAU < octets.length; k++) ops.push(db.prepare("INSERT OR REPLACE INTO morceaux (fichier_id, n, octets) VALUES (?, ?, ?)").bind(f.id, n * 4 + k, octets.subarray(k * MORCEAU, (k + 1) * MORCEAU)));
        await db.batch(ops);
      }
      return json({ ok: true });
    }
    if (c === "terminer" && M === "POST") {
      if (f.stockage === "r2") {
        if (f.upload_id) {
          const { results } = await db.prepare("SELECT n, etag FROM parties WHERE fichier_id = ? ORDER BY n").bind(f.id).all();
          if (results.length !== parties) refus(`Il manque des parties (${results.length} sur ${parties}).`);
          await env.FICHIERS.resumeMultipartUpload("fichiers/" + f.id, f.upload_id).complete(results.map(x => ({ partNumber: x.n + 1, etag: x.etag })));
        } else if (!(await env.FICHIERS.head("fichiers/" + f.id))) refus("Le fichier n'est pas arrivé.");
      } else {
        const x = await db.prepare("SELECT COUNT(*) AS n FROM morceaux WHERE fichier_id = ?").bind(f.id).first();
        if (x.n !== Math.ceil(f.taille / MORCEAU)) refus("Il manque des morceaux du fichier.");
      }
      await db.prepare("UPDATE fichiers SET complet = 1 WHERE id = ?").bind(f.id).run();
      return json({ ok: true });
    }
    if (M === "DELETE" && !c) { await supprimerFichier(env, f); return json({ ok: true }); }
    refus("Action inconnue.", 404);
  }

  /* Cours en direct */
  if (a === "directs" && !b && M === "POST") {
    exiger("enseignant"); if (m.statut !== "valide") refus("APSA doit d'abord vérifier ton profil d'enseignant.", 403);
    const debut = Math.round(+corps.date || 0); if (!(debut > Date.now() - 3600e3)) refus("Choisis une date et une heure à venir.");
    const mode = corps.mode === "lien" ? "lien" : "integre"; const lien = texte(corps.lien, 300);
    if (mode === "lien" && !/^https:\/\//.test(lien)) refus("Le lien doit commencer par https://");
    if (mode === "integre" && !(env.SFU_APP_ID && env.SFU_APP_SECRET)) refus("Le direct vidéo intégré n'est pas encore réglé dans Cloudflare. Utilise un lien de salle pour l'instant.", 503);
    const data = { titre: texte(corps.titre, 160) || refus("Écris le titre."), niveau: texte(corps.niveau, 4), matiere: texte(corps.matiere, 80), duree: Math.min(240, Math.max(15, Math.round(+corps.duree || 60))), mode, lien: mode === "lien" ? lien : undefined };
    await db.prepare("INSERT INTO directs (id, prof_id, statut, debut, data) VALUES (?, ?, 'prevu', ?, ?)").bind(uid("d"), m.id, debut, JSON.stringify(data)).run();
    return json(await etat(env, m));
  }
  if ((a === "directs" || a === "salle") && b) {
    const dl = await db.prepare("SELECT * FROM directs WHERE id = ?").bind(b).first(); if (!dl) refus("Cours en direct introuvable.", 404);
    const d = Object.assign(lireJSON(dl.data, {}), { id: dl.id, prof_id: dl.prof_id, statut: dl.statut, debut: dl.debut });
    exiger();
    const prof = m.id === d.prof_id; const n = Date.now();
    if (a === "directs" && c === "annuler" && M === "POST") { if (!prof && m.role !== "admin") refus("Accès refusé.", 403); await db.prepare("UPDATE directs SET statut = 'annule' WHERE id = ?").bind(d.id).run(); return json(await etat(env, m)); }
    if (!accesDirect(m, d, r)) refus("Les cours en direct sont réservés aux élèves abonnés à l'accompagnement en direct (formule Plus) de cette classe.", 403);
    const enDirect = d.mode !== "lien";
    if (c === "entrer" && M === "POST") {
      await db.prepare("INSERT INTO presence (direct_id, compte_id, nom, role, vu) VALUES (?, ?, ?, ?, ?) ON CONFLICT(direct_id, compte_id) DO UPDATE SET vu = excluded.vu, nom = excluded.nom").bind(d.id, m.id, m.nom || "", prof ? "prof" : m.role, n).run();
      return json({ direct: directPourClient(dl, m, r), prof, ice: enDirect ? await serveursIce(env) : [], integre: enDirect && !!(env.SFU_APP_ID && env.SFU_APP_SECRET) });
    }
    if (c === "etat" && M === "GET") {
      await db.prepare("UPDATE presence SET vu = ? WHERE direct_id = ? AND compte_id = ?").bind(n, d.id, m.id).run();
      const apres = Math.max(0, Math.round(+url.searchParams.get("apres") || 0));
      const [pi, me, pr] = await db.batch([
        db.prepare("SELECT p.id, p.compte_id, p.kind, c.data FROM pistes p JOIN comptes c ON c.id = p.compte_id WHERE p.direct_id = ? AND p.actif = 1").bind(d.id),
        db.prepare("SELECT id, compte_id, nom, texte, cree FROM messages WHERE direct_id = ? AND id > ? ORDER BY id DESC LIMIT 60").bind(d.id, apres),
        db.prepare("SELECT compte_id, nom, role, main, parole FROM presence WHERE direct_id = ? AND vu > ?").bind(d.id, n - 30000),
      ]);
      const moiP = pr.results.find(x => x.compte_id === m.id) || {};
      return json({ statut: dl.statut, pistes: pi.results.map(x => ({ id: x.id, compteId: x.compte_id, kind: x.kind, nom: lireJSON(x.data, {}).nom, prof: x.compte_id === d.prof_id })),
        messages: me.results.reverse().map(x => ({ id: x.id, compteId: x.compte_id, nom: x.nom, texte: x.texte, date: x.cree })),
        presents: pr.results.map(x => ({ compteId: x.compte_id, nom: x.nom, role: x.role, main: !!x.main, parole: !!x.parole })), parole: prof || !!moiP.parole });
    }
    if (c === "message" && M === "POST") {
      const t = texte(corps.texte, 500); if (!t) refus("Message vide.");
      await db.prepare("INSERT INTO messages (direct_id, compte_id, nom, texte, cree) VALUES (?, ?, ?, ?, ?)").bind(d.id, m.id, m.nom || "", t, n).run(); return json({ ok: true });
    }
    if (c === "main" && M === "POST") { await db.prepare("UPDATE presence SET main = ? WHERE direct_id = ? AND compte_id = ?").bind(corps.levee ? 1 : 0, d.id, m.id).run(); return json({ ok: true }); }
    if (c === "parole" && M === "POST") {
      if (!prof) refus("Seul l'enseignant donne la parole.", 403); const qui = texte(corps.compteId, 40);
      await db.prepare("UPDATE presence SET parole = ?, main = 0 WHERE direct_id = ? AND compte_id = ?").bind(corps.parole ? 1 : 0, d.id, qui).run();
      if (!corps.parole) await db.prepare("UPDATE pistes SET actif = 0 WHERE direct_id = ? AND compte_id = ?").bind(d.id, qui).run();
      return json({ ok: true });
    }
    if (c === "terminer" && M === "POST") {
      if (!prof && m.role !== "admin") refus("Accès refusé.", 403);
      await db.batch([db.prepare("UPDATE directs SET statut = 'fini' WHERE id = ?").bind(d.id), db.prepare("UPDATE pistes SET actif = 0 WHERE direct_id = ?").bind(d.id)]);
      return json({ ok: true });
    }
    if (!enDirect || !(env.SFU_APP_ID && env.SFU_APP_SECRET)) refus("Le direct vidéo intégré n'est pas réglé.", 503);
    if (dl.statut === "fini") refus("Ce cours en direct est terminé.");
    if (c === "publier" && M === "POST") {
      const p = await db.prepare("SELECT parole FROM presence WHERE direct_id = ? AND compte_id = ?").bind(d.id, m.id).first();
      const pistes = (Array.isArray(corps.pistes) ? corps.pistes : []).slice(0, 3).map(x => ({ mid: texte(x.mid, 10), trackName: texte(x.trackName, 64).replace(/[^\w-]/g, ""), kind: x.kind === "video" ? "video" : "audio" }));
      if (!pistes.length || !corps.sdp) refus("Rien à envoyer.");
      if (!prof && !(p && p.parole)) refus("Attends que l'enseignant te donne la parole.", 403);
      if (!prof && pistes.some(x => x.kind !== "audio")) refus("Les élèves envoient seulement leur voix.", 403);
      const sessionId = await sessionSalle(env, m, d, corps.sessionId);
      const j = await sfu(env, "POST", `/sessions/${sessionId}/tracks/new`, { sessionDescription: { type: "offer", sdp: String(corps.sdp) }, tracks: pistes.map(x => ({ location: "local", mid: x.mid, trackName: x.trackName })) });
      const ok = (j.tracks || []).filter(t => !t.errorCode);
      if (ok.length) await db.batch(ok.map(t => db.prepare("INSERT INTO pistes (direct_id, compte_id, session_id, track, kind, actif, cree) VALUES (?, ?, ?, ?, ?, 1, ?)").bind(d.id, m.id, sessionId, t.trackName, (pistes.find(x => x.trackName === t.trackName) || {}).kind || "audio", n)));
      if (prof && dl.statut === "prevu") await db.prepare("UPDATE directs SET statut = 'en_cours' WHERE id = ?").bind(d.id).run();
      return json({ sessionId, sdp: j.sessionDescription && j.sessionDescription.sdp, pistes: ok.map(t => t.trackName) });
    }
    if (c === "tirer" && M === "POST") {
      const ids = (Array.isArray(corps.pistes) ? corps.pistes : []).slice(0, 20).map(x => Math.round(+x)).filter(Boolean);
      if (!ids.length) refus("Aucune piste demandée.");
      const { results } = await db.prepare(`SELECT * FROM pistes WHERE direct_id = ? AND actif = 1 AND id IN (${ids.map(() => "?").join(",")})`).bind(d.id, ...ids).all();
      if (!results.length) return json({ sessionId: corps.sessionId || null, pistes: [] });
      const sessionId = await sessionSalle(env, m, d, corps.sessionId);
      const j = await sfu(env, "POST", `/sessions/${sessionId}/tracks/new`, { tracks: results.map(x => ({ location: "remote", sessionId: x.session_id, trackName: x.track })) });
      const pistes = (j.tracks || []).map(t => { const x = results.find(y => y.track === t.trackName && y.session_id === t.sessionId) || {}; return { id: x.id, mid: t.mid, kind: x.kind, erreur: t.errorCode ? (t.errorDescription || t.errorCode) : undefined }; });
      return json({ sessionId, sdp: j.sessionDescription && j.sessionDescription.sdp, renegocier: !!j.requiresImmediateRenegotiation, pistes });
    }
    if (c === "renego" && M === "POST") {
      const sessionId = await sessionSalle(env, m, d, texte(corps.sessionId, 80) || refus("Session manquante."));
      await sfu(env, "PUT", `/sessions/${sessionId}/renegotiate`, { sessionDescription: { type: "answer", sdp: String(corps.sdp || "") } });
      return json({ ok: true });
    }
    if (c === "retirer" && M === "POST") { await db.prepare("UPDATE pistes SET actif = 0 WHERE direct_id = ? AND compte_id = ?").bind(d.id, m.id).run(); return json({ ok: true }); }
    refus("Action inconnue.", 404);
  }
  refus("Adresse inconnue.", 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS ? env.ASSETS.fetch(req) : new Response("Introuvable", { status: 404 });
    try {
      if (!env.DB) return json({ erreur: "Base de données absente : le lien DB n'est pas réglé." }, 503);
      await initialiser(env.DB);
      return await routes(req, env, url);
    } catch (e) {
      if (e instanceof Refus) return json({ erreur: e.message }, e.statut);
      console.error(e);
      return json({ erreur: "Erreur du serveur. Réessaie dans un instant." }, 500);
    }
  },
};
