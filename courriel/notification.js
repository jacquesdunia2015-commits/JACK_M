/* Avis par e-mail : chaque formulaire envoyé sur apsasante.com (adhésion, partenariat, message, annuaire, contact Kibo)
 * arrive aussi dans la boîte de réception de l'APSA, en plus d'être gardé dans la page de gestion.
 *
 * Envoi par Cloudflare (liaison « send_email » NOTIFICATION, voir wrangler.jsonc), depuis formulaires@apsasante.com,
 * vers les adresses du secret ADRESSE_RECEPTION (déjà utilisé pour contact@apsasante.com ; jamais écrites dans ce dépôt public).
 * Cloudflare n'envoie qu'aux adresses « Vérifiées » dans Email Routing > Adresses de destination.
 * L'en-tête Reply-To porte l'adresse de la personne : « Répondre » dans la messagerie lui écrit directement.
 *
 * Un avis qui échoue n'empêche jamais l'enregistrement du formulaire (la demande reste dans gestion.html). */
import { EmailMessage } from "cloudflare:email";
import { DOMAINE, base64Utf8, plier, motEncode, sansSautDeLigne } from "./accuse.js";

export const EXPEDITEUR_AVIS = "formulaires@" + DOMAINE;
const COURRIEL_VALIDE = /^[^\s@<>"(),;:]{1,64}@[^\s@<>"(),;:]+\.[A-Za-z]{2,}$/;
const echapper = t => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* Construit le message MIME (texte + HTML). lignes : [[libellé, valeur], …] ; texte : le message libre de la personne. */
export function construireAvis({ destinataire, sujet, titre, lignes = [], texte = "", repondreA = "", piedDePage = "", maintenant = new Date(), id = crypto.randomUUID() }) {
  const rep = COURRIEL_VALIDE.test(String(repondreA || "").trim()) ? String(repondreA).trim() : "";
  const L = lignes.filter(l => l && String(l[1] ?? "").trim()).map(([k, v]) => [sansSautDeLigne(k), String(v).trim()]);
  const conseil = rep
    ? `Pour répondre, appuyez sur « Répondre » : votre réponse ira directement à ${rep}.`
    : "Cette personne n'a pas laissé d'adresse e-mail : répondez-lui par téléphone ou WhatsApp.";
  const lien = `https://${DOMAINE}/gestion.html`;
  const texteBrut = [
    titre, "",
    ...L.map(([k, v]) => `${k} : ${v}`),
    ...(texte ? ["", "Message :", texte] : []),
    "", "----------------------------------------",
    conseil,
    piedDePage || `Toutes les demandes : ${lien}`,
    "", `Avis envoyé automatiquement par le site ${DOMAINE}.`, "",
  ].join("\n");
  const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f6f5">
<div style="max-width:640px;margin:0 auto;padding:20px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1a2b4c;background:#ffffff">
<a href="https://${DOMAINE}"><img src="https://${DOMAINE}/logo-apsa-complet.png" width="220" alt="APSA - Actions pour la Promotion de la Santé en Afrique" style="display:block;border:0;max-width:100%;height:auto;margin:0 0 16px"></a>
<h1 style="font-size:20px;margin:0 0 14px;color:#1f7a3a">${echapper(titre)}</h1>
<table role="presentation" style="border-collapse:collapse;width:100%;margin:0 0 14px">${L.map(([k, v]) =>
    `<tr><td style="padding:6px 10px 6px 0;vertical-align:top;color:#4a5a73;white-space:nowrap"><strong>${echapper(k)}</strong></td><td style="padding:6px 0;vertical-align:top">${echapper(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>
${texte ? `<div style="margin:0 0 14px;padding:12px 14px;background:#f4f6f5;border-left:4px solid #1f7a3a;white-space:pre-wrap">${echapper(texte)}</div>` : ""}
<hr style="border:0;border-top:1px solid #d8dfdb;margin:18px 0">
<p style="margin:0 0 8px">${echapper(conseil)}</p>
<p style="margin:0 0 8px">${piedDePage ? echapper(piedDePage) : `Toutes les demandes : <a href="${lien}" style="color:#1f7a3a">${DOMAINE}/gestion.html</a>`}</p>
<p style="margin:14px 0 0;font-size:12px;color:#7a879a">Avis envoyé automatiquement par le site <a href="https://${DOMAINE}" style="color:#7a879a">${DOMAINE}</a>.</p>
</div></body></html>`;
  const s = sansSautDeLigne(sujet).slice(0, 200), frontiere = "apsa-" + id.replace(/-/g, "");
  return [
    `From: ${motEncode("Site APSA (formulaires)")} <${EXPEDITEUR_AVIS}>`,
    `To: <${destinataire}>`,
    ...(rep ? [`Reply-To: <${rep}>`] : []),
    `Subject: ${motEncode(s)}`,
    `Date: ${maintenant.toUTCString().replace("GMT", "+0000")}`,
    `Message-ID: <${id}@${DOMAINE}>`,
    "Auto-Submitted: auto-generated",
    "X-Auto-Response-Suppress: All",
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${frontiere}"`,
    "",
    `--${frontiere}`, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "",
    plier(base64Utf8(texteBrut)),
    `--${frontiere}`, "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "",
    plier(base64Utf8(html)),
    `--${frontiere}--`, "",
  ].join("\r\n");
}

/* Envoie l'avis à chaque adresse de ADRESSE_RECEPTION. Ne lève jamais d'erreur ; renvoie true si au moins un envoi a réussi.
   caisse : objet Caisse, pour le plafond général (au plus 120 avis par heure, protection en cas d'envoi massif). */
export async function envoyerAvis(env, caisse, avis) {
  try {
    const destinations = String(env.ADRESSE_RECEPTION || "").split(",").map(a => a.trim()).filter(a => COURRIEL_VALIDE.test(a));
    if (!env.NOTIFICATION || !destinations.length) { console.log("avis non envoyé : liaison NOTIFICATION ou secret ADRESSE_RECEPTION absent"); return false; }
    if (caisse && await caisse.trop("avis-mail", 120, 60)) { console.log("avis non envoyé : plafond horaire atteint"); return false; }
    let ok = false;
    for (const d of destinations) {
      try { await env.NOTIFICATION.send(new EmailMessage(EXPEDITEUR_AVIS, d, construireAvis({ ...avis, destinataire: d }))); ok = true; }
      catch (e) { console.error("avis refusé par Cloudflare :", e.message); }
    }
    return ok;
  } catch (e) { console.error("avis par e-mail :", e.message); return false; }
}
