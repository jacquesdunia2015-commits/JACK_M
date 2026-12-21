/* Lisolo : application (navigateur, installable). Créée par APSA.
   Appels entre utilisateurs : WebRTC audio, signalisation par WebSocket (/api/ws).
   Appels vers téléphones, numéros virtuels et SMS : seulement quand APSA a branché un fournisseur. */
(function () {
"use strict";
const APSA = { tel: "+243 999 870 833", wa: "243999870833", mail: "contact@apsasante.com", site: "apsasante.jacquesdunia2015.workers.dev" };
const BIENTOT = ["Visa", "M-Pesa", "Orange Money", "Mastercard", "PayPal", "MTN Mobile Money"];
const lire = k => { try { return localStorage.getItem(k); } catch (x) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (x) { } };
let LANGUE = lire("lisolo-langue") || ((navigator.language || "fr").startsWith("en") ? "en" : "fr");
const T = s => (LANGUE === "en" && window.TEXTES_EN && window.TEXTES_EN[s]) || s;
const S = { moi: null, F: {}, prix: {}, vapid: "", ws: null, wsOk: false, nonLus: 0, appel: null, numeros: [], contacts: [], twilio: null };
const $ = s => document.querySelector(s);
const DEMO = window.LISOLO_DEMO || null;   // page d'essai : faux serveur et faux appels (demo.js), sinon null
const confirmer = m => DEMO ? DEMO.confirmer(m) : window.confirm(m);
const saisir = (m, d) => DEMO ? DEMO.saisir(m, d) : window.prompt(m, d);
const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const z = n => String(n).padStart(2, "0");
const date = t => { const d = new Date(t); return z(d.getDate()) + "/" + z(d.getMonth() + 1) + "/" + d.getFullYear(); };
const heure = t => { const d = new Date(t); return z(d.getHours()) + ":" + z(d.getMinutes()); };
const dateHeure = t => { const d = new Date(t), auj = new Date(); return d.toDateString() === auj.toDateString() ? heure(t) : date(t) + " " + heure(t); };
const duree = s => s >= 3600 ? Math.floor(s / 3600) + " h " + z(Math.floor(s % 3600 / 60)) : Math.floor(s / 60) + ":" + z(s % 60);
const dollars = v => { const x = (Math.round(v * 100) / 100).toFixed(2); return LANGUE === "en" ? "$" + x : x.replace(".", ",") + " $"; };
const numLisolo = t => /^[1-9]\d{7}$/.test(String(t || "").replace(/\s/g, ""));
const joli = t => numLisolo(t) ? String(t).replace(/\s/g, "").replace(/^(\d{4})(\d{4})$/, "$1 $2") : String(t || "");
const intl = t => { let s = String(t || "").trim().replace(/[\s().-]/g, ""); if (s.startsWith("00")) s = "+" + s.slice(2); return /^\+[1-9]\d{6,14}$/.test(s) ? s : null; };
function toast(m, ms) { const d = document.createElement("div"); d.className = "toast"; d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), ms || 3500); }
function nomDe(num) { const k = S.contacts.find(c => c.numero === String(num).replace(/\s/g, "")); return k ? k.nom : ""; }

async function api(chemin, corps) {
  const o = { credentials: "same-origin", headers: {} };
  if (corps !== undefined) { o.method = "POST"; o.headers["Content-Type"] = "application/json"; o.headers["X-Lisolo"] = "1"; o.body = JSON.stringify(corps); }
  let r, j;
  if (DEMO) { r = await DEMO.api(chemin, corps); j = r.json; }
  else { try { r = await fetch("/api/" + chemin, o); } catch (x) { throw new Error(T("Pas de connexion internet. Réessayez.")); } j = await r.json().catch(() => ({})); }
  if (r.status === 401 && chemin !== "connexion" && chemin !== "inscription") { S.moi = null; afficher(); }
  if (!r.ok) throw new Error(T(j.erreur || "Erreur. Réessayez."));
  return j;
}
const ok = f => async (...a) => { try { await f(...a); } catch (x) { toast(x.message, 5000); } };

/* ---------------- Écrans ---------------- */
const ECRANS = {};
function nav() {
  const h = (location.hash.slice(1).split("?")[0]) || "clavier";
  const L = [["clavier", "☎", "Clavier"], ["appels", "🕘", "Appels"], ["messages", "💬", "Messages"], ["contacts", "👥", "Contacts"], ["plus", "☰", "Plus"]];
  $("#nav").innerHTML = L.map(([k, i, t]) => `<a href="#${k}" class="${h === k || (k === "messages" && h === "conv") || (k === "plus" && !L.some(x => x[0] === h) && h !== "conv") ? "actif" : ""}"><b>${i}</b>${T(t)}${k === "messages" && S.nonLus ? `<span class="pastille">${S.nonLus}</span>` : ""}</a>`).join("");
}
function params() { return new URLSearchParams(location.hash.split("?")[1] || ""); }
async function afficher() {
  document.documentElement.lang = LANGUE; $("#langue").value = LANGUE;
  const v = $("#vue");
  if ((location.hash.slice(1).split("?")[0]) === "guide") { $("#nav").hidden = !S.moi; if (S.moi) nav(); return ECRANS.guide(v); }
  if (!S.moi) { $("#nav").hidden = true; return ECRANS.accueil(v); }
  $("#nav").hidden = false; nav();
  const h = (location.hash.slice(1).split("?")[0]) || "clavier";
  const f = ECRANS[h] || ECRANS.clavier;
  try { await f(v); } catch (x) { v.innerHTML = `<div class="carte rouge">${e(x.message)}</div>`; }
}
window.addEventListener("hashchange", afficher);
$("#langue").addEventListener("change", ok(async ev => { LANGUE = ev.target.value; ecrire("lisolo-langue", LANGUE); if (S.moi) await api("profil", { nom: S.moi.nom, langue: LANGUE }); afficher(); }));

function bandeauAbo() {
  const a = S.moi.abo;
  if (a.abonne && a.joursRestants > 7) return "";
  if (a.abonne) return `<div class="carte orange">${T("Votre abonnement se termine le")} ${date(a.fin)}. <a href="#abonnement">${T("Renouveler")}</a></div>`;
  if (a.essai) return `<div class="carte ${a.joursRestants <= 7 ? "orange" : "verte"}"><b>${T("Essai gratuit")}</b> : ${T("encore")} ${a.joursRestants} ${T("jour(s)")}, ${T("jusqu'au")} ${date(a.essaiFin)}. <a href="#abonnement">${T("Voir l'abonnement")}</a></div>`;
  return `<div class="carte rouge"><b>${T("Votre essai gratuit est terminé.")}</b> ${T("Vous recevez toujours les appels et les messages. Pour appeler et écrire, abonnez-vous.")} <a class="btn petit" href="#abonnement">${T("S'abonner")}</a></div>`;
}

ECRANS.guide = v => {
  const G = (window.LISOLO_GUIDE || {})[LANGUE] || (window.LISOLO_GUIDE || {}).fr;
  const fich = LANGUE === "en" ? "Lisolo-User-Guide" : "Guide-utilisation-Lisolo";
  v.innerHTML = `<p><a href="${S.moi ? "#plus" : "#connexion"}">← ${S.moi ? T("Plus") : T("Se connecter")}</a></p>
  <div class="carte centre"><img src="logo-apsa.png" alt="APSA" style="max-width:260px;width:70%">
   <p class="coords">${LANGUE === "en" ? "Phone and WhatsApp" : "Tél. et WhatsApp"} : ${APSA.tel} · ${APSA.mail}<br>${LANGUE === "en" ? "Websites" : "Sites"} : ${APSA.site} · apsasante.com</p>
   <h1 style="color:var(--v);font-size:28px;margin:8px 0 2px">Lisolo</h1><p>${e(G ? G.sous : T("Guide d'utilisation"))}</p>
   ${G ? `<p style="color:var(--r);font-weight:600">${e(G.alerte)}</p>` : ""}
   <a class="btn" href="guide/${fich}.pdf" target="_blank" rel="noopener">📄 ${T("Télécharger le guide (PDF)")}</a><a class="btn second" href="guide/${fich}.docx" target="_blank" rel="noopener">📝 ${T("Version Word")}</a></div>
  ${G ? G.S.map(([titre, lignes]) => `<div class="carte"><h2>${e(titre)}</h2>${lignes.map(l => `<p>${e(l)}</p>`).join("")}</div>`).join("") : `<div class="carte">${T("Le guide n'a pas pu être chargé.")}</div>`}`;
};

