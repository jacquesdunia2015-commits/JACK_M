/* Mon programme (/mon-programme/) : application personnelle de rappels, envoyés au téléphone ou à l'ordinateur, même quand l'application est fermée.
 *
 *   GET  /api/rappels/cle      clé publique des notifications (VAPID), créée et gardée ici au premier appel
 *   POST /api/rappels/verifier vérifie le code secret de l'application (secret Cloudflare PROGRAMME_CLE)
 *   POST /api/rappels/abonner  {abonnement, alarmes:[heures en millisecondes]} : enregistre l'appareil et ses prochaines alarmes
 *   POST /api/rappels/essai    envoie tout de suite une notification d'essai à cet appareil
 *   POST /api/rappels/plan     {} : renvoie le programme enregistré ; {plan} : enregistre le programme (importé depuis un fichier)
 *
 * Toutes les demandes sauf /cle demandent le code secret (en-tête Authorization: Bearer …).
 * Le programme (tâches) n'est jamais dans ce dépôt public : il est importé dans l'application depuis un fichier,
 * puis gardé ici, derrière le code secret, pour que les autres appareils le reçoivent.
 * Les alarmes envoyées au serveur ne sont que des heures, sans texte.
 * Chaque minute, scheduled() envoie une notification vide aux appareils dont une alarme est arrivée ;
 * l'application (sw.js) lit alors sur l'appareil le texte de la tâche et l'affiche. */
import { DurableObject } from "cloudflare:workers";

const rep = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const memeTexte = (a, b) => { a = String(a); b = String(b); let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return d === 0; };

