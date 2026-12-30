/* Contenu du site de l'APSA modifiable par l'administrateur, sans toucher au code.
 *
 * Ce qui est gardé ici (Cloudflare, objet durable CONTENU, jamais dans le dépôt GitHub) :
 *   - les changements de l'administrateur sur les pages publiques : textes, liens, images remplacées, parties masquées ;
 *   - les blocs ajoutés (titre, texte, photos, vidéos, fichiers à télécharger, bouton) ;
 *   - les actualités et leurs brouillons (rubrique « Actualités et publications » de l'accueil) ;
 *   - les fichiers déposés (photos, vidéos, PDF, Word…), découpés en morceaux de 1,5 Mo ;
 *   - le journal de tous les changements et la corbeille (60 jours avant l'effacement définitif).
 *
 * Adresses (toutes acceptent un préfixe comme /apsa) :
 *   GET  /api/contenu/page?p=<page>            changements et blocs d'une page (public, lu par contenu/contenu.js)
 *   GET  /api/contenu/actus?col=actus           actualités publiées (public) ; col=brouillons : administrateur
 *   GET  /_blob/<id>                             fichier déposé (public, accepte les demandes partielles pour les vidéos)
 * Réservé à l'administrateur (mot de passe JETON_ADMIN, comme la page de gestion) :
 *   GET  /api/contenu/verifier                   le mot de passe est-il bon ?
 *   PUT  /api/contenu/surcharge                  {page, cle, valeur|null, resume} : changer ou rétablir un élément
 *   PUT  /api/contenu/bloc                       {page, bloc} : ajouter ou modifier un bloc
 *   DELETE /api/contenu/bloc/<id>                mettre un bloc à la corbeille
 *   PUT, DELETE /api/contenu/actus/<col>/<id>    enregistrer ou mettre à la corbeille une actualité
 *   POST /api/contenu/fichiers                   {nom, type, taille} : commencer un dépôt → {id, part}
 *   PUT  /api/contenu/fichiers/<id>/<n>          envoyer le morceau n
 *   POST /api/contenu/fichiers/<id>/fin          terminer le dépôt (type réel vérifié) → {id, url, type}
 *   GET  /api/contenu/fichiers                   médiathèque ; DELETE /api/contenu/fichiers/<id> : corbeille
 *   GET  /api/contenu/journal                    derniers changements ; POST /api/contenu/journal/<n>/annuler
 *   GET  /api/contenu/corbeille                  blocs, fichiers, actualités supprimés et éléments masqués
 *   POST /api/contenu/restaurer, POST /api/contenu/effacer   {type, id, col} : rétablir ou effacer définitivement
 *   GET, POST /api/contenu/sauvegarde            exporter ou réimporter textes, blocs et actualités (JSON)
 *
 * Les documents confidentiels (statuts, ROI, code de conduite, organigramme) restent à part (api/docs), jamais publics. */
import { DurableObject } from "cloudflare:workers";

