# Lisolo

Application d'**appels et de messages par internet**, avec un **second numéro**, créée par **APSA (Actions pour la Promotion de la Santé en Afrique)**. « Lisolo » veut dire « conversation » en lingala.

Inspirée des fonctions publiques des applications de second numéro (comme Telicall), mais **avec son propre nom, son propre code, ses propres textes et le logo APSA**. Rien n'est copié de Telicall.

## Ce qui marche aujourd'hui, sans fournisseur télécom

- Comptes (e-mail + mot de passe), plusieurs appareils par compte, liste des appareils, déconnexion à distance, suppression du compte récupérable pendant 30 jours.
- **Numéro Lisolo à 8 chiffres** donné à chaque compte : il ne change pas, il sert à être appelé et à recevoir des messages.
- **Appels audio entre utilisateurs Lisolo** (WebRTC, de pair à pair), gratuits : sonnerie, réponse, refus, muet, raccrocher, appel manqué, « occupé », tous les appareils du compte sonnent, l'appel s'arrête sur les autres quand on répond sur un.
- **Messages** entre utilisateurs, en direct, avec non-lus.
- Contacts, blocage (un numéro bloqué ne peut plus appeler ni écrire), historique des appels, signalement d'abus.
- Notifications quand l'application est fermée (Web Push), une fois les clés VAPID réglées.
- **Abonnement** : 30 jours d'essai gratuit, puis abonnement (prix proposés : 2 $ par mois, 20 $ par an, à confirmer). Sans abonnement, on reçoit toujours les appels et messages, mais on ne peut plus appeler ni écrire.
- Paiement Airtel Money **+243 999 870 833** avec preuve sur WhatsApp, mention « Bientôt disponibles : Visa · M-Pesa · Orange Money · Mastercard · PayPal · MTN Mobile Money », code d'activation APSA (préfixe **LI1**) ou activation directe dans Gestion APSA.
- **Solde prépayé** en dollars (rechargé par APSA après paiement), **codes cadeaux** (crédit ou jours d'abonnement), historique du solde.
- **Gestion APSA** (administrateur) : tableau de bord, recherche des comptes, créditer un solde, prolonger un abonnement, suspendre, codes cadeaux, tarifs par pays, réglages (prix, fournisseur, limites anti-abus), signalements, journal de toutes les actions.
- Français et anglais, bouton **Partager** APSA, application installable (téléphone et ordinateur), guide d'utilisation FR et EN.

## Ce qui attend un fournisseur télécom (préparé, éteint)

Numéros virtuels (États-Unis, Royaume-Uni, Canada…), appels et SMS reçus sur ces numéros, SMS envoyés, appels vers tous les téléphones payés à la minute avec le solde, numéro partagé APSA qui change à chaque appel (pool), vérification du numéro personnel par SMS ou WhatsApp, renouvellement mensuel des numéros, pause puis libération si le solde manque.
Le code est écrit pour **Twilio**. Tout reste fermé tant que les secrets Twilio ne sont pas réglés **et** que « Fournisseur actif » n'est pas coché dans Gestion APSA > Réglages. Voir **FOURNISSEUR.md**.
Ces parties n'ont pas été essayées avec un vrai compte Twilio (seulement avec de faux réglages et des signatures de test).

## Mise en ligne (Cloudflare Workers)

1. Cloudflare > Workers > Créer > Importer un dépôt GitHub > `JACK_M`, branche `claude/lisolo`, **dossier racine : `lisolo`**. La base D1 `lisolo` et la « ligne » (Durable Object) sont créées au premier déploiement.
2. Worker `lisolo` > Paramètres > Variables et secrets : ajoutez le secret **`ADMIN_CODE`** (un code que vous seul connaissez). Ouvrez l'application, « Créer un compte », dépliez « Je suis l'administrateur APSA » et tapez ce code : votre compte devient administrateur.
3. Facultatif, conseillé : relais TURN pour les réseaux difficiles. Cloudflare > Realtime > TURN : créez une clé, puis ajoutez `TURN_KEY_ID` (variable) et `TURN_KEY_API_TOKEN` (secret).
4. Facultatif : notifications application fermée. Lancez `node outils/cles-vapid.js` sur votre ordinateur, puis ajoutez `VAPID_PRIVEE` (secret) et `VAPID_PUBLIQUE` (variable).

## Tests

`tests/test.js` : 60 vérifications du serveur (comptes, signalisation des appels sur deux appareils, messages, blocage, abonnement, solde, codes cadeaux, administration, webhooks Twilio signés, facturation à la minute commencée, suppression et restauration). Lancer un serveur local avec `wrangler dev` (avec `ADMIN_CODE=code-admin-test-123` et des valeurs `TWILIO_*` de test), puis `node tests/test.js`.

## À savoir

- Lisolo **ne permet pas d'appeler les numéros d'urgence**.
- Les traductions anglaises sont faites par l'IA, à faire relire.
- Avant d'ouvrir les numéros et les appels vers téléphones en RDC ou au Rwanda, vérifier les règles de l'ARPTC (RDC) et de la RURA (Rwanda) et obtenir les devis écrits du fournisseur (voir le rapport Telicall du 21 décembre 2026).
