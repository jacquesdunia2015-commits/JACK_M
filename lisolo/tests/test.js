// Tests du serveur Lisolo (wrangler dev local, voir tests/README dans le README principal).
// Usage : node tests/test.js  (le serveur local doit tourner sur 127.0.0.1:8787, avec ADMIN_CODE et TWILIO_* de test)
const WebSocket = require("ws");
const crypto = require("crypto");
const B = "http://127.0.0.1:8787/api/";
let ok = 0, ko = 0;
const verif = (c, m) => { if (c) ok++; else { ko++; console.log("ÉCHEC:", m); } };
const pause = ms => new Promise(r => setTimeout(r, ms));
function acteur() {
  let cookie = "";
  const f = async (chemin, corps, opts = {}) => {
    const h = {}; if (cookie) h.Cookie = cookie;
    if (corps !== undefined) { h["Content-Type"] = "application/json"; if (!opts.sansEntete) h["X-Lisolo"] = "1"; }
    const r = await fetch(B + chemin, { method: corps !== undefined ? "POST" : "GET", headers: h, body: corps !== undefined ? JSON.stringify(corps) : undefined });
    const sc = r.headers.get("set-cookie"); if (sc) cookie = sc.split(";")[0].endsWith("=") ? "" : sc.split(";")[0];
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { }
    return { s: r.status, j, t };
  };
  f.cookie = () => cookie;
  return f;
}
function prise(a) {
  return new Promise((res, rej) => {
    const ws = new WebSocket("ws://127.0.0.1:8787/api/ws", { headers: { Cookie: a.cookie() } });
    const recus = []; ws.recus = recus;
    ws.on("message", d => recus.push(JSON.parse(d.toString())));
    ws.attendre = async (t, ms = 3000) => { const fin = Date.now() + ms; while (Date.now() < fin) { const i = recus.findIndex(m => m.t === t); if (i >= 0) return recus.splice(i, 1)[0]; await pause(50); } return null; };
    ws.envoi = m => ws.send(JSON.stringify(m));
    ws.on("open", () => res(ws)); ws.on("error", rej);
  });
}
(async () => {
  const u = Date.now().toString(36);
  const anon = acteur(), admin = acteur(), ana = acteur(), ben = acteur();
  let r = await anon("public"); verif(r.s === 200 && r.j.prix.mois === 2 && r.j.fournisseur.actif === false, "public");
  r = await anon("moi"); verif(r.s === 401, "moi sans session");
  r = await anon("inscription", { nom: "X", email: "x@y.z", mdp: "abc" }, { sansEntete: true }); verif(r.s === 403, "POST sans entête refusé");
  r = await anon("inscription", { nom: "Ana", email: "ana" + u + "@test.cd", mdp: "court" }); verif(r.s === 400, "mot de passe court refusé");
  r = await admin("inscription", { nom: "Admin", email: "adm" + u + "@test.cd", mdp: "motdepasse1", codeAdmin: "faux" }); verif(r.s === 401, "code admin faux refusé");
  r = await admin("inscription", { nom: "Jacques APSA", email: "adm" + u + "@test.cd", mdp: "motdepasse1", codeAdmin: "code-admin-test-123" }); verif(r.s === 200 && r.j.moi.role === "admin", "admin créé " + r.t);
  r = await ana("inscription", { nom: "Ana Kahindo", email: "ana" + u + "@test.cd", mdp: "motdepasse1" }); verif(r.s === 200 && /^\d{8}$/.test(r.j.moi.numero) && r.j.moi.abo.essai && r.j.moi.abo.joursRestants === 30, "inscription Ana " + r.t);
  const numAna = r.j.moi.numero, idAna = r.j.moi.id;
  r = await ben("inscription", { nom: "Ben Mugisho", email: "ben" + u + "@test.cd", mdp: "motdepasse1" }); const numBen = r.j.moi.numero, idBen = r.j.moi.id;
  r = await anon("inscription", { nom: "Ana2", email: "ana" + u + "@test.cd", mdp: "motdepasse1" }); verif(r.s === 400, "e-mail en double refusé");
  r = await acteur()("connexion", { email: "ana" + u + "@test.cd", mdp: "mauvais1" }); verif(r.s === 401, "mauvais mot de passe");
  r = await ana("annuaire?numero=" + numBen); verif(r.j.trouve && r.j.nom === "Ben Mugisho", "annuaire");
  r = await ana("ice"); verif(r.s === 200 && r.j.iceServers[0].urls[0].startsWith("stun:"), "ice");

  // Appel Ana -> Ben (signalisation)
  const wa = await prise(ana), wb = await prise(ben);
  const id = "t" + u + "abc";
  wa.envoi({ t: "appel", id, vers: numBen, offre: { type: "offer", sdp: "v=0 fausse" } });
  let m = await wb.attendre("appel"); verif(m && m.de.numero === numAna && m.offre.sdp === "v=0 fausse", "Ben reçoit l'appel");
  m = await wa.attendre("sonne"); verif(m && !m.horsLigne, "Ana entend sonner");
  wb.envoi({ t: "ice", id, candidat: { candidate: "c1" } }); m = await wa.attendre("ice"); verif(m && m.candidat.candidate === "c1", "ICE relayé");
  const wb2 = await prise(ben);   // deuxième appareil de Ben : reçoit l'appel en attente
  m = await wb2.attendre("appel"); verif(m && m.id === id, "2e appareil reçoit l'appel en attente");
  wb.envoi({ t: "reponse", id, reponse: { type: "answer", sdp: "v=0 rep" } });
  m = await wa.attendre("reponse"); verif(m && m.reponse.sdp === "v=0 rep", "Ana reçoit la réponse");
  m = await wb2.attendre("pris_ailleurs"); verif(!!m, "2e appareil arrête de sonner");
  await pause(1100);
  wa.envoi({ t: "raccrocher", id }); m = await wb.attendre("raccrocher"); verif(!!m, "raccrocher relayé");
  await pause(300);
  r = await ana("appels"); verif(r.j.appels[0].statut === "termine" && r.j.appels[0].duree >= 1 && r.j.appels[0].sens === "sortant", "historique Ana " + JSON.stringify(r.j.appels[0]));
  r = await ben("appels"); verif(r.j.appels[0].sens === "entrant" && r.j.appels[0].numero === numAna, "historique Ben");
  // Appel manqué, numéro inconnu, soi-même
  const id2 = "t" + u + "def"; wa.envoi({ t: "appel", id: id2, vers: numBen, offre: {} }); await wb.attendre("appel"); wa.envoi({ t: "annuler", id: id2 }); m = await wb.attendre("annuler"); verif(!!m, "annulation relayée");
  await pause(200); r = await ben("appels"); verif(r.j.appels[0].statut === "manque", "appel manqué");
  wa.envoi({ t: "appel", id: "t" + u + "ghi", vers: "99999999", offre: {} }); m = await wa.attendre("erreur"); verif(m && m.code === "inconnu", "numéro inconnu");
  wa.envoi({ t: "appel", id: "t" + u + "jkl", vers: numAna, offre: {} }); m = await wa.attendre("erreur"); verif(m && m.code === "soi", "soi-même");
  // Refus
  const id3 = "t" + u + "mno"; wa.envoi({ t: "appel", id: id3, vers: numBen, offre: {} }); await wb.attendre("appel"); wb.envoi({ t: "refuser", id: id3 }); m = await wa.attendre("refuser"); verif(!!m, "refus relayé");

  // Messages
  r = await ana("messages", { vers: numBen, texte: "Mbote Ben !" }); verif(r.s === 200, "message envoyé " + r.t);
  m = await wb.attendre("message"); verif(m && m.m.texte === "Mbote Ben !", "message poussé en direct");
  r = await ben("conversations"); verif(r.j.conversations[0].avec === numAna && r.j.conversations[0].nonLus === 1, "conversation Ben");
  r = await ben("messages?avec=" + numAna); verif(r.j.messages.length === 1 && !r.j.messages[0].sortant, "fil Ben");
  await ben("messages/lu", { avec: numAna }); r = await ben("conversations"); verif(r.j.conversations[0].nonLus === 0, "lu");
  r = await ana("messages", { vers: "12345678", texte: "x" }); verif(r.s === 404, "message à numéro inexistant");

  // Contacts et blocage
  r = await ben("contacts", { nom: "Ana", numero: numAna }); verif(r.j.contacts.length === 1, "contact ajouté");
  await ben("contacts/bloquer", { numero: numAna, bloque: true });
  const id4 = "t" + u + "pqr"; wa.envoi({ t: "appel", id: id4, vers: numBen, offre: {} }); m = await wa.attendre("erreur"); verif(m && m.code === "indisponible", "appel bloqué");
  verif(!(await wb.attendre("appel", 500)), "Ben ne sonne pas quand bloqué");
  await ana("messages", { vers: numBen, texte: "bloqué ?" }); verif(!(await wb.attendre("message", 500)), "message bloqué non livré");
  await ben("contacts/bloquer", { numero: numAna, bloque: false });

  // Abonnement : fin d'essai simulée par l'admin (-31 jours ne touche pas l'essai) -> on règle l'essai à 0 via réglages + nouveau compte
  await admin("admin/reglages", { essaiJours: 0 });
  const cam = acteur(); r = await cam("inscription", { nom: "Cam", email: "cam" + u + "@test.cd", mdp: "motdepasse1" }); verif(!r.j.moi.abo.ouvert, "essai à 0 jour = fermé");
  const wc = await prise(cam); wc.envoi({ t: "appel", id: "t" + u + "stu", vers: numBen, offre: {} }); m = await wc.attendre("erreur"); verif(m && m.code === "abonnement", "appel refusé sans abonnement");
  r = await cam("messages", { vers: numBen, texte: "x" }); verif(r.s === 402, "message refusé sans abonnement");
  r = await cam("abonnement/activer", { code: "LI1.abc.def" }); verif(r.s === 400, "faux code d'activation refusé");
  r = await admin("admin/comptes?q=cam" + u); const idCam = r.j.comptes[0].id;
  r = await admin("admin/abonnement", { id: idCam, jours: 31 }); verif(r.s === 200, "admin prolonge");
  r = await cam("moi"); verif(r.j.moi.abo.abonne && r.j.moi.abo.joursRestants >= 30, "Cam abonnée");
  await admin("admin/reglages", { essaiJours: 30 });
  r = await ana("admin/stats"); verif(r.s === 403, "stats interdites aux clients");

  // Solde, cadeaux
  r = await admin("admin/crediter", { id: idAna, montant: 10, motif: "Recharge Airtel Money" }); verif(r.s === 200, "crédit");
  r = await admin("admin/cadeaux", { code: "BIENVENUE" + u.toUpperCase(), montant: 1.5, jours: 7, max: 1 }); verif(r.s === 200, "cadeau créé " + r.t);
  r = await ana("cadeau", { code: "bienvenue" + u }); verif(r.s === 200 && r.j.moi.solde === 11.5 && r.j.moi.abo.abonne, "cadeau utilisé " + r.t);
  r = await ben("cadeau", { code: "BIENVENUE" + u }); verif(r.s === 400, "cadeau épuisé");
  r = await ana("mouvements"); verif(r.j.mouvements.length === 2, "mouvements");
  r = await admin("admin/stats"); verif(r.j.comptes >= 4 && r.j.appels24h >= 3, "stats " + r.t);

  // Fournisseur : éteint -> 503 ; webhook Twilio sans signature -> 403 ; avec signature -> TwiML
  r = await ana("numeros/disponibles?pays=US"); verif(r.s === 503, "numéros fermés tant que fournisseur éteint");
  const signe = (url, p) => { let s = url; Object.keys(p).sort().forEach(k => s += k + p[k]); return crypto.createHmac("sha1", "jeton-test").update(s).digest("base64"); };
  const post = (chemin, p, sig) => fetch(B + chemin, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "X-Twilio-Signature": sig || "" }, body: new URLSearchParams(p) });
  let p = { From: "client:c_" + idAna, To: "+243999000111", ligne: "pool", CallSid: "CA1" };
  let rr = await post("twilio/voix-sortant", p); verif(rr.status === 403, "webhook sans signature refusé");
  await admin("admin/reglages", { fournisseurActif: true, pool: "+14155550100" });
  rr = await post("twilio/voix-sortant", p, signe(B + "twilio/voix-sortant", p)); let t = await rr.text();
  verif(/callerId="\+14155550100"/.test(t) && /timeLimit="480"/.test(t) && /<Number>\+243999000111<\/Number>/.test(t), "TwiML appel sortant (11,50 $ / 1,30 $ = 8 min) " + t);
  const aid = /a=([a-z0-9]+)/.exec(t)[1];
  p = { DialCallDuration: "61", DialCallStatus: "completed" };
  rr = await post("twilio/fin-appel?a=" + aid, p, signe(B + "twilio/fin-appel?a=" + aid, p)); verif(rr.status === 200, "fin d'appel");
  r = await ana("moi"); verif(Math.abs(r.j.moi.solde - (11.5 - 2.6)) < 0.001, "2 minutes facturées (61 s) " + r.j.moi.solde);
  r = await ana("moi"); verif(r.j.fournisseur.appelsSortants && r.j.fournisseur.pool, "fournisseur affiché actif");
  r = await ana("voix/jeton"); verif(r.s === 200 && r.j.jeton.split(".").length === 3, "jeton voix");
  await admin("admin/reglages", { fournisseurActif: false });

  // Sessions, suppression et restauration
  r = await ana("sessions"); verif(r.j.sessions.length === 1 && r.j.sessions[0].actuelle, "sessions");
  r = await ben("compte/supprimer", { mdp: "motdepasse1" }); verif(r.s === 200, "suppression");
  r = await ana("annuaire?numero=" + numBen); verif(!r.j.trouve, "compte supprimé invisible");
  const ben2 = acteur(); r = await ben2("connexion", { email: "ben" + u + "@test.cd", mdp: "motdepasse1" }); verif(r.s === 200 && r.j.restaure, "restauration dans les 30 jours");
  r = await admin("admin/journal"); verif(r.j.journal.length > 5, "journal");

  [wa, wb, wb2, wc].forEach(w => w.close());
  console.log(`\n${ok} réussis, ${ko} échoués`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.log("ERREUR", e); process.exit(1); });