const PART = 1500000;                                                                             // taille d'un morceau (une ligne SQLite d'objet durable : 2 Mo au plus)
const CORBEILLE_JOURS = 60;
const TYPES = {                                                                                   // type réel → [type servi, famille, extension, taille maximale]
  jpg: ["image/jpeg", "image", "jpg", 12e6], png: ["image/png", "image", "png", 12e6], webp: ["image/webp", "image", "webp", 12e6], gif: ["image/gif", "image", "gif", 12e6],
  mp4: ["video/mp4", "video", "mp4", 80e6], webm: ["video/webm", "video", "webm", 80e6], mp3: ["audio/mpeg", "audio", "mp3", 30e6],
  pdf: ["application/pdf", "fichier", "pdf", 25e6],
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "fichier", "docx", 25e6],
  xlsx: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "fichier", "xlsx", 25e6],
  pptx: ["application/vnd.openxmlformats-officedocument.presentationml.presentation", "fichier", "pptx", 25e6],
  doc: ["application/msword", "fichier", "doc", 25e6], xls: ["application/vnd.ms-excel", "fichier", "xls", 25e6], ppt: ["application/vnd.ms-powerpoint", "fichier", "ppt", 25e6],
};
const MAX_FICHIER = 80e6;
/* Reconnaît le type réel d'un fichier d'après ses premiers octets (le nom ne suffit pas). */
function typeReel(o, nom) {
  const b = new Uint8Array(o.slice(0, 16)), s = (i, t) => [...t].every((c, k) => b[i + k] === c.charCodeAt(0)), ext = (/\.([a-z0-9]+)$/i.exec(nom || "")?.[1] || "").toLowerCase();
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b[0] === 0x89 && s(1, "PNG")) return "png";
  if (s(0, "RIFF") && s(8, "WEBP")) return "webp";
  if (s(0, "GIF8")) return "gif";
  if (s(0, "%PDF")) return "pdf";
  if (s(4, "ftyp")) return "mp4";
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return "webm";
  if (s(0, "ID3") || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) return "mp3";
  if (b[0] === 0x50 && b[1] === 0x4b && b[2] === 3 && b[3] === 4) return ["docx", "xlsx", "pptx"].includes(ext) ? ext : null;
  if (b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0) return ["doc", "xls", "ppt"].includes(ext) ? ext : null;
  return null;
}
const nomPropre = n => String(n || "fichier").normalize("NFC").replace(/[\u0000-\u001f<>"\\/:*?|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120) || "fichier";
const pagePropre = p => /^[a-z0-9-]{1,40}$/.test(p || "") ? p : "";
const clePropre = c => typeof c === "string" && c.length <= 200 && /^[\w:#.\-]+$/.test(c) ? c : "";
const idPropre = i => /^[A-Za-z0-9_-]{6,64}$/.test(i || "") ? i : "";
const nouvelId = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(36).padStart(2, "0")).join("").slice(0, 20);
const json = t => { try { return JSON.parse(t); } catch { return null; } };

export class Contenu extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS surcharges(page TEXT, cle TEXT, valeur TEXT, maj INTEGER, PRIMARY KEY(page, cle));
      CREATE TABLE IF NOT EXISTS blocs(id TEXT PRIMARY KEY, page TEXT, donnees TEXT, maj INTEGER, supprime INTEGER);
      CREATE TABLE IF NOT EXISTS actus(col TEXT, id TEXT, donnees TEXT, maj INTEGER, supprime INTEGER, PRIMARY KEY(col, id));
      CREATE TABLE IF NOT EXISTS fichiers(id TEXT PRIMARY KEY, nom TEXT, type TEXT, famille TEXT, taille INTEGER, parts INTEGER, cree INTEGER, fini INTEGER, supprime INTEGER);
      CREATE TABLE IF NOT EXISTS parts(id TEXT, n INTEGER, data BLOB, PRIMARY KEY(id, n));
      CREATE TABLE IF NOT EXISTS journal(n INTEGER PRIMARY KEY AUTOINCREMENT, quand INTEGER, page TEXT, cle TEXT, action TEXT, avant TEXT, apres TEXT, resume TEXT);
      CREATE TABLE IF NOT EXISTS etat(cle TEXT PRIMARY KEY, valeur TEXT);`);
  }
  un(q, ...a) { return this.sql.exec(q, ...a).toArray()[0]; }
  tous(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  noter(page, cle, action, avant, apres, resume) {
    this.sql.exec("INSERT INTO journal(quand,page,cle,action,avant,apres,resume) VALUES(?,?,?,?,?,?,?)", Date.now(), page, cle, action, avant ?? null, apres ?? null, String(resume || "").slice(0, 200));
    this.sql.exec("DELETE FROM journal WHERE n < (SELECT max(n) - 3000 FROM journal)");
  }
  menage() {                                                                                      // corbeille de plus de 60 jours, dépôts abandonnés
    const vieux = Date.now() - CORBEILLE_JOURS * 864e5;
    for (const f of this.tous("SELECT id FROM fichiers WHERE (supprime IS NOT NULL AND supprime < ?) OR (fini = 0 AND cree < ?)", vieux, Date.now() - 864e5)) this.effacerFichier(f.id);
    this.sql.exec("DELETE FROM blocs WHERE supprime IS NOT NULL AND supprime < ?", vieux);
    this.sql.exec("DELETE FROM actus WHERE supprime IS NOT NULL AND supprime < ?", vieux);
  }
  /* ---- pages ---- */
  page(p) {
    const s = {}; for (const r of this.tous("SELECT cle, valeur FROM surcharges WHERE page=?", p)) { const v = json(r.valeur); if (v) s[r.cle] = v; }
    const blocs = this.tous("SELECT id, donnees FROM blocs WHERE page=? AND supprime IS NULL", p).map(r => ({ ...json(r.donnees), id: r.id }));
    return { surcharges: s, blocs };
  }
  surcharge(p, cle, valeur, resume) {
    const av = this.un("SELECT valeur FROM surcharges WHERE page=? AND cle=?", p, cle)?.valeur ?? null, ap = valeur == null ? null : JSON.stringify(valeur);
    if (ap == null) this.sql.exec("DELETE FROM surcharges WHERE page=? AND cle=?", p, cle);
    else this.sql.exec("INSERT INTO surcharges VALUES(?,?,?,?) ON CONFLICT(page,cle) DO UPDATE SET valeur=excluded.valeur, maj=excluded.maj", p, cle, ap, Date.now());
    this.noter(p, cle, ap == null ? "retabli" : (valeur.masque ? "masque" : "modifie"), av, ap, resume);
  }
  bloc(p, b, resume) {
    const id = idPropre(b.id) || nouvelId(), d = { ...b }; delete d.id;
    const av = this.un("SELECT donnees, supprime FROM blocs WHERE id=?", id), t = JSON.stringify(d);
    this.sql.exec("INSERT INTO blocs VALUES(?,?,?,?,NULL) ON CONFLICT(id) DO UPDATE SET page=excluded.page, donnees=excluded.donnees, maj=excluded.maj, supprime=NULL", id, p, t, Date.now());
    this.noter(p, "bloc:" + id, av ? "bloc modifie" : "bloc ajoute", av?.donnees, t, resume || d.titre);
    return id;
  }
  blocCorbeille(id) {
    const b = this.un("SELECT page, donnees FROM blocs WHERE id=? AND supprime IS NULL", id); if (!b) return false;
    this.sql.exec("UPDATE blocs SET supprime=? WHERE id=?", Date.now(), id);
    this.noter(b.page, "bloc:" + id, "bloc supprime", b.donnees, null, json(b.donnees)?.titre); return true;
  }
  /* ---- actualités (même forme que dans claude.ai : collections actus et brouillons) ---- */
  actus(col) { return { init: !!this.un("SELECT 1 x FROM etat WHERE cle='actus'"), docs: this.tous("SELECT id, donnees FROM actus WHERE col=? AND supprime IS NULL", col).map(r => ({ ...json(r.donnees), id: r.id })) }; }
  actuEcrire(col, id, d) {
    const av = this.un("SELECT donnees FROM actus WHERE col=? AND id=?", col, id)?.donnees, t = JSON.stringify(d);
    this.sql.exec("INSERT INTO etat VALUES('actus','1') ON CONFLICT DO NOTHING");
    this.sql.exec("INSERT INTO actus VALUES(?,?,?,?,NULL) ON CONFLICT(col,id) DO UPDATE SET donnees=excluded.donnees, maj=excluded.maj, supprime=NULL", col, id, t, Date.now());
    this.noter("accueil", col + ":" + id, av ? "actualite modifiee" : "actualite ajoutee", av, t, d.titre);
  }
  actuCorbeille(col, id) {
    const a = this.un("SELECT donnees FROM actus WHERE col=? AND id=? AND supprime IS NULL", col, id); if (!a) return;
    this.sql.exec("INSERT INTO etat VALUES('actus','1') ON CONFLICT DO NOTHING");
    this.sql.exec("UPDATE actus SET supprime=? WHERE col=? AND id=?", Date.now(), col, id);
    this.noter("accueil", col + ":" + id, "actualite supprimee", a.donnees, null, json(a.donnees)?.titre);
  }
  /* ---- fichiers ---- */
  fichierDebut(nom, taille) {
    if (this.un("SELECT count(*) n FROM fichiers").n >= 3000) return null;
    const id = nouvelId(), parts = Math.max(1, Math.ceil(taille / PART));
    this.sql.exec("INSERT INTO fichiers VALUES(?,?,?,?,?,?,?,0,NULL)", id, nomPropre(nom), "", "", taille, parts, Date.now());
    return { id, part: PART, parts };
  }
  fichierPart(id, n, data) {
    const f = this.un("SELECT taille, parts, fini FROM fichiers WHERE id=?", id);
    if (!f || f.fini || !(n >= 0 && n < f.parts)) return "Dépôt inconnu.";
    const attendu = n < f.parts - 1 ? PART : f.taille - PART * (f.parts - 1);
    if (data.byteLength !== attendu) return "Morceau de taille inattendue.";
    this.sql.exec("INSERT INTO parts VALUES(?,?,?) ON CONFLICT(id,n) DO UPDATE SET data=excluded.data", id, n, data); return "";
  }
  fichierFin(id) {
    const f = this.un("SELECT nom, taille, parts, fini FROM fichiers WHERE id=?", id); if (!f) return { erreur: "Dépôt inconnu." };
    if (f.fini) return { id, url: "/_blob/" + id };
    if (this.un("SELECT count(*) n FROM parts WHERE id=?", id).n !== f.parts) return { erreur: "Il manque des morceaux : recommencez le dépôt." };
    const t = typeReel(this.un("SELECT data FROM parts WHERE id=? AND n=0", id).data, f.nom), T = t && TYPES[t];
    if (!T) { this.effacerFichier(id); return { erreur: "Ce type de fichier n’est pas accepté (photo JPEG, PNG, WebP ou GIF ; vidéo MP4 ou WebM ; son MP3 ; PDF, Word, Excel ou PowerPoint)." }; }
    if (f.taille > T[3]) { this.effacerFichier(id); return { erreur: `Fichier trop lourd : ${Math.round(T[3] / 1e6)} Mo au plus pour ce type.` }; }
    this.sql.exec("UPDATE fichiers SET fini=1, type=?, famille=? WHERE id=?", T[0], T[1], id);
    this.noter("medias", "fichier:" + id, "fichier ajoute", null, JSON.stringify({ nom: f.nom, type: T[0] }), f.nom);
    return { id, url: "/_blob/" + id, type: T[0], famille: T[1], nom: f.nom, taille: f.taille };
  }
  fichierInfo(id) { return this.un("SELECT id, nom, type, famille, taille, parts FROM fichiers WHERE id=? AND fini=1 AND supprime IS NULL", id) || null; }
  part(id, n) { return this.un("SELECT data FROM parts WHERE id=? AND n=?", id, n)?.data || null; }
  fichiers() { return this.tous("SELECT id, nom, type, famille, taille, cree FROM fichiers WHERE fini=1 AND supprime IS NULL ORDER BY cree DESC"); }
  fichierCorbeille(id) {
    const f = this.un("SELECT nom FROM fichiers WHERE id=? AND supprime IS NULL", id); if (!f) return;
    this.sql.exec("UPDATE fichiers SET supprime=? WHERE id=?", Date.now(), id);
    this.noter("medias", "fichier:" + id, "fichier supprime", null, null, f.nom);
  }
  effacerFichier(id) { this.sql.exec("DELETE FROM parts WHERE id=?", id); this.sql.exec("DELETE FROM fichiers WHERE id=?", id); }
  /* ---- journal, corbeille, sauvegarde ---- */
  journal(n) { return this.tous("SELECT n, quand, page, cle, action, resume, avant IS NOT NULL a FROM journal ORDER BY n DESC LIMIT ?", Math.min(500, n || 200)); }
  annuler(n) {                                                                                    // remet l'état d'avant ce changement
    const j = this.un("SELECT * FROM journal WHERE n=?", n); if (!j) return "Changement introuvable.";
    if (j.cle.startsWith("bloc:")) {
      const id = j.cle.slice(5);
      if (j.avant) this.bloc(j.page, { ...json(j.avant), id }, "retour à la version précédente");
      else this.blocCorbeille(id);
      return "";
    }
    if (/^(actus|brouillons):/.test(j.cle)) { const [col, id] = j.cle.split(":"); if (j.avant) this.actuEcrire(col, id, json(j.avant)); else this.actuCorbeille(col, id); return ""; }
    if (j.cle.startsWith("fichier:")) { this.restaurer("fichier", j.cle.slice(8)); return ""; }
    this.surcharge(j.page, j.cle, j.avant ? json(j.avant) : null, "retour à la version précédente"); return "";
  }
  corbeille() {
    return {
      blocs: this.tous("SELECT id, page, donnees, supprime FROM blocs WHERE supprime IS NOT NULL ORDER BY supprime DESC").map(r => ({ id: r.id, page: r.page, titre: json(r.donnees)?.titre || "(bloc sans titre)", supprime: r.supprime })),
      fichiers: this.tous("SELECT id, nom, type, taille, supprime FROM fichiers WHERE supprime IS NOT NULL ORDER BY supprime DESC"),
      actus: this.tous("SELECT col, id, donnees, supprime FROM actus WHERE supprime IS NOT NULL ORDER BY supprime DESC").map(r => ({ col: r.col, id: r.id, titre: json(r.donnees)?.titre || "", supprime: r.supprime })),
      masques: this.tous("SELECT page, cle, valeur, maj FROM surcharges").filter(r => json(r.valeur)?.masque).map(r => ({ page: r.page, cle: r.cle, nom: json(r.valeur).nom || "", maj: r.maj })),
      jours: CORBEILLE_JOURS,
    };
  }
  restaurer(type, id, col) {
    if (type === "bloc") { const b = this.un("SELECT page, donnees FROM blocs WHERE id=?", id); if (b) { this.sql.exec("UPDATE blocs SET supprime=NULL WHERE id=?", id); this.noter(b.page, "bloc:" + id, "bloc restaure", null, b.donnees, json(b.donnees)?.titre); } }
    if (type === "fichier") { this.sql.exec("UPDATE fichiers SET supprime=NULL WHERE id=?", id); this.noter("medias", "fichier:" + id, "fichier restaure", null, null, this.un("SELECT nom FROM fichiers WHERE id=?", id)?.nom); }
    if (type === "actu") { const a = this.un("SELECT donnees FROM actus WHERE col=? AND id=?", col, id); if (a) { this.sql.exec("UPDATE actus SET supprime=NULL WHERE col=? AND id=?", col, id); this.noter("accueil", col + ":" + id, "actualite restauree", null, a.donnees, json(a.donnees)?.titre); } }
  }
  effacer(type, id, col) {
    if (type === "bloc") this.sql.exec("DELETE FROM blocs WHERE id=? AND supprime IS NOT NULL", id);
    if (type === "fichier") { if (this.un("SELECT 1 x FROM fichiers WHERE id=? AND supprime IS NOT NULL", id)) this.effacerFichier(id); }
    if (type === "actu") this.sql.exec("DELETE FROM actus WHERE col=? AND id=? AND supprime IS NOT NULL", col, id);
    this.noter("corbeille", type + ":" + id, "efface definitivement", null, null, "");
  }
  sauvegarde() {
    return { format: "apsa-contenu-1", date: new Date().toISOString(),
      surcharges: this.tous("SELECT page, cle, valeur FROM surcharges").map(r => ({ page: r.page, cle: r.cle, valeur: json(r.valeur) })),
      blocs: this.tous("SELECT id, page, donnees FROM blocs WHERE supprime IS NULL").map(r => ({ id: r.id, page: r.page, ...json(r.donnees) })),
      actus: this.tous("SELECT col, id, donnees FROM actus WHERE supprime IS NULL").map(r => ({ col: r.col, id: r.id, ...json(r.donnees) })) };
  }
  importer(s) {                                                                                   // remplace textes, blocs et actualités ; l'ancien état part dans la corbeille ou le journal
    const t = Date.now();
    for (const r of this.tous("SELECT page, cle, valeur FROM surcharges")) this.noter(r.page, r.cle, "remplace par sauvegarde", r.valeur, null, "");
    this.sql.exec("DELETE FROM surcharges"); this.sql.exec("UPDATE blocs SET supprime=? WHERE supprime IS NULL", t); this.sql.exec("UPDATE actus SET supprime=? WHERE supprime IS NULL", t);
    for (const r of s.surcharges || []) { const p = pagePropre(r.page), c = clePropre(r.cle); if (p && c && r.valeur) this.sql.exec("INSERT INTO surcharges VALUES(?,?,?,?) ON CONFLICT(page,cle) DO UPDATE SET valeur=excluded.valeur", p, c, JSON.stringify(r.valeur), t); }
    for (const b of s.blocs || []) { const p = pagePropre(b.page); if (p) this.bloc(p, { ...b, page: undefined }, "sauvegarde réimportée"); }
    for (const a of s.actus || []) { if (["actus", "brouillons"].includes(a.col) && idPropre(a.id)) { const d = { ...a }; delete d.col; delete d.id; this.actuEcrire(a.col, a.id, d); } }
    this.noter("tout", "sauvegarde", "sauvegarde reimportee", null, null, s.date || "");
  }
}

/* ---------- Programme du Worker ---------- */
const rep = (o, s = 200, cache = "no-store") => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": cache, "X-Content-Type-Options": "nosniff" } });
const valide = v => v == null || (typeof v === "object" && !Array.isArray(v) && JSON.stringify(v).length <= 40000);
async function corps(req, max = 120000) { const t = await req.text(); if (t.length > max) return null; return json(t); }

async function servirFichier(req, obj, id) {
  const f = await obj.fichierInfo(id); if (!f) return new Response("Fichier introuvable.", { status: 404, headers: { "Cache-Control": "no-store" } });
  const H = { "Content-Type": f.type, "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", ETag: `"${id}"`, "Content-Security-Policy": "sandbox; default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'", "Cross-Origin-Resource-Policy": "same-origin" };
  if (f.famille === "fichier") H["Content-Disposition"] = (f.type === "application/pdf" ? "inline" : "attachment") + `; filename*=UTF-8''${encodeURIComponent(f.nom)}`;
  if (req.headers.get("if-none-match") === H.ETag) return new Response(null, { status: 304, headers: H });
  let debut = 0, fin = f.taille - 1, statut = 200;
  const r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
  if (r && (r[1] || r[2])) {
    if (r[1]) { debut = +r[1]; if (r[2]) fin = Math.min(+r[2], f.taille - 1); } else debut = Math.max(0, f.taille - +r[2]);
    if (debut > fin || debut >= f.taille) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${f.taille}` } });
    statut = 206; H["Content-Range"] = `bytes ${debut}-${fin}/${f.taille}`;
  }
  H["Content-Length"] = String(fin - debut + 1);
  if (req.method === "HEAD") return new Response(null, { status: statut, headers: H });
  let n = Math.floor(debut / PART); const nFin = Math.floor(fin / PART);
  const flux = new ReadableStream({
    async pull(c) {
      if (n > nFin) { c.close(); return; }
      const d = await obj.part(id, n); if (!d) { c.error(new Error("morceau manquant")); return; }
      const u = new Uint8Array(d), a = n === Math.floor(debut / PART) ? debut - n * PART : 0, b = n === nFin ? fin - n * PART + 1 : u.length;
      c.enqueue(u.subarray(a, b)); n++;
    },
  });
  return new Response(flux, { status: statut, headers: H });
}

