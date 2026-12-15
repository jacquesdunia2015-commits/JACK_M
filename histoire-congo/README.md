# Encyclopédie de l'histoire du Congo

L'histoire de la République démocratique du Congo, des premiers outils de pierre au 15 décembre 2026, racontée simplement, avec sources, cartes, vidéos et une version pour les enfants.

## Ouvrir l'application

**Le plus simple : un seul fichier.** Double-cliquez sur `Encyclopedie-histoire-Congo.html` : l'application s'ouvre dans le navigateur. Ce fichier contient tout (textes, cartes, dessins). On peut l'envoyer par e-mail, WhatsApp ou clé USB. Après une modification des fichiers `js/` ou `css/`, refaites-le avec `python3 outils/assembler.py`.

Version de travail : ouvrez `index.html` dans un navigateur. Il n'y a rien à installer : pas de serveur, pas de dépendance. L'application fonctionne aussi hors connexion. Seules les photos Wikipédia, les vidéos et les cartes externes demandent Internet.

## Ce que contient l'application

| Rubrique | Contenu |
| --- | --- |
| Frise et époques | 10 époques et 101 grandes histoires, chacune avec récit, version enfants, carte, sources et vidéos |
| Grands dossiers | Les Congolais dans les deux guerres mondiales ; le Congo, puissance des Grands Lacs ; le Kivu et l'Est (1993-2026) |
| Royaumes | 13 royaumes et sociétés, avec leur administration, leur défense et leur culture |
| Personnalités | 92 fiches, des rois aux chefs de guerre condamnés par la justice |
| Provinces | 26 provinces, avec histoire, quartiers, tourisme et richesses |
| Patrimoine | 32 trésors : statues, monuments, chefs-d'œuvre, faune et nature |
| Richesses | Minerais, forêts, eaux, terres, parcs nationaux |
| Tourisme | Carte cliquable de 31 sites, filtrable par type et par province |
| Outils | Carte interactive à calques, cours, quiz, glossaire, bibliographie (149 références), lecture vocale, mode documentaire |

## Ajouter du contenu

Tout le contenu se trouve dans `js/data-*.js`. Une entrée ajoutée apparaît automatiquement dans la frise, la carte, la recherche et le quiz :

- un événement va dans `EVENEMENTS`, avec ses sources dans `SOURCES_EVENEMENTS` et ses lieux dans `GEO.lieux` ;
- un village, un site ou un monument va dans `SITES` ou `PATRIMOINE`.

## Images et droits

- Les illustrations dessinées (`js/illustrations.js`) sont originales.
- Quand l'appareil est connecté, l'application affiche la photo de l'article Wikipédia correspondant. Cette photo vient de Wikimedia Commons, avec un lien vers son auteur et sa licence.
- Avant toute diffusion commerciale, vérifiez la licence de chaque photo affichée.
- Le contour de la RDC vient de Natural Earth (domaine public).
