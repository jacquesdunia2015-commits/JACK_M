# Construit la page d'essai privée (démonstration sans serveur) en un seul index.html.
# Usage : python3 outils/page-essai.py   (depuis le dossier lisolo) -> demo/page/
import os, re, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A, OUT = os.path.join(R, "app"), os.path.join(R, "demo", "page")
lire = lambda p: open(p, encoding="utf-8").read()
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(os.path.join(OUT, "guide"))
for f in ["logo-apsa.png", "logo-embleme.png", "icone-192.png", "icone-512.png", "manifest.webmanifest"]: shutil.copy(os.path.join(A, f), OUT)
for f in os.listdir(os.path.join(A, "guide")): shutil.copy(os.path.join(A, "guide", f), os.path.join(OUT, "guide"))
s = lire(os.path.join(A, "index.html"))
s = s.replace("<title>Lisolo · appels et second numéro (APSA)</title>", "<title>Lisolo · page d'essai (APSA)</title>\n<meta name=\"claude:search\" content=\"Page d'essai de Lisolo, une application d'appels et de messages par internet avec un numéro à 8 chiffres. On crée un compte de démonstration, on appelle des contacts simulés, on écrit des messages, on lit le guide d'utilisation et on voit l'abonnement et la gestion. Écrans verts et blancs façon application de téléphone, avec clavier, historique et contacts.\">")
statique = '''<main id="vue">
  <img class="accueil-logo" src="logo-apsa.png" alt="APSA">
  <div class="carte verte"><h1 style="margin-top:0">Lisolo</h1>
   <p>Lisolo (« conversation » en lingala) permet d'appeler et d'écrire par internet, gratuitement entre utilisateurs Lisolo, avec son propre numéro Lisolo à 8 chiffres.</p>
   <p class="petit">Page d'essai : appels simulés, sans son. Ana (démo) répond, Ben (démo) ne répond pas. Rien n'est envoyé sur internet.</p></div>
  <p class="petit centre" id="charge">Chargement…</p>
  <noscript><div class="carte rouge">Cette page a besoin de JavaScript. Ouvrez-la dans Chrome, Edge ou Safari.</div></noscript>
  <p class="coords">APSA · +243 999 870 833 (WhatsApp) · contact@apsasante.com</p>
</main>'''
s = s.replace('<main id="vue"><p class="petit centre">Chargement…</p></main>', statique)
guet = '''<script>
/* Page d'essai : si Lisolo ne démarre pas en 8 secondes, on montre pourquoi */
window.__erreurs = [];
addEventListener("error", function (e) { window.__erreurs.push((e.message || (e.target && e.target.src ? "Fichier non chargé : " + e.target.src.split("/").pop() : "Erreur")) + (e.lineno ? " (ligne " + e.lineno + ")" : "")); }, true);
setTimeout(function () { var v = document.getElementById("charge"); if (v) v.outerHTML = '<div class="carte rouge"><b>Lisolo n\\'a pas pu démarrer.</b><p class="petit">' + (window.__erreurs.join(" · ") || "Aucune erreur visible.").replace(/</g, "&lt;") + '</p><button class="btn" onclick="location.reload()">Réessayer</button></div>'; }, 8000);
</script>'''
app = lire(os.path.join(A, "app.js")).replace('if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => { });', "/* page d'essai : pas de service worker */")
bloc = lambda code, attrs="": "<script%s>\n%s\n</script>" % (attrs, code)
s = s.replace('<script src="guide-texte.js"></script>', guet + "\n" + bloc(lire(os.path.join(R, "demo", "demo.js"))) + "\n" + bloc(lire(os.path.join(A, "guide-texte.js"))))
s = s.replace('<script src="textes-en.js"></script>', bloc(lire(os.path.join(A, "textes-en.js"))))
s = s.replace('<script src="app.js"></script>', bloc(app))
s = s.replace('<script src="partage-apsa.js" data-cible="#partage" data-classe="btn-partage"></script>', bloc(lire(os.path.join(A, "partage-apsa.js")), ' data-cible="#partage" data-classe="btn-partage"'))
assert not re.search(r'<script[^>]*\ssrc=', s), "un script n'est pas inclus"
open(os.path.join(OUT, "index.html"), "w", encoding="utf-8").write(s)
print("ok", len(s))
