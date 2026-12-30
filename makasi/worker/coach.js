/* Makasi : serveur du coach IA (Cloudflare Worker). Pas encore déployé.
   La clé API reste sur le serveur (secret ANTHROPIC_API_KEY), jamais dans l'appli.
   Déploiement : npm install, puis `npx wrangler secret put ANTHROPIC_API_KEY`, puis `npx wrangler deploy`.
   À faire avant la mise en ligne : vérifier l'abonnement Premium de l'appareil et limiter le nombre de questions par jour. */
import Anthropic from "@anthropic-ai/sdk";

const SYSTEME = `Tu es le coach sportif de l'application Makasi (association APSA). Réponds dans la langue de l'utilisateur, en 2 à 5 phrases simples et concrètes.
Tu donnes des conseils généraux d'entraînement, de récupération et d'alimentation équilibrée. Tu ne poses jamais de diagnostic et ne prescris aucun médicament ni complément.
En cas de douleur vive, de malaise, de maladie, de grossesse ou de blessure, conseille de consulter un médecin. Pas de régime extrême, pas d'objectifs de poids chiffrés agressifs.
Si la personne semble avoir un rapport difficile à la nourriture ou à son corps, reste bienveillant, ne donne pas de chiffres de calories et suggère d'en parler à un professionnel.`;

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (req.method !== "POST") return new Response("Makasi coach", { headers: CORS });
    let d;
    try { d = await req.json(); } catch { return json({ erreur: "requete" }, 400); }
    const q = String(d.q || "").slice(0, 800);
    if (!q) return json({ erreur: "question vide" }, 400);
    const p = d.profil || {};
    const contexte = `Profil : objectif ${p.objectif || "?"}, niveau ${p.niveau || "?"}, matériel ${(p.materiel || []).join(", ") || "?"}, ${p.jours || "?"} séances par semaine. Langue : ${d.lang === "en" ? "anglais" : "français"}.`;
    const historique = (Array.isArray(d.historique) ? d.historique : []).slice(-6)
      .filter((m) => m && m.t).map((m) => ({ role: m.moi ? "user" : "assistant", content: String(m.t).slice(0, 800) }));
    while (historique.length && historique[0].role !== "user") historique.shift();

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const r = await client.beta.messages.create({
        model: env.MODELE || "claude-opus-5-6",
        max_tokens: 2000,
        output_config: { effort: "low" },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system: SYSTEME + "\n\n" + contexte,
        messages: [...historique, { role: "user", content: q }],
      });
      if (r.stop_reason === "refusal") return json({ reponse: "" });
      const texte = r.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
      return json({ reponse: texte });
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return json({ erreur: "occupe" }, 429);
      if (e instanceof Anthropic.APIError) return json({ erreur: "api " + e.status }, 502);
      return json({ erreur: "reseau" }, 502);
    }
  },
};
function json(o, s = 200) { return new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", ...CORS } }); }
