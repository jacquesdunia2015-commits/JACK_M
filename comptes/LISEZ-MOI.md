# Comptes utilisateurs de l'APSA

Un seul compte pour le site **apsasante.com** et les applications **APSA Clinique** (RDC et internationale) et **Kibo**.

- `comptes.js` : le service, branché dans `paiement/worker.js` aux adresses `/api/compte/…`. Les comptes sont gardés dans le registre Cloudflare (Durable Object `Caisse`, tables `comptes` et `jetons`), jamais dans ce dépôt public.
- `compte-apsa.js` : la partie navigateur (champs du formulaire, calcul du mot de passe, file d'attente hors ligne). Copies identiques dans `app/` et `kibo/app/` pour marcher sans internet : après un changement, recopier le fichier dans ces deux dossiers.
- `../compte/` : la page **Mon compte** du site (connexion, inscription, mot de passe oublié, nouveau mot de passe). Lien « Mon compte » dans le menu de l'accueil. Sur cette page, l'e-mail est obligatoire à l'inscription. `?retour=/#formation-CLE` (ou `/#formations`) ramène à la formation après la connexion ou l'inscription : les formations de l'accueil sont réservées aux comptes connectés (voir `formations/LISEZ-MOI.md`).
- `../gestion.html`, rubrique **Comptes utilisateurs** : liste, recherche, export CSV, mot de passe provisoire, suppression.

## Ce que voit la personne

- **Inscription** : prénom, nom, téléphone avec l'indicatif du pays (+243 choisi d'avance sur le site et APSA Clinique RDC ; à choisir dans les éditions internationales et Kibo), e-mail (facultatif, recommandé), mot de passe (8 caractères au moins, dont un chiffre), case « J'accepte que l'APSA garde mes coordonnées » (obligatoire).
- **Connexion** : e-mail ou numéro de téléphone (+243…, 0… ou sans le 0), et mot de passe.
- **Mot de passe oublié** : un lien envoyé à l'adresse e-mail du compte, à usage unique, valable une heure. Sans e-mail : la personne écrit à contact@apsasante.com et l'APSA lui donne un **mot de passe provisoire** (page de gestion), qu'elle doit changer à la connexion suivante.

## Ce que reçoit l'APSA

À chaque inscription, un e-mail arrive dans la boîte de l'APSA (secret `ADRESSE_RECEPTION`, comme pour les formulaires du site) : application, prénom, nom, téléphone, e-mail, date. **Jamais le mot de passe.**

## Sécurité

- Le mot de passe ne quitte jamais l'appareil : le navigateur en tire une « preuve » (PBKDF2-SHA-256, 100 000 tours, sel propre au compte) ; le serveur ne garde que l'empreinte SHA-256 de cette preuve. Personne ne peut lire un mot de passe, ni l'APSA, ni Cloudflare.
- 10 essais ratés en 10 minutes bloquent le compte pendant 10 minutes ; 100 bloquent la connexion (adresse internet). Inscriptions : 30 par heure et par connexion ; liens « mot de passe oublié » : 3 par heure et par compte.
- Un compte inconnu reçoit un sel factice toujours identique, et « mot de passe oublié » répond la même chose qu'il y ait un compte ou non : on ne peut pas deviner qui est inscrit.

## Applications

- **APSA Clinique** : le compte de l'appareil devient le compte APSA (e-mail ou téléphone + mot de passe). L'application marche toujours sans internet : la connexion se vérifie d'abord sur l'appareil, puis auprès de l'APSA si elle échoue (cas d'un mot de passe changé par le lien ou donné par l'APSA ; le mot de passe de l'appareil est alors remis à jour). Une inscription faite sans internet part dès que la connexion revient. Les comptes créés avant cette version gardent leur nom d'utilisateur ; dans Réglages, « Créer mon compte APSA » les relie. Les comptes du personnel (partage entre téléphones) ne changent pas.
- **Kibo** : à la création du compte Kibo, la personne remplit aussi ses coordonnées APSA ; le compte APSA prend le même mot de passe. La connexion accepte l'e-mail ou le téléphone. Les données de Kibo restent chiffrées avec le mot de passe : en cas d'oubli, c'est toujours le code de secours qui les rouvre.

## Réglage Cloudflare à faire une fois : envoyer les liens « mot de passe oublié »

Cloudflare (plan gratuit) n'envoie des e-mails qu'aux adresses vérifiées : il ne peut pas écrire aux clients. Les liens partent donc par **Brevo** (déjà relié à apsasante.com, 300 e-mails par jour gratuits) :

1. Brevo : menu en haut à droite, **SMTP et API**, onglet **Clés API**, **Générer une nouvelle clé API**, nom « Cloudflare APSA ». Copier la clé.
2. Cloudflare : **Workers et Pages**, `apsasante`, **Settings**, **Variables and Secrets**, **Add**, type **Secret**, nom `BREVO_API_KEY`, coller la clé, **Deploy**.
3. Si Brevo bloque l'envoi (adresse internet inconnue) : Brevo, **Sécurité**, **IP autorisées**, désactiver le blocage des adresses inconnues.

Tant que ce secret manque, la page de gestion l'indique ; à chaque demande de lien, l'APSA reçoit un avis pour donner un mot de passe provisoire. (Autre possibilité : passer au plan Workers payant et activer Email Sending pour apsasante.com ; le service l'utilise tout seul.)

## Essais

```
npx wrangler dev --local --port 8787        # avec JETON_ADMIN dans .dev.vars
node tests-comptes/test.js http://localhost:8787 <JETON_ADMIN>
```
