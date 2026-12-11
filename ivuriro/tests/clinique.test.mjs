// Lancer : node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ouvrirClinique } from '../lib/clinique.mjs';
import { creerServeur } from '../serveur.mjs';

const tmp = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'clinique-')), 'journal.jsonl');

function cliniquePrete(fichier = tmp()) {
  const c = ouvrirClinique(fichier);
  c.initialiser({ nom: 'Direction', pin: '1234' });
  const admin = c.agentDe(c.connecter('Direction', '1234').jeton);
  for (const [nom, role, service] of [['Aline', 'accueil'], ['Dr Eric', 'soins', 'Consultation'], ['Jean', 'caisse']])
    c.ajouterAgent(admin, { nom, pin: '1111', role, service });
  const ag = nom => c.agentDe(c.connecter(nom, '1111').jeton);
  const presta = nom => c.referentiel().prestations.find(p => p.nom.startsWith(nom)).id;
  return { c, admin, accueil: ag('Aline'), soins: ag('Dr Eric'), caisse: ag('Jean'), presta, fichier };
}

test('parcours complet : accueil → soins → caisse, avec assurance', () => {
  const { c, accueil, soins, caisse, presta } = cliniquePrete();
  const v = c.ouvrirVisite(accueil, { nom: 'Uwase Marie', assurance: 'Mutuelle de santé', numeroAssure: 'MU-77' });
  assert.match(v.id, /^V\d{6}-001$/);
  c.enregistrerActe(soins, v.id, { prestation: presta('Consultation générale') });
  c.enregistrerActe(soins, v.id, { prestation: presta('Goutte'), quantite: 2 });
  const r = c.enregistrerActe(soins, v.id, { prestation: presta('Médicaments'), prix: 2000, detail: 'Coartem' });
  assert.equal(r.total, 5000 + 3000 + 2000);
  assert.equal(r.partAssurance, 9000);  // 90 % Mutuelle
  assert.equal(r.partPatient, 1000);
  assert.deepEqual(r.parcours.map(p => p.service), ['Accueil', 'Consultation', 'Laboratoire', 'Pharmacie']);
  const { recu, visite } = c.encaisser(caisse, v.id, { montant: 1000, mode: 'momo', reference: 'MP123' });
  assert.equal(recu.recu, 1);
  assert.equal(visite.resteAPayer, 0);
  assert.equal(visite.parcours.at(-1).service, 'Caisse');
  c.cloturer(caisse, v.id);
  const t = c.tableauDeBord(v.jour);
  assert.equal(t.encaisse, 1000);
  assert.equal(t.parMode.momo, 1000);
  assert.equal(t.partAssurance, 9000);
  assert.equal(t.alertes.length, 0);
});

test('seule la caisse encaisse : un soignant ne peut pas recevoir d\'argent', () => {
  const { c, accueil, soins, presta } = cliniquePrete();
  const v = c.ouvrirVisite(accueil, { nom: 'Patient A' });
  c.enregistrerActe(soins, v.id, { prestation: presta('Consultation générale') });
  assert.throws(() => c.encaisser(soins, v.id, { montant: 5000, mode: 'especes' }), { code: 403 });
  assert.throws(() => c.encaisser(accueil, v.id, { montant: 5000, mode: 'especes' }), { code: 403 });
  assert.throws(() => c.ouvrirVisite(soins, { nom: 'X' }), { code: 403 });
});

test('la caméra révèle les personnes non enregistrées à l\'accueil', () => {
  const { c, admin, accueil } = cliniquePrete();
  const cle = c.genererCleCamera(admin);
  assert.throws(() => c.passageCamera('mauvaise', { nombre: 1 }), { code: 401 });
  c.passageCamera(cle, { nombre: 3 });
  const v = c.ouvrirVisite(accueil, { nom: 'Seul enregistré' });
  const t = c.tableauDeBord(v.jour);
  assert.equal(t.camera, 3);
  assert.equal(t.visites, 1);
  assert.match(t.alertes[0].message, /2 personne\(s\) non enregistrée\(s\)/);
});

test('clôturer sans paiement complet exige un motif et crée une alerte', () => {
  const { c, accueil, soins, caisse, presta } = cliniquePrete();
  const v = c.ouvrirVisite(accueil, { nom: 'Patient B' });
  c.enregistrerActe(soins, v.id, { prestation: presta('Échographie') });
  assert.throws(() => c.cloturer(caisse, v.id), /doit encore 15000/);
  c.cloturer(caisse, v.id, { motif: 'Indigent, accord direction' });
  const t = c.tableauDeBord(v.jour);
  assert.equal(t.alertes[0].niveau, 'grave');
  assert.match(t.alertes[0].message, /15000 RWF impayés/);
  assert.throws(() => c.enregistrerActe(soins, v.id, { prestation: presta('NFS') }), /clôturée/);
});

