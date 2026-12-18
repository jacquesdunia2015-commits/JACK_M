# Encyclopédie de l'histoire du Congo

L'histoire de la République démocratique du Congo, des premiers outils de pierre au 15 décembre 2026, racontée simplement, avec sources, cartes, vidéos et une version pour les enfants.

## Ouvrir l'application

**Le plus simple : un seul fichier.** Double-cliquez sur `Encyclopedie-histoire-Congo.html` : l'application s'ouvre dans le navigateur. Ce fichier contient tout (textes, cartes, dessins). On peut l'envoyer par e-mail, WhatsApp ou clé USB. Après une modification des fichiers `js/` ou `css/`, refaites-le avec `python3 outils/assembler.py`.

Version de travail : ouvrez `index.html` dans un navigateur. Il n'y a rien à installer : pas de serveur, pas de dépendance. L'application fonctionne aussi hors connexion. Seules les photos Wikipédia, les vidéos et les cartes externes demandent Internet.

## Ce que contient l'application

| Rubrique | Contenu |
| --- | --- |
| Frise et époques | 10 époques et 114 grandes histoires, chacune avec récit, version enfants, carte, sources et vidéos |
| Grands dossiers | Les deux guerres mondiales, le Congo puissance des Grands Lacs, le Kivu et l'Est (1993-2026), les Banyamulenge, la résistance |
| Mapping, accords, preuves | 57 massacres du rapport Mapping de l'ONU avec carte et victimes par groupe ; 11 accords de paix expliqués ; bibliothèque des rapports du Groupe d'experts de l'ONU |
| Lois de nationalité | Lois de 1972, 1981 et 2004, articles cités mot pour mot, document téléchargeable |
| Wazalendo | Origines, déclarations officielles, abus documentés, carte cliquable par territoire (groupes, chefs, morts) |
| Royaumes | 13 royaumes et sociétés, avec leur administration, leur défense et leur culture |
| Personnalités et présidents | 99 fiches, dont les 5 présidents avec leur bilan positif et négatif |
| Provinces | 26 provinces, avec histoire, quartiers, tourisme et richesses |
| Patrimoine | 32 trésors : statues, monuments, chefs-d'œuvre, faune et nature |
| Richesses | Minerais avec photos, gisements, réserves, production et pillage en chiffres |
| Tourisme | Carte cliquable de 31 sites, filtrable par type et par province |
| L'Atlas | Toutes les cartes réunies : époques, royaumes, découpages, provinces, massacres, Wazalendo, richesses, tourisme |
| Index de A à Z | Toutes les entrées de l'encyclopédie par ordre alphabétique, avec filtre |
| « Pose ta question » | Réponses hors ligne tirées des fiches, avec leurs sources ; l'application dit quand elle ne sait pas |
| Langues | Menus et grands titres en 23 langues ; traduction automatique du contenu sur Chrome |
| Outils | Cours, quiz, glossaire, bibliographie (237 références), lecture vocale, mode documentaire, « Comment citer cette page » |

**Nom et éditions.** Le nom officiel est *Encyclopédie de l'histoire du Congo*. « L'Atlas » est la rubrique des cartes. *« Congo, mon histoire »* est la devise et le nom de la version pour les enfants (bouton 🧒). Édition 2026, contenu arrêté au 15 décembre 2026. La charte (faits d'abord, regard du professeur séparé) est dans la page « Méthode, charte et éditions ».

## Ajouter du contenu

Tout le contenu se trouve dans `js/data-*.js`. Une entrée ajoutée apparaît automatiquement dans la frise, la carte, la recherche et le quiz :

- un événement va dans `EVENEMENTS`, avec ses sources dans `SOURCES_EVENEMENTS` et ses lieux dans `GEO.lieux` ;
- un village, un site ou un monument va dans `SITES` ou `PATRIMOINE`.

## Images et droits

- Les illustrations dessinées (`js/illustrations.js`) sont originales.
- Quand l'appareil est connecté, l'application affiche la photo de l'article Wikipédia correspondant. Cette photo vient de Wikimedia Commons, avec un lien vers son auteur et sa licence.
- Avant toute diffusion commerciale, vérifiez la licence de chaque photo affichée.
- Le contour de la RDC vient de Natural Earth (domaine public).