ECRANS.accueil = v => {
  const inscr = location.hash === "#inscription";
  v.innerHTML = `<img class="accueil-logo" src="logo-apsa.png" alt="APSA">
  <div class="carte verte"><h1 style="margin-top:0">Lisolo</h1>
   <p>${T("Lisolo (« conversation » en lingala) vous permet d'appeler et d'écrire par internet, gratuitement entre utilisateurs Lisolo, avec votre propre numéro Lisolo à 8 chiffres.")}</p>
   <p class="petit">${T("Bientôt : un second numéro de téléphone (États-Unis, Royaume-Uni…), les SMS et les appels vers tous les téléphones, payés avec votre solde.")}</p>
   <p class="petit">${T("30 jours d'essai gratuit, puis abonnement.")} <a href="#guide">📘 ${T("Guide d'utilisation")}</a></p></div>
  <div class="onglets"><a href="#connexion" class="${inscr ? "" : "actif"}">${T("Se connecter")}</a><a href="#inscription" class="${inscr ? "actif" : ""}">${T("Créer un compte")}</a></div>
  <div class="carte">
   ${inscr ? `<label>${T("Votre nom")}</label><input id="nom" autocomplete="name">` : ""}
   <label>${T("Adresse e-mail")}</label><input id="email" type="email" autocomplete="email">
   <label>${T("Mot de passe")}</label><input id="mdp" type="password" autocomplete="${inscr ? "new-password" : "current-password"}" placeholder="${inscr ? T("8 caractères au moins") : ""}">
   ${inscr ? `<details class="petit" style="margin-top:10px"><summary>${T("Je suis l'administrateur APSA")}</summary><label>${T("Code administrateur")}</label><input id="codeAdmin" type="password" autocomplete="off"></details>
   <p class="petit">${T("En créant un compte, vous acceptez d'utiliser Lisolo de façon honnête : pas d'appels ou de messages abusifs, pas d'usurpation. Lisolo ne permet pas d'appeler les numéros d'urgence.")}</p>` : ""}
   <button class="btn large" id="go">${inscr ? T("Créer mon compte") : T("Se connecter")}</button>
  </div>
  <p class="coords">APSA · ${APSA.tel} (WhatsApp) · ${APSA.mail}</p>`;
  $("#go").onclick = ok(async () => {
    const c = { email: $("#email").value, mdp: $("#mdp").value, langue: LANGUE };
    if (inscr) { c.nom = $("#nom").value; c.codeAdmin = $("#codeAdmin").value || undefined; }
    const r = await api(inscr ? "inscription" : "connexion", c);
    if (r.restaure) toast(T("Votre compte a été restauré."));
    await demarrer(); location.hash = "#clavier";
  });
};

