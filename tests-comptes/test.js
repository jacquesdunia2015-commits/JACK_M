/* Essai du service des comptes contre un Worker lancé en local :
 *   npx wrangler dev --local --port 8787   (avec JETON_ADMIN dans .dev.vars)
 *   node tests-comptes/test.js http://localhost:8787 <JETON_ADMIN>
 * Vérifie aussi que les copies de compte-apsa.js (app/, kibo/app/) sont identiques à comptes/compte-apsa.js. */
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const racine = path.join(__dirname, ".."), BASE = process.argv[2] || "http://localhost:8787", ADMIN = process.argv[3] || "";
const src = fs.readFileSync(path.join(racine, "comptes/compte-apsa.js"), "utf8");
for (const c of ["app/compte-apsa.js", "kibo/app/compte-apsa.js"]) if (fs.existsSync(path.join(racine, c))) assert.strictEqual(fs.readFileSync(path.join(racine, c), "utf8"), src, c + " doit être identique à comptes/compte-apsa.js");
const memoire = {}, win = { localStorage: { getItem: k => memoire[k] ?? null, setItem: (k, v) => { memoire[k] = String(v); }, removeItem: k => { delete memoire[k]; } } };
const ctx = vm.createContext({ window: win, localStorage: win.localStorage, location: { hostname: "localhost", protocol: "http:", origin: BASE }, navigator: { language: "fr-CD", onLine: true }, fetch, crypto, TextEncoder, btoa, FormData, setTimeout: () => 0, Promise, Uint8Array, JSON, String, Array });
vm.runInContext(src, ctx); const C = win.CompteAPSA; C.adresse = BASE + "/api/compte/";
const ok = (m) => console.log("✓ " + m);
async function brut(quoi, corps, o = {}) { const r = await fetch(BASE + "/api/compte/" + quoi, { method: o.methode || (corps ? "POST" : "GET"), headers: { "Content-Type": "application/json", ...(o.auth ? { Authorization: "Bearer " + o.auth } : {}) }, body: corps ? JSON.stringify(corps) : undefined }); return { s: r.status, j: r.headers.get("content-type")?.includes("json") ? await r.json() : await r.text() }; }
(async () => {
  const n = String(Date.now()).slice(-8), tel = "99" + n.slice(-7), mail = `essai${n}@exemple.com`;
  const d = { prenom: "Amani", nom: "Essai", courriel: mail, indicatif: "243", telephone: "0" + tel, mdp: "secret123", mdp2: "secret123", consentement: true };
  assert.strictEqual(C.valider({ ...d, mdp: "court1", mdp2: "court1" }), "Le mot de passe doit contenir au moins 8 caractères.");
  assert.strictEqual(C.valider({ ...d, mdp: "sanschiffre", mdp2: "sanschiffre" }), "Le mot de passe doit contenir au moins un chiffre.");
  assert.ok(C.valider({ ...d, telephone: "12345" })); assert.ok(C.valider({ ...d, consentement: false })); assert.strictEqual(C.valider(d), ""); ok("validation des champs");
  let x = await brut("inscription", { ...(await C.preparer(d, "clinique")), consentement: false }); assert.strictEqual(x.s, 400); ok("case de consentement obligatoire");
  x = await brut("inscription", { ...(await C.preparer(d, "clinique")), t0: Date.now() }); assert.strictEqual(x.s, 400); ok("formulaire trop rapide refusé");
  const ins = await C.inscrire(d, "clinique"); assert.ok(ins.ok); assert.strictEqual(ins.compte.telephone, "+243" + tel); assert.ok(!JSON.stringify(ins).includes("secret123")); ok("inscription (téléphone au format international)");
  await assert.rejects(C.inscrire({ ...d, courriel: "" }, "kibo"), e => e.statut === 409 && e.existe); ok("même numéro refusé");
  await assert.rejects(C.inscrire({ ...d, telephone: "0970000" + n.slice(-3) }, "kibo"), e => e.statut === 409); ok("même e-mail refusé");
  let c = await C.connecter(mail, "secret123", "kibo"); assert.ok(c.ok && !c.changer && !c.jeton); ok("connexion par e-mail");
  c = await C.connecter("+243 " + tel, "secret123", "site", { session: true }); assert.ok(c.jeton); ok("connexion par téléphone international, session");
  c = await C.connecter("0" + tel, "secret123", "site"); assert.ok(c.ok); ok("connexion par numéro national (0…)");
  const moi = await C.appel("moi", null, { jeton: (await C.connecter(mail, "secret123", "site", { session: true })).jeton }); assert.strictEqual(moi.compte.prenom, "Amani"); ok("page Mon compte (session)");
  await assert.rejects(C.connecter(mail, "mauvais123", "site"), e => e.statut === 401); ok("mauvais mot de passe refusé");
  const s1 = await brut("sel", { identifiant: "inconnu@exemple.com" }), s2 = await brut("sel", { identifiant: "inconnu@exemple.com" }); assert.strictEqual(s1.j.sel, s2.j.sel); assert.match(s1.j.sel, /^[A-Za-z0-9_-]{22}$/); ok("sel factice stable pour un compte inconnu");
  await C.changerMdp(mail, "secret123", "nouveau456"); await assert.rejects(C.connecter(mail, "secret123", "site")); assert.ok((await C.connecter(mail, "nouveau456", "site")).ok); ok("changement de mot de passe");
  x = await brut("oubli", { identifiant: mail }); assert.strictEqual(x.s, 200); assert.ok(x.j.message); x = await brut("oubli", { identifiant: "personne@exemple.com" }); assert.strictEqual(x.s, 200); ok("mot de passe oublié : même réponse, compte ou pas");
  x = await brut("oubli", { identifiant: "+243" + tel }); assert.ok(x.j.telephone); ok("mot de passe oublié par téléphone : renvoi vers l'APSA");
  const dossier = process.env.EMAILS_DIR;                                                          // lien reçu par e-mail (copie locale de wrangler dev)
  if (dossier) {
    const fichiers = () => fs.readdirSync(dossier).map(f => path.join(dossier, f));
    const avant = new Set(fichiers()); await brut("oubli", { identifiant: mail }); await new Promise(r => setTimeout(r, 800));
    const nouv = fichiers().filter(f => !avant.has(f)); assert.strictEqual(nouv.length, 1, "un e-mail de lien");
    const lien = /reinit=([A-Za-z0-9_-]{43})/.exec(fs.readFileSync(nouv[0], "utf8"))[1];
    x = await C.reinitialiser(lien, "lien2468ok"); assert.strictEqual(x.identifiant, mail);
    assert.ok((await C.connecter(mail, "lien2468ok", "site")).ok); await assert.rejects(C.reinitialiser(lien, "encore1357"), e => e.statut === 410);
    await C.changerMdp(mail, "lien2468ok", "nouveau456"); ok("lien reçu par e-mail : nouveau mot de passe, lien à usage unique");
  }
  x = await brut("reinit", { jeton: "A".repeat(43), sel: C.nouveauSel(), preuve: await C.deriver("abc12345", "x") }); assert.strictEqual(x.s, 410); ok("faux lien refusé");
  x = await brut("gestion"); assert.strictEqual(x.s, ADMIN ? 401 : 503); ok("liste des comptes fermée sans mot de passe administrateur");
  if (ADMIN) {
    x = await brut("gestion", null, { auth: ADMIN }); assert.strictEqual(x.s, 200); const cp = x.j.comptes.find(k => k.courriel === mail); assert.ok(cp); assert.ok(!("empreinte" in cp) && !("sel" in cp)); assert.ok(cp.apps.includes("kibo")); ok("liste des comptes (sans empreinte ni sel)");
    x = await brut("csv", null, { auth: ADMIN }); assert.ok(String(x.j).includes(mail)); assert.ok(String(x.j).includes("+243" + tel)); ok("export CSV");
    const sel = C.nouveauSel(); x = await brut("gestion/" + cp.id, { sel, preuve: await C.deriver("Provisoire7", sel) }, { methode: "PUT", auth: ADMIN }); assert.strictEqual(x.s, 200);
    c = await C.connecter(mail, "Provisoire7", "site"); assert.ok(c.changer); ok("mot de passe provisoire : changement demandé à la connexion");
    await C.changerMdp(mail, "Provisoire7", "final789"); c = await C.connecter(mail, "final789", "site"); assert.ok(!c.changer); ok("mot de passe provisoire remplacé");
    x = await brut("gestion/" + cp.id, null, { methode: "DELETE", auth: ADMIN }); assert.strictEqual(x.s, 200); await assert.rejects(C.connecter(mail, "final789", "site")); ok("suppression d'un compte");
  }
  /* File d'attente hors ligne */
  const d2 = { ...d, courriel: "", telephone: "0" + "98" + n.slice(-7) };
  C.mettreEnAttente(await C.preparer(d2, "kibo")); assert.strictEqual(C.attente().length, 1); assert.strictEqual(await C.envoyerAttente(), 1); assert.strictEqual(C.attente().length, 0);
  assert.ok((await C.connecter("+24398" + n.slice(-7), "secret123", "kibo")).ok); ok("inscription faite hors ligne, envoyée plus tard");
  for (let i = 0; i < 10; i++) await C.connecter("+24398" + n.slice(-7), "faux0000" + i, "kibo").catch(() => { });
  await assert.rejects(C.connecter("+24398" + n.slice(-7), "secret123", "kibo"), e => e.statut === 429); ok("blocage après 10 essais ratés");
  console.log("\nTous les essais sont passés.");
})().catch(e => { console.error("ÉCHEC :", e); process.exit(1); });
