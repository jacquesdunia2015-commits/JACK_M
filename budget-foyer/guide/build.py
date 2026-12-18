#!/usr/bin/env python3
"""Construit les guides d'utilisation app/guide*.html à partir de guide/<langue>.html.

guide/_head.html : en-tête commun (styles). guide/<langue>.html : contenu de <main>.
Dans le contenu : {pdf} = lien du PDF de cette langue, {langs} = liste des langues de l'application.
Lancer après toute modification :  python3 guide/build.py
"""
import pathlib, re, html
here = pathlib.Path(__file__).parent
app = here.parent / 'app'

# langue : (nom affiché, fichier HTML, fichier PDF, description pour la recherche)
GUIDES = {
    'fr': ('Français', 'guide.html', 'Guide-Budget-du-foyer.pdf',
           "Guide d'utilisation en français simple de l'application Budget du foyer : installer l'application, saisir revenus et dépenses, suivre le journal, épargner pour ses projets, noter ses dettes, lire les conseils et gérer l'abonnement. Page imprimable sobre en noir et rouge brique."),
    'en': ('English', 'guide-en.html', 'Guide-Budget-du-foyer-en.pdf',
           'User guide in plain English for the Household budget app: install it, enter income and spending, keep the journal, save for projects, track debts, read the advice and manage the subscription.'),
    'rw': ('Ikinyarwanda', 'guide-rw.html', 'Guide-Budget-du-foyer-rw.pdf',
           "Igitabo cyo gukoresha porogaramu y'ingengo y'imari y'urugo mu Kinyarwanda cyoroshye."),
    'sw': ('Kiswahili', 'guide-sw.html', 'Guide-Budget-du-foyer-sw.pdf',
           'Mwongozo wa kutumia programu ya bajeti ya nyumbani kwa Kiswahili rahisi.'),
    'ln': ('Lingála', 'guide-ln.html', 'Guide-Budget-du-foyer-ln.pdf',
           'Buku ya kosalela aplikasyo ya bozwi ya ndako na Lingala ya pete.'),
    'rn': ('Ikirundi', 'guide-rn.html', 'Guide-Budget-du-foyer-rn.pdf',
           "Igitabu co gukoresha porogarama y'ingengo y'urugo mu Kirundi coroshe."),
    'es': ('Español', 'guide-es.html', 'Guide-Budget-du-foyer-es.pdf', 'Guía de uso en español sencillo de la aplicación Presupuesto del hogar.'),
    'pt': ('Português', 'guide-pt.html', 'Guide-Budget-du-foyer-pt.pdf', 'Guia de utilização em português simples da aplicação Orçamento do lar.'),
    'it': ('Italiano', 'guide-it.html', 'Guide-Budget-du-foyer-it.pdf', "Guida all'uso in italiano semplice dell'app Bilancio di casa."),
    'de': ('Deutsch', 'guide-de.html', 'Guide-Budget-du-foyer-de.pdf', 'Anleitung in einfachem Deutsch für die App Haushaltsbudget.'),
    'nl': ('Nederlands', 'guide-nl.html', 'Guide-Budget-du-foyer-nl.pdf', 'Handleiding in eenvoudig Nederlands voor de app Huishoudbudget.'),
    'ru': ('Русский', 'guide-ru.html', 'Guide-Budget-du-foyer-ru.pdf', 'Руководство на простом русском языке по приложению «Семейный бюджет».'),
    'zh': ('中文', 'guide-zh.html', 'Guide-Budget-du-foyer-zh.pdf', '家庭预算应用的简明中文使用指南。'),
    'hi': ('हिन्दी', 'guide-hi.html', 'Guide-Budget-du-foyer-hi.pdf', 'घर का बजट ऐप की आसान हिन्दी में उपयोग गाइड।'),
    'ar': ('العربية', 'guide-ar.html', 'Guide-Budget-du-foyer-ar.pdf', 'دليل استخدام تطبيق ميزانية الأسرة بلغة عربية بسيطة.'),
    'ja': ('日本語', 'guide-ja.html', 'Guide-Budget-du-foyer-ja.pdf', '家計簿アプリのやさしい日本語の使い方ガイド。'),
    'ko': ('한국어', 'guide-ko.html', 'Guide-Budget-du-foyer-ko.pdf', '가계부 앱의 쉬운 한국어 사용 설명서.'),
    'sv': ('Svenska', 'guide-sv.html', 'Guide-Budget-du-foyer-sv.pdf', 'Användarguide på enkel svenska för appen Hushållsbudget.'),
    'nb': ('Norsk', 'guide-nb.html', 'Guide-Budget-du-foyer-nb.pdf', 'Brukerveiledning på enkel norsk for appen Husholdningsbudsjett.'),
    'da': ('Dansk', 'guide-da.html', 'Guide-Budget-du-foyer-da.pdf', 'Brugervejledning på enkelt dansk til appen Husholdningsbudget.'),
}
# Langues de l'application (noms propres, comme dans le sélecteur).
APP_LANGS = ['Français', 'English', 'Ikinyarwanda', 'Kiswahili', 'Lingála', 'Ikirundi', 'Español', 'Português',
             'Italiano', 'Deutsch', 'Nederlands', 'Русский', '中文', 'हिन्दी', 'العربية', '日本語', '한국어', 'Svenska', 'Norsk', 'Dansk']

RTL = {'ar'}
head = (here / '_head.html').read_text(encoding='utf-8')
head = head.replace('.toc{', '.langs{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:15px;margin:0 0 18px}.langs b{color:var(--soft)}\n.toc{', 1)
head = head.replace('@media print{.toc,.back{', '@media print{.toc,.back,.langs{', 1)
for lang, (name, out, pdf, desc) in GUIDES.items():
    body = (here / f'{lang}.html').read_text(encoding='utf-8')
    for k in ('{pdf}', '{langs}'):
        if k not in body:
            raise SystemExit(f'guide/{lang}.html : {k} manquant')
    body = body.replace('{pdf}', pdf).replace('{langs}', ', '.join(APP_LANGS))
    title = re.search(r'<h1>(.*?)</h1>', body).group(1)
    switch = '<p class="langs">' + ''.join(
        f'<b>{n}</b>' if l == lang else f'<a href="{o}" hreflang="{l}" lang="{l}">{n}</a>'
        for l, (n, o, _, _) in GUIDES.items()) + '</p>\n'
    body = body.replace('</p>\n', '</p>\n' + switch, 1)  # après le lien « retour »
    h = head.replace('<html lang="fr">', f'<html lang="{lang}"' + (' dir="rtl"' if lang in RTL else '') + '>', 1)
    h = re.sub(r'<title>.*?</title>', f'<title>{html.escape(title)}</title>', h, count=1)
    h = re.sub(r'(<meta name="claude:search" content=")[^"]*', lambda m: m.group(1) + html.escape(desc), h, count=1)
    (app / out).write_text(h + '<main>\n' + body + '</main>\n</body>\n</html>\n', encoding='utf-8')
    print('app/' + out)
