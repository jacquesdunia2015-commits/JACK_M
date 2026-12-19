# Kibo · Budget du foyer

![Logo Kibo](brand/kibo-logo.png)

**Kibo** est une application de gestion de l'argent de la famille. Kibo est le sommet du Kilimandjaro, et « kibō » veut dire « espoir » en japonais : atteindre le sommet de ses projets. Logo et icônes dans [brand/](brand/).

Ce qu'elle fait :

- **Revenus** : salaire, loyers perçus, business, autres, avec le membre du foyer qui les gagne.
- **Dépenses** par jour, semaine, mois, trimestre, semestre ou an : nourriture, eau, communication, électricité, loyer, domestiques, frais scolaires, habillement, transport, santé, voyages, aide à la famille, aide sociale.
- **Calcul automatique** des totaux par jour, mois, trimestre et an, et de l'épargne possible.
- **Épargne conseillée** en pourcentage, avec les dépenses à réduire.
- **Projets** (business, études, véhicule, maison, fonds d'urgence) : part de l'épargne, et temps pour atteindre chacun.
- **Projection** de l'épargne sur 1, 3 et 5 ans, à partir des deux premiers mois réels.
- **Score de santé financière**, budget à deux, journal des dépenses, dettes et prêts, plus de 40 conseils.
- **20 langues** : français, anglais, kinyarwanda, kiswahili, lingala, kirundi, espagnol, portugais, italien, allemand, néerlandais, russe, chinois (mandarin), hindi, arabe (écrit de droite à gauche), japonais, coréen, suédois, norvégien, danois. Elles couvrent les 20 premiers pays du plan marketing. Choix en haut de l'écran ; la langue du téléphone est détectée automatiquement.
- **Monnaie selon la langue et le pays** : l'application devine le pays (fuseau horaire, réglages du téléphone, sans internet) et prend sa monnaie si la langue y est parlée, sinon la monnaie principale de la langue. Les montants de l'exemple sont convertis et adaptés au niveau de vie local. 66 monnaies ; celles de la langue choisie apparaissent en premier.
- **Taux du jour** : un bandeau qui défile montre les taux de change par rapport à votre monnaie (source open.er-api.com, mise à jour quotidienne, sans clé). Sans internet, il garde les derniers taux, ou des taux approximatifs, et le voyant passe à l'orange.
- **Convertisseur de monnaies** sous le bandeau : un montant, deux monnaies, le résultat s'affiche tout seul ; boutons 1, 10, 100, 1 000 et le même montant dans 6 autres monnaies d'un coup d'œil. Toujours accessible, même après l'essai gratuit.
- **Tontines** (likelemba, chilimba, ikimina, tanda, xitique, kye…) : membres, ordre des tours (à la main ou tiré au sort), date et bénéficiaire de chaque tour, cotisations cochées une par une. Indépendant du budget.
- **Investir** : simulateur de placement (versement mensuel, rendement, durée), calculateur d'achat d'actions (frais, dividendes, rendement, gain à la vente), sites officiels de 51 bourses du monde (votre région en premier : Rwanda Stock Exchange, BRVM, BVMAC, Nairobi, Euronext, New York…) et critères pour choisir une entreprise. Informations pour apprendre, pas de conseil personnalisé.
- **Modèle de budget au choix** : 50/30/20, 70/20/10, 60/20/20, 80/20, 40/30/20/10 ou personnalisé, avec comparaison objectif / réel pour chaque part.
- **Installable** sur téléphone, tablette et ordinateur ; fonctionne **entièrement sans internet** (police et traductions incluses).
- **Abonnement mensuel** après 30 jours d'utilisation gratuite : paiement en ligne APSA (mobile money, carte) avec activation automatique, code d'activation envoyé par APSA, ou Google Play Billing et App Store. Voir [ABONNEMENT-APSA.md](ABONNEMENT-APSA.md).
- **Une application APSA** (Actions pour la Promotion de la Santé en Afrique) : logo APSA en haut de l'application, du site et des guides.

| Document | Contenu |
|---|---|
| [app/guide.html](app/guide.html) / [PDF](app/Guide-Budget-du-foyer.pdf) | Guide d'utilisation en français simple, et dans les 27 autres langues de l'application (`guide-en.html`, `Guide-Budget-du-foyer-en.pdf`…). Chaque page a une barre d'outils (`app/guide-outils.js`) : **Imprimer**, **Modifier le texte** (les changements restent sur l'appareil, bouton « Rétablir » pour revenir au texte d'origine), **Télécharger en Word** (.docx modifiable, changements compris), taille du texte A− / A+, lien « Aller au guide » pour le clavier. Les PDF sont balisés (lisibles par les lecteurs d'écran). Le lien « Guide » de l'application et du site ouvre le guide de la langue choisie. Pour modifier un guide pour tout le monde : `guide/<langue>.html`, puis `python3 guide/build.py`. |
| [guide/](guide/) | Textes des guides, une page par langue. Après une correction : `python3 guide/build.py` |
| [ABONNEMENT-APSA.md](ABONNEMENT-APSA.md) | Abonnement, paiement APSA, codes d'activation, mise en ligne sur le site APSA, installation sur tous les appareils |
| [MARCHES.md](MARCHES.md) | Cours de bourse en direct : ce qu'il faut (données, coûts, règles) avant de les ajouter |
| [PARTAGER.md](PARTAGER.md) | Partager Kibo avec des testeurs : lien à envoyer, installation sur téléphone et ordinateur, APK Android |
| [SITE.md](SITE.md) | Le site web de Kibo : adresse, réglages (paiement, e-mail, contact), e-mail professionnel, nom de domaine |
| [MARKETING.md](MARKETING.md) | Plan marketing pour gagner des utilisateurs et des abonnés |
| [PUBLICATION.md](PUBLICATION.md) | Mise en ligne : web, Google Play, App Store, abonnement |
| [i18n/](i18n/) | Textes de chaque langue : une ligne `numéro\|texte` par phrase. Après une correction : `python3 i18n/build.py` |

Essayer en local :

```bash
cd budget-foyer && npx --yes http-server app -p 8080 -c-1
```
