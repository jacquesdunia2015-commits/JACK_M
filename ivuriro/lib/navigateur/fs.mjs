// Remplaçant de node:fs pour la démonstration : les « fichiers » sont gardés
// dans le stockage du navigateur (ou en mémoire si celui-ci est bloqué).
const memoire = new Map();
let stockage = null;
try { localStorage.setItem('clinique.test', '1'); localStorage.removeItem('clinique.test'); stockage = localStorage; } catch {}
export const persistant = !!stockage;
const cle = f => 'clinique.demo:' + f;
const lire = f => (stockage ? stockage.getItem(cle(f)) : memoire.get(f) ?? null);
const ecrire = (f, s) => (stockage ? stockage.setItem(cle(f), s) : memoire.set(f, s));
export function effacerTout() {
  if (stockage) Object.keys(stockage).filter(k => k.startsWith('clinique.demo:')).forEach(k => stockage.removeItem(k));
  memoire.clear();
}
export default {
  existsSync: f => lire(f) !== null,
  readFileSync: f => lire(f) ?? '',
  writeFileSync: (f, s) => ecrire(f, s),
  appendFileSync: (f, s) => ecrire(f, (lire(f) ?? '') + s),
  mkdirSync: () => {},
};
