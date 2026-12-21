/* Lisolo : appels et messages par internet, second numéro (APSA).
   Serveur Cloudflare Worker : API, base D1 « lisolo », Durable Object « Ligne » (signalisation des appels).
   - Appels et messages entre utilisateurs Lisolo : WebRTC (audio de pair à pair), gratuits, sans opérateur.
   - Numéros virtuels, SMS, appels vers les téléphones ordinaires : fournisseur télécom (Twilio prévu),
     ÉTEINT tant que les secrets TWILIO_* ne sont pas réglés et que « fournisseur actif » n'est pas coché.
   Secrets (Cloudflare > Worker > Paramètres > Variables et secrets) : voir README.md et FOURNISSEUR.md.
   Jamais de secret dans le code ni dans la discussion. */
import { DurableObject } from "cloudflare:workers";

const SESSION_JOURS = 60, ITER = 100000, ESSAI_DEFAUT = 30, ATTENTE_APPEL_MS = 45000;
const CLE_PUBLIQUE_APSA = { kty: "EC", crv: "P-256", x: "KPeUUVGvWf29-EGXF6vOyy_Kn0ax2msN4MEXhNxn0LY", y: "Dw0fymUOuEYRbrDoUK1ObOM-TvsJoqO382ZFoGfU1rw" };

/* Réglages par défaut. PRIX PROPOSÉS, À CONFIRMER PAR APSA (modifiables dans Gestion APSA > Réglages). */
const REGLAGES = {
  essaiJours: ESSAI_DEFAUT, prixMois: 2, prixAn: 20, prixAConfirmer: true,
  prixNumeroMois: 5, prixSms: 0.10, fournisseurActif: false,
  paysNumeros: ["US", "GB", "CA"], pool: [],
  maxAppelsMinute: 10, maxMessagesMinute: 30, verifObligatoire: true
};
/* Tarifs de vente par minute (dollars), proposés. RDC et Rwanda : coût Twilio relevé en déc. 2026 (0,87 $ et 0,55 $) + marge.
   Les autres sont des propositions à confirmer avec un devis du fournisseur. */
const TARIFS = [
  ["243", "RD Congo", 1.30, 1.30], ["250", "Rwanda", 0.85, 0.85],
  ["1", "États-Unis et Canada", 0.05, 0.05], ["44", "Royaume-Uni", 0.15, 0.08]
];

/* ---------- Outils ---------- */
class Refus extends Error { constructor(m, s) { super(m); this.statut = s || 400; } }
const ENTETES = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const json = (d, s, h) => new Response(JSON.stringify(d), { status: s || 200, headers: Object.assign({}, ENTETES, h || {}) });
const xml = t => new Response('<?xml version="1.0" encoding="UTF-8"?><Response>' + t + "</Response>", { headers: { "Content-Type": "text/xml" } });
const xesc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
function uid(p) { const a = new Uint8Array(10); crypto.getRandomValues(a); return (p || "") + Date.now().toString(36) + [...a].map(x => (x % 36).toString(36)).join(""); }
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const sha = async s => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
function b64u(buf) { let s = ""; new Uint8Array(buf).forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function deb64u(s) { s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }
const txt = (v, max) => String(v == null ? "" : v).trim().slice(0, max || 200);
const chiffres = t => String(t || "").replace(/\D/g, "");
const lireJSON = (t, d) => { try { return JSON.parse(t); } catch (e) { return d; } };
const egal = (a, b) => { if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const norm = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim().toUpperCase();
const JOUR = 86400000;
/* Numéro international au format E.164 (+243...). Accepte 00243..., +243..., espaces. */
function e164(t) { let s = String(t || "").trim().replace(/[\s().-]/g, ""); if (s.startsWith("00")) s = "+" + s.slice(2); if (!/^\+[1-9]\d{6,14}$/.test(s)) return null; return s; }
const estNumLisolo = t => /^[1-9]\d{7}$/.test(chiffres(t)) && !String(t).trim().startsWith("+") && !String(t).trim().startsWith("00");

async function hacher(mdp, sel) {
  sel = sel || b64u(crypto.getRandomValues(new Uint8Array(16)));
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(mdp), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(sel), iterations: ITER }, k, 256);
  return `pbkdf2$${ITER}$${sel}$${b64u(bits)}`;
}
async function verifierMdp(mdp, stocke) { const p = String(stocke || "").split("$"); if (p.length !== 4) return false; return egal(await hacher(mdp, p[2]), stocke); }

