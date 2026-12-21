# Lisolo : abonnement et paiements

Même principe que les autres applications APSA, mais vérifié sur le serveur.

1. **30 jours d'essai gratuit** à la création du compte (réglable dans Gestion APSA > Réglages).
2. Ensuite, abonnement. **Prix proposés, à confirmer par APSA : 2 $ par mois, 20 $ par an** (Telicall vend son numéro 4,99 $ par mois ou 29,99 $ par an en RDC). Modifiables dans Gestion APSA > Réglages, sans toucher au code.
3. Sans abonnement : on **reçoit** toujours appels et messages ; on ne peut plus **appeler ni écrire** aux autres utilisateurs.
4. **Payer** : écran Abonnement > Airtel Money **+243 999 870 833** (bouton Copier le numéro), puis **Envoyer la preuve sur WhatsApp** (message prêt avec le nom et le numéro Lisolo du client). Sous le numéro, en gris : « Bientôt disponibles : Visa · M-Pesa · Orange Money · Mastercard · PayPal · MTN Mobile Money » et la phrase sur le communiqué.
5. **Activer**, au choix :
   - le plus simple : **Gestion APSA > Comptes** > chercher le client > **Prolonger l'abonnement** (31 jours = 1 mois, 365 = 1 an) ;
   - ou un **code d'activation** signé APSA, préfixe **LI1**, au nom du compte (ou à son e-mail). Charge : `{ v: 1, a: "lisolo", c: titulaire, d: fin AAAA-MM-JJ }`. Chaque code ne sert qu'une fois.

## Solde

Le solde (en dollars) paie les appels vers téléphones, les SMS et les numéros virtuels, quand le fournisseur sera branché. APSA le recharge après un paiement Airtel Money : Gestion APSA > Comptes > **Créditer le solde**. Chaque mouvement est gardé (client et journal).

## Codes cadeaux

Gestion APSA > Codes cadeaux : crédit en dollars et/ou jours d'abonnement, nombre de personnes, date de fin.

## À ajouter au programme de paiement APSA (pas encore fait)

Pour que **Gestion APSA** du site (branche `site-apsasante`, `paiement/worker.js`) crée aussi les codes LI1, ajouter à la liste `APPS` (prix à confirmer) :

```js
  "lisolo": { nom: "Lisolo", prefixe: "LI1", formules: [["1 mois", 31, 2], ["12 mois", 366, 20]] },
```

Ce changement touche le site APSA en ligne : il n'est pas fait ici. La prolongation directe dans la Gestion APSA de Lisolo suffit pour commencer.
