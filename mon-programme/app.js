/* Mon programme : application personnelle (horaire du jour, couleurs des tâches, rappels sonores et vocaux,
 * notifications envoyées par le serveur quand l'application est fermée). Données gardées sur l'appareil. */
{
const $ = i => document.getElementById(i);
const store = { get(k, d) { try { const v = localStorage.getItem("mp-" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem("mp-" + k, JSON.stringify(v)); } catch (e) {} } };
const pad = n => String(n).padStart(2, "0");
const cle = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const mins = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const dateFr = d => JOURS[d.getDay()] + " " + d.getDate() + " " + MOIS[d.getMonth()];
const heureParlee = s => { const [h, m] = s.split(":").map(Number); return h + " heures" + (m ? " " + m : ""); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const COLORE = ["b1", "b2", "b3", "priere", "bilan", "moi"];
let P = store.get("plan", null);                                        // programme importé (fichier fourni par Claude), gardé sur l'appareil et sur le serveur
const NOM = () => (P && P.nom) || "";
const J = d => new Date(d + "T00:00:00");

/* ---------- Code secret ---------- */
const code = () => store.get("code", "");
async function appelApi(chemin, corps) {
  const r = await fetch("/api/rappels/" + chemin, { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + code() }, body: JSON.stringify(corps || {}) });
  let d = {}; try { d = await r.json(); } catch (e) {}
  return { statut: r.status, ...d };
}
function deverrouille() { return !!store.get("ouvert", false); }
$("verrouForm").addEventListener("submit", async e => {
  e.preventDefault();
  const c = $("verrouCode").value.trim(); if (!c) return;
  $("verrouMsg").textContent = "Vérification…";
  try {
    const r = await fetch("/api/rappels/verifier", { method: "POST", headers: { authorization: "Bearer " + c } });
    const d = await r.json().catch(() => ({}));
    if (r.ok) { store.set("code", c); store.set("ouvert", true); $("verrou").classList.remove("on"); demarrer(); return; }
    if (d.sansCle) { $("verrouMsg").textContent = "Le code secret n'est pas encore enregistré dans Cloudflare (PROGRAMME_CLE). Suis les étapes que Claude t'a données, puis réessaie."; return; }
    $("verrouMsg").textContent = d.erreur || "Code refusé.";
  } catch (err) { $("verrouMsg").textContent = "Pas d'internet. La première ouverture demande internet ; réessaie."; }
  $("verrouCode").value = "";
});
$("oublier").addEventListener("click", () => { store.set("code", ""); store.set("ouvert", false); location.reload(); });

/* ---------- Journées et tâches ---------- */
const tachesDu = k => P.taches[k] || P.generique || [];
const modeleDu = d => store.get("modele-" + cle(d), (d.getDay() === 0 || d.getDay() === 6) ? "libre" : "matin");
function blocsDu(d) {
  const k = cle(d), t = tachesDu(k), out = [];
  (P.modeles[modeleDu(d)] || Object.values(P.modeles)[0]).blocs.forEach(([h, titre, type, al]) => {
    let tt = titre, sous = "";
    if (type === "b1" || type === "b2" || type === "b3") {
      const n = { b1: 0, b2: 1, b3: 2 }[type];
      if (!t[n]) { tt = "Temps libre"; sous = "Rien de prévu : repose-toi."; type = "perso"; al = 0; }
      else { sous = titre; tt = t[n]; }
    }
    out.push({ id: k + "-" + h, h, titre: tt, sous, type, al: !!al });
  });
  store.get("perso", []).forEach((r, i) => out.push({ id: k + "-p" + i, h: r.h, titre: r.t, sous: "Rappel ajouté par toi", type: "moi", al: true }));
  out.sort((a, b) => mins(a.h) - mins(b.h));
  out.forEach((b, i) => { b.fin = out[i + 1] ? mins(out[i + 1].h) : Math.max(mins(b.h) + 60, 24 * 60); if (b.fin <= mins(b.h)) b.fin = mins(b.h) + 60; });
  return out;
}
const etats = k => store.get("etat-" + k, {});
function fixer(id, val) {
  const k = id.slice(0, 10), e = etats(k);
  if (e[id] === val) delete e[id]; else e[id] = val;
  store.set("etat-" + k, e); toutDessiner(); synchroniser();
}
function couleur(b, k) {                                                  // rouge : pas faite · jaune : en cours · bleu : faite · vide : à venir
  if (!COLORE.includes(b.type)) return "";
  const e = etats(k)[b.id]; if (e === "fait") return "bleu"; if (e === "cours") return "jaune";
  const auj = cle(new Date()); if (k < auj) return "rouge"; if (k > auj) return "";
  const n = new Date().getHours() * 60 + new Date().getMinutes();
  if (n >= b.fin) return "rouge"; if (n >= mins(b.h)) return "jaune"; return "";
}

/* ---------- Onglets ---------- */
const onglets = [...document.querySelectorAll("nav.onglets button")];
function montrer(v) { onglets.forEach(b => b.setAttribute("aria-selected", b.dataset.v === v)); document.querySelectorAll("section.vue").forEach(s => s.classList.toggle("on", s.id === "v-" + v)); }
onglets.forEach(b => b.addEventListener("click", () => montrer(b.dataset.v)));

/* ---------- Aujourd'hui ---------- */
const sel = $("modeleAuj");
sel.addEventListener("change", () => { store.set("modele-" + cle(new Date()), sel.value); toutDessiner(); synchroniser(); });
function dessinerJour() {
  const d = new Date(), k = cle(d);
  $("dateJour").textContent = "Nous sommes le " + dateFr(d) + ". Choisis ton horaire de travail, puis active les rappels.";
  if (!sel.options.length) sel.innerHTML = Object.entries(P.modeles).map(([c, m]) => `<option value="${c}">${esc(m.nom)}</option>`).join("");
  sel.value = modeleDu(d);
  const bl = blocsDu(d), n = d.getHours() * 60 + d.getMinutes(), e = etats(k);
  $("liste").innerHTML = bl.map(b => {
    const maint = n >= mins(b.h) && n < b.fin, c = couleur(b, k);
    const cls = [b.type === "labo" ? "labo" : "", b.type === "dort" ? "dort" : "", c, maint ? "maint" : ""].join(" ");
    const acts = COLORE.includes(b.type) ? `<span class="acts"><button class="cours" data-id="${b.id}" aria-pressed="${e[b.id] === "cours"}" aria-label="Je commence">▶</button><button class="fait" data-id="${b.id}" aria-pressed="${e[b.id] === "fait"}" aria-label="C'est fait">✓</button></span>` : "<span></span>";
    return `<li class="${cls}"><span class="h">${b.h.replace(":", " h ")}</span><span class="t">${esc(b.titre)}${b.sous ? `<span class="s">${esc(b.sous)}</span>` : ""}</span>${acts}</li>`;
  }).join("");
  const suiv = bl.find(b => b.al && mins(b.h) > n);
  $("prochain").textContent = suiv ? "Prochain rappel : " + suiv.h.replace(":", " h ") + " · " + suiv.titre : "Plus de rappel aujourd'hui";
}
$("liste").addEventListener("click", e => { const b = e.target.closest(".acts button"); if (b) fixer(b.dataset.id, b.classList.contains("fait") ? "fait" : "cours"); });

/* ---------- Planning du mois ---------- */
function dessinerPlan() {
  const auj = cle(new Date());
  $("semaines").innerHTML = P.semaines.map(([titre, a, b]) => {
    let cartes = "";
    for (let d = J(a); cle(d) <= b; d.setDate(d.getDate() + 1)) {
      const k = cle(d), m = modeleDu(d), bl = blocsDu(d);
      const opts = Object.entries(P.modeles).map(([c, mm]) => `<option value="${c}"${c === m ? " selected" : ""}>${esc(mm.nom)}</option>`).join("");
      const lis = tachesDu(k).map((x, i) => {
        const b = bl.find(y => y.type === ["b1", "b2", "b3"][i]);
        const c = b ? couleur(b, k) : "", opt = !b;
        return `<li class="${c}${opt ? " opt" : ""}">${i + 1}. ${esc(x)}${opt ? " (si tu as du temps)" : ""}</li>`;
      }).join("");
      cartes += `<div class="carte${k === auj ? " auj" : ""}"><h4>${dateFr(d)}${k === auj ? ' <span class="pill">aujourd\'hui</span>' : ""}</h4><select data-k="${k}" aria-label="Horaire du ${dateFr(d)}">${opts}</select><ol>${lis}</ol></div>`;
    }
    return `<h3>${titre}</h3><div class="sem">${cartes}</div>`;
  }).join("") + (P.apres ? `<p>${esc(P.apres)}</p>` : "");
}
$("semaines").addEventListener("change", e => { const s = e.target.closest("select[data-k]"); if (s) { store.set("modele-" + s.dataset.k, s.value); toutDessiner(); synchroniser(); } });

/* ---------- Chronogramme ---------- */
function dessinerGantt() {
  const G0 = J(P.debut), GN = (J(P.fin) - G0) / 864e5 + 1, pos = x => (J(x) - G0) / 864e5, a = (new Date() - G0) / 864e5;
  const trait = a >= 0 && a <= GN ? `<span class="auj-trait" style="left:${a / GN * 100}%"></span>` : "";
  $("gantt").innerHTML = P.chronogramme.map(([nom, bs]) => `<div class="grow"><div class="nom">${esc(nom)}</div><div class="piste">${bs.map(([d1, d2, txt, c]) => { const s = pos(d1), e = pos(d2) + 1; return `<span class="barre${c ? " cle" : ""}" style="left:${s / GN * 100}%;width:${(e - s) / GN * 100}%" title="${esc(txt)}">${esc(txt)}</span>`; }).join("")}${trait}</div></div>`).join("");
  $("axe").innerHTML = (P.reperes || []).map(([x, t]) => `<span style="left:${(pos(x) + .5) / GN * 100}%">${esc(t)}</span>`).join("");
  $("titreGantt").textContent = "Chronogramme du " + dateFr(J(P.debut)) + " au " + dateFr(J(P.fin));
}

/* ---------- Étapes ---------- */
function dessinerEtapes() {
  const f = store.get("etapes", []), ouverts = [...document.querySelectorAll("#listesEtapes details")].map(x => x.open);
  $("listesEtapes").innerHTML = P.etapes.map(([titre, l], i) => {
    const n = l.filter((_, j) => f.includes(i + "-" + j)).length;
    return `<details${ouverts.length ? (ouverts[i] ? " open" : "") : (i === 0 ? " open" : "")}><summary>${esc(titre)} <span class="pill">${n} / ${l.length}</span></summary><ul class="check">${l.map((x, j) => `<li><input type="checkbox" id="e${i}-${j}" data-e="${i}-${j}"${f.includes(i + "-" + j) ? " checked" : ""}><label for="e${i}-${j}">${esc(x)}</label></li>`).join("")}</ul></details>`;
  }).join("");
}
$("listesEtapes").addEventListener("change", e => { const c = e.target.closest("input[data-e]"); if (!c) return; const f = store.get("etapes", []), i = f.indexOf(c.dataset.e); if (c.checked && i < 0) f.push(c.dataset.e); if (!c.checked && i >= 0) f.splice(i, 1); store.set("etapes", f); dessinerEtapes(); });

function dessinerFixes() {
  $("pubs").innerHTML = (P.publications || []).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("");
  $("alarmesTel").innerHTML = Object.entries(P.alarmesTel || {}).map(([k, v]) => `<tr><td>${esc((P.modeles[k] || {}).nom || k)}</td><td>${esc(v)}</td></tr>`).join("");
  $("titre").textContent = NOM() ? "Ton programme, " + NOM() : "Ton programme";
}

/* ---------- Rappels ajoutés à la main ---------- */
function dessinerPerso() { const p = store.get("perso", []); $("rapListe").innerHTML = p.map((r, i) => `<li>${esc(r.h)} · ${esc(r.t)} <button class="btn clair" data-suppr="${i}">Enlever</button></li>`).join("") || "<li>Aucun pour l'instant.</li>"; }
$("rapAjout").addEventListener("click", () => { const h = $("rapH").value, t = $("rapT").value.trim(); if (!h || !t) return; const p = store.get("perso", []); p.push({ h, t }); store.set("perso", p); $("rapH").value = ""; $("rapT").value = ""; dessinerPerso(); toutDessiner(); synchroniser(); });
$("rapListe").addEventListener("click", e => { const b = e.target.closest("[data-suppr]"); if (!b) return; const p = store.get("perso", []); p.splice(+b.dataset.suppr, 1); store.set("perso", p); dessinerPerso(); toutDessiner(); synchroniser(); });

/* ---------- Son et voix ---------- */
let ctx = null, wake = null;
function bips(n = 3) {
  if (!ctx) return;
  try { if (ctx.state === "suspended") ctx.resume();
    for (let i = 0; i < n; i++) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * .45; o.type = "sine"; o.frequency.value = i % 2 ? 660 : 880; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.6, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .35); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .4); } } catch (e) {}
}
const vsel = $("voix");
function listerVoix() {
  if (!("speechSynthesis" in window)) { vsel.innerHTML = "<option>Voix non disponible ici</option>"; return; }
  const vs = speechSynthesis.getVoices(), fr = vs.filter(v => /^fr/i.test(v.lang)), l = fr.length ? fr : vs, choisie = store.get("voix", "");
  vsel.innerHTML = l.map(v => `<option value="${esc(v.name)}"${v.name === choisie ? " selected" : ""}>${esc(v.name)} (${esc(v.lang)})</option>`).join("") || "<option>Voix par défaut</option>";
}
if ("speechSynthesis" in window) { listerVoix(); speechSynthesis.onvoiceschanged = listerVoix; }
vsel.addEventListener("change", () => store.set("voix", vsel.value));
function parler(txt) {
  try { if (!("speechSynthesis" in window)) return; speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt); u.lang = "fr-FR"; u.rate = .95;
    const v = speechSynthesis.getVoices().find(x => x.name === vsel.value); if (v) u.voice = v;
    speechSynthesis.speak(u); } catch (e) {}
}
function debloquerSon() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) {} }
$("testSon").addEventListener("click", () => { debloquerSon(); bips(4); });
$("testVoix").addEventListener("click", () => { debloquerSon(); parler("Bonjour " + NOM() + ". Voici comment je te rappellerai tes tâches."); });
async function ecranAllume(on) { try { if (on && "wakeLock" in navigator) wake = await navigator.wakeLock.request("screen"); else if (wake) { await wake.release(); wake = null; } } catch (e) { $("ecran").checked = false; } }
$("ecran").addEventListener("change", e => ecranAllume(e.target.checked));
$("relance").checked = store.get("relance", true);
$("relance").addEventListener("change", e => { store.set("relance", e.target.checked); synchroniser(); });

