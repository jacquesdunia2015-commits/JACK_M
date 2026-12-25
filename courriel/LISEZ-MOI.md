# Courriels de contact@apsasante.com

`accuse.js` est appelé par le Worker `apsasante` (gestionnaire `email()` de `paiement/worker.js`) pour chaque message reçu sur contact@apsasante.com :

1. le message est transféré vers la boîte de l'APSA, dont l'adresse est le secret Cloudflare **`ADRESSE_RECEPTION`** (jamais écrite dans ce dépôt public). Elle doit figurer dans Email Routing > Adresses de destination, avec l'état « Vérifiée ». Plusieurs adresses possibles, séparées par des virgules ;
2. l'expéditeur reçoit un accusé de réception bilingue (français puis anglais) envoyé depuis contact@apsasante.com, dans le fil de son message.

**Si Cloudflare refuse de répondre** (par exemple « original email is not repliable or exceeds reply limit », vu avec Yahoo), le Worker envoie le même accusé par Brevo, avec le même sujet « Re: … ». Le journal affiche alors « envoyé (Brevo) » et la raison du refus de Cloudflare.

**Formulaires du site** (message, adhésion, annuaire, contact Kibo) : la personne qui a laissé son e-mail reçoit le même accusé, envoyé par Brevo depuis contact@apsasante.com (secret `BREVO_API_KEY`, le même que pour les liens « mot de passe oublié » : voir `comptes/LISEZ-MOI.md`). Sans ce secret, pas d'accusé pour les formulaires (le formulaire est quand même reçu).

Pas d'accusé (le message est quand même transféré) pour les réponses automatiques, listes de diffusion, avis de non-remise, adresses « no-reply », messages de apsasante.com, un expéditeur déjà servi dans les 24 heures, ou au-delà de 60 accusés par heure. Cloudflare refuse aussi de répondre si l'expéditeur échoue au contrôle DMARC. Le registre `ACCUSES` (Durable Object) ne garde qu'une empreinte des adresses.

## Mise en service (une fois, dans Cloudflare)

1. Workers et Pages > `apsasante` > Paramètres > Variables et secrets : ajouter le secret `ADRESSE_RECEPTION` (l'adresse Gmail déjà vérifiée dans Email Routing).
2. Après le déploiement de cette branche : Email > Email Routing > Règles de routage, règle contact@apsasante.com > Modifier > Action « Envoyer à un Worker », Destination `apsasante`, Enregistrer.
3. Supprimer le filtre Gmail qui envoyait le modèle « Accusé de réception APSA ».

Pour revenir en arrière : remettre l'action de la règle sur « Envoyer à une adresse e-mail » (l'adresse Gmail).

Le texte de l'accusé est dans `accuse.js` (constantes `TEXTE` et `HTML`).

## Avis par e-mail des formulaires du site (`notification.js`)

Chaque formulaire envoyé sur le site arrive aussi par e-mail dans la boîte de l'APSA (les mêmes adresses que `ADRESSE_RECEPTION`), en plus d'être gardé dans `/gestion.html` :

| Formulaire | Où | Objet de l'e-mail |
|---|---|---|
| Demande d'adhésion | apsasante.com, rubrique Adhérer | `[APSA] Nouvelle adhésion – Nom` |
| Partenariat, demande de documents, message | apsasante.com, rubrique Écrire | `[APSA] <objet choisi> – Nom` |
| Message pour un spécialiste | /annuaire/ | `[APSA] Message pour un spécialiste de l'annuaire – Nom` |
| Inscription dans l'annuaire | /annuaire/ | `[APSA] Annuaire : nouvelle inscription à valider – Nom` |
| Contact | /kibo/ | `[APSA] Kibo, formulaire de contact – Nom` |

- Envoyé par Cloudflare (liaison `send_email` nommée `NOTIFICATION` dans `wrangler.jsonc`), depuis `formulaires@apsasante.com`. Cloudflare n'envoie qu'aux adresses « Vérifiées » dans Email Routing > Adresses de destination.
- « Répondre » dans la messagerie écrit directement à la personne (en-tête Reply-To), quand elle a donné son e-mail.
- Un seul avis par demande (une demande renvoyée au retour de la connexion n'en refait pas), au plus 120 avis par heure.
- Anti-robots : champ piège caché et délai minimum de 3 secondes (adhésion, partenariat, Kibo, annuaire), limite de 10 demandes par connexion et par 10 minutes.
- Si l'avis échoue (secret absent, adresse non vérifiée), la demande est quand même gardée dans `/gestion.html`.

Rien de plus à régler que pour l'accusé de réception : le secret `ADRESSE_RECEPTION` sert aux deux.

## Journaux

Page de gestion (apsasante.com/gestion.html), rubrique **Accusés de réception** : les 100 derniers essais (adresse masquée), avec le résultat (envoyé, non envoyé, refusé) et la raison exacte (déjà un accusé dans les 24 h, erreur Cloudflare, réponse de Brevo…). Le bouton « Remettre le compteur à zéro » permet de refaire un essai tout de suite avec la même adresse.


`observability` est activé dans `wrangler.jsonc` : Workers et Pages > apsasante > Observabilité (ou Logs) montre les lignes « accusé de réception envoyé », « accusé non envoyé : … » ou « accusé refusé par Cloudflare : … » avec la raison.
