// Licences et abonnements de QualiCode.
//
// Fonctionnement 100 % hors ligne :
//  - essai gratuit de 5 jours au premier lancement (date stockée localement) ;
//  - ensuite, une clé de licence signée active l'application pour la durée
//    payée : jour, semaine, mois, an ou à vie ;
//  - les clés sont signées par le vendeur (tools/vendeur.html, ou
//    tools/generer_cle.mjs, ou le serveur de paiement) et vérifiées ici sans
//    aucun serveur.
//
// Sécurité (format QC2, décembre 2026) : signature ECDSA P-256 / SHA-256.
// L'application ne contient que la CLÉ PUBLIQUE du vendeur : elle sait
// VÉRIFIER une clé de licence, mais pas en FABRIQUER. La clé privée, qui seule
// permet de signer, reste chez le vendeur (fichier CLE-PRIVEE-VENDEUR-
// QUALICODE.json, jamais dans le dépôt) et, plus tard, dans un secret
// Cloudflare pour le paiement en ligne. Le code source peut donc être public
// sans que personne puisse fabriquer de clé.
//
// L'ancien format QC1 reposait sur un secret écrit dans ce fichier, visible
// dans le dépôt public : n'importe qui pouvait fabriquer une clé QC1. Les
// clés QC1 sont donc refusées (raison « ancienne ») : un client qui en aurait
// une reçoit une nouvelle clé QC2 du vendeur.

import { t } from "./i18n.js";
import { buildPaymentsHtml, titreAchat } from "./payments.js";

/**
 * CLÉS PUBLIQUES DU VENDEUR (format JWK, courbe P-256).
 *
 * Une ligne par clé, copiée depuis tools/vendeur.html (« Créer ma clé de
 * vendeur »). Plusieurs clés peuvent coexister : utile pour changer de clé
 * sans invalider les licences déjà vendues. Une clé publique n'est PAS un
 * secret : elle peut être lue par tout le monde sans risque.
 *
 * Tant que cette liste est vide, aucune clé QC2 n'est acceptée — ce qui ne
 * gêne personne pendant l'accès libre (jusqu'au 31 décembre 2027).
 *
 * Ne jamais coller ici le contenu du fichier de clé PRIVÉE (il contient un
 * champ "d") : les vérifications automatiques refusent alors la publication.
 */
export const CLES_PUBLIQUES_VENDEUR = [
  // {"kty":"EC","crv":"P-256","x":"…","y":"…"},
];
let clesActives = CLES_PUBLIQUES_VENDEUR;

/** Réservé aux vérifications automatiques : remplace la liste des clés publiques. */
export function _utiliserClesPubliques(liste) { clesActives = liste; clesImportees = null; }
const STORE_KEY = "qualicode.license";
const TRIAL_DAYS = 5;
const DAY_MS = 86400000;

/**
 * PÉRIODE D'ACCÈS LIBRE — lancement promotionnel.
 *
 * Tant que cette date n'est pas dépassée, QualiCode s'utilise entièrement sans
 * abonnement ni clé : aucun écran de blocage, aucune limite de durée. Passé
 * cette date, le fonctionnement normal reprend tout seul, sans mise à jour à
 * déployer — la bascule est une simple comparaison de dates.
 *
 * Pour prolonger : avancez la date. Pour arrêter l'accès libre immédiatement :
 * mettez la chaîne vide. Rien d'autre à toucher dans le code.
 *
 * Format : AAAA-MM-JJ. L'accès reste ouvert jusqu'à la fin de ce jour-là.
 *
 * Échéance actuelle : 31 décembre 2027. Le 31 mars 2027 retenu auparavant
 * couvrait la collecte et la rédaction, mais pas une soutenance reportée ni les
 * corrections qui la suivent : l'accès aurait pu être refusé à un auteur sur
 * son propre corpus, à quelques semaines du dépôt. Fin 2027 laisse cette marge.
 *
 * C'est une décision COMMERCIALE, pas une contrainte technique : repousser la
 * date repousse d'autant le démarrage des abonnements. Elle se change ici, sur
 * cette seule ligne, et prend effet à la construction suivante.
 */
export const ACCES_LIBRE_JUSQU_AU = "2027-12-31";

/** Vrai si la période d'accès libre court encore. */
export function accesLibreActif(now = Date.now()) {
  if (!ACCES_LIBRE_JUSQU_AU) return false;
  return endOfDay(ACCES_LIBRE_JUSQU_AU) >= now;
}

/** Jours restants d'accès libre (0 si la période est close). */
export function joursAccesLibre(now = Date.now()) {
  if (!accesLibreActif(now)) return 0;
  return Math.ceil((endOfDay(ACCES_LIBRE_JUSQU_AU) - now) / DAY_MS);
}

