# Clinique · Contrôle des recettes

Objectif : **aucun franc ne passe à côté de la caisse de la clinique.**
Chaque personne qui entre est comptée par la caméra et enregistrée à l'accueil.
Chaque acte réalisé est tracé, avec le nom de l'agent. L'argent n'est encaissé
qu'à la caisse, contre un reçu numéroté. Tout le monde voit les mêmes chiffres
sur le tableau de bord.

## Comment le contrôle fonctionne

| Étape | Qui | Ce qui est tracé |
|---|---|---|
| Entrée | Caméra | Nombre de personnes qui franchissent la porte |
| Accueil | Réceptionniste | Patient enregistré, numéro de visite remis (ex. `V261211-004`) |
| Soins | Médecin, labo, pharmacie… | Chaque acte, son prix, l'agent, l'heure |
| Caisse | Caissier (seul habilité à encaisser) | Montant, mode (espèces, MoMo, banque), référence, reçu numéroté |
| Tableau de bord | **Tous les agents** | Recettes, parcours de chaque patient, alertes |

Les alertes du tableau de bord :

- **La caméra compte plus d'entrées que l'accueil n'a enregistré de visites.**
  Quelqu'un est entré sans être enregistré. La comparaison est faite heure par heure.
- Une visite est clôturée alors que le patient n'a pas tout payé. Le motif est obligatoire et le nom du caissier est affiché.
- Des soins sont saisis mais restent impayés depuis plus de 2 heures.
- Un patient est enregistré mais aucun acte n'est saisi depuis 2 heures.
- Un acte est annulé. Le motif et l'auteur sont affichés.

Garde-fous :

- Seule la caisse peut encaisser. Un soignant ou l'accueil reçoit un refus.
- Un agent ne peut pas annuler l'acte d'un collègue. Seule la direction le peut, avec un motif.
- Il est impossible d'encaisser plus que ce que doit le patient.
- Une référence MoMo ou bancaire ne peut pas servir deux fois.
- **Le registre est inaltérable.** Rien n'est jamais effacé : une annulation est une nouvelle ligne.
  Chaque ligne est chaînée à la précédente par une empreinte. Si quelqu'un modifie
  ou supprime une ligne du fichier, l'écran *Réglages → Intégrité du registre* le signale.

## Essayer sans rien installer

Ouvrez `demo.html` (ou la page de démonstration publiée). Le même code tourne
dans le navigateur, avec des comptes d'essai et une journée déjà commencée.
Les données y restent sur cet appareil : c'est pour découvrir l'application,
pas pour gérer la clinique, car les postes ne partagent pas de registre commun.

## Installation (un seul ordinateur, le « serveur »)

