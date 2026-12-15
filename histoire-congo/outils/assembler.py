# Assemble toute l'application en un seul fichier HTML autonome : Encyclopedie-histoire-Congo.html
# Usage : python3 outils/assembler.py
import re, sys, os
src = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
out = os.path.join(src, "Encyclopedie-histoire-Congo.html")
html = open(os.path.join(src, 'index.html'), encoding='utf8').read()
css = open(os.path.join(src, 'css/style.css'), encoding='utf8').read().replace('</style', '<\\/style')
html, n = re.subn(r'<link rel="stylesheet" href="css/style.css">', lambda m: '<style>\n' + css + '\n</style>', html)
assert n == 1
def js(m):
    f = m.group(1)
    code = open(os.path.join(src, f), encoding='utf8').read().replace('</script', '<\\/script')
    return '<script>/* ' + f + ' */\n' + code + '\n</script>'
html, n = re.subn(r'<script src="(js/[^"]+)"></script>', js, html)
assert n == 19, n
assert 'src="js/' not in html and 'href="css/' not in html
open(out, 'w', encoding='utf8').write(html)
print(n, 'scripts inlined,', os.path.getsize(out), 'bytes')
