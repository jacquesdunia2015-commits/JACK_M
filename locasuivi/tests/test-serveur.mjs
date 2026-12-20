// Teste le serveur des annonces (src/worker.js) avec une fausse base D1 (SQLite de Node) et un faux R2.
// Lancer : node tests/test-serveur.mjs
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { DatabaseSync } from "node:sqlite"; import { fileURLToPath } from "node:url";
const ici = path.dirname(fileURLToPath(import.meta.url));
let ok = 0, ko = 0; const verifier = (c, m) => { if (c) ok++; else { ko++; console.log("ÉCHEC :", m); } };

/* Clé de test : remplace la clé APSA dans une copie du serveur. */
const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const pub = await crypto.subtle.exportKey("jwk", k.publicKey);
let src = fs.readFileSync(path.join(ici, "..", "src", "worker.js"), "utf8").replace(/const CLE_PUBLIQUE = \{[^}]+\};/, `const CLE_PUBLIQUE = ${JSON.stringify({ kty: "EC", crv: "P-256", x: pub.x, y: pub.y })};`);
const fichier = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "ls-")), "worker.mjs"); fs.writeFileSync(fichier, src);
let worker;
const b64u = u => Buffer.from(u).toString("base64url");
async function code(p) { const t = b64u(new TextEncoder().encode(JSON.stringify(Object.assign({ v: 1, a: "LS" }, p)))); const s = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k.privateKey, new TextEncoder().encode(t)); return `LS1.${t}.${b64u(new Uint8Array(s))}`; }

/* Fausse D1 */
function fauxD1() {
  const db = new DatabaseSync(":memory:");
  const conv = v => v instanceof ArrayBuffer ? new Uint8Array(v) : typeof v === "boolean" ? (v ? 1 : 0) : v === undefined ? null : v;
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a.map(conv)),
    first: async () => { const r = db.prepare(sql).get(...args); return r === undefined ? null : Object.assign({}, r); },
    all: async () => ({ results: db.prepare(sql).all(...args).map(r => Object.assign({}, r)) }),
    run: async () => { db.prepare(sql).run(...args); return { success: true }; },
    _exec() { const p = db.prepare(sql); return /^\s*(SELECT|WITH)/i.test(sql) ? { results: p.all(...args) } : (p.run(...args), { success: true }); },
  });
  return { prepare: s => stmt(s), batch: async l => { db.exec("BEGIN"); try { const r = l.map(x => x._exec()); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; } }, _db: db };
}
/* Faux R2 */
function fauxR2() {
  const o = new Map(), mp = new Map();
  const corps = b => new Response(b).body;
  return {
    _o: o,
    put: async (k, v) => { o.set(k, new Uint8Array(v)); return {}; },
    head: async k => o.has(k) ? { size: o.get(k).length } : null,
    get: async (k, opt) => { if (!o.has(k)) return null; let v = o.get(k); if (opt?.range) v = v.slice(opt.range.offset, opt.range.offset + opt.range.length); return { body: corps(v) }; },
    delete: async k => { o.delete(k); },
    createMultipartUpload: async k => { const id = "u" + Math.random(); mp.set(id, { k, p: new Map() }); return { uploadId: id }; },
    resumeMultipartUpload: (k, id) => ({
      uploadPart: async (n, v) => { mp.get(id).p.set(n, new Uint8Array(v)); return { etag: "e" + n, partNumber: n }; },
      complete: async parts => { const m = mp.get(id), bouts = parts.map(p => m.p.get(p.partNumber)), t = bouts.reduce((s, b) => s + b.length, 0), out = new Uint8Array(t); let pos = 0; bouts.forEach(b => { out.set(b, pos); pos += b.length; }); o.set(k, out); mp.delete(id); return {}; },
      abort: async () => { mp.delete(id); },
    }),
  };
}

