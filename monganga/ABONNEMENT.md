# Monganga : abonnement (version APSA)

Même principe que APSA Clinique et Kibo.

1. **30 jours d'essai gratuit** à partir du premier jour d'utilisation sur l'appareil. Toutes les fonctions sont ouvertes.
2. Ensuite, **abonnement mensuel**. Sans abonnement, les nouvelles consultations et la page Téléconsultations sont fermées ; les dossiers, les documents et le conseil d'urgence restent accessibles.
3. **Payer** : écran Abonnement > Airtel Money **+243 999 870 833** (bouton Copier le numéro), motif = nom du titulaire, puis bouton **Envoyer la preuve sur WhatsApp** (message prêt vers le +243 999 870 833).
4. Sous le numéro : « Bientôt disponibles : Visa · M-Pesa · Orange Money · Mastercard · PayPal · MTN Mobile Money » en gris, sans logos, et la phrase sur le communiqué.
5. **Code d'activation** : APSA vérifie le paiement, crée le code dans **Gestion APSA > Créer un code d'activation**, l'envoie par WhatsApp. Le client le colle dans **J'ai un code d'activation** > Activer.

## Prix (proposés, à confirmer par Jacques)

Repris du plan marketing APSA du 19 décembre 2026 :

| Formule | Prix proposé |
|---|---|
| Monganga Patient | 1 $ par mois |
| Monganga Pro (soignants, structures) | 5 $ par mois, ouvre aussi la version patients |

Les prix sont dans `app/abonnement.js` (`MG_ABO.formules`). Mettre `prixAConfirmer: false` une fois les prix décidés.

## Codes

- Préfixe **MG1**, signés avec la clé privée APSA (secret Cloudflare `CLE_PRIVEE_JWK`, la même que APSA Clinique et Kibo). Monganga les vérifie avec la clé publique de `app/abonnement.js`.
- Charge : `{ v: 1, a: "monganga-patient" | "monganga-pro", c: titulaire, d: fin AAAA-MM-JJ, f, e, i }`. Le nom du titulaire doit être le même dans l'application (accents et majuscules ignorés).
- Un code d'une autre application APSA (SC1, KB1) ne marche pas dans Monganga.

## À ajouter au programme de paiement (branche `site-apsasante`, `paiement/worker.js`)

Pour que **Gestion APSA** puisse créer les codes Monganga, la liste `APPS` doit contenir (prix à confirmer) :

```js
  "monganga-patient": { nom: "Monganga Patient", prefixe: "MG1", formules: [["1 mois", 31, 1]] },
  "monganga-pro": { nom: "Monganga Pro (soignants)", prefixe: "MG1", formules: [["1 mois", 31, 5]] },
```

Ce changement n'est pas encore fait : il touche le site APSA en ligne.
