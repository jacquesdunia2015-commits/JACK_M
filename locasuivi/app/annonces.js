/* LocaSuivi — espace « Annonces » (en ligne) : bailleurs, locataires et administrateur APSA.
   Les bailleurs abonnés déposent des maisons à louer (photos, vidéos). Les locataires abonnés les consultent et
   demandent à APSA d'être mis en contact. Seul l'administrateur voit les coordonnées des deux côtés.
   Le serveur est src/worker.js (Cloudflare). Sans internet, cet espace affiche un message ; le reste de LocaSuivi marche hors ligne. */
"use strict";
(function () {
const U = () => window.LocaSuivi.ui;
const T = (s, v) => U().T(s, v), esc = v => U().esc(v);
let ETAT = null, SOUS = "", CACHE = {}, DOCS = {}, FILTRE = { lieu: "", type: "", loyerMax: "", chambres: "" }, ENVOI = false;
const zone = () => document.getElementById("vue");
const ABO = () => U().ABO;
const dateHeure = ms => { if (!ms) return "—"; const d = new Date(ms); return d.toLocaleDateString(U().locale(), { day: "2-digit", month: "2-digit", year: "numeric" }) + " " + d.toLocaleTimeString(U().locale(), { hour: "2-digit", minute: "2-digit" }); };
const fmtD = s => U().fmtD(s);
const chiffres = t => String(t || "").replace(/[^\d]/g, "");
const lieuDe = b => [b.quartier, b.commune, b.ville || b.territoire || b.village, b.province].filter(Boolean).join(", ");

/* ---------- Appels au serveur ---------- */
class ErreurServeur extends Error { constructor(m, s) { super(m); this.statut = s; } }
async function api(methode, chemin, corps, brut) {
  let r;
  try {
    r = await fetch("/api/" + chemin, { method: methode, credentials: "same-origin", headers: Object.assign({ "X-LocaSuivi": "1" }, brut ? { "Content-Type": "application/octet-stream" } : corps !== undefined ? { "Content-Type": "application/json" } : {}), body: brut || (corps !== undefined ? JSON.stringify(corps) : undefined) });
  } catch (e) { throw new ErreurServeur(T("Pas de connexion internet. L'espace Annonces marche seulement en ligne."), 0); }
  const type = r.headers.get("Content-Type") || "";
  if (!type.includes("json")) throw new ErreurServeur(T("Le serveur des annonces n'est pas encore en service à cette adresse."), -1);
  const d = await r.json();
  if (!r.ok) throw new ErreurServeur(d.erreur || T("Erreur du serveur. Réessayez dans un instant."), r.status);
  return d;
}
async function chargerEtat() { ETAT = await api("GET", "etat"); return ETAT; }

/* ---------- Petits morceaux d'interface ---------- */
const pill = (txt, cl) => `<span class="pill p-${cl}">${esc(txt)}</span>`;
const STATUT_ANNONCE = { attente: ["En attente de vérification", "orange"], publiee: ["Publiée", "vert"], refusee: ["Refusée", "rouge"], retiree: ["Retirée", "gris"] };
const STATUT_DEMANDE = { nouvelle: ["Nouvelle", "orange"], en_cours: ["En cours", "bleu"], mis_en_contact: ["Mis en contact", "vert"], close: ["Fermée", "gris"] };
const pillAnnonce = s => pill(T((STATUT_ANNONCE[s] || [s])[0]), (STATUT_ANNONCE[s] || [0, "gris"])[1]);
const pillDemande = s => pill(T((STATUT_DEMANDE[s] || [s])[0]), (STATUT_DEMANDE[s] || [0, "gris"])[1]);
const ROLES = { bailleur: "Bailleur", locataire: "Locataire", admin: "Administrateur" };
const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const TYPES = ["Maison", "Appartement", "Studio", "Chambre", "Boutique ou local", "Terrain", "Autre"];
const inp = (nom, lib, val = "", extra = "") => `<label><span>${T(lib)}</span><input name="${nom}" value="${esc(val)}" ${extra}></label>`;
const sel = (nom, lib, liste, val) => `<label><span>${T(lib)}</span><select name="${nom}">${liste.map(([v, t]) => `<option value="${esc(v)}"${v === val ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`;
const CONSENTEMENT = () => `<label class="case"><input type="checkbox" name="consentement" value="1" required> <span>${T("J'accepte qu'APSA garde ces informations pour me mettre en contact. Elles ne sont montrées à aucun autre utilisateur et ne sont jamais vendues. Je peux demander leur suppression à tout moment (Mon compte, ou WhatsApp {t}).", { t: ABO().telephone })}</span></label>`;
const motif = abo => abo.type === "admin" ? "" : abo.type === "essai" ? T("Essai gratuit jusqu'au {d}.", { d: fmtD(abo.fin) }) : abo.type === "abonne" ? T("Abonné jusqu'au {d}.", { d: fmtD(abo.fin) }) : T("Essai ou abonnement terminé le {d}.", { d: fmtD(abo.fin) });
const prixTexte = role => role === "locataire"
  ? T("Locataire : 1 mois gratuit, puis à partir de {p} $ par mois.", { p: ABO().locataire?.prixMois || 2 })
  : T("Bailleur : 30 jours gratuits, puis {a} $ par mois pendant 6 mois, ensuite {b} $ par mois. Grandes agences : {c} $ puis {d} $ par mois.", { a: ABO().formules?.[0]?.lancement || 3, b: ABO().formules?.[0]?.prixMois || 5, c: ABO().formules?.[1]?.lancement || 5, d: ABO().formules?.[1]?.prixMois || 10 });

/* ---------- Exports (Excel, Word, PDF, impression) ---------- */
function doc(cle, titre, colonnes, lignes, sousTitre) {
  const m = ETAT?.moi;
  DOCS[cle] = { titre, colonnes, lignes, sousTitre: sousTitre || (m ? `${m.nom} (${T(ROLES[m.role])}, ${m.ident})` : ""), feuille: titre, fichier: "LocaSuivi " + titre,
    entete: `APSA, Actions pour la Promotion de la Santé en Afrique · WhatsApp ${ABO().telephone} · ${ABO().email} · ${String(ABO().site || "").replace(/^https:\/\//, "")}`,
    pied: T("Exporté depuis LocaSuivi le {d}.", { d: dateHeure(Date.now()) }), vide: T("Rien pour l'instant.") };
  return `<div class="bar noprint export"><span class="muted">${T("Exporter")} :</span>
   <button class="sm" data-an="export" data-f="xlsx" data-id="${cle}">📗 Excel</button><button class="sm" data-an="export" data-f="docx" data-id="${cle}">📘 Word</button>
   <button class="sm" data-an="export" data-f="pdf" data-id="${cle}">📕 PDF</button><button class="sm" data-an="export" data-f="imprimer" data-id="${cle}">🖨 ${T("Imprimer")}</button></div>`;
}
function table(colonnes, lignes) {
  if (!lignes.length) return `<div class="card vide">${T("Rien pour l'instant.")}</div>`;
  return `<div class="card tw"><table><thead><tr>${colonnes.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${lignes.map(l => `<tr>${l.map(v => `<td>${v && v.html ? v.html : esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
const brut = l => l.map(r => r.map(v => v && v.html ? v.txt : v));

/* ---------- Vue principale ---------- */
async function vue(sous) {
  SOUS = sous || SOUS;
  const z = zone(); if (!z) return;
  if (!ETAT) z.innerHTML = `<div class="card vide">${T("Chargement…")}</div>`;
  try { await chargerEtat(); }
  catch (e) { z.innerHTML = horsLigne(e); return; }
  const m = ETAT.moi;
  if (!m) return accueil();
  const onglets = m.role === "admin" ? [["verifier", "À vérifier"], ["annonces", "Toutes les annonces"], ["demandes", "Demandes de contact"], ["comptes", "Comptes"], ["paiements", "Paiements"], ["compte", "Mon compte"]]
    : m.role === "bailleur" ? [["mes", "Mes annonces"], ["historique", "Historique"], ["compte", "Mon compte"]]
      : [["chercher", "Chercher une maison"], ["demandes", "Mes demandes"], ["historique", "Historique"], ["compte", "Mon compte"]];
  if (!onglets.some(o => o[0] === SOUS)) SOUS = onglets[0][0];
  const abo = m.abonnement;
  z.innerHTML = `<h1>🏡 ${T("Annonces")}</h1>
  <div class="card an-tete"><div><b>${esc(m.nom)}</b> <span class="muted">· ${esc(T(ROLES[m.role]))} · ${esc(m.ident)}</span><div class="${abo.actif ? "muted" : "err"}">${esc(motif(abo))}</div></div>
   <div class="bar">${m.role !== "admin" ? `<button class="sm${abo.actif ? "" : " pri"}" data-an="abonner">💳 ${T("S'abonner")}</button>` : ""}<button class="sm" data-an="partager">🔗 ${T("Partager")}</button><button class="sm" data-an="deconnexion">${T("Se déconnecter")}</button></div></div>
  <nav class="sous noprint">${onglets.map(([k, t]) => `<a href="#/annonces/${k}"${k === SOUS ? ' aria-current="page"' : ""}>${esc(T(t))}</a>`).join("")}</nav>
  <div id="anCorps"><div class="card vide">${T("Chargement…")}</div></div>`;
  const corps = document.getElementById("anCorps");
  try {
    const f = { verifier: () => adminAnnonces("attente"), annonces: () => adminAnnonces(""), comptes: adminComptes, paiements: adminPaiements, mes: mesAnnonces, chercher: chercher, historique: historique, compte: monCompte, demandes: m.role === "admin" ? adminDemandes : mesDemandes }[SOUS];
    corps.innerHTML = await f();
    if (SOUS === "chercher") brancherFiltres();
    if (SOUS === "compte") brancherCompte();
  } catch (e) {
    corps.innerHTML = e.statut === 402 ? carteAbonnement(e.message) : `<div class="info dan">${esc(e.message)}</div>`;
  }
}
function horsLigne(e) {
  return `<h1>🏡 ${T("Annonces")}</h1><div class="card" style="max-width:720px">
  <p><b>${esc(e.message)}</b></p>
  <p>${T("Dans l'espace Annonces, les bailleurs abonnés proposent leurs maisons à louer avec photos et vidéos. Les locataires abonnés les consultent et demandent à APSA de les mettre en contact.")}</p>
  <p class="muted">${T("Le suivi de vos loyers, lui, marche sans internet.")}</p>
  <button data-an="recharger">↻ ${T("Réessayer")}</button></div>`;
}
const carteAbonnement = msg => `<div class="card"><p class="err"><b>${esc(msg)}</b></p><p>${esc(prixTexte(ETAT?.moi?.role))}</p><button class="pri" data-an="abonner">💳 ${T("S'abonner")}</button></div>`;

/* --- Pas connecté : présentation, connexion, inscription (et installation de l'administrateur) --- */
function accueil() {
  const z = zone();
  z.innerHTML = `<h1>🏡 ${T("Annonces")}</h1>
  <div class="card" style="max-width:860px">
   <p>${T("Trouvez une maison à louer, ou proposez la vôtre. APSA vérifie chaque annonce et met en contact le bailleur et le locataire.")}</p>
   <ul><li>${T("Bailleurs abonnés : déposez vos maisons avec photos et vidéos.")}</li><li>${T("Locataires abonnés : consultez les annonces et demandez un contact.")}</li><li>${T("Vos numéros et adresses ne sont jamais montrés aux autres utilisateurs : seul APSA les voit.")}</li></ul>
   <p class="muted">${esc(prixTexte("bailleur"))}<br>${esc(prixTexte("locataire"))}</p>
  </div>
  <div class="grille" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr))">
   <div class="card"><h3>${T("Se connecter")}</h3><form id="anCx">${inp("ident", "Nom d'utilisateur", "", 'autocomplete="username" required')}${inp("mdp", "Mot de passe", "", 'type="password" autocomplete="current-password" required')}<p class="err" id="anCxErr" hidden></p><button class="pri" type="submit">${T("Se connecter")}</button></form></div>
   <div class="card"><h3>${T("Créer un compte")}</h3><form id="anIns">
    <fieldset class="roles"><label class="case"><input type="radio" name="role" value="locataire" checked> <span>${T("Je cherche une maison (locataire)")}</span></label><label class="case"><input type="radio" name="role" value="bailleur"> <span>${T("Je propose une maison (bailleur)")}</span></label></fieldset>
    ${inp("nom", "Nom complet *", U().bailleur(), 'required autocomplete="name"')}${inp("tel", "Téléphone", "", 'inputmode="tel" autocomplete="tel"')}
    ${inp("ident", "Nom d'utilisateur *", "", 'required autocomplete="username" minlength="3" maxlength="30"')}
    ${inp("mdp", "Mot de passe *", "", 'type="password" required autocomplete="new-password"')}${inp("mdp2", "Répétez le mot de passe *", "", 'type="password" required autocomplete="new-password"')}
    <p class="muted">${T("Au moins 8 caractères, avec un chiffre et un signe (par exemple ! ou #).")}</p>
    ${CONSENTEMENT()}<p class="err" id="anInsErr" hidden></p><button class="pri" type="submit">${T("Créer mon compte")}</button></form></div>
   ${ETAT.installe ? "" : `<div class="card"><h3>${T("Installation (APSA seulement)")}</h3><p class="muted">${T("Le premier compte administrateur se crée avec le code d'installation choisi dans Cloudflare.")}</p><form id="anInst">${inp("code", "Code d'installation", "", 'type="password" required autocomplete="off"')}${inp("nom", "Nom complet", "", "required")}${inp("ident", "Nom d'utilisateur", "", 'required autocomplete="username"')}${inp("mdp", "Mot de passe", "", 'type="password" required autocomplete="new-password"')}<p class="err" id="anInstErr" hidden></p><button class="pri" type="submit">${T("Créer le compte administrateur")}</button></form></div>`}
  </div>
  <p class="muted" style="max-width:860px">${T("Le nom complet doit être exactement celui que vous donnez à APSA pour votre abonnement : le code d'activation est lié à ce nom.")}</p>`;
  const envoyer = (id, chemin, prep) => { const f = document.getElementById(id); if (!f) return; f.addEventListener("submit", async ev => {
    ev.preventDefault(); const d = Object.fromEntries(new FormData(f)); const err = document.getElementById(id + "Err"); err.hidden = true;
    try { const c = prep(d); if (typeof c === "string") throw new Error(c); await api("POST", chemin, c); SOUS = ""; vue(); }
    catch (e) { err.textContent = e.message; err.hidden = false; }
  }); };
  envoyer("anCx", "connexion", d => ({ ident: d.ident, mdp: d.mdp }));
  envoyer("anIns", "inscription", d => d.mdp !== d.mdp2 ? T("Les deux mots de passe ne sont pas les mêmes.") : ({ role: d.role, nom: d.nom, tel: d.tel, ident: d.ident, mdp: d.mdp, consentement: !!d.consentement }));
  envoyer("anInst", "installer", d => ({ code: d.code, nom: d.nom, ident: d.ident, mdp: d.mdp }));
}

/* --- Bailleur --- */
async function mesAnnonces() {
  const { annonces } = await api("GET", "annonces"); CACHE.mes = annonces;
  const abo = ETAT.moi.abonnement;
  return `<div class="bar noprint" style="margin-bottom:10px">${abo.actif ? `<button class="pri" data-an="deposer">+ ${T("Déposer une annonce")}</button>` : `<button class="pri" data-an="abonner">💳 ${T("Abonnez-vous pour déposer une annonce")}</button>`}<span class="muted">${T("APSA vérifie chaque annonce avant de la publier.")}</span></div>
  ${annonces.length ? `<div class="an-liste">${annonces.map(a => carteAnnonce(a, `<button class="sm" data-an="medias" data-id="${a.id}">📷 ${T("Photos et vidéos")}</button><button class="sm" data-an="voir" data-id="${a.id}">${T("Voir")}</button><button class="sm dan" data-an="supprimerAnnonce" data-id="${a.id}">${T("Supprimer")}</button>`, true)).join("")}</div>` : `<div class="card vide">${T("Vous n'avez pas encore d'annonce.")}</div>`}`;
}
function carteAnnonce(a, boutons, montrerStatut) {
  const b = a.bien || {}, photo = (a.medias || []).find(x => x.genre === "photo"), nbv = (a.medias || []).filter(x => x.genre === "video").length;
  return `<div class="card an-carte">${photo ? `<img src="/api/medias/${esc(photo.id)}" alt="" loading="lazy">` : `<div class="an-vide">🏠</div>`}
   <div><h3>${esc(a.titre || T(b.type || "Maison"))}</h3>${montrerStatut ? pillAnnonce(a.statut) : ""}
   <p><b>${esc(U().fmtM(b.loyer, b.devise))}</b> ${T("par mois")} · ${esc(T(b.type || ""))}${b.chambres ? " · " + esc(T("{n} chambre(s)", { n: b.chambres })) : ""}</p>
   <p class="muted">📍 ${esc(lieuDe(b))}</p>
   <p class="muted">${T("{n} photo(s)", { n: (a.medias || []).filter(x => x.genre === "photo").length })}${nbv ? " · " + T("{n} vidéo(s)", { n: nbv }) : ""} · ${esc(dateHeure(a.maj || a.cree))}</p>
   ${a.note && montrerStatut ? `<p class="info warn">${T("Note d'APSA")} : ${esc(a.note)}</p>` : ""}
   <div class="bar">${boutons}</div></div></div>`;
}
function formDeposer() {
  const m = ETAT.moi, adr = (p, a = {}) => `<div class="f3">${inp(p + "pays", "Pays *", a.pays || "RDC", "required")}${inp(p + "province", "Province *", a.province || "", "required")}${inp(p + "ville", "Ville", a.ville || "")}${inp(p + "territoire", "Territoire", a.territoire || "")}${inp(p + "village", "Village", a.village || "")}${inp(p + "commune", "Commune", a.commune || "")}${inp(p + "quartier", "Quartier", a.quartier || "")}</div>`;
  U().ouvrir(`<h3>+ ${T("Déposer une annonce")}</h3>
  <p class="muted">${T("Ces informations vont seulement à APSA. Les locataires voient le type de maison, le loyer, le quartier, la commune, la ville et les photos, jamais votre numéro ni l'adresse exacte.")}</p>
  ${inp("titre", "Titre de l'annonce", "", 'maxlength="100" placeholder="' + esc(T("Ex. : Maison 3 chambres avec cour")) + '"')}
  <h4>${T("La maison")}</h4>
  <div class="f3">${sel("type", "Type", TYPES.map(t => [t, T(t)]), "Maison")}${inp("chambres", "Chambres", "", 'type="number" min="0" max="50"')}${inp("salons", "Salons", "", 'type="number" min="0" max="20"')}${inp("douches", "Douches ou toilettes", "", 'type="number" min="0" max="20"')}
   ${inp("loyer", "Loyer par mois *", "", 'type="number" min="1" step="any" required')}${sel("devise", "Monnaie", [["USD", "$ USD"], ["CDF", "FC"]], U().devise())}${inp("garantie", "Garantie (mois)", "", 'type="number" min="0" max="24"')}${inp("disponible", "Libre à partir du", "", 'type="date"')}</div>
  <label><span>${T("Description")}</span><textarea name="description" rows="3" maxlength="1500"></textarea></label>
  <h4>${T("Adresse de la maison")}</h4>
  ${adr("b_")}<div class="f3">${inp("b_avenue", "Avenue", "")}${inp("b_numAvenue", "N° de l'avenue", "")}${inp("b_numMaison", "N° de la maison", "")}</div>
  ${inp("b_reperes", "Repères (près de…)", "")}
  <h4>${T("Vos coordonnées (pour APSA seulement)")}</h4>
  <div class="f3">${inp("c_nom", "Nom *", m.nom, "required")}${inp("c_tel", "Téléphone *", m.tel || "", 'required inputmode="tel"')}${inp("c_whatsapp", "WhatsApp", m.tel || "", 'inputmode="tel"')}${inp("c_email", "E-mail", "", 'type="email"')}</div>
  <p class="muted">${T("Votre adresse")}</p>${adr("ca_", { pays: "RDC" })}<div class="f3">${inp("ca_avenue", "Avenue", "")}${inp("ca_numero", "Numéro", "")}</div>
  ${CONSENTEMENT()}
  <div class="pied"><button type="button" data-act="fermer">${T("Fermer")}</button><button type="submit" class="pri">${T("Envoyer à APSA")}</button></div>`, f => {
    const d = Object.fromEntries(f), pre = p => Object.fromEntries(Object.entries(d).filter(([k]) => k.startsWith(p)).map(([k, v]) => [k.slice(p.length), v]));
    const bien = Object.assign({ type: d.type, chambres: d.chambres, salons: d.salons, douches: d.douches, loyer: d.loyer, devise: d.devise, garantie: d.garantie, disponible: d.disponible, description: d.description }, pre("b_"));
    const corps = { titre: d.titre, bien, contact: { nom: d.c_nom, tel: d.c_tel, whatsapp: d.c_whatsapp, email: d.c_email, adresse: pre("ca_") }, consentement: !!d.consentement };
    api("POST", "annonces", corps).then(r => { U().fermer(); U().toast(T("Annonce envoyée à APSA. Ajoutez maintenant les photos et vidéos.")); vue("mes").then(() => formMedias(r.id)); }).catch(e => U().erreur(e.message));
    return null;
  }, true);
}

/* Photos et vidéos : les photos sont réduites sur le téléphone (1600 px), puis tout part en morceaux de 6 Mo. */
function formMedias(id) {
  const a = (CACHE.mes || []).find(x => x.id === id) || { medias: [] }, L = ETAT.limites;
  U().ouvrir(`<h3>📷 ${T("Photos et vidéos")}</h3>
  <p class="muted">${T("Jusqu'à {p} photos ({pm} Mo chacune) et {v} vidéos ({vm} Mo chacune) par annonce. Photos JPEG, PNG ou WebP ; vidéos MP4, WebM, MOV ou 3GP.", { p: L.photos, pm: L.photoMo, v: L.videos, vm: L.videoMo })}</p>
  <div class="an-galerie">${(a.medias || []).map(x => `<div>${x.genre === "photo" ? `<img src="/api/medias/${esc(x.id)}" alt="">` : `<video src="/api/medias/${esc(x.id)}" controls preload="metadata"></video>`}<button type="button" class="sm dan" data-an="supprimerMedia" data-id="${esc(x.id)}" data-annonce="${esc(id)}">✕</button></div>`).join("")}</div>
  <label class="btn" style="margin:8px 0">➕ ${T("Choisir des photos ou des vidéos")}<input type="file" id="anFichiers" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,video/3gpp" multiple hidden></label>
  <div id="anEnvoi"></div>
  <div class="pied"><button type="button" data-act="fermer">${T("Fermer")}</button></div>`, null, true);
  document.getElementById("anFichiers").addEventListener("change", async ev => {
    const fichiers = [...ev.target.files]; if (!fichiers.length || ENVOI) return; ENVOI = true;
    const box = document.getElementById("anEnvoi");
    for (const f of fichiers) {
      const ligne = document.createElement("div"); ligne.className = "an-prog"; ligne.innerHTML = `<span>${esc(f.name)}</span><progress max="100" value="0"></progress><small></small>`; box.appendChild(ligne);
      try { await envoyerFichier(id, f, p => { ligne.querySelector("progress").value = p; }); ligne.querySelector("small").textContent = "✓"; }
      catch (e) { ligne.querySelector("small").textContent = e.message; ligne.classList.add("err"); }
    }
    ENVOI = false; await vue("mes"); formMedias(id);
  });
}
async function reduire(f) {
  if (!/^image\/(jpeg|png|webp)$/.test(f.type) || !window.createImageBitmap) return f;
  try {
    const img = await createImageBitmap(f), r = Math.min(1, 1600 / Math.max(img.width, img.height));
    if (r === 1 && f.size < 1.5 * 1048576) return f;
    const c = document.createElement("canvas"); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const b = await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.82));
    return b && b.size < f.size ? new File([b], f.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : f;
  } catch (e) { return f; }
}
async function envoyerFichier(annonceId, f0, progres) {
  const f = await reduire(f0);
  const m = await api("POST", `annonces/${annonceId}/medias`, { type: f.type, taille: f.size, nom: f.name });
  for (let n = 0; n < m.parties; n++) {
    const bout = new Uint8Array(await f.slice(n * m.partie, Math.min(f.size, (n + 1) * m.partie)).arrayBuffer());
    let essais = 0;
    for (;;) { try { await api("PUT", `medias/${m.id}/parties/${n}`, undefined, bout); break; } catch (e) { if (++essais >= 3 || e.statut > 0 && e.statut < 500) throw e; await new Promise(r => setTimeout(r, 1500 * essais)); } }
    progres(Math.round((n + 1) / m.parties * 100));
  }
  await api("POST", `medias/${m.id}/terminer`, {});
}

/* --- Locataire --- */
async function chercher() {
  const { annonces } = await api("GET", "annonces"); CACHE.publiques = annonces;
  return `<div class="card noprint an-filtres"><div class="f3">
   ${inp("lieu", "Ville, commune, quartier ou village", FILTRE.lieu, 'id="fLieu"')}
   <label><span>${T("Type")}</span><select id="fType"><option value="">${T("Tous")}</option>${TYPES.map(t => `<option value="${esc(t)}"${t === FILTRE.type ? " selected" : ""}>${esc(T(t))}</option>`).join("")}</select></label>
   ${inp("loyerMax", "Loyer maximum", FILTRE.loyerMax, 'id="fLoyer" type="number" min="0"')}${inp("chambres", "Chambres (au moins)", FILTRE.chambres, 'id="fCh" type="number" min="0"')}</div></div>
  <div id="anResultats">${resultats()}</div>`;
}
function resultats() {
  const q = U().sansAccent(FILTRE.lieu).toLowerCase();
  const L = (CACHE.publiques || []).filter(a => { const b = a.bien || {};
    return (!q || U().sansAccent(lieuDe(b) + " " + (a.titre || "")).toLowerCase().includes(q)) && (!FILTRE.type || b.type === FILTRE.type) && (!FILTRE.loyerMax || +b.loyer <= +FILTRE.loyerMax) && (!FILTRE.chambres || +b.chambres >= +FILTRE.chambres); });
  return L.length ? `<p class="muted">${T("{n} maison(s) trouvée(s).", { n: L.length })}</p><div class="an-liste">${L.map(a => carteAnnonce(a, `<button class="sm pri" data-an="voir" data-id="${a.id}">${T("Voir et demander un contact")}</button>`)).join("")}</div>` : `<div class="card vide">${T("Aucune maison ne correspond pour l'instant. Revenez bientôt : de nouvelles annonces arrivent.")}</div>`;
}
function brancherFiltres() {
  const maj = () => { FILTRE = { lieu: val("fLieu"), type: val("fType"), loyerMax: val("fLoyer"), chambres: val("fCh") }; document.getElementById("anResultats").innerHTML = resultats(); };
  const val = id => document.getElementById(id)?.value || "";
  ["fLieu", "fType", "fLoyer", "fCh"].forEach(id => document.getElementById(id)?.addEventListener("input", maj));
}
async function voir(id) {
  const { annonce: a } = await api("GET", "annonces/" + id), b = a.bien || {}, m = ETAT.moi;
  const ligne = (t, v) => v ? `<tr><th>${esc(T(t))}</th><td>${esc(v)}</td></tr>` : "";
  U().ouvrir(`<h3>${esc(a.titre || T(b.type || "Maison"))}</h3>
  <div class="an-galerie">${(a.medias || []).map(x => x.genre === "photo" ? `<img src="/api/medias/${esc(x.id)}" alt="">` : `<video src="/api/medias/${esc(x.id)}" controls preload="metadata" playsinline></video>`).join("") || `<p class="muted">${T("Pas encore de photo.")}</p>`}</div>
  <p><b>${esc(U().fmtM(b.loyer, b.devise))}</b> ${T("par mois")}${b.garantie ? " · " + esc(T("garantie : {n} mois", { n: b.garantie })) : ""}</p>
  <div class="tw"><table><tbody>${ligne("Type", T(b.type || ""))}${ligne("Chambres", b.chambres)}${ligne("Salons", b.salons)}${ligne("Douches ou toilettes", b.douches)}${ligne("Libre à partir du", b.disponible ? fmtD(b.disponible) : "")}${ligne("Lieu", lieuDe(b) + (b.pays ? ", " + b.pays : ""))}
   ${m.role !== "locataire" ? ligne("Avenue", [b.avenue, b.numAvenue].filter(Boolean).join(" ")) + ligne("N° de la maison", b.numMaison) + ligne("Repères", b.reperes) : ""}</tbody></table></div>
  ${b.description ? `<p style="white-space:pre-line">${esc(b.description)}</p>` : ""}
  ${a.contact && m.role === "admin" ? `<div class="info">${T("Bailleur")} : <b>${esc(a.contact.nom)}</b> · ${esc(a.contact.tel)}${a.contact.whatsapp ? " · WhatsApp " + esc(a.contact.whatsapp) : ""}${a.contact.email ? " · " + esc(a.contact.email) : ""}</div>` : ""}
  <div class="pied">${m.role === "locataire" ? `<button type="button" data-an="partagerAnnonce" data-id="${esc(a.id)}">🔗 ${T("Partager")}</button><button type="button" class="pri" data-an="contacter" data-id="${esc(a.id)}">📞 ${T("Contacter l'administrateur")}</button>` : ""}<button type="button" data-act="fermer">${T("Fermer")}</button></div>`, null, true);
}
function formContact(id) {
  const m = ETAT.moi, a = (CACHE.publiques || []).find(x => x.id === id);
  U().ouvrir(`<h3>📞 ${T("Contacter l'administrateur")}</h3>
  <p class="muted">${T("APSA vous appellera ou vous écrira pour vous mettre en contact avec le bailleur de : {t}.", { t: esc(a?.titre || lieuDe(a?.bien || {})) })}</p>
  <div class="f3">${inp("nom", "Nom complet *", m.nom, "required")}${inp("tel", "Téléphone *", m.tel || "", 'required inputmode="tel"')}${inp("whatsapp", "WhatsApp", m.tel || "", 'inputmode="tel"')}${inp("email", "E-mail", "", 'type="email"')}</div>
  <h4>${T("Votre adresse actuelle (même temporaire)")}</h4>
  <div class="f3">${inp("pays", "Pays *", "RDC", "required")}${inp("province", "Province *", "", "required")}${inp("ville", "Ville", "")}${inp("territoire", "Territoire", "")}${inp("village", "Village", "")}${inp("commune", "Commune", "")}${inp("quartier", "Quartier", "")}${inp("avenue", "Avenue", "")}${inp("numero", "Numéro", "")}</div>
  <h4>${T("Quels jours APSA peut-elle vous contacter ?")}</h4>
  <div class="jours">${JOURS.map(j => `<label class="case"><input type="checkbox" name="jour" value="${j}"> <span>${esc(T(j))}</span></label>`).join("")}</div>
  ${inp("heures", "Heures préférées", "", 'placeholder="' + esc(T("Ex. : 9 h à 17 h")) + '"')}
  <label><span>${T("Message (facultatif)")}</span><textarea name="message" rows="2" maxlength="1000"></textarea></label>
  ${CONSENTEMENT()}
  <div class="pied"><button type="button" data-act="fermer">${T("Fermer")}</button><button type="submit" class="pri">${T("Envoyer la demande")}</button></div>`, f => {
    const d = Object.fromEntries(f), jours = f.getAll("jour");
    if (!jours.length) { U().erreur(T("Choisissez au moins un jour.")); return false; }
    api("POST", `annonces/${id}/demande`, { nom: d.nom, tel: d.tel, whatsapp: d.whatsapp, email: d.email, adresse: { pays: d.pays, province: d.province, ville: d.ville, territoire: d.territoire, village: d.village, commune: d.commune, quartier: d.quartier, avenue: d.avenue, numero: d.numero }, jours, heures: d.heures, message: d.message, consentement: !!d.consentement })
      .then(() => { U().fermer(); U().toast(T("Demande envoyée. APSA vous contactera bientôt.")); vue("demandes"); }).catch(e => U().erreur(e.message));
    return null;
  }, true);
}
async function mesDemandes() {
  const { demandes } = await api("GET", "mes-demandes");
  return table([T("Date"), T("Maison"), T("Lieu"), T("État")], demandes.map(d => [dateHeure(d.cree), d.titre || "—", d.lieu, { html: pillDemande(d.statut), txt: T((STATUT_DEMANDE[d.statut] || [d.statut])[0]) }]));
}

/* --- Historique (bailleur et locataire) --- */
async function historique() {
  const h = await api("GET", "historique"), role = ETAT.moi.role;
  const cp = [T("Date et heure"), T("Formule"), T("Abonné jusqu'au"), T("Montant"), T("N° de transaction"), T("Source")];
  const lp = h.paiements.slice().reverse().map(p => [dateHeure(Date.parse(p.quand)), p.formule, fmtD(p.fin), p.montant, p.transaction, p.source === "admin" ? T("Réglé par APSA") : T("Code d'activation")]);
  let s = `<h2>💳 ${T("Historique des abonnements")}</h2>${doc("paiements", T("Historique des abonnements"), cp, lp)}${table(cp, lp)}`;
  if (role === "bailleur") {
    const ca = [T("Déposée le"), T("Annonce"), T("Lieu"), T("Loyer"), T("État"), T("Mise à jour")];
    const la = h.annonces.map(a => [dateHeure(a.cree), a.titre || "—", a.lieu, U().fmtM(a.loyer, a.devise), { html: pillAnnonce(a.statut), txt: T((STATUT_ANNONCE[a.statut] || [a.statut])[0]) }, dateHeure(a.maj)]);
    s += `<h2>🏠 ${T("Historique des annonces")}</h2>${doc("annonces", T("Historique des annonces"), ca, brut(la))}${table(ca, la)}`;
  } else {
    const cd = [T("Demandée le"), T("Maison"), T("Lieu"), T("Loyer"), T("État"), T("Mise à jour")];
    const ld = h.demandes.map(d => [dateHeure(d.cree), d.titre || "—", d.lieu, U().fmtM(d.loyer, d.devise), { html: pillDemande(d.statut), txt: T((STATUT_DEMANDE[d.statut] || [d.statut])[0]) }, dateHeure(d.maj)]);
    s += `<h2>📞 ${T("Historique des demandes de contact")}</h2>${doc("demandes", T("Historique des demandes de contact"), cd, brut(ld))}${table(cd, ld)}`;
  }
  return s;
}

/* --- Mon compte --- */
function monCompte() {
  const m = ETAT.moi;
  return `<div class="grille" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr))">
  <div class="card"><h3>🔑 ${T("Changer le mot de passe")}</h3><form id="anMdp">${inp("ancien", "Mot de passe actuel", "", 'type="password" required autocomplete="current-password"')}${inp("nouveau", "Nouveau mot de passe", "", 'type="password" required autocomplete="new-password"')}${inp("nouveau2", "Répétez le nouveau mot de passe", "", 'type="password" required autocomplete="new-password"')}<p class="err" id="anMdpErr" hidden></p><button class="pri" type="submit">${T("Enregistrer")}</button></form></div>
  <div class="card"><h3>🛡 ${T("Vos informations")}</h3><p>${T("APSA garde votre nom, votre téléphone et les informations de vos annonces ou demandes seulement pour vous mettre en contact. Personne d'autre ne voit vos coordonnées. Rien n'est vendu.")}</p>
   ${m.role !== "admin" ? `<p class="muted">${T("Supprimer le compte efface aussi vos annonces, photos, vidéos et demandes. C'est définitif.")}</p><button class="dan" data-an="supprimerCompte">${T("Supprimer mon compte")}</button>` : ""}</div></div>`;
}
function brancherCompte() {
  const f = document.getElementById("anMdp"); if (!f) return;
  f.addEventListener("submit", async ev => { ev.preventDefault(); const d = Object.fromEntries(new FormData(f)), err = document.getElementById("anMdpErr"); err.hidden = true;
    try { if (d.nouveau !== d.nouveau2) throw new Error(T("Les deux mots de passe ne sont pas les mêmes.")); await api("POST", "mot-de-passe", { ancien: d.ancien, nouveau: d.nouveau }); f.reset(); U().toast(T("Mot de passe changé.")); }
    catch (e) { err.textContent = e.message; err.hidden = false; } });
}

/* --- Abonnement (code d'activation APSA) --- */
function formAbonner() {
  const m = ETAT.moi, A = ABO(), momo = (A.mobileMoney || []).filter(x => x.numero).map(x => `<div class="moyen"><b>${esc(x.titre)}</b> : <b>${esc(x.numero)}</b>${x.nom ? ` (${esc(x.nom)})` : ""} <button type="button" class="sm" data-act="copier" data-id="${esc(x.numero)}">📋 ${T("Copier")}</button></div>`).join("");
  const codeLocal = m.role === "bailleur" ? U().licence() : "";
  U().ouvrir(`<h3>💳 ${T("Abonnement")} · ${esc(T(ROLES[m.role]))}</h3>
  <p>${esc(motif(m.abonnement))}</p><p class="muted">${esc(prixTexte(m.role))}</p>
  <h4>1. ${T("Payez")}</h4>${momo}
  ${(A.bientot || []).length ? `<div class="bientot"><b>${T("Bientôt disponibles")}</b><div class="pills">${A.bientot.map(x => `<span>${esc(x)}</span>`).join("")}</div><p class="muted" style="margin:0">${T("Les autres moyens de paiement (Visa, M-Pesa, Orange Money, Mastercard, PayPal, MTN et autres) seront disponibles plus tard. Un communiqué sera envoyé aux abonnés.")}</p></div>` : ""}
  <p class="muted">${T("Motif du paiement : LocaSuivi {r} {n}", { r: T(ROLES[m.role]), n: esc(m.nom) })}</p>
  <h4>2. ${T("Envoyez la preuve à APSA")}</h4>
  <a class="btn" target="_blank" rel="noopener" href="https://wa.me/${chiffres(A.whatsapp)}?text=${encodeURIComponent(T("Bonjour APSA, je viens de payer mon abonnement LocaSuivi ({r}). Nom du compte : {n}. Nom d'utilisateur : {u}.", { r: T(ROLES[m.role]), n: m.nom, u: m.ident }))}">💬 ${T("Envoyer par WhatsApp à APSA")}</a>
  <h4>3. ${T("Entrez le code d'activation")}</h4>
  <label><span>${T("Code d'activation (commence par LS1.)")}</span><textarea name="code" rows="3" spellcheck="false" autocomplete="off">${esc(codeLocal)}</textarea></label>
  ${codeLocal ? `<p class="muted">${T("Le code déjà entré dans LocaSuivi est proposé : il marche si le nom du compte est le même.")}</p>` : ""}
  <div class="pied"><button type="button" data-act="fermer">${T("Fermer")}</button><button type="submit" class="pri">${T("Activer")}</button></div>`, f => {
    api("POST", "abonnement/code", { code: String(f.get("code") || "") }).then(r => { U().fermer(); U().toast(T("Abonnement activé jusqu'au {d}. Merci !", { d: fmtD(r.moi.abonnement.fin) })); vue(); }).catch(e => U().erreur(e.message));
    return null;
  }, true);
}

/* --- Administrateur --- */
async function adminAnnonces(statut) {
  const { annonces } = await api("GET", "admin/annonces" + (statut ? "?statut=" + statut : "")); CACHE.admin = annonces;
  const col = [T("Date"), T("Annonce"), T("Lieu"), T("Adresse exacte"), T("Loyer"), T("Bailleur"), T("Téléphone"), T("État")];
  const lig = annonces.map(a => { const b = a.bien || {}; return [dateHeure(a.cree), a.titre || b.type, lieuDe(b), [b.avenue, b.numAvenue, b.numMaison && "n° " + b.numMaison].filter(Boolean).join(" "), U().fmtM(b.loyer, b.devise), a.contact?.nom || "", a.contact?.tel || "", T((STATUT_ANNONCE[a.statut] || [a.statut])[0])]; });
  return `${doc("adminAnnonces", statut ? T("Annonces à vérifier") : T("Toutes les annonces"), col, lig)}
  ${annonces.length ? `<div class="an-liste">${annonces.map(a => carteAnnonce(a, `<button class="sm" data-an="voir" data-id="${a.id}">${T("Voir")}</button>
   ${a.statut !== "publiee" ? `<button class="sm pri" data-an="statutAnnonce" data-s="publiee" data-id="${a.id}">✓ ${T("Publier")}</button>` : ""}
   ${a.statut === "attente" ? `<button class="sm" data-an="statutAnnonce" data-s="refusee" data-id="${a.id}">${T("Refuser")}</button>` : ""}
   ${a.statut === "publiee" ? `<button class="sm" data-an="statutAnnonce" data-s="retiree" data-id="${a.id}">${T("Retirer")}</button>` : ""}
   ${a.contact?.whatsapp || a.contact?.tel ? `<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/${chiffres(a.contact.whatsapp || a.contact.tel)}">💬 ${T("Bailleur")}</a>` : ""}
   <button class="sm dan" data-an="supprimerAnnonce" data-id="${a.id}">${T("Supprimer")}</button>`, true) + `<p class="muted an-bailleur">${T("Bailleur")} : ${esc(a.contact?.nom || "")} · ${esc(a.contact?.tel || "")} · ${esc(a.bailleur?.ident || "")} · ${esc(motif(a.bailleur?.abonnement || {}))}</p>`).join("")}</div>` : `<div class="card vide">${T("Rien pour l'instant.")}</div>`}`;
}
async function adminDemandes() {
  const { demandes } = await api("GET", "admin/demandes");
  const wa = (n, t) => n ? `<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/${chiffres(n)}?text=${encodeURIComponent(t)}">💬</a>` : "";
  const col = [T("Date"), T("Locataire"), T("Téléphone"), T("WhatsApp"), T("E-mail"), T("Adresse actuelle"), T("Jours"), T("Maison"), T("Bailleur"), T("Téléphone du bailleur"), T("État")];
  const lig = demandes.map(d => { const l = d.locataire || {}, an = d.annonce || {}, c = an.contact || {}; return [dateHeure(d.cree), l.nom, l.tel, l.whatsapp, l.email, Object.values(l.adresse || {}).filter(Boolean).join(", "), (l.jours || []).map(j => T(j)).join(", ") + (l.heures ? " · " + l.heures : ""), (an.titre || "") + " · " + lieuDe(an.bien || {}), c.nom || "", c.tel || "", T((STATUT_DEMANDE[d.statut] || [d.statut])[0])]; });
  return `${doc("adminDemandes", T("Demandes de contact"), col, lig)}
  ${demandes.length ? demandes.map(d => { const l = d.locataire || {}, an = d.annonce || {}, c = an.contact || {}, titre = an.titre || lieuDe(an.bien || {});
    return `<div class="card an-demande"><div class="bar" style="justify-content:space-between"><b>${esc(dateHeure(d.cree))}</b>${pillDemande(d.statut)}</div>
    <div class="grille" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">
     <div><h4>${T("Locataire")}</h4><p><b>${esc(l.nom)}</b> (${esc(l.ident || "")})<br>📞 ${esc(l.tel)} ${wa(l.whatsapp || l.tel, T("Bonjour {n}, ici APSA (LocaSuivi). Vous avez demandé un contact pour la maison : {t}.", { n: l.nom, t: titre }))}${l.whatsapp ? "<br>WhatsApp " + esc(l.whatsapp) : ""}${l.email ? "<br>" + esc(l.email) : ""}<br>📍 ${esc(Object.values(l.adresse || {}).filter(Boolean).join(", "))}<br>🗓 ${esc((l.jours || []).map(j => T(j)).join(", "))}${l.heures ? " · " + esc(l.heures) : ""}</p>${l.message ? `<p class="muted">« ${esc(l.message)} »</p>` : ""}</div>
     <div><h4>${T("Maison et bailleur")}</h4><p><b>${esc(titre)}</b><br>${esc(lieuDe(an.bien || {}))} · ${esc(U().fmtM(an.bien?.loyer, an.bien?.devise))}<br>${esc(T("Bailleur"))} : <b>${esc(c.nom || "")}</b><br>📞 ${esc(c.tel || "")} ${wa(c.whatsapp || c.tel, T("Bonjour {n}, ici APSA (LocaSuivi). Un locataire est intéressé par votre maison : {t}.", { n: c.nom || "", t: titre }))}</p></div></div>
    <div class="bar"><label style="margin:0">${T("État")} <select data-an="statutDemande" data-id="${esc(d.id)}">${Object.entries(STATUT_DEMANDE).map(([k, [t]]) => `<option value="${k}"${k === d.statut ? " selected" : ""}>${esc(T(t))}</option>`).join("")}</select></label>${an.id ? `<button class="sm" data-an="voir" data-id="${esc(an.id)}">${T("Voir la maison")}</button>` : ""}</div></div>`; }).join("") : `<div class="card vide">${T("Rien pour l'instant.")}</div>`}`;
}
async function adminComptes() {
  const { comptes } = await api("GET", "admin/comptes"); CACHE.comptes = comptes;
  const col = [T("Créé le"), T("Rôle"), T("Nom"), T("Nom d'utilisateur"), T("Téléphone"), T("Abonnement")];
  const lig = comptes.map(c => [dateHeure(c.cree), T(ROLES[c.role]), c.nom, c.ident, c.tel, (c.bloque ? T("Suspendu") + " · " : "") + motif(c.abonnement)]);
  return `${doc("adminComptes", T("Comptes"), col, lig)}${table(col.concat([""]), lig.map((l, i) => { const c = comptes[i]; return l.concat([{ html: c.role === "admin" ? "" : `<div class="bar"><button class="sm" data-an="reglerAbo" data-id="${esc(c.id)}">💳 ${T("Abonnement")}</button><button class="sm${c.bloque ? "" : " dan"}" data-an="bloquer" data-id="${esc(c.id)}" data-b="${c.bloque ? 0 : 1}">${c.bloque ? T("Réactiver") : T("Suspendre")}</button></div>`, txt: "" }]); }))}`;
}
async function adminPaiements() {
  const { paiements } = await api("GET", "admin/paiements");
  const col = [T("Date et heure"), T("Nom"), T("Nom d'utilisateur"), T("Rôle"), T("Formule"), T("Abonné jusqu'au"), T("Montant"), T("N° de transaction"), T("Source")];
  const lig = paiements.map(p => [dateHeure(Date.parse(p.quand)), p.nom, p.ident, T(ROLES[p.role]), p.formule, fmtD(p.fin), p.montant, p.transaction, p.source === "admin" ? T("Réglé par APSA") : T("Code d'activation")]);
  return `${doc("adminPaiements", T("Paiements des abonnements"), col, lig)}${table(col, lig)}`;
}
function formReglerAbo(id) {
  const c = (CACHE.comptes || []).find(x => x.id === id); if (!c) return;
  U().ouvrir(`<h3>💳 ${T("Abonnement de {n}", { n: esc(c.nom) })}</h3><p class="muted">${esc(motif(c.abonnement))}</p>
  ${inp("fin", "Abonné jusqu'au", c.abonnement.type === "abonne" ? c.abonnement.fin : "", 'type="date"')}
  ${inp("formule", "Formule", c.role === "locataire" ? T("Locataire") : T("Bailleur"))}${inp("montant", "Montant payé", "")}${inp("transaction", "N° de transaction", "")}
  <p class="muted">${T("Laissez la date vide pour retirer l'abonnement.")}</p>
  <div class="pied"><button type="button" data-act="fermer">${T("Fermer")}</button><button type="submit" class="pri">${T("Enregistrer")}</button></div>`, f => {
    api("POST", "admin/comptes/" + id, { abonneJusqua: f.get("fin") || "", formule: f.get("formule"), montant: f.get("montant"), transaction: f.get("transaction") }).then(() => { U().fermer(); U().toast(T("Enregistré.")); vue(); }).catch(e => U().erreur(e.message));
    return null;
  });
}

/* ---------- Partage ---------- */
function partager(texte) {
  if (!window.APSAPartage) return;
  window.APSAPartage.ouvrir({ url: ABO().lienApp || location.origin + "/", titre: "LocaSuivi", texte: texte || T("LocaSuivi, l'application APSA pour suivre ses loyers et trouver une maison à louer. 30 jours gratuits :"), T, toast: U().toast });
}

/* ---------- Boutons ---------- */
document.addEventListener("click", async ev => {
  const t = ev.target.closest("[data-an]"); if (!t || t.tagName === "SELECT") return;
  const k = t.dataset.an, id = t.dataset.id;
  const ok = async (p, msg) => { try { await p; if (msg) U().toast(msg); await vue(); } catch (e) { U().toast(e.message); } };
  try {
    if (k === "recharger") return vue();
    if (k === "export") { const d = DOCS[id]; if (d && window.LocaExports) await window.LocaExports.exporter(t.dataset.f, d).catch(e => U().toast(T("Export impossible sur cet appareil.") + " " + (e.message || ""))); return; }
    if (k === "deconnexion") return ok(api("POST", "deconnexion", {}));
    if (k === "abonner") return formAbonner();
    if (k === "partager") return partager();
    if (k === "partagerAnnonce") { const a = (CACHE.publiques || []).find(x => x.id === id); return partager(T("Maison à louer à {l} sur LocaSuivi (APSA) :", { l: [a?.bien?.quartier, a?.bien?.ville || a?.bien?.territoire || a?.bien?.village].filter(Boolean).join(", ") })); }
    if (k === "deposer") return formDeposer();
    if (k === "medias") return formMedias(id);
    if (k === "voir") return await voir(id);
    if (k === "contacter") return formContact(id);
    if (k === "supprimerAnnonce") { if (confirm(T("Supprimer cette annonce, ses photos, ses vidéos et ses demandes ?"))) return ok(api("DELETE", "annonces/" + id), T("Annonce supprimée.")); return; }
    if (k === "supprimerMedia") { if (!confirm(T("Supprimer ce fichier ?"))) return; await api("DELETE", "medias/" + id); await vue("mes"); return formMedias(t.dataset.annonce); }
    if (k === "statutAnnonce") { const s = t.dataset.s; const note = s === "publiee" ? "" : prompt(T("Note pour le bailleur (raison)")); if (note === null) return; return ok(api("POST", "admin/annonces/" + id, { statut: s, note }), T("Enregistré.")); }
    if (k === "reglerAbo") return formReglerAbo(id);
    if (k === "bloquer") { if (t.dataset.b === "1" && !confirm(T("Suspendre ce compte ? La personne ne pourra plus se connecter."))) return; return ok(api("POST", "admin/comptes/" + id, { bloque: t.dataset.b === "1" }), T("Enregistré.")); }
    if (k === "supprimerCompte") {
      const mdp = prompt(T("Pour supprimer votre compte, écrivez votre mot de passe :")); if (!mdp) return;
      return ok(api("POST", "compte/supprimer", { mdp }), T("Compte supprimé."));
    }
  } catch (e) { U().toast(e.message); }
});
document.addEventListener("change", ev => {
  const t = ev.target.closest("select[data-an=statutDemande]"); if (!t) return;
  api("POST", "admin/demandes/" + t.dataset.id, { statut: t.value }).then(() => { U().toast(T("Enregistré.")); vue(); }).catch(e => U().toast(e.message));
});
window.LocaAnnonces = { vue, api, partager, _etat: () => ETAT, _envoyer: envoyerFichier, _docs: () => DOCS };
})();
