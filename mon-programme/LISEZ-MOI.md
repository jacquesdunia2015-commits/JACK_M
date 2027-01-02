# Mon programme (/mon-programme/)

Application personnelle de rappels : horaire du jour selon le tour de travail, tâches jour par jour,
couleurs (rouge : pas faite, jaune : en cours, bleu : faite), chronogramme, étapes à cocher,
rappels sonores et vocaux quand l'application est ouverte, notifications quand elle est fermée.

- Adresse non annoncée, pas dans les moteurs de recherche (`_headers`, `robots.txt`).
- Ouverture protégée par un code secret : secret Cloudflare `PROGRAMME_CLE`.
- Le programme lui-même (tâches, horaires) n'est pas dans ce dépôt : il est importé depuis un fichier .json,
  puis gardé sur l'appareil et dans le registre RAPPELS, derrière le code secret (`rappels/rappels.js`).
- Le serveur reçoit seulement les heures des alarmes (sans texte) et envoie chaque minute une notification vide ;
  l'application lit le texte de la tâche sur l'appareil.
