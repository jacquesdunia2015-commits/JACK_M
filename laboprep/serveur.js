/* LaboPrép : programme du serveur (appelé par paiement/worker.js pour les adresses /laboprep/api/…).
   Les questions ne sont PAS dans ce dépôt public : l'administrateur dépose le fichier « laboprep-questions.txt »
   dans gestion.html > Documents confidentiels. Ce programme les envoie seulement à un code LP1 valable
   (essai de 14 jours ou abonnement), signé avec la clé privée APSA (secret CLE_PRIVEE_JWK). */
const FICHIER = "laboprep-questions.txt";
const ESSAI_JOURS = 14;
const QUESTIONS_VALIDEES = false;        // passer à true quand Jacques aura relu toutes les questions

const enc = new TextEncoder(), dec = new TextDecoder();
const b64d = x => { x = String(x).replace(/-/g, "+").replace(/_/g, "/"); while (x.length % 4) x += "="; return Uint8Array.from(atob(x), c => c.charCodeAt(0)); };

async function verifierCode(env, code, aujourdhui) {
  const m = /^LP1\.([A-Za-z0-9_-]{10,600})\.([A-Za-z0-9_-]{40,200})$/.exec(String(code || "").replace(/\s+/g, ""));
  if (!m || !env.CLE_PRIVEE_JWK) return null;
  const j = JSON.parse(env.CLE_PRIVEE_JWK), k = j.d ? j : (j.cle || j.privee || j.privateKey);
  const cle = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: k.x, y: k.y }, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  if (!(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, cle, b64d(m[2]), enc.encode(m[1])))) return null;
  let p; try { p = JSON.parse(dec.decode(b64d(m[1]))); } catch (e) { return null; }
  if (!p || p.a !== "laboprep" || !/^\d{4}-\d{2}-\d{2}$/.test(p.d || "") || p.d < aujourdhui) return null;
  return p;
}

export async function routeLaboprep(req, env, quoi, o) {
  const { caisse, rep, signerCode, auj, plus } = o;
  if (!env.CLE_PRIVEE_JWK) return rep({ erreur: "Le service LaboPrép n'est pas encore ouvert." }, 503);
  if (quoi === "essai" && req.method === "POST") {
    const ip = req.headers.get("CF-Connecting-IP") || "?";
    if (await caisse.trop("laboprep-essai|" + ip, 3, 60)) return rep({ erreur: "Trop de demandes d'essai depuis cette connexion. Réessayez dans une heure." }, 429);
    const id = crypto.randomUUID().slice(0, 8);
    return rep({ code: await signerCode(env, "LP1", { a: "laboprep", d: plus(auj(), ESSAI_JOURS - 1), e: 1, i: id }) });
  }
  if (quoi === "questions" && req.method === "POST") {
    const b = await req.json().catch(() => ({}));
    const p = await verifierCode(env, b.code, auj());
    if (!p) return rep({ erreur: "Ce code n'est pas valable ou a expiré. Choisissez une formule dans Abonnement." }, 403);
    const d = await caisse.docLire(FICHIER);
    if (!d) return rep({ erreur: "Les questions ne sont pas encore déposées sur le serveur. Écrivez à contact@apsasante.com." }, 503);
    return new Response(`{"valide":${QUESTIONS_VALIDEES},"questions":${dec.decode(d)}}`, { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" } });
  }
  return rep({ erreur: "Introuvable." }, 404);
}
