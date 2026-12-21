// Prépare le dossier www/ de l'application Android à partir de l'application web Kibo.
// Usage : node outils/preparer-web.mjs [dossier kibo/app]
// Par défaut : ../kibo-src/kibo/app (copie de la branche site-apsasante faite par GitHub Actions).
import { cpSync, rmSync, readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(process.argv[2] || process.env.KIBO_SRC || join(ici, '..', 'kibo-src', 'kibo', 'app'));
const www = join(ici, 'www');
const reglage = JSON.parse(readFileSync(join(ici, 'boutique', 'boutique.json'), 'utf8'));

if (!existsSync(join(source, 'index.html'))) {
  console.error(`Application web introuvable : ${source}/index.html`);
  process.exit(1);
}
if (!['code', 'play', 'les-deux'].includes(reglage.paiement)) {
  console.error('boutique.json : "paiement" doit valoir "code", "play" ou "les-deux".');
  process.exit(1);
}

rmSync(www, { recursive: true, force: true });
cpSync(source, www, { recursive: true });
for (const f of ['boutique.js', 'boutique.css']) cpSync(join(ici, 'boutique', f), join(www, f));
writeFileSync(join(www, 'boutique-reglage.js'),
  `window.KIBO_BOUTIQUE=${JSON.stringify({ paiement: reglage.paiement, version: reglage.version })};\n`);

const ajout = '<link rel="stylesheet" href="boutique.css"><script src="boutique-reglage.js"></script><script src="boutique.js"></script>';
let n = 0;
for (const f of readdirSync(www).filter(f => f.endsWith('.html'))) {
  const p = join(www, f);
  const h = readFileSync(p, 'utf8');
  if (!/<head[^>]*>/i.test(h)) continue;
  writeFileSync(p, h.replace(/<head[^>]*>/i, m => m + ajout));
  n++;
}
console.log(`www/ prêt depuis ${source} : mode de paiement « ${reglage.paiement} », ${n} pages HTML complétées.`);