export class Rappels extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS cles(nom TEXT PRIMARY KEY, valeur TEXT);
      CREATE TABLE IF NOT EXISTS appareils(endpoint TEXT PRIMARY KEY, vu INTEGER);
      CREATE TABLE IF NOT EXISTS alarmes(endpoint TEXT, t INTEGER, envoye INTEGER DEFAULT 0, PRIMARY KEY(endpoint, t));
      CREATE TABLE IF NOT EXISTS essais(ip TEXT PRIMARY KEY, n INTEGER, depuis INTEGER);`);
  }
  lirePlan() { const p = this.un("SELECT valeur FROM cles WHERE nom='plan'"); return p ? JSON.parse(p.valeur) : null; }
  ecrirePlan(texte) { this.sql.exec("INSERT OR REPLACE INTO cles VALUES('plan',?)", texte);
  }
  un(q, ...a) { return this.sql.exec(q, ...a).toArray()[0]; }
  async vapid() {                                                                                    // paire de clés des notifications, créée une seule fois
    const k = this.un("SELECT valeur FROM cles WHERE nom='vapid'"); if (k) return JSON.parse(k.valeur);
    const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const v = { prive: await crypto.subtle.exportKey("jwk", p.privateKey), public: b64u(await crypto.subtle.exportKey("raw", p.publicKey)) };
    this.sql.exec("INSERT INTO cles VALUES('vapid',?)", JSON.stringify(v)); return v;
  }
  async clePublique() { return (await this.vapid()).public; }
  bloque(ip) { const e = this.un("SELECT n, depuis FROM essais WHERE ip=?", ip); return !!e && e.n >= 8 && Date.now() - e.depuis < 600000; }
  rate(ip) { const e = this.un("SELECT n, depuis FROM essais WHERE ip=?", ip); if (!e || Date.now() - e.depuis > 600000) this.sql.exec("INSERT OR REPLACE INTO essais VALUES(?,1,?)", ip, Date.now()); else this.sql.exec("UPDATE essais SET n=n+1 WHERE ip=?", ip); }
  abonner(endpoint, alarmes) {
    const n = this.un("SELECT COUNT(*) AS n FROM appareils").n;
    if (!this.un("SELECT 1 AS x FROM appareils WHERE endpoint=?", endpoint) && n >= 10) return false;   // 10 appareils au plus
    this.sql.exec("INSERT OR REPLACE INTO appareils VALUES(?,?)", endpoint, Date.now());
    const deja = new Set(this.sql.exec("SELECT t FROM alarmes WHERE endpoint=? AND envoye=1", endpoint).toArray().map(r => r.t));
    this.sql.exec("DELETE FROM alarmes WHERE endpoint=? AND envoye=0", endpoint);
    const maint = Date.now();
    for (const t of alarmes.slice(0, 400)) if (t > maint - 60000 && t < maint + 8 * 864e5 && !deja.has(t)) this.sql.exec("INSERT OR IGNORE INTO alarmes(endpoint, t) VALUES(?,?)", endpoint, t);
    return true;
  }
  async envoyer(endpoint) { return envoiPush(endpoint, await this.vapid()); }
  async tourner() {                                                                                  // appelé chaque minute
    const maint = Date.now();
    this.sql.exec("DELETE FROM alarmes WHERE t < ?", maint - 864e5);
    this.sql.exec("DELETE FROM appareils WHERE vu < ?", maint - 30 * 864e5);
    const dus = this.sql.exec("SELECT endpoint, MAX(t) AS t FROM alarmes WHERE envoye=0 AND t <= ? AND t > ? GROUP BY endpoint", maint + 30000, maint - 15 * 60000).toArray();
    for (const d of dus) {
      this.sql.exec("UPDATE alarmes SET envoye=1 WHERE endpoint=? AND t <= ?", d.endpoint, maint + 30000);
      const s = await this.envoyer(d.endpoint).catch(e => { console.error("rappel", e.message); return 0; });
      if (s === 404 || s === 410) { this.sql.exec("DELETE FROM appareils WHERE endpoint=?", d.endpoint); this.sql.exec("DELETE FROM alarmes WHERE endpoint=?", d.endpoint); }
    }
    return dus.length;
  }
}

async function envoiPush(endpoint, v) {                                                              // notification vide signée (VAPID, RFC 8292)
  const u = new URL(endpoint), e = b64u(new TextEncoder().encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const c = b64u(new TextEncoder().encode(JSON.stringify({ aud: u.origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "mailto:contact@apsasante.com" })));
  const k = await crypto.subtle.importKey("jwk", v.prive, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, new TextEncoder().encode(e + "." + c));
  const r = await fetch(endpoint, { method: "POST", headers: { TTL: "900", Urgency: "high", Authorization: `vapid t=${e}.${c}.${b64u(sig)}, k=${v.public}`, "Content-Length": "0" } });
  if (!r.ok) console.error("rappel push", r.status);
  return r.status;
}

const okEndpoint = s => { try { const u = new URL(s); return u.protocol === "https:" && s.length < 1000; } catch { return false; } };

export async function routeRappels(req, env, url) {
  const m = /^\/api\/rappels\/(cle|verifier|abonner|essai|plan)\/?$/.exec(url.pathname); if (!m) return null;
  const o = env.RAPPELS.get(env.RAPPELS.idFromName("programme")), quoi = m[1];
  if (quoi === "cle" && req.method === "GET") return rep({ cle: await o.clePublique() });
  if (req.method !== "POST") return rep({ erreur: "Méthode non permise." }, 405);
  const orig = req.headers.get("origin"); if (orig && orig !== url.origin) return rep({ erreur: "Demande non autorisée." }, 403);
  if (!env.PROGRAMME_CLE) return rep({ erreur: "Le code secret n’est pas encore enregistré dans Cloudflare (secret PROGRAMME_CLE).", sansCle: true }, 503);
  const ip = "prog:" + (req.headers.get("cf-connecting-ip") || "local");
  if (await o.bloque(ip)) return rep({ erreur: "Trop d’essais. Attendez dix minutes." }, 429);
  if (!memeTexte(env.PROGRAMME_CLE, (req.headers.get("authorization") || "").replace(/^Bearer /, ""))) { await o.rate(ip); return rep({ erreur: "Code refusé." }, 401); }
  if (quoi === "verifier") return rep({ ok: true });
  const t = await req.text(); if (t.length > 320000) return rep({ erreur: "Demande trop longue." }, 413);
  let b; try { b = JSON.parse(t); } catch { return rep({ erreur: "Demande non valide." }, 400); }
  if (quoi === "plan") {
    if (b && b.plan !== undefined) { const x = JSON.stringify(b.plan); if (!b.plan || typeof b.plan !== "object" || x.length > 300000) return rep({ erreur: "Programme non valide." }, 400); await o.ecrirePlan(x); return rep({ ok: true }); }
    return rep({ ok: true, plan: await o.lirePlan() });
  }
  const ep = b && b.abonnement && b.abonnement.endpoint; if (!okEndpoint(ep)) return rep({ erreur: "Appareil non valide." }, 400);
  if (quoi === "essai") { const s = await o.envoyer(ep); return rep({ ok: s >= 200 && s < 300, statut: s }); }
  const alarmes = (Array.isArray(b.alarmes) ? b.alarmes : []).map(Number).filter(Number.isFinite);
  if (!(await o.abonner(ep, alarmes))) return rep({ erreur: "Trop d’appareils enregistrés." }, 409);
  return rep({ ok: true, alarmes: alarmes.length });
}

export async function tournerRappels(env) { if (env.RAPPELS) await env.RAPPELS.get(env.RAPPELS.idFromName("programme")).tourner(); }
