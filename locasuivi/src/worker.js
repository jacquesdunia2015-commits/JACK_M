/* LocaSuivi — serveur des annonces (Cloudflare Worker + base D1 + photos et vidéos), créé pour APSA.
   - Comptes en ligne : bailleurs, locataires, administrateur (identifiant + mot de passe, hachés PBKDF2).
   - Bailleurs abonnés : déposent des annonces (photos, vidéos) ; l'administrateur les vérifie et les publie.
   - Locataires abonnés : voient les annonces publiées et demandent à l'administrateur d'être mis en contact.
   - Les bailleurs et les locataires ne voient jamais les coordonnées les uns des autres : seul l'administrateur les voit.
   - Fichiers : dans R2 si le lien MEDIAS existe, sinon dans D1 par morceaux (vidéos plus petites).
   - Premier administrateur : réglage secret CODE_INSTALLATION (choisi par APSA dans Cloudflare).
   Aucun mot de passe n'est écrit dans ce code. */

const MORCEAU = 1572864;            // 1,5 Mio par ligne D1
const PARTIE = MORCEAU * 4;         // 6 Mio par envoi depuis le téléphone
const JOUR = 864e5;
const SESSION_JOURS = 60;
const ITERATIONS = 10000;
const ESSAI_JOURS = 30;             // 30 jours gratuits dès l'ouverture du compte (bailleurs et locataires)
const GRACE_JOURS = 0;
const LIMITES = {
  photo: { types: /^image\/(jpeg|png|webp)$/, max: 5 * 1048576, nb: 8 },
  video: { types: /^video\/(mp4|webm|quicktime|3gpp)$/, maxR2: 50 * 1048576, maxD1: 20 * 1048576, nb: 2 },
};
// Clé publique APSA (la même que dans l'application) : vérifie les codes d'activation LS1.
const CLE_PUBLIQUE = { kty: "EC", crv: "P-256", x: "KPeUUVGvWf29-EGXF6vOyy_Kn0ax2msN4MEXhNxn0LY", y: "Dw0fymUOuEYRbrDoUK1ObOM-TvsJoqO382ZFoGfU1rw" };

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS comptes (id TEXT PRIMARY KEY, role TEXT NOT NULL, ident TEXT UNIQUE NOT NULL, mdp TEXT NOT NULL, data TEXT NOT NULL, cree INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (jeton TEXT PRIMARY KEY, compte_id TEXT NOT NULL, expire INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS tentatives (cle TEXT PRIMARY KEY, n INTEGER NOT NULL, debut INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS annonces (id TEXT PRIMARY KEY, bailleur_id TEXT NOT NULL, statut TEXT NOT NULL, data TEXT NOT NULL, cree INTEGER NOT NULL, maj INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS annonces_statut ON annonces(statut)`,
  `CREATE TABLE IF NOT EXISTS medias (id TEXT PRIMARY KEY, annonce_id TEXT NOT NULL, genre TEXT NOT NULL, nom TEXT NOT NULL, type TEXT NOT NULL, taille INTEGER NOT NULL, stockage TEXT NOT NULL, upload_id TEXT, complet INTEGER NOT NULL DEFAULT 0, cree INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS morceaux (media_id TEXT NOT NULL, n INTEGER NOT NULL, octets BLOB NOT NULL, PRIMARY KEY (media_id, n))`,
  `CREATE TABLE IF NOT EXISTS parties (media_id TEXT NOT NULL, n INTEGER NOT NULL, etag TEXT NOT NULL, PRIMARY KEY (media_id, n))`,
  `CREATE TABLE IF NOT EXISTS demandes (id TEXT PRIMARY KEY, annonce_id TEXT NOT NULL, locataire_id TEXT NOT NULL, statut TEXT NOT NULL, data TEXT NOT NULL, cree INTEGER NOT NULL, maj INTEGER NOT NULL)`,
];
let pret = null; // une fois par instance du serveur
function initialiser(db) { if (!pret) pret = db.batch(SCHEMA.map(s => db.prepare(s))).catch(e => { pret = null; throw e; }); return pret; }

/* ---------- Outils ---------- */
class Refus extends Error { constructor(msg, statut) { super(msg); this.statut = statut || 400; } }
const refus = (m, s) => { throw new Refus(m, s); };
const json = (d, statut, h) => new Response(JSON.stringify(d), { status: statut || 200, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }, h || {}) });
const uid = p => { const a = crypto.getRandomValues(new Uint8Array(9)); return (p || "") + Date.now().toString(36) + [...a].map(x => (x % 36).toString(36)).join(""); };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const sha = async s => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
const b64u = b => { let s = ""; new Uint8Array(b).forEach(x => s += String.fromCharCode(x)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const deb64u = s => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
const texte = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max || 200);
const lireJSON = (t, d) => { try { return JSON.parse(t); } catch (e) { return d; } };
const egal = (a, b) => { if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const nomNormal = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim().toUpperCase();
const auj = () => new Date().toISOString().slice(0, 10);
const PWR = w => [...w].length >= 8 && /\p{Nd}/u.test(w) && /[^\p{L}\p{N}\s]/u.test(w);
const identOk = u => [...u].length >= 3 && [...u].length <= 30;

async function hacher(mdp, sel) {
  sel = sel || b64u(crypto.getRandomValues(new Uint8Array(16)));
  const cle = await crypto.subtle.importKey("raw", new TextEncoder().encode(mdp), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(sel), iterations: ITERATIONS }, cle, 256);
  return `pbkdf2$${ITERATIONS}$${sel}$${b64u(bits)}`;
}
async function verifierMdp(mdp, stocke) { const sel = String(stocke).split("$")[2]; return !!sel && egal(await hacher(mdp, sel), stocke); }

/* ---------- Comptes et sessions ---------- */
function compteDe(l) { if (!l) return null; return Object.assign(lireJSON(l.data, {}), { id: l.id, role: l.role, ident: l.ident, cree: l.cree }); }
async function ecrireCompte(env, c) { const { id, role, ident, cree, ...reste } = c; await env.DB.prepare("UPDATE comptes SET data = ? WHERE id = ?").bind(JSON.stringify(reste), id).run(); }
function abonnement(c) {
  if (c.role === "admin") return { actif: true, type: "admin" };
  const essaiFin = new Date(c.cree + ESSAI_JOURS * JOUR).toISOString().slice(0, 10), j = auj();
  if (c.abonneJusqua && c.abonneJusqua >= j) return { actif: true, type: "abonne", fin: c.abonneJusqua, essaiFin };
  if (j < essaiFin) return { actif: true, type: "essai", fin: essaiFin, essaiFin };
  return { actif: false, type: "expire", fin: c.abonneJusqua || essaiFin, essaiFin };
}
/* Historique des abonnements activés (codes APSA ou date réglée par l'administrateur). */
function noterPaiement(c, x) { c.historique = (Array.isArray(c.historique) ? c.historique : []).concat([Object.assign({ quand: new Date().toISOString() }, x)]).slice(-300); }
const publicMoi = c => ({ id: c.id, role: c.role, ident: c.ident, nom: c.nom, tel: c.tel || "", abonnement: abonnement(c) });
async function moi(req, env) {
  const m = /(?:^|;\s*)ls_s=([A-Za-z0-9_-]+)/.exec(req.headers.get("Cookie") || ""); if (!m) return null;
  const l = await env.DB.prepare("SELECT c.*, s.expire FROM sessions s JOIN comptes c ON c.id = s.compte_id WHERE s.jeton = ?").bind(await sha(m[1])).first();
  if (!l || l.expire < Date.now()) return null;
  const c = compteDe(l); return c && !c.bloque ? c : null;
}
async function ouvrirSession(env, id, url) {
  const jeton = b64u(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare("INSERT INTO sessions (jeton, compte_id, expire) VALUES (?, ?, ?)").bind(await sha(jeton), id, Date.now() + SESSION_JOURS * JOUR).run();
  return `ls_s=${jeton}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_JOURS * 86400}${new URL(url).protocol === "https:" ? "; Secure" : ""}`;
}
const COOKIE_VIDE = "ls_s=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0";
async function limiter(env, cles) { const n = Date.now(); for (const cle of cles) { const t = await env.DB.prepare("SELECT * FROM tentatives WHERE cle = ?").bind(cle).first(); if (t && n - t.debut < 15 * 60e3 && t.n >= 10) refus("Trop d'essais. Réessayez dans 15 minutes.", 429); } }
async function echec(env, cles) { const n = Date.now(); for (const cle of cles) await env.DB.prepare("INSERT INTO tentatives (cle, n, debut) VALUES (?, 1, ?) ON CONFLICT(cle) DO UPDATE SET n = CASE WHEN ? - debut > 900000 THEN 1 ELSE n + 1 END, debut = CASE WHEN ? - debut > 900000 THEN ? ELSE debut END").bind(cle, n, n, n, n).run(); }
async function reussite(env, cles) { for (const cle of cles) await env.DB.prepare("DELETE FROM tentatives WHERE cle = ?").bind(cle).run(); }

/* Code d'activation LS1 signé par APSA. Code locataire : t = "L". Code bailleur : sans t (le même que dans l'application). */
async function lireCode(code) {
  const m = /^LS1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(String(code || "").replace(/\s+/g, ""));
  if (!m) refus("Ce n'est pas un code d'activation LocaSuivi (il commence par LS1.).");
  const cle = await crypto.subtle.importKey("jwk", CLE_PUBLIQUE, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  let ok = false; try { ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, cle, deb64u(m[2]), new TextEncoder().encode(m[1])); } catch (e) { }
  if (!ok) refus("Ce code n'est pas valide (signature incorrecte).");
  const p = lireJSON(new TextDecoder().decode(deb64u(m[1])), null);
  if (!p || p.a !== "LS" || !/^\d{4}-\d{2}-\d{2}$/.test(p.d || "") || !p.c) refus("Ce code n'est pas valide.");
  return p;
}

/* ---------- Annonces : ce que chacun peut voir ---------- */
const CHAMPS_BIEN = ["type", "chambres", "salons", "douches", "loyer", "devise", "garantie", "description", "disponible", "pays", "province", "ville", "territoire", "village", "commune", "quartier", "avenue", "numAvenue", "numMaison", "reperes"];
const CHAMPS_PUBLICS = ["type", "chambres", "salons", "douches", "loyer", "devise", "garantie", "description", "disponible", "pays", "province", "ville", "territoire", "village", "commune", "quartier"];
async function mediasDe(env, annonceId) { return (await env.DB.prepare("SELECT id, genre, type, taille FROM medias WHERE annonce_id = ? AND complet = 1 ORDER BY cree").bind(annonceId).all()).results; }
async function annoncePour(env, l, vue) {
  const d = lireJSON(l.data, {}), medias = await mediasDe(env, l.id);
  const base = { id: l.id, statut: l.statut, cree: l.cree, maj: l.maj, medias, titre: d.titre || "" };
  if (vue === "public") { const b = {}; for (const k of CHAMPS_PUBLICS) b[k] = d.bien?.[k] ?? ""; return Object.assign(base, { bien: b }); }
  return Object.assign(base, { bien: d.bien || {}, contact: d.contact || {}, note: d.note || "" });
}
function lireBien(x) { const b = {}; for (const k of CHAMPS_BIEN) b[k] = texte(x?.[k], k === "description" ? 1500 : 120); b.loyer = Math.max(0, +String(b.loyer).replace(",", ".") || 0); b.devise = b.devise === "CDF" ? "CDF" : "USD"; return b; }
const lireAdresse = x => { const a = {}; for (const k of ["pays", "province", "ville", "territoire", "village", "commune", "quartier", "avenue", "numero"]) a[k] = texte(x?.[k], 120); return a; };

/* ---------- Fichiers ---------- */
function entetesMedia(f) { return { "Content-Type": f.type, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox", "Content-Disposition": "inline" }; }
function plage(req, total) {
  const x = /^bytes=(\d*)-(\d*)$/.exec((req.headers.get("Range") || "").trim()); if (!x) return null;
  let a, b; if (x[1] === "") { a = Math.max(0, total - +x[2]); b = total - 1; } else { a = +x[1]; b = x[2] === "" ? total - 1 : Math.min(+x[2], total - 1); }
  return a > b || a >= total ? "invalide" : { a, b };
}
async function servirMedia(req, env, f) {
  const h = entetesMedia(f), p = plage(req, f.taille);
  if (p === "invalide") return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${f.taille}` } });
  if (f.stockage === "r2") {
    if (!env.MEDIAS) refus("Stockage indisponible.", 503);
    const o = await env.MEDIAS.get("medias/" + f.id, p ? { range: { offset: p.a, length: p.b - p.a + 1 } } : undefined); if (!o) refus("Fichier introuvable.", 404);
    if (p) return new Response(o.body, { status: 206, headers: Object.assign(h, { "Content-Range": `bytes ${p.a}-${p.b}/${f.taille}`, "Content-Length": String(p.b - p.a + 1) }) });
    return new Response(o.body, { headers: Object.assign(h, { "Content-Length": String(f.taille) }) });
  }
  const a = p ? p.a : 0, b = p ? Math.min(p.b, p.a + PARTIE - 1) : f.taille - 1;
  const { results } = await env.DB.prepare("SELECT n, octets FROM morceaux WHERE media_id = ? AND n BETWEEN ? AND ? ORDER BY n").bind(f.id, Math.floor(a / MORCEAU), Math.floor(b / MORCEAU)).all();
  const out = new Uint8Array(b - a + 1);
  for (const l of results) { const o = new Uint8Array(l.octets), pos = l.n * MORCEAU, de = Math.max(a, pos), jq = Math.min(b, pos + o.length - 1); if (jq >= de) out.set(o.subarray(de - pos, jq - pos + 1), de - a); }
  if (p) return new Response(out, { status: 206, headers: Object.assign(h, { "Content-Range": `bytes ${a}-${b}/${f.taille}`, "Content-Length": String(out.length) }) });
  return new Response(out, { headers: Object.assign(h, { "Content-Length": String(out.length) }) });
}
async function lireCorps(req, max) {
  const r = req.body.getReader(), m = []; let t = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; t += value.length; if (t > max) refus("Partie trop grande.", 413); m.push(value); }
  const out = new Uint8Array(t); let pos = 0; m.forEach(x => { out.set(x, pos); pos += x.length; }); return out;
}
async function supprimerMedia(env, f) {
  if (f.stockage === "r2" && env.MEDIAS) { try { if (!f.complet && f.upload_id) await env.MEDIAS.resumeMultipartUpload("medias/" + f.id, f.upload_id).abort(); } catch (e) { } await env.MEDIAS.delete("medias/" + f.id); }
  await env.DB.batch([env.DB.prepare("DELETE FROM morceaux WHERE media_id = ?").bind(f.id), env.DB.prepare("DELETE FROM parties WHERE media_id = ?").bind(f.id), env.DB.prepare("DELETE FROM medias WHERE id = ?").bind(f.id)]);
}
async function supprimerAnnonce(env, id) {
  for (const f of (await env.DB.prepare("SELECT * FROM medias WHERE annonce_id = ?").bind(id).all()).results) await supprimerMedia(env, f);
  await env.DB.batch([env.DB.prepare("DELETE FROM demandes WHERE annonce_id = ?").bind(id), env.DB.prepare("DELETE FROM annonces WHERE id = ?").bind(id)]);
}

