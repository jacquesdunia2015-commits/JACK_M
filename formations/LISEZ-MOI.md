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
