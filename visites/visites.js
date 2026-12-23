/* Compteur de visiteurs du site de l'APSA (apsasante.com), sans cookie et sans garder d'adresse IP.
 *
 *   POST /api/visite     envoyé par visites/compteur.js depuis chaque page publique du site, quand une personne la regarde
 *   GET  /api/visites/public  total des visiteurs et visiteurs du jour, affichés à tous en bas des pages (rien d'autre)
 *   GET  /api/visites    chiffres détaillés pour la page de gestion : pages, pays… (mot de passe administrateur)
 *
 * Qui est compté : une personne dont le navigateur exécute la page (les robots des moteurs de recherche et les aperçus de liens
 * WhatsApp ou Facebook ne le font presque jamais), qui reste au moins deux secondes sur la page visible, et dont le navigateur ne se
 * présente pas comme un robot. L'administrateur peut exclure ses propres appareils (page de gestion).
 *
 * Visiteur unique du jour : empreinte SHA-256 de (sel du jour + adresse IP + navigateur). Le sel est tiré au hasard chaque jour et
 * effacé le lendemain avec les empreintes : on ne peut donc ni retrouver l'adresse IP, ni suivre une personne d'un jour à l'autre.
 * Une personne qui revient un autre jour compte de nouveau ce jour-là : le total est la somme des visiteurs de chaque jour.
 * Le pays vient de Cloudflare (request.cf.country) et n'est gardé qu'en total par jour. Les jours suivent l'heure de Goma et Kigali (UTC+2). */
import { DurableObject } from "cloudflare:workers";

