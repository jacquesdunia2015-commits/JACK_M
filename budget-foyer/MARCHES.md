# Cours de bourse en direct : ce qu'il faut pour aller plus loin

L'onglet **Investir** de Kibo fonctionne aujourd'hui **sans internet** : simulateur d'épargne, calcul d'achat d'actions (frais, dividendes, plus-value), liens vers 51 bourses officielles (Kigali, BRVM, Nairobi, Lagos, Johannesburg, Casablanca, Paris, Londres, Francfort, New York, Toronto, São Paulo, Tokyo…) et critères pour choisir une entreprise.

Il **n'affiche pas encore les cours en direct** et **ne dit pas quelle action acheter**. Voici pourquoi, et comment le faire.

## 1. Pourquoi les cours en direct ne sont pas encore là

| Obstacle | Explication |
|---|---|
| Les données coûtent de l'argent | Les bourses vendent leurs cours. Les offres gratuites des fournisseurs sont limitées (quelques centaines d'appels par jour) et souvent interdites pour une application commerciale. |
| Licence de redistribution | Afficher des cours à des milliers d'utilisateurs payants demande un contrat de « redistribution » avec le fournisseur, et parfois avec chaque bourse (NYSE, Nasdaq, Euronext facturent par utilisateur pour le temps réel). |
| Bourses africaines peu couvertes | La Bourse de Kigali (RSE), la BRVM (Abidjan) ou la bourse de Nairobi (NSE) sont absentes ou mal couvertes par la plupart des fournisseurs internationaux. Il faut un accord direct ou un fournisseur spécialisé. |
| Clé secrète | Une clé d'API ne doit jamais être dans l'application (n'importe qui pourrait la copier). Il faut un petit serveur intermédiaire. |

**Solution simple et peu chère :** des cours **différés de 15 minutes**, ou le **cours de clôture de la veille** affiché chaque matin. C'est ce que font beaucoup d'applications, et les licences coûtent beaucoup moins cher que le temps réel.

## 2. Fournisseurs possibles (à comparer, les prix changent souvent)

| Fournisseur | Couverture | Remarque |
|---|---|---|
| Twelve Data | Nombreuses bourses mondiales, devises | Offre gratuite pour tester, offres payantes pour usage commercial |
| Finnhub | États-Unis, Europe, nombreuses bourses | API simple, actualités des entreprises |
| EOD Historical Data (EODHD) | Plus de 70 bourses, cours de clôture | Bon rapport prix/couverture pour un affichage « chaque matin » |
| Marketstack | Plus de 70 bourses, cours de clôture | Simple à utiliser |
| Alpha Vantage | Surtout États-Unis | Bien pour un prototype |
| Polygon | États-Unis, temps réel | Plus cher, très complet |
| RSE, BRVM, NSE, NGX, JSE | Leur propre bourse | Contacter chaque bourse : fichiers de cours quotidiens, souvent négociables pour une application locale |

Avant de signer : vérifier par écrit que l'usage **commercial** et l'**affichage à des utilisateurs** sont autorisés, et pour quels pays.

## 3. Conseils d'investissement : la limite légale

Dire à une personne « achetez telle action » est un **conseil en investissement personnalisé**. Dans presque tous les pays, il faut un agrément :

- Rwanda : Capital Market Authority (CMA)
- Zone UEMOA (BRVM) : AMF-UMOA
- Kenya : Capital Markets Authority
- France : AMF (statut de conseiller en investissements financiers)
- États-Unis : SEC / FINRA ; Canada : ACVM / CIRO

Ce que Kibo peut faire **sans agrément** :
- expliquer, comparer, calculer (ce que fait déjà l'onglet Investir) ;
- afficher des données factuelles (cours, dividendes, ratios) avec la source ;
- montrer des listes **non personnalisées** (« plus fortes hausses », « plus gros dividendes ») avec l'avertissement « ceci n'est pas un conseil ».

Pour aller plus loin : **s'associer à un courtier agréé** dans chaque pays (lien « Ouvrir un compte chez un courtier », commission d'apport). Le courtier porte la responsabilité réglementaire.

## 4. Plan proposé

| Étape | Contenu | Coût approximatif |
|---|---|---|
| 1 (fait) | Onglet Investir hors ligne : calculs, bourses, critères | 0 |
| 2 | Petit serveur (Cloudflare Workers ou similaire) qui récupère chaque matin les cours de clôture et les met en cache ; l'application les lit | Serveur gratuit à faible coût ; données : offre « fin de journée » d'un fournisseur |
| 3 | Liste de suivi (« watchlist ») de l'utilisateur, alertes de prix, dividendes à venir | Inclus dans l'étape 2 |
| 4 | Accords avec RSE, BRVM, NSE pour les cours africains | À négocier |
| 5 | Partenariats avec des courtiers agréés pour passer des ordres | Commission, pas de coût fixe |
| 6 | Temps réel (si les abonnés le demandent) | Le plus cher : licences par bourse et par utilisateur |

Ce plan est un bon point de départ pour notre discussion sur la future application financière.