/* ---------- Notifications du serveur (application fermée) ---------- */
let swReg = null;
const pushPossible = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const b64 = s => { const p = "=".repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(r, c => c.charCodeAt(0)); };
async function abonnement() { if (!swReg) return null; try { return await swReg.pushManager.getSubscription(); } catch (e) { return null; } }
function prochainesAlarmes() {
  if (!planValide(P)) return [];                                            // 3 jours : aujourd'hui et les 2 suivants
  const out = [], maint = Date.now(), relance = store.get("relance", true);
  for (let j = 0; j < 3; j++) {
    const d = new Date(); d.setDate(d.getDate() + j); const k = cle(d), e = etats(k);
    for (const b of blocsDu(d)) {
      if (!b.al || e[b.id] === "fait") continue;
      const [h, m] = b.h.split(":").map(Number), t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m).getTime();
      if (t > maint - 60000) out.push({ t, id: b.id, titre: b.titre, sous: b.sous });
      if (relance && ["b1", "b2", "b3", "priere"].includes(b.type) && t + 600000 > maint) out.push({ t: t + 600000, id: b.id, titre: b.titre, relance: true });
    }
  }
  return out;
}
let synchroEnCours = null;
function synchroniser() {
  clearTimeout(synchroEnCours);
  synchroEnCours = setTimeout(async () => {
    const al = prochainesAlarmes(); await IDB.set("alarmes", al);
    const s = await abonnement(); if (!s || !code()) return majEtat();
    try { const r = await appelApi("abonner", { abonnement: s.toJSON(), alarmes: al.map(a => a.t) }); store.set("serveurOk", !!r.ok); if (r.statut === 401) $("pushEtat").textContent = "Code refusé par le serveur : touche « Verrouiller et oublier le code », puis entre le bon code."; }
    catch (e) { store.set("serveurOk", false); }
    majEtat();
  }, 800);
}
async function majEtat() {
  const s = await abonnement(), ok = !!s && Notification.permission === "granted";
  $("etat").classList.toggle("off", !ok && !store.get("sonOk", false));
  $("etatTxt").textContent = ok ? "Les rappels sont allumés, même application fermée." : store.get("sonOk", false) ? "Les rappels sonnent quand l'application est ouverte." : "Les rappels sont éteints.";
  $("etatSub").textContent = ok ? (store.get("serveurOk", false) ? "Le serveur connaît tes prochaines alarmes." : "Le serveur n'a pas encore reçu tes alarmes : vérifie internet.") : pushPossible() ? "Appuie sur le bouton et accepte les notifications." : "Ce navigateur ne reçoit pas les notifications. Installe l'application avec Chrome.";
  $("activer").textContent = ok ? "Faire un essai" : "Activer les rappels";
  $("pushEtat").textContent = ok ? "Notifications : activées sur cet appareil" : "Notifications : pas encore activées";
}
$("activer").addEventListener("click", async () => {
  debloquerSon(); store.set("sonOk", true);
  const s = await abonnement();
  if (s && Notification.permission === "granted") { sonner({ h: "Essai", titre: "Ceci est un essai de rappel", sous: "La sonnerie et la voix marchent.", id: "essai" }, false); return; }
  parler("Les rappels sont activés, " + NOM() + ".");
  if (!pushPossible() || !swReg) return majEtat();
  try {
    const p = await Notification.requestPermission(); if (p !== "granted") { $("etatSub").textContent = "Tu as refusé les notifications. Autorise-les dans les réglages du navigateur pour ce site."; return; }
    const { cle: k } = await (await fetch("/api/rappels/cle")).json();
    await swReg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(k) });
    synchroniser();
  } catch (e) { $("etatSub").textContent = "Impossible d'activer les notifications ici (" + (e.message || e) + ")."; }
  majEtat();
});
$("testPush").addEventListener("click", async () => {
  const s = await abonnement(); if (!s) { $("pushEtat").textContent = "Active d'abord les rappels."; return; }
  await IDB.set("alarmes", [{ t: Date.now(), id: "essai", titre: "Essai de notification", sous: "Les rappels arrivent bien sur cet appareil." }, ...prochainesAlarmes()]);
  try { const r = await appelApi("essai", { abonnement: s.toJSON() }); $("pushEtat").textContent = r.ok ? "Essai envoyé : la notification doit arriver dans quelques secondes." : (r.erreur || "L'essai n'est pas parti."); } catch (e) { $("pushEtat").textContent = "Pas d'internet."; }
});
$("commencer").addEventListener("click", () => { montrer("auj"); $("etat").scrollIntoView({ behavior: "smooth", block: "center" }); $("activer").focus(); });