test('les annulations sont tracées et visibles ; on ne peut pas annuler l\'acte d\'un collègue', () => {
  const { c, accueil, soins, presta } = cliniquePrete();
  const v = c.ouvrirVisite(accueil, { nom: 'Patient C' });
  const r = c.enregistrerActe(soins, v.id, { prestation: presta('NFS') });
  const idActe = r.actes[0].id;
  assert.throws(() => c.annulerActe(accueil, idActe, { motif: 'erreur' }), { code: 403 });
  assert.throws(() => c.annulerActe(soins, idActe, { motif: '' }), /motif/);
  const apres = c.annulerActe(soins, idActe, { motif: 'Mauvais patient' });
  assert.equal(apres.total, 0);
  assert.match(c.tableauDeBord(v.jour).alertes[0].message, /a annulé « NFS »/);
});

test('contrôles de paiement : pas de trop-perçu, référence MoMo unique', () => {
  const { c, accueil, soins, caisse, presta } = cliniquePrete();
  const a = c.ouvrirVisite(accueil, { nom: 'Patient A2' });
  const b = c.ouvrirVisite(accueil, { nom: 'Patient B2' });
  for (const v of [a, b]) c.enregistrerActe(soins, v.id, { prestation: presta('Consultation générale') });
  assert.throws(() => c.encaisser(caisse, a.id, { montant: 6000, mode: 'especes' }), /supérieur/);
  assert.throws(() => c.encaisser(caisse, a.id, { montant: 5000, mode: 'momo' }), /référence/);
  c.encaisser(caisse, a.id, { montant: 5000, mode: 'momo', reference: 'TX1' });
  assert.throws(() => c.encaisser(caisse, b.id, { montant: 5000, mode: 'momo', reference: 'TX1' }), /déjà servi/);
});

test('le registre survit au redémarrage et détecte toute falsification', () => {
  const { c, accueil, soins, caisse, presta, fichier } = cliniquePrete();
  const v = c.ouvrirVisite(accueil, { nom: 'Patient D' });
  c.enregistrerActe(soins, v.id, { prestation: presta('Consultation générale') });
  c.encaisser(caisse, v.id, { montant: 5000, mode: 'especes' });
  assert.equal(c.journal.verifier().ok, true);

  const c2 = ouvrirClinique(fichier);
  assert.equal(c2.visite(v.id).paye, 5000);

  // Quelqu'un réduit le montant encaissé directement dans le fichier
  const lignes = fs.readFileSync(fichier, 'utf8').split('\n');
  const i = lignes.findIndex(l => l.includes('"paiement.recu"'));
  lignes[i] = lignes[i].replace('"montant":5000', '"montant":500');
  fs.writeFileSync(fichier, lignes.join('\n'));
  const v2 = ouvrirClinique(fichier).journal.verifier();
  assert.equal(v2.ok, false);
  assert.match(v2.anomalies[0], /modifiée/);

  // Ou supprime la dernière ligne (le paiement), même après un redémarrage
  const original = lignes.filter(Boolean);
  original[i] = original[i].replace('"montant":500', '"montant":5000');
  fs.writeFileSync(fichier, original.slice(0, -1).join('\n') + '\n');
  const v3 = ouvrirClinique(fichier).journal.verifier();
  assert.equal(v3.ok, false);
  assert.match(v3.anomalies[0], /supprimées/);
  // Ou une ligne au milieu
  fs.writeFileSync(fichier, original.filter((_, j) => j !== 3).join('\n') + '\n');
  assert.equal(ouvrirClinique(fichier).journal.verifier().ok, false);
});

test('API HTTP : droits, tableau de bord partagé, caméra', async () => {
  const { serveur } = creerServeur({ fichier: tmp() });
  await new Promise(r => serveur.listen(0, r));
  const base = `http://127.0.0.1:${serveur.address().port}`;
  const appel = async (chemin, corps, jeton, entetes = {}) => {
    const r = await fetch(base + chemin, { method: corps ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(jeton ? { Authorization: 'Bearer ' + jeton } : {}), ...entetes }, body: corps && JSON.stringify(corps) });
    return { statut: r.status, corps: await r.json() };
  };
  try {
    assert.equal((await appel('/api/etat')).corps.initialisee, false);
    const { jeton: admin } = (await appel('/api/initialiser', { nom: 'Direction', pin: '1234' })).corps;
    assert.equal((await appel('/api/initialiser', { nom: 'Pirate', pin: '9999' })).statut, 409);
    await appel('/api/agents', { nom: 'Aline', pin: '1111', role: 'accueil' }, admin);
    const { jeton: accueil } = (await appel('/api/connexion', { nom: 'aline', pin: '1111' })).corps;
    assert.equal((await appel('/api/tableau')).statut, 401);
    assert.equal((await appel('/api/tableau', null, accueil)).statut, 200); // tout le monde voit le tableau
    assert.equal((await appel('/api/agents', { nom: 'X', pin: '1111', role: 'caisse' }, accueil)).statut, 403);
    const { cle } = (await appel('/api/camera/cle', {}, admin)).corps;
    assert.equal((await appel('/api/camera/passage', { nombre: 2 }, null, { 'X-Cle-Camera': cle })).statut, 200);
    assert.equal((await appel('/api/camera/passage', { nombre: 2 }, null, { 'X-Cle-Camera': 'faux' })).statut, 401);
    assert.equal((await appel('/api/tableau', null, accueil)).corps.camera, 2);
  } finally { serveur.close(); }
});

