/* Partage des données de Stock Clinique entre les appareils d'un même établissement.
 *
 *   POST …/api/partage/sync   {salle, auth, creer?, depuis, appareil, changes:[{k, t, del, v}]}
 *   POST …/api/partage/suppr  {salle, auth}   efface tout l'espace (changement de code)
 *
 * Chaque établissement a son propre espace (un « Durable Object » par code de partage) :
 * les données d'un établissement ne sont jamais mêlées à celles d'un autre.
 * Les enregistrements arrivent déjà chiffrés par l'application (AES-GCM, clé tirée du
 * code de partage, que le serveur ne connaît pas) : ni l'APSA ni Cloudflare ne peuvent
 * lire le stock d'une clinique. Ici on ne voit que le nom de l'enregistrement
 * (par ex. « lots/abc123 »), son heure et s'il a été supprimé.
 *
 * Conflits : pour un même enregistrement, la modification la plus récente l'emporte.
 * Les entrées et sorties de stock sont des lignes séparées : elles s'additionnent
 * sans jamais s'écraser. */
import { DurableObject } from "cloudflare:workers";

const MAX_CORPS = 3_000_000, MAX_ENREG = 600_000, MAX_LIGNES = 200_000, MAX_REPONSE = 2_000_000;
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const sha = async t => hex(await crypto.subtle.digest("SHA-256", enc.encode(t)));
const egal = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" };
const rep = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...CORS } });
const H64 = /^[0-9a-f]{64}$/, CLE_OK = /^[\w-]{1,40}\/[\w.-]{1,80}$/;

