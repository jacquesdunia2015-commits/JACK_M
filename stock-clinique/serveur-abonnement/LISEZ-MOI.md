# Serveur d'abonnement automatique — Stock Clinique

Avec ce serveur, l'abonnement s'active **tout seul** dès que le client a payé :

1. Dans l'application, le client touche **💳 Abonnement**, choisit la formule, écrit son numéro
   MTN Mobile Money et touche **⚡ Payer et activer automatiquement**.
2. Le serveur demande le paiement à MTN (API MoMo « Collections », *request to pay*).
   Le client reçoit une fenêtre sur son téléphone et tape son **code secret MoMo**.
3. Dès que MTN confirme le paiement, le serveur **signe le code d'activation** avec votre clé
   privée et l'application l'enregistre toute seule. Pour un renouvellement, la nouvelle période
   commence après la fin de l'abonnement en cours.

Si l'application est fermée pendant le paiement, le code est récupéré à la prochaine ouverture.
La méthode manuelle (payer au numéro, envoyer la preuve par WhatsApp, recevoir un code) reste
proposée en dessous, au cas où.

> **Important.** Un envoi d'argent vers un numéro MoMo **personnel** ne prévient aucun système :
> il ne peut pas être vérifié automatiquement. Le paiement automatique passe par l'API MoMo de
> MTN : l'argent arrive sur le compte **MoMo Pay / Collections** de votre entreprise.

## Ce qu'il vous faut

1. **Un compte API MTN MoMo (Collections)** pour le Rwanda :
   - créez un compte sur https://momodeveloper.mtn.com et abonnez-vous au produit *Collections*
     (vous obtenez la *subscription key*) ; essayez d'abord dans le bac à sable (*sandbox*) ;
   - pour les vrais paiements, demandez à **MTN Rwanda** l'accès « production » (go-live) :
     il faut en général une entreprise enregistrée à RDB, un compte MoMo Pay marchand et un
     contrat. MTN vous donne alors l'*API user*, l'*API key* et la *subscription key* de production.
2. **Un hébergement** pour ce serveur (toujours en ligne, adresse `https://`), par exemple Render,
   Railway, un petit VPS… Node.js 18 ou plus, aucune autre installation.
3. **Votre clé privée** (le fichier `CLE-PRIVEE-FOURNISSEUR-stock-clinique.json`). Elle est donnée
   au serveur par une variable d'environnement secrète. **Ne la mettez jamais dans git.**

## Réglages (variables d'environnement)

| Variable | Exemple | Rôle |
|---|---|---|
| `MOMO_MODE` | `simulation`, `sandbox` ou `production` | `simulation` : aucun appel à MTN, paiement accepté après 6 s (un numéro finissant par 000 simule un refus) |
| `MOMO_SUBSCRIPTION_KEY` | `abc123…` | clé d'abonnement *Collections* (secrète) |
| `MOMO_API_USER` | `uuid…` | API user (secret) |
| `MOMO_API_KEY` | `…` | API key (secrète) |
| `MOMO_CIBLE` | `mtnrwanda` | environnement MTN (`sandbox` en bac à sable ; à confirmer avec MTN en production) |
| `DEVISE` | `RWF` | `EUR` obligatoire en bac à sable |
| `FORMULES` | `[{"nom":"1 mois","jours":31,"prix":15000},{"nom":"3 mois","jours":92,"prix":40000},{"nom":"12 mois","jours":366,"prix":150000}]` | **mêmes formules, même ordre** que dans `abonnement.js`. Les prix du serveur font foi |
| `CLE_PRIVEE_JWK` | contenu du fichier de clé privée | secret |
| `ORIGINES` | `*` | adresses autorisées à appeler le serveur (laisser `*` pour que le fichier StockClinique.html marche aussi) |
| `DOSSIER_DONNEES` | `/data` | où écrire `paiements.json` (registre de tous les paiements) |
| `PORT` | `8787` | fourni automatiquement par la plupart des hébergeurs |

## Essayer sur votre ordinateur

```bash
cd stock-clinique/serveur-abonnement
MOMO_MODE=simulation CLE_PRIVEE_FICHIER=/chemin/CLE-PRIVEE-FOURNISSEUR-stock-clinique.json \
FORMULES='[{"nom":"1 mois","jours":31,"prix":15000},{"nom":"3 mois","jours":92,"prix":40000},{"nom":"12 mois","jours":366,"prix":150000}]' \
node serveur.js
```

Puis, dans `abonnement.js` de l'application : `serveur: "http://localhost:8787"` et les mêmes prix.

## Mettre en service

1. Déployez ce dossier chez l'hébergeur (commande de démarrage : `node serveur.js`) avec les
   variables ci-dessus, en `MOMO_MODE=sandbox` d'abord, puis `production`.
2. Vérifiez : `https://votre-adresse/api/sante` doit répondre `{"ok":true,…}`.
3. Dans `abonnement.js`, mettez `serveur: "https://votre-adresse"` et les prix des formules,
   puis refaites le fichier unique : `python3 fabriquer-fichier-unique.py`.
4. Faites un vrai paiement d'essai avec la plus petite formule.

## Suivi

Chaque paiement est noté dans `paiements.json` (clinique, formule, montant, téléphone, statut,
date de fin accordée, n° de transaction MTN). Gardez une copie de ce fichier : c'est votre
registre de ventes. Le serveur limite les demandes répétées (6 par appareil et 3 par numéro
toutes les 10 minutes).
