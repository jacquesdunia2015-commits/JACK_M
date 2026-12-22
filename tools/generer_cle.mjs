#!/usr/bin/env node
// Générateur de clés de licence QualiCode (format QC2) — outil du VENDEUR.
//
// Ce fichier ne contient AUCUN secret : il signe avec le fichier de clé
// privée du vendeur, que vous lui indiquez. Sans ce fichier, il ne peut rien
// faire. Le plus simple reste la page tools/vendeur.html (aucune commande).
//
// Usage :
//   node tools/generer_cle.mjs <formule> [licencié] --cle CHEMIN [--appareil K7QP-3M2X] [--debut AAAA-MM-JJ]
//
//   Le chemin de la clé peut aussi venir de la variable QC_CLE_PRIVEE.
//   Formules : day (1 jour), week (7), month (31), year (366), life (à vie).
//
// Exemples :
//   node tools/generer_cle.mjs month "marie@exemple.com" --cle ~/CLE-PRIVEE-VENDEUR-QUALICODE.json
//   node tools/generer_cle.mjs year "Université de Parakou" --appareil K7QP-3M2X --debut 2028-09-01
//
// Option --expire AAAA-MM-JJ : date d'expiration exacte (au lieu de --debut).
// Option --json : n'affiche que {"cle":…,"expire":…} (utilisé par gestion_clients.py).

import { readFileSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";

export const DUREES = { day: 1, week: 7, month: 31, year: 366, life: 36500 };

const b64u = buf => Buffer.from(buf).toString("base64url");

/** Lit le fichier de clé privée (format de tools/vendeur.html, ou JWK seule). */
export function lireClePrivee(texte) {
  let obj = JSON.parse(String(texte).replace(/^\uFEFF/, "").trim());
  if (obj && obj.kty === "EC" && obj.d) obj = { format: "qualicode-cle-vendeur", privee: obj };
  if (!obj || obj.format !== "qualicode-cle-vendeur" || !obj.privee?.d)
    throw new Error("Ce fichier n'est pas la clé privée du vendeur QualiCode.");
  return obj;
}

export async function importerClePrivee(obj) {
  const { kty, crv, x, y, d } = obj.privee;
  return crypto.subtle.importKey("jwk", { kty, crv, x, y, d }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
}

export async function signer(clePrivee, plan, exp, licencie = "", appareil = "") {
  const corps = b64u(Buffer.from(`${plan}|${exp}|${licencie}|${appareil}`, "utf8"));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, clePrivee, new TextEncoder().encode(corps));
  return `QC2.${corps}.${b64u(sig)}`;
}

export function expiration(plan, debutIso) {
  const d = new Date((debutIso || new Date().toISOString().slice(0, 10)) + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + DUREES[plan]);
  return d.toISOString().slice(0, 10);
}

async function main() {
  const args = process.argv.slice(2);
  const opt = n => { const i = args.indexOf(n); if (i < 0) return ""; const v = args[i + 1] || ""; args.splice(i, 2); return v; };
  const json = args.includes("--json"); if (json) args.splice(args.indexOf("--json"), 1);
  const chemin = opt("--cle") || process.env.QC_CLE_PRIVEE || "";
  const appareil = opt("--appareil").toUpperCase();
  const debut = opt("--debut");
  const expireForcee = opt("--expire");
  const [plan, licencie = ""] = args;
  if (!DUREES[plan] || !chemin) {
    console.error("Usage : node tools/generer_cle.mjs <day|week|month|year|life> [licencié] --cle CLE-PRIVEE-VENDEUR-QUALICODE.json [--appareil CODE] [--debut AAAA-MM-JJ]");
    process.exit(2);
  }
  if (debut && !/^\d{4}-\d{2}-\d{2}$/.test(debut)) { console.error("--debut doit être au format AAAA-MM-JJ"); process.exit(2); }
  const cle = await importerClePrivee(lireClePrivee(readFileSync(chemin, "utf8")));
  if (expireForcee && !/^\d{4}-\d{2}-\d{2}$/.test(expireForcee)) { console.error("--expire doit être au format AAAA-MM-JJ"); process.exit(2); }
  const exp = expireForcee || expiration(plan, debut);
  const lic = await signer(cle, plan, exp, licencie, appareil);
  if (json) { console.log(JSON.stringify({ cle: lic, expire: exp })); return; }
  console.log(`Formule   : ${plan}`);
  console.log(`Expire le : ${exp}`);
  console.log(`Licencié  : ${licencie || "(non renseigné)"}`);
  console.log(`Appareil  : ${appareil || "(tous les appareils)"}`);
  console.log(`\nClé à envoyer au client :\n${lic}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error("Erreur :", e.message); process.exit(1); });