/* ---------- Fenêtre de rappel (application ouverte) ---------- */
let enCours = null, reports = [];
function sonner(b, relance) {
  enCours = b;
  $("alHeure").textContent = b.h.includes(":") ? b.h.replace(":", " h ") : b.h;
  $("alTitre").textContent = b.titre;
  $("alSous").textContent = relance ? "Rappel : ce n'est pas encore fait." : (b.sous || "");
  $("alerte").classList.add("on"); $("alFait").focus();
  bips(3); setTimeout(() => bips(3), 1600);
  setTimeout(() => parler((relance ? "Rappel, " + NOM() + ". Tu n'as pas encore fait : " : NOM() + ", il est " + (b.h.includes(":") ? heureParlee(b.h) : "l'heure") + ". C'est le moment de : ") + b.titre + "."), 2800);
  try { navigator.vibrate && navigator.vibrate([400, 200, 400, 200, 400]); } catch (e) {}
}
function fermer() { $("alerte").classList.remove("on"); try { speechSynthesis.cancel(); } catch (e) {} }
$("alFait").addEventListener("click", () => { if (enCours && enCours.id !== "essai" && etats(enCours.id.slice(0, 10))[enCours.id] !== "fait") fixer(enCours.id, "fait"); fermer(); });
$("alCours").addEventListener("click", () => { if (enCours && enCours.id !== "essai" && etats(enCours.id.slice(0, 10))[enCours.id] !== "cours") fixer(enCours.id, "cours"); fermer(); });
$("alPlus").addEventListener("click", () => { if (enCours) { const t = new Date(Date.now() + 600000); reports.push({ at: t.getTime(), b: { ...enCours, h: pad(t.getHours()) + ":" + pad(t.getMinutes()) } }); } fermer(); });
$("alFerme").addEventListener("click", fermer);

