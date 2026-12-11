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
import { jourDe } from './lib/journal.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ICI, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json' };

export function creerServeur({ fichier = path.join(ICI, 'donnees', 'journal.jsonl') } = {}) {
  const abonnes = new Set();
  const clinique = ouvrirClinique(fichier, {
    // À chaque opération, tous les écrans ouverts se mettent à jour
    apresAjout: ev => { for (const r of abonnes) r.write(`data: ${ev.type}\n\n`); },
  });

  const routes = [];
  const route = (methode, motif, fn) => routes.push({ methode, re: new RegExp('^' + motif.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn });
  const jour = q => (/^\d{4}-\d{2}-\d{2}$/.test(q.get('jour') || '') ? q.get('jour') : jourDe(new Date().toISOString()));

  route('GET', '/api/etat', () => ({ initialisee: clinique.estInitialisee() }));
  route('POST', '/api/initialiser', ({ corps }) => {
    clinique.initialiser(corps);
    return clinique.connecter(corps.nom, corps.pin);
  });
  route('POST', '/api/connexion', ({ corps }) => clinique.connecter(corps.nom, corps.pin));
  route('POST', '/api/deconnexion', ({ jeton }) => (clinique.deconnecter(jeton), { ok: true }));
  route('GET', '/api/moi', ({ agent }) => (clinique.exiger(agent, 'accueil', 'soins', 'caisse'), clinique.public(agent)));
  route('GET', '/api/referentiel', ({ agent }) => (clinique.exiger(agent, 'accueil', 'soins', 'caisse'), clinique.referentiel()));

  route('GET', '/api/visites', ({ agent, q }) => (clinique.exiger(agent, 'accueil', 'soins', 'caisse'), clinique.visitesDuJour(jour(q)).map(({ actes, paiements, ...r }) => r)));
  route('POST', '/api/visites', ({ agent, corps }) => clinique.ouvrirVisite(agent, corps));
  route('GET', '/api/visites/:id', ({ agent, p }) => (clinique.exiger(agent, 'accueil', 'soins', 'caisse'), clinique.visite(p.id)));
  route('POST', '/api/visites/:id/actes', ({ agent, p, corps }) => clinique.enregistrerActe(agent, p.id, corps));
  route('POST', '/api/actes/:id/annuler', ({ agent, p, corps }) => clinique.annulerActe(agent, p.id, corps));
  route('POST', '/api/visites/:id/paiements', ({ agent, p, corps }) => clinique.encaisser(agent, p.id, corps));
  route('POST', '/api/visites/:id/cloturer', ({ agent, p, corps }) => clinique.cloturer(agent, p.id, corps));
  route('GET', '/api/recus/:id', ({ agent, p }) => (clinique.exiger(agent, 'accueil', 'soins', 'caisse'), clinique.recu(p.id)));

  // Le tableau de bord est visible par TOUS les agents connectés
  route('GET', '/api/tableau', ({ agent, q }) => (clinique.exiger(agent, 'accueil', 'soins', 'caisse'), clinique.tableauDeBord(jour(q))));

  route('POST', '/api/agents', ({ agent, corps }) => clinique.ajouterAgent(agent, corps));
  route('POST', '/api/agents/:id', ({ agent, p, corps }) => clinique.modifierAgent(agent, p.id, corps));
  route('POST', '/api/prestations', ({ agent, corps }) => clinique.ajouterPrestation(agent, corps));
  route('POST', '/api/prestations/:id', ({ agent, p, corps }) => clinique.modifierPrestation(agent, p.id, corps));
  route('POST', '/api/assurances', ({ agent, corps }) => (clinique.definirAssurance(agent, corps), { ok: true }));
  route('POST', '/api/camera/cle', ({ agent }) => ({ cle: clinique.genererCleCamera(agent) }));
  route('GET', '/api/integrite', ({ agent }) => (clinique.exiger(agent), clinique.journal.verifier()));

  // Appelé par la caméra (page « caméra » ou caméra IP) à chaque entrée
  route('POST', '/api/camera/passage', ({ req, corps }) => (clinique.passageCamera(req.headers['x-cle-camera'], corps), { ok: true }));

  route('GET', '/api/export.csv', ({ agent, q }) => {
    clinique.exiger(agent);
    const lignes = [['Visite', 'Patient', 'Assurance', 'Total prestations', 'Part assurance', 'Part patient', 'Payé', 'Reste', 'Parcours', 'Clôture']];
    for (const v of clinique.visitesDuJour(jour(q)))
      lignes.push([v.id, v.nom, v.assurance, v.total, v.partAssurance, v.partPatient, v.paye, v.resteAPayer, v.parcours.map(x => x.service).join(' > '), v.cloture ? (v.cloture.motif || 'oui') : '']);
    return { csv: lignes.map(l => l.map(c => `"${String(c).replaceAll('"', '""')}"`).join(';')).join('\r\n') };
  });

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

  const serveur = http.createServer(async (req, res) => {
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

    for (const r of routes) {
      const m = req.method === r.methode && url.pathname.match(r.re);
      if (!m) continue;
      try {
        const corps = req.method === 'POST' ? await lireCorps(req) : {};
        const resultat = await r.fn({ req, agent, jeton, corps, p: m.groups || {}, q: url.searchParams });
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(JSON.stringify(resultat));
      } catch (err) {
        const code = err instanceof ErreurMetier ? err.code : 500;
        if (code === 500) console.error(err);
        res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(JSON.stringify({ erreur: code === 500 ? 'Erreur interne du serveur' : err.message }));
      }
    }
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ erreur: 'Adresse inconnue' }));
  });
  return { serveur, clinique };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 8080;
  const { serveur } = creerServeur();
  serveur.listen(port, () => {
    console.log(`Clinique : http://localhost:${port}`);
    console.log('Les autres postes du réseau se connectent avec l\'adresse IP de cet ordinateur.');
  });
}
