// Routes de l'API, indépendantes du transport : le serveur Node les sert en
// HTTP, la version de démonstration les appelle directement dans le navigateur.
import { ErreurMetier } from './clinique.mjs';
import { jourDe } from './journal.mjs';

export function creerRoutes(clinique) {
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
  route('POST', '/api/camera/passage', ({ entetes, corps }) => (clinique.passageCamera(entetes['x-cle-camera'], corps), { ok: true }));

  route('GET', '/api/export.csv', ({ agent, q }) => {
    clinique.exiger(agent);
    const lignes = [['Visite', 'Patient', 'Assurance', 'Total prestations', 'Part assurance', 'Part patient', 'Payé', 'Reste', 'Parcours', 'Clôture']];
    for (const v of clinique.visitesDuJour(jour(q)))
      lignes.push([v.id, v.nom, v.assurance, v.total, v.partAssurance, v.partPatient, v.paye, v.resteAPayer, v.parcours.map(x => x.service).join(' > '), v.cloture ? (v.cloture.motif || 'oui') : '']);
    return { csv: lignes.map(l => l.map(c => `"${String(c).replaceAll('"', '""')}"`).join(';')).join('\r\n') };
  });


  /** Traite une requête et renvoie { statut, corps }. */
  return async function traiter({ methode, chemin, query = new URLSearchParams(), entetes = {}, corps = {}, jeton }) {
    const agent = jeton ? clinique.agentDe(jeton) : null;
    for (const r of routes) {
      const m = methode === r.methode && chemin.match(r.re);
      if (!m) continue;
      try {
        return { statut: 200, corps: await r.fn({ agent, jeton, corps, entetes, p: m.groups || {}, q: query }) };
      } catch (err) {
        const code = err instanceof ErreurMetier ? err.code : 500;
        if (code === 500) console.error(err);
        return { statut: code, corps: { erreur: code === 500 ? 'Erreur interne' : err.message } };
      }
    }
    return { statut: 404, corps: { erreur: 'Adresse inconnue' } };
  };
}
