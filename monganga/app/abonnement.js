/* Monganga : abonnement (même principe que APSA Clinique et Kibo).
   - 30 jours d'essai gratuit à partir du premier jour d'utilisation sur l'appareil (création du coffre).
   - Puis abonnement mensuel. Paiement à la main par Airtel Money, preuve envoyée à APSA sur WhatsApp,
     puis APSA crée un code d'activation signé dans Gestion APSA et l'envoie au client.
   - Le code (préfixe MG1) est signé avec la clé privée APSA ; Monganga le vérifie avec la clé publique ci-dessous.
     Sa charge : { v, a: "monganga-patient" | "monganga-pro", c: titulaire, d: date de fin AAAA-MM-JJ, f, e, i }.
     Un code Pro ouvre aussi la version patients. Un code d'une autre application APSA ne marche pas ici.
   PRIX PROPOSÉS, À CONFIRMER PAR APSA : ceux du plan marketing APSA du 19 décembre 2026
   (Monganga Patient 1 $ par mois, Monganga Pro 5 $ par mois). Ils doivent être les mêmes que dans
   la liste APPS du programme de paiement (paiement/worker.js, branche site-apsasante). */
window.MG_ABO = {
  essaiJours: 30,
  prixAConfirmer: true,
  formules: {
    patient: { app: "monganga-patient", nom: "Monganga Patient", prix: 1, duree: "1 mois", jours: 31 },
    pro: { app: "monganga-pro", nom: "Monganga Pro (soignants)", prix: 5, duree: "1 mois", jours: 31 }
  },
  airtel: "+243 999 870 833",
  whatsapp: "243999870833",
  bientot: ["Visa", "M-Pesa", "Orange Money", "Mastercard", "PayPal", "MTN Mobile Money"],
  prefixe: "MG1",
  clePublique: { "kty": "EC", "crv": "P-256", "x": "KPeUUVGvWf29-EGXF6vOyy_Kn0ax2msN4MEXhNxn0LY", "y": "Dw0fymUOuEYRbrDoUK1ObOM-TvsJoqO382ZFoGfU1rw" }
};

