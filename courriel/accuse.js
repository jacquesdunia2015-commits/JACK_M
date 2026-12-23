/* Courriels reçus sur contact@apsasante.com (Cloudflare Email Routing → « Envoyer à un Worker » → apsasante).
 *
 * Pour chaque message :
 *   1. il est transféré vers la boîte de réception de l'APSA (secret Cloudflare ADRESSE_RECEPTION,
 *      une adresse vérifiée dans Email Routing > Adresses de destination ; jamais écrite dans ce dépôt public) ;
 *   2. l'expéditeur reçoit un accusé de réception bilingue (français puis anglais), envoyé par Cloudflare
 *      depuis contact@apsasante.com, dans le même fil de discussion que son message.
 *
 * Pas d'accusé de réception (le message est quand même transféré) :
 *   - réponses automatiques, listes de diffusion, avis de non-remise, adresses « no-reply » ;
 *   - messages venant de apsasante.com lui-même ;
 *   - un expéditeur qui en a déjà reçu un dans les dernières 24 heures ;
 *   - au-delà de 60 accusés par heure (protection en cas d'envoi massif).
 * Cloudflare refuse en plus de répondre si l'expéditeur ne passe pas le contrôle DMARC.
 *
 * Formulaires du site (message, adhésion, annuaire, contact Kibo) : la personne qui a laissé son e-mail reçoit le même
 * accusé, envoyé par Brevo depuis contact@apsasante.com (secret BREVO_API_KEY ; Cloudflare n'écrit qu'aux adresses vérifiées).
 * Mêmes limites : un accusé par adresse et par 24 heures, 60 par heure au plus.
 *
 * Le registre (classe Accuses) ne garde qu'une empreinte SHA-256 de chaque adresse, pas l'adresse elle-même. */
import { DurableObject } from "cloudflare:workers";
import { EmailMessage } from "cloudflare:email";
import { COURRIEL_COMPTE } from "../comptes/comptes.js";

export const DOMAINE = "apsasante.com";
export const ADRESSE_CONTACT = "contact@" + DOMAINE;
const DELAI_MEME_EXPEDITEUR = 24 * 3600e3;   // un accusé par expéditeur et par 24 heures
const MAX_PAR_HEURE = 60;                     // plafond général

/* ---------- Registre des accusés envoyés (Durable Object, stockage SQLite) ---------- */
export class Accuses extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS envois(empreinte TEXT PRIMARY KEY, t INTEGER)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS journal(t INTEGER, voie TEXT, adresse TEXT, resultat TEXT, detail TEXT)");
  }
  /* Journal des 100 derniers essais (adresse masquée), lisible dans la page de gestion. */
  noter(voie, adresse, resultat, detail = "") {
    this.sql.exec("INSERT INTO journal VALUES(?,?,?,?,?)", Date.now(), voie, masquer(adresse), String(resultat).slice(0, 40), String(detail).slice(0, 300));
    this.sql.exec("DELETE FROM journal WHERE rowid NOT IN (SELECT rowid FROM journal ORDER BY t DESC LIMIT 100)");
  }
  journal() { return this.sql.exec("SELECT t, voie, adresse, resultat, detail FROM journal ORDER BY t DESC LIMIT 100").toArray(); }
  /* Efface le compteur « un accusé par adresse et par 24 heures » (pour refaire un essai tout de suite). */
  remettreAZero() { this.sql.exec("DELETE FROM envois"); }
  /* Réserve l'envoi d'un accusé pour cette empreinte. Renvoie "ok", "deja" (moins de 24 h) ou "plafond". */
  reserver(empreinte, maintenant = Date.now()) {
    this.sql.exec("DELETE FROM envois WHERE t < ?", maintenant - DELAI_MEME_EXPEDITEUR);
    const deja = this.sql.exec("SELECT t FROM envois WHERE empreinte=?", empreinte).toArray()[0];
    if (deja) return "deja";
    const n = this.sql.exec("SELECT count(*) n FROM envois WHERE t > ?", maintenant - 3600e3).toArray()[0].n;
    if (n >= MAX_PAR_HEURE) return "plafond";
    this.sql.exec("INSERT INTO envois VALUES(?,?)", empreinte, maintenant);
    return "ok";
  }
  /* Rend la place si l'envoi a échoué (DMARC refusé, etc.), pour ne pas bloquer cet expéditeur 24 heures. */
  liberer(empreinte) { this.sql.exec("DELETE FROM envois WHERE empreinte=?", empreinte); }
}

