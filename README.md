<p align="center"><img src="assets/logo/qualicode-logo.svg" alt="QualiCode — L'analyse qualitative, simple et hors ligne" width="560"></p>

# QualiCode — Logiciel d'analyse qualitative de données (QDA)

Application web d'analyse qualitative et de méthodes mixtes, inspirée de MAXQDA / NVivo / ATLAS.ti,
développée à partir du **cahier des charges « Logiciel d'analyse qualitative de données (QDA) » v1.0 (juillet 2026)**.

Cette version correspond au **MVP (phase 2 du planning du cahier des charges)** : gestion de projet,
import de textes, codage hiérarchique, récupération de segments, analyses et exports — avec plusieurs
fonctionnalités de la version 1.0 déjà incluses (variables, analyses lexicales, visualisations, rapports).

📖 **Nouveau sur QualiCode ?** Lisez le **[Guide d'utilisation](GUIDE_UTILISATION.md)** — pas à pas, en français simple.
🎓 **Jamais fait d'analyse qualitative ?** Le **[Manuel du débutant complet (A → Z)](MANUEL_DEBUTANT.md)** explique tout, concepts compris.
📥 Les deux manuels sont aussi **téléchargeables en PDF depuis l'application** (Accueil → groupe « Documentation ») — versions PDF dans [docs/](docs/), régénérables via `tools/embarquer_docs.py`.
🆘 **L'installation échoue ?** Bouton **📲 → 🔍 Vérifier maintenant** dans l'application : elle teste réellement chaque condition et affiche ce qui bloque (rapport copiable).
🆘 **Le site ne répond pas ?** → [INSTALLATION.md](INSTALLATION.md) (dépannage complet, hébergement alternatif, installation hors ligne).
🖼️ **Schéma d'installation sur téléphone** (image à partager) : [assets/schemas/installation-telephone.png](assets/schemas/installation-telephone.png)
📲 **Installer QualiCode** (icône sur le téléphone ou l'ordinateur, ouverture en un clic) : [installateurs/LISEZ-MOI.md](installateurs/LISEZ-MOI.md).
🎁 **Accès libre jusqu'au 31 décembre 2027** : QualiCode s'utilise entièrement sans abonnement ni clé pendant cette période — toutes les fonctions sont ouvertes. Après cette date, l'essai gratuit de 5 jours démarre, puis l'abonnement s'applique. La bascule est automatique (`ACCES_LIBRE_JUSQU_AU` dans `js/license.js`).
💰 **Commercialisation** : [COMMERCIALISATION.md](COMMERCIALISATION.md) (les 6 étapes, circuit de vente, contrôle des licences, gestion des clients) · [PRICING.md](PRICING.md) (tarifs, licences, paiements) · [MARKETING.md](MARKETING.md) (cibles, canaux, modèle économique).

## 🚀 Lancement

**Fichier unique (le plus simple)** : téléchargez **[QualiCode.html](https://jacquesdunia2015-commits.github.io/JACK_M/dist/QualiCode.html)**
et ouvrez-le par **double-clic** — aucune installation, aucun serveur, fonctionne sans internet.
(Régénérable à tout moment : `python3 tools/build_standalone.py`.)

Pour livrer un fichier qui contient **déjà un projet** — utile quand le
destinataire n'a ni bonne connexion ni aisance avec l'explorateur de fichiers :

```bash
QC_PROJET=chemin/vers/projet.projx python3 tools/build_standalone.py
```

Le projet est embarqué dans le fichier : au premier lancement il s'ouvre tout
seul, et le bouton **Accueil ▸ Projet exemple** le recharge à tout moment.

> Ce lien pointe vers le site publié, qui suit toujours la version déployée. Le
> lien `raw/main` employé auparavant renvoyait vers la branche `main`, restée au
> 11 juillet 2026 : il livrait une version périmée, antérieure à la période
> d'accès libre.

**En ligne** : l'application est déployée automatiquement sur GitHub Pages —
👉 **https://jacquesdunia2015-commits.github.io/JACK_M/**
(les données restent locales : rien n'est envoyé au serveur, qui ne fait que fournir les fichiers de l'application).

La **barre d'état, en bas de l'application, affiche la version publiée**
(`⟳ 0981fc9 · 16/09/2026 07:30 UTC`). C'est la première chose à regarder si une
nouveauté semble absente : si l'empreinte est ancienne, la page vient du cache du
navigateur — rechargez en maintenant **Ctrl+Maj+R** (ordinateur) ou fermez
complètement l'onglet (téléphone). Si elle est absente, la page n'a pas été
servie par le site publié.

**En local (sources)** : aucune installation, aucune dépendance. Il suffit de servir le dossier en statique :

```bash
# Option 1 — Python
python3 -m http.server 8080

# Option 2 — Node
npx serve .
```

Puis ouvrir <http://localhost:8080>. L'application démarre avec un **projet exemple**
(étude fictive sur le télétravail : 3 entretiens + 1 focus group, déjà partiellement codés).

> L'application fonctionne aussi en ouvrant directement `index.html` dans certains navigateurs,
> mais un serveur statique est recommandé (modules ES).

## 🖥️ Interface (conforme §3.1 du cahier des charges)

- **4 volets redimensionnables** : système de documents, système de codes, navigateur de document, segments récupérés.
- **Ruban d'onglets** par domaine fonctionnel : Accueil, Importer, Codes, Mémos, Variables, Analyse, Visualisation, Rapports.
- **Téléphone et tablette** : mise en page mobile automatique (volet unique + barre d'onglets en bas), codage au doigt, installable comme application (PWA).
- **Thèmes clair / sombre** (bouton 🌓) et **interface en 12 langues** (bouton 🌐) : français, anglais,
  kinyarwanda, kiswahili (Kenya/Tanzanie), kiswahili de l'Est de la RDC, lingála, wolof, arabe (écriture
  droite→gauche prise en charge), espagnol, portugais, chinois (mandarin), hindi. FR/EN sont complets ;
  les autres langues couvrent l'essentiel de l'interface avec repli automatique sur le français.
  *Les traductions kinyarwanda, lingála, kiswahili-RDC et wolof mériteront une relecture par des
  locuteurs natifs avant commercialisation.*
- Numérotation des paragraphes, détection des locuteurs dans les transcriptions (`Nom :` en début de ligne).

## ✨ Fonctionnalités livrées

| Domaine (réf. cahier des charges) | Fonctionnalités |
|---|---|
| **Gestion de projet (§2.1)** | Création, sauvegarde/ouverture dans un fichier conteneur unique `.projx` (JSON), **sauvegarde automatique dans IndexedDB** (clonage structuré : gros corpus de milliers de documents, migration automatique depuis localStorage), corbeille interne, **filtre + plafond d'affichage** de l'arbre des documents, instantanés d'annulation légers (textes partagés par référence) |
| **Importation (§2.2)** | Fichiers **DOCX** (extraction native sans dépendance : lecture ZIP via `DecompressionStream` + analyse de `word/document.xml`), **PDF** (extraction de texte native : décompression FlateDecode + analyse des opérateurs de texte — PDF « texte », pas les scans), TXT/MD, collage de texte, enquêtes CSV (réponses courtes → variables, réponses longues → texte), texte structuré (balises `#DOC`), **transcription assistée** (lecteur audio local + raccourcis + horodatages), **réseaux sociaux sans API** (export WhatsApp .txt auto-détecté Android/iOS ; CSV/JSON de publications avec mappage auteur/texte/date auto-deviné, variable « source »), **images** (photos recompressées, codage par zones rectangulaires), **OCR des PDF scannés** (extraction native des pages JPEG + transcription IA avec clé utilisateur, relecture avant ajout) |
| **Organisation (§2.3)** | Groupes de documents (glisser-déposer), variables de document, navigateur avec numérotation des paragraphes, recherche plein texte booléenne (ET / OU / "phrase") |
| **Codage (§2.4)** | Codes et sous-codes en arborescence illimitée avec couleurs, codage par sélection de texte (menu contextuel), codage in vivo, raccourci clavier `Alt+C`, codage automatique par recherche lexicale (occurrence / phrase / paragraphe), pondération des segments, fusion visuelle des chevauchements, fréquences en temps réel, glisser-déposer des codes, **suggestions de codage par IA** (clé API de l'utilisateur, consentement explicite à chaque envoi, validation humaine suggestion par suggestion, clé jamais stockée dans le projet) |
| **Récupération (§2.4)** | Activation de documents et de codes (✅), modes **OU** et **ET** (intersection/chevauchement), saut au passage source, **requêtes sauvegardées** (combinaisons de filtres réutilisables, stockées dans le `.projx`), **recodage par glisser-déposer** (tirer une carte segment sur un code) |
| **Bibliographie (§2.2)** | Import **RIS / BibTeX** (Zotero, EndNote, Mendeley), stockage dans le projet, **export en liste formatée style APA** pour le chapitre Références |
| **Mémos (§2.5)** | Mémos de projet, de document et de code ; commentaires sur segments ; gestionnaire de mémos ; indicateurs 📝 dans les arbres |
| **Analyse (§2.6)** | Matrice codes × documents (cliquable), matrice de co-occurrences, comparaison de groupes par variable, fréquences de mots (anti-dictionnaire FR/EN), KWIC (mots en contexte), statistiques descriptives, **statistiques avancées** : test du χ² d'indépendance (valeur p exacte par fonction gamma incomplète), V de Cramér, corrélations de Spearman/Pearson entre codes avec matrice colorée, **pont R/SPSS/jamovi** (matrice documents × codes CSV + script R prêt à exécuter) |
| **Audio / vidéo (§2.2, §2.7)** | **Lecteur audio et vidéo horodaté** : transcription assistée (image vidéo affichée, vitesse 0,5×–2×, Ctrl+Espace/B/T), horodatages `[mm:ss]` cliquables dans les transcriptions (saut au moment exact), panneau vidéo repliable au-dessus du texte, média 100 % local jamais téléversé, **codage direct sur la piste** (⏺ début/fin d'extrait → code + note, relecture au clic) |
| **Visualisation (§2.7)** | Portrait de document (séquence colorée des segments), nuage de mots, diagramme de fréquences des codes, **cartes conceptuelles SVG** (nœuds déplaçables, flèches, plusieurs cartes par projet, export .svg) |
| **Rapports & exports (§2.8)** | Export CSV des segments (compatible Excel), export du système de codes, export CSV de la matrice, **rapport Word (.docx) natif** (archive ZIP + WordprocessingML générés sans bibliothèque), **export ET import REFI-QDA (.qdpx)** — échange bidirectionnel avec MAXQDA, NVivo et ATLAS.ti (lecture ZIP native deflate, hiérarchie de codes, codages, variables via Cases) —, rapport HTML imprimable (→ PDF via l'impression navigateur), export/import du projet `.projx` |
| **Sécurité (§2.1, §3.4)** | Protection du projet par mot de passe : fichier `.projx` chiffré en **AES-256-GCM**, clé dérivée par PBKDF2 (310 000 itérations, SHA-256) via l'API Web Crypto native ; **verrou d'application** : mot de passe demandé à chaque ouverture de QualiCode avant tout accès aux données (condensat PBKDF2 salé, jamais le mot de passe en clair), bouton 🔒 de verrouillage manuel de l'écran |
| **Téléphone (Android / iOS)** | Mise en page **mobile** automatique en dessous de 820 px : un volet à la fois avec **barre d'onglets en bas** (Documents · Codes · Texte · Segments · ☰ Menu), ruban replié en **feuille inférieure** (toutes les fonctions restent accessibles), **codage tactile** (sélection du texte → bouton flottant « Coder la sélection » → liste de codes au doigt), bascule automatique sur le texte à l'ouverture d'un document, cibles tactiles ≥ 44 px, champs à 16 px (pas de zoom iOS), zones sûres iPhone (encoche). **Application installable (PWA)** : manifeste + service worker, icône sur l'écran d'accueil, ouverture en plein écran et **fonctionnement hors ligne** ; bouton « 📲 Installer sur l'écran d'accueil » | **Installation en un clic** : bandeau discret « Installer QualiCode » (refus mémorisé 14 jours), bouton **📲 Installer l'application** du ruban, manifeste complet (identifiant stable, captures d'écran ordinateur/téléphone dans la fenêtre d'installation, raccourcis « Mes projets / Nouveau projet / Manuel », réutilisation de la fenêtre ouverte) ; **ouverture directe des fichiers** `.projx` / `.qdpx` double-cliqués dans le système (File Handling) ; **scripts d'installation hors ligne** Windows / Linux / macOS (`installateurs/`) qui posent l'icône sur le bureau sans internet ni droits administrateur |
| **Licence & abonnement** | **Essai gratuit complet de 5 jours**, puis formules jour / semaine / mois / an / à vie activées par **clé de licence signée ECDSA P-256 (format QC2) vérifiée hors ligne** — l'application ne contient que la clé publique du vendeur, aucun secret (page vendeur `tools/vendeur.html`) ; écran d'expiration non punitif (l'export des données reste toujours possible) ; modale « 💳 Abonnement » avec grille tarifaire 2 zones (USD) et canaux de paiement configurables (`js/payments.js`) : mobile money Orange/MTN/Airtel via agrégateur, Visa/Mastercard, Stripe, PayPal, cryptomonnaie — voir [PRICING.md](PRICING.md) et [MARKETING.md](MARKETING.md) |
| **Équipe (§2.1, §2.9)** | **Fusion de projets** (appariement des documents, codes et mémos ; segments étiquetés par codeur) et **accord inter-codeurs par kappa de Cohen** (unité : le paragraphe, par code + global, interprétation Landis & Koch) — critère d'acceptation n°4 du cahier des charges — et **collaboration par dossier partagé** (File System Access : chaque codeur publie sa copie dans un dossier synchronisé Drive/Dropbox/USB, détection des nouveautés, fusion en un clic, copie chiffrée si le projet est protégé), **collaboration en temps réel** (client WebSocket + serveur de relais fourni `server/sync-server.mjs`, zéro dépendance, aucun stockage serveur : chaque codeur possède ses segments, présence en direct, reconnexion automatique) |

## 🗺️ Feuille de route (fonctionnalités du cahier des charges non couvertes par ce MVP)

- **Import RTF / ODT** (§2.2) — DOCX et PDF sont déjà couverts.
- **Transcription automatique de la parole** (§2.2) — la transcription assistée et l'OCR des scans sont couverts ; la reconnaissance vocale nécessiterait un modèle local (Whisper WASM) ou une API.
- **Empaquetage desktop** Windows/macOS : la base web actuelle est directement intégrable dans **Tauri** ou **Electron** (options recommandées §4).

## 🖱️ Ergonomie
- **Palette de commandes (Ctrl+K)** : toutes les actions au clavier, avec filtrage instantané.
- Raccourcis globaux : Ctrl+S (enregistrer), Ctrl+F (recherche), Ctrl+Z/Y (annuler/rétablir), Alt+C (coder), F1 (aide).
- Focus visible au clavier, animations réduites si le système le demande (accessibilité).

## 🌐 Serveur de synchronisation (collaboration temps réel)

```bash
node server/sync-server.mjs 8765   # zéro dépendance, ne stocke aucune donnée
```
Chaque membre de l'équipe : **Accueil → 🌐 Temps réel (serveur)** → adresse `ws://…`, salle commune,
nom de codeur. Les codages apparaissent chez les autres en direct (modèle sans conflit : chaque codeur
est propriétaire de ses segments). En production, placer derrière un proxy TLS (`wss://`).

## 🏗️ Architecture

```
index.html          Structure : ruban + 4 volets + modales
css/style.css       Thèmes clair/sombre (variables CSS), mise en page en grille
js/app.js           Contrôleur principal : interface, codage, récupération, modales
js/state.js         Modèle de données du projet + persistance (autosave)
js/i18n.js          Internationalisation (12 langues, repli sur FR, RTL arabe)
js/langs.js         Dictionnaires des 10 langues supplémentaires
js/analysis.js      Recherche booléenne, lexicométrie, matrices
js/export.js        Exports CSV, rapport imprimable, conteneur .projx
js/docx.js          Import DOCX natif (lecture ZIP + WordprocessingML)
js/docxout.js       Export Word natif (écriture ZIP/CRC-32 + WordprocessingML)
js/pdf.js           Import PDF natif (FlateDecode + opérateurs de texte BT/ET)
js/refi.js          Export REFI-QDA .qdpx (XML urn:QDA-XML + sources texte)
js/conceptmap.js    Éditeur de cartes conceptuelles SVG (nœuds, flèches, export)
js/audio.js         Lecteur audio/vidéo horodaté (transcription, horodatages cliquables)
js/social.js        Import réseaux sociaux sans API (WhatsApp, CSV/JSON de posts)
js/ai.js            Suggestions de codage IA (clé utilisateur, validation humaine)
js/sync.js          Collaboration par dossier partagé (File System Access)
js/imagecode.js     Codage de zones d'images (rectangles normalisés, calques)
js/ocr.js           OCR des PDF scannés (extraction JPEG native + IA, clé utilisateur)
js/biblio.js        Références bibliographiques (RIS/BibTeX → liste APA)
js/stats.js         Statistiques avancées (χ², V de Cramér, corrélations, pont R)
js/realtime.js      Client temps réel WebSocket (contribution par codeur)
js/applock.js       Verrou d'application (mot de passe à l'ouverture, PBKDF2)
js/license.js       Essai 5 jours + clés d'abonnement QC2 (ECDSA, clé publique seule) vérifiées hors ligne
js/payments.js      Grille tarifaire USD + canaux de paiement configurables
js/helpdocs.js      Manuels PDF : chargés à la demande en ligne, embarqués hors ligne
js/mobile.js        Adaptation téléphone (volet unique, codage tactile, PWA)
manifest.webmanifest  Manifeste d'installation (icône, plein écran)
sw.js               Service worker (fonctionnement hors ligne, mise en cache)
installateurs/      Scripts d'installation hors ligne (Windows, Linux, macOS) + icône .ico
tools/faire_paquet_web.py  Fabrique dist/QualiCode_site.zip (site prêt à héberger)
tools/gestion_clients.py   Registre des clients, clés verrouillées par appareil, relances
server/sync-server.mjs  Serveur de relais WebSocket (RFC 6455, zéro dépendance)
js/crypto.js        Chiffrement AES-256-GCM du .projx (PBKDF2, Web Crypto)
js/merge.js         Fusion de projets + kappa de Cohen (accord inter-codeurs)
js/sample.js        Projet exemple : analyse TERMINÉE de bout en bout (codage pondéré et commenté, mémos, requêtes sauvegardées, carte conceptuelle, bibliographie)
tests/              Vérifications automatiques, sans dépendance (voir tests/README.md)
```

## Vérifier que tout fonctionne

```bash
node tests/tous.mjs          # 391 contrôles, aucune installation requise
```

Puis, dans un navigateur réel (vraie base IndexedDB, vrai import REFI-QDA,
vrai chiffrement) : lancez `python3 -m http.server 8000` et ouvrez
**http://localhost:8000/tests/navigateur.html**. Cette page vérifie aussi que
**vos propres projets** se relisent correctement et vous prévient si ce
navigateur risque d'effacer vos données — sans jamais y toucher.

Détail des suites : [tests/README.md](tests/README.md).

**Modèle de données** (`.projx`, JSON) : `documents`, `documentGroups`, `codes` (hiérarchie par `parentId`),
`segments` (offsets de caractères `start`/`end` dans le texte source, poids, commentaire), `memos`, `variables`,
`savedQueries` (combinaisons de filtres), `conceptMaps` (nœuds/arêtes), `trash`.

Aucune dépendance externe : HTML/CSS/JavaScript natifs (modules ES), fonctionne hors ligne,
données 100 % locales par défaut (conformité RGPD §3.4 : aucune télémétrie).