async function scenario(avecR2) {
  worker = (await import(fichier + "?r=" + avecR2)).default; // nouvelle instance du serveur
  const env = { DB: fauxD1(), CODE_INSTALLATION: "code-test-123", ASSETS: { fetch: async () => new Response("page", { status: 200 }) } };
  if (avecR2) env.MEDIAS = fauxR2();
  const nom = avecR2 ? "[R2] " : "[D1] ";
  const client = () => {
    let cookie = "";
    return async (methode, chemin, corps, opts = {}) => {
      const h = { "X-LocaSuivi": "1" }; if (cookie) h.Cookie = cookie;
      let body; if (corps instanceof Uint8Array) body = corps; else if (corps !== undefined) { body = JSON.stringify(corps); h["Content-Type"] = "application/json"; }
      Object.assign(h, opts.headers || {});
      const r = await worker.fetch(new Request("https://locasuivi.test" + chemin, { method: methode, headers: h, body }), env);
      const sc = r.headers.get("Set-Cookie"); if (sc) cookie = sc.split(";")[0].endsWith("=") ? "" : sc.split(";")[0];
      const type = r.headers.get("Content-Type") || ""; const d = type.includes("json") ? await r.json() : new Uint8Array(await r.arrayBuffer());
      return { s: r.status, d, h: r.headers };
    };
  };
  const admin = client(), bail = client(), loc = client(), loc2 = client(), anon = client();
  let r = await anon("GET", "/"); verifier(r.s === 200, nom + "page servie");
  r = await anon("GET", "/api/etat"); verifier(r.s === 200 && r.d.installe === false && r.d.moi === null, nom + "état avant installation");
  r = await anon("POST", "/api/installer", { code: "faux", ident: "jacques", nom: "Jacques", mdp: "Motdepasse1!" }); verifier(r.s === 401, nom + "mauvais code d'installation refusé");
  r = await admin("POST", "/api/installer", { code: "code-test-123", ident: "jacques", nom: "Jacques Mukaki", mdp: "faible" }); verifier(r.s === 400, nom + "mot de passe faible refusé");
  r = await admin("POST", "/api/installer", { code: "code-test-123", ident: "Jacques", nom: "Jacques Mukaki", mdp: "Motdepasse1!" }); verifier(r.s === 200 && r.d.moi.role === "admin", nom + "administrateur installé");
  r = await anon("POST", "/api/installer", { code: "code-test-123", ident: "autre", nom: "X", mdp: "Motdepasse1!" }); verifier(r.s === 400, nom + "deuxième installation refusée");
  r = await anon("POST", "/api/inscription", { role: "bailleur", nom: "Maison Kivu", ident: "kivu", mdp: "Motdepasse1!" }); verifier(r.s === 400, nom + "inscription sans consentement refusée");
  r = await bail("POST", "/api/inscription", { role: "bailleur", nom: "Maison Kivu", ident: "kivu", mdp: "Motdepasse1!", tel: "+243990000001", consentement: true }); verifier(r.s === 200 && r.d.moi.abonnement.type === "essai", nom + "bailleur inscrit, essai 30 jours");
  r = await anon("POST", "/api/inscription", { role: "locataire", nom: "X", ident: "KIVU", mdp: "Motdepasse1!", consentement: true }); verifier(r.s === 400, nom + "nom d'utilisateur déjà pris");
  r = await loc("POST", "/api/inscription", { role: "locataire", nom: "Amani Bisimwa", ident: "amani", mdp: "Motdepasse2#", consentement: true }); verifier(r.s === 200 && r.d.moi.role === "locataire", nom + "locataire inscrit");
  r = await anon("POST", "/api/connexion", { ident: "amani", mdp: "mauvais" }); verifier(r.s === 401, nom + "mauvais mot de passe refusé");
  r = await loc2("POST", "/api/connexion", { ident: "AMANI", mdp: "Motdepasse2#" }); verifier(r.s === 200, nom + "connexion (deuxième appareil)");
  r = await anon("POST", "/api/annonces", {}); verifier(r.s === 401, nom + "annonce sans connexion refusée");
  r = await worker.fetch(new Request("https://locasuivi.test/api/annonces", { method: "POST", body: "{}" }), env); verifier(r.status === 403, nom + "requête sans en-tête X-LocaSuivi refusée");
  r = await loc("POST", "/api/annonces", { consentement: true }); verifier(r.s === 403, nom + "locataire ne peut pas déposer d'annonce");
  const annonce = { titre: "Maison 3 chambres à Himbi", consentement: true, contact: { nom: "Maison Kivu", tel: "+243990000001", whatsapp: "+243990000001", adresse: { ville: "Goma" } }, bien: { type: "Maison", chambres: "3", loyer: "250", devise: "USD", pays: "RDC", province: "Nord-Kivu", ville: "Goma", commune: "Goma", quartier: "Himbi", avenue: "Av. du Lac", numAvenue: "12", numMaison: "4", description: "Belle maison" } };
  r = await bail("POST", "/api/annonces", Object.assign({}, annonce, { bien: Object.assign({}, annonce.bien, { loyer: "" }) })); verifier(r.s === 400, nom + "annonce sans loyer refusée");
  r = await bail("POST", "/api/annonces", annonce); verifier(r.s === 200 && r.d.statut === "attente", nom + "annonce déposée (en attente)"); const aid = r.d.id;
  /* Photo */
  const photo = new Uint8Array(3000).map((_, i) => i % 251);
  r = await bail("POST", `/api/annonces/${aid}/medias`, { type: "application/pdf", taille: 100 }); verifier(r.s === 400, nom + "type de fichier refusé");
  r = await bail("POST", `/api/annonces/${aid}/medias`, { type: "image/jpeg", taille: 6 * 1048576 }); verifier(r.s === 413, nom + "photo trop lourde refusée");
  r = await loc("POST", `/api/annonces/${aid}/medias`, { type: "image/jpeg", taille: 3000 }); verifier(r.s === 403, nom + "locataire ne peut pas ajouter de photo");
  r = await bail("POST", `/api/annonces/${aid}/medias`, { type: "image/jpeg", taille: photo.length, nom: "salon.jpg" }); verifier(r.s === 200 && r.d.parties === 1, nom + "photo annoncée"); const pid = r.d.id;
  r = await bail("PUT", `/api/medias/${pid}/parties/0`, photo.slice(0, 100)); verifier(r.s === 400, nom + "partie incomplète refusée");
  r = await bail("PUT", `/api/medias/${pid}/parties/0`, photo); verifier(r.s === 200, nom + "photo envoyée");
  r = await bail("POST", `/api/medias/${pid}/terminer`, {}); verifier(r.s === 200, nom + "photo terminée");
  /* Vidéo de plus de 6 Mio (plusieurs parties) */
  const taille = 6 * 1048576 + 5000, video = new Uint8Array(taille); for (let i = 0; i < taille; i += 997) video[i] = i % 256;
  r = await bail("POST", `/api/annonces/${aid}/medias`, { type: "video/mp4", taille, nom: "visite.mp4" }); verifier(r.s === 200 && r.d.parties === 2, nom + "vidéo annoncée en 2 parties"); const vid = r.d.id, P = r.d.partie;
  r = await bail("POST", `/api/medias/${vid}/terminer`, {}); verifier(r.s === 400, nom + "vidéo incomplète refusée");
  r = await bail("PUT", `/api/medias/${vid}/parties/1`, video.slice(P)); r = await bail("PUT", `/api/medias/${vid}/parties/0`, video.slice(0, P)); verifier(r.s === 200, nom + "parties de la vidéo envoyées");
  r = await bail("POST", `/api/medias/${vid}/terminer`, {}); verifier(r.s === 200, nom + "vidéo terminée");
  r = await bail("GET", `/api/medias/${vid}`); verifier(r.s === 200 && r.d.length === taille && r.d[997] === video[997] && r.d[taille - 1] === video[taille - 1], nom + "vidéo relue entière");
  r = await bail("GET", `/api/medias/${vid}`, undefined, { headers: { Range: `bytes=${P - 10}-${P + 9}` } }); verifier(r.s === 206 && r.d.length === 20 && Buffer.from(r.d).equals(Buffer.from(video.slice(P - 10, P + 10))), nom + "lecture d'un passage de la vidéo (206)");
  /* Avant publication, le locataire ne voit rien */
  r = await loc("GET", "/api/annonces"); verifier(r.s === 200 && r.d.annonces.length === 0, nom + "annonce en attente invisible au locataire");
  r = await loc("GET", `/api/medias/${pid}`); verifier(r.s === 404, nom + "photo en attente invisible au locataire");
  r = await bail("POST", `/api/admin/annonces/${aid}`, { statut: "publiee" }); verifier(r.s === 403, nom + "bailleur ne peut pas publier");
  r = await admin("GET", "/api/admin/annonces?statut=attente"); verifier(r.s === 200 && r.d.annonces.length === 1 && r.d.annonces[0].contact.tel === "+243990000001" && r.d.annonces[0].bailleur.ident === "kivu", nom + "admin voit l'annonce et le contact du bailleur");
  r = await admin("POST", `/api/admin/annonces/${aid}`, { statut: "publiee", note: "Vérifiée" }); verifier(r.s === 200, nom + "admin publie");
  r = await loc("GET", "/api/annonces"); const vue = r.d.annonces?.[0];
  verifier(r.s === 200 && vue && vue.bien.quartier === "Himbi" && vue.medias.length === 2, nom + "locataire voit l'annonce publiée");
  const texteVue = JSON.stringify(vue || {}); verifier(!texteVue.includes("+243990000001") && !texteVue.includes("Av. du Lac") && !("contact" in (vue || {})) && !vue?.bien?.numMaison, nom + "locataire ne voit ni contact ni adresse exacte du bailleur");
  r = await loc("GET", `/api/medias/${pid}`); verifier(r.s === 200 && r.d.length === photo.length && r.h.get("Content-Security-Policy").includes("sandbox"), nom + "locataire voit la photo");
  /* Demande de contact */
  const dem = { nom: "Amani Bisimwa", tel: "+243970000002", whatsapp: "+243970000002", email: "amani@example.test", adresse: { pays: "RDC", province: "Sud-Kivu", ville: "Bukavu", avenue: "Av. X" }, jours: ["lundi", "mercredi"], heures: "9h-17h", consentement: true };
  r = await loc("POST", `/api/annonces/${aid}/demande`, Object.assign({}, dem, { jours: [] })); verifier(r.s === 400, nom + "demande sans jour refusée");
  r = await bail("POST", `/api/annonces/${aid}/demande`, dem); verifier(r.s === 403, nom + "bailleur ne peut pas faire de demande");
  r = await loc("POST", `/api/annonces/${aid}/demande`, dem); verifier(r.s === 200 && r.d.statut === "nouvelle", nom + "demande envoyée"); const did = r.d.id;
  r = await loc("POST", `/api/annonces/${aid}/demande`, dem); verifier(r.s === 400, nom + "deuxième demande pour la même maison refusée");
  r = await bail("GET", "/api/annonces"); verifier(!JSON.stringify(r.d).includes("+243970000002") && !JSON.stringify(r.d).includes("Amani"), nom + "bailleur ne voit pas le contact du locataire");
  r = await admin("GET", "/api/admin/demandes"); const d0 = r.d.demandes?.[0];
  verifier(r.s === 200 && d0 && d0.locataire.tel === "+243970000002" && d0.annonce.contact.tel === "+243990000001", nom + "admin voit les deux contacts pour la mise en relation");
  r = await admin("POST", `/api/admin/demandes/${did}`, { statut: "mis_en_contact" }); verifier(r.s === 200, nom + "admin note la mise en contact");
  r = await loc("GET", "/api/mes-demandes"); verifier(r.d.demandes?.[0]?.statut === "mis_en_contact", nom + "locataire voit l'état de sa demande");
  /* Abonnements par code */
  const fin = new Date(Date.now() + 200 * 864e5).toISOString().slice(0, 10);
  r = await loc("POST", "/api/abonnement/code", { code: await code({ c: "Amani Bisimwa", d: fin, f: "Locataire 2 $/mois" }) }); verifier(r.s === 400, nom + "code bailleur refusé au locataire");
  r = await loc("POST", "/api/abonnement/code", { code: await code({ c: "Autre Nom", d: fin, f: "Locataire", t: "L" }) }); verifier(r.s === 400, nom + "code au mauvais nom refusé");
  const faux = (await code({ c: "Amani Bisimwa", d: fin, t: "L" })).replace(/\.(.{10})(.)/, (x, a, b) => "." + a + (b === "A" ? "B" : "A"));
  r = await loc("POST", "/api/abonnement/code", { code: faux }); verifier(r.s === 400, nom + "code modifié refusé");
  r = await loc("POST", "/api/abonnement/code", { code: await code({ c: "amani  bisimwa", d: fin, f: "Locataire 2 $/mois", t: "L", e: "2026-12-20" }) }); verifier(r.s === 200 && r.d.moi.abonnement.type === "abonne" && r.d.moi.abonnement.fin === fin, nom + "code locataire accepté");
  r = await bail("POST", "/api/abonnement/code", { code: await code({ c: "Maison Kivu", d: fin, f: "Bailleur 3 $/mois" }) }); verifier(r.s === 200 && r.d.moi.abonnement.type === "abonne", nom + "code bailleur accepté");
  /* Historiques */
  r = await loc("GET", "/api/historique"); verifier(r.s === 200 && r.d.paiements.length === 1 && r.d.demandes.length === 1 && r.d.annonces.length === 0, nom + "historique du locataire (paiement + demande)");
  r = await bail("GET", "/api/historique"); verifier(r.s === 200 && r.d.paiements.length === 1 && r.d.annonces.length === 1 && r.d.annonces[0].statut === "publiee", nom + "historique du bailleur (paiement + annonce)");
  r = await admin("GET", "/api/admin/comptes"); const lid = r.d.comptes?.find(x => x.ident === "amani")?.id; verifier(r.s === 200 && r.d.comptes.length === 3 && lid, nom + "admin voit les comptes");
  r = await admin("POST", `/api/admin/comptes/${lid}`, { abonneJusqua: "2027-12-31", formule: "Locataire", montant: "24 $", transaction: "AM123" }); verifier(r.s === 200 && r.d.abonnement.fin === "2027-12-31", nom + "admin règle l'abonnement à la main");
  r = await admin("GET", "/api/admin/paiements"); verifier(r.s === 200 && r.d.paiements.length === 3 && r.d.paiements[0].transaction === "AM123", nom + "admin voit tous les paiements");
  /* Fin d'essai : lecture refusée (abonnement expiré) */
  env.DB._db.prepare("UPDATE comptes SET cree = ?, data = json_remove(data, '$.abonneJusqua') WHERE ident = 'amani'").run(Date.now() - 40 * 864e5);
  r = await loc("GET", "/api/annonces"); verifier(r.s === 402, nom + "après l'essai sans abonnement : annonces fermées");
  /* Blocage et suppression */
  r = await admin("POST", `/api/admin/comptes/${lid}`, { bloque: true }); r = await loc2("GET", "/api/etat"); verifier(r.d.moi === null, nom + "compte bloqué déconnecté");
  r = await bail("POST", "/api/mot-de-passe", { ancien: "Motdepasse1!", nouveau: "Nouveau2026$" }); verifier(r.s === 200, nom + "mot de passe changé");
  r = await anon("POST", "/api/connexion", { ident: "kivu", mdp: "Nouveau2026$" }); verifier(r.s === 200, nom + "connexion avec le nouveau mot de passe");
  r = await bail("DELETE", `/api/medias/${vid}`); verifier(r.s === 200, nom + "vidéo supprimée");
  if (avecR2) verifier(!env.MEDIAS._o.has("medias/" + vid), nom + "fichier retiré de R2");
  r = await bail("POST", "/api/compte/supprimer", { mdp: "Nouveau2026$" }); verifier(r.s === 200, nom + "compte bailleur supprimé");
  r = await admin("GET", "/api/admin/annonces"); verifier(r.d.annonces.length === 0, nom + "ses annonces sont supprimées");
  verifier(env.DB._db.prepare("SELECT COUNT(*) AS n FROM morceaux").get().n === 0 && env.DB._db.prepare("SELECT COUNT(*) AS n FROM demandes").get().n === 0, nom + "aucun fichier ni demande ne reste");
  /* Limite d'essais */
  for (let i = 0; i < 10; i++) await anon("POST", "/api/connexion", { ident: "jacques", mdp: "x" });
  r = await anon("POST", "/api/connexion", { ident: "jacques", mdp: "Motdepasse1!" }); verifier(r.s === 429, nom + "trop d'essais : connexion bloquée 15 minutes");
}
await scenario(false); await scenario(true);
console.log(`Serveur : ${ok} vérifications réussies, ${ko} échec(s).`); process.exit(ko ? 1 : 0);