test('en ligne : code d\'installation exigé, PIN bloqué après 5 erreurs, sauvegarde', async () => {
  const { serveur } = creerServeur({ fichier: tmp(), codeInstallation: 'K7-PLUME-42' });
  await new Promise(r => serveur.listen(0, r));
  const base = `http://127.0.0.1:${serveur.address().port}`;
  const appel = async (chemin, corps, jeton) => {
    const r = await fetch(base + chemin, { method: corps ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(jeton ? { Authorization: 'Bearer ' + jeton } : {}) }, body: corps && JSON.stringify(corps) });
    return { statut: r.status, corps: await r.json(), entetes: r.headers };
  };
  try {
    const etat = await appel('/api/etat');
    assert.equal(etat.corps.codeRequis, true);
    assert.equal(etat.entetes.get('x-frame-options'), 'DENY');
    assert.equal((await appel('/api/initialiser', { nom: 'Pirate', pin: '9999', code: 'devine' })).statut, 403);
    const { jeton } = (await appel('/api/initialiser', { nom: 'Direction', pin: '1234', code: 'K7-PLUME-42' })).corps;
    assert.ok(jeton);
    assert.equal((await appel('/api/etat')).corps.codeRequis, false);

    for (let i = 0; i < 4; i++) assert.equal((await appel('/api/connexion', { nom: 'Direction', pin: '0000' })).statut, 401);
    assert.equal((await appel('/api/connexion', { nom: 'Direction', pin: '1234' })).statut, 200); // réussite : compteur remis à zéro
    for (let i = 0; i < 5; i++) await appel('/api/connexion', { nom: 'direction', pin: '0000' });
    const bloque = await appel('/api/connexion', { nom: 'Direction', pin: '1234' }); // même le bon PIN est refusé
    assert.equal(bloque.statut, 429);
    assert.match(bloque.corps.erreur, /Trop d'essais/);

    const s = await appel('/api/sauvegarde', null, jeton);
    assert.match(s.corps.nom, /^registre-clinique-\d{4}-\d{2}-\d{2}\.jsonl$/);
    assert.ok(s.corps.contenu.split('\n').filter(Boolean).every(l => JSON.parse(l).hash));
    assert.equal((await appel('/api/sante')).corps.ok, true);
  } finally { serveur.close(); }
});

test('connexion : nom tolérant, blocage d\'une minute qui double ensuite', async () => {
  const { creerRoutes } = await import('../lib/routes.mjs');
  const { c } = cliniquePrete();
  let t = 0;
  const traiter = creerRoutes(c, { maintenant: () => t });
  const essai = (nom, pin) => traiter({ methode: 'POST', chemin: '/api/connexion', corps: { nom, pin }, ip: '1.2.3.4' });

  for (const nom of ['jean', ' JEAN ', 'Jean (caisse)', 'Dr  Éric', 'dr eric (consultation)'])
    assert.equal((await essai(nom, '1111')).statut, 200, nom);
  assert.match((await essai('Jeanne', '1111')).corps.erreur, /Nom inconnu/);

  for (let i = 0; i < 4; i++) await essai('Aline', '0000');
  assert.match((await essai('Aline', '0000')).corps.erreur, /Code PIN incorrect/);
  const bloque = await essai('Aline', '1111');
  assert.equal(bloque.statut, 429);
  assert.match(bloque.corps.erreur, /60 secondes/);
  t += 61e3;                                            // une minute plus tard : ça rouvre
  assert.equal((await essai('Aline', '1111')).statut, 200);

  for (let i = 0; i < 5; i++) await essai('Jean', '0000');
  t += 61e3;
  for (let i = 0; i < 5; i++) await essai('Jean', '0000'); // récidive : l'attente double
  assert.match((await essai('Jean', '1111')).corps.erreur, /2 minutes/);
});

test('l\'appareil reste connecté après un redémarrage, jusqu\'à la déconnexion', () => {
  const { c, admin, fichier } = cliniquePrete();
  const { jeton } = c.connecter('Jean', '1111');
  const apres = ouvrirClinique(fichier);                 // le serveur redémarre
  assert.equal(apres.agentDe(jeton).nom, 'Jean');        // pas besoin de retaper le PIN
  assert.ok(!fs.readFileSync(fichier + '.sessions', 'utf8').includes(jeton)); // jeton jamais écrit en clair
  apres.deconnecter(jeton);
  assert.equal(ouvrirClinique(fichier).agentDe(jeton), null);
  // Un agent désactivé perd l'accès sur tous ses appareils
  const j2 = c.connecter('Aline', '1111').jeton;
  c.modifierAgent(admin, c.referentiel().agents.find(a => a.nom === 'Aline').id, { actif: false });
  assert.equal(ouvrirClinique(fichier).agentDe(j2), null);
});
