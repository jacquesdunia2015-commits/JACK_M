# Budget du foyer

Application de gestion de l'argent de la famille, en français :

- **Revenus** : salaire, loyers perçus, business, autres, avec le membre du foyer qui les gagne.
- **Dépenses** par jour, semaine, mois, trimestre, semestre ou an : nourriture, eau, communication, électricité, loyer, domestiques, frais scolaires, habillement, transport, santé, voyages, aide à la famille, aide sociale.
- **Calcul automatique** des totaux par jour, mois, trimestre et an, et de l'épargne possible.
- **Épargne conseillée** en pourcentage, avec les dépenses à réduire.
- **Projets** (business, études, véhicule, maison, fonds d'urgence) : part de l'épargne, et temps pour atteindre chacun.
- **Projection** de l'épargne sur 1, 3 et 5 ans, à partir des deux premiers mois réels.
- **Score de santé financière**, budget à deux, journal des dépenses, dettes et prêts, plus de 40 conseils.
- **15 langues** : français, anglais, kinyarwanda, kiswahili, lingala, kirundi, espagnol, portugais, italien, allemand, néerlandais, russe, chinois (mandarin), hindi, arabe (écrit de droite à gauche). Choix en haut de l'écran ; la langue du téléphone est détectée automatiquement.
- **Monnaie selon la langue et le pays** : l'application devine le pays (fuseau horaire, réglages du téléphone, sans internet) et prend sa monnaie si la langue y est parlée, sinon la monnaie principale de la langue. Les montants de l'exemple sont convertis et adaptés au niveau de vie local. 36 monnaies ; celles de la langue choisie apparaissent en premier.
- **Taux du jour** : un bandeau qui défile montre les taux de change par rapport à votre monnaie (source open.er-api.com, mise à jour quotidienne, sans clé). Sans internet, il garde les derniers taux, ou des taux approximatifs, et le voyant passe à l'orange.
- **Modèle de budget au choix** : 50/30/20, 70/20/10, 60/20/20, 80/20, 40/30/20/10 ou personnalisé, avec comparaison objectif / réel pour chaque part.
- **Installable** sur téléphone, tablette et ordinateur ; fonctionne **entièrement sans internet** (police et traductions incluses).
- **Abonnement mensuel** après 14 semaines d'utilisation gratuite (Google Play Billing et App Store).

| Document | Contenu |
|---|---|
| [app/guide.html](app/guide.html) / [PDF](app/Guide-Budget-du-foyer.pdf) | Guide d'utilisation en français simple, aussi en anglais, kinyarwanda, kiswahili, lingala et kirundi (`guide-en.html`, `Guide-Budget-du-foyer-en.pdf`…). Les autres langues renvoient au guide anglais. |
| [guide/](guide/) | Textes des guides, une page par langue. Après une correction : `python3 guide/build.py` |
| [MARKETING.md](MARKETING.md) | Plan marketing pour gagner des utilisateurs et des abonnés |
| [PUBLICATION.md](PUBLICATION.md) | Mise en ligne : web, Google Play, App Store, abonnement |
| [i18n/](i18n/) | Textes de chaque langue : une ligne `numéro\|texte` par phrase. Après une correction : `python3 i18n/build.py` |

Essayer en local :

```bash
cd budget-foyer && npx --yes http-server app -p 8080 -c-1
```
