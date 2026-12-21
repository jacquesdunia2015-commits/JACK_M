# Lisolo : brancher un fournisseur télécom (Twilio)

Les appels et messages **entre utilisateurs Lisolo** n'ont besoin d'aucun fournisseur. Ce fichier concerne seulement : numéros virtuels, SMS, appels vers tous les téléphones, numéro partagé (pool) et vérification du numéro personnel.

Tout est **éteint** tant que les secrets ci-dessous ne sont pas réglés **et** que la case « Fournisseur actif » n'est pas cochée dans Lisolo > Plus > Gestion APSA > Réglages.

## Avant de commencer (à faire par APSA)

1. Demander des **devis écrits** (Twilio, et si possible un autre fournisseur) : prix par numéro et par mois, par minute vers chaque pays, par SMS, et papiers demandés pour chaque pays de numéro.
2. Vérifier les règles de l'**ARPTC** (RDC) et de la **RURA** (Rwanda) pour vendre des appels et des numéros virtuels.
3. Ouvrir le compte Twilio au nom d'APSA, le vérifier, y mettre du crédit (prévoir 300 à 1 000 $ d'avance selon le rapport Telicall). Ces étapes, et les paiements, sont à faire par vous.

## Réglages dans la console Twilio

1. **API key** : Console > Account > API keys > Create (type Standard). Notez le SID (commence par `SK`) et le secret (affiché une seule fois).
2. **TwiML App** (appels sortants depuis l'application) : Console > Voice > TwiML > TwiML Apps > Create. Voice Request URL : `https://VOTRE-ADRESSE-LISOLO/api/twilio/voix-sortant` (méthode POST). Notez son SID (commence par `AP`).
3. **Verify** (code SMS ou WhatsApp pour vérifier le numéro personnel) : Console > Verify > Services > Create. Notez le SID (commence par `VA`).
4. **Numéros partagés (pool)**, facultatif : achetez dans Twilio 1 à 3 numéros qui serviront d'identifiant pour les appels « numéro partagé APSA ». Collez-les dans Gestion APSA > Réglages > « Numéros partagés ».
5. Les numéros achetés **par les clients** dans Lisolo sont réglés automatiquement (appels et SMS reçus envoyés vers Lisolo).

## Secrets dans Cloudflare

Worker `lisolo` > Paramètres > Variables et secrets. Mettez-les en **Secret** (chiffré). Ne les envoyez jamais dans une discussion ou un e-mail.

| Nom | Valeur |
|---|---|
| `TWILIO_ACCOUNT_SID` | Account SID (commence par `AC`) |
| `TWILIO_AUTH_TOKEN` | Auth Token (sert aussi à vérifier que les appels du webhook viennent bien de Twilio) |
| `TWILIO_API_KEY_SID` | SID de l'API key (`SK…`) |
| `TWILIO_API_KEY_SECRET` | secret de l'API key |
| `TWILIO_TWIML_APP_SID` | SID de la TwiML App (`AP…`) |
| `TWILIO_VERIFY_SID` | SID du service Verify (`VA…`), facultatif |

Ensuite : Gestion APSA > Réglages > cochez **Fournisseur actif**, vérifiez les **pays des numéros** (US GB CA par défaut), le **prix d'un numéro par mois** (5 $ proposé), le **prix d'un SMS** (0,10 $ proposé), puis Gestion APSA > **Tarifs** : fixez le prix de vente par minute de chaque pays **au-dessus du coût Twilio**.

## Tarifs de départ (proposés, à confirmer)

| Destination | Coût Twilio relevé (déc. 2026) | Prix de vente proposé |
|---|---|---|
| RD Congo (+243) | 0,87 $ / min | 1,30 $ / min |
| Rwanda (+250) | 0,55 $ / min | 0,85 $ / min |
| États-Unis et Canada (+1) | à confirmer par devis | 0,05 $ / min |
| Royaume-Uni (+44) | à confirmer par devis | 0,15 $ mobile, 0,08 $ fixe |

Chaque minute commencée est due. Avant l'appel, Lisolo calcule la durée permise par le solde et coupe l'appel quand le solde est épuisé.

## Comment ça marche dans le code (`src/worker.js`)

- `/api/twilio/voix-sortant` : appel lancé depuis l'application (Twilio Voice JS SDK). Contrôle du compte, du solde et du tarif, choix de l'identifiant (numéro du client ou pool), limite de durée.
- `/api/twilio/fin-appel` : durée réelle, coût, débit du solde.
- `/api/twilio/voix-entrant` : appel reçu sur un numéro virtuel → sonne dans l'application du titulaire (et notification).
- `/api/twilio/sms-entrant`, `/api/twilio/statut-sms` : SMS reçus et état des SMS envoyés.
- Toutes ces adresses refusent une requête sans signature Twilio valide.
- Tâche quotidienne (6 h, heure de Goma) : renouvellement des numéros avec le solde, mise en pause si le solde manque, libération après 30 jours de pause, effacement des comptes supprimés depuis plus de 30 jours.

## Changer de fournisseur

Si APSA choisit un autre fournisseur (Telnyx, Vonage, un opérateur africain…), seules les fonctions de la partie « Fournisseur télécom » de `src/worker.js` et `demarrerTwilio` / `appelTelephone` dans `app/app.js` sont à adapter. Le reste de l'application ne change pas.
