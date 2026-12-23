/* Comptes utilisateurs de l'APSA : un seul compte pour le site apsasante.com et les applications (APSA Clinique, Kibo).
 *
 *   POST …/api/compte/inscription   {app, prenom, nom, courriel, indicatif, telephone, sel, preuve, consentement}
 *   POST …/api/compte/sel           {identifiant}  → sel du compte (un sel factice, toujours le même, si le compte n'existe pas)
 *   POST …/api/compte/connexion     {identifiant, preuve, app, session}
 *   POST …/api/compte/mdp           {identifiant, preuve, sel, nouvellePreuve}  changer le mot de passe
 *   POST …/api/compte/oubli         {identifiant}  lien à usage unique (1 heure) envoyé à l'adresse e-mail du compte
 *   POST …/api/compte/reinit        {jeton, sel, preuve}  nouveau mot de passe choisi depuis le lien
 *   GET  …/api/compte/moi           (en-tête Authorization: Bearer <jeton de session>) ; POST …/api/compte/deconnexion
 *   GET  …/api/compte/gestion, GET …/api/compte/csv, PUT et DELETE …/api/compte/gestion/<id>  (mot de passe administrateur)
 *
 * Mot de passe : il ne quitte jamais l'appareil. Le navigateur en tire une « preuve » (PBKDF2-SHA-256, 100 000 tours,
 * avec le sel propre au compte) ; le serveur ne garde que l'empreinte SHA-256 de cette preuve. Personne ne peut donc
 * lire un mot de passe, ni l'APSA, ni Cloudflare. (Le calcul lourd se fait sur l'appareil : le plan gratuit de
 * Cloudflare ne laisse que 10 ms de calcul par demande.)
 *
 * À chaque inscription, un avis part vers la boîte de l'APSA (secret ADRESSE_RECEPTION, voir courriel/notification.js),
 * sans le mot de passe. Les comptes sont gardés dans le registre Caisse (Durable Object), jamais dans ce dépôt public. */

const enc = new TextEncoder();
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const sha256 = async t => hex(await crypto.subtle.digest("SHA-256", enc.encode(t)));
const aleatoire = n => b64u(crypto.getRandomValues(new Uint8Array(n)));

export const APPS_COMPTE = { site: "Site apsasante.com", clinique: "APSA Clinique (RDC)", "clinique-intl": "APSA Clinique (international)", kibo: "Kibo, budget du foyer" };
export const COURRIEL_COMPTE = /^[^\s@<>"(),;:]{1,64}@[^\s@<>"(),;:]+\.[A-Za-z]{2,}$/;
const SEL = /^[A-Za-z0-9_-]{22}$/, PREUVE = /^[A-Za-z0-9_-]{43}$/, JETON = /^[A-Za-z0-9_-]{43}$/;
const DUREE_SESSION = 30 * 24 * 3600e3, DUREE_LIEN = 3600e3;

/* Empreinte gardée en base : SHA-256 de la preuve envoyée par l'appareil */
export const empreinte = preuve => sha256("apsa-compte|" + preuve);