function verifier() {
  dessinerSiBesoin();
  if (!store.get("sonOk", false) || !deverrouille() || !planValide(P)) return;
  const d = new Date(), k = cle(d), n = d.getHours() * 60 + d.getMinutes(), e = etats(k), tires = store.get("tire-" + k, []);
  for (const b of blocsDu(d)) {
    if (!b.al) continue; const s = mins(b.h);
    if (n >= s && n - s <= 30 && !tires.includes(b.id)) { tires.push(b.id); store.set("tire-" + k, tires); sonner(b, false); return; }
    if ($("relance").checked && ["b1", "b2", "b3", "priere"].includes(b.type) && n >= s + 10 && n - s <= 40 && e[b.id] !== "fait" && tires.includes(b.id) && !tires.includes(b.id + "-r")) { tires.push(b.id + "-r"); store.set("tire-" + k, tires); sonner(b, true); return; }
  }
  const r = reports.find(x => x.at <= Date.now()); if (r) { reports = reports.filter(x => x !== r); sonner(r.b, false); }
}
let dernier = "";
function dessinerSiBesoin() {
  if (!planValide(P)) return; const d = new Date(), m = cle(d) + d.getHours() + ":" + d.getMinutes(); if (m !== dernier) { dernier = m; toutDessiner(); } }
