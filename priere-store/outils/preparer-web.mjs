// Prépare le dossier www/ des applications Android et iOS à partir de l'application web (priere/app).
// Usage : node outils/preparer-web.mjs [dossier priere/app]
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ici = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(process.argv[2] || process.env.PRIERE_SRC || join(ici, '..', 'priere-src', 'priere', 'app'));
const www = join(ici, 'www');
if (!existsSync(join(source, 'index.html'))) { console.error(`Application web introuvable : ${source}/index.html`); process.exit(1); }
rmSync(www, { recursive: true, force: true });
cpSync(source, www, { recursive: true });
rmSync(join(www, 'sw.js'), { force: true });                       // pas de service worker dans l'application installée
cpSync(join(ici, 'boutique', 'natif.js'), join(www, 'natif.js'));
const p = join(www, 'index.html');
let h = readFileSync(p, 'utf8').replace('<script src="app.js"></script>', '<script src="natif.js"></script>\n<script src="app.js"></script>');
// La confidentialité est sur le site (le dossier priere/ n'est pas dans l'application).
writeFileSync(p, h);
let a = readFileSync(join(www, 'app.js'), 'utf8').replace(/href="\.\.\/confidentialite\.html"/g, 'href="https://apsasante.com/priere/confidentialite.html" target="_blank" rel="noopener"');
writeFileSync(join(www, 'app.js'), a);
console.log(`www/ prêt depuis ${source}`);