1. Installer [Node.js](https://nodejs.org) (version 18 ou plus). Rien d'autre à installer.
2. Copier le dossier `ivuriro` sur cet ordinateur.
3. Dans ce dossier, lancer :

   ```bash
   node serveur.mjs
   ```

4. Ouvrir `http://localhost:8080` et créer le compte de la direction.
5. Dans **Réglages** :
   - ajouter les agents avec leur rôle et un code PIN personnel ;
   - **corriger les tarifs et les taux d'assurance**, qui ne sont que des exemples de départ.

Les autres postes (accueil, cabinets, caisse) se connectent depuis leur navigateur
à l'adresse du serveur sur le réseau local, par exemple `http://192.168.1.10:8080`.
Internet n'est pas nécessaire pour l'usage courant.

Les données sont dans `donnees/journal.jsonl`. **Copiez chaque jour ce dossier `donnees`
sur une clé USB ou un autre ordinateur.** C'est votre sauvegarde. C'est aussi votre preuve
en cas de falsification sur le serveur.

## Hébergement en ligne (Render)

Le fichier `render.yaml`, à la racine du dépôt, décrit le service. Render lit ce fichier
et crée tout le nécessaire :

- un serveur Node.js dans la région de Francfort, la plus proche du Rwanda ;
- une adresse en `https://…onrender.com` ;
- un **disque permanent de 1 Go** pour le registre.

Le disque exige l'offre *Starter*, payante (environ 7 $ par mois, plus le disque).
L'offre gratuite efface les données à chaque redémarrage : elle ne convient pas.

Au déploiement, Render demande un **code d'installation** (`CLINIQUE_CODE_INSTALLATION`).
Ce code est exigé une seule fois, pour créer le compte de la direction. Sans lui,
le premier venu qui ouvrirait l'adresse pourrait prendre ce compte.

Protections propres à l'usage en ligne :

- après 5 codes PIN erronés pour un même nom, ce nom est bloqué 1 minute. L'attente double à
  chaque récidive (2, 4, 8… jusqu'à 60 minutes). Une adresse IP n'est bloquée qu'après 30 erreurs,
  car tous les postes de la clinique partagent souvent la même ;
- le nom est reconnu sans tenir compte des majuscules, des accents ni d'une précision entre
  parenthèses (« jean », « Jean (caisse) ») ;
- *Réglages → Sauvegarde* télécharge le registre complet. Faites-le chaque semaine
  et gardez la copie hors de l'hébergement.

**Chaque appareil reste connecté.** Le code PIN n'est demandé qu'une fois par appareil,
puis l'application s'ouvre directement, même après un redémarrage du serveur. La connexion
dure jusqu'au clic sur « Déconnexion », ou jusqu'à 6 mois sans utilisation. Un agent
désactivé, ou dont le PIN est changé, est déconnecté de tous ses appareils.

## La caméra d'entrée

Elle **compte** les personnes. Elle ne les reconnaît pas et n'enregistre aucune image.

1. *Réglages → Caméra d'entrée → Générer une clé.*
2. Brancher une webcam au-dessus de la porte, sur un ordinateur de l'accueil. Ouvrir
   `https://VOTRE-ADRESSE.onrender.com/camera.html` (en ligne), ou bien
   `http://localhost:8080/camera.html` sur l'ordinateur serveur (installation locale) :
   les navigateurs n'autorisent la caméra qu'en HTTPS ou sur `localhost`. Coller la clé.
3. Choisir la caméra dans la liste (webcam intégrée ou USB), cliquer sur **Démarrer**
   et accepter quand le navigateur demande l'autorisation d'utiliser la caméra.
4. Placer la ligne en travers du passage, puis choisir le sens de l'entrée
   (par exemple « du haut vers le bas » si les gens avancent vers la caméra).
5. Faire un essai : passer soi-même la porte. Le compteur de la page monte de 1,
   et « Entrées vues par la caméra » aussi sur le tableau de bord.

La page retient la clé et les réglages : les jours suivants, il suffit de la rouvrir
et de cliquer sur **Démarrer**. Conseils :

- placer la caméra en hauteur (environ 2 m), au-dessus ou à côté de la porte, dans un endroit bien éclairé ;
- ne cadrer que le passage, pas la salle d'attente, où des personnes bougent sans entrer ;
- laisser l'ordinateur allumé, la page ouverte, et désactiver la mise en veille.

La caméra ne fonctionne pas dans la démonstration sur claude.ai : son cadre bloque la webcam.

Au premier démarrage, la page télécharge le modèle de détection de personnes
(TensorFlow COCO-SSD) depuis Internet. Si le serveur ne répond pas, les entrées
comptées sont gardées et renvoyées dès qu'il revient.

Si vous avez une caméra IP qui sait compter le franchissement d'une ligne
(Hikvision, Dahua…), elle peut envoyer directement chaque entrée :

```bash
curl -X POST http://SERVEUR:8080/api/camera/passage \
  -H "Content-Type: application/json" -H "X-Cle-Camera: VOTRE_CLE" \
  -d '{"nombre": 1}'
```

## Langues

L'interface existe en **kinyarwanda**, en **anglais** et en **français** : boutons
**RW · EN · FR** en haut de chaque écran, sur la page de connexion et sur la page caméra.
Chaque poste garde sa langue. Au premier lancement, c'est la langue du navigateur qui est choisie.

Les messages d'erreur et les alertes du tableau de bord sont traduits aussi. Le
serveur envoie la phrase française et ses valeurs, puis le navigateur les traduit.
Les données saisies (noms des patients, des prestations, des assurances) restent
telles qu'elles ont été écrites.

Toutes les phrases se trouvent dans `public/i18n.js`. **La traduction en kinyarwanda
doit être relue** par un membre du personnel : il suffit de corriger les phrases de
ce fichier. Un test vérifie qu'aucune phrase ne manque dans une langue.

## Vérifications automatiques

```bash
node --test tests/*.test.mjs
```

Les tests couvrent les points suivants :

- le parcours complet avec assurance ;
- les droits de chacun ;
- l'alerte caméra ;
- la clôture avec impayé ;
- les annulations ;
- le refus de payer deux fois avec la même référence ;
- la détection d'une ligne du registre modifiée ou supprimée ;
- l'API ;
- la présence de chaque phrase en anglais et en kinyarwanda.

## Limites de cette première version

- Le comptage par webcam n'est fiable qu'avec un passage dégagé, une personne à la fois et un bon éclairage.
  Il faut le tester sur place, à votre porte, et comparer avec un comptage à la main pendant une journée.
- Le suivi des remboursements par les assurances (factures mensuelles RSSB, Mutuelle…) n'est pas encore fait.
  Le montant dû par les assurances est calculé, mais il n'est pas encore suivi jusqu'au paiement.
