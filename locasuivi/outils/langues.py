import json, re, sys
sys.path.insert(0, ".")
from guides import GUIDE, RELANCE
fr = json.load(open("chaines.json"))
META = {"fr": ("Français", "fr-FR", False), "en": ("English", "en-GB", False), "sw": ("Kiswahili", "sw-CD", True), "ln": ("Lingála", "fr-CD", True), "lua": ("Tshiluba", "fr-CD", True), "kg": ("Kikongo", "fr-CD", True)}
ph = lambda s: sorted(re.findall(r"\{\w+\}", s))
out = {}
for k, (nom, loc, rel) in META.items():
    L = {"nom": nom, "locale": loc}
    if rel: L["relire"] = True
    if k != "fr":
        t = {}
        if k in ("en", "sw", "ln"):
            lignes = open(f"{k}.txt", encoding="utf8").read().rstrip("\n").split("\n")
            assert len(lignes) == len(fr), (k, len(lignes))
            for a, b in zip(fr, lignes): t[a] = b.replace("\\n", "\n")
        else:
            for l in open(f"{k}.txt", encoding="utf8").read().strip().split("\n"):
                i, s = l.split("|", 1); t[fr[int(i)]] = s
        nv = json.load(open("nouveaux.json", encoding="utf8")).get(k, {})
        t.update(nv)
        for a, b in t.items():
            if ph(a) != ph(b): print("PLACEHOLDER", k, repr(a), repr(b)); sys.exit(1)
        L["t"] = t
    L["relance"] = RELANCE[k]
    if k in GUIDE: L["guide"] = GUIDE[k]
    out[k] = L
js = "/* Langues de LocaSuivi. Français = référence. Kiswahili, lingala, tshiluba et kikongo : traductions automatiques à faire relire\n   (tshiluba et kikongo partiels : le reste s'affiche en français). Généré par outils/langues.py. */\nwindow.LOCA_LANGUES = " + json.dumps(out, ensure_ascii=False, indent=0) + ";\n"
open(sys.argv[1], "w", encoding="utf8").write(js)
print("ok", {k: len(v.get("t", {})) for k, v in out.items()})
