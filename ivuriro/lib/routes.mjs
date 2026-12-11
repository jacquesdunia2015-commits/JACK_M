// Routes de l'API, indépendantes du transport : le serveur Node les sert en
// HTTP, la version de démonstration les appelle directement dans le navigateur.
import { ErreurMetier } from './clinique.mjs';
import { jourDe } from './journal.mjs';

// 5 essais par nom d'agent ; 30 par adresse IP, car tous les postes d'une
// clinique sortent souvent sur Internet par la même adresse.
const ESSAIS_MAX = 5, ESSAIS_MAX_IP = 30, BLOCAGE_MS = 60e3, BLOCAGE_MAX_MS = 60 * 60e3;
const maxPour = cle => (cle.startsWith('ip:') ? ESSAIS_MAX_IP : ESSAIS_MAX);

export function creerRoutes(clinique, { codeInstallation = null, maintenant = () => Date.now(), parIp = true } = {}) {
  const routes = [];
  // Freine qui essaie de deviner un code PIN : 5 échecs → 1 minute de blocage.
  // Chaque nouveau blocage double l'attente (2, 4, 8… jusqu'à 60 minutes) : une
  // faute de frappe ne coûte qu'une minute, deviner un PIN devient très lent.
  const echecs = new Map();
  function verifierBlocage(...cles) {
    for (const c of cles) {
      const e = echecs.get(c);
      if (e?.jusqua > maintenant()) {
        const sec = Math.ceil((e.jusqua - maintenant()) / 1000);
        throw sec < 90
          ? new ErreurMetier('Trop d\'essais incorrects : réessayez dans {n} secondes', 429, { n: sec })
          : new ErreurMetier('Trop d\'essais incorrects : réessayez dans {n} minutes', 429, { n: Math.ceil(sec / 60) });
      }
    }
  }
  function noterEchec(...cles) {
    for (const c of cles) {
      const e = echecs.get(c) || { n: 0, jusqua: 0, blocages: 0 };
      if (e.jusqua && e.jusqua <= maintenant()) { e.n = 0; e.jusqua = 0; }
      e.n += 1;
      if (e.n >= maxPour(c)) {
        e.jusqua = maintenant() + Math.min(BLOCAGE_MS * 2 ** e.blocages, BLOCAGE_MAX_MS);
        e.blocages += 1;
      }
      echecs.set(c, e);
    }
    if (echecs.size > 10000) echecs.clear(); // borne la mémoire
  }
  function avecFrein(cles, fn) {
    verifierBlocage(...cles);
    try { const r = fn(); cles.forEach(c => echecs.delete(c)); return r; }
    catch (err) {
      if (err.code === 401 || err.code === 403) {
        noterEchec(...cles);
        const reste = Math.min(...cles.map(c => maxPour(c) - (echecs.get(c)?.n || 0)));
        if (reste > 0 && reste < ESSAIS_MAX - 1) {
          err.message += ` (encore ${reste} essai${reste > 1 ? 's' : ''})`;
          err.essais = reste;
        }
      }
      throw err;
    }
  }
  const route = (methode, motif, fn) => routes.push({ methode, re: new RegExp('^' + motif.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn });
  const jour = q => (/^\d{4}-\d{2}-\d{2}$/.test(q.get('jour') || '') ? q.get('jour') : jourDe(new Date().toISOString()));

  route('GET', '/api/sante', () => ({ ok: true }));
  route('GET', '/api/etat', () => ({ initialisee: clinique.estInitialisee(), codeRequis: !!codeInstallation && !clinique.estInitialisee() }));
  route('POST', '/api/initialiser', ({ corps, ip }) => avecFrein(['ip:' + ip], () => {
    // En ligne, seul celui qui connaît le code d'installation crée le compte de la direction
    if (codeInstallation && String(corps.code ?? '').trim() !== codeInstallation)
      throw new ErreurMetier('Code d\'installation incorrect', 403);
    clinique.initialiser(corps);
    return clinique.connecter(corps.nom, corps.pin);
  }));
  route('POST', '/api/connexion', ({ corps, ip }) =>
    avecFrein(['nom:' + String(corps.nom ?? '').trim().toLowerCase(), ...(parIp ? ['ip:' + ip] : [])], () => clinique.connecter(corps.nom, corps.pin)));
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
  route('GET', '/api/sauvegarde', ({ agent }) => {
    clinique.exiger(agent);
    return { nom: `registre-clinique-${jour(new URLSearchParams())}.jsonl`, contenu: clinique.journal.brut() };
  });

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
  return async function traiter({ methode, chemin, query = new URLSearchParams(), entetes = {}, corps = {}, jeton, ip = 'local' }) {
    const agent = jeton ? clinique.agentDe(jeton) : null;
    for (const r of routes) {
      const m = methode === r.methode && chemin.match(r.re);
      if (!m) continue;
      try {
        return { statut: 200, corps: await r.fn({ agent, jeton, corps, entetes, ip, p: m.groups || {}, q: query }) };
      } catch (err) {
        const code = err instanceof ErreurMetier ? err.code : 500;
        if (code === 500) console.error(err);
        if (code === 500) return { statut: 500, corps: { erreur: 'Erreur interne', cle: 'Erreur interne' } };
        return { statut: code, corps: { erreur: err.message, cle: err.cle, params: err.params, essais: err.essais } };
      }
    }
    return { statut: 404, corps: { erreur: 'Adresse inconnue', cle: 'Adresse inconnue' } };
  };
}