export class Partage extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT);
      CREATE TABLE IF NOT EXISTS enreg (k TEXT PRIMARY KEY, t INTEGER, s INTEGER, del INTEGER, v TEXT, dev TEXT);
      CREATE INDEX IF NOT EXISTS enreg_s ON enreg(s);
      CREATE TABLE IF NOT EXISTS essais (cle TEXT, quand INTEGER);`);
  }
  meta(k) { const r = this.sql.exec("SELECT v FROM meta WHERE k = ?", k).toArray()[0]; return r ? r.v : null; }
  /* Limite de fréquence (compteur glissant sur `minutes`) */
  trop(cle, max, minutes) {
    const now = Date.now();
    this.sql.exec("DELETE FROM essais WHERE quand < ?", now - minutes * 60e3);
    const n = this.sql.exec("SELECT COUNT(*) AS n FROM essais WHERE cle = ?", cle).one().n;
    if (n >= max) return true;
    this.sql.exec("INSERT INTO essais (cle, quand) VALUES (?, ?)", cle, now);
    return false;
  }
  async sync(b) {
    if (this.trop("salle", 240, 10)) return [{ erreur: "Trop de synchronisations. Réessayez dans quelques minutes." }, 429];
    const authH = await sha("auth:" + b.auth), connu = this.meta("auth");
    if (!connu) {
      if (!b.creer) return [{ erreur: "Ce code de partage n'existe pas.", inconnu: true }, 404];
      this.sql.exec("INSERT INTO meta (k, v) VALUES ('auth', ?), ('cree', ?), ('seq', '0')", authH, String(Date.now()));
    } else if (!egal(connu, authH)) return [{ erreur: "Code de partage refusé." }, 403];
    let seq = Number(this.meta("seq") || 0);
    const now = Date.now(), dev = String(b.appareil || "").slice(0, 24), refuses = [];
    const changes = Array.isArray(b.changes) ? b.changes : [];
    let lignes = this.sql.exec("SELECT COUNT(*) AS n FROM enreg").one().n;
    for (const c of changes) {
      if (!c || typeof c.k !== "string" || !CLE_OK.test(c.k)) continue;
      const del = c.del ? 1 : 0, v = del ? "" : String(c.v ?? "");
      if (v.length > MAX_ENREG) { refuses.push(c.k); continue; }
      const t = Math.min(Math.max(0, Math.floor(Number(c.t) || 0)), now);
      const old = this.sql.exec("SELECT t, dev FROM enreg WHERE k = ?", c.k).toArray()[0];
      if (old && (old.t > t || (old.t === t && old.dev >= dev))) { refuses.push(c.k); continue; }
      if (!old && del) continue;
      if (!old && ++lignes > MAX_LIGNES) { refuses.push(c.k); continue; }
      seq++;
      this.sql.exec("INSERT INTO enreg (k, t, s, del, v, dev) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(k) DO UPDATE SET t = excluded.t, s = excluded.s, del = excluded.del, v = excluded.v, dev = excluded.dev", c.k, t, seq, del, v, dev);
    }
    this.sql.exec("UPDATE meta SET v = ? WHERE k = 'seq'", String(seq));
    /* Ce qui a changé depuis la dernière visite de cet appareil, plus les enregistrements où sa modification a perdu */
    const depuis = Math.max(0, Math.floor(Number(b.depuis) || 0)), rows = [];
    let taille = 0, encore = false, jusqua = depuis;
    for (const r of this.sql.exec("SELECT k, t, s, del, v FROM enreg WHERE s > ? ORDER BY s", depuis)) {
      if (taille > MAX_REPONSE) { encore = true; break; }
      rows.push({ k: r.k, t: r.t, del: r.del, v: r.v }); taille += r.v.length + 80; jusqua = r.s;
    }
    for (const k of refuses) {
      const r = this.sql.exec("SELECT k, t, s, del, v FROM enreg WHERE k = ?", k).toArray()[0];
      if (r && r.s <= depuis) rows.push({ k: r.k, t: r.t, del: r.del, v: r.v });
    }
    return [{ seq: encore ? jusqua : seq, rows, encore, refuses: refuses.length }, 200];
  }
  async supprimer(b) {
    const connu = this.meta("auth");
    if (!connu) return [{ efface: true }, 200];
    if (!egal(connu, await sha("auth:" + b.auth))) return [{ erreur: "Code de partage refusé." }, 403];
    await this.ctx.storage.deleteAll();
    return [{ efface: true }, 200];
  }
  /* Création d'espaces : limite par adresse IP (instance « limites ») */
  creationTrop(ip) { return this.trop("ip:" + ip, 20, 60); }
}

/* Répond à …/api/partage/… ; renvoie null pour toute autre adresse. */
export async function routePartage(req, env) {
  const url = new URL(req.url), m = /^(?:\/app)?\/api\/partage\/(sync|suppr)\/?$/.exec(url.pathname);
  if (!m) return null;
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return rep({ erreur: "Méthode non permise." }, 405);
  if (!env.PARTAGE) return rep({ erreur: "Le partage n'est pas encore en service." }, 503);
  try {
    const t = await req.text(); if (t.length > MAX_CORPS) return rep({ erreur: "Envoi trop gros." }, 413);
    let b; try { b = JSON.parse(t); } catch { return rep({ erreur: "Demande non valide." }, 400); }
    if (!b || !H64.test(b.salle || "") || !H64.test(b.auth || "")) return rep({ erreur: "Code de partage non valide." }, 400);
    if (b.creer) {
      const lim = env.PARTAGE.get(env.PARTAGE.idFromName("limites"));
      if (await lim.creationTrop(req.headers.get("cf-connecting-ip") || "local")) return rep({ erreur: "Trop de créations. Réessayez dans une heure." }, 429);
    }
    const salle = env.PARTAGE.get(env.PARTAGE.idFromName("salle:" + b.salle));
    const [o, s] = m[1] === "sync" ? await salle.sync(b) : await salle.supprimer(b);
    return rep(o, s);
  } catch (e) { console.error("partage", e.message); return rep({ erreur: "Le partage a rencontré un problème. Réessayez plus tard." }, 500); }
}