/* ---------- Routes ---------- */
async function routes(req, env, url) {
  const db = env.DB, M = req.method, [a, b, c, d] = url.pathname.replace(/^\/api\//, "").split("/").filter(Boolean).map(decodeURIComponent);
  if (M !== "GET" && M !== "HEAD" && req.headers.get("X-LocaSuivi") !== "1") refus("Requête refusée.", 403);
  const corps = M === "POST" ? await req.json().catch(() => ({})) : {};
  const m = await moi(req, env);
  const exiger = (...roles) => { if (!m) refus("Connectez-vous d'abord.", 401); if (roles.length && !roles.includes(m.role)) refus("Accès refusé.", 403); };
  const exigerAbonne = () => { if (!abonnement(m).actif) refus("Votre essai gratuit ou votre abonnement est terminé. Abonnez-vous pour continuer.", 402); };
  const ip = req.headers.get("CF-Connecting-IP") || "local";

  if (a === "etat" && M === "GET") {
    const admin = await db.prepare("SELECT id FROM comptes WHERE role = 'admin' LIMIT 1").first();
    return json({ moi: m ? publicMoi(m) : null, installe: !!admin, stockage: env.MEDIAS ? "r2" : "d1", limites: { photos: LIMITES.photo.nb, photoMo: LIMITES.photo.max / 1048576, videos: LIMITES.video.nb, videoMo: (env.MEDIAS ? LIMITES.video.maxR2 : LIMITES.video.maxD1) / 1048576 } });
  }
  if (a === "installer" && M === "POST") {
    if (await db.prepare("SELECT id FROM comptes WHERE role = 'admin' LIMIT 1").first()) refus("L'administrateur est déjà installé.");
    await limiter(env, ["installer:" + ip]);
    if (!env.CODE_INSTALLATION || !egal(String(corps.code || ""), String(env.CODE_INSTALLATION))) { await echec(env, ["installer:" + ip]); refus("Code d'installation incorrect.", 401); }
    const ident = texte(corps.ident, 30).toLowerCase(), nom = texte(corps.nom, 80), mdp = String(corps.mdp || "");
    if (!identOk(ident) || !nom) refus("Écrivez votre nom et un identifiant de 3 à 30 caractères.");
    if (!PWR(mdp)) refus("Le mot de passe doit contenir au moins 8 caractères, un chiffre et un signe.");
    const id = uid("a"); await db.prepare("INSERT INTO comptes (id, role, ident, mdp, data, cree) VALUES (?, 'admin', ?, ?, ?, ?)").bind(id, ident, await hacher(mdp), JSON.stringify({ nom }), Date.now()).run();
    const ck = await ouvrirSession(env, id, req.url); return json({ moi: publicMoi(compteDe(await db.prepare("SELECT * FROM comptes WHERE id = ?").bind(id).first())) }, 200, { "Set-Cookie": ck });
  }
  if (a === "inscription" && M === "POST") {
    const role = corps.role === "bailleur" ? "bailleur" : corps.role === "locataire" ? "locataire" : refus("Choisissez : bailleur ou locataire.");
    const ident = texte(corps.ident, 30).toLowerCase(), nom = texte(corps.nom, 80), mdp = String(corps.mdp || ""), tel = texte(corps.tel, 30);
    if (!corps.consentement) refus("Cochez la case pour accepter que vos informations soient utilisées par APSA pour la mise en contact.");
    if (!nom) refus("Écrivez votre nom complet."); if (!identOk(ident)) refus("Le nom d'utilisateur doit contenir de 3 à 30 caractères.");
    if (!PWR(mdp)) refus("Le mot de passe doit contenir au moins 8 caractères, un chiffre et un signe.");
    await limiter(env, ["inscription:" + ip]);
    if (await db.prepare("SELECT id FROM comptes WHERE ident = ?").bind(ident).first()) { await echec(env, ["inscription:" + ip]); refus("Ce nom d'utilisateur est déjà pris. Choisissez-en un autre."); }
    const id = uid(role[0]); await db.prepare("INSERT INTO comptes (id, role, ident, mdp, data, cree) VALUES (?, ?, ?, ?, ?, ?)").bind(id, role, ident, await hacher(mdp), JSON.stringify({ nom, tel, consentement: new Date().toISOString() }), Date.now()).run();
    const ck = await ouvrirSession(env, id, req.url); return json({ moi: publicMoi(compteDe(await db.prepare("SELECT * FROM comptes WHERE id = ?").bind(id).first())) }, 200, { "Set-Cookie": ck });
  }
  if (a === "connexion" && M === "POST") {
    const ident = texte(corps.ident, 30).toLowerCase(), cles = ["cx:" + ident, "cxip:" + ip]; await limiter(env, cles);
    const l = await db.prepare("SELECT * FROM comptes WHERE ident = ?").bind(ident).first();
    if (!l || !(await verifierMdp(String(corps.mdp || ""), l.mdp))) { await echec(env, cles); refus("Nom d'utilisateur ou mot de passe incorrect.", 401); }
    const c = compteDe(l); if (c.bloque) refus("Ce compte est suspendu. Contactez APSA.", 403);
    await reussite(env, cles); const ck = await ouvrirSession(env, c.id, req.url); return json({ moi: publicMoi(c) }, 200, { "Set-Cookie": ck });
  }
  if (a === "deconnexion" && M === "POST") {
    const k = /(?:^|;\s*)ls_s=([A-Za-z0-9_-]+)/.exec(req.headers.get("Cookie") || ""); if (k) await db.prepare("DELETE FROM sessions WHERE jeton = ?").bind(await sha(k[1])).run();
    return json({ ok: true }, 200, { "Set-Cookie": COOKIE_VIDE });
  }
  if (a === "mot-de-passe" && M === "POST") {
    exiger(); const l = await db.prepare("SELECT mdp FROM comptes WHERE id = ?").bind(m.id).first();
    if (!(await verifierMdp(String(corps.ancien || ""), l.mdp))) refus("Mot de passe actuel incorrect.", 401);
    if (!PWR(String(corps.nouveau || ""))) refus("Le mot de passe doit contenir au moins 8 caractères, un chiffre et un signe.");
    await db.prepare("UPDATE comptes SET mdp = ? WHERE id = ?").bind(await hacher(String(corps.nouveau)), m.id).run(); return json({ ok: true });
  }
  if (a === "compte" && M === "POST" && b === "supprimer") {
    exiger(); if (m.role === "admin") refus("Le compte administrateur ne peut pas être supprimé ici.");
    const l = await db.prepare("SELECT mdp FROM comptes WHERE id = ?").bind(m.id).first();
    if (!(await verifierMdp(String(corps.mdp || ""), l.mdp))) refus("Mot de passe incorrect.", 401);
    for (const x of (await db.prepare("SELECT id FROM annonces WHERE bailleur_id = ?").bind(m.id).all()).results) await supprimerAnnonce(env, x.id);
    await db.batch([db.prepare("DELETE FROM demandes WHERE locataire_id = ?").bind(m.id), db.prepare("DELETE FROM sessions WHERE compte_id = ?").bind(m.id), db.prepare("DELETE FROM comptes WHERE id = ?").bind(m.id)]);
    return json({ ok: true }, 200, { "Set-Cookie": COOKIE_VIDE });
  }
  if (a === "abonnement" && b === "code" && M === "POST") {
    exiger("bailleur", "locataire"); const p = await lireCode(corps.code);
    if ((m.role === "locataire") !== (p.t === "L")) refus(m.role === "locataire" ? "Ce code est un code bailleur. Demandez un code locataire à APSA." : "Ce code est un code locataire. Demandez un code bailleur à APSA.");
    if (nomNormal(p.c) !== nomNormal(m.nom)) refus(`Ce code est pour « ${p.c} ». Le nom de votre compte doit être exactement le même.`);
    if (p.d < auj()) refus("Ce code est terminé.");
    if (!m.abonneJusqua || p.d > m.abonneJusqua) m.abonneJusqua = p.d;
    m.formule = texte(p.f, 80); noterPaiement(m, { source: "code", formule: m.formule, fin: p.d, emis: texte(p.e, 10) });
    await ecrireCompte(env, m); return json({ moi: publicMoi(m) });
  }

  /* --- Annonces --- */
  if (a === "annonces" && !b && M === "GET") {
    exiger();
    if (m.role === "bailleur") { const { results } = await db.prepare("SELECT * FROM annonces WHERE bailleur_id = ? ORDER BY cree DESC").bind(m.id).all(); return json({ annonces: await Promise.all(results.map(l => annoncePour(env, l, "proprio"))) }); }
    if (m.role === "locataire") exigerAbonne();
    const { results } = await db.prepare("SELECT * FROM annonces WHERE statut = 'publiee' ORDER BY maj DESC LIMIT 300").all();
    return json({ annonces: await Promise.all(results.map(l => annoncePour(env, l, m.role === "admin" ? "admin" : "public"))) });
  }
  if (a === "annonces" && !b && M === "POST") {
    exiger("bailleur"); exigerAbonne();
    if (!corps.consentement) refus("Cochez la case pour accepter que vos informations soient utilisées par APSA pour la mise en contact.");
    const contact = { nom: texte(corps.contact?.nom, 80), tel: texte(corps.contact?.tel, 30), whatsapp: texte(corps.contact?.whatsapp, 30), email: texte(corps.contact?.email, 120), adresse: lireAdresse(corps.contact?.adresse) };
    const bien = lireBien(corps.bien);
    if (!contact.nom || !contact.tel) refus("Écrivez votre nom et votre téléphone.");
    if (!bien.ville && !bien.territoire && !bien.village) refus("Écrivez la ville, le territoire ou le village de la maison.");
    if (!bien.pays || !bien.province || !bien.quartier && !bien.village) refus("Écrivez le pays, la province et le quartier (ou le village) de la maison.");
    if (!(bien.loyer > 0)) refus("Écrivez le loyer demandé.");
    const n = (await db.prepare("SELECT COUNT(*) AS n FROM annonces WHERE bailleur_id = ? AND statut IN ('attente','publiee')").bind(m.id).first()).n;
    if (n >= 30) refus("Vous avez déjà 30 annonces actives. Retirez-en une d'abord.");
    const id = uid("n"), t = Date.now();
    await db.prepare("INSERT INTO annonces (id, bailleur_id, statut, data, cree, maj) VALUES (?, ?, 'attente', ?, ?, ?)").bind(id, m.id, JSON.stringify({ titre: texte(corps.titre, 100), contact, bien, consentement: new Date().toISOString() }), t, t).run();
    return json({ id, statut: "attente" });
  }
  if (a === "annonces" && b) {
    const l = await db.prepare("SELECT * FROM annonces WHERE id = ?").bind(b).first(); if (!l) refus("Annonce introuvable.", 404);
    exiger();
    if (!c && M === "GET") {
      if (m.role === "admin") return json({ annonce: await annoncePour(env, l, "admin") });
      if (l.bailleur_id === m.id) return json({ annonce: await annoncePour(env, l, "proprio") });
      if (m.role !== "locataire" || l.statut !== "publiee") refus("Annonce introuvable.", 404);
      exigerAbonne(); return json({ annonce: await annoncePour(env, l, "public") });
    }
    if (!c && M === "DELETE") { if (l.bailleur_id !== m.id && m.role !== "admin") refus("Accès refusé.", 403); await supprimerAnnonce(env, l.id); return json({ ok: true }); }
    if (c === "medias" && M === "POST") {
      if (l.bailleur_id !== m.id) refus("Accès refusé.", 403); exigerAbonne();
      const type = String(corps.type || ""), taille = Math.round(+corps.taille || 0);
      const genre = LIMITES.photo.types.test(type) ? "photo" : LIMITES.video.types.test(type) ? "video" : refus("Type de fichier non accepté : photos JPEG, PNG ou WebP, vidéos MP4, WebM, MOV ou 3GP.");
      const L = LIMITES[genre], max = genre === "photo" ? L.max : (env.MEDIAS ? L.maxR2 : L.maxD1);
      if (!(taille > 0)) refus("Fichier vide."); if (taille > max) refus(`Fichier trop lourd : ${Math.round(max / 1048576)} Mo au maximum.`, 413);
      const nb = (await db.prepare("SELECT COUNT(*) AS n FROM medias WHERE annonce_id = ? AND genre = ?").bind(l.id, genre).first()).n;
      if (nb >= L.nb) refus(genre === "photo" ? `${L.nb} photos au maximum par annonce.` : `${L.nb} vidéos au maximum par annonce.`);
      const id = uid("f"); let up = null;
      if (env.MEDIAS && taille > PARTIE) up = (await env.MEDIAS.createMultipartUpload("medias/" + id, { httpMetadata: { contentType: type } })).uploadId;
      await db.prepare("INSERT INTO medias (id, annonce_id, genre, nom, type, taille, stockage, upload_id, complet, cree) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)").bind(id, l.id, genre, texte(corps.nom, 120) || genre, type, taille, env.MEDIAS ? "r2" : "d1", up, Date.now()).run();
      return json({ id, partie: PARTIE, parties: Math.ceil(taille / PARTIE) });
    }
    if (c === "demande" && M === "POST") {
      exiger("locataire"); exigerAbonne(); if (l.statut !== "publiee") refus("Cette annonce n'est plus disponible.", 404);
      if (!corps.consentement) refus("Cochez la case pour accepter que vos informations soient utilisées par APSA pour la mise en contact.");
      const x = { nom: texte(corps.nom, 80), tel: texte(corps.tel, 30), whatsapp: texte(corps.whatsapp, 30), email: texte(corps.email, 120), adresse: lireAdresse(corps.adresse), jours: (Array.isArray(corps.jours) ? corps.jours : []).map(j => texte(j, 12)).slice(0, 7), heures: texte(corps.heures, 60), message: texte(corps.message, 1000) };
      if (!x.nom || !x.tel) refus("Écrivez votre nom et votre téléphone.");
      if (!x.adresse.pays || !x.adresse.province || !(x.adresse.ville || x.adresse.territoire || x.adresse.village)) refus("Écrivez votre adresse actuelle : pays, province, et ville, territoire ou village.");
      if (!x.jours.length) refus("Choisissez au moins un jour où l'administrateur peut vous contacter.");
      if (await db.prepare("SELECT id FROM demandes WHERE annonce_id = ? AND locataire_id = ? AND statut IN ('nouvelle','en_cours')").bind(l.id, m.id).first()) refus("Vous avez déjà une demande en cours pour cette maison.");
      const id = uid("d"), t = Date.now(); x.consentement = new Date().toISOString();
      await db.prepare("INSERT INTO demandes (id, annonce_id, locataire_id, statut, data, cree, maj) VALUES (?, ?, ?, 'nouvelle', ?, ?, ?)").bind(id, l.id, m.id, JSON.stringify(x), t, t).run();
      return json({ id, statut: "nouvelle" });
    }
    refus("Action inconnue.", 404);
  }
  if (a === "medias" && b) {
    const f = await db.prepare("SELECT * FROM medias WHERE id = ?").bind(b).first(); if (!f) refus("Fichier introuvable.", 404);
    const l = await db.prepare("SELECT * FROM annonces WHERE id = ?").bind(f.annonce_id).first(); if (!l) refus("Fichier introuvable.", 404);
    exiger(); const proprio = l.bailleur_id === m.id;
    if ((M === "GET" || M === "HEAD") && !c) {
      if (!f.complet) refus("Fichier pas encore disponible.", 404);
      if (!proprio && m.role !== "admin") { if (m.role !== "locataire" || l.statut !== "publiee") refus("Fichier introuvable.", 404); exigerAbonne(); }
      return servirMedia(req, env, f);
    }
    if (!proprio && m.role !== "admin") refus("Accès refusé.", 403);
    const parties = Math.ceil(f.taille / PARTIE);
    if (c === "parties" && M === "PUT") {
      const n = Math.round(+d); if (!(n >= 0 && n < parties) || f.complet) refus("Partie non valide.");
      const attendu = n < parties - 1 ? PARTIE : f.taille - PARTIE * (parties - 1), o = await lireCorps(req, PARTIE);
      if (o.length !== attendu) refus(`Partie incomplète (${o.length} octets reçus sur ${attendu}).`);
      if (f.stockage === "r2") {
        if (!f.upload_id) await env.MEDIAS.put("medias/" + f.id, o, { httpMetadata: { contentType: f.type } });
        else { const p = await env.MEDIAS.resumeMultipartUpload("medias/" + f.id, f.upload_id).uploadPart(n + 1, o); await db.prepare("INSERT OR REPLACE INTO parties (media_id, n, etag) VALUES (?, ?, ?)").bind(f.id, n, p.etag).run(); }
      } else {
        const ops = []; for (let k = 0; k * MORCEAU < o.length; k++) ops.push(db.prepare("INSERT OR REPLACE INTO morceaux (media_id, n, octets) VALUES (?, ?, ?)").bind(f.id, n * 4 + k, o.slice(k * MORCEAU, (k + 1) * MORCEAU).buffer));
        await db.batch(ops);
      }
      return json({ ok: true });
    }
    if (c === "terminer" && M === "POST") {
      if (f.stockage === "r2") {
        if (f.upload_id) { const { results } = await db.prepare("SELECT n, etag FROM parties WHERE media_id = ? ORDER BY n").bind(f.id).all(); if (results.length !== parties) refus("Il manque des parties du fichier."); await env.MEDIAS.resumeMultipartUpload("medias/" + f.id, f.upload_id).complete(results.map(x => ({ partNumber: x.n + 1, etag: x.etag }))); }
        else if (!(await env.MEDIAS.head("medias/" + f.id))) refus("Le fichier n'est pas arrivé.");
      } else if ((await db.prepare("SELECT COUNT(*) AS n FROM morceaux WHERE media_id = ?").bind(f.id).first()).n !== Math.ceil(f.taille / MORCEAU)) refus("Il manque des morceaux du fichier.");
      await db.prepare("UPDATE medias SET complet = 1 WHERE id = ?").bind(f.id).run(); return json({ ok: true });
    }
    if (M === "DELETE" && !c) { await supprimerMedia(env, f); return json({ ok: true }); }
    refus("Action inconnue.", 404);
  }
  if (a === "historique" && M === "GET") {
    exiger("bailleur", "locataire");
    const paiements = (m.historique || []).map(h => ({ quand: h.quand, source: h.source, formule: h.formule || "", fin: h.fin || "", montant: h.montant || "", transaction: h.transaction || "" }));
    const annonces = m.role === "bailleur" ? (await db.prepare("SELECT id, statut, data, cree, maj FROM annonces WHERE bailleur_id = ? ORDER BY cree DESC").bind(m.id).all()).results.map(r => { const x = lireJSON(r.data, {}); return { id: r.id, statut: r.statut, cree: r.cree, maj: r.maj, titre: x.titre || "", lieu: [x.bien?.quartier, x.bien?.commune, x.bien?.ville || x.bien?.territoire || x.bien?.village].filter(Boolean).join(", "), loyer: x.bien?.loyer || 0, devise: x.bien?.devise || "USD", note: x.note || "" }; }) : [];
    const demandes = m.role === "locataire" ? (await db.prepare("SELECT d.id, d.statut, d.cree, d.maj, a.data AS adata FROM demandes d LEFT JOIN annonces a ON a.id = d.annonce_id WHERE d.locataire_id = ? ORDER BY d.cree DESC").bind(m.id).all()).results.map(r => { const x = lireJSON(r.adata, {}); return { id: r.id, statut: r.statut, cree: r.cree, maj: r.maj, titre: x.titre || "", lieu: [x.bien?.quartier, x.bien?.commune, x.bien?.ville || x.bien?.territoire || x.bien?.village].filter(Boolean).join(", "), loyer: x.bien?.loyer || 0, devise: x.bien?.devise || "USD" }; }) : [];
    return json({ compte: publicMoi(m), paiements, annonces, demandes });
  }
  if (a === "mes-demandes" && M === "GET") {
    exiger("locataire");
    const { results } = await db.prepare("SELECT d.id, d.statut, d.cree, d.maj, d.annonce_id, a.data AS adata FROM demandes d LEFT JOIN annonces a ON a.id = d.annonce_id WHERE d.locataire_id = ? ORDER BY d.cree DESC").bind(m.id).all();
    return json({ demandes: results.map(r => { const ad = lireJSON(r.adata, {}); return { id: r.id, statut: r.statut, cree: r.cree, maj: r.maj, annonceId: r.annonce_id, titre: ad.titre || "", lieu: [ad.bien?.quartier, ad.bien?.commune, ad.bien?.ville || ad.bien?.territoire || ad.bien?.village].filter(Boolean).join(", ") }; }) });
  }

  /* --- Administrateur --- */
  if (a === "admin") {
    exiger("admin");
    if (b === "annonces" && !c && M === "GET") {
      const st = url.searchParams.get("statut");
      const { results } = st ? await db.prepare("SELECT * FROM annonces WHERE statut = ? ORDER BY maj DESC LIMIT 500").bind(st).all() : await db.prepare("SELECT * FROM annonces ORDER BY maj DESC LIMIT 500").all();
      const out = [];
      for (const l of results) { const x = await annoncePour(env, l, "admin"); const bc = compteDe(await db.prepare("SELECT * FROM comptes WHERE id = ?").bind(l.bailleur_id).first()); x.bailleur = bc ? { ident: bc.ident, nom: bc.nom, tel: bc.tel, abonnement: abonnement(bc) } : null; out.push(x); }
      return json({ annonces: out });
    }
    if (b === "annonces" && c && M === "POST") {
      const l = await db.prepare("SELECT * FROM annonces WHERE id = ?").bind(c).first(); if (!l) refus("Annonce introuvable.", 404);
      const st = ["publiee", "refusee", "retiree", "attente"].includes(corps.statut) ? corps.statut : refus("Statut inconnu.");
      const x = lireJSON(l.data, {}); x.note = texte(corps.note, 500);
      await db.prepare("UPDATE annonces SET statut = ?, data = ?, maj = ? WHERE id = ?").bind(st, JSON.stringify(x), Date.now(), l.id).run(); return json({ ok: true, statut: st });
    }
    if (b === "demandes" && !c && M === "GET") {
      const { results } = await db.prepare("SELECT * FROM demandes ORDER BY CASE statut WHEN 'nouvelle' THEN 0 WHEN 'en_cours' THEN 1 ELSE 2 END, cree DESC LIMIT 500").all();
      const out = [];
      for (const r of results) {
        const l = await db.prepare("SELECT * FROM annonces WHERE id = ?").bind(r.annonce_id).first();
        const lc = compteDe(await db.prepare("SELECT * FROM comptes WHERE id = ?").bind(r.locataire_id).first());
        out.push({ id: r.id, statut: r.statut, cree: r.cree, maj: r.maj, locataire: Object.assign(lireJSON(r.data, {}), { ident: lc?.ident || "", abonnement: lc ? abonnement(lc) : null }), annonce: l ? await annoncePour(env, l, "admin") : null });
      }
      return json({ demandes: out });
    }
    if (b === "demandes" && c && M === "POST") {
      const r = await db.prepare("SELECT * FROM demandes WHERE id = ?").bind(c).first(); if (!r) refus("Demande introuvable.", 404);
      const st = ["nouvelle", "en_cours", "mis_en_contact", "close"].includes(corps.statut) ? corps.statut : refus("Statut inconnu.");
      const x = lireJSON(r.data, {}); x.noteAdmin = texte(corps.note, 500);
      await db.prepare("UPDATE demandes SET statut = ?, data = ?, maj = ? WHERE id = ?").bind(st, JSON.stringify(x), Date.now(), r.id).run(); return json({ ok: true, statut: st });
    }
    if (b === "paiements" && M === "GET") {
      const { results } = await db.prepare("SELECT * FROM comptes WHERE role != 'admin'").all(); const out = [];
      for (const x of results.map(compteDe)) for (const h of x.historique || []) out.push({ quand: h.quand, ident: x.ident, nom: x.nom, role: x.role, source: h.source, formule: h.formule || "", fin: h.fin || "", montant: h.montant || "", transaction: h.transaction || "" });
      out.sort((p, q) => String(q.quand).localeCompare(String(p.quand))); return json({ paiements: out });
    }
    if (b === "comptes" && !c && M === "GET") {
      const { results } = await db.prepare("SELECT * FROM comptes ORDER BY cree DESC LIMIT 1000").all();
      return json({ comptes: results.map(compteDe).map(x => ({ id: x.id, role: x.role, ident: x.ident, nom: x.nom, tel: x.tel || "", cree: x.cree, bloque: !!x.bloque, abonnement: abonnement(x) })) });
    }
    if (b === "comptes" && c && M === "POST") {
      const x = compteDe(await db.prepare("SELECT * FROM comptes WHERE id = ?").bind(c).first()); if (!x || x.role === "admin") refus("Compte introuvable.", 404);
      if (corps.abonneJusqua !== undefined) { if (corps.abonneJusqua && !/^\d{4}-\d{2}-\d{2}$/.test(corps.abonneJusqua)) refus("Date non valide."); x.abonneJusqua = corps.abonneJusqua || ""; noterPaiement(x, { source: "admin", formule: texte(corps.formule, 80) || "Réglé par l'administrateur", fin: x.abonneJusqua, montant: texte(corps.montant, 40), transaction: texte(corps.transaction, 60) }); }
      if (corps.bloque !== undefined) { x.bloque = !!corps.bloque; if (x.bloque) await db.prepare("DELETE FROM sessions WHERE compte_id = ?").bind(x.id).run(); }
      await ecrireCompte(env, x); return json({ ok: true, abonnement: abonnement(x) });
    }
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
      return json({ erreur: "Erreur du serveur. Réessayez dans un instant." }, 500);
    }
  },
};
