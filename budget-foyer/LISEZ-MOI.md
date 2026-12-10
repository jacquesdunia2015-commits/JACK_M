# Budget du foyer

Application de gestion de l'argent de la famille, en français :

- **Revenus** : salaire, loyers perçus, business, autres, avec le membre du foyer qui les gagne.
- **Dépenses** par jour, semaine, mois, trimestre, semestre ou an : nourriture, eau, communication, électricité, loyer, domestiques, frais scolaires, habillement, transport, santé, voyages, aide à la famille, aide sociale.
- **Calcul automatique** des totaux par jour, mois, trimestre et an, et de l'épargne possible.
- **Épargne conseillée** en pourcentage, avec les dépenses à réduire.
- **Projets** (business, études, véhicule, maison, fonds d'urgence) : part de l'épargne, et temps pour atteindre chacun.
- **Projection** de l'épargne sur 1, 3 et 5 ans, à partir des deux premiers mois réels.
- **Score de santé financière**, budget à deux, journal des dépenses, dettes et prêts, plus de 40 conseils.
- **6 langues** : français, anglais, kinyarwanda, kiswahili, lingala, kirundi (choix en haut de l'écran ; langue du téléphone détectée automatiquement).
- **Installable** sur téléphone, tablette et ordinateur ; fonctionne **entièrement sans internet** (police et traductions incluses).
- **Abonnement mensuel** après 14 jours d'essai (Google Play Billing et App Store).

| Document | Contenu |
|---|---|
| [app/guide.html](app/guide.html) / [PDF](app/Guide-Budget-du-foyer.pdf) | Guide d'utilisation en français simple |
| [PUBLICATION.md](PUBLICATION.md) | Mise en ligne : web, Google Play, App Store, abonnement |
| [i18n/](i18n/) | Textes de chaque langue : une ligne `numéro\|texte` par phrase. Après une correction : `python3 i18n/build.py` |

Essayer en local :

```bash
cd budget-foyer && npx --yes http-server app -p 8080 -c-1
```