(function () {
  const A = window.MG_ABO;
  const CLE_ESSAI = "monganga-essai-debut", CLE_JOUR = "monganga-jour-vu", CLE_LIC = "monganga-licence", CLE_TIT = "monganga-titulaire";
  const get = k => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const z = n => String(n).padStart(2, "0");
  const auj = () => { const d = new Date(); return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); };
  const plus = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); };
  const ecart = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);
  const fmt = s => { const [y, m, d] = s.split("-"); return d + "/" + m + "/" + y; };
  const norm = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim().toUpperCase();
  const dec64 = t => { t = t.replace(/-/g, "+").replace(/_/g, "/"); while (t.length % 4) t += "="; return Uint8Array.from(atob(t), c => c.charCodeAt(0)); };
  const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let LIC = null, licVue = null;
  const st = () => (typeof S !== "undefined" && S) ? S : null;   // état de l'application (app.js)

  /* Jour fiable : on ne revient pas en arrière si l'horloge du téléphone est reculée */
  function jour() { const a = auj(), v = get(CLE_JOUR); if (!v || a >= v) { put(CLE_JOUR, a); return a; } return v; }
  function debutEssai() {
    let d = get(CLE_ESSAI);
    const s = st() && st().abo && st().abo.essaiDebut;
    if (s && (!d || s < d)) d = s;
    if (!d) d = jour();
    put(CLE_ESSAI, d);
    if (st()) { st().abo = st().abo || {}; st().abo.essaiDebut = d; }
    return d;
  }
  async function lire(code) {
    code = String(code || "").replace(/\s+/g, "");
    const m = new RegExp("^" + A.prefixe + "\\.([A-Za-z0-9_-]+)\\.([A-Za-z0-9_-]+)$").exec(code);
    if (!m) throw "Ce n'est pas un code d'activation Monganga. Vérifiez qu'il est copié en entier (il commence par " + A.prefixe + ").";
    if (!crypto.subtle) throw "Ce navigateur ne peut pas vérifier le code. Ouvrez Monganga depuis son adresse https.";
    const cle = await crypto.subtle.importKey("jwk", A.clePublique, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    let ok = false; try { ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, cle, dec64(m[2]), new TextEncoder().encode(m[1])); } catch (x) { ok = false; }
    if (!ok) throw "Ce code n'est pas valide (signature incorrecte). Demandez un nouveau code à APSA.";
    const p = JSON.parse(new TextDecoder().decode(dec64(m[1])));
    if (!p || !/^\d{4}-\d{2}-\d{2}$/.test(p.d || "") || !p.c || !/^monganga-(patient|pro)$/.test(p.a || "")) throw "Ce code n'est pas un code Monganga.";
    return p;
  }
  async function verifierEnregistre() {
    const code = get(CLE_LIC);
    if (code === licVue) return; licVue = code; LIC = null;
    if (code) try { LIC = await lire(code); } catch (x) { LIC = null; }
    if (st()) rendre();
  }
  function titulaire() { return get(CLE_TIT) || (st() && st().reglages && (st().reglages.structure || st().reglages.soignant)) || ""; }
  function version() { return st() && st().reglages && st().reglages.mode === "pro" ? "pro" : "patient"; }
  function etat() {
    const j = jour(), fe = plus(debutEssai(), A.essaiJours - 1), v = version();
    const couvre = LIC && norm(LIC.c) === norm(titulaire()) && (LIC.a === "monganga-pro" || v === "patient");
    const abonne = !!(couvre && LIC.d >= j);
    const fin = abonne ? LIC.d : fe, reste = ecart(j, fin) + 1;
    return { j, finEssai: fe, abonne, fin, reste: Math.max(0, reste), ouvert: abonne || j <= fe, essai: !abonne && j <= fe, version: v, lic: LIC };
  }
  window.MG_ABO_ETAT = etat;

  /* Bandeau sur l'accueil */
  window.MG_ABO_BANDEAU = function () {
    const s = etat();
    if (s.abonne && s.reste > 7) return "";
    if (s.abonne) return `<div class="carte orange"><b>Abonnement</b> : il se termine le ${fmt(s.fin)}. <a href="#abonnement">Renouveler</a></div>`;
    if (s.essai) return `<div class="carte ${s.reste <= 7 ? "orange" : "verte"}"><b>Essai gratuit</b> : encore ${s.reste} jour${s.reste > 1 ? "s" : ""}, jusqu'au ${fmt(s.finEssai)}. <a href="#abonnement">Voir l'abonnement</a></div>`;
    return `<div class="carte rouge"><b>Votre essai gratuit est terminé</b> depuis le ${fmt(s.finEssai)}. Vos dossiers restent consultables. Pour faire de nouvelles consultations, abonnez-vous. <a class="btn petit" href="#abonnement">S'abonner</a></div>`;
  };
  /* Écran affiché à la place d'une consultation quand l'accès est fermé */
  window.MG_ABO_BLOQUE = function () {
    const s = etat();
    return `<h1>Abonnement nécessaire</h1>
    <div class="carte rouge"><b>Urgence ?</b> Si la personne a du mal à respirer, convulse, est inconsciente, saigne beaucoup ou a une forte douleur dans la poitrine : allez tout de suite au centre de santé ou à l'hôpital. Ce conseil reste toujours affiché, même sans abonnement.</div>
    <div class="carte"><p>Votre essai gratuit de ${A.essaiJours} jours s'est terminé le ${fmt(s.finEssai)}. Vos dossiers et vos documents restent consultables et imprimables.</p>
    <a class="btn" href="#abonnement">S'abonner</a></div>`;
  };

  window.MG_ABO_ECRAN = function () {
    const s = etat(), F = A.formules[s.version], tit = titulaire();
    const statut = s.abonne ? `<div class="carte verte"><b>Abonné jusqu'au ${fmt(s.fin)}</b><br>${e(LIC.a === "monganga-pro" ? A.formules.pro.nom : A.formules.patient.nom)}, au nom de ${e(LIC.c)}.</div>`
      : s.essai ? `<div class="carte verte"><b>Essai gratuit</b> : encore ${s.reste} jour${s.reste > 1 ? "s" : ""}, jusqu'au ${fmt(s.finEssai)}. Toutes les fonctions sont ouvertes.</div>`
      : `<div class="carte rouge"><b>Essai gratuit terminé</b> le ${fmt(s.finEssai)}. Vos dossiers restent consultables ; les nouvelles consultations demandent un abonnement.</div>`;
    const msg = `Bonjour APSA, j'ai payé ${F.prix} $ par Airtel Money pour ${F.nom}, ${F.duree}, au nom de ${tit || "[mon nom]"}. Voici la preuve de paiement. Merci de m'envoyer le code d'activation.`;
    return `<h1>Abonnement</h1>${statut}
    <div class="carte"><h2>${e(F.nom)}</h2>
      <p class="prix"><b>${F.prix} $</b> par mois</p>
      ${A.prixAConfirmer ? `<p class="petit">Prix proposé pour le prototype, à confirmer par APSA.</p>` : ""}
      <p class="petit">${s.version === "pro" ? "Pour les soignants et les structures de santé : consultations complètes, ordonnances, téléconsultations. Un abonnement Pro ouvre aussi la version patients." : "Pour les familles : consultations, dossiers, demandes d'ordonnance à un médecin. Version soignants : " + A.formules.pro.prix + " $ par mois."}</p>
      <label>Nom du titulaire (personne ou structure)</label><input id="abo_tit" value="${e(tit)}" placeholder="Nom écrit sur votre code" onchange="App.aboTitulaire(this.value)">
      <p class="petit">Le code d'activation sera fait à ce nom. Écrivez-le de la même façon ici et dans votre message à APSA.</p></div>
    <div class="carte"><h2>Payer par Airtel Money</h2>
      <ol class="petit"><li>Envoyez <b>${F.prix} $</b> au numéro Airtel Money ci-dessous, avec votre nom comme motif.</li><li>Envoyez la preuve de paiement à APSA sur WhatsApp.</li><li>APSA vous envoie un code d'activation : collez-le plus bas.</li></ol>
      <p class="numero"><b>${A.airtel}</b> <button class="btn petit second" onclick="App.aboCopier()">Copier le numéro</button></p>
      <p class="bientot">Bientôt disponibles : ${A.bientot.map(n => `<span>${e(n)}</span>`).join(" · ")}</p>
      <p class="petit">Ces moyens de paiement seront ouverts plus tard. Un communiqué informera les abonnés dès qu'ils seront disponibles.</p>
      <a class="btn vert" target="_blank" rel="noopener" href="https://wa.me/${A.whatsapp}?text=${encodeURIComponent(msg)}">Envoyer la preuve sur WhatsApp</a></div>
    <div class="carte"><h2>J'ai un code d'activation</h2>
      <textarea id="abo_code" class="code" placeholder="${A.prefixe}.…"></textarea>
      <button class="btn" onclick="App.aboActiver()">Activer</button>
      <p class="petit">Un renouvellement se fait de la même façon : le nouveau code remplace l'ancien.</p></div>`;
  };

  async function activer(code) {
    const p = await lire(code), tit = titulaire();
    if (!tit) throw "Écrivez d'abord le nom du titulaire, exactement comme sur le code.";
    if (norm(p.c) !== norm(tit)) throw "Ce code est au nom de « " + p.c + " ». Écrivez ce nom exactement dans le champ Nom du titulaire.";
    if (p.d < jour()) throw "Ce code est terminé depuis le " + fmt(p.d) + ". Demandez un code de renouvellement à APSA.";
    if (p.a === "monganga-patient" && version() === "pro") throw "Ce code est pour la version patients. La version soignants demande un abonnement Pro.";
    if (LIC && norm(LIC.c) === norm(p.c) && p.d < LIC.d) throw "Ce code se termine le " + fmt(p.d) + ", avant l'abonnement actuel. Utilisez le code le plus récent.";
    put(CLE_LIC, String(code).replace(/\s+/g, "")); licVue = get(CLE_LIC); LIC = p;
    if (st()) { st().abo = st().abo || {}; st().abo.licence = licVue; st().abo.titulaire = tit; sauver(); }
    return p;
  }
  window.MG_ABO_ACTIONS = {
    aboTitulaire(v) { put(CLE_TIT, String(v || "").trim()); if (st()) { st().abo = st().abo || {}; st().abo.titulaire = String(v || "").trim(); sauver(); } },
    async aboCopier() { try { await navigator.clipboard.writeText(A.airtel.replace(/\s/g, "")); toast("Numéro copié : " + A.airtel); } catch (x) { toast("Numéro : " + A.airtel); } },
    async aboActiver() { const c = (document.getElementById("abo_code") || {}).value; try { const p = await activer(c); toast("Abonnement activé jusqu'au " + fmt(p.d) + ". Merci !"); rendre(); } catch (x) { toast(typeof x === "string" ? x : "Code illisible."); } }
  };
  window.MG_ABO_DEMARRER = function () {
    const a = st() && st().abo; if (a) { if (a.licence && !get(CLE_LIC)) put(CLE_LIC, a.licence); if (a.titulaire && !get(CLE_TIT)) put(CLE_TIT, a.titulaire); }
    debutEssai(); verifierEnregistre();
  };
  window.MG_ABO_TESTS = { lire, activer, etat, plus, jour };
})();
