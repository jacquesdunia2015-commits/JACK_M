// Chaque texte de l'interface et chaque message du serveur doit exister en anglais et en kinyarwanda.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DICOS, remplir } from '../public/i18n.js';
import { ROLES, MODES } from '../lib/clinique.mjs';

const lire = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
// Chaînes JS entre apostrophes ou guillemets, avec échappements
const CHAINE = String.raw`'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"`;
const deco = m => (m[1] ?? m[2]).replace(/\\(.)/g, '$1');
const toutes = (texte, avant) => [...texte.matchAll(new RegExp(avant + '(?:' + CHAINE + ')', 'g'))].map(deco);

function clesUtilisees() {
  const cles = new Set([...Object.values(ROLES), ...Object.values(MODES)]);
  for (const f of ['public/app.js', 'public/camera.js', 'demo.html'])
    toutes(lire(f), String.raw`\bt\(\s*`).forEach(c => cles.add(c));
  for (const f of ['public/index.html', 'public/camera.html', 'demo.html'])
    for (const m of lire(f).matchAll(/data-t(?:-title|-placeholder)?="([^"]+)"/g)) cles.add(m[1].replace(/&#39;/g, "'"));
  const serveur = ['lib/clinique.mjs', 'lib/routes.mjs', 'lib/journal.mjs', 'serveur.mjs'].map(lire).join('\n');
  toutes(serveur, String.raw`\b(?:refus|new ErreurMetier|noter)\(\s*`).forEach(c => cles.add(c));
  toutes(serveur, String.raw`\balerte\('\w+', (?:null|v), `).forEach(c => cles.add(c));
  toutes(serveur, String.raw`(?:erreur|cle): `).forEach(c => cles.add(c));
  return cles;
}

test('toutes les phrases sont traduites en anglais et en kinyarwanda', () => {
  const cles = clesUtilisees();
  assert.ok(cles.size > 200, `trop peu de phrases trouvées (${cles.size})`);
  for (const [langue, dico] of Object.entries(DICOS)) {
    const manquantes = [...cles].filter(c => !(c in dico));
    assert.deepEqual(manquantes, [], `manquent en ${langue}`);
  }
});

test('les traductions gardent les mêmes {repères}', () => {
  const reperes = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
  for (const [langue, dico] of Object.entries(DICOS))
    for (const [fr, tr] of Object.entries(dico)) assert.equal(reperes(tr), reperes(fr), `${langue} : « ${fr} »`);
  assert.equal(remplir('Doit {montant}', { montant: '5 000 RWF' }), 'Doit 5 000 RWF');
});
