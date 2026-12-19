import sys, json, re, os
src = open(sys.argv[1], encoding="utf-8").read()
seg = src[src.index('LECONS = ['):src.index('\ndef shade(')]
ns = {}
from fractions import Fraction as F
ns['F'] = F
exec(seg, ns); enafep = ns['LECONS']
sec = []
for f in sys.argv[2:4]:
    n2 = {}; exec(open(f, encoding="utf-8").read(), n2); sec += n2['LECONS']
OPT = {"S01": "toutes", "S02": "scientifique", "S03": "scientifique", "S04": "commerciale", "S05": "pedagogique", "S06": "litteraire", "S07": "sociale", "S08": "technique"}
out = []
def clean(L):
    return {k: L[k] for k in ("titre","matiere","duree","objectifs","retenir","explication","exemples","qcm","defi","defi_corr")}
for i, L in enumerate(enafep, 1):
    d = clean(L); d.update(id="E%02d" % i, niveau="6P", examen="ENAFEP", option="toutes", pdf="lecons/%s.pdf" % L["fichier"]); out.append(d)
for L in sec:
    code = L["fichier"][:3]
    d = clean(L); d.update(id=code, niveau="4H", examen="Examen d'État", option=OPT[code], pdf="lecons/%s.pdf" % L["fichier"]); out.append(d)
open(sys.argv[4], "w", encoding="utf-8").write("/* Leçons provisoires APSA, en attente de validation par des enseignants. Généré par outils/export_lecons.py */\nwindow.BOY_LECONS = " + json.dumps(out, ensure_ascii=False, indent=0) + ";\n")
print(len(out), "leçons")
