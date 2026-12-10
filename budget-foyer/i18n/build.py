#!/usr/bin/env python3
"""Construit app/i18n.js à partir des fichiers de traduction i18n/<langue>.txt.

Chaque ligne : numéro|texte. fr.txt est la référence : les autres langues
doivent avoir les mêmes numéros et garder les mêmes {variables}.
Lancer après toute modification :  python3 i18n/build.py
"""
import json, re, sys, pathlib
here = pathlib.Path(__file__).parent
def load(lang):
    d = {}
    for n, line in enumerate((here / f'{lang}.txt').read_text(encoding='utf-8').splitlines(), 1):
        if not line.strip():
            continue
        k, _, v = line.partition('|')
        if not k.isdigit() or not v:
            sys.exit(f'{lang}.txt ligne {n} : format attendu « numéro|texte »')
        d[int(k)] = v
    return d
fr = load('fr')
out = {'ids': {v: str(k) for k, v in fr.items()}}
ok = True
LANGS = ['en','rw','sw','ln','rn','es','pt','it','de','nl','ru','zh','hi','ar','ja','ko','sv','nb','da','pl','tr','el','ha','yo','wo','bm','ff']
for lang in LANGS:
    d = load(lang)
    missing = sorted(set(fr) - set(d)); extra = sorted(set(d) - set(fr))
    if missing or extra:
        ok = False; print(f'{lang}: manquants {missing} en trop {extra}')
    for k, v in d.items():
        if k in fr and sorted(re.findall(r'\{\w+\}', v)) != sorted(re.findall(r'\{\w+\}', fr[k])):
            ok = False; print(f'{lang} {k}: variables différentes : {v}')
    out[lang] = {str(k): v for k, v in d.items()}
if not ok:
    sys.exit(1)
js = '/* Généré par i18n/build.py : ne pas modifier à la main. */\nwindow.I18N=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
(here.parent / 'app' / 'i18n.js').write_text(js, encoding='utf-8')
print(f'app/i18n.js : {len(fr)} textes, {len(LANGS) + 1} langues')