export function masquer(adresse) {
  const a = String(adresse || "").trim().toLowerCase(), i = a.lastIndexOf("@");
  return i > 0 ? a[0] + "***" + a.slice(i) : (a ? "***" : "");
}

/* ---------- Faut-il répondre ? ---------- */
const LOCAUX_AUTOMATIQUES = /^(no[-_.]?reply|do[-_.]?not[-_.]?reply|donotreply|mailer[-_.]?daemon|postmaster|bounces?|notifications?|notify|alerts?|daemon|auto[-_.]?reply|autoresponder)([+\-_.].*)?$/i;

/* Renvoie null si l'on peut répondre, sinon la raison (pour le journal). */
export function raisonDeNePasRepondre(expediteur, destinataire, entetes) {
  const de = String(expediteur || "").trim().toLowerCase();
  if (!de || de === "<>" || !de.includes("@")) return "expéditeur vide (avis de non-remise)";
  const [local, domaine] = [de.slice(0, de.lastIndexOf("@")), de.slice(de.lastIndexOf("@") + 1)];
  if (domaine === DOMAINE || domaine.endsWith("." + DOMAINE)) return "message venant de apsasante.com";
  if (LOCAUX_AUTOMATIQUES.test(local)) return "adresse automatique";
  if (String(destinataire || "").trim().toLowerCase() !== ADRESSE_CONTACT) return "adressé à une autre adresse que contact@";
  const h = n => (entetes.get(n) || "").trim().toLowerCase();
  if (h("auto-submitted") && h("auto-submitted") !== "no") return "réponse automatique (Auto-Submitted)";
  if (["bulk", "list", "junk", "auto_reply"].includes(h("precedence"))) return "envoi en nombre (Precedence)";
  for (const n of ["list-id", "list-unsubscribe", "list-post", "x-autoreply", "x-autorespond", "x-autoresponder"])
    if (entetes.has(n)) return "liste de diffusion ou envoi automatique (" + n + ")";
  if (/oof|autoreply|all/.test(h("x-auto-response-suppress")) && /auto|absen|out of office|réponse automatique/i.test(entetes.get("subject") || "")) return "réponse d'absence";
  if (h("content-type").startsWith("multipart/report")) return "avis de remise ou de non-remise";
  if (!entetes.get("message-id")) return "pas de Message-ID (Cloudflare ne peut pas répondre)";
  return null;
}

/* ---------- Texte de l'accusé ---------- */
const TEXTE = `Bonjour,

Merci d'avoir écrit à l'APSA, Actions pour la Promotion de la Santé en Afrique. Votre message est bien reçu. Un membre de notre équipe vous répondra dans les meilleurs délais, en général sous 48 heures.

Découvrez nos actions et nos applications sur https://${DOMAINE}.

Cordialement,
L'équipe APSA

----------------------------------------

Hello,

Thank you for writing to APSA, Actions pour la Promotion de la Santé en Afrique (Actions for Health Promotion in Africa). Your message has been received. A member of our team will reply as soon as possible, usually within 48 hours.

Discover our work and our applications at https://${DOMAINE}.

Kind regards,
The APSA team

----------------------------------------
APSA - Actions pour la Promotion de la Santé en Afrique
Site web / Website : https://${DOMAINE}
E-mail : ${ADRESSE_CONTACT}

Ce message est envoyé automatiquement. / This is an automatic message.
`;