ECRANS.clavier = async v => {
  const p = params(), pre = p.get("num") || "";
  const lignes = [`<option value="lisolo">${T("Ma ligne Lisolo")} (${joli(S.moi.numero)})</option>`];
  if (S.F.appelsSortants) { S.numeros.filter(n => n.statut === "actif").forEach(n => lignes.push(`<option value="${e(n.id)}">${e(n.alias || n.e164)} (${e(n.e164)})</option>`)); if (S.F.pool) lignes.push(`<option value="pool">${T("Numéro partagé APSA (change à chaque appel)")}</option>`); }
  const touches = [["1", ""], ["2", "ABC"], ["3", "DEF"], ["4", "GHI"], ["5", "JKL"], ["6", "MNO"], ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"], ["*", ""], ["0", "+"], ["#", ""]];
  v.innerHTML = `${bandeauAbo()}
  <div class="carte centre"><div class="petit">${T("Mon numéro Lisolo")}</div><div class="gros">${joli(S.moi.numero)}</div>
   <button class="btn petit second" id="copier">${T("Copier")}</button> <button class="btn petit second" id="partagerNum">${T("Envoyer mon numéro")}</button>
   ${S.wsOk ? "" : `<p class="petit" style="color:var(--o)">${T("Connexion au serveur d'appels…")}</p>`}</div>
  <div class="carte">
   <label>${T("Appeler avec")}</label><select id="ligne">${lignes.join("")}</select>
   <input id="compo" class="composer" inputmode="tel" value="${e(pre)}" placeholder="${T("Numéro Lisolo ou +243…")}">
   <p class="petit centre" id="infoNum"></p>
   <div class="clavier">${touches.map(([c, l]) => `<button data-c="${c}">${c}<small>${l || "&nbsp;"}</small></button>`).join("")}</div>
   <div class="centre"><button class="icone" id="effacer" title="${T("Effacer")}">⌫</button></div>
   <button class="appeler" id="appeler" title="${T("Appeler")}">📞</button>
  </div>`;
  const compo = $("#compo"), info = $("#infoNum");
  let tempo;
  const maj = () => {
    clearTimeout(tempo); const t = compo.value.trim();
    if (!t) { info.textContent = ""; return; }
    if (numLisolo(t)) { info.textContent = T("Appel Lisolo gratuit"); tempo = setTimeout(ok(async () => { const r = await api("annuaire?numero=" + encodeURIComponent(t.replace(/\s/g, ""))); if (compo.value.trim() === t) info.textContent = r.trouve ? "✔ " + r.nom + " · " + T("Appel Lisolo gratuit") : T("Ce numéro Lisolo n'existe pas."); }), 500); return; }
    const n = intl(t);
    if (!n) { info.textContent = T("Numéro Lisolo : 8 chiffres. Téléphone : commencez par + et l'indicatif du pays."); return; }
    if (!S.F.appelsSortants) { info.textContent = T("Les appels vers les téléphones ordinaires arrivent bientôt."); return; }
    tempo = setTimeout(ok(async () => { const r = await api("tarifs?numero=" + encodeURIComponent(n)); if (compo.value.trim() === t) info.textContent = r.tarif ? r.tarif.pays + " · " + dollars(r.tarif.mobile) + " " + T("par minute") + " · " + T("Solde") + " " + dollars(S.moi.solde) : T("Destination pas encore ouverte."); }), 400);
  };
  compo.oninput = maj; maj();
  v.querySelectorAll(".clavier button").forEach(b => b.onclick = () => { compo.value += b.dataset.c; maj(); bip(b.dataset.c); });
  $("#effacer").onclick = () => { compo.value = compo.value.slice(0, -1); maj(); };
  $("#copier").onclick = () => { navigator.clipboard && navigator.clipboard.writeText(S.moi.numero); toast(T("Numéro copié")); };
  $("#partagerNum").onclick = () => { const t = T("Appelle-moi gratuitement sur Lisolo, mon numéro :") + " " + joli(S.moi.numero) + " " + location.origin; if (navigator.share) navigator.share({ text: t }).catch(() => { }); else window.open("https://wa.me/?text=" + encodeURIComponent(t)); };
  $("#appeler").onclick = ok(() => composer(compo.value, $("#ligne").value));
};

ECRANS.appels = async v => {
  const r = await api("appels");
  const lib = { termine: "", manque: T("manqué"), refuse: T("refusé"), occupe: T("occupé"), sonne: T("sans réponse"), en_cours: T("en cours") };
  v.innerHTML = `<h1>${T("Appels")}</h1><div class="carte liste">${r.appels.length ? r.appels.map(a => {
    const nom = nomDe(a.numero), ico = a.sens === "sortant" ? "↗" : (a.statut === "manque" || a.statut === "sonne" ? "↙✗" : "↙");
    return `<div class="ligne"><div class="rond" style="${a.statut === "manque" && a.sens === "entrant" ? "color:var(--r)" : ""}">${ico}</div>
     <div class="txt"><b>${e(nom || joli(a.numero))}</b><span class="petit">${dateHeure(a.cree)} · ${a.statut === "termine" ? duree(a.duree) : e(lib[a.statut] || a.statut)}${a.type !== "app" ? " · " + e(a.ligne) : ""}${a.cout ? " · " + dollars(a.cout) : ""}</span></div>
     <button class="icone" data-appel="${e(a.numero)}" title="${T("Rappeler")}">📞</button>${numLisolo(a.numero) ? `<a class="icone" href="#conv?avec=${e(a.numero)}" title="${T("Message")}">💬</a>` : ""}</div>`;
  }).join("") : `<p class="petit">${T("Aucun appel pour le moment.")}</p>`}</div>`;
  v.querySelectorAll("[data-appel]").forEach(b => b.onclick = ok(() => composer(b.dataset.appel, "lisolo")));
};

ECRANS.messages = async v => {
  const r = await api("conversations");
  S.nonLus = r.conversations.reduce((a, c) => a + c.nonLus, 0); nav();
  v.innerHTML = `<h1>${T("Messages")}</h1>
  <div class="carte"><label>${T("Nouveau message à")}</label><div style="display:flex;gap:8px"><input id="nv" inputmode="tel" placeholder="${T("Numéro Lisolo (8 chiffres)")}"><button class="btn" id="ouvrir" style="margin:0">${T("Écrire")}</button></div></div>
  <div class="carte liste">${r.conversations.length ? r.conversations.map(c => `<a class="ligne" style="text-decoration:none;color:inherit" href="#conv?avec=${encodeURIComponent(c.avec)}&ligne=${encodeURIComponent(c.ligne)}">
    <div class="rond">${c.canal === "sms" ? "SMS" : e((nomDe(c.avec) || "#").slice(0, 1).toUpperCase())}</div>
    <div class="txt"><b>${e(nomDe(c.avec) || joli(c.avec))}${c.nonLus ? ` <span class="pastille">${c.nonLus}</span>` : ""}</b><span class="petit">${e(c.dernier.slice(0, 70))}</span></div>
    <span class="petit">${dateHeure(c.cree)}</span></a>`).join("") : `<p class="petit">${T("Aucun message pour le moment.")}</p>`}</div>`;
  $("#ouvrir").onclick = () => { const n = $("#nv").value.replace(/\s/g, ""); if (!numLisolo(n) && !intl(n)) return toast(T("Numéro incorrect.")); location.hash = "#conv?avec=" + encodeURIComponent(intl(n) || n); };
};

ECRANS.conv = async v => {
  const p = params(), avec = p.get("avec") || "", estSms = !numLisolo(avec);
  let ligne = p.get("ligne") || "";
  const actifs = S.numeros.filter(n => n.statut === "actif");
  if (estSms && !ligne && actifs.length) ligne = actifs[0].e164;
  if (!estSms) ligne = S.moi.numero;
  const r = ligne ? await api("messages?avec=" + encodeURIComponent(avec) + "&ligne=" + encodeURIComponent(ligne)) : { messages: [] };
  v.innerHTML = `<p><a href="#messages">← ${T("Messages")}</a></p>
  <div class="carte"><h2>${e(nomDe(avec) || joli(avec))} <button class="icone" id="tel" title="${T("Appeler")}">📞</button></h2>
   ${estSms ? `<p class="petit">${T("SMS depuis")} ${e(ligne || "—")}</p>` : ""}
   <div class="bulles" id="bulles">${r.messages.map(m => `<div class="bulle ${m.sortant ? "moi" : ""}">${e(m.texte)}<small>${dateHeure(m.cree)}${m.sortant && m.statut && m.canal === "sms" ? " · " + e(m.statut) : ""}</small></div>`).join("") || `<p class="petit">${T("Écrivez le premier message.")}</p>`}</div>
   ${estSms && !S.F.sms ? `<p class="petit">${T("Les SMS vers les téléphones ordinaires arrivent bientôt.")}</p>` : estSms && !actifs.length ? `<p class="petit">${T("Pour envoyer des SMS, il faut d'abord un numéro virtuel (Plus > Mes numéros).")}</p>` :
   `<div style="display:flex;gap:8px;margin-top:10px"><textarea id="texte" style="min-height:46px" placeholder="${T("Votre message")}"></textarea><button class="btn" id="envoyer" style="margin:0">➤</button></div>${estSms ? `<p class="petit">${T("Prix d'un SMS")} : ${dollars(S.prix.sms || 0)}</p>` : ""}`}
  </div>`;
  const b = $("#bulles"); b.scrollTop = b.scrollHeight;
  api("messages/lu", { avec }).catch(() => { });
  $("#tel").onclick = ok(() => composer(avec, "lisolo"));
  const env = $("#envoyer");
  if (env) env.onclick = ok(async () => {
    const t = $("#texte").value.trim(); if (!t) return;
    const num = estSms ? actifs.find(n => n.e164 === ligne) : null;
    await api("messages", { vers: avec, texte: t, depuis: num ? num.id : "lisolo" });
    $("#texte").value = ""; ECRANS.conv(v);
  });
};

async function chargerContacts() { try { S.contacts = (await api("contacts")).contacts; } catch (x) { } }
ECRANS.contacts = async v => {
  await chargerContacts();
  const p = params(), modif = S.contacts.find(c => c.id === p.get("id"));
  v.innerHTML = `<h1>${T("Contacts")}</h1>
  <div class="carte"><h2>${modif ? T("Modifier le contact") : T("Ajouter un contact")}</h2>
   <label>${T("Nom")}</label><input id="kn" value="${e(modif ? modif.nom : "")}">
   <label>${T("Numéro Lisolo (8 chiffres) ou téléphone (+243…)")}</label><input id="kp" inputmode="tel" value="${e(modif ? modif.numero : p.get("num") || "")}">
   <button class="btn" id="kok">${T("Enregistrer")}</button>${modif ? ` <a class="btn second" href="#contacts">${T("Annuler")}</a>` : ""}</div>
  <div class="carte liste">${S.contacts.length ? S.contacts.map(c => `<div class="ligne"><div class="rond">${e(c.nom.slice(0, 1).toUpperCase())}</div>
    <div class="txt"><b>${e(c.nom)}${c.bloque ? " 🚫" : ""}</b><span class="petit">${e(joli(c.numero))}</span></div>
    <button class="icone" data-a="${e(c.numero)}" title="${T("Appeler")}">📞</button>${numLisolo(c.numero) ? `<a class="icone" href="#conv?avec=${e(c.numero)}">💬</a>` : ""}
    <a class="icone" href="#contacts?id=${e(c.id)}" title="${T("Modifier")}">✎</a>
    <button class="icone" data-b="${e(c.numero)}" data-v="${c.bloque ? 0 : 1}" title="${c.bloque ? T("Débloquer") : T("Bloquer")}">${c.bloque ? "✅" : "🚫"}</button>
    <button class="icone" data-s="${e(c.id)}" title="${T("Supprimer")}">🗑</button></div>`).join("") : `<p class="petit">${T("Aucun contact pour le moment.")}</p>`}</div>`;
  $("#kok").onclick = ok(async () => { await api("contacts", { id: modif ? modif.id : undefined, nom: $("#kn").value, numero: $("#kp").value }); toast(T("Contact enregistré")); location.hash = "#contacts"; ECRANS.contacts(v); });
  v.querySelectorAll("[data-a]").forEach(b => b.onclick = ok(() => composer(b.dataset.a, "lisolo")));
  v.querySelectorAll("[data-b]").forEach(b => b.onclick = ok(async () => { await api("contacts/bloquer", { numero: b.dataset.b, bloque: b.dataset.v === "1" }); ECRANS.contacts(v); }));
  v.querySelectorAll("[data-s]").forEach(b => b.onclick = ok(async () => { if (!confirmer(T("Supprimer ce contact ?"))) return; await api("contacts/supprimer", { id: b.dataset.s }); ECRANS.contacts(v); }));
};

ECRANS.plus = v => {
  const L = [["compte", "👤", "Mon compte"], ["abonnement", "⭐", "Abonnement"], ["solde", "💰", "Solde et recharge"], ["numeros", "🔢", "Mes numéros (second numéro)"],
    ["cadeau", "🎁", "Code cadeau"], ["verif", "✔", "Vérifier mon numéro personnel"], ["notifications", "🔔", "Notifications"], ["appareils", "📱", "Mes appareils"],
    ["tarifs", "🌍", "Tarifs des appels"], ["aide", "❓", "Aide et dépannage"]];
  if (S.moi.role === "admin") L.push(["admin", "🛠", "Gestion APSA"]);
  v.innerHTML = `<h1>${T("Plus")}</h1>${bandeauAbo()}<div class="carte liste">${L.map(([k, i, t]) => `<a class="ligne" style="text-decoration:none;color:inherit" href="#${k}"><div class="rond">${i}</div><div class="txt"><b>${T(t)}</b></div><span>›</span></a>`).join("")}
   <a class="ligne" style="text-decoration:none;color:inherit" href="#guide"><div class="rond">📘</div><div class="txt"><b>${T("Guide d'utilisation")}</b></div><span>›</span></a></div>
  <button class="btn second" id="deco">${T("Se déconnecter")}</button>
  <p class="coords"><img src="logo-apsa.png" alt="APSA" style="height:34px"><br>${T("Lisolo est une application d'APSA (Actions pour la Promotion de la Santé en Afrique).")}<br>${APSA.tel} (WhatsApp) · ${APSA.mail} · ${APSA.site}</p>`;
  $("#deco").onclick = ok(async () => { await api("deconnexion", {}); S.moi = null; if (S.ws) S.ws.close(); location.hash = "#connexion"; afficher(); });
};
const retour = () => `<p><a href="#plus">← ${T("Plus")}</a></p>`;

ECRANS.compte = v => {
  v.innerHTML = `${retour()}<h1>${T("Mon compte")}</h1>
  <div class="carte"><label>${T("Nom")}</label><input id="pn" value="${e(S.moi.nom)}">
   <label>${T("Adresse e-mail (ne peut pas être changée)")}</label><input value="${e(S.moi.email)}" disabled>
   <label>${T("Numéro Lisolo")}</label><input value="${joli(S.moi.numero)}" disabled>
   <button class="btn" id="pok">${T("Enregistrer")}</button></div>
  <div class="carte"><h2>${T("Changer le mot de passe")}</h2><label>${T("Mot de passe actuel")}</label><input id="m1" type="password" autocomplete="current-password"><label>${T("Nouveau mot de passe")}</label><input id="m2" type="password" autocomplete="new-password"><button class="btn" id="mok">${T("Changer")}</button></div>
  <div class="carte rouge"><h2>${T("Supprimer mon compte")}</h2><p class="petit">${T("Votre compte est fermé tout de suite. Pendant 30 jours, vous pouvez le récupérer en vous reconnectant. Ensuite, il est effacé. Si vous avez un numéro virtuel, il est libéré.")}</p>
   <label>${T("Mot de passe")}</label><input id="m3" type="password" autocomplete="current-password"><button class="btn rouge" id="sup">${T("Supprimer mon compte")}</button></div>`;
  $("#pok").onclick = ok(async () => { S.moi = (await api("profil", { nom: $("#pn").value, langue: LANGUE })).moi; toast(T("Enregistré")); });
  $("#mok").onclick = ok(async () => { await api("mdp", { ancien: $("#m1").value, nouveau: $("#m2").value }); toast(T("Mot de passe changé. Vos autres appareils sont déconnectés.")); });
  $("#sup").onclick = ok(async () => { if (!confirmer(T("Supprimer votre compte Lisolo ?"))) return; await api("compte/supprimer", { mdp: $("#m3").value }); S.moi = null; toast(T("Compte supprimé. Vous pouvez le récupérer pendant 30 jours.")); afficher(); });
};

ECRANS.abonnement = v => {
  const a = S.moi.abo, P = S.prix;
  const msg = `${T("Bonjour APSA, j'ai payé l'abonnement Lisolo par Airtel Money.")} ${T("Nom du compte")} : ${S.moi.nom}. ${T("Numéro Lisolo")} : ${S.moi.numero}. ${T("Voici la preuve de paiement.")}`;
  v.innerHTML = `${retour()}<h1>${T("Abonnement")}</h1>
  ${a.abonne ? `<div class="carte verte"><b>${T("Abonné jusqu'au")} ${date(a.fin)}</b></div>` : a.essai ? `<div class="carte verte"><b>${T("Essai gratuit")}</b> : ${T("encore")} ${a.joursRestants} ${T("jour(s)")}, ${T("jusqu'au")} ${date(a.essaiFin)}.</div>` : `<div class="carte rouge"><b>${T("Votre essai gratuit est terminé.")}</b> ${T("Vous recevez toujours les appels et les messages. Pour appeler et écrire, abonnez-vous.")}</div>`}
  <div class="carte"><h2>Lisolo</h2><p><b>${dollars(P.mois)}</b> ${T("par mois")} · <b>${dollars(P.an)}</b> ${T("par an")}</p>
   ${P.aConfirmer ? `<p class="petit">${T("Prix proposé pour le prototype, à confirmer par APSA.")}</p>` : ""}
   <p class="petit">${T("L'abonnement ouvre les appels et les messages entre utilisateurs Lisolo. Le second numéro, les SMS et les appels vers les téléphones ordinaires sont payés à part, avec le solde.")}</p></div>
  <div class="carte"><h2>${T("Payer par Airtel Money")}</h2>
   <ol class="petit"><li>${T("Envoyez le montant au numéro Airtel Money ci-dessous, avec votre nom comme motif.")}</li><li>${T("Envoyez la preuve de paiement à APSA sur WhatsApp.")}</li><li>${T("APSA active votre abonnement ou vous envoie un code d'activation (LI1…) à coller plus bas.")}</li></ol>
   <p><b>${APSA.tel}</b> <button class="btn petit second" id="copAirtel">${T("Copier le numéro")}</button></p>
   <p class="bientot">${T("Bientôt disponibles")} : ${BIENTOT.map(n => `<span>${e(n)}</span>`).join(" · ")}</p>
   <p class="petit">${T("Ces moyens de paiement seront ouverts plus tard. Un communiqué informera les abonnés dès qu'ils seront disponibles.")}</p>
   <a class="btn" target="_blank" rel="noopener" href="https://wa.me/${APSA.wa}?text=${encodeURIComponent(msg)}">${T("Envoyer la preuve sur WhatsApp")}</a></div>
  <div class="carte"><h2>${T("J'ai un code d'activation")}</h2><textarea id="code" placeholder="LI1.…"></textarea>
   <p class="petit">${T("Le code doit être au même nom que votre compte, ou à votre adresse e-mail.")}</p><button class="btn" id="activer">${T("Activer")}</button></div>`;
  $("#copAirtel").onclick = () => { navigator.clipboard && navigator.clipboard.writeText(APSA.tel.replace(/\s/g, "")); toast(T("Numéro copié")); };
  $("#activer").onclick = ok(async () => { S.moi = (await api("abonnement/activer", { code: $("#code").value })).moi; toast(T("Abonnement activé")); afficher(); });
};

ECRANS.solde = async v => {
  const r = await api("mouvements");
  const msg = `${T("Bonjour APSA, j'ai payé par Airtel Money pour recharger mon solde Lisolo.")} ${T("Nom du compte")} : ${S.moi.nom}. ${T("Numéro Lisolo")} : ${S.moi.numero}. ${T("Montant")} : … $. ${T("Voici la preuve de paiement.")}`;
  v.innerHTML = `${retour()}<h1>${T("Solde et recharge")}</h1>
  <div class="carte centre"><div class="petit">${T("Mon solde")}</div><div class="gros">${dollars(S.moi.solde)}</div>
   <p class="petit">${T("Le solde paie les appels vers les téléphones ordinaires, les SMS et les numéros virtuels. Il n'expire pas. Les appels entre utilisateurs Lisolo ne le touchent pas.")}</p></div>
  <div class="carte"><h2>${T("Recharger")}</h2><ol class="petit"><li>${T("Envoyez le montant de votre choix (5 $, 10 $, 20 $…) par Airtel Money au")} <b>${APSA.tel}</b>.</li><li>${T("Envoyez la preuve sur WhatsApp. APSA ajoute le montant à votre solde.")}</li></ol>
   <p class="bientot">${T("Bientôt disponibles")} : ${BIENTOT.join(" · ")}</p>
   <a class="btn" target="_blank" rel="noopener" href="https://wa.me/${APSA.wa}?text=${encodeURIComponent(msg)}">${T("Envoyer la preuve sur WhatsApp")}</a></div>
  <div class="carte"><h2>${T("Historique")}</h2><table class="tableau">${r.mouvements.map(m => `<tr><td class="petit">${dateHeure(m.cree)}</td><td>${e(m.motif)}</td><td style="text-align:right;color:${m.montant < 0 ? "var(--r)" : "var(--v)"}">${m.montant > 0 ? "+" : ""}${dollars(m.montant)}</td></tr>`).join("") || `<tr><td class="petit">${T("Aucun mouvement.")}</td></tr>`}</table></div>`;
};

ECRANS.numeros = async v => {
  const r = await api("numeros"); S.numeros = r.numeros;
  const F = r.fournisseur;
  v.innerHTML = `${retour()}<h1>${T("Mes numéros (second numéro)")}</h1>
  ${F.numeros ? "" : `<div class="carte orange"><b>${T("Bientôt disponible")}</b><p class="petit">${T("Le second numéro (États-Unis, Royaume-Uni, Canada…) avec appels et SMS arrive dès qu'APSA aura ouvert son compte chez un fournisseur télécom. En attendant, votre numéro Lisolo marche déjà entre utilisateurs.")}</p></div>`}
  <div class="carte liste"><h2>${T("Mes numéros")}</h2>
   <div class="ligne"><div class="rond">L</div><div class="txt"><b>${joli(S.moi.numero)}</b><span class="petit">${T("Numéro Lisolo · gratuit entre utilisateurs · ne change pas")}</span></div></div>
   ${r.numeros.map(n => `<div class="ligne"><div class="rond">${e(n.pays)}</div><div class="txt"><b>${e(n.e164)}${n.alias ? " · " + e(n.alias) : ""}</b>
     <span class="petit">${n.statut === "actif" ? T("Actif jusqu'au") + " " + date(n.echeance) + " · " + T("renouvelé avec le solde") : T("En pause : solde insuffisant au renouvellement")}</span></div>
     ${n.statut === "passif" ? `<button class="btn petit" data-act="${e(n.id)}">${T("Activer")}</button>` : ""}
     <button class="icone" data-ren="${e(n.id)}" title="${T("Renommer")}">✎</button><button class="icone" data-sup="${e(n.id)}" title="${T("Supprimer")}">🗑</button></div>`).join("")}
  </div>
  ${F.numeros ? `<div class="carte"><h2>${T("Obtenir un second numéro")}</h2><p class="petit">${T("Prix")} : ${dollars(r.prixMois)} ${T("par mois, payé avec le solde, renouvelé chaque mois. Les appels et SMS reçus sont gratuits.")}</p>
   <label>${T("Pays")}</label><select id="pays">${r.pays.map(p => `<option>${e(p)}</option>`).join("")}</select>
   <label>${T("Indicatif régional (facultatif)")}</label><input id="ind" inputmode="numeric" placeholder="415">
   <button class="btn" id="chercher">${T("Chercher des numéros")}</button><div id="dispo"></div>
   <p class="petit">${T("Certaines banques et applications refusent les numéros virtuels pour leurs codes. Le numéro est un droit d'usage, pas une propriété : s'il n'est pas renouvelé, il est libéré après 30 jours de pause.")}</p></div>` : ""}`;
  v.querySelectorAll("[data-act]").forEach(b => b.onclick = ok(async () => { await api("numeros/activer", { id: b.dataset.act }); await rafraichirMoi(); ECRANS.numeros(v); }));
  v.querySelectorAll("[data-ren]").forEach(b => b.onclick = ok(async () => { const a = saisir(T("Nom de ce numéro (exemple : Travail)")); if (a == null) return; await api("numeros/modifier", { id: b.dataset.ren, alias: a }); ECRANS.numeros(v); }));
  v.querySelectorAll("[data-sup]").forEach(b => b.onclick = ok(async () => { if (!confirmer(T("Supprimer ce numéro pour toujours ? Ses SMS seront effacés et il ne pourra pas être récupéré."))) return; await api("numeros/supprimer", { id: b.dataset.sup }); ECRANS.numeros(v); }));
  const ch = $("#chercher");
  if (ch) ch.onclick = ok(async () => {
    const pays = $("#pays").value, d = await api("numeros/disponibles?pays=" + pays + "&indicatif=" + encodeURIComponent($("#ind").value));
    $("#dispo").innerHTML = d.numeros.length ? `<div class="liste">${d.numeros.map(x => `<div class="ligne"><div class="txt"><b>${e(x.e164)}</b><span class="petit">${e(x.lieu)} · ${x.voix ? T("appels") : ""} ${x.sms ? "· SMS" : ""}</span></div><button class="btn petit" data-ach="${e(x.e164)}">${T("Choisir")}</button></div>`).join("")}</div>` : `<p class="petit">${T("Aucun numéro trouvé. Essayez un autre indicatif.")}</p>`;
    $("#dispo").querySelectorAll("[data-ach]").forEach(b => b.onclick = ok(async () => {
      if (!confirmer(T("Prendre ce numéro ?") + " " + b.dataset.ach + " · " + dollars(r.prixMois) + " " + T("par mois, payé avec le solde."))) return;
      await api("numeros/acheter", { e164: b.dataset.ach, pays }); toast(T("Numéro ajouté")); await rafraichirMoi(); ECRANS.numeros(v); demarrerTwilio();
    }));
  });
};

ECRANS.cadeau = v => {
  v.innerHTML = `${retour()}<h1>${T("Code cadeau")}</h1><div class="carte"><p class="petit">${T("Un code cadeau d'APSA peut ajouter du crédit à votre solde ou des jours d'abonnement.")}</p><input id="cc" placeholder="LIS-…" autocapitalize="characters"><button class="btn" id="ccok">${T("Utiliser le code")}</button></div>`;
  $("#ccok").onclick = ok(async () => { const r = await api("cadeau", { code: $("#cc").value }); S.moi = r.moi; toast(T("Code accepté") + (r.montant ? " : +" + dollars(r.montant) : "") + (r.jours ? " : +" + r.jours + " " + T("jour(s)") : "")); });
};

ECRANS.verif = v => {
  const F = S.F;
  v.innerHTML = `${retour()}<h1>${T("Vérifier mon numéro personnel")}</h1>
  ${S.moi.telVerifie ? `<div class="carte verte">✔ ${T("Numéro vérifié")} : ${e(S.moi.telPerso)}</div>` : ""}
  ${F.verification ? `<div class="carte"><p class="petit">${T("Pour protéger Lisolo contre les abus, vérifiez votre vrai numéro de téléphone. Il reste privé et n'est jamais montré aux personnes que vous appelez.")}</p>
   <label>${T("Votre numéro (avec l'indicatif)")}</label><input id="vt" inputmode="tel" placeholder="+243 …" value="${e(S.moi.telPerso)}">
   <button class="btn" id="vsms">${T("Recevoir le code par SMS")}</button><button class="btn second" id="vwa">${T("Par WhatsApp")}</button>
   <label>${T("Code reçu")}</label><input id="vc" inputmode="numeric" autocomplete="one-time-code"><button class="btn" id="vok">${T("Vérifier")}</button></div>`
   : `<div class="carte orange">${T("La vérification par SMS arrive avec le second numéro, quand APSA aura branché un fournisseur télécom. Elle n'est pas nécessaire pour les appels entre utilisateurs Lisolo.")}</div>`}`;
  if (!F.verification) return;
  const envoyer = canal => ok(async () => { await api("verif/envoyer", { tel: $("#vt").value, canal }); toast(T("Code envoyé")); });
  $("#vsms").onclick = envoyer("sms"); $("#vwa").onclick = envoyer("whatsapp");
  $("#vok").onclick = ok(async () => { S.moi = (await api("verif/controler", { code: $("#vc").value })).moi; toast(T("Numéro vérifié")); ECRANS.verif(v); });
};

ECRANS.notifications = v => {
  const etat = !("Notification" in window) ? "absent" : Notification.permission;
  v.innerHTML = `${retour()}<h1>${T("Notifications")}</h1><div class="carte">
   <p class="petit">${T("Activez les notifications pour être averti d'un appel ou d'un message quand Lisolo est fermée. Sur iPhone, installez d'abord Lisolo sur l'écran d'accueil.")}</p>
   <p>${etat === "granted" ? "✔ " + T("Notifications activées") : etat === "denied" ? T("Notifications bloquées : autorisez-les dans les réglages du navigateur.") : etat === "absent" ? T("Ce navigateur ne gère pas les notifications.") : ""}</p>
   ${S.vapid ? "" : `<p class="petit">${T("Les notifications quand l'application est fermée seront ouvertes quand APSA aura réglé les clés de notification.")}</p>`}
   <button class="btn" id="nok" ${etat === "absent" ? "disabled" : ""}>${T("Activer les notifications")}</button></div>
  <div class="carte"><h2>${T("Installer Lisolo")}</h2><p class="petit">${T("Android (Chrome) : menu ⋮ > « Ajouter à l'écran d'accueil ». iPhone (Safari) : bouton Partager > « Sur l'écran d'accueil ». Ordinateur : icône d'installation dans la barre d'adresse.")}</p></div>`;
  $("#nok").onclick = ok(async () => { await activerPush(true); ECRANS.notifications(v); });
};

ECRANS.appareils = async v => {
  const r = await api("sessions");
  v.innerHTML = `${retour()}<h1>${T("Mes appareils")}</h1><div class="carte liste">${r.sessions.map(s => `<div class="ligne"><div class="txt"><b>${e(appareil(s.appareil))}${s.actuelle ? " · " + T("cet appareil") : ""}</b><span class="petit">${T("Dernière activité")} : ${dateHeure(s.vu)}</span></div>${s.actuelle ? "" : `<button class="btn petit second" data-r="${e(s.id)}">${T("Déconnecter")}</button>`}</div>`).join("")}</div>
  <button class="btn second" id="tous">${T("Déconnecter tous les appareils")}</button>`;
  v.querySelectorAll("[data-r]").forEach(b => b.onclick = ok(async () => { await api("sessions/revoquer", { id: b.dataset.r }); ECRANS.appareils(v); }));
  $("#tous").onclick = ok(async () => { if (!confirmer(T("Déconnecter tous les appareils, y compris celui-ci ?"))) return; await api("deconnexion", { tous: true }); S.moi = null; afficher(); });
};
function appareil(ua) { ua = ua || ""; const os = /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iPhone / iPad" : /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : T("Appareil"); const nav = /Edg/.test(ua) ? "Edge" : /Chrome/.test(ua) ? "Chrome" : /Firefox/.test(ua) ? "Firefox" : /Safari/.test(ua) ? "Safari" : ""; return os + (nav ? " · " + nav : ""); }

ECRANS.tarifs = async v => {
  const r = await api("tarifs");
  v.innerHTML = `${retour()}<h1>${T("Tarifs des appels")}</h1><div class="carte"><p class="petit">${T("Appels et messages entre utilisateurs Lisolo : gratuits (avec l'abonnement). Vers les téléphones ordinaires : prix par minute, chaque minute commencée est due, payée avec le solde.")}</p>
  <table class="tableau"><tr><th>${T("Destination")}</th><th>${T("Mobile")}</th><th>${T("Fixe")}</th></tr>${r.tarifs.map(t => `<tr><td>${e(t.pays)} (+${e(t.prefixe)})</td><td>${dollars(t.mobile)}</td><td>${dollars(t.fixe)}</td></tr>`).join("")}</table>
  ${S.prix.aConfirmer ? `<p class="petit">${T("Prix proposés pour le prototype, à confirmer par APSA.")}</p>` : ""}${S.F.appelsSortants ? "" : `<p class="petit">${T("Les appels vers les téléphones ordinaires arrivent bientôt.")}</p>`}</div>`;
};

ECRANS.aide = v => {
  const Q = [
    ["Mon correspondant ne m'entend pas, ou l'appel coupe", "Vérifiez la connexion internet des deux côtés (wifi ou données). Autorisez le micro pour Lisolo dans le navigateur. Sur certains réseaux d'entreprise, les appels passent mal : essayez avec les données mobiles."],
    ["Je ne reçois pas les appels", "Gardez Lisolo ouverte, ou installez-la et activez les notifications (Plus > Notifications). Vérifiez que l'appelant ne vous a pas écrit un mauvais numéro Lisolo."],
    ["Puis-je appeler un numéro qui n'a pas Lisolo ?", "Pas encore. Les appels vers tous les téléphones arriveront quand APSA aura branché un fournisseur télécom ; ils seront payés avec le solde."],
    ["Puis-je appeler les secours (police, ambulance) ?", "Non. Lisolo ne permet pas d'appeler les numéros d'urgence. Utilisez votre téléphone habituel."],
    ["Mon essai est fini : que se passe-t-il ?", "Vous recevez toujours les appels et les messages. Pour appeler et écrire, prenez l'abonnement (Plus > Abonnement)."],
    ["Comment bloquer quelqu'un ?", "Dans Contacts, appuyez sur 🚫 à côté du numéro. Il ne pourra plus vous appeler ni vous écrire."],
    ["J'ai changé de téléphone", "Connectez-vous avec la même adresse e-mail : vos contacts, messages, solde et numéros sont gardés sur le serveur."]
  ];
  v.innerHTML = `${retour()}<h1>${T("Aide et dépannage")}</h1>${Q.map(([q, r]) => `<details class="carte"><summary><b>${T(q)}</b></summary><p class="petit">${T(r)}</p></details>`).join("")}
  <div class="carte"><h2>${T("Signaler un abus")}</h2><label>${T("Numéro concerné")}</label><input id="sn" inputmode="tel"><label>${T("Ce qui s'est passé")}</label><textarea id="sm"></textarea><button class="btn" id="sok">${T("Envoyer le signalement")}</button></div>
  <div class="carte"><h2>${T("Contacter APSA")}</h2><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${APSA.wa}?text=${encodeURIComponent(T("Bonjour APSA, j'ai besoin d'aide avec Lisolo.") + " " + T("Numéro Lisolo") + " : " + S.moi.numero)}">WhatsApp ${APSA.tel}</a><p class="petit">${APSA.mail}</p></div>`;
  $("#sok").onclick = ok(async () => { await api("signaler", { numero: $("#sn").value, motif: $("#sm").value }); toast(T("Merci, APSA va examiner ce signalement.")); $("#sn").value = $("#sm").value = ""; });
};

/* ---------------- Gestion APSA ---------------- */
ECRANS.admin = async v => {
  const p = params(), o = p.get("o") || "stats";
  const O = [["stats", "Tableau de bord"], ["comptes", "Comptes"], ["cadeaux", "Codes cadeaux"], ["tarifs", "Tarifs"], ["reglages", "Réglages"], ["signalements", "Signalements"], ["journal", "Journal"]];
  let h = `${retour()}<h1>${T("Gestion APSA")}</h1><div class="onglets">${O.map(([k, t]) => `<a href="#admin?o=${k}" class="${o === k ? "actif" : ""}">${T(t)}</a>`).join("")}</div>`;
  if (o === "stats") {
    const s = await api("admin/stats");
    h += `<div class="carte"><table class="tableau">${[["Comptes", s.comptes], ["Nouveaux (24 h)", s.nouveaux], ["Abonnés", s.abonnes], ["En essai", s.essais], ["Appels (24 h)", s.appels24h], ["Messages (24 h)", s.messages24h], ["Signalements à traiter", s.signalements]].map(([k, x]) => `<tr><td>${T(k)}</td><td><b>${x}</b></td></tr>`).join("")}</table></div>
    <div class="carte"><h2>${T("État des services")}</h2><table class="tableau">
     <tr><td>${T("Appels et messages entre utilisateurs")}</td><td>✔ ${T("en marche")}</td></tr>
     <tr><td>${T("Relais TURN (appels sur réseaux difficiles)")}</td><td>${s.turn ? "✔" : "○ " + T("à régler")}</td></tr>
     <tr><td>${T("Notifications application fermée")}</td><td>${s.push ? "✔" : "○ " + T("à régler")}</td></tr>
     <tr><td>${T("Fournisseur télécom (Twilio)")}</td><td>${s.twilioConfigure ? (s.fournisseur.actif ? "✔ " + T("actif") : "○ " + T("configuré, éteint")) : "○ " + T("non configuré")}</td></tr>
     <tr><td>${T("Appels vers téléphones")}</td><td>${s.fournisseur.appelsSortants ? "✔" : "○"}</td></tr><tr><td>${T("Vérification du numéro personnel")}</td><td>${s.fournisseur.verification ? "✔" : "○"}</td></tr><tr><td>${T("Numéros partagés (pool)")}</td><td>${s.fournisseur.pool ? "✔" : "○"}</td></tr></table>
     <p class="petit">${T("Les réglages secrets se font dans Cloudflare > Worker lisolo > Paramètres > Variables et secrets (voir le fichier FOURNISSEUR.md).")}</p></div>`;
  }
  if (o === "comptes") {
    const r = await api("admin/comptes?q=" + encodeURIComponent(p.get("q") || ""));
    h += `<div class="carte" style="display:flex;gap:8px"><input id="aq" placeholder="${T("Nom, e-mail ou numéro Lisolo")}" value="${e(p.get("q") || "")}"><button class="btn" id="aqok" style="margin:0">${T("Chercher")}</button></div>
    ${r.comptes.map(c => `<div class="carte"><b>${e(c.nom)}</b> · ${joli(c.numero || "")} · ${e(c.email)}${c.role === "admin" ? " · admin" : ""}<br>
      <span class="petit">${T("Solde")} ${dollars(c.solde)} · ${c.abo.abonne ? T("Abonné jusqu'au") + " " + date(c.abo.aboFin) : c.abo.essai ? T("Essai jusqu'au") + " " + date(c.abo.essaiFin) : T("Sans abonnement")} · ${T("statut")} ${e(c.statut)} · ${T("inscrit le")} ${date(c.cree)}</span><br>
      <button class="btn petit" data-cr="${e(c.id)}">${T("Créditer le solde")}</button><button class="btn petit" data-ab="${e(c.id)}">${T("Prolonger l'abonnement")}</button>
      <button class="btn petit ${c.statut === "suspendu" ? "" : "rouge"}" data-st="${e(c.id)}" data-v="${c.statut === "suspendu" ? "actif" : "suspendu"}">${c.statut === "suspendu" ? T("Réactiver") : T("Suspendre")}</button></div>`).join("")}`;
    v.innerHTML = h;
    $("#aqok").onclick = () => location.hash = "#admin?o=comptes&q=" + encodeURIComponent($("#aq").value);
    v.querySelectorAll("[data-cr]").forEach(b => b.onclick = ok(async () => { const m = saisir(T("Montant en dollars à ajouter (négatif pour retirer)")); if (!m) return; const mo = saisir(T("Motif"), T("Recharge Airtel Money")); await api("admin/crediter", { id: b.dataset.cr, montant: Number(m.replace(",", ".")), motif: mo }); toast(T("Solde mis à jour")); ECRANS.admin(v); }));
    v.querySelectorAll("[data-ab]").forEach(b => b.onclick = ok(async () => { const j = saisir(T("Nombre de jours à ajouter (31 = 1 mois, 365 = 1 an)"), "31"); if (!j) return; await api("admin/abonnement", { id: b.dataset.ab, jours: parseInt(j, 10) }); toast(T("Abonnement prolongé")); ECRANS.admin(v); }));
    v.querySelectorAll("[data-st]").forEach(b => b.onclick = ok(async () => { if (!confirmer(T("Confirmer ?"))) return; await api("admin/statut", { id: b.dataset.st, statut: b.dataset.v }); ECRANS.admin(v); }));
    return;
  }
  if (o === "cadeaux") {
    const r = await api("admin/cadeaux");
    h += `<div class="carte"><h2>${T("Créer un code cadeau")}</h2><label>${T("Code (vide = créé au hasard)")}</label><input id="gc"><label>${T("Crédit en dollars")}</label><input id="gm" inputmode="decimal" value="0"><label>${T("Jours d'abonnement offerts")}</label><input id="gj" inputmode="numeric" value="0">
     <label>${T("Nombre de personnes qui peuvent l'utiliser")}</label><input id="gx" inputmode="numeric" value="1"><label>${T("Date de fin (facultatif)")}</label><input id="ge" type="date"><label>${T("Note")}</label><input id="gn"><button class="btn" id="gok">${T("Créer")}</button></div>
    <div class="carte"><table class="tableau"><tr><th>Code</th><th>${T("Crédit")}</th><th>${T("Jours")}</th><th>${T("Utilisé")}</th></tr>${r.cadeaux.map(g => `<tr><td><b>${e(g.code)}</b><br><span class="petit">${e(g.note || "")}${g.expire ? " · " + T("fin") + " " + date(g.expire) : ""}</span></td><td>${dollars(g.montant)}</td><td>${g.jours}</td><td>${g.usages}/${g.max}</td></tr>`).join("")}</table></div>`;
    v.innerHTML = h;
    $("#gok").onclick = ok(async () => { await api("admin/cadeaux", { code: $("#gc").value, montant: Number($("#gm").value.replace(",", ".")), jours: $("#gj").value, max: $("#gx").value, expire: $("#ge").value, note: $("#gn").value }); toast(T("Code créé")); ECRANS.admin(v); });
    return;
  }
  if (o === "tarifs") {
    const r = await api("tarifs");
    h += `<div class="carte"><h2>${T("Ajouter ou modifier un tarif")}</h2><label>${T("Indicatif (exemple : 243)")}</label><input id="ti" inputmode="numeric"><label>${T("Pays")}</label><input id="tp"><label>${T("Prix de vente par minute vers mobile ($)")}</label><input id="tm" inputmode="decimal"><label>${T("Vers fixe ($)")}</label><input id="tf" inputmode="decimal"><button class="btn" id="tok">${T("Enregistrer")}</button>
    <p class="petit">${T("Fixez les prix au-dessus du coût du fournisseur (devis écrit), sinon APSA perd de l'argent à chaque appel.")}</p></div>
    <div class="carte"><table class="tableau">${r.tarifs.map(t => `<tr><td>+${e(t.prefixe)} ${e(t.pays)}</td><td>${dollars(t.mobile)}</td><td>${dollars(t.fixe)}</td><td><button class="icone" data-tsup="${e(t.prefixe)}">🗑</button></td></tr>`).join("")}</table></div>`;
    v.innerHTML = h;
    $("#tok").onclick = ok(async () => { await api("admin/tarifs", { prefixe: $("#ti").value, pays: $("#tp").value, mobile: Number($("#tm").value.replace(",", ".")), fixe: Number(($("#tf").value || $("#tm").value).replace(",", ".")) }); ECRANS.admin(v); });
    v.querySelectorAll("[data-tsup]").forEach(b => b.onclick = ok(async () => { await api("admin/tarifs", { prefixe: b.dataset.tsup, supprimer: true }); ECRANS.admin(v); }));
    return;
  }
  if (o === "reglages") {
    const r = await api("admin/reglages"), R = r.reglages;
    const n = (k, t) => `<label>${T(t)}</label><input id="r_${k}" inputmode="decimal" value="${e(R[k])}">`, b = (k, t) => `<label style="font-weight:400"><input type="checkbox" id="r_${k}" style="width:auto" ${R[k] ? "checked" : ""}> ${T(t)}</label>`;
    h += `<div class="carte"><h2>${T("Abonnement")}</h2>${n("essaiJours", "Jours d'essai gratuit (nouveaux comptes)")}${n("prixMois", "Prix par mois ($)")}${n("prixAn", "Prix par an ($)")}${b("prixAConfirmer", "Afficher « prix à confirmer »")}</div>
    <div class="carte"><h2>${T("Fournisseur télécom")}</h2>${r.twilioConfigure ? "" : `<p class="petit" style="color:var(--o)">${T("Twilio n'est pas encore configuré dans Cloudflare : ces réglages resteront sans effet.")}</p>`}
     ${b("fournisseurActif", "Fournisseur actif (numéros, SMS, appels vers téléphones)")}${n("prixNumeroMois", "Prix d'un numéro virtuel par mois ($)")}${n("prixSms", "Prix d'un SMS envoyé ($)")}
     <label>${T("Pays des numéros proposés (codes, exemple : US GB CA)")}</label><input id="r_paysNumeros" value="${e((R.paysNumeros || []).join(" "))}">
     <label>${T("Numéros partagés pour les appels (pool, achetés dans Twilio, format +1…)")}</label><textarea id="r_pool">${e((R.pool || []).join("\n"))}</textarea>
     ${b("verifObligatoire", "Exiger la vérification du numéro personnel avant achat et appels payants")}</div>
    <div class="carte"><h2>${T("Protection contre les abus")}</h2>${n("maxAppelsMinute", "Appels au plus par minute et par compte")}${n("maxMessagesMinute", "Messages au plus par minute et par compte")}</div>
    <button class="btn" id="rok">${T("Enregistrer les réglages")}</button>`;
    v.innerHTML = h;
    $("#rok").onclick = ok(async () => {
      const c = {}; ["essaiJours", "prixMois", "prixAn", "prixNumeroMois", "prixSms", "maxAppelsMinute", "maxMessagesMinute"].forEach(k => c[k] = Number($("#r_" + k).value.replace(",", ".")));
      ["prixAConfirmer", "fournisseurActif", "verifObligatoire"].forEach(k => c[k] = $("#r_" + k).checked); c.paysNumeros = $("#r_paysNumeros").value; c.pool = $("#r_pool").value;
      await api("admin/reglages", c); toast(T("Réglages enregistrés")); await rafraichirMoi();
    });
    return;
  }
  if (o === "signalements") {
    const r = await api("admin/signalements");
    h += r.signalements.map(s => `<div class="carte ${s.traite ? "grise" : ""}"><b>${e(joli(s.cible))}</b> · <span class="petit">${dateHeure(s.cree)}</span><p>${e(s.motif)}</p>${s.traite ? T("Traité") : `<button class="btn petit" data-tr="${e(s.id)}">${T("Marquer comme traité")}</button>`}</div>`).join("") || `<div class="carte petit">${T("Aucun signalement.")}</div>`;
    v.innerHTML = h;
    v.querySelectorAll("[data-tr]").forEach(b => b.onclick = ok(async () => { await api("admin/signalements", { id: b.dataset.tr }); ECRANS.admin(v); }));
    return;
  }
  if (o === "journal") { const r = await api("admin/journal"); h += `<div class="carte"><table class="tableau">${r.journal.map(j => `<tr><td class="petit">${dateHeure(j.cree)}</td><td>${e(j.action)}</td><td class="petit">${e(j.detail)}</td></tr>`).join("")}</table></div>`; }
  v.innerHTML = h;
};

/* ---------------- Sons ---------------- */
let AC = null;
function ac() { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); return AC; }
function ton(f1, f2, ms, vol) { try { const c = ac(), g = c.createGain(); g.gain.value = vol || 0.08; g.connect(c.destination); [f1, f2].filter(Boolean).forEach(f => { const o = c.createOscillator(); o.frequency.value = f; o.connect(g); o.start(); o.stop(c.currentTime + ms / 1000); }); } catch (x) { } }
const DTMF = { "1": [697, 1209], "2": [697, 1336], "3": [697, 1477], "4": [770, 1209], "5": [770, 1336], "6": [770, 1477], "7": [852, 1209], "8": [852, 1336], "9": [852, 1477], "*": [941, 1209], "0": [941, 1336], "#": [941, 1477] };
function bip(c) { const d = DTMF[c]; if (d) ton(d[0], d[1], 120); }
let sonnerie = null;
function sonner(type) {
  arreterSon();
  const f = type === "entrant" ? () => { ton(880, 0, 400, 0.15); setTimeout(() => ton(660, 0, 400, 0.15), 450); if (navigator.vibrate) navigator.vibrate([400, 200, 400]); } : () => ton(440, 480, 1500, 0.06);
  f(); sonnerie = setInterval(f, type === "entrant" ? 2500 : 4000);
}
function arreterSon() { if (sonnerie) clearInterval(sonnerie); sonnerie = null; if (navigator.vibrate) navigator.vibrate(0); }

/* ---------------- Appels entre utilisateurs (WebRTC) ---------------- */
function connecterWS() {
  if (!S.moi || (S.ws && S.ws.readyState <= 1)) return;
  const ws = new (DEMO ? DEMO.WebSocket : WebSocket)((location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/api/ws");
  S.ws = ws;
  ws.onopen = () => { S.wsOk = true; S.essaisWS = 0; if (location.hash.startsWith("#clavier") || !location.hash) afficher(); };
  ws.onclose = () => { S.wsOk = false; if (S.ws === ws) S.ws = null; if (S.moi) setTimeout(connecterWS, Math.min(30000, 1000 * Math.pow(2, S.essaisWS = (S.essaisWS || 0) + 1))); };
  ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (x) { return; } recevoir(m); };
}
setInterval(() => { if (S.ws && S.ws.readyState === 1) S.ws.send(JSON.stringify({ t: "ping" })); }, 25000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") connecterWS(); });
const envoyerWS = m => { if (S.ws && S.ws.readyState === 1) { S.ws.send(JSON.stringify(m)); return true; } return false; };

async function ice() { try { return (await api("ice")).iceServers; } catch (x) { return [{ urls: "stun:stun.cloudflare.com:3478" }]; } }
/* Attendre la fin de la collecte des candidats (au plus 2,5 s) : l'offre part complète, même si l'autre est hors ligne */
function collecte(pc) { return new Promise(r => { if (pc.iceGatheringState === "complete") return r(); const t = setTimeout(r, 2500); pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") { clearTimeout(t); r(); } }); }); }
async function micro() {
  if (DEMO) return DEMO.micro();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error(T("Ce navigateur ne permet pas les appels. Ouvrez Lisolo dans Chrome ou Safari, depuis son adresse https."));
  try { return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
  catch (x) { throw new Error(T("Autorisez le micro pour Lisolo, puis réessayez.")); }
}
function nouveauPC(iceServers, A) {
  const pc = new (DEMO ? DEMO.RTCPeerConnection : RTCPeerConnection)({ iceServers });
  pc.ontrack = ev => { const a = $("#sonDistant"); a.srcObject = ev.streams[0]; a.play().catch(() => { }); };
  pc.onicecandidate = ev => { if (ev.candidate && A.offreEnvoyee) envoyerWS({ t: "ice", id: A.id, candidat: ev.candidate }); };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === "connected") { if (!A.debut) { A.debut = Date.now(); A.etat = T("En communication"); } ecranAppel(); }
    if (pc.connectionState === "failed") { toast(T("La connexion a échoué. Vérifiez internet des deux côtés.")); finAppel("raccrocher"); }
  };
  return pc;
}
async function composer(saisie, ligne) {
  const t = String(saisie || "").replace(/\s/g, "");
  if (!t) return toast(T("Écrivez un numéro."));
  if (S.appel) return toast(T("Un appel est déjà en cours."));
  if (numLisolo(t)) return appelLisolo(t);
  const n = intl(t);
  if (!n) throw new Error(T("Numéro Lisolo : 8 chiffres. Téléphone : commencez par + et l'indicatif du pays."));
  if (!S.F.appelsSortants) throw new Error(T("Les appels vers les téléphones ordinaires arrivent bientôt. Pour l'instant, appelez les utilisateurs Lisolo avec leur numéro à 8 chiffres."));
  return appelTelephone(n, ligne);
}
async function appelLisolo(num) {
  if (!S.moi.abo.ouvert) { location.hash = "#abonnement"; throw new Error(T("Votre essai gratuit est terminé. Abonnez-vous pour appeler.")); }
  if (!S.wsOk) { connecterWS(); throw new Error(T("Connexion au serveur d'appels… Réessayez dans quelques secondes.")); }
  const A = S.appel = { id: (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)).toLowerCase(), sens: "sortant", num, nom: nomDe(num), etat: T("Préparation…"), muet: false };
  ecranAppel();
  try {
    A.flux = await micro();
    A.pc = nouveauPC(await ice(), A);
    A.flux.getTracks().forEach(tr => A.pc.addTrack(tr, A.flux));
    await A.pc.setLocalDescription(await A.pc.createOffer());
    await collecte(A.pc);
    if (S.appel !== A) return;
    A.etat = T("Appel en cours…"); ecranAppel();
    envoyerWS({ t: "appel", id: A.id, vers: num, offre: A.pc.localDescription });
    A.offreEnvoyee = true;
    A.minuteur = setTimeout(() => { if (S.appel === A && !A.debut) { toast(T("Pas de réponse.")); finAppel("annuler"); } }, 45000);
  } catch (x) { nettoyer(); throw x; }
}
async function recevoir(m) {
  if (m.t === "pong") return;
  if (m.t === "message") { S.nonLus++; nav(); const h = location.hash; if (h.startsWith("#conv") || h.startsWith("#messages")) afficher(); else { toast("💬 " + (nomDe(m.m.de_num) || joli(m.m.de_num)) + " : " + m.m.texte.slice(0, 60)); ton(988, 0, 150, 0.08); } notifierSiCache(T("Nouveau message"), m.m.texte.slice(0, 80)); return; }
  if (m.t === "appel") {
    if (S.appel) { if (S.appel.id !== m.id) envoyerWS({ t: "occupe", id: m.id }); return; }
    S.appel = { id: m.id, sens: "entrant", num: m.de.numero, nom: nomDe(m.de.numero) || m.de.nom, offre: m.offre, etat: T("Appel entrant") };
    sonner("entrant"); ecranAppel(); notifierSiCache(T("Appel Lisolo"), (S.appel.nom || joli(S.appel.num)) + " " + T("vous appelle"));
    return;
  }
  const A = S.appel; if (!A || A.id !== m.id) return;
  if (m.t === "sonne") { A.etat = m.horsLigne ? T("Le correspondant n'est pas connecté : il reçoit une notification…") : T("Ça sonne…"); sonner("sortant"); ecranAppel(); return; }
  if (m.t === "reponse") { arreterSon(); clearTimeout(A.minuteur); A.etat = T("Connexion…"); ecranAppel(); await A.pc.setRemoteDescription(m.reponse); (A.attente || []).forEach(c => A.pc.addIceCandidate(c).catch(() => { })); A.attente = []; return; }
  if (m.t === "ice") { if (A.pc && A.pc.remoteDescription) A.pc.addIceCandidate(m.candidat).catch(() => { }); else (A.attente = A.attente || []).push(m.candidat); return; }
  if (m.t === "pris_ailleurs") { if (A.sens === "entrant" && !A.pc) { nettoyer(); } return; }
  const fins = { refuser: "Appel refusé.", occupe: "Le correspondant est déjà en ligne.", raccrocher: "Appel terminé.", annuler: "Appel manqué." };
  if (fins[m.t]) { toast(T(fins[m.t])); nettoyer(); return; }
  if (m.t === "erreur") {
    const msg = { abonnement: "Votre essai gratuit est terminé. Abonnez-vous pour appeler.", inconnu: "Ce numéro Lisolo n'existe pas.", soi: "C'est votre propre numéro.", limite: "Trop d'appels en peu de temps. Attendez une minute.", indisponible: "Ce correspondant n'est pas disponible.", compte: "Votre compte ne peut pas appeler.", id: "Erreur. Réessayez.", serveur: "Erreur du serveur. Réessayez." }[m.code] || "Erreur. Réessayez.";
    toast(T(msg), 5000); nettoyer(); if (m.code === "abonnement") location.hash = "#abonnement";
  }
}
async function decrocher() {
  const A = S.appel; if (!A || A.sens !== "entrant") return;
  arreterSon();
  if (A.twilio) { A.twilio.accept(); A.etat = T("En communication"); A.debut = Date.now(); ecranAppel(); return; }
  A.etat = T("Connexion…"); A.reponduLocal = true; ecranAppel();
  try {
    A.flux = await micro();
    A.pc = nouveauPC(await ice(), A);
    A.flux.getTracks().forEach(tr => A.pc.addTrack(tr, A.flux));
    await A.pc.setRemoteDescription(A.offre);
    await A.pc.setLocalDescription(await A.pc.createAnswer());
    await collecte(A.pc);
    envoyerWS({ t: "reponse", id: A.id, reponse: A.pc.localDescription }); A.offreEnvoyee = true;
  } catch (x) { toast(x.message, 5000); finAppel("refuser"); }
}
function finAppel(type) {
  const A = S.appel; if (!A) return;
  if (A.twilio) { try { type === "refuser" ? A.twilio.reject() : A.twilio.disconnect(); } catch (x) { } nettoyer(); return; }
  envoyerWS({ t: type || (A.debut ? "raccrocher" : A.sens === "entrant" ? "refuser" : "annuler"), id: A.id });
  nettoyer();
}
function nettoyer() {
  const A = S.appel; arreterSon();
  if (A) { clearTimeout(A.minuteur); clearInterval(A.chrono); try { A.pc && A.pc.close(); } catch (x) { } try { A.flux && A.flux.getTracks().forEach(t => t.stop()); } catch (x) { } }
  S.appel = null; $("#sonDistant").srcObject = null; ecranAppel();
  if (location.hash.startsWith("#appels")) afficher();
}
function muet() { const A = S.appel; if (!A) return; A.muet = !A.muet; if (A.twilio) A.twilio.mute(A.muet); else if (A.flux) A.flux.getAudioTracks().forEach(t => t.enabled = !A.muet); ecranAppel(); }
function clavierAppel(c) { const A = S.appel; if (A && A.twilio) A.twilio.sendDigits(c); bip(c); }
function ecranAppel() {
  const d = $("#ecranAppel"), A = S.appel;
  if (!A) { d.style.display = "none"; d.innerHTML = ""; return; }
  d.style.display = "flex";
  const entrantSonne = A.sens === "entrant" && !A.debut && !A.reponduLocal;
  d.innerHTML = `<img src="logo-apsa.png" alt="APSA"><div class="qui">${e(A.nom || joli(A.num))}</div><div class="num">${e(joli(A.num))}${A.ligneTxt ? " · " + e(A.ligneTxt) : ""}</div>
   <div class="etat" id="etatAppel">${e(A.etat || "")}</div>
   <div class="boutons">${entrantSonne ? `<div><button class="rouge" id="bRef">✕</button><span>${T("Refuser")}</span></div><div><button class="vert" id="bDec">📞</button><span>${T("Répondre")}</span></div>`
    : `<div><button id="bMuet" class="${A.muet ? "on" : ""}">${A.muet ? "🔇" : "🎤"}</button><span>${T("Muet")}</span></div>${A.twilio ? `<div><button id="bClav">#</button><span>${T("Clavier")}</span></div>` : ""}<div><button class="rouge" id="bRac">✕</button><span>${T("Raccrocher")}</span></div>`}</div>
   <div id="clavAppel" style="display:none" class="clavier">${"123456789*0#".split("").map(c => `<button data-k="${c}" style="color:#1b2430">${c}</button>`).join("")}</div>`;
  if (entrantSonne) { $("#bRef").onclick = () => finAppel("refuser"); $("#bDec").onclick = decrocher; }
  else { $("#bMuet").onclick = muet; $("#bRac").onclick = () => finAppel(); const k = $("#bClav"); if (k) k.onclick = () => { const c = $("#clavAppel"); c.style.display = c.style.display === "none" ? "grid" : "none"; }; d.querySelectorAll("[data-k]").forEach(b => b.onclick = () => clavierAppel(b.dataset.k)); }
  clearInterval(A.chrono);
  if (A.debut) A.chrono = setInterval(() => { const x = $("#etatAppel"); if (x && S.appel === A) x.textContent = T("En communication") + " · " + duree(Math.floor((Date.now() - A.debut) / 1000)); }, 1000);
}

/* ---------------- Appels vers téléphones (fournisseur Twilio, quand APSA l'a branché) ---------------- */
function chargerScript(src) { return new Promise((r, j) => { if (document.querySelector(`script[src="${src}"]`)) return r(); const s = document.createElement("script"); s.src = src; s.onload = r; s.onerror = j; document.head.appendChild(s); }); }
async function demarrerTwilio() {
  if (!S.F.appelsSortants || S.twilio) return;
  try {
    await chargerScript("https://cdn.jsdelivr.net/npm/@twilio/voice-sdk@2/dist/twilio.min.js");
    const { jeton } = await api("voix/jeton");
    const dev = new window.Twilio.Device(jeton, { codecPreferences: ["opus", "pcmu"], closeProtection: true });
    dev.on("tokenWillExpire", async () => { try { dev.updateToken((await api("voix/jeton")).jeton); } catch (x) { } });
    dev.on("incoming", call => {
      if (S.appel) return call.reject();
      const de = call.parameters.From || "";
      S.appel = { id: "tw", sens: "entrant", num: de, nom: nomDe(de), twilio: call, etat: T("Appel entrant"), ligneTxt: T("sur votre second numéro") };
      call.on("disconnect", nettoyer); call.on("cancel", nettoyer); call.on("reject", nettoyer);
      sonner("entrant"); ecranAppel(); notifierSiCache(T("Appel entrant"), de);
    });
    await dev.register(); S.twilio = dev;
  } catch (x) { console.log("Twilio", x); }
}
async function appelTelephone(num, ligne) {
  await demarrerTwilio();
  if (!S.twilio) throw new Error(T("Les appels vers les téléphones ne sont pas disponibles pour le moment."));
  const A = S.appel = { id: "tw", sens: "sortant", num, nom: nomDe(num), etat: T("Appel en cours…"), ligneTxt: ligne === "pool" ? T("numéro partagé") : "" };
  ecranAppel();
  try {
    const call = await S.twilio.connect({ params: { To: num, ligne: ligne || "pool" } });
    A.twilio = call;
    call.on("accept", () => { A.debut = Date.now(); A.etat = T("En communication"); ecranAppel(); });
    call.on("disconnect", () => { nettoyer(); rafraichirMoi(); }); call.on("cancel", nettoyer); call.on("error", er => { toast(T("Appel impossible.") + " " + (er.message || ""), 5000); nettoyer(); });
  } catch (x) { nettoyer(); throw x; }
}

/* ---------------- Notifications ---------------- */
function notifierSiCache(titre, corps) {
  if (document.visibilityState === "visible" || !("Notification" in window) || Notification.permission !== "granted") return;
  navigator.serviceWorker && navigator.serviceWorker.ready.then(r => r.showNotification(titre, { body: corps, icon: "icone-192.png", tag: "lisolo", renotify: true })).catch(() => { });
}
async function activerPush(demander) {
  if (!("Notification" in window) || !navigator.serviceWorker) return;
  if (Notification.permission === "default" && demander) await Notification.requestPermission();
  if (Notification.permission !== "granted" || !S.vapid) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(S.vapid.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((S.vapid.length + 3) % 4)), c => c.charCodeAt(0)) });
    await api("push/abonner", { endpoint: sub.endpoint });
  } catch (x) { console.log("push", x); }
}

