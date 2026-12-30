# Formations payantes et centres partenaires

L'accueil du site (rubrique **Formations**) a deux parties :

- **Formations gratuites** : les cours en ligne de l'APSA (écrits dans `index.html`) et les prochaines formations de l'APSA.
- **Formations payantes** : les formations des centres de formation en santé partenaires, suivies avec un abonnement.
  Elles viennent toutes du fichier `formations/catalogue.json`. Tant qu'il est vide, la page montre des emplacements « Bientôt ».

Deux fenêtres complètent la rubrique :

- `#formation-abonnement` : demande d'abonnement (formule, formation souhaitée, coordonnées, Airtel Money).
  Sans prix dans le catalogue, la personne envoie une demande et l'APSA lui répond avec le prix.
  Avec un prix, la page affiche les étapes du paiement Airtel Money et demande le numéro de transaction, comme pour APSA Clinique.
- `#formation-partenaire` : demande « Devenir centre partenaire ». Les deux formulaires s'envoient par courriel
  (la demande arrive dans la page de gestion et dans la boîte contact@apsasante.com) ou par WhatsApp.

Un centre ne paraît dans le catalogue qu'après la signature de la convention de partenariat avec l'APSA.

### Partage des abonnements avec les centres partenaires

Choix de l'APSA (30 déc. 2026) : **partage de l'abonnement**. L'APSA garde 30 % des abonnements aux formations payantes ;
les 70 % restants sont répartis entre les centres partenaires selon le nombre d'apprenants inscrits à leurs formations.
La période de calcul et le mode de paiement sont fixés dans chaque convention. La fiche `#formation-partenaire` l'explique aux centres (encadré `.fpr`).

## Cours gratuits de l'APSA

Les cours gratuits sont écrits dans `index.html` (une carte dans `<ul class="crs">` et une fiche `<article id="fv-formation-CLE" class="cours">`, CLE sans tiret).
Un cours peut avoir autant de leçons que l'on veut : la dernière section `.lec` est le test.
Le cours est réussi avec 3 bonnes réponses quand le test a 4 questions ou moins, sinon avec 70 % de bonnes réponses (7 sur 10).

Ordre actuel : 1. École promotrice de la santé, 2. Hôpital promoteur de la santé, 3. Choléra, 4. Paludisme, 5. Écoute,
6. Code de conduite, 7. Charte d'Ottawa et déclarations, 8. Déterminants de la santé, 9. Inégalités et iniquités, 10. Santé dans toutes les politiques.
Les cours 7 à 10 durent environ 50 minutes (8 leçons, exercices « À vous », test de 10 questions). Leur titre, leur résumé et leurs étapes sont traduits en anglais ;
le texte des leçons reste en français dans les autres langues en attendant leur traduction.

## Formations réservées aux inscrits

Depuis le 30 déc. 2026 (demande de l'APSA), une fiche de cours ne s'ouvre qu'avec un compte APSA connecté sur le site
(jeton `apsa.site.session`, celui de la page **Mon compte**, voir `comptes/LISEZ-MOI.md`). Sans compte, la fiche montre le titre, le résumé
et un encadré « Créer un compte / Se connecter » ; la page `/compte/?retour=/#formation-CLE` ramène ensuite à la formation.
Le jeton est vérifié auprès de `/api/compte/moi` ; s'il a expiré, la formation se referme. Sans internet, un jeton déjà présent suffit.
L'inscription sur le site demande l'e-mail, le téléphone et un mot de passe choisi par la personne.

Limite : le texte des leçons est toujours dans la page. Quelqu'un qui sait lire le code de la page peut le voir sans compte.
Pour une protection complète, il faudrait servir les leçons par le Worker, seulement aux comptes connectés.

## Remplir le catalogue

`formations/catalogue.json` :

```json
{
  "abonnement": { "monnaie": "$", "formules": [ { "nom": "1 mois", "prix": 10 }, { "nom": "3 mois", "prix": 27 } ] },
  "centres": [
    { "id": "centre-exemple", "nom": "Nom du centre", "ville": "Goma", "pays": "RD Congo",
      "site": "https://…", "logo": "formations/logos/centre-exemple.png" }
  ],
  "formations": [
    { "id": "formation-exemple", "titre": "Titre de la formation", "centre": "centre-exemple",
      "domaine": "Laboratoire", "resume": "Deux phrases sur la formation.", "duree": "5 jours",
      "mode": "salle", "lieu": "Goma", "debut": "2027-02-15", "prix": "Compris dans l'abonnement" }
  ]
}
```

- `prix` d'une formule : un nombre, ou `null` tant que le prix n'est pas fixé (la page écrit « Prix bientôt »).
- `mode` : `salle`, `ligne` ou `mixte`. `debut` : date au format AAAA-MM-JJ, ou vide.
- `prix` d'une formation : texte libre ; s'il est vide, la page écrit « Compris dans l'abonnement ».
- Une formation dont le `centre` ne correspond à aucun centre n'est pas affichée.
- Logos : fichiers PNG, JPEG, WebP ou SVG dans `formations/logos/`, ou une adresse https.
- Les filtres « En salle / En ligne » s'affichent dès qu'il y a au moins quatre formations de deux modes différents.

Le service hors ligne (`sw.js`) lit toujours ce fichier sur internet d'abord, pour que le catalogue soit à jour.