const p = t => `<p style="margin:0 0 14px">${t}</p>`;
const lienSite = `<a href="https://${DOMAINE}" style="color:#1f7a3a">${DOMAINE}</a>`;
const lienMail = `<a href="mailto:${ADRESSE_CONTACT}" style="color:#1f7a3a">${ADRESSE_CONTACT}</a>`;
const HTML = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f6f5">
<div style="max-width:600px;margin:0 auto;padding:20px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1a2b4c;background:#ffffff">
<a href="https://${DOMAINE}"><img src="https://${DOMAINE}/logo-apsa-complet.png" width="240" alt="APSA - Actions pour la Promotion de la Santé en Afrique" style="display:block;border:0;max-width:100%;height:auto;margin:0 0 18px"></a>
${p("Bonjour,")}
${p("Merci d'avoir écrit à l'APSA, Actions pour la Promotion de la Santé en Afrique. Votre message est bien reçu. Un membre de notre équipe vous répondra dans les meilleurs délais, en général sous 48 heures.")}
${p(`Découvrez nos actions et nos applications sur ${lienSite}.`)}
${p("Cordialement,<br><strong>L'équipe APSA</strong>")}
<hr style="border:0;border-top:1px solid #d8dfdb;margin:22px 0">
<div lang="en">
${p("Hello,")}
${p("Thank you for writing to APSA, Actions pour la Promotion de la Santé en Afrique (Actions for Health Promotion in Africa). Your message has been received. A member of our team will reply as soon as possible, usually within 48 hours.")}
${p(`Discover our work and our applications at ${lienSite}.`)}
${p("Kind regards,<br><strong>The APSA team</strong>")}
</div>
<hr style="border:0;border-top:1px solid #d8dfdb;margin:22px 0">
<p style="margin:0;font-size:13px;color:#4a5a73"><strong>APSA</strong> - Actions pour la Promotion de la Santé en Afrique<br>
Site web / Website : ${lienSite}<br>E-mail : ${lienMail}</p>
<p style="margin:14px 0 0;font-size:12px;color:#7a879a">Ce message est envoyé automatiquement. / This is an automatic message.</p>
</div></body></html>`;

/* ---------- Construction du message MIME (sans bibliothèque externe) ---------- */
export function base64Utf8(texte) {
  const octets = new TextEncoder().encode(texte);
  let binaire = ""; for (let i = 0; i < octets.length; i += 0x8000) binaire += String.fromCharCode(...octets.subarray(i, i + 0x8000));
  return btoa(binaire);
}
export const plier = b64 => b64.replace(/.{1,76}/g, "$&\r\n");
export const motEncode = t => /^[\x20-\x7e]*$/.test(t) ? t : `=?UTF-8?B?${base64Utf8(t)}?=`;
export const sansSautDeLigne = t => String(t || "").replace(/[\r\n]+\s*/g, " ").trim();

export function construireAccuse({ expediteur, messageId, sujet, maintenant = new Date(), id = crypto.randomUUID() }) {
  const s = sansSautDeLigne(sujet).slice(0, 300);
  const objet = s ? (/^re\s*:/i.test(s) ? s : "Re: " + s) : "Accusé de réception APSA";
  const frontiere = "apsa-" + id.replace(/-/g, "");
  return [
    `From: ${motEncode("APSA - Actions pour la Promotion de la Santé en Afrique")} <${ADRESSE_CONTACT}>`,
    `To: <${expediteur}>`,
    `Subject: ${/^[\x20-\x7e]*$/.test(objet) || /=\?/.test(objet) ? objet : motEncode(objet)}`,
    `Date: ${maintenant.toUTCString().replace("GMT", "+0000")}`,
    `Message-ID: <${id}@${DOMAINE}>`,
    `In-Reply-To: ${sansSautDeLigne(messageId)}`,
    "Auto-Submitted: auto-replied",
    "X-Auto-Response-Suppress: All",
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${frontiere}"`,
    "",
    `--${frontiere}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    plier(base64Utf8(TEXTE)),
    `--${frontiere}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    plier(base64Utf8(HTML)),
    `--${frontiere}--`,
    "",
  ].join("\r\n");
}

async function empreinte(adresse) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("apsa-accuse:" + adresse.trim().toLowerCase()));
  return [...new Uint8Array(h)].map(o => o.toString(16).padStart(2, "0")).join("");
}

