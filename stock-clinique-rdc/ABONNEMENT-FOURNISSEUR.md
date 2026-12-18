# Abonnement Stock Clinique RDC — guide du fournisseur

> **Version RDC** : prix en dollars, paiement par M-Pesa, Orange Money ou Airtel Money (rubrique `mobileMoney` de `abonnement.js`), activation manuelle par code. Les passages ci-dessous sur MTN Rwanda, IremboPay et le serveur automatique concernent la version Rwanda.

Vous êtes le **fournisseur** : vous vendez l'utilisation de l'application aux cliniques
(par exemple les 7 branches de LA MEDICALE), vous recevez les paiements et vous donnez
les codes d'activation.

## Comment ça marche, en bref

```
 CLINIQUE                                   VOUS (fournisseur)
 ────────                                   ──────────────────
 1. Installe l'application
    → essai gratuit (30 jours)
 2. « S'abonner » : choisit la formule,
    paie par MTN MoMo / Airtel Money /
    carte Visa-Mastercard  ───── argent ──▶  3. Vous recevez le paiement
                                               (SMS MoMo / Airtel, ou relevé carte)
 4. Envoie le n° de transaction
    par WhatsApp  ──────────────────────▶    5. Vous vérifiez le paiement, puis dans
                                               l'« Outil du fournisseur » :
                                               nom de la clinique + formule
                                               → « Créer le code »
 7. Colle le code → « Activer »  ◀──────── 6. Vous envoyez le code (WhatsApp)
    L'application est payée jusqu'à
    la date inscrite dans le code.
```

- **Le code fonctionne sans internet.** Il est *signé* avec votre clé privée ; l'application
  vérifie la signature avec la clé publique qu'elle contient. Personne ne peut fabriquer un code
  sans votre clé privée, et on ne peut pas changer la date ou le nom dans un code.
- **Un code est lié au nom de la clinique** (ex. « CLINIQUE LA MEDICALE / NGOMA BRANCH »).
  Il marche sur tous les ordinateurs et téléphones de cette clinique, mais pas pour une autre.
- **Renouvellement** : même chemin. Dans l'outil, bouton « Renouveler » sur la ligne du client :
  la nouvelle période commence à la fin de l'ancienne (le client ne perd aucun jour).
- **Quand l'abonnement se termine** :
  - 14 jours avant : bandeau orange « pensez à renouveler » ;
  - après la date de fin : encore 7 jours d'utilisation normale (bandeau) ;
  - ensuite : **lecture seule** — on peut consulter, imprimer, exporter et sauvegarder,
    mais pas ajouter ni modifier. **Les données ne sont jamais effacées.**
    Dès que le code est entré, tout redevient normal.
  (Ces nombres de jours se changent dans `abonnement.js`.)

## Ce que vous devez faire une fois (mise en place)

1. **Gardez votre clé privée** `CLE-PRIVEE-FOURNISSEUR-stock-clinique.json` en lieu sûr
   (deux copies : ordinateur + clé USB). Ne l'envoyez à personne, ne la mettez pas sur GitHub.
2. **Remplissez `abonnement.js`** : votre nom, numéro WhatsApp, prix des formules,
   code marchand MTN MoMo Pay, numéro / code Airtel Money, lien de paiement par carte.
   Ce qui reste vide n'est pas montré aux clients.
3. **Ouvrez des comptes marchands** :
   - **MTN MoMo Pay** (code marchand) — auprès de MTN Rwanda ;
   - **Airtel Money** (compte marchand) — auprès d'Airtel Rwanda ;
   - **Carte Visa / Mastercard** : un service de paiement en ligne qui vous donne un *lien de paiement*.
     Au Rwanda, **IremboPay** accepte MoMo, Airtel Money, Visa et Mastercard. **Stripe ne semble pas
     ouvert directement aux entreprises du Rwanda** (il faut en général une société à l'étranger) —
     à vérifier sur stripe.com/global avant de compter dessus.
   Ces services demandent en général une entreprise enregistrée (RDB), une pièce d'identité et un compte bancaire.
4. **Vérifiez les codes USSD** (`ussd` dans `abonnement.js`) auprès de MTN et d'Airtel avant de les afficher.
5. Republiez l'application (ou demandez-moi de le faire).

## Votre travail au quotidien

- Ouvrir l'**Outil du fournisseur** (`fournisseur/index.html`), charger la clé privée.
- À chaque paiement reçu : vérifier le montant et le n° de transaction sur votre téléphone /
  relevé, créer le code, l'envoyer par WhatsApp.
- Regarder la liste « Vos clients » : elle montre qui arrive en fin d'abonnement (orange) ou a fini (rouge).
- Exporter la liste (Excel) chaque mois pour votre comptabilité.

## Vos responsabilités de fournisseur

- **Fiscalité** : les ventes d'abonnements sont un revenu (factures, TVA si vous y êtes assujetti, RRA).
- **Contrat / conditions** : prix, durée, ce qui se passe à la fin, aide en cas de problème.
- **Assistance** : aider les cliniques à installer, à sauvegarder, à entrer le code.
- **Données des patients** : elles restent sur les appareils des cliniques ; vous n'y avez pas accès.

## Limites (à connaître)

- **Pas encore automatique** : c'est vous qui vérifiez le paiement et envoyez le code.
  Pour l'automatiser (le code arrive tout seul après le paiement), il faut un petit serveur relié à
  l'API de paiement (IremboPay, MTN MoMo API, Airtel Money API) avec vos comptes marchands.
  Je peux le construire quand vous aurez ces comptes.
- **Essai gratuit** : il est compté sur chaque appareil. Une personne qui efface toutes les données
  de l'appareil peut recommencer un essai (elle perd alors aussi ses données).
- **Ce n'est pas une protection absolue** : un informaticien expert pourrait modifier le code de
  l'application. Pour des cliniques, c'est en pratique suffisant.

## Si la clé privée est perdue ou volée

Dans l'outil, « Créer une nouvelle paire de clés » : la nouvelle clé publique doit être mise dans
`abonnement.js`, l'application republiée, et chaque client doit recevoir un nouveau code.

## Activation automatique après paiement

Le dossier `serveur-abonnement/` contient un petit serveur qui rend l'abonnement **automatique** :
le client paie avec MTN MoMo depuis l'application (demande de paiement sur son téléphone, il tape
son code secret) et l'abonnement s'active tout seul dès que MTN confirme le paiement. Il faut un
compte API MTN MoMo (Collections) et un hébergement. Tout est expliqué dans
`serveur-abonnement/LISEZ-MOI.md`. Tant que `serveur` est vide dans `abonnement.js`,
seule la méthode manuelle est proposée.