/* ---------- Base de données ---------- */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS comptes (id TEXT PRIMARY KEY, email TEXT UNIQUE, nom TEXT, mdp TEXT, role TEXT DEFAULT 'client', numero TEXT UNIQUE, langue TEXT DEFAULT 'fr',
    cree INTEGER, essai_fin INTEGER, abo_fin INTEGER DEFAULT 0, solde INTEGER DEFAULT 0, statut TEXT DEFAULT 'actif', supprime_le INTEGER, tel_perso TEXT, tel_verifie INTEGER DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS sessions (jeton TEXT PRIMARY KEY, id TEXT, compte TEXT, appareil TEXT, cree INTEGER, vu INTEGER, expire INTEGER)`,
  `CREATE TABLE IF NOT EXISTS contacts (id TEXT PRIMARY KEY, compte TEXT, nom TEXT, numero TEXT, bloque INTEGER DEFAULT 0, cree INTEGER)`,
  `CREATE TABLE IF NOT EXISTS appels (id TEXT PRIMARY KEY, de_compte TEXT, vers_compte TEXT, de_num TEXT, vers_num TEXT, type TEXT, ligne TEXT, cree INTEGER, debut INTEGER, fin INTEGER, duree INTEGER DEFAULT 0, statut TEXT, cout INTEGER DEFAULT 0, ref TEXT)`,
  `CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, de_compte TEXT, vers_compte TEXT, de_num TEXT, vers_num TEXT, canal TEXT, texte TEXT, cree INTEGER, lu INTEGER DEFAULT 0, statut TEXT, ref TEXT)`,
  `CREATE TABLE IF NOT EXISTS numeros (id TEXT PRIMARY KEY, compte TEXT, e164 TEXT, pays TEXT, alias TEXT, statut TEXT, ref TEXT, echeance INTEGER, cree INTEGER, passif_le INTEGER)`,
  `CREATE TABLE IF NOT EXISTS mouvements (id TEXT PRIMARY KEY, compte TEXT, montant INTEGER, motif TEXT, par TEXT, cree INTEGER)`,
  `CREATE TABLE IF NOT EXISTS cadeaux (code TEXT PRIMARY KEY, montant INTEGER DEFAULT 0, jours INTEGER DEFAULT 0, max INTEGER DEFAULT 1, usages INTEGER DEFAULT 0, expire INTEGER, note TEXT, cree INTEGER)`,
  `CREATE TABLE IF NOT EXISTS cadeaux_utilises (code TEXT, compte TEXT, cree INTEGER, PRIMARY KEY (code, compte))`,
  `CREATE TABLE IF NOT EXISTS codes_utilises (empreinte TEXT PRIMARY KEY, compte TEXT, cree INTEGER)`,
  `CREATE TABLE IF NOT EXISTS tarifs (prefixe TEXT PRIMARY KEY, pays TEXT, mobile INTEGER, fixe INTEGER)`,
  `CREATE TABLE IF NOT EXISTS reglages (cle TEXT PRIMARY KEY, valeur TEXT)`,
  `CREATE TABLE IF NOT EXISTS journal (id TEXT PRIMARY KEY, compte TEXT, action TEXT, detail TEXT, cree INTEGER)`,
  `CREATE TABLE IF NOT EXISTS signalements (id TEXT PRIMARY KEY, compte TEXT, cible TEXT, motif TEXT, cree INTEGER, traite INTEGER DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS push (endpoint TEXT PRIMARY KEY, compte TEXT, cree INTEGER)`,
  `CREATE TABLE IF NOT EXISTS attente (id TEXT PRIMARY KEY, compte TEXT, titre TEXT, corps TEXT, lien TEXT, cree INTEGER)`,
  `CREATE TABLE IF NOT EXISTS tentatives (cle TEXT PRIMARY KEY, n INTEGER, depuis INTEGER)`,
  `CREATE INDEX IF NOT EXISTS i_appels_de ON appels(de_compte, cree)`, `CREATE INDEX IF NOT EXISTS i_appels_vers ON appels(vers_compte, cree)`,
  `CREATE INDEX IF NOT EXISTS i_msg_de ON messages(de_compte, cree)`, `CREATE INDEX IF NOT EXISTS i_msg_vers ON messages(vers_compte, cree)`,
  `CREATE INDEX IF NOT EXISTS i_contacts ON contacts(compte)`, `CREATE INDEX IF NOT EXISTS i_numeros ON numeros(compte)`, `CREATE INDEX IF NOT EXISTS i_num_e164 ON numeros(e164)`
];
let pret = null;
function preparer(env) {
  if (!pret) pret = (async () => {
    await env.DB.batch(SCHEMA.map(s => env.DB.prepare(s)));
    const n = await env.DB.prepare("SELECT COUNT(*) n FROM tarifs").first();
    if (!n || !n.n) await env.DB.batch(TARIFS.map(t => env.DB.prepare("INSERT OR IGNORE INTO tarifs VALUES (?,?,?,?)").bind(t[0], t[1], Math.round(t[2] * 100), Math.round(t[3] * 100))));
  })().catch(e => { pret = null; throw e; });
  return pret;
}
async function reglages(env) {
  const { results } = await env.DB.prepare("SELECT cle, valeur FROM reglages").all();
  const r = Object.assign({}, REGLAGES); results.forEach(l => r[l.cle] = lireJSON(l.valeur, r[l.cle])); return r;
}
async function journal(env, compte, action, detail) {
  await env.DB.prepare("INSERT INTO journal VALUES (?,?,?,?,?)").bind(uid("j"), compte || "", action, txt(typeof detail === "string" ? detail : JSON.stringify(detail || ""), 500), Date.now()).run();
}
const lireCompte = (env, id) => env.DB.prepare("SELECT * FROM comptes WHERE id = ?").bind(id).first();
const compteParNumero = (env, n) => env.DB.prepare("SELECT * FROM comptes WHERE numero = ? AND statut = 'actif'").bind(chiffres(n)).first();

function etatAbo(c, n) {
  n = n || Date.now();
  const abonne = (c.abo_fin || 0) > n, essai = !abonne && (c.essai_fin || 0) > n;
  const fin = abonne ? c.abo_fin : c.essai_fin;
  return { abonne, essai, ouvert: abonne || essai, fin, essaiFin: c.essai_fin, aboFin: c.abo_fin || 0, joursRestants: Math.max(0, Math.ceil((fin - n) / JOUR)) };
}
function publicCompte(c) {
  return { id: c.id, email: c.email, nom: c.nom, numero: c.numero, role: c.role, langue: c.langue, solde: (c.solde || 0) / 100,
    telPerso: c.tel_perso || "", telVerifie: !!c.tel_verifie, cree: c.cree, abo: etatAbo(c) };
}
async function nouveauNumero(env) {
  for (let i = 0; i < 20; i++) {
    const a = new Uint32Array(1); crypto.getRandomValues(a);
    const n = String(10000000 + (a[0] % 90000000));
    if (!(await env.DB.prepare("SELECT 1 FROM comptes WHERE numero = ?").bind(n).first())) return n;
  }
  throw new Refus("Réessayez dans un instant.", 503);
}
/* Limite simple : n essais par fenêtre (connexion, recherche de numéro…) */
async function limiter(env, cle, max, fenetreMs) {
  const n = Date.now(), l = await env.DB.prepare("SELECT * FROM tentatives WHERE cle = ?").bind(cle).first();
  if (!l || n - l.depuis > fenetreMs) { await env.DB.prepare("INSERT OR REPLACE INTO tentatives VALUES (?,?,?)").bind(cle, 1, n).run(); return; }
  if (l.n >= max) throw new Refus("Trop d'essais. Attendez quelques minutes puis réessayez.", 429);
  await env.DB.prepare("UPDATE tentatives SET n = n + 1 WHERE cle = ?").bind(cle).run();
}

/* ---------- Sessions ---------- */
function cookie(jeton, url, maxAge) {
  const secure = url.protocol === "https:" ? "; Secure" : "";
  return `lis_s=${jeton}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge == null ? SESSION_JOURS * 86400 : maxAge}${secure}`;
}
async function ouvrirSession(env, req, c) {
  const jeton = b64u(crypto.getRandomValues(new Uint8Array(32))), n = Date.now();
  const ua = txt(req.headers.get("User-Agent"), 160);
  await env.DB.prepare("INSERT INTO sessions VALUES (?,?,?,?,?,?,?)").bind(await sha(jeton), uid("s"), c.id, ua, n, n, n + SESSION_JOURS * JOUR).run();
  return cookie(jeton, new URL(req.url));
}
async function lireSession(env, req) {
  const m = /(?:^|;\s*)lis_s=([A-Za-z0-9_-]+)/.exec(req.headers.get("Cookie") || "");
  if (!m) return null;
  const h = await sha(m[1]);
  const s = await env.DB.prepare("SELECT * FROM sessions WHERE jeton = ?").bind(h).first();
  if (!s || s.expire < Date.now()) return null;
  const c = await lireCompte(env, s.compte);
  if (!c || c.statut !== "actif") return null;
  if (Date.now() - s.vu > 3600000) await env.DB.prepare("UPDATE sessions SET vu = ? WHERE jeton = ?").bind(Date.now(), h).run();
  c._session = s; return c;
}

/* ---------- Abonnement : codes d'activation APSA (préfixe LI1) ---------- */
async function lireCodeActivation(code) {
  code = String(code || "").replace(/\s+/g, "");
  const m = /^LI1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(code);
  if (!m) throw new Refus("Ce n'est pas un code d'activation Lisolo (il commence par LI1). Vérifiez qu'il est copié en entier.");
  const cle = await crypto.subtle.importKey("jwk", CLE_PUBLIQUE_APSA, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  let ok = false; try { ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, cle, deb64u(m[2]), new TextEncoder().encode(m[1])); } catch (e) { ok = false; }
  if (!ok) throw new Refus("Ce code n'est pas valide (signature incorrecte). Demandez un nouveau code à APSA.");
  const p = lireJSON(new TextDecoder().decode(deb64u(m[1])), null);
  if (!p || p.a !== "lisolo" || !/^\d{4}-\d{2}-\d{2}$/.test(p.d || "") || !p.c) throw new Refus("Ce code n'est pas un code Lisolo.");
  return { p, empreinte: await sha(code) };
}

/* ---------- Web Push (sans contenu : le téléphone vient chercher la notification) ---------- */
async function pousser(env, compte, titre, corps, lien) {
  await env.DB.prepare("INSERT INTO attente VALUES (?,?,?,?,?,?)").bind(uid("a"), compte, txt(titre, 80), txt(corps, 160), lien || "/", Date.now()).run();
  if (!env.VAPID_PRIVEE) return;
  const jwk = lireJSON(env.VAPID_PRIVEE, null); if (!jwk || !jwk.d) return;
  const { results } = await env.DB.prepare("SELECT endpoint FROM push WHERE compte = ?").bind(compte).all();
  if (!results.length) return;
  const cle = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const k = b64u(new Uint8Array([4, ...deb64u(jwk.x), ...deb64u(jwk.y)]));
  for (const { endpoint } of results) {
    try {
      const aud = new URL(endpoint).origin;
      const t1 = b64u(new TextEncoder().encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
      const t2 = b64u(new TextEncoder().encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: "mailto:contact@apsasante.com" })));
      const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, cle, new TextEncoder().encode(t1 + "." + t2));
      const r = await fetch(endpoint, { method: "POST", headers: { Authorization: `vapid t=${t1}.${t2}.${b64u(sig)}, k=${k}`, TTL: "60", Urgency: "high", "Content-Length": "0" } });
      if (r.status === 404 || r.status === 410) await env.DB.prepare("DELETE FROM push WHERE endpoint = ?").bind(endpoint).run();
    } catch (e) { }
  }
}

/* ---------- Durable Object : la « ligne » d'un compte (tous ses appareils connectés) ---------- */
export class Ligne extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.env = env; this.pairs = new Map(); }
  async fetch(req) {
    const u = new URL(req.url);
    if (u.pathname === "/ws") {
      const compte = u.searchParams.get("compte");
      const [client, serveur] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(serveur);
      serveur.serializeAttachment({ compte });
      const att = await this.ctx.storage.get("appel");
      if (att && att.expire > Date.now()) serveur.send(JSON.stringify(att.msg));
      return new Response(null, { status: 101, webSocket: client });
    }
    if (u.pathname === "/envoyer") {
      const msg = await req.json();
      if (msg.t === "appel") await this.ctx.storage.put("appel", { msg, expire: Date.now() + ATTENTE_APPEL_MS });
      if (["annuler", "raccrocher", "pris_ailleurs", "refuser"].includes(msg.t)) { const a = await this.ctx.storage.get("appel"); if (a && a.msg.id === msg.id) await this.ctx.storage.delete("appel"); }
      return Response.json({ livre: this.diffuser(msg) });
    }
    return new Response("?", { status: 404 });
  }
  diffuser(msg, sauf) { let n = 0; const t = JSON.stringify(msg); for (const ws of this.ctx.getWebSockets()) { if (ws === sauf) continue; try { ws.send(t); n++; } catch (e) { } } return n; }
  async vers(compte, msg) { const st = this.env.LIGNE.get(this.env.LIGNE.idFromName(compte)); const r = await st.fetch("https://ligne/envoyer", { method: "POST", body: JSON.stringify(msg) }); return (await r.json()).livre; }
  async webSocketMessage(ws, data) {
    const moi = (ws.deserializeAttachment() || {}).compte; if (!moi) return;
    const m = lireJSON(typeof data === "string" ? data : "", null); if (!m || !m.t) return;
    const env = this.env, rep = o => { try { ws.send(JSON.stringify(o)); } catch (e) { } };
    try {
      if (m.t === "ping") return rep({ t: "pong" });
      const id = txt(m.id, 60);
      if (m.t === "appel") {
        await preparer(env);
        const c = await lireCompte(env, moi), R = await reglages(env);
        if (!c || c.statut !== "actif") return rep({ t: "erreur", id, code: "compte" });
        if (!etatAbo(c).ouvert) return rep({ t: "erreur", id, code: "abonnement" });
        const cible = await compteParNumero(env, m.vers);
        if (!cible) return rep({ t: "erreur", id, code: "inconnu" });
        if (cible.id === moi) return rep({ t: "erreur", id, code: "soi" });
        const n = Date.now();
        const r = await env.DB.prepare("SELECT COUNT(*) n FROM appels WHERE de_compte = ? AND cree > ?").bind(moi, n - 60000).first();
        if (r.n >= R.maxAppelsMinute) return rep({ t: "erreur", id, code: "limite" });
        if (!/^[a-z0-9]{6,60}$/.test(id) || await env.DB.prepare("SELECT 1 FROM appels WHERE id = ?").bind(id).first()) return rep({ t: "erreur", id, code: "id" });
        const bloque = await env.DB.prepare("SELECT 1 FROM contacts WHERE compte = ? AND numero = ? AND bloque = 1").bind(cible.id, c.numero).first();
        await env.DB.prepare("INSERT INTO appels (id, de_compte, vers_compte, de_num, vers_num, type, ligne, cree, statut) VALUES (?,?,?,?,?,?,?,?,?)")
          .bind(id, moi, cible.id, c.numero, cible.numero, "app", "lisolo", n, bloque ? "bloque" : "sonne").run();
        if (bloque) return rep({ t: "erreur", id, code: "indisponible" });
        this.pairs.set(id, cible.id);
        const livre = await this.vers(cible.id, { t: "appel", id, de: { numero: c.numero, nom: c.nom }, offre: m.offre, video: !!m.video });
        if (!livre) await pousser(env, cible.id, "Appel Lisolo", (c.nom || c.numero) + " vous appelle", "/#appel");
        return rep({ t: "sonne", id, horsLigne: !livre });
      }
      const a = id ? await env.DB.prepare("SELECT * FROM appels WHERE id = ? AND (de_compte = ? OR vers_compte = ?)").bind(id, moi, moi).first() : null;
      if (!a) return;
      const pair = a.de_compte === moi ? a.vers_compte : a.de_compte, n = Date.now();
      if (m.t === "ice") { await this.vers(pair, { t: "ice", id, candidat: m.candidat }); return; }
      if (m.t === "reponse" && a.vers_compte === moi && a.statut === "sonne") {
        await env.DB.prepare("UPDATE appels SET statut = 'en_cours', debut = ? WHERE id = ?").bind(n, id).run();
        this.diffuser({ t: "pris_ailleurs", id }, ws);
        await this.vers(pair, { t: "reponse", id, reponse: m.reponse });
        return;
      }
      if (["refuser", "raccrocher", "annuler", "occupe"].includes(m.t)) {
        if (["termine", "refuse", "manque", "occupe"].includes(a.statut)) return;
        let statut = "termine", duree = 0;
        if (a.statut === "en_cours") duree = Math.round((n - a.debut) / 1000);
        else if (m.t === "refuser") statut = "refuse"; else if (m.t === "occupe") statut = "occupe"; else statut = "manque";
        await env.DB.prepare("UPDATE appels SET statut = ?, fin = ?, duree = ? WHERE id = ?").bind(statut, n, duree, id).run();
        if (a.vers_compte === moi) this.diffuser({ t: "pris_ailleurs", id }, ws);
        await this.vers(pair, { t: m.t, id });
        if (statut === "manque" && a.de_compte === moi) await pousser(env, pair, "Appel manqué", "Appel manqué du " + a.de_num, "/#appels");
      }
    } catch (e) { rep({ t: "erreur", id: m.id, code: "serveur" }); }
  }
  webSocketClose(ws) { try { ws.close(); } catch (e) { } }
}

/* ---------- Fournisseur télécom (Twilio), éteint par défaut ---------- */
const twilioConfigure = env => !!(env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN);
async function fournisseur(env, R) {
  R = R || await reglages(env);
  const actif = twilioConfigure(env) && !!R.fournisseurActif;
  return { actif, numeros: actif, sms: actif, appelsSortants: actif && !!(env.TWILIO_API_KEY_SID && env.TWILIO_API_KEY_SECRET && env.TWILIO_TWIML_APP_SID),
    verification: actif && !!env.TWILIO_VERIFY_SID, pool: actif && (R.pool || []).length > 0 };
}
async function twilio(env, chemin, params, methode, base) {
  const url = (base || "https://api.twilio.com/2010-04-01/Accounts/" + env.TWILIO_ACCOUNT_SID) + chemin;
  const r = await fetch(url, { method: methode || (params ? "POST" : "GET"),
    headers: { Authorization: "Basic " + btoa(env.TWILIO_ACCOUNT_SID + ":" + env.TWILIO_AUTH_TOKEN), "Content-Type": "application/x-www-form-urlencoded" },
    body: params ? new URLSearchParams(params).toString() : undefined });
  const t = await r.text(), j = lireJSON(t, {});
  if (!r.ok) throw new Refus("Le fournisseur a refusé : " + txt(j.message || t, 200), 502);
  return j;
}
/* Signature Twilio (X-Twilio-Signature) : HMAC-SHA1 de l'adresse + paramètres triés */
async function verifierTwilio(env, req, params) {
  const sig = req.headers.get("X-Twilio-Signature") || "";
  let s = req.url; Object.keys(params).sort().forEach(k => s += k + params[k]);
  const cle = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.TWILIO_AUTH_TOKEN), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const attendu = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", cle, new TextEncoder().encode(s)))));
  return egal(sig, attendu);
}
async function tarifPour(env, numero) {
  const d = chiffres(numero);
  for (let l = 4; l >= 1; l--) { const t = await env.DB.prepare("SELECT * FROM tarifs WHERE prefixe = ?").bind(d.slice(0, l)).first(); if (t) return t; }
  return null;
}
/* Jeton d'accès Twilio Voice (navigateur), signé HS256 avec la clé d'API */
async function jetonVoix(env, identite) {
  const n = Math.floor(Date.now() / 1000);
  const h = b64u(new TextEncoder().encode(JSON.stringify({ typ: "JWT", alg: "HS256", cty: "twilio-fpa;v=1" })));
  const p = b64u(new TextEncoder().encode(JSON.stringify({ jti: env.TWILIO_API_KEY_SID + "-" + n, iss: env.TWILIO_API_KEY_SID, sub: env.TWILIO_ACCOUNT_SID, iat: n, exp: n + 3600,
    grants: { identity: identite, voice: { incoming: { allow: true }, outgoing: { application_sid: env.TWILIO_TWIML_APP_SID } } } })));
  const cle = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.TWILIO_API_KEY_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return h + "." + p + "." + b64u(await crypto.subtle.sign("HMAC", cle, new TextEncoder().encode(h + "." + p)));
}
async function debiter(env, compte, cents, motif, par) {
  if (!cents) return;
  await env.DB.batch([env.DB.prepare("UPDATE comptes SET solde = solde - ? WHERE id = ?").bind(cents, compte),
    env.DB.prepare("INSERT INTO mouvements VALUES (?,?,?,?,?,?)").bind(uid("m"), compte, -cents, motif, par || "système", Date.now())]);
}
async function crediter(env, compte, cents, motif, par) {
  await env.DB.batch([env.DB.prepare("UPDATE comptes SET solde = solde + ? WHERE id = ?").bind(cents, compte),
    env.DB.prepare("INSERT INTO mouvements VALUES (?,?,?,?,?,?)").bind(uid("m"), compte, cents, motif, par || "système", Date.now())]);
}
async function formulaire(req) { const f = await req.formData(), p = {}; for (const [k, v] of f.entries()) p[k] = String(v); return p; }

async function webhookTwilio(req, env, chemin) {
  if (!twilioConfigure(env)) return new Response("Fournisseur non configuré", { status: 404 });
  const p = await formulaire(req);
  if (!(await verifierTwilio(env, req, p))) return new Response("Signature invalide", { status: 403 });
  const origine = new URL(req.url).origin, n = Date.now();
  if (chemin === "voix-sortant") {
    const identite = String(p.From || "").replace(/^client:/, ""), c = await lireCompte(env, identite.replace(/^c_/, ""));
    const vers = e164(p.To), R = await reglages(env);
    if (!c || c.statut !== "actif" || !vers) return xml("<Say language=\"fr-FR\">Appel impossible.</Say><Hangup/>");
    const t = await tarifPour(env, vers);
    if (!t) return xml("<Say language=\"fr-FR\">Cette destination n'est pas encore ouverte.</Say><Hangup/>");
    const prix = t.mobile;
    if (c.solde < prix) return xml("<Say language=\"fr-FR\">Votre solde est insuffisant. Rechargez votre compte Lisolo.</Say><Hangup/>");
    let callerId = null, ligne = "pool";
    if (p.ligne && p.ligne !== "pool") {
      const num = await env.DB.prepare("SELECT * FROM numeros WHERE id = ? AND compte = ? AND statut = 'actif'").bind(p.ligne, c.id).first();
      if (num) { callerId = num.e164; ligne = num.id; }
    }
    if (!callerId) { const pool = R.pool || []; if (!pool.length) return xml("<Say language=\"fr-FR\">Aucun numéro d'appel n'est disponible.</Say><Hangup/>"); callerId = pool[Math.floor(Math.random() * pool.length)]; }
    const limite = Math.min(14400, Math.floor(c.solde / prix) * 60), idA = uid("p");
    await env.DB.prepare("INSERT INTO appels (id, de_compte, de_num, vers_num, type, ligne, cree, statut, ref) VALUES (?,?,?,?,?,?,?,?,?)").bind(idA, c.id, callerId, vers, "sortant", ligne, n, "sonne", p.CallSid || "").run();
    return xml(`<Dial callerId="${xesc(callerId)}" timeLimit="${limite}" action="${xesc(origine)}/api/twilio/fin-appel?a=${idA}"><Number>${xesc(vers)}</Number></Dial>`);
  }
  if (chemin === "fin-appel") {
    const idA = new URL(req.url).searchParams.get("a");
    const a = await env.DB.prepare("SELECT * FROM appels WHERE id = ?").bind(idA).first();
    if (a && a.statut === "sonne") {
      const duree = parseInt(p.DialCallDuration || "0", 10) || 0, t = await tarifPour(env, a.vers_num);
      const cout = duree > 0 && t ? Math.ceil(duree / 60) * t.mobile : 0;   // minute commencée = minute due
      await env.DB.prepare("UPDATE appels SET statut = ?, fin = ?, duree = ?, cout = ? WHERE id = ?").bind(duree > 0 ? "termine" : "manque", n, duree, cout, idA).run();
      await debiter(env, a.de_compte, cout, "Appel vers " + a.vers_num + " (" + duree + " s)");
    }
    return xml("");
  }
  if (chemin === "voix-entrant") {
    const num = await env.DB.prepare("SELECT * FROM numeros WHERE e164 = ? AND statut = 'actif'").bind(e164(p.To) || "").first();
    if (!num) return xml("<Say language=\"fr-FR\">Ce numéro n'est pas disponible.</Say><Hangup/>");
    await env.DB.prepare("INSERT INTO appels (id, de_num, vers_compte, vers_num, type, ligne, cree, statut, ref) VALUES (?,?,?,?,?,?,?,?,?)").bind(uid("e"), txt(p.From, 30), num.compte, num.e164, "entrant", num.id, n, "sonne", p.CallSid || "").run();
    await pousser(env, num.compte, "Appel sur " + num.e164, "Appel de " + txt(p.From, 30), "/#appel");
    return xml(`<Dial timeout="30"><Client>c_${xesc(num.compte)}</Client></Dial>`);
  }
  if (chemin === "sms-entrant") {
    const num = await env.DB.prepare("SELECT * FROM numeros WHERE e164 = ? AND statut = 'actif'").bind(e164(p.To) || "").first();
    if (num) {
      const m = { id: uid("x"), de_compte: "", vers_compte: num.compte, de_num: txt(p.From, 30), vers_num: num.e164, canal: "sms", texte: txt(p.Body, 1600), cree: n };
      await env.DB.prepare("INSERT INTO messages (id, de_compte, vers_compte, de_num, vers_num, canal, texte, cree, statut, ref) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(m.id, "", m.vers_compte, m.de_num, m.vers_num, "sms", m.texte, n, "recu", p.MessageSid || "").run();
      const st = env.LIGNE.get(env.LIGNE.idFromName(num.compte));
      const r = await st.fetch("https://ligne/envoyer", { method: "POST", body: JSON.stringify({ t: "message", m }) });
      if (!(await r.json()).livre) await pousser(env, num.compte, "SMS sur " + num.e164, "Nouveau SMS de " + m.de_num, "/#messages");
    }
    return xml("");
  }
  if (chemin === "statut-sms") {
    if (p.MessageSid) await env.DB.prepare("UPDATE messages SET statut = ? WHERE ref = ?").bind(txt(p.MessageStatus, 20), p.MessageSid).run();
    return xml("");
  }
  return new Response("?", { status: 404 });
}

/* ---------- API ---------- */
async function api(req, env, ctx, u) {
  const chemin = u.pathname.slice(5), M = req.method, n = Date.now();
  if (chemin.startsWith("twilio/")) return webhookTwilio(req, env, chemin.slice(7));
  if (M === "POST" && req.headers.get("X-Lisolo") !== "1") throw new Refus("Requête refusée.", 403);
  const corps = M === "POST" ? lireJSON(await req.text(), {}) : {};
  const q = k => u.searchParams.get(k) || "";

  if (chemin === "public") { const R = await reglages(env); return json({ prix: { mois: R.prixMois, an: R.prixAn, aConfirmer: R.prixAConfirmer, numeroMois: R.prixNumeroMois, sms: R.prixSms }, essaiJours: R.essaiJours, fournisseur: await fournisseur(env, R), vapid: env.VAPID_PUBLIQUE || "" }); }

  if (chemin === "inscription") {
    const nom = txt(corps.nom, 80), email = txt(corps.email, 120).toLowerCase(), mdp = String(corps.mdp || "");
    if (nom.length < 2) throw new Refus("Écrivez votre nom.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Refus("Adresse e-mail incorrecte.");
    if (mdp.length < 8) throw new Refus("Le mot de passe doit avoir au moins 8 caractères.");
    await limiter(env, "inscr:" + (req.headers.get("CF-Connecting-IP") || "?"), 10, 3600000);
    if (await env.DB.prepare("SELECT 1 FROM comptes WHERE email = ?").bind(email).first()) throw new Refus("Un compte existe déjà avec cette adresse. Connectez-vous.");
    let role = "client";
    if (corps.codeAdmin) { if (!env.ADMIN_CODE || !egal(String(corps.codeAdmin), env.ADMIN_CODE)) throw new Refus("Code administrateur incorrect.", 401); role = "admin"; }
    const R = await reglages(env);
    const c = { id: uid("c"), email, nom, mdp: await hacher(mdp), role, numero: await nouveauNumero(env), langue: corps.langue === "en" ? "en" : "fr", cree: n, essai_fin: n + R.essaiJours * JOUR };
    await env.DB.prepare("INSERT INTO comptes (id, email, nom, mdp, role, numero, langue, cree, essai_fin) VALUES (?,?,?,?,?,?,?,?,?)").bind(c.id, c.email, c.nom, c.mdp, c.role, c.numero, c.langue, c.cree, c.essai_fin).run();
    await journal(env, c.id, "inscription", role);
    return json({ moi: publicCompte(await lireCompte(env, c.id)) }, 200, { "Set-Cookie": await ouvrirSession(env, req, c) });
  }
  if (chemin === "connexion") {
    const email = txt(corps.email, 120).toLowerCase();
    await limiter(env, "cnx:" + email, 8, 900000);
    const c = await env.DB.prepare("SELECT * FROM comptes WHERE email = ?").bind(email).first();
    if (!c || !(await verifierMdp(String(corps.mdp || ""), c.mdp))) throw new Refus("E-mail ou mot de passe incorrect.", 401);
    if (c.statut === "suspendu") throw new Refus("Ce compte est suspendu. Contactez APSA sur WhatsApp : +243 999 870 833.", 403);
    let restaure = false;
    if (c.statut === "supprime") {
      if (!c.supprime_le || n - c.supprime_le > 30 * JOUR) throw new Refus("Ce compte a été supprimé.", 403);
      await env.DB.prepare("UPDATE comptes SET statut = 'actif', supprime_le = NULL WHERE id = ?").bind(c.id).run(); restaure = true;
      await journal(env, c.id, "restauration", "");
    }
    await env.DB.prepare("DELETE FROM tentatives WHERE cle = ?").bind("cnx:" + email).run();
    return json({ moi: publicCompte(await lireCompte(env, c.id)), restaure }, 200, { "Set-Cookie": await ouvrirSession(env, req, c) });
  }

  const moi = await lireSession(env, req);
  if (!moi) throw new Refus("Connectez-vous.", 401);
  const R = await reglages(env);

  if (chemin === "ws") {
    if (req.headers.get("Upgrade") !== "websocket") throw new Refus("WebSocket attendu.", 426);
    const st = env.LIGNE.get(env.LIGNE.idFromName(moi.id));
    return st.fetch(new Request("https://ligne/ws?compte=" + moi.id, req));
  }
  if (chemin === "moi") return json({ moi: publicCompte(moi), fournisseur: await fournisseur(env, R), prix: { mois: R.prixMois, an: R.prixAn, aConfirmer: R.prixAConfirmer, numeroMois: R.prixNumeroMois, sms: R.prixSms }, vapid: env.VAPID_PUBLIQUE || "" });
  if (chemin === "deconnexion") {
    if (corps.tous) await env.DB.prepare("DELETE FROM sessions WHERE compte = ?").bind(moi.id).run();
    else await env.DB.prepare("DELETE FROM sessions WHERE jeton = ?").bind(moi._session.jeton).run();
    return json({ ok: true }, 200, { "Set-Cookie": cookie("", u, 0) });
  }
  if (chemin === "profil") {
    const nom = txt(corps.nom, 80); if (nom.length < 2) throw new Refus("Écrivez votre nom.");
    await env.DB.prepare("UPDATE comptes SET nom = ?, langue = ? WHERE id = ?").bind(nom, corps.langue === "en" ? "en" : "fr", moi.id).run();
    return json({ moi: publicCompte(await lireCompte(env, moi.id)) });
  }
  if (chemin === "mdp") {
    if (!(await verifierMdp(String(corps.ancien || ""), moi.mdp))) throw new Refus("Ancien mot de passe incorrect.", 401);
    if (String(corps.nouveau || "").length < 8) throw new Refus("Le nouveau mot de passe doit avoir au moins 8 caractères.");
    await env.DB.batch([env.DB.prepare("UPDATE comptes SET mdp = ? WHERE id = ?").bind(await hacher(String(corps.nouveau)), moi.id),
      env.DB.prepare("DELETE FROM sessions WHERE compte = ? AND jeton != ?").bind(moi.id, moi._session.jeton)]);
    await journal(env, moi.id, "mot de passe changé", ""); return json({ ok: true });
  }
  if (chemin === "sessions") {
    const { results } = await env.DB.prepare("SELECT id, appareil, cree, vu FROM sessions WHERE compte = ? AND expire > ? ORDER BY vu DESC").bind(moi.id, n).all();
    return json({ sessions: results.map(s => Object.assign(s, { actuelle: s.id === moi._session.id })) });
  }
  if (chemin === "sessions/revoquer") { await env.DB.prepare("DELETE FROM sessions WHERE compte = ? AND id = ?").bind(moi.id, txt(corps.id, 60)).run(); return json({ ok: true }); }
  if (chemin === "compte/supprimer") {
    if (!(await verifierMdp(String(corps.mdp || ""), moi.mdp))) throw new Refus("Mot de passe incorrect.", 401);
    await env.DB.batch([env.DB.prepare("UPDATE comptes SET statut = 'supprime', supprime_le = ? WHERE id = ?").bind(n, moi.id), env.DB.prepare("DELETE FROM sessions WHERE compte = ?").bind(moi.id)]);
    await journal(env, moi.id, "suppression demandée", "récupérable 30 jours");
    return json({ ok: true }, 200, { "Set-Cookie": cookie("", u, 0) });
  }

  /* Contacts et annuaire */
  if (chemin === "contacts") {
    if (M === "POST") {
      const nom = txt(corps.nom, 80), num = estNumLisolo(corps.numero) ? chiffres(corps.numero) : e164(corps.numero);
      if (!nom || !num) throw new Refus("Écrivez un nom et un numéro Lisolo (8 chiffres) ou un numéro international (+243…).");
      if (corps.id) await env.DB.prepare("UPDATE contacts SET nom = ?, numero = ? WHERE id = ? AND compte = ?").bind(nom, num, txt(corps.id, 60), moi.id).run();
      else await env.DB.prepare("INSERT INTO contacts VALUES (?,?,?,?,0,?)").bind(uid("k"), moi.id, nom, num, n).run();
    }
    const { results } = await env.DB.prepare("SELECT id, nom, numero, bloque FROM contacts WHERE compte = ? ORDER BY nom").bind(moi.id).all();
    return json({ contacts: results });
  }
  if (chemin === "contacts/supprimer") { await env.DB.prepare("DELETE FROM contacts WHERE id = ? AND compte = ?").bind(txt(corps.id, 60), moi.id).run(); return json({ ok: true }); }
  if (chemin === "contacts/bloquer") {
    const num = estNumLisolo(corps.numero) ? chiffres(corps.numero) : e164(corps.numero); if (!num) throw new Refus("Numéro incorrect.");
    const k = await env.DB.prepare("SELECT id FROM contacts WHERE compte = ? AND numero = ?").bind(moi.id, num).first();
    if (k) await env.DB.prepare("UPDATE contacts SET bloque = ? WHERE id = ?").bind(corps.bloque ? 1 : 0, k.id).run();
    else await env.DB.prepare("INSERT INTO contacts VALUES (?,?,?,?,?,?)").bind(uid("k"), moi.id, "Numéro bloqué", num, corps.bloque ? 1 : 0, n).run();
    return json({ ok: true });
  }
  if (chemin === "annuaire") {
    await limiter(env, "ann:" + moi.id, 60, 600000);
    const c = await compteParNumero(env, q("numero"));
    return json({ trouve: !!c, nom: c ? c.nom : "" });
  }
  if (chemin === "signaler") {
    await env.DB.prepare("INSERT INTO signalements (id, compte, cible, motif, cree) VALUES (?,?,?,?,?)").bind(uid("g"), moi.id, txt(corps.numero, 30), txt(corps.motif, 500), n).run();
    return json({ ok: true });
  }

  /* Historique des appels */
  if (chemin === "appels") {
    const { results } = await env.DB.prepare(`SELECT a.*, CASE WHEN a.de_compte = ?1 THEN 'sortant' ELSE 'entrant' END sens FROM appels a
      WHERE (a.de_compte = ?1 OR a.vers_compte = ?1) AND a.statut != 'bloque' ORDER BY a.cree DESC LIMIT 200`).bind(moi.id).all();
    return json({ appels: results.map(a => ({ id: a.id, sens: a.sens, type: a.type, numero: a.sens === "sortant" ? a.vers_num : a.de_num, ligne: a.sens === "sortant" ? a.de_num : a.vers_num, cree: a.cree, duree: a.duree, statut: a.statut, cout: (a.cout || 0) / 100 })) });
  }
  if (chemin === "ice") {
    const ice = [{ urls: ["stun:stun.cloudflare.com:3478"] }];
    if (env.TURN_KEY_ID && env.TURN_KEY_API_TOKEN) {
      try {
        const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`, { method: "POST", headers: { Authorization: "Bearer " + env.TURN_KEY_API_TOKEN, "Content-Type": "application/json" }, body: JSON.stringify({ ttl: 86400 }) });
        if (r.ok) { const j = await r.json(); if (j.iceServers) return json({ iceServers: [].concat(j.iceServers), turn: true }); }
      } catch (e) { }
    }
    return json({ iceServers: ice, turn: false });
  }

  /* Messages (entre utilisateurs, et SMS si un numéro virtuel est actif) */
  if (chemin === "conversations") {
    const { results } = await env.DB.prepare(`SELECT * FROM messages WHERE de_compte = ?1 OR vers_compte = ?1 ORDER BY cree DESC LIMIT 500`).bind(moi.id).all();
    const conv = new Map();
    for (const m of results) {
      const sortant = m.de_compte === moi.id, avec = sortant ? m.vers_num : m.de_num, ligne = sortant ? m.de_num : m.vers_num, cle = ligne + "|" + avec;
      if (!conv.has(cle)) conv.set(cle, { avec, ligne, canal: m.canal, dernier: m.texte, cree: m.cree, nonLus: 0 });
      if (!sortant && !m.lu) conv.get(cle).nonLus++;
    }
    return json({ conversations: [...conv.values()] });
  }
  if (chemin === "messages" && M === "GET") {
    const avec = q("avec"), ligne = q("ligne") || moi.numero;
    const { results } = await env.DB.prepare(`SELECT * FROM messages WHERE ((de_compte = ?1 AND vers_num = ?2 AND de_num = ?3) OR (vers_compte = ?1 AND de_num = ?2 AND vers_num = ?3)) ORDER BY cree DESC LIMIT 200`).bind(moi.id, avec, ligne).all();
    return json({ messages: results.reverse().map(m => ({ id: m.id, sortant: m.de_compte === moi.id, texte: m.texte, cree: m.cree, canal: m.canal, statut: m.statut, lu: !!m.lu })) });
  }
  if (chemin === "messages/lu") { await env.DB.prepare("UPDATE messages SET lu = 1 WHERE vers_compte = ? AND de_num = ?").bind(moi.id, txt(corps.avec, 30)).run(); return json({ ok: true }); }
  if (chemin === "messages" && M === "POST") {
    const texte = txt(corps.texte, 1600); if (!texte) throw new Refus("Message vide.");
    const r = await env.DB.prepare("SELECT COUNT(*) n FROM messages WHERE de_compte = ? AND cree > ?").bind(moi.id, n - 60000).first();
    if (r.n >= R.maxMessagesMinute) throw new Refus("Trop de messages en peu de temps. Attendez une minute.", 429);
    if (!corps.depuis || corps.depuis === "lisolo") {
      if (!etatAbo(moi).ouvert) throw new Refus("Votre essai gratuit est terminé. Abonnez-vous pour envoyer des messages.", 402);
      const cible = await compteParNumero(env, corps.vers);
      if (!cible) throw new Refus("Ce numéro Lisolo n'existe pas.", 404);
      const bloque = await env.DB.prepare("SELECT 1 FROM contacts WHERE compte = ? AND numero = ? AND bloque = 1").bind(cible.id, moi.numero).first();
      const m = { id: uid("x"), de_num: moi.numero, vers_num: cible.numero, canal: "app", texte, cree: n };
      await env.DB.prepare("INSERT INTO messages (id, de_compte, vers_compte, de_num, vers_num, canal, texte, cree, statut) VALUES (?,?,?,?,?,?,?,?,?)").bind(m.id, moi.id, bloque ? "" : cible.id, m.de_num, m.vers_num, "app", texte, n, "envoye").run();
      if (!bloque) {
        const st = env.LIGNE.get(env.LIGNE.idFromName(cible.id));
        const rr = await st.fetch("https://ligne/envoyer", { method: "POST", body: JSON.stringify({ t: "message", m }) });
        if (!(await rr.json()).livre) ctx.waitUntil(pousser(env, cible.id, "Message Lisolo", "Nouveau message de " + (moi.nom || moi.numero), "/#messages"));
      }
      return json({ message: m });
    }
    /* SMS par un numéro virtuel (fournisseur) */
    const F = await fournisseur(env, R); if (!F.sms) throw new Refus("Les SMS ne sont pas encore ouverts.", 503);
    const num = await env.DB.prepare("SELECT * FROM numeros WHERE id = ? AND compte = ? AND statut = 'actif'").bind(txt(corps.depuis, 60), moi.id).first();
    if (!num) throw new Refus("Choisissez un de vos numéros actifs.");
    const vers = e164(corps.vers); if (!vers) throw new Refus("Numéro international incorrect (exemple : +14155550100).");
    const prix = Math.round(R.prixSms * 100) * Math.max(1, Math.ceil(texte.length / 160));
    if (moi.solde < prix) throw new Refus("Solde insuffisant pour envoyer ce SMS.", 402);
    const j = await twilio(env, "/Messages.json", { From: num.e164, To: vers, Body: texte, StatusCallback: u.origin + "/api/twilio/statut-sms" });
    const m = { id: uid("x"), de_num: num.e164, vers_num: vers, canal: "sms", texte, cree: n };
    await env.DB.prepare("INSERT INTO messages (id, de_compte, vers_compte, de_num, vers_num, canal, texte, cree, statut, ref) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(m.id, moi.id, "", num.e164, vers, "sms", texte, n, j.status || "envoye", j.sid || "").run();
    await debiter(env, moi.id, prix, "SMS vers " + vers);
    return json({ message: m });
  }

  /* Abonnement, solde, codes */
  if (chemin === "abonnement/activer") {
    const { p, empreinte } = await lireCodeActivation(corps.code);
    if (norm(p.c) !== norm(moi.nom) && norm(p.c) !== norm(moi.email)) throw new Refus("Ce code est au nom de « " + txt(p.c, 80) + " ». Il doit être au même nom que votre compte (ou à votre adresse e-mail).");
    if (await env.DB.prepare("SELECT 1 FROM codes_utilises WHERE empreinte = ?").bind(empreinte).first()) throw new Refus("Ce code a déjà été utilisé.");
    const fin = new Date(p.d + "T23:59:59Z").getTime();
    if (fin < n) throw new Refus("Ce code est expiré.");
    await env.DB.batch([env.DB.prepare("UPDATE comptes SET abo_fin = MAX(COALESCE(abo_fin, 0), ?) WHERE id = ?").bind(fin, moi.id), env.DB.prepare("INSERT INTO codes_utilises VALUES (?,?,?)").bind(empreinte, moi.id, n)]);
    await journal(env, moi.id, "code d'activation", p.d);
    return json({ moi: publicCompte(await lireCompte(env, moi.id)) });
  }
  if (chemin === "cadeau") {
    const code = txt(corps.code, 40).toUpperCase().replace(/\s+/g, "");
    await limiter(env, "cad:" + moi.id, 10, 3600000);
    const g = await env.DB.prepare("SELECT * FROM cadeaux WHERE code = ?").bind(code).first();
    if (!g) throw new Refus("Code cadeau inconnu.", 404);
    if (g.expire && g.expire < n) throw new Refus("Ce code cadeau est expiré.");
    if (g.usages >= g.max) throw new Refus("Ce code cadeau a déjà été utilisé autant de fois que prévu.");
    if (await env.DB.prepare("SELECT 1 FROM cadeaux_utilises WHERE code = ? AND compte = ?").bind(code, moi.id).first()) throw new Refus("Vous avez déjà utilisé ce code.");
    const l = [env.DB.prepare("UPDATE cadeaux SET usages = usages + 1 WHERE code = ? AND usages < max").bind(code), env.DB.prepare("INSERT INTO cadeaux_utilises VALUES (?,?,?)").bind(code, moi.id, n)];
    if (g.jours) l.push(env.DB.prepare("UPDATE comptes SET abo_fin = MAX(COALESCE(abo_fin, 0), ?) + ? WHERE id = ?").bind(n, g.jours * JOUR, moi.id));
    await env.DB.batch(l);
    if (g.montant) await crediter(env, moi.id, g.montant, "Code cadeau " + code);
    await journal(env, moi.id, "code cadeau", code);
    return json({ moi: publicCompte(await lireCompte(env, moi.id)), montant: g.montant / 100, jours: g.jours });
  }
  if (chemin === "mouvements") {
    const { results } = await env.DB.prepare("SELECT montant, motif, cree FROM mouvements WHERE compte = ? ORDER BY cree DESC LIMIT 100").bind(moi.id).all();
    return json({ mouvements: results.map(m => ({ montant: m.montant / 100, motif: m.motif, cree: m.cree })) });
  }
  if (chemin === "tarifs") {
    if (q("numero")) { const t = await tarifPour(env, q("numero")); return json({ tarif: t ? { pays: t.pays, mobile: t.mobile / 100, fixe: t.fixe / 100 } : null }); }
    const { results } = await env.DB.prepare("SELECT * FROM tarifs ORDER BY pays").all();
    return json({ tarifs: results.map(t => ({ prefixe: t.prefixe, pays: t.pays, mobile: t.mobile / 100, fixe: t.fixe / 100 })) });
  }

  /* Notifications */
  if (chemin === "push/abonner") {
    const ep = txt(corps.endpoint, 800); if (!/^https:\/\//.test(ep)) throw new Refus("Abonnement aux notifications incorrect.");
    await env.DB.prepare("INSERT OR REPLACE INTO push VALUES (?,?,?)").bind(ep, moi.id, n).run(); return json({ ok: true });
  }
  if (chemin === "attente") {
    const { results } = await env.DB.prepare("SELECT * FROM attente WHERE compte = ? AND cree > ? ORDER BY cree").bind(moi.id, n - 120000).all();
    await env.DB.prepare("DELETE FROM attente WHERE compte = ?").bind(moi.id).run();
    return json({ notifications: results.map(a => ({ titre: a.titre, corps: a.corps, lien: a.lien })) });
  }

  /* Fournisseur : numéros virtuels, vérification du numéro personnel, appels vers téléphones */
  if (chemin === "numeros") {
    const { results } = await env.DB.prepare("SELECT id, e164, pays, alias, statut, echeance, cree FROM numeros WHERE compte = ? AND statut != 'supprime' ORDER BY cree").bind(moi.id).all();
    return json({ numeros: results, fournisseur: await fournisseur(env, R), prixMois: R.prixNumeroMois, pays: R.paysNumeros });
  }
  const F = await fournisseur(env, R);
  const exigerFournisseur = cle => { if (!F[cle]) throw new Refus("Cette fonction arrive bientôt : APSA doit d'abord ouvrir un compte chez un fournisseur télécom.", 503); };
  const exigerVerif = () => { if (R.verifObligatoire && F.verification && !moi.tel_verifie) throw new Refus("Vérifiez d'abord votre numéro personnel (Plus > Vérifier mon numéro).", 403); };
  if (chemin === "numeros/disponibles") {
    exigerFournisseur("numeros");
    const pays = txt(q("pays"), 2).toUpperCase(); if (!(R.paysNumeros || []).includes(pays)) throw new Refus("Pays non proposé.");
    const j = await twilio(env, `/AvailablePhoneNumbers/${pays}/Local.json?SmsEnabled=true&VoiceEnabled=true&PageSize=10` + (q("indicatif") ? "&AreaCode=" + chiffres(q("indicatif")).slice(0, 3) : ""));
    return json({ numeros: (j.available_phone_numbers || []).map(x => ({ e164: x.phone_number, lieu: [x.locality, x.region].filter(Boolean).join(", "), sms: !!(x.capabilities && x.capabilities.SMS), voix: !!(x.capabilities && x.capabilities.voice) })) });
  }
  if (chemin === "numeros/acheter") {
    exigerFournisseur("numeros"); exigerVerif();
    const num = e164(corps.e164), pays = txt(corps.pays, 2).toUpperCase(), prix = Math.round(R.prixNumeroMois * 100);
    if (!num || !(R.paysNumeros || []).includes(pays)) throw new Refus("Numéro ou pays incorrect.");
    if (moi.solde < prix) throw new Refus(`Il faut ${R.prixNumeroMois} $ sur votre solde pour le premier mois. Rechargez votre solde.`, 402);
    const j = await twilio(env, "/IncomingPhoneNumbers.json", { PhoneNumber: num, VoiceUrl: u.origin + "/api/twilio/voix-entrant", SmsUrl: u.origin + "/api/twilio/sms-entrant", FriendlyName: "Lisolo " + moi.numero });
    const id = uid("n");
    await env.DB.prepare("INSERT INTO numeros VALUES (?,?,?,?,?,?,?,?,?,NULL)").bind(id, moi.id, num, pays, txt(corps.alias, 40), "actif", j.sid || "", n + 30 * JOUR, n).run();
    await debiter(env, moi.id, prix, "Numéro " + num + " (1 mois)");
    await journal(env, moi.id, "achat numéro", num);
    return json({ ok: true, id });
  }
  if (chemin === "numeros/modifier") { await env.DB.prepare("UPDATE numeros SET alias = ? WHERE id = ? AND compte = ?").bind(txt(corps.alias, 40), txt(corps.id, 60), moi.id).run(); return json({ ok: true }); }
  if (chemin === "numeros/activer") {
    exigerFournisseur("numeros");
    const num = await env.DB.prepare("SELECT * FROM numeros WHERE id = ? AND compte = ? AND statut = 'passif'").bind(txt(corps.id, 60), moi.id).first();
    if (!num) throw new Refus("Numéro introuvable.");
    const prix = Math.round(R.prixNumeroMois * 100); if (moi.solde < prix) throw new Refus("Solde insuffisant pour réactiver ce numéro.", 402);
    await env.DB.prepare("UPDATE numeros SET statut = 'actif', echeance = ?, passif_le = NULL WHERE id = ?").bind(n + 30 * JOUR, num.id).run();
    await debiter(env, moi.id, prix, "Numéro " + num.e164 + " (réactivation, 1 mois)");
    return json({ ok: true });
  }
  if (chemin === "numeros/supprimer") {
    const num = await env.DB.prepare("SELECT * FROM numeros WHERE id = ? AND compte = ? AND statut != 'supprime'").bind(txt(corps.id, 60), moi.id).first();
    if (!num) throw new Refus("Numéro introuvable.");
    if (num.ref && twilioConfigure(env)) await twilio(env, `/IncomingPhoneNumbers/${num.ref}.json`, null, "DELETE").catch(() => { });
    await env.DB.batch([env.DB.prepare("UPDATE numeros SET statut = 'supprime' WHERE id = ?").bind(num.id),
      env.DB.prepare("DELETE FROM messages WHERE canal = 'sms' AND (vers_num = ?1 OR de_num = ?1) AND (vers_compte = ?2 OR de_compte = ?2)").bind(num.e164, moi.id)]);
    await journal(env, moi.id, "suppression numéro", num.e164);
    return json({ ok: true });
  }
  if (chemin === "voix/jeton") { exigerFournisseur("appelsSortants"); exigerVerif(); return json({ jeton: await jetonVoix(env, "c_" + moi.id) }); }
  if (chemin === "verif/envoyer") {
    exigerFournisseur("verification");
    const tel = e164(corps.tel); if (!tel) throw new Refus("Écrivez votre numéro avec l'indicatif du pays (exemple : +243 999 000 000).");
    await limiter(env, "verif:" + moi.id, 5, 3600000);
    const autres = await env.DB.prepare("SELECT COUNT(*) n FROM comptes WHERE tel_perso = ? AND tel_verifie = 1 AND id != ?").bind(tel, moi.id).first();
    if (autres.n >= 2) throw new Refus("Ce numéro est déjà lié à trop de comptes.");
    await twilio(env, "/Verifications", { To: tel, Channel: corps.canal === "whatsapp" ? "whatsapp" : "sms" }, "POST", "https://verify.twilio.com/v2/Services/" + env.TWILIO_VERIFY_SID);
    await env.DB.prepare("UPDATE comptes SET tel_perso = ?, tel_verifie = 0 WHERE id = ?").bind(tel, moi.id).run();
    return json({ ok: true });
  }
  if (chemin === "verif/controler") {
    exigerFournisseur("verification");
    if (!moi.tel_perso) throw new Refus("Demandez d'abord un code.");
    const j = await twilio(env, "/VerificationCheck", { To: moi.tel_perso, Code: txt(corps.code, 10) }, "POST", "https://verify.twilio.com/v2/Services/" + env.TWILIO_VERIFY_SID);
    if (j.status !== "approved") throw new Refus("Code incorrect ou expiré.");
    await env.DB.prepare("UPDATE comptes SET tel_verifie = 1 WHERE id = ?").bind(moi.id).run();
    return json({ moi: publicCompte(await lireCompte(env, moi.id)) });
  }

  /* ---------- Gestion APSA (administrateur) ---------- */
  if (chemin.startsWith("admin/")) {
    if (moi.role !== "admin") throw new Refus("Réservé à l'administrateur APSA.", 403);
    const a = chemin.slice(6);
    if (a === "stats") {
      const v = async s => (await env.DB.prepare(s).bind(n - JOUR).first()).n;
      return json({ comptes: await v("SELECT COUNT(*) n FROM comptes WHERE cree > 0 OR ?1"), nouveaux: await v("SELECT COUNT(*) n FROM comptes WHERE cree > ?1"),
        abonnes: (await env.DB.prepare("SELECT COUNT(*) n FROM comptes WHERE abo_fin > ?").bind(n).first()).n, essais: (await env.DB.prepare("SELECT COUNT(*) n FROM comptes WHERE essai_fin > ? AND COALESCE(abo_fin,0) < ?").bind(n, n).first()).n,
        appels24h: await v("SELECT COUNT(*) n FROM appels WHERE cree > ?1"), messages24h: await v("SELECT COUNT(*) n FROM messages WHERE cree > ?1"),
        signalements: (await env.DB.prepare("SELECT COUNT(*) n FROM signalements WHERE traite = 0").first()).n, fournisseur: F, twilioConfigure: twilioConfigure(env), turn: !!env.TURN_KEY_ID, push: !!env.VAPID_PRIVEE });
    }
    if (a === "comptes") {
      const t = "%" + txt(q("q"), 80) + "%";
      const { results } = await env.DB.prepare("SELECT * FROM comptes WHERE nom LIKE ? OR email LIKE ? OR numero LIKE ? ORDER BY cree DESC LIMIT 50").bind(t, t, t).all();
      return json({ comptes: results.map(c => Object.assign(publicCompte(c), { statut: c.statut })) });
    }
    const cible = corps.id ? await lireCompte(env, txt(corps.id, 60)) : null;
    if (a === "crediter") {
      if (!cible) throw new Refus("Compte introuvable."); const c = Math.round(Number(corps.montant) * 100);
      if (!c || Math.abs(c) > 100000) throw new Refus("Montant incorrect.");
      if (c > 0) await crediter(env, cible.id, c, txt(corps.motif, 120) || "Recharge Airtel Money", moi.email); else await debiter(env, cible.id, -c, txt(corps.motif, 120) || "Correction", moi.email);
      await journal(env, moi.id, "solde", { compte: cible.numero, montant: c / 100 }); return json({ ok: true });
    }
    if (a === "abonnement") {
      if (!cible) throw new Refus("Compte introuvable."); const j = parseInt(corps.jours, 10);
      if (!j || j < -400 || j > 2000) throw new Refus("Nombre de jours incorrect.");
      await env.DB.prepare("UPDATE comptes SET abo_fin = MAX(COALESCE(abo_fin, 0), ?) + ? WHERE id = ?").bind(j > 0 ? n : 0, j * JOUR, cible.id).run();
      await journal(env, moi.id, "abonnement", { compte: cible.numero, jours: j }); return json({ ok: true });
    }
    if (a === "statut") {
      if (!cible || !["actif", "suspendu"].includes(corps.statut)) throw new Refus("Demande incorrecte.");
      await env.DB.prepare("UPDATE comptes SET statut = ? WHERE id = ?").bind(corps.statut, cible.id).run();
      if (corps.statut === "suspendu") await env.DB.prepare("DELETE FROM sessions WHERE compte = ?").bind(cible.id).run();
      await journal(env, moi.id, "statut", { compte: cible.numero, statut: corps.statut }); return json({ ok: true });
    }
    if (a === "cadeaux") {
      if (M === "POST") {
        const code = (txt(corps.code, 30) || "LIS-" + b64u(crypto.getRandomValues(new Uint8Array(5))).toUpperCase().replace(/[^A-Z0-9]/g, "X")).toUpperCase().replace(/\s+/g, "");
        const montant = Math.round(Number(corps.montant || 0) * 100), jours = parseInt(corps.jours || 0, 10) || 0;
        if (!montant && !jours) throw new Refus("Donnez un montant ou un nombre de jours.");
        await env.DB.prepare("INSERT INTO cadeaux VALUES (?,?,?,?,0,?,?,?)").bind(code, montant, jours, Math.max(1, parseInt(corps.max || 1, 10)), corps.expire ? new Date(corps.expire + "T23:59:59Z").getTime() : null, txt(corps.note, 120), n).run();
        await journal(env, moi.id, "code cadeau créé", code);
      }
      const { results } = await env.DB.prepare("SELECT * FROM cadeaux ORDER BY cree DESC LIMIT 100").all();
      return json({ cadeaux: results.map(g => Object.assign(g, { montant: g.montant / 100 })) });
    }
    if (a === "tarifs" && M === "POST") {
      const pre = chiffres(corps.prefixe).slice(0, 4); if (!pre) throw new Refus("Indicatif incorrect.");
      if (corps.supprimer) await env.DB.prepare("DELETE FROM tarifs WHERE prefixe = ?").bind(pre).run();
      else await env.DB.prepare("INSERT OR REPLACE INTO tarifs VALUES (?,?,?,?)").bind(pre, txt(corps.pays, 60), Math.round(Number(corps.mobile) * 100), Math.round(Number(corps.fixe || corps.mobile) * 100)).run();
      await journal(env, moi.id, "tarif", pre); return json({ ok: true });
    }
    if (a === "reglages") {
      if (M === "POST") {
        const ok = { essaiJours: "n", prixMois: "n", prixAn: "n", prixAConfirmer: "b", prixNumeroMois: "n", prixSms: "n", fournisseurActif: "b", maxAppelsMinute: "n", maxMessagesMinute: "n", verifObligatoire: "b", paysNumeros: "l", pool: "p" };
        const l = [];
        for (const [k, t] of Object.entries(ok)) if (k in corps) {
          let v = corps[k];
          if (t === "n") { v = Number(v); if (!isFinite(v) || v < 0) throw new Refus("Valeur incorrecte : " + k); }
          if (t === "b") v = !!v;
          if (t === "l") v = String(v).toUpperCase().split(/[\s,;]+/).filter(x => /^[A-Z]{2}$/.test(x));
          if (t === "p") v = String(v).split(/[\s,;]+/).map(e164).filter(Boolean);
          l.push(env.DB.prepare("INSERT OR REPLACE INTO reglages VALUES (?,?)").bind(k, JSON.stringify(v)));
        }
        if (l.length) await env.DB.batch(l);
        await journal(env, moi.id, "réglages", Object.keys(corps).join(", "));
      }
      return json({ reglages: await reglages(env), fournisseur: await fournisseur(env), twilioConfigure: twilioConfigure(env) });
    }
    if (a === "journal") { const { results } = await env.DB.prepare("SELECT * FROM journal ORDER BY cree DESC LIMIT 200").all(); return json({ journal: results }); }
    if (a === "signalements") {
      if (M === "POST") await env.DB.prepare("UPDATE signalements SET traite = 1 WHERE id = ?").bind(txt(corps.id, 60)).run();
      const { results } = await env.DB.prepare("SELECT * FROM signalements ORDER BY traite, cree DESC LIMIT 100").all(); return json({ signalements: results });
    }
  }
  throw new Refus("Adresse inconnue.", 404);
}

/* ---------- Tâches quotidiennes : renouvellement des numéros, comptes supprimés, nettoyage ---------- */
async function quotidien(env) {
  await preparer(env);
  const n = Date.now(), R = await reglages(env), prix = Math.round(R.prixNumeroMois * 100);
  const { results } = await env.DB.prepare("SELECT n.*, c.solde FROM numeros n JOIN comptes c ON c.id = n.compte WHERE n.statut = 'actif' AND n.echeance < ?").bind(n).all();
  for (const num of results) {
    if (num.solde >= prix) { await env.DB.prepare("UPDATE numeros SET echeance = echeance + ? WHERE id = ?").bind(30 * JOUR, num.id).run(); await debiter(env, num.compte, prix, "Numéro " + num.e164 + " (renouvellement 1 mois)"); }
    else { await env.DB.prepare("UPDATE numeros SET statut = 'passif', passif_le = ? WHERE id = ?").bind(n, num.id).run(); await pousser(env, num.compte, "Numéro en pause", "Rechargez votre solde pour garder " + num.e164, "/#plus"); }
  }
  const { results: vieux } = await env.DB.prepare("SELECT * FROM numeros WHERE statut = 'passif' AND passif_le < ?").bind(n - 30 * JOUR).all();
  for (const num of vieux) { if (num.ref && twilioConfigure(env)) await twilio(env, `/IncomingPhoneNumbers/${num.ref}.json`, null, "DELETE").catch(() => { }); await env.DB.prepare("UPDATE numeros SET statut = 'supprime' WHERE id = ?").bind(num.id).run(); }
  const { results: suppr } = await env.DB.prepare("SELECT id FROM comptes WHERE statut = 'supprime' AND supprime_le < ?").bind(n - 30 * JOUR).all();
  for (const c of suppr) await env.DB.batch([
    env.DB.prepare("UPDATE comptes SET statut = 'efface', email = ?, nom = 'Compte effacé', mdp = '', tel_perso = NULL, numero = NULL WHERE id = ?").bind("efface-" + c.id, c.id),
    env.DB.prepare("DELETE FROM contacts WHERE compte = ?").bind(c.id), env.DB.prepare("DELETE FROM messages WHERE de_compte = ? OR vers_compte = ?").bind(c.id, c.id),
    env.DB.prepare("DELETE FROM push WHERE compte = ?").bind(c.id)]);
  await env.DB.batch([env.DB.prepare("DELETE FROM sessions WHERE expire < ?").bind(n), env.DB.prepare("DELETE FROM attente WHERE cree < ?").bind(n - JOUR), env.DB.prepare("DELETE FROM tentatives WHERE depuis < ?").bind(n - JOUR)]);
}

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (!u.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    try { await preparer(env); return await api(req, env, ctx, u); }
    catch (e) {
      if (e instanceof Refus) return json({ erreur: e.message }, e.statut);
      console.log("Erreur", e && e.stack || e);
      return json({ erreur: "Erreur du serveur. Réessayez." }, 500);
    }
  },
  async scheduled(evt, env, ctx) { ctx.waitUntil(quotidien(env)); }
};