/* ---------- Gestionnaire email() du Worker ---------- */
export async function courrielEntrant(message, env) {
  /* 1. Transfert vers la boîte de l'APSA. En cas d'échec, l'erreur remonte : Cloudflare répond « réessayez plus tard »
        au serveur de l'expéditeur, qui renverra le message (et aucun accusé n'est envoyé entre-temps). */
  const destinations = String(env.ADRESSE_RECEPTION || "").split(",").map(a => a.trim()).filter(Boolean);
  if (!destinations.length) throw new Error("Secret ADRESSE_RECEPTION absent : impossible de transférer le message.");
  for (const d of destinations) await message.forward(d);

  /* 2. Accusé de réception. Une erreur ici n'empêche jamais la réception du message. */
  let registre = null;
  const noter = async (resultat, detail = "") => { console.log("accusé e-mail :", resultat, detail); try { await registre?.noter("e-mail", message.from, resultat, detail); } catch { /* rien */ } };
  try { registre = env.ACCUSES.get(env.ACCUSES.idFromName("contact")); } catch (e) { console.error("registre des accusés indisponible :", e.message); }
  const raison = raisonDeNePasRepondre(message.from, message.to, message.headers);
  if (raison) { await noter("non envoyé", raison); return; }
  if (!registre) return;
  let cle;
  try {
    cle = await empreinte(message.from);
    const r = await registre.reserver(cle);
    if (r !== "ok") { await noter("non envoyé", r === "deja" ? "déjà un accusé à cette adresse dans les 24 h" : "plafond horaire atteint"); return; }
  } catch (e) { console.error("registre des accusés indisponible, pas d'accusé :", e.message); return; }
  try {
    const brut = construireAccuse({ expediteur: message.from, messageId: message.headers.get("message-id"), sujet: message.headers.get("subject") });
    await message.reply(new EmailMessage(ADRESSE_CONTACT, message.from, brut));
    await noter("envoyé");
  } catch (e) {
    const refus = [e.code, e.message].filter(Boolean).join(" : ");
    /* Cloudflare refuse parfois de répondre (message jugé « non repliable », limite de réponses…) :
       on envoie alors le même accusé par Brevo, depuis contact@apsasante.com. */
    if (env.BREVO_API_KEY) {
      const sujet = String(message.headers.get("subject") || "").trim();
      const envoi = await envoyerParBrevo(env, message.from, sujet ? (/^re\s*:/i.test(sujet) ? sujet : "Re: " + sujet).slice(0, 200) : SUJET_ACCUSE);
      if (envoi.ok) { await noter("envoyé (Brevo)", "Cloudflare a refusé : " + refus); return; }
      try { await registre.liberer(cle); } catch { /* rien */ }
      await noter("refusé par Cloudflare et Brevo", refus + " | Brevo : " + envoi.detail);
      return;
    }
    try { await registre.liberer(cle); } catch { /* rien */ }
    await noter("refusé par Cloudflare", refus + " (pas de clé Brevo pour l'envoyer autrement)");
  }
}

/* ---------- Accusé pour les formulaires du site ---------- */
export const SUJET_ACCUSE = "Accusé de réception APSA / Acknowledgement of receipt";

/* Envoie l'accusé à la personne qui a rempli un formulaire. Ne lève jamais d'erreur ; renvoie la raison (pour les essais). */
export async function accuserFormulaire(env, adresse) {
  const a = String(adresse || "").trim();
  let registre = null;
  const noter = async (resultat, detail = "") => { console.log("accusé formulaire :", resultat, detail); try { await registre?.noter("formulaire", a, resultat, detail); } catch { /* rien */ } return resultat; };
  try {
    if (!a || !COURRIEL_COMPTE.test(a)) return "pas d'adresse e-mail";
    registre = env.ACCUSES.get(env.ACCUSES.idFromName("contact"));
    const raison = raisonDeNePasRepondre(a, ADRESSE_CONTACT, new Headers({ "message-id": "<formulaire>" }));
    if (raison) return await noter("non envoyé", raison);
    if (!env.BREVO_API_KEY) return await noter("non envoyé", "secret BREVO_API_KEY absent dans Cloudflare");
    const cle = await empreinte(a);
    const r = await registre.reserver(cle);
    if (r !== "ok") return await noter("non envoyé", r === "deja" ? "déjà un accusé à cette adresse dans les 24 h" : "plafond horaire atteint");
    const envoi = await envoyerParBrevo(env, a);
    if (envoi.ok) return await noter("envoyé", "Brevo");
    await registre.liberer(cle);
    return await noter("refusé par Brevo", envoi.detail);
  } catch (e) { return await noter("erreur", e.message); }
}

/* Envoi par l'API de Brevo, avec le détail de l'erreur pour le journal (clé refusée, adresse IP non autorisée, expéditeur non validé…). */
async function envoyerParBrevo(env, a, sujet = SUJET_ACCUSE) {
  try {
    const r = await fetch(env.BREVO_API || "https://api.brevo.com/v3/smtp/email", {
      method: "POST", signal: AbortSignal.timeout(15000),
      headers: { "api-key": String(env.BREVO_API_KEY).trim(), "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ sender: { name: "APSA", email: ADRESSE_CONTACT }, to: [{ email: a }], subject: String(sujet).replace(/[\r\n]+/g, " "), htmlContent: HTML, textContent: TEXTE,
        headers: { "Auto-Submitted": "auto-replied" } }),
    });
    if (r.ok) return { ok: true };
    const t = (await r.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 240);
    return { ok: false, detail: `HTTP ${r.status} ${t}` };
  } catch (e) { return { ok: false, detail: e.message }; }
}
