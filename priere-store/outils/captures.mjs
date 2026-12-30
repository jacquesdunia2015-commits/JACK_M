// Captures d'écran des fiches boutiques. Usage : node captures.mjs <adresse de l'application> <dossier>
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [url, dossier] = process.argv.slice(2);
const appareils = { 'google-play-1080x1920': { width: 360, height: 640, f: 3 }, 'app-store-1290x2796': { width: 430, height: 932, f: 3 } };
const ecrans = [
  ['1-accueil', async p => {}],
  ['2-priere-du-jour', async p => { await p.locator('.carte').nth(1).scrollIntoViewIfNeeded(); }],
  ['3-bible', async p => { await p.click('nav button[data-vue="bible"]'); await p.click('[data-act="bible-livre"][data-code="PSA"]'); await p.click('[data-act="bible-chap"][data-ch="23"]'); }],
  ['4-defi-21-jours', async p => { await p.click('nav button[data-vue="plans"]'); }],
  ['5-compagnon', async p => { await p.click('nav button[data-vue="prier"]'); await p.fill('#c-texte', 'J’ai un examen demain et j’ai peur'); await p.click('form[data-form="compagnon"] button'); await p.waitForTimeout(600); }],
  ['6-abonnement', async p => { await p.click('nav button[data-vue="plus"]'); await p.click('[data-act="abonnement"]'); }],
];
const etat = { vu: true, consentIA: false, defis: { d21: { debut: new Date().toISOString().slice(0, 10), faits: { 1: 1 } } }, serie: { dernier: new Date().toISOString().slice(0, 10), n: 7 } };
const b = await chromium.launch();
for (const [nom, a] of Object.entries(appareils)) {
  mkdirSync(`${dossier}/${nom}`, { recursive: true });
  for (const [e, faire] of ecrans) {
    const c = await b.newContext({ viewport: { width: a.width, height: a.height }, deviceScaleFactor: a.f, locale: 'fr-FR', isMobile: true, hasTouch: true });
    await c.addInitScript(s => localStorage.setItem('pf-donnees-v1', s), JSON.stringify(etat));
    const p = await c.newPage(); await p.goto(url); await p.waitForSelector('#commencer'); await faire(p); await p.waitForTimeout(400);
    await p.screenshot({ path: `${dossier}/${nom}/${e}.png` }); await c.close();
  }
}
await b.close(); console.log('captures faites');
