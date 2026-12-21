# Lisolo : page d'essai (démonstration)

`demo.js` remplace le serveur par un faux serveur dans le navigateur, pour la page d'essai privée sur claude.ai (qui n'accepte ni serveur, ni micro, ni WebRTC).
Appels simulés sans son : « Ana (démo) » (12345678) répond, « Ben (démo) » (23456789) ne répond pas ; bouton « Recevoir un appel test » ; code cadeau DEMO7.
Pour refaire la page : copier `app/`, ajouter `<script src="demo.js"></script>` avant `textes-en.js` dans `index.html`, enlever l'enregistrement du service worker. Ce fichier n'est pas utilisé par la vraie application.
