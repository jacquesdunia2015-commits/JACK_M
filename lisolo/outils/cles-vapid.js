// Crée les deux clés des notifications (VAPID) pour Lisolo. Usage : node outils/cles-vapid.js
// Copiez la première ligne dans le secret VAPID_PRIVEE et la deuxième dans la variable VAPID_PUBLIQUE (Cloudflare).
// Ne partagez jamais VAPID_PRIVEE.
const { webcrypto } = require("crypto");
(async () => {
  const k = await webcrypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const jwk = await webcrypto.subtle.exportKey("jwk", k.privateKey);
  const brut = new Uint8Array(await webcrypto.subtle.exportKey("raw", k.publicKey));
  console.log("VAPID_PRIVEE = " + JSON.stringify({ kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, d: jwk.d }));
  console.log("VAPID_PUBLIQUE = " + Buffer.from(brut).toString("base64url"));
})();