/* Téléphone : indicatif + numéro → chiffres au format international (ex. 243999870833), ou null */
export function telephoneComplet(indicatif, numero) {
  const i = String(indicatif ?? "").replace(/\D/g, ""), n = String(numero ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (!/^\d{1,4}$/.test(i) || n.length < 6 || n.length > 12) return null;
  if (i === "243" && n.length !== 9) return null;                                                  // RDC : 9 chiffres après le 0
  const t = i + n; return t.length >= 8 && t.length <= 15 ? t : null;
}
/* Identifiant de connexion : e-mail, ou numéro (+243…, 00243…, ou 0… / numéro national) */
export function lireIdentifiant(x) {
  const s = String(x ?? "").trim().slice(0, 140);
  if (s.includes("@")) return COURRIEL_COMPTE.test(s) ? { courriel: s.toLowerCase() } : null;
  const d = s.replace(/[^\d+]/g, "");
  if (/^\+\d{8,15}$/.test(d)) return { telephone: d.slice(1) };
  if (/^00\d{8,15}$/.test(d)) return { telephone: d.slice(2) };
  const n = d.replace(/\D/g, "");
  if (/^0\d{6,12}$/.test(n)) return { local: n.slice(1) };                                         // numéro national : 0 + numéro
  if (/^\d{6,9}$/.test(n)) return { local: n };
  if (/^\d{10,15}$/.test(n)) return { telephone: n };
  return null;
}
const cleIdentifiant = id => id.courriel || id.telephone || "l" + id.local;
const publicCompte = c => ({ prenom: c.prenom, nom: c.nom, courriel: c.courriel, telephone: c.telephone ? "+" + c.telephone : "" });

/* Envoi d'un e-mail à un client (lien de mot de passe oublié). Cloudflare Email Routing (plan gratuit) n'envoie
   qu'aux adresses vérifiées : on passe donc par Brevo (secret BREVO_API_KEY, domaine apsasante.com déjà authentifié chez Brevo),
   ou par Cloudflare Email Sending si le compte Cloudflare est au plan Workers payant. Renvoie true si l'envoi a réussi. */
export async function envoyerAuClient(env, { a, sujet, texte, html }) {
  if (env.BREVO_API_KEY) {
    try {
      const r = await fetch(env.BREVO_API || "https://api.brevo.com/v3/smtp/email", {
        method: "POST", signal: AbortSignal.timeout(15000),
        headers: { "api-key": env.BREVO_API_KEY, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ sender: { name: "APSA", email: "contact@apsasante.com" }, to: [{ email: a }], subject: sujet, htmlContent: html, textContent: texte }),
      });
      if (r.ok) return true;
      console.error("Brevo a refusé l'envoi :", r.status);
    } catch (e) { console.error("Brevo :", e.message); }
  }
  if (env.NOTIFICATION && typeof env.NOTIFICATION.send === "function") {
    try { await env.NOTIFICATION.send({ from: { email: "compte@apsasante.com", name: "APSA" }, to: a, subject: sujet, text: texte, html }); return true; }
    catch (e) { console.error("Cloudflare Email Sending :", e.code || "", e.message); }
  }
  return false;
}
const echapper = t => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function courrielLien({ prenom, lien }) {
  const p = prenom ? ` ${prenom}` : "";
  const texte = [`Bonjour${p},`, "", "Vous avez demandé un nouveau mot de passe pour votre compte APSA.",
    "Ouvrez ce lien pour en choisir un (il marche une seule fois, pendant une heure) :", lien, "",
    "Si vous n'avez rien demandé, ne faites rien : votre mot de passe actuel reste valable.", "",
    "— English —", "You asked for a new password for your APSA account. Open the link above to choose one (single use, valid for one hour).",
    "If you did not ask for it, ignore this e-mail.", "", "APSA, Actions pour la Promotion de la Santé en Afrique", "https://www.apsasante.com · contact@apsasante.com"].join("\n");
  const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f6f5"><div style="max-width:600px;margin:0 auto;padding:20px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1a2b4c;background:#fff">
<a href="https://apsasante.com"><img src="https://apsasante.com/logo-apsa-complet.png" width="220" alt="APSA - Actions pour la Promotion de la Santé en Afrique" style="display:block;border:0;max-width:100%;height:auto;margin:0 0 16px"></a>
<p>Bonjour${echapper(p)},</p><p>Vous avez demandé un nouveau mot de passe pour votre compte APSA. Ce lien marche une seule fois, pendant une heure.</p>
<p style="margin:22px 0"><a href="${echapper(lien)}" style="background:#1f7a3a;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Choisir un nouveau mot de passe</a></p>
<p style="font-size:13px;color:#4a5a73">Si le bouton ne marche pas, copiez cette adresse dans votre navigateur :<br>${echapper(lien)}</p>
<p>Si vous n'avez rien demandé, ne faites rien : votre mot de passe actuel reste valable.</p>
<p style="font-size:13px;color:#4a5a73"><em>English: you asked for a new password for your APSA account. Use the button above (single use, valid for one hour). If you did not ask for it, ignore this e-mail.</em></p>
<hr style="border:0;border-top:1px solid #d8dfdb;margin:18px 0"><p style="font-size:13px;color:#4a5a73">APSA, Actions pour la Promotion de la Santé en Afrique<br><a href="mailto:contact@apsasante.com" style="color:#1f7a3a">contact@apsasante.com</a><br><a href="https://www.apsasante.com" style="color:#1f7a3a">www.apsasante.com</a></p>
</div></body></html>`;
  return { texte, html };
}

/* Méthodes du registre (Durable Object Caisse). Appelée depuis le constructeur de Caisse. */
export function tablesComptes(sql) {
  sql.exec(`CREATE TABLE IF NOT EXISTS comptes(id TEXT PRIMARY KEY, cree TEXT, maj TEXT, prenom TEXT, nom TEXT, courriel TEXT DEFAULT '', telephone TEXT,
      sel TEXT, empreinte TEXT, changer INTEGER DEFAULT 0, app TEXT, apps TEXT DEFAULT '', consentement TEXT, derniere TEXT DEFAULT '', avis INTEGER DEFAULT 0);
    CREATE UNIQUE INDEX IF NOT EXISTS cptCourriel ON comptes(courriel) WHERE courriel<>'';
    CREATE UNIQUE INDEX IF NOT EXISTS cptTel ON comptes(telephone);
    CREATE TABLE IF NOT EXISTS jetons(h TEXT PRIMARY KEY, compte TEXT, type TEXT, expire INTEGER);
    CREATE TABLE IF NOT EXISTS reglages(cle TEXT PRIMARY KEY, valeur TEXT);`);
}
export const methodesComptes = {
  cptSecret() {                                                                                    // secret propre au registre (sels factices)
    let r = this.un("SELECT valeur FROM reglages WHERE cle='secret-comptes'");
    if (!r) { this.sql.exec("INSERT OR IGNORE INTO reglages VALUES('secret-comptes', ?)", hex(crypto.getRandomValues(new Uint8Array(32)))); r = this.un("SELECT valeur FROM reglages WHERE cle='secret-comptes'"); }
    return r.valeur;
  },
  cptCreer(c) {
    if (c.courriel && this.un("SELECT count(*) n FROM comptes WHERE courriel=?", c.courriel).n) return "courriel";
    if (this.un("SELECT count(*) n FROM comptes WHERE telephone=?", c.telephone).n) return "telephone";
    if (this.un("SELECT count(*) n FROM comptes").n >= 100000) return "plein";
    const id = crypto.randomUUID(), t = new Date().toISOString();
    this.sql.exec("INSERT INTO comptes(id,cree,maj,prenom,nom,courriel,telephone,sel,empreinte,changer,app,apps,consentement) VALUES(?,?,?,?,?,?,?,?,?,0,?,?,?)",
      id, t, t, c.prenom, c.nom, c.courriel, c.telephone, c.sel, c.empreinte, c.app, c.app, t);
    return { id };
  },
  cptTrouver(id) {                                                                                 // un seul compte, ou null
    if (id.courriel) return this.un("SELECT * FROM comptes WHERE courriel=?", id.courriel) || null;
    if (id.telephone) return this.un("SELECT * FROM comptes WHERE telephone=?", id.telephone) || null;
    if (id.local) { const L = this.sql.exec("SELECT * FROM comptes WHERE telephone LIKE ? LIMIT 2", "%" + id.local).toArray().filter(c => c.telephone.length - id.local.length >= 1 && c.telephone.length - id.local.length <= 4); return L.length === 1 ? L[0] : null; }
    return null;
  },
  cptLire(id) { return this.un("SELECT * FROM comptes WHERE id=?", id) || null; },
  cptConnecte(id, app) {
    const c = this.cptLire(id); if (!c) return;
    const apps = new Set(String(c.apps || "").split(",").filter(Boolean)); if (app) apps.add(app);
    this.sql.exec("UPDATE comptes SET derniere=?, apps=? WHERE id=?", new Date().toISOString(), [...apps].join(","), id);
  },
  cptMdp(id, sel, emp, changer) {
    this.sql.exec("UPDATE comptes SET sel=?, empreinte=?, changer=?, maj=? WHERE id=?", sel, emp, changer ? 1 : 0, new Date().toISOString(), id);
    this.sql.exec("DELETE FROM jetons WHERE compte=? AND type='reinit'", id);
  },
  cptEssais(cle, minutes) { return this.un("SELECT count(*) n FROM essais WHERE cle=? AND t>?", cle, Date.now() - minutes * 60e3).n; },
  cptAvis(id) { this.sql.exec("UPDATE comptes SET avis=1 WHERE id=?", id); },
  cptJeton(h, compte, type, duree) {
    const t = Date.now(); this.sql.exec("DELETE FROM jetons WHERE expire < ?", t);
    if (type === "reinit") this.sql.exec("DELETE FROM jetons WHERE compte=? AND type='reinit'", compte);  // seul le dernier lien marche
    if (type === "session") { const L = this.sql.exec("SELECT h FROM jetons WHERE compte=? AND type='session' ORDER BY expire DESC", compte).toArray(); for (const x of L.slice(19)) this.sql.exec("DELETE FROM jetons WHERE h=?", x.h); }
    this.sql.exec("INSERT OR REPLACE INTO jetons VALUES(?,?,?,?)", h, compte, type, t + duree);
  },
  cptJetonPrendre(h, type) {                                                                       // un lien de mot de passe ne sert qu'une fois
    const j = this.un("SELECT * FROM jetons WHERE h=? AND type=?", h, type);
    if (!j || j.expire < Date.now()) return null;
    if (type === "reinit") this.sql.exec("DELETE FROM jetons WHERE h=?", h);
    return j.compte;
  },
  cptJetonSuppr(h) { this.sql.exec("DELETE FROM jetons WHERE h=?", h); },
  cptSessionsSuppr(compte) { this.sql.exec("DELETE FROM jetons WHERE compte=? AND type='session'", compte); },
  cptListe() { return this.sql.exec("SELECT id,cree,maj,prenom,nom,courriel,telephone,changer,app,apps,consentement,derniere FROM comptes ORDER BY cree DESC LIMIT 50000").toArray(); },
  cptEffacer(id) { this.sql.exec("DELETE FROM comptes WHERE id=?", id); this.sql.exec("DELETE FROM jetons WHERE compte=?", id); },
};

/* ---------- Adresses /api/compte/… ----------
   o : { caisse, rep, propre, refus, avis(compte), plusTard, site } fournis par paiement/worker.js */
async function corps(req, url, rep, max = 4000) {
  if (!/^application\/json/.test(req.headers.get("content-type") || "")) return { r: rep({ erreur: "Demande non valide." }, 415) };
  const o = req.headers.get("origin"); if (o && o !== url.origin) return { r: rep({ erreur: "Demande non autorisée." }, 403) };
  const t = await req.text(); if (t.length > max) return { r: rep({ erreur: "Demande trop longue." }, 413) };
  try { return { b: JSON.parse(t) || {} }; } catch { return { r: rep({ erreur: "Demande non valide." }, 400) }; }
}
const jetonSession = req => (/^Bearer ([A-Za-z0-9_-]{43})$/.exec(req.headers.get("authorization") || "") || [])[1] || "";
const MSG_ID = "E-mail, numéro de téléphone ou mot de passe incorrect.";

export async function routeCompte(req, env, url, quoi, id, o) {
  const { caisse, rep, propre, refus } = o, ip = req.headers.get("cf-connecting-ip") || "local";
  const sel = async ident => {                                                                     // sel du compte, ou sel factice stable
    const c = ident && await caisse.cptTrouver(ident); if (c) return c.sel;
    const k = await crypto.subtle.importKey("raw", enc.encode(await caisse.cptSecret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return b64u((await crypto.subtle.sign("HMAC", k, enc.encode("sel|" + (ident ? cleIdentifiant(ident) : "?")))).slice(0, 16));
  };
  const session = async c => { const j = aleatoire(32); await caisse.cptJeton(await sha256(j), c.id, "session", DUREE_SESSION); return j; };

  if (quoi === "inscription" && req.method === "POST") {
    const { b, r } = await corps(req, url, rep); if (r) return r;
    if (b.site) return rep({ ok: true });                                                          // champ piège rempli : un robot
    if (b.t0 && Date.now() - Number(b.t0) < 3000) return rep({ erreur: "Vérifiez le formulaire, puis envoyez-le de nouveau." }, 400);
    const app = Object.hasOwn(APPS_COMPTE, b.app) ? b.app : "site";
    const c = { app, prenom: propre(b.prenom, 80), nom: propre(b.nom, 80), courriel: propre(b.courriel, 140).toLowerCase(), telephone: telephoneComplet(b.indicatif, b.telephone), sel: String(b.sel || ""), preuve: String(b.preuve || "") };
    if (b.consentement !== true) return rep({ erreur: "Cochez la case « J’accepte que l’APSA garde mes coordonnées »." }, 400);
    if (!c.prenom || !c.nom) return rep({ erreur: "Indiquez votre prénom et votre nom." }, 400);
    if (c.courriel && !COURRIEL_COMPTE.test(c.courriel)) return rep({ erreur: "Cette adresse e-mail n’est pas valide." }, 400);
    if (!c.telephone) return rep({ erreur: "Indiquez votre numéro de téléphone et l’indicatif de votre pays (par exemple +243)." }, 400);
    if (!SEL.test(c.sel) || !PREUVE.test(c.preuve)) return rep({ erreur: "Demande non valide. Mettez l’application à jour, puis réessayez." }, 400);
    if (await caisse.trop("cpt-ins:" + ip, 30, 60)) return rep({ erreur: "Trop d’inscriptions depuis cette connexion. Réessayez plus tard." }, 429);
    const x = await caisse.cptCreer({ ...c, empreinte: await empreinte(c.preuve) });
    if (x === "courriel") return rep({ erreur: "Un compte existe déjà avec cette adresse e-mail. Connectez-vous, ou utilisez « Mot de passe oublié ».", existe: true }, 409);
    if (x === "telephone") return rep({ erreur: "Un compte existe déjà avec ce numéro de téléphone. Connectez-vous, ou utilisez « Mot de passe oublié ».", existe: true }, 409);
    if (x === "plein") return rep({ erreur: "Les inscriptions sont fermées pour le moment." }, 503);
    const compte = await caisse.cptLire(x.id);
    o.plusTard(o.avis(compte).then(ok => ok && caisse.cptAvis(x.id)));
    return rep({ ok: true, compte: publicCompte(compte), ...(b.session ? { jeton: await session(compte) } : {}) });
  }
  if (quoi === "sel" && req.method === "POST") {
    const { b, r } = await corps(req, url, rep); if (r) return r;
    if (await caisse.trop("cpt-sel:" + ip, 60, 10)) return rep({ erreur: "Trop d’essais. Attendez dix minutes." }, 429);
    return rep({ sel: await sel(lireIdentifiant(b.identifiant)) });
  }
  if ((quoi === "connexion" || quoi === "mdp") && req.method === "POST") {
    const { b, r } = await corps(req, url, rep); if (r) return r;
    const ident = lireIdentifiant(b.identifiant), preuve = String(b.preuve || "");
    if (!ident || !PREUVE.test(preuve)) return rep({ erreur: MSG_ID }, 401);
    const cle = "cpt-id:" + cleIdentifiant(ident);
    /* 10 essais ratés en 10 minutes bloquent ce compte ; 100 bloquent la connexion (beaucoup de clients partagent la même adresse chez les opérateurs mobiles) */
    if (await caisse.bloque(cle) || await caisse.cptEssais("cpt-ip:" + ip, 10) >= 100) return rep({ erreur: "Trop d’essais. Attendez dix minutes, puis réessayez." }, 429);
    const c = await caisse.cptTrouver(ident);
    if (!c || await empreinte(preuve) !== c.empreinte) { await caisse.trop(cle, 0, 10); await caisse.trop("cpt-ip:" + ip, 0, 10); return rep({ erreur: MSG_ID }, 401); }
    if (quoi === "mdp") {
      const s = String(b.sel || ""), p = String(b.nouvellePreuve || "");
      if (!SEL.test(s) || !PREUVE.test(p)) return rep({ erreur: "Demande non valide." }, 400);
      if (p === preuve && s === c.sel) return rep({ erreur: "Choisissez un mot de passe différent de l’ancien." }, 400);
      await caisse.cptMdp(c.id, s, await empreinte(p), false);
      return rep({ ok: true });
    }
    const app = Object.hasOwn(APPS_COMPTE, b.app) ? b.app : "site";
    await caisse.cptConnecte(c.id, app);
    return rep({ ok: true, compte: publicCompte(c), changer: !!c.changer, ...(b.session ? { jeton: await session(c) } : {}) });
  }
  if (quoi === "oubli" && req.method === "POST") {
    const { b, r } = await corps(req, url, rep); if (r) return r;
    const ident = lireIdentifiant(b.identifiant);
    const reponse = { ok: true, message: "Si un compte existe avec cette adresse, un lien vient de lui être envoyé. Il marche une seule fois, pendant une heure. Rien reçu ? Regardez dans les courriers indésirables, ou écrivez à contact@apsasante.com." };
    if (!ident) return rep({ erreur: "Indiquez l’adresse e-mail de votre compte." }, 400);
    if (!ident.courriel) return rep({ ok: true, telephone: true, message: "Pour un compte sans e-mail, écrivez à contact@apsasante.com en donnant votre nom et votre numéro : l’APSA vous donnera un mot de passe provisoire, à changer ensuite." });
    if (await caisse.trop("cpt-oubli:" + ip, 20, 60)) return rep({ erreur: "Trop de demandes. Réessayez dans une heure." }, 429);
    const c = await caisse.cptTrouver(ident);
    if (c && !(await caisse.trop("cpt-oubli-c:" + c.id, 3, 60))) {
      const j = aleatoire(32); await caisse.cptJeton(await sha256(j), c.id, "reinit", DUREE_LIEN);
      const lien = `${o.site}/compte/#reinit=${j}`, m = courrielLien({ prenom: c.prenom, lien });
      o.plusTard(envoyerAuClient(env, { a: c.courriel, sujet: "APSA : choisir un nouveau mot de passe", ...m }).then(ok => ok || o.avisLienNonEnvoye(c)));
    }
    return rep(reponse);
  }
  if (quoi === "reinit" && req.method === "POST") {
    const { b, r } = await corps(req, url, rep); if (r) return r;
    const j = String(b.jeton || ""), s = String(b.sel || ""), p = String(b.preuve || "");
    if (!JETON.test(j)) return rep({ erreur: "Ce lien n’est pas valide. Demandez-en un nouveau." }, 400);
    if (!SEL.test(s) || !PREUVE.test(p)) return rep({ erreur: "Demande non valide." }, 400);
    if (await caisse.trop("cpt-reinit:" + ip, 20, 60)) return rep({ erreur: "Trop d’essais. Réessayez plus tard." }, 429);
    const cid = await caisse.cptJetonPrendre(await sha256(j), "reinit");
    if (!cid) return rep({ erreur: "Ce lien a déjà servi ou a expiré (il marche une heure). Demandez-en un nouveau." }, 410);
    await caisse.cptMdp(cid, s, await empreinte(p), false); await caisse.cptSessionsSuppr(cid);
    const c = await caisse.cptLire(cid);
    return rep({ ok: true, identifiant: c?.courriel || (c?.telephone ? "+" + c.telephone : "") });
  }
  if (quoi === "moi" && req.method === "GET") {
    const j = jetonSession(req); const cid = j && await caisse.cptJetonPrendre(await sha256(j), "session");
    const c = cid && await caisse.cptLire(cid); if (!c) return rep({ erreur: "Session terminée. Connectez-vous de nouveau." }, 401);
    return rep({ compte: { ...publicCompte(c), cree: c.cree }, changer: !!c.changer });
  }
  if (quoi === "deconnexion" && req.method === "POST") {
    const j = jetonSession(req); if (j) await caisse.cptJetonSuppr(await sha256(j));
    return rep({ ok: true });
  }
  /* Tout le reste : administrateur (page de gestion) */
  if (quoi === "gestion" || quoi === "csv") {
    const non = await refus(env, caisse, req); if (non) return non;
    if (quoi === "csv" && req.method === "GET") {
      const L = await caisse.cptListe(), K = [["cree", "Inscription"], ["prenom", "Prénom"], ["nom", "Nom"], ["courriel", "E-mail"], ["telephone", "Téléphone"], ["app", "Inscrit depuis"], ["apps", "Applications utilisées"], ["consentement", "Consentement"], ["derniere", "Dernière connexion"]];
      const v = (l, k) => k === "telephone" ? "+" + l[k] : k === "app" ? APPS_COMPTE[l.app] || l.app : k === "apps" ? String(l.apps || "").split(",").filter(Boolean).map(a => APPS_COMPTE[a] || a).join(", ") : l[k];
      const c = x => { let s = String(x ?? ""); if (/^[=+\-@]/.test(s) && !/^\+\d+$/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
      return new Response("\ufeff" + [K.map(k => k[1]).join(";"), ...L.map(l => K.map(([k]) => c(v(l, k))).join(";"))].join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="comptes-apsa.csv"', "Cache-Control": "no-store" } });
    }
    if (!id && req.method === "GET") return rep({ comptes: (await caisse.cptListe()).map(c => ({ ...c, telephone: "+" + c.telephone, changer: !!c.changer })), apps: APPS_COMPTE, lienParEmail: !!env.BREVO_API_KEY });
    if (id && req.method === "DELETE") { await caisse.cptEffacer(id); return rep({ efface: true }); }
    if (id && req.method === "PUT") {                                                              // mot de passe provisoire, à changer à la prochaine connexion
      let b; try { b = JSON.parse((await req.text()).slice(0, 2000)); } catch { return rep({ erreur: "Demande non valide." }, 400); }
      const s = String(b?.sel || ""), p = String(b?.preuve || "");
      if (!SEL.test(s) || !PREUVE.test(p)) return rep({ erreur: "Demande non valide." }, 400);
      if (!(await caisse.cptLire(id))) return rep({ erreur: "Compte introuvable." }, 404);
      await caisse.cptMdp(id, s, await empreinte(p), true); await caisse.cptSessionsSuppr(id);
      return rep({ ok: true });
    }
  }
  return rep({ erreur: "Introuvable." }, 404);
}