const FUSEAU = "Africa/Lubumbashi";                                                               // UTC+2 : Goma, Bukavu, Lubumbashi, Kigali
const jourDe = t => new Intl.DateTimeFormat("en-CA", { timeZone: FUSEAU, year: "numeric", month: "2-digit", day: "2-digit" }).format(t);
const decale = (jour, n) => { const d = new Date(jour + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/* Navigateurs qui se présentent comme des robots, outils et aperçus de liens */
const ROBOT = /bot[\/;+-]|robot|crawl|spider|slurp|scrap|preview|headless|phantom|puppeteer|playwright|selenium|lighthouse|pagespeed|gtmetrix|pingdom|uptime|facebookexternalhit|facebookcatalog|whatsapp\/|curl\/|wget|python|java\/|go-http|okhttp|axios|node-fetch|httpclient|libwww|^\s*$/i;
const PAGE_MAX = 200;                                                                             // pages comptées au plus par visiteur et par jour

export class Visites extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS sels(jour TEXT PRIMARY KEY, sel TEXT);
      CREATE TABLE IF NOT EXISTS vus(jour TEXT, h TEXT, pages INTEGER, PRIMARY KEY(jour, h));
      CREATE TABLE IF NOT EXISTS jours(jour TEXT PRIMARY KEY, visiteurs INTEGER DEFAULT 0, pages INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS parPage(jour TEXT, chemin TEXT, vues INTEGER DEFAULT 0, PRIMARY KEY(jour, chemin));
      CREATE TABLE IF NOT EXISTS parPays(jour TEXT, pays TEXT, visiteurs INTEGER DEFAULT 0, PRIMARY KEY(jour, pays));`);
  }
  un(q, ...a) { return this.sql.exec(q, ...a).toArray()[0]; }
  sel(jour) {                                                                                     // sel du jour ; ceux des jours passés sont effacés
    const s = this.un("SELECT sel FROM sels WHERE jour=?", jour); if (s) return s.sel;
    this.sql.exec("DELETE FROM sels WHERE jour<>?", jour); this.sql.exec("DELETE FROM vus WHERE jour<>?", jour);
    const v = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, "0")).join("");
    this.sql.exec("INSERT INTO sels VALUES(?,?)", jour, v); return v;
  }
  async compter({ ip, navigateur, chemin, pays }) {
    const jour = jourDe(new Date()), sel = this.sel(jour);
    const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sel + "|" + ip + "|" + navigateur)))].map(b => b.toString(16).padStart(2, "0")).join("");
    const vu = this.un("SELECT pages FROM vus WHERE jour=? AND h=?", jour, h);
    if (vu && vu.pages >= PAGE_MAX) return;
    this.sql.exec("INSERT INTO jours(jour) VALUES(?) ON CONFLICT DO NOTHING", jour);
    if (vu) this.sql.exec("UPDATE vus SET pages=pages+1 WHERE jour=? AND h=?", jour, h);
    else {
      this.sql.exec("INSERT INTO vus VALUES(?,?,1)", jour, h);
      this.sql.exec("UPDATE jours SET visiteurs=visiteurs+1 WHERE jour=?", jour);
      this.sql.exec("INSERT INTO parPays(jour,pays,visiteurs) VALUES(?,?,1) ON CONFLICT(jour,pays) DO UPDATE SET visiteurs=visiteurs+1", jour, pays);
    }
    this.sql.exec("UPDATE jours SET pages=pages+1 WHERE jour=?", jour);
    this.sql.exec("INSERT INTO parPage(jour,chemin,vues) VALUES(?,?,1) ON CONFLICT(jour,chemin) DO UPDATE SET vues=vues+1", jour, chemin);
  }
  chiffres() {
    const auj = jourDe(new Date()), d7 = decale(auj, -6), d30 = decale(auj, -29);
    const somme = (de, a) => this.un("SELECT coalesce(sum(visiteurs),0) v, coalesce(sum(pages),0) p FROM jours WHERE jour BETWEEN ? AND ?", de, a);
    const tout = this.un("SELECT coalesce(sum(visiteurs),0) v, coalesce(sum(pages),0) p, min(jour) depuis FROM jours");
    const J = Object.fromEntries(this.sql.exec("SELECT jour, visiteurs, pages FROM jours WHERE jour>=?", d30).toArray().map(r => [r.jour, r]));
    const jours = Array.from({ length: 30 }, (_, i) => { const j = decale(d30, i); return { jour: j, visiteurs: J[j]?.visiteurs || 0, pages: J[j]?.pages || 0 }; });
    return {
      jourActuel: auj, fuseau: "UTC+2 (Goma, Kigali)",
      aujourdhui: somme(auj, auj), hier: somme(decale(auj, -1), decale(auj, -1)), j7: somme(d7, auj), j30: somme(d30, auj),
      total: { v: tout.v, p: tout.p }, depuis: tout.depuis || null, jours,
      pages: this.sql.exec("SELECT chemin, sum(vues) vues FROM parPage WHERE jour>=? GROUP BY chemin ORDER BY vues DESC LIMIT 15", d30).toArray(),
      pays: this.sql.exec("SELECT pays, sum(visiteurs) visiteurs FROM parPays WHERE jour>=? GROUP BY pays ORDER BY visiteurs DESC LIMIT 15", d30).toArray(),
    };
  }
}

const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
/* Chemin de page gardé : seulement des adresses du site, sans paramètres (pas de données personnelles dans les statistiques) */
const cheminPropre = p => { const c = String(p || "/").split(/[?#]/)[0].replace(/\/index\.html$/, "/").replace(/^\/apsa(\/|$)/, "/").slice(0, 80); return /^\/[\w\-./]*$/.test(c) ? c : "/"; };

/* Renvoie une réponse si l'adresse est celle du compteur, sinon null. refus() vérifie le mot de passe administrateur. */
export async function routeVisites(req, env, url, refus) {
  if (!/^(?:\/[\w-]+)?\/api\/visites?(?:\/public)?\/?$/.test(url.pathname)) return null;
  const objet = () => env.VISITES.get(env.VISITES.idFromName("site"));
  if (/\/api\/visite\/?$/.test(url.pathname)) {
    if (req.method !== "POST") return json({ erreur: "Méthode non permise." }, 405);
    const vide = new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    const o = req.headers.get("origin"), sfs = req.headers.get("sec-fetch-site");
    if (o ? o !== url.origin : sfs && sfs !== "same-origin") return vide;                         // envoyé depuis un autre site : ignoré
    const ua = req.headers.get("user-agent") || "", cf = req.cf || {};
    if (ROBOT.test(ua) || cf.botManagement?.verifiedBot || req.headers.get("purpose") === "prefetch" || req.headers.get("sec-purpose")) return vide;
    let b = {}; try { b = JSON.parse((await req.text()).slice(0, 1000)); } catch { return vide; }
    if (b.robot || !(b.vu >= 2000)) return vide;                                                   // navigateur piloté par un programme, ou page pas vraiment regardée
    try { await objet().compter({ ip: req.headers.get("cf-connecting-ip") || "", navigateur: ua.slice(0, 300), chemin: cheminPropre(b.p), pays: /^[A-Z]{2}$/.test(cf.country || "") ? cf.country : "??" }); }
    catch (e) { console.error("visite", e.message); }
    return vide;
  }
  if (req.method !== "GET") return json({ erreur: "Méthode non permise." }, 405);
  if (/\/public\/?$/.test(url.pathname)) {                                                    // compteur affiché à tous sur le site : deux nombres seulement
    const c = await objet().chiffres();
    return new Response(JSON.stringify({ total: c.total.v, aujourdhui: c.aujourdhui.v }), { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=30" } });
  }
  const non = await refus(req); if (non) return non;
  return json(await objet().chiffres());
}
