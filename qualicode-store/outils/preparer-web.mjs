// Prépare le dossier www/ de l'application Android à partir de l'application web QualiCode (racine du dépôt).
// Usage : node outils/preparer-web.mjs [dossier racine de QualiCode]   (par défaut : le dossier parent, ..)
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(process.argv[2] || process.env.QC_SRC || join(ici, '..'));
const www = join(ici, 'www');
const reglage = JSON.parse(readFileSync(join(ici, 'boutique', 'boutique.json'), 'utf8'));

if (!existsSync(join(source, 'index.html')) || !existsSync(join(source, 'js', 'license.js'))) {
  console.error(`Application QualiCode introuvable : ${source}`);
  process.exit(1);
}
if (reglage.paiement !== 'code') {
  console.error('boutique.json : seul le mode "code" est prévu pour QualiCode (vente dans l\'application non branchée).');
  process.exit(1);
}

// Seuls les fichiers de l'application partent dans le paquet : pas les autres applications du dépôt,
// ni les outils du vendeur, ni les tests.
rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest', 'css', 'js', 'assets', 'docs']) {
  if (existsSync(join(source, f))) cpSync(join(source, f), join(www, f), { recursive: true });
}
// Manuels PDF de la version Play (sans prix ni moyen de paiement) : boutique/docs, fabriqués par outils/manuels_boutique.py.
const docsBoutique = join(ici, 'boutique', 'docs');
if (existsSync(docsBoutique)) cpSync(docsBoutique, join(www, 'docs'), { recursive: true });
// Dans l'application Android, les fichiers sont déjà sur le téléphone : pas de service worker (cache hors ligne du site).
writeFileSync(join(www, 'sw.js'), '/* Version Android : rien à mettre en cache, les fichiers sont dans l\'application. */\nself.addEventListener("install", () => self.skipWaiting());\n');
for (const f of ['boutique.js', 'boutique.css']) cpSync(join(ici, 'boutique', f), join(www, f));
writeFileSync(join(www, 'boutique-reglage.js'),
  `window.QC_BOUTIQUE_REGLAGE=${JSON.stringify({ paiement: reglage.paiement, version: reglage.version })};\n`);

const p = join(www, 'index.html');
const ajout = '<link rel="stylesheet" href="boutique.css"><script src="boutique-reglage.js"></script><script src="boutique.js"></script>';
// Version Google Play pour le monde entier : pas de drapeau RDC par défaut (chacun peut choisir le sien dans l'application).
const html = readFileSync(p, 'utf8')
  .replace(/(<meta name="qc-org-drapeau" content=")[^"]*(")/, '$1$2')
  .replace(/<head[^>]*>/i, m => m + ajout);
if (/<meta name="qc-org-drapeau" content="[^"]+"/.test(html)) throw new Error('Le drapeau par défaut est resté dans www/index.html');
writeFileSync(p, html);
console.log(`www/ prêt depuis ${source} : mode de paiement « ${reglage.paiement} ».`);