/* Répond aux adresses /api/contenu/… et /_blob/… ; renvoie null pour les autres. refus(req) : null si le mot de passe administrateur est bon. */
export async function routeContenu(req, env, url, refus) {
  const mb = /^\/_blob\/([A-Za-z0-9_-]{6,64})$/.exec(url.pathname);
  const m = /^(?:\/[\w-]+)?\/api\/contenu\/([a-z]+)(?:\/([^/]+))?(?:\/([^/]+))?(?:\/([a-z]+))?\/?$/.exec(url.pathname);
  if (!mb && !m) return null;
  const obj = env.CONTENU.get(env.CONTENU.idFromName("apsa"));
  if (mb) return (req.method === "GET" || req.method === "HEAD") ? servirFichier(req, obj, mb[1]) : rep({ erreur: "Introuvable." }, 405);
  const [, quoi, a1, a2, a3] = m, M = req.method;
  if (quoi === "page" && M === "GET") { const p = pagePropre(url.searchParams.get("p")); return p ? rep(await obj.page(p), 200, "public, max-age=15") : rep({ erreur: "Page inconnue." }, 400); }
  if (quoi === "actus" && M === "GET" && url.searchParams.get("col") !== "brouillons") return rep(await obj.actus("actus"), 200, "no-cache");
  /* Tout le reste demande le mot de passe administrateur. */
  const non = await refus(req); if (non) return non;
  if (M !== "GET" && M !== "HEAD") { const o = req.headers.get("origin"); if (o && o !== url.origin) return rep({ erreur: "Demande non autorisée." }, 403); }
  await obj.menage();
  switch (quoi) {
    case "verifier": return rep({ ok: true });
    case "actus": {
      if (M === "GET") return rep(await obj.actus("brouillons"));
      const col = a1, id = a2; if (!["actus", "brouillons"].includes(col) || !idPropre(id)) return rep({ erreur: "Actualité inconnue." }, 400);
      if (M === "DELETE") { await obj.actuCorbeille(col, id); return rep({ ok: true }); }
      if (M === "PUT") { const d = await corps(req, 60000); if (!d || typeof d !== "object" || !d.titre) return rep({ erreur: "Actualité incomplète." }, 400); await obj.actuEcrire(col, id, d); return rep({ ok: true }); }
      break;
    }
    case "surcharge": if (M === "PUT") {
      const b = await corps(req), p = pagePropre(b?.page), c = clePropre(b?.cle);
      if (!p || !c || !valide(b.valeur)) return rep({ erreur: "Changement non valide." }, 400);
      await obj.surcharge(p, c, b.valeur ?? null, b.resume); return rep({ ok: true });
    } break;
    case "bloc":
      if (M === "PUT") { const b = await corps(req), p = pagePropre(b?.page); if (!p || !b.bloc || typeof b.bloc !== "object" || JSON.stringify(b.bloc).length > 60000) return rep({ erreur: "Bloc non valide." }, 400); return rep({ id: await obj.bloc(p, b.bloc, b.resume) }); }
      if (M === "DELETE" && idPropre(a1)) return rep({ ok: await obj.blocCorbeille(a1) });
      break;
    case "fichiers":
      if (M === "GET" && !a1) return rep({ fichiers: await obj.fichiers() });
      if (M === "POST" && !a1) { const b = await corps(req, 2000), t = Number(b?.taille); if (!(t > 0 && t <= MAX_FICHIER)) return rep({ erreur: "Fichier vide ou trop lourd (80 Mo au plus)." }, 400); const r = await obj.fichierDebut(b.nom, t); return r ? rep(r) : rep({ erreur: "La médiathèque est pleine : videz la corbeille." }, 507); }
      if (M === "PUT" && idPropre(a1) && /^\d{1,4}$/.test(a2 || "")) { const d = await req.arrayBuffer(); if (d.byteLength > PART) return rep({ erreur: "Morceau trop lourd." }, 413); const e = await obj.fichierPart(a1, +a2, d); return e ? rep({ erreur: e }, 400) : rep({ ok: true }); }
      if (M === "POST" && idPropre(a1) && a2 === "fin") { const r = await obj.fichierFin(a1); return rep(r, r.erreur ? 400 : 200); }
      if (M === "DELETE" && idPropre(a1)) { await obj.fichierCorbeille(a1); return rep({ ok: true }); }
      break;
    case "journal":
      if (M === "GET" && !a1) return rep({ journal: await obj.journal(+url.searchParams.get("n") || 200) });
      if (M === "POST" && /^\d+$/.test(a1 || "") && a2 === "annuler") { const e = await obj.annuler(+a1); return e ? rep({ erreur: e }, 404) : rep({ ok: true }); }
      break;
    case "corbeille": if (M === "GET") return rep(await obj.corbeille()); break;
    case "restaurer": case "effacer": if (M === "POST") {
      const b = await corps(req, 2000); if (!b || !["bloc", "fichier", "actu"].includes(b.type) || !idPropre(b.id)) return rep({ erreur: "Élément inconnu." }, 400);
      await (quoi === "restaurer" ? obj.restaurer(b.type, b.id, b.col) : obj.effacer(b.type, b.id, b.col)); return rep({ ok: true });
    } break;
    case "sauvegarde":
      if (M === "GET") return new Response(JSON.stringify(await obj.sauvegarde(), null, 1), { headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="contenu-site-apsa-${new Date().toISOString().slice(0, 10)}.json"`, "Cache-Control": "no-store" } });
      if (M === "POST") { const s = await corps(req, 5e6); if (!s || s.format !== "apsa-contenu-1") return rep({ erreur: "Ce fichier n’est pas une sauvegarde du contenu du site APSA." }, 400); await obj.importer(s); return rep({ ok: true }); }
      break;
  }
  return rep({ erreur: "Introuvable." }, 404);
}