/** Date de fin d'accès libre, écrite en toutes lettres dans la langue affichée. */
export function finAccesLibreTexte() {
  try {
    const langue = (typeof document !== "undefined" && document.documentElement.lang) || undefined;
    return new Date(ACCES_LIBRE_JUSQU_AU + "T12:00:00")
      .toLocaleDateString(langue, { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return ACCES_LIBRE_JUSQU_AU;
  }
}

export const PLAN_LABELS = { day: "lic_plan_day", week: "lic_plan_week", month: "lic_plan_month", year: "lic_plan_year", life: "lic_plan_life" };

const enc2 = new TextEncoder();

function b64uTexte(s) {
  return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function texteB64u(s) {
  return decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
}

function octetsB64u(s) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}

let clesImportees = null;
async function clesVerification() {
  if (clesImportees) return clesImportees;
  const res = [];
  for (const j of clesActives) {
    try {
      res.push(await crypto.subtle.importKey("jwk", { kty: j.kty, crv: j.crv, x: j.x, y: j.y },
        { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]));
    } catch { /* clé mal copiée : ignorée, les autres restent utilisables */ }
  }
  clesImportees = res;
  return res;
}

async function signatureValide(corps, sig) {
  const octets = octetsB64u(sig);
  for (const cle of await clesVerification()) {
    if (await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, cle, octets, enc2.encode(corps))) return true;
  }
  return false;
}

/** Charge utile d'une clé : texte « formule|expiration|licencié|appareil ». */
export function chargeCle(plan, expIso, licensee = "", device = "") {
  return `${plan}|${expIso}|${licensee || ""}|${device || ""}`;
}

/**
 * Assemble une clé QC2 à partir d'une clé privée CryptoKey (ECDSA P-256).
 * Utilisé par les vérifications automatiques et par les outils du vendeur ;
 * l'application elle-même ne possède aucune clé privée.
 */
export async function signerCle(clePrivee, plan, expIso, licensee = "", device = "") {
  const corps = b64uTexte(chargeCle(plan, expIso, licensee, device));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, clePrivee, enc2.encode(corps));
  const b = String.fromCharCode(...new Uint8Array(sig));
  return `QC2.${corps}.${btoa(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
}

/**
 * CODE APPAREIL — la clé du contrôle commercial.
 *
 * Chaque installation reçoit un code court, aléatoire et stable (ex. K7QP-3M2X).
 * Le client le lit dans « 💳 Abonnement » et le communique à l'achat ; le vendeur
 * génère alors une clé VERROUILLÉE sur cet appareil, qui ne fonctionnera nulle
 * part ailleurs. C'est ce qui permet de distribuer librement le fichier
 * (WhatsApp, e-mail, clé USB) tout en gardant la maîtrise des abonnements :
 * le fichier circule, mais chaque clé ne sert qu'à un seul appareil.
 *
 * Une clé sans code appareil reste acceptée partout (pratique pour un client
 * qui change de téléphone, ou pour une licence de démonstration).
 */
const DEVICE_KEY = "qualicode.device";
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans I, O, 0, 1 : dictés sans erreur

export function deviceCode() {
  let code = localStorage.getItem(DEVICE_KEY);
  if (!code) {
    const r = crypto.getRandomValues(new Uint8Array(8));
    code = [...r].map(b => ALPHABET[b % ALPHABET.length]).join("");
    code = code.slice(0, 4) + "-" + code.slice(4);
    localStorage.setItem(DEVICE_KEY, code);
  }
  return code;
}

/** Vérifie une clé ; retourne { ok, plan, exp, licensee, device } ou { ok:false, reason }. */
export async function verifyKey(key) {
  try {
    const k = (key || "").trim().replace(/\s+/g, "");
    if (/^QC1-/.test(k)) return { ok: false, reason: "ancienne" };
    const m = /^QC2\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{80,90})$/.exec(k);
    if (!m) return { ok: false, reason: "format" };
    if (!(await signatureValide(m[1], m[2]))) return { ok: false, reason: "signature" };
    const [plan, exp, licensee, device] = texteB64u(m[1]).split("|");
    if (!PLAN_LABELS[plan] || !/^\d{4}-\d{2}-\d{2}$/.test(exp)) return { ok: false, reason: "format" };
    // Clé verrouillée sur un appareil : refusée ailleurs
    if (device && device !== deviceCode()) return { ok: false, reason: "device" };
    return { ok: true, plan, exp, licensee, device };
  } catch {
    return { ok: false, reason: "format" };
  }
}

function readStore() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch { return {}; }
}

function writeStore(rec) {
  localStorage.setItem(STORE_KEY, JSON.stringify(rec));
}

/** Active une clé après vérification (et refuse une clé déjà expirée). */
export async function activateKey(key) {
  const v = await verifyKey(key);
  if (!v.ok) return v;
  if (endOfDay(v.exp) < Date.now()) return { ok: false, reason: "expired" };
  const rec = readStore();
  rec.key = key.trim().replace(/\s+/g, "");
  writeStore(rec);
  return v;
}

function endOfDay(iso) {
  return new Date(iso + "T23:59:59").getTime();
}

/** État courant : { state: "libre"|"active"|"trial"|"expired", daysLeft, plan, exp, reason }. */
export async function licenseStatus() {
  const rec = readStore();
  const now = Date.now();

  // Détection grossière de recul d'horloge (> 36 h en arrière)
  const tampered = rec.lastSeen && now < rec.lastSeen - 1.5 * DAY_MS;
  rec.lastSeen = Math.max(now, rec.lastSeen || 0);

  // Une licence payée prime sur tout : le client doit voir ce qu'il a acheté,
  // même pendant l'accès libre.
  if (rec.key) {
    const v = await verifyKey(rec.key);
    if (v.ok && endOfDay(v.exp) >= now && !tampered) {
      writeStore(rec);
      return { state: "active", plan: v.plan, exp: v.exp, licensee: v.licensee, daysLeft: Math.ceil((endOfDay(v.exp) - now) / DAY_MS) };
    }
  }

  // Accès libre : personne n'est bloqué, quelle que soit la raison.
  //
  // Le compteur d'essai n'est VOLONTAIREMENT pas démarré ici. Le démarrer
  // reviendrait à consommer les 5 jours d'essai de chaque utilisateur pendant
  // la promotion : à la fin de la période, tous seraient bloqués le même jour,
  // à l'heure précise où la vente commence. L'essai démarre donc à la première
  // ouverture APRÈS la période libre — chacun garde ses 5 jours entiers.
  if (accesLibreActif(now)) {
    writeStore(rec);
    return { state: "libre", fin: ACCES_LIBRE_JUSQU_AU, daysLeft: joursAccesLibre(now) };
  }

  if (!rec.trialStart) rec.trialStart = now;
  writeStore(rec);

  if (rec.key) {
    const v = await verifyKey(rec.key);
    if (v.ok && endOfDay(v.exp) < now) return { state: "expired", reason: "key", plan: v.plan, exp: v.exp };
  }
  if (tampered) return { state: "expired", reason: "clock" };

  const elapsed = now - rec.trialStart;
  const daysLeft = Math.ceil((TRIAL_DAYS * DAY_MS - elapsed) / DAY_MS);
  if (daysLeft > 0) return { state: "trial", daysLeft };
  return { state: "expired", reason: "trial" };
}

/** Texte court pour la barre d'état. */
export function licenseBadge(st) {
  if (st.state === "libre") return "🎁 " + t("lic_free_badge").replace("{date}", finAccesLibreTexte());
  if (st.state === "active") return "💳 " + t(PLAN_LABELS[st.plan]) + (st.plan === "life" ? "" : " → " + st.exp);
  if (st.state === "trial") return "⏳ " + t("lic_trial_badge").replace("{n}", st.daysLeft);
  return "⛔ " + t("lic_expired_badge");
}

/**
 * Barrière d'abonnement : si l'essai et la licence sont expirés, affiche un
 * écran bloquant (saisie de clé + tarifs + canaux de paiement). Les données ne
 * sont jamais prises en otage : un bouton exporte le projet même expiré.
 * `onExport` est fourni par app.js. Résout quand une clé valide est saisie.
 */
export async function licenseGate(onExport) {
  const st = await licenseStatus();
  if (st.state !== "expired") return st;
  return new Promise(resolve => {
    document.getElementById("qcLicScreen")?.remove();
    const el = document.createElement("div");
    el.id = "qcLicScreen";
    el.innerHTML = `
      <div class="lock-card lic-card">
        <div class="lock-logo">💳</div>
        <h1>QualiCode</h1>
        <p><b>${t(st.reason === "clock" ? "lic_clock_msg" : "lic_expired_msg")}</b></p>
        <form class="lock-form">
          <input type="text" id="licKeyIn" placeholder="QC2.…" spellcheck="false">
          <button type="submit" class="btn primary">${t("lic_activate")}</button>
        </form>
        <p class="lock-msg" hidden></p>
        <details class="lic-pay"><summary>${titreAchat()}</summary>${buildPaymentsHtml({ appareil: deviceCode(), enLigne: !accesLibreActif() })}</details>
        <button type="button" class="btn lic-export">📦 ${t("lic_export_btn")}</button>
      </div>`;
    document.body.appendChild(el);
    const input = el.querySelector("#licKeyIn");
    const msg = el.querySelector(".lock-msg");
    input.focus();
    el.querySelector(".lic-export").onclick = () => onExport && onExport();
    el.querySelector(".lock-form").addEventListener("submit", async e => {
      e.preventDefault();
      const r = await activateKey(input.value);
      if (r.ok) { el.remove(); resolve(await licenseStatus()); }
      else {
        msg.textContent = t(r.reason === "expired" ? "lic_key_expired" : r.reason === "ancienne" ? "lic_old_key" : "lic_invalid");
        msg.hidden = false;
      }
    });
  });
}
