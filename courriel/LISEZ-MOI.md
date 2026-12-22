# Courriels de contact@apsasante.com

`accuse.js` est appelé par le Worker `apsasante` (gestionnaire `email()` de `paiement/worker.js`) pour chaque message reçu sur contact@apsasante.com :

1. le message est transféré vers la boîte de l'APSA, dont l'adresse est le secret Cloudflare **`ADRESSE_RECEPTION`** (jamais écrite dans ce dépôt public). Elle doit figurer dans Email Routing > Adresses de destination, avec l'état « Vérifiée ». Plusieurs adresses possibles, séparées par des virgules ;
2. l'expéditeur reçoit un accusé de réception bilingue (français puis anglais) envoyé depuis contact@apsasante.com, dans le fil de son message.

Pas d'accusé (le message est quand même transféré) pour les réponses automatiques, listes de diffusion, avis de non-remise, adresses « no-reply », messages de apsasante.com, un expéditeur déjà servi dans les 24 heures, ou au-delà de 60 accusés par heure. Cloudflare refuse aussi de répondre si l'expéditeur échoue au contrôle DMARC. Le registre `ACCUSES` (Durable Object) ne garde qu'une empreinte des adresses.

## Mise en service (une fois, dans Cloudflare)

1. Workers et Pages > `apsasante` > Paramètres > Variables et secrets : ajouter le secret `ADRESSE_RECEPTION` (l'adresse Gmail déjà vérifiée dans Email Routing).
2. Après le déploiement de cette branche : Email > Email Routing > Règles de routage, règle contact@apsasante.com > Modifier > Action « Envoyer à un Worker », Destination `apsasante`, Enregistrer.
3. Supprimer le filtre Gmail qui envoyait le modèle « Accusé de réception APSA ».

Pour revenir en arrière : remettre l'action de la règle sur « Envoyer à une adresse e-mail » (l'adresse Gmail).

Le texte de l'accusé est dans `accuse.js` (constantes `TEXTE` et `HTML`).
