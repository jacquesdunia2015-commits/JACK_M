// node ardoise/tests/logique.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import assert from "node:assert/strict";

vm.runInThisContext(readFileSync(fileURLToPath(new URL("../logique.js", import.meta.url)), "utf8"));
const L = globalThis.ArdoiseLogique;

let ok = 0, ko = 0;
function test(nom, f) {
  try { f(); ok++; console.log("  ✓ " + nom); }
  catch (e) { ko++; console.log("  ✗ " + nom + "\n    " + e.message); }
}

test("lecture des montants", () => {
  assert.equal(L.lireMontant("2000"), 200000);
  assert.equal(L.lireMontant("1 500,50"), 150050);
  assert.equal(L.lireMontant("1500.5"), 150050);
  assert.equal(L.lireMontant("1,500.25"), 150025);
  assert.equal(L.lireMontant("0"), null);
  assert.equal(L.lireMontant("-5"), null);
  assert.equal(L.lireMontant("abc"), null);
  assert.equal(L.lireMontant("1,234"), null); // ambigu : refusé plutôt que mal lu
  assert.equal(L.lireMontant(""), null);
});

test("formatage des montants", () => {
  assert.equal(L.formaterMontant(150000000, "FC"), "1 500 000 FC");
  assert.equal(L.formaterMontant(150050, "€"), "1 500,50 €");
  assert.equal(L.formaterMontant(-5000, ""), "-50");
});

test("solde : crédits moins remboursements", () => {
  const e = L.etatVide();
  const a = L.ajouterClient(e, "Maman Ange", "+243812345678");
  L.ajouterOperation(e, a.id, "credit", "5000");
  L.ajouterOperation(e, a.id, "credit", "2500");
  L.ajouterOperation(e, a.id, "paiement", "3000");
  assert.equal(L.solde(e, a.id), 450000);
  assert.deepEqual(L.resume(e), { total: 450000, debiteurs: 1, clients: 1 });
});

test("une avance ne compte pas dans le total à recevoir", () => {
  const e = L.etatVide();
  const a = L.ajouterClient(e, "A"), b = L.ajouterClient(e, "B");
  L.ajouterOperation(e, a.id, "paiement", "1000");
  L.ajouterOperation(e, b.id, "credit", "700");
  assert.equal(L.resume(e).total, 70000);
});

test("tableau trié par dette décroissante, recherche", () => {
  const e = L.etatVide();
  const a = L.ajouterClient(e, "Alpha"), b = L.ajouterClient(e, "Bravo"), c = L.ajouterClient(e, "Charlie");
  L.ajouterOperation(e, a.id, "credit", "100");
  L.ajouterOperation(e, c.id, "credit", "900");
  assert.deepEqual(L.tableau(e).map((l) => l.client.nom), ["Charlie", "Alpha", "Bravo"]);
  assert.deepEqual(L.tableau(e, "brav").map((l) => l.client.nom), ["Bravo"]);
});

test("refus des doublons et des saisies invalides", () => {
  const e = L.etatVide();
  L.ajouterClient(e, "Jean");
  assert.throws(() => L.ajouterClient(e, " jean "), /déjà/);
  assert.throws(() => L.ajouterClient(e, "  "), /obligatoire/);
  assert.throws(() => L.ajouterOperation(e, e.clients[0].id, "credit", "abc"), /invalide/);
  assert.throws(() => L.ajouterOperation(e, "inconnu", "credit", "10"), /introuvable/);
});

test("suppression d'un client efface son historique", () => {
  const e = L.etatVide();
  const a = L.ajouterClient(e, "A");
  L.ajouterOperation(e, a.id, "credit", "10");
  L.supprimerClient(e, a.id);
  assert.equal(e.operations.length, 0);
});

test("liens de rappel WhatsApp et SMS", () => {
  const e = L.etatVide();
  e.boutique = "Chez Ange";
  const a = L.ajouterClient(e, "Paul", "+243 81 234 5678");
  L.ajouterOperation(e, a.id, "credit", "15000");
  assert.match(L.messageRappel(e, a.id), /Paul.*Chez Ange.*15 000 FC/);
  assert.ok(L.lienWhatsApp(e, a.id).startsWith("https://wa.me/243812345678?text="));
  assert.ok(L.lienSms(e, a.id).startsWith("sms:+243812345678?body="));
  assert.equal(L.numeroWhatsApp("0812345678"), null);
  assert.equal(L.numeroWhatsApp("00243812345678"), "243812345678");
});

test("sauvegarde : aller-retour et refus des fichiers abîmés", () => {
  const e = L.etatVide();
  const a = L.ajouterClient(e, "A");
  L.ajouterOperation(e, a.id, "credit", "10", "riz");
  const relu = L.validerSauvegarde(JSON.parse(JSON.stringify(e)));
  assert.equal(L.solde(relu, a.id), 1000);
  assert.throws(() => L.validerSauvegarde({}), /pas une sauvegarde/);
  const abime = JSON.parse(JSON.stringify(e)); abime.operations[0].montant = -3;
  assert.throws(() => L.validerSauvegarde(abime), /mal formée/);
});

test("export CSV lisible par Excel", () => {
  const e = L.etatVide();
  const a = L.ajouterClient(e, 'Jean "le grand"');
  L.ajouterOperation(e, a.id, "credit", "1500,5", "pain; lait", "2026-11-01T10:00:00.000Z");
  const csv = L.exporterCsv(e);
  assert.ok(csv.startsWith("﻿Date;Client;Type"));
  assert.ok(csv.includes('2026-11-01;"Jean ""le grand""";Crédit;1500,50;FC;"pain; lait"'));
});

console.log(`\n${ok} réussi(s), ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