function toutDessiner() { dessinerJour(); dessinerPlan(); dessinerGantt(); }

async function reprendreFaitsSW() {                                       // « C'est fait » touché sur une notification
  const l = await IDB.get("faitsSW"); if (!l || !l.length) return;
  for (const id of l) { const k = id.slice(0, 10), e = etats(k); e[id] = "fait"; store.set("etat-" + k, e); }
  await IDB.set("faitsSW", []); toutDessiner(); synchroniser();
}

function planValide(o) { return o && typeof o === "object" && o.modeles && typeof o.modeles === "object" && Object.keys(o.modeles).length && o.taches && Array.isArray(o.etapes) && Array.isArray(o.semaines) && Array.isArray(o.chronogramme) && o.debut && o.fin; }
async function lirePlan(fichier) {
  if (!fichier) throw new Error("Aucun fichier choisi.");
  if (fichier.size > 300000) throw new Error("Fichier trop gros.");
  let o; try { o = JSON.parse(await fichier.text()); } catch (e) { throw new Error("Ce fichier n'est pas un programme."); }
  if (!planValide(o)) throw new Error("Ce fichier n'est pas un programme.");
  return o;
}
async function garderPlan(o) {
  P = o; store.set("plan", o); sel.innerHTML = "";
  try { const r = await appelApi("plan", { plan: o }); return !!r.ok; } catch (e) { return false; }
}
$("importFichier").addEventListener("change", async e => {
  try { const o = await lirePlan(e.target.files[0]); $("importMsg").textContent = "Importation…"; await garderPlan(o); $("importer").classList.remove("on"); demarrer(); }
  catch (err) { $("importMsg").textContent = err.message; }
});
$("remplacer").addEventListener("change", async e => {
  try { const o = await lirePlan(e.target.files[0]); const ok = await garderPlan(o); $("remplacerMsg").textContent = ok ? "Nouveau programme enregistré sur cet appareil et sur le serveur." : "Nouveau programme enregistré sur cet appareil (le serveur n'a pas répondu)."; demarrer(); }
  catch (err) { $("remplacerMsg").textContent = err.message; }
});

async function demarrer() {
  try { const r = await appelApi("plan", {}); if (r.ok && planValide(r.plan) && JSON.stringify(r.plan) !== JSON.stringify(P)) { P = r.plan; store.set("plan", P); sel.innerHTML = ""; } }
  catch (e) {}                                                           // sans internet : on garde la copie de l'appareil
  if (!planValide(P)) { $("importer").classList.add("on"); return; }
  $("importer").classList.remove("on");
  toutDessiner(); dessinerFixes(); dessinerEtapes(); dessinerPerso(); majEtat(); reprendreFaitsSW(); synchroniser();
}
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").then(r => { swReg = r; return navigator.serviceWorker.ready; }).then(r => { swReg = r; majEtat(); if (deverrouille()) synchroniser(); }).catch(() => {});
  navigator.serviceWorker.addEventListener("message", () => reprendreFaitsSW());
}
setInterval(verifier, 15000);
setInterval(synchroniser, 6 * 3600000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { verifier(); reprendreFaitsSW(); if ($("ecran").checked) ecranAllume(true); } });

if (deverrouille()) { if (planValide(P)) { toutDessiner(); dessinerFixes(); } demarrer(); } else $("verrou").classList.add("on");
}
