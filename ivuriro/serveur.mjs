// Serveur de la clinique : un seul ordinateur le fait tourner, tous les
// postes (accueil, soins, caisse, direction) s'y connectent par le navigateur.
// Aucune installation : Node.js 18 ou plus suffit.
//   node serveur.mjs            → http://localhost:8080
//   PORT=3000 node serveur.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ouvrirClinique, ErreurMetier } from './lib/clinique.mjs';
import { creerRoutes } from './lib/routes.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ICI, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json' };

// Réglages par variables d'environnement (hébergement en ligne) :
//   CLINIQUE_DONNEES            dossier du registre (un disque permanent)
//   CLINIQUE_CODE_INSTALLATION  code exigé pour créer le compte de la direction
const DOSSIER = process.env.CLINIQUE_DONNEES || path.join(ICI, 'donnees');

export function creerServeur({
  fichier = path.join(DOSSIER, 'journal.jsonl'),
  codeInstallation = process.env.CLINIQUE_CODE_INSTALLATION || null,
} = {}) {
  const abonnes = new Set();
  const clinique = ouvrirClinique(fichier, {
    // À chaque opération, tous les écrans ouverts se mettent à jour
    apresAjout: ev => { for (const r of abonnes) r.write(`data: ${ev.type}\n\n`); },
  });

  const traiter = creerRoutes(clinique, { codeInstallation });

  async function lireCorps(req) {
    let s = '';
    for await (const morceau of req) { s += morceau; if (s.length > 1e6) throw new ErreurMetier('Requête trop volumineuse', 413); }
    if (!s) return {};
    try { return JSON.parse(s); } catch { throw new ErreurMetier('JSON invalide'); }
  }

  function servirFichier(res, chemin) {
    const f = path.normalize(path.join(PUBLIC, chemin === '/' ? 'index.html' : chemin));
    if (!f.startsWith(PUBLIC) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('Introuvable'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(f).pipe(res);
  }

  // Derrière l'hébergeur, l'adresse du visiteur arrive dans X-Forwarded-For
  const ipDe = req => (process.env.RENDER && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress || '?';

  const serveur = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    const url = new URL(req.url, 'http://local');
    const jeton = (req.headers.authorization || '').replace(/^Bearer /, '') || url.searchParams.get('jeton');
    const agent = jeton ? clinique.agentDe(jeton) : null;

    if (url.pathname === '/api/flux') {
      if (!agent) { res.writeHead(401); return res.end(); }
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      res.write(': ok\n\n');
      abonnes.add(res);
      const ping = setInterval(() => res.write(': ping\n\n'), 25000);
      req.on('close', () => { clearInterval(ping); abonnes.delete(res); });
      return;
    }
    if (!url.pathname.startsWith('/api/')) return servirFichier(res, url.pathname);

    let corps = {};
    try { if (req.method === 'POST') corps = await lireCorps(req); }
    catch (err) { res.writeHead(err.code || 400, { 'Content-Type': 'application/json; charset=utf-8' }); return res.end(JSON.stringify({ erreur: err.message, cle: err.cle, params: err.params })); }
    const r = await traiter({ methode: req.method, chemin: url.pathname, query: url.searchParams, entetes: req.headers, corps, jeton, ip: ipDe(req) });
    res.writeHead(r.statut, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(r.corps));
  });
  return { serveur, clinique };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 8080;
  const { serveur } = creerServeur();
  serveur.listen(port, () => {
    console.log(`Clinique : http://localhost:${port} — registre : ${DOSSIER}`);
    if (!process.env.CLINIQUE_CODE_INSTALLATION && process.env.RENDER)
      console.warn('ATTENTION : CLINIQUE_CODE_INSTALLATION n\'est pas défini : n\'importe qui peut créer le compte de la direction.');
    console.log('Les autres postes du réseau se connectent avec l\'adresse IP de cet ordinateur.');
  });
}
