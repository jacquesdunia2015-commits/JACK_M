# 📒 Ardoise — le carnet de crédit des petites boutiques (MVP)

## Le problème

Dans les boutiques de quartier, on vend beaucoup « à crédit » et on note les
dettes dans un cahier. Le cahier se perd ou se mouille, les totaux sont faux,
on oublie qui doit quoi, et relancer un client est gênant.

## La solution

Ardoise remplace le cahier sur le téléphone du commerçant :

- **Qui me doit combien ?** Le total à recevoir s'affiche en haut, avec les clients classés du plus gros débiteur au plus petit.
- **Noter en 2 secondes.** Deux boutons : « Il prend à crédit » et « Il rembourse ». Le montant, une note (ex. « 2 sacs de riz ») et une date.
- **Historique par client.** Chaque crédit et chaque remboursement, avec la possibilité de supprimer une erreur.
- **Rappel poli en un clic** par WhatsApp ou par SMS, avec un message déjà rédigé et le montant exact.
- **Hors ligne, sans compte, sans serveur.** Les données restent sur le téléphone.
- **Sauvegarde** dans un fichier `.json` (export et restauration) et **export CSV** pour Excel.
- **Plusieurs monnaies au choix** : FC, FCFA, $, €, GNF, MAD, DA, DT, HTG.

## Installer sur un téléphone

Adresse : **https://jacquesdunia2015-commits.github.io/JACK_M/ardoise/**

- **Android (Chrome)** : ouvrez l'adresse, puis touchez le bouton **Installer** dans le bandeau vert (ou menu ⋮ → « Installer l'application »).
- **iPhone (Safari)** : ouvrez l'adresse, touchez **Partager ⬆️** puis **« Sur l'écran d'accueil »**.

Après la première ouverture, l'application fonctionne **sans internet**.

En local, sans installation : ouvrez `ardoise/index.html` dans un navigateur.

## Tester

```bash
node ardoise/tests/logique.test.mjs
```

## Organisation

| Fichier | Rôle |
|---|---|
| `logique.js` | Calculs (soldes, montants, rappels, sauvegarde, CSV), sans interface, testés |
| `app.js` | Interface (écrans, formulaires, enregistrement local) |
| `index.html` | Page et styles (mode clair et sombre, adaptée au téléphone) |
| `manifest.webmanifest`, `sw.js`, `icones/` | Installation sur le téléphone et fonctionnement hors ligne |

## Limites du MVP et suite possible

- Les données sont stockées sur **un seul appareil**. Si le navigateur est vidé, elles sont perdues : il faut exporter une sauvegarde régulièrement.
- Prochaines étapes : synchronisation entre plusieurs appareils, rappels automatiques pour les dettes anciennes, code PIN, plafond de crédit par client.
