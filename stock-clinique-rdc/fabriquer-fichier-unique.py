#!/usr/bin/env python3
"""Fabrique StockClinique.html : un seul fichier qui marche sans serveur ni internet.
Il contient index.html, les scripts, l'icône et le guide (PDF et Word) intégrés.
Usage : python3 fabriquer-fichier-unique.py  (depuis le dossier stock-clinique)"""
import base64, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode()
s = open('index.html', encoding='utf-8').read()
s = s.replace('<link rel="manifest" href="manifest.webmanifest">\n', '').replace('<link rel="apple-touch-icon" href="icone-192.png">\n', '')
s = s.replace('<link rel="icon" href="icone.svg" type="image/svg+xml">', '<link rel="icon" href="data:image/svg+xml;base64,' + b64('icone.svg') + '" type="image/svg+xml">')
LANGUES_GUIDE = ['fr', 'en', 'sw', 'ln', 'lua', 'kg', 'es', 'hi', 'zh', 'bm', 'wo', 'rw', 'ar', 'pt', 'de', 'it', 'ha', 'yo', 'ig', 'ff', 'tw', 'ht', 'ja', 'ko', 'id', 'vi', 'th', 'bn', 'ur']
# Word (petit) pour toutes les langues ; PDF seulement pour les langues de la région (sinon le fichier unique
# dépasse 12 Mo). Les autres PDF s'ouvrent depuis le site quand il y a internet.
PDF_INTEGRES = ['fr', 'en', 'sw', 'ln', 'lua', 'kg', 'rw']
guide = {f'{l}.{x}': b64(f'guide/GUIDE-UTILISATION-{l}.{x}') for l in LANGUES_GUIDE for x in ['pdf', 'docx'] if x == 'docx' or l in PDF_INTEGRES}
for f in ['langues.js', 'langues-ln.js', 'guide.js', 'langues-plus.js', 'langues-monde.js', 'abonnement.js', 'zxing.min.js', 'app.js']:
    a = f'<script src="{f}"></script>'
    assert a in s, a
    js = open(f, encoding='utf-8').read().replace('</script', '<\\/script')
    if f == 'guide.js':
        js += '\nwindow.GUIDE_FICHIERS = ' + json.dumps(guide) + ';'
    s = s.replace(a, '<script>\n' + js + '\n</script>')
# Bouton « Partager » : le script garde ses réglages (data-cible, data-url…)
import re
_m = re.search(r'<script src="partage-apsa.js"([^>]*)></script>', s)
assert _m, 'partage-apsa.js'
_js = open('partage-apsa.js', encoding='utf-8').read().replace('</script', '<\\/script')
s = s[:_m.start()] + '<script' + _m.group(1) + '>\n' + _js + '\n</script>' + s[_m.end():]
for f in ['logo.png', 'logo-embleme.png', 'logo-apsa.png', 'logo-apsa-complet.png']:
    s = s.replace('"' + f + '"', '"data:image/png;base64,' + b64(f) + '"')
open('StockClinique.html', 'w', encoding='utf-8').write(s)
print('StockClinique.html :', len(s.encode()) // 1024, 'Ko')