/* ---------------- Démarrage ---------------- */
function erreurVisible(m) { const v = document.getElementById("vue"); if (v && /Chargement/.test(v.textContent)) v.innerHTML = `<div class="carte rouge"><b>Lisolo n'a pas pu démarrer.</b><p class="petit">${e(m)}</p><button class="btn" onclick="location.reload()">Réessayer</button></div>`; }
window.addEventListener("error", ev => erreurVisible((ev.message || "Erreur") + (ev.filename ? " (" + ev.filename.split("/").pop() + ":" + ev.lineno + ")" : "")));
window.addEventListener("unhandledrejection", ev => erreurVisible(String((ev.reason && ev.reason.message) || ev.reason || "Erreur")));
async function rafraichirMoi() { const r = await api("moi"); S.moi = r.moi; S.F = r.fournisseur; S.prix = r.prix; S.vapid = r.vapid; return r; }
async function demarrer() {
  await rafraichirMoi();
  if (S.moi.langue && S.moi.langue !== LANGUE && !lire("lisolo-langue")) LANGUE = S.moi.langue;
  await chargerContacts();
  try { S.numeros = (await api("numeros")).numeros; } catch (x) { }
  try { const c = await api("conversations"); S.nonLus = c.conversations.reduce((a, x) => a + x.nonLus, 0); } catch (x) { }
  connecterWS(); activerPush(false); demarrerTwilio();
  afficher();
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => { });
demarrer().catch(() => { S.moi = null; afficher().catch(x => erreurVisible(x.message)); });

})();
