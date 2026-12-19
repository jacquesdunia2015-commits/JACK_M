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
    'pl': ('Polski', 'guide-pl.html', 'Guide-Budget-du-foyer-pl.pdf', 'Przewodnik prostym językiem po aplikacji Budżet domowy.'),
    'tr': ('Türkçe', 'guide-tr.html', 'Guide-Budget-du-foyer-tr.pdf', 'Ev bütçesi uygulamasının sade Türkçe kullanım kılavuzu.'),
    'el': ('Ελληνικά', 'guide-el.html', 'Guide-Budget-du-foyer-el.pdf', 'Οδηγός χρήσης σε απλά ελληνικά για την εφαρμογή Οικογενειακός προϋπολογισμός.'),
    'ha': ('Hausa', 'guide-ha.html', 'Guide-Budget-du-foyer-ha.pdf', 'Jagorar amfani da manhajar kasafin kuɗin gida a Hausa mai sauƙi.'),
    'yo': ('Yorùbá', 'guide-yo.html', 'Guide-Budget-du-foyer-yo.pdf', 'Ìtọ́sọ́nà lílo áàpù ètò ìnáwó ilé ní Yorùbá tó rọrùn.'),
    'wo': ('Wolof', 'guide-wo.html', 'Guide-Budget-du-foyer-wo.pdf', 'Gindikaay jëfandikoo aplikasioŋu budget kër gi ci Wolof bu yomb.'),
    'bm': ('Bamanankan', 'guide-bm.html', 'Guide-Budget-du-foyer-bm.pdf', 'Du bolodacogo porogaramu baarakɛcogo ladilikan Bamanankan nɔgɔman na.'),
    'ff': ('Pulaar', 'guide-ff.html', 'Guide-Budget-du-foyer-ff.pdf', 'Gollirɗe huutoraade jaaɓnirgal ñiiɓirde galle e Pulaar weeɓngal.'),
}
# Langues de l'application (noms propres, comme dans le sélecteur).
APP_LANGS = ['Français', 'English', 'Ikinyarwanda', 'Kiswahili', 'Lingála', 'Ikirundi', 'Español', 'Português',
             'Italiano', 'Deutsch', 'Nederlands', 'Русский', '中文', 'हिन्दी', 'العربية', '日本語', '한국어', 'Svenska', 'Norsk', 'Dansk',
             'Polski', 'Türkçe', 'Ελληνικά', 'Hausa', 'Yorùbá', 'Wolof', 'Bamanankan', 'Pulaar']

RTL = {'ar'}
# nom de la liste des langues, pour les lecteurs d'écran
NAVL = {'fr': 'Langue du guide', 'en': 'Guide language', 'es': 'Idioma de la guía', 'pt': 'Idioma do guia', 'it': 'Lingua della guida',
        'de': 'Sprache der Anleitung', 'nl': 'Taal van de handleiding', 'ru': 'Язык руководства', 'zh': '指南语言', 'hi': 'गाइड की भाषा',
        'ar': 'لغة الدليل', 'ja': 'ガイドの言語', 'ko': '설명서 언어', 'sv': 'Guidens språk', 'nb': 'Språk for veiledningen', 'da': 'Vejledningens sprog',
        'pl': 'Język przewodnika', 'tr': 'Kılavuz dili', 'el': 'Γλώσσα οδηγού', 'sw': 'Lugha ya mwongozo', 'rw': 'Ururimi rw’igitabo',
        'rn': 'Ururimi rw’igitabu', 'ln': 'Monoko ya buku', 'ha': 'Harshen jagora', 'yo': 'Èdè ìtọ́sọ́nà', 'wo': 'Làkku gindikaay bi',
        'bm': 'Ladilikan kan', 'ff': 'Ɗemngal gollirɗe'}
head = (here / '_head.html').read_text(encoding='utf-8')
# En-tête APSA (éditeur de Kibo) : logo, coordonnées sous le logo, nom de l'application. Même bloc dans les PDF et Word (outils/guides_apsa.py).
APSA_CONTACTS = ['WhatsApp / ☎ +243 999 870 833 · contact@apsasante.com', 'apsasante.jacquesdunia2015.workers.dev',
                 'Avenue Mulige n° 29, Kasika, Karisimbi, Goma (Nord-Kivu), RDC']
def nom_app(lang):
    for line in (here.parent / 'i18n' / f'{lang}.txt').read_text(encoding='utf-8').splitlines():
        if line.startswith('0|'):
            return line[2:]
    return 'Budget du foyer'
head = head.replace('</style>', '.apsa{background:#fff;color:#142a22;border:1px solid #d6d2cb;border-radius:10px;padding:12px 14px;margin:0 0 20px;text-align:center}.apsa img{height:64px;width:auto;display:inline-block}.apsa p{margin:4px 0;font-size:14px;line-height:1.45}.apsa .app{font-weight:800;font-size:19px;color:#0a3161;margin-top:8px}\n</style>', 1)
head = head.replace('.toc{', '.langs{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:15px;margin:0 0 18px}.langs b{color:var(--soft)}\n.toc{', 1)
head = head.replace('@media print{.toc,.back{', '@media print{.toc,.back,.langs{', 1)
head = head.replace('.langs{display:flex', 'nav.langs{display:flex', 1)
for lang, (name, out, pdf, desc) in GUIDES.items():
    body = (here / f'{lang}.html').read_text(encoding='utf-8')
    for k in ('{pdf}', '{langs}'):
        if k not in body:
            raise SystemExit(f'guide/{lang}.html : {k} manquant')
    body = body.replace('{pdf}', pdf).replace('{langs}', ', '.join(APP_LANGS))
    title = re.search(r'<h1>(.*?)</h1>', body).group(1)
    switch = f'<nav class="langs" aria-label="{NAVL.get(lang, NAVL["en"])}">' + ''.join(
        f'<b>{n}</b>' if l == lang else f'<a href="{o}" hreflang="{l}" lang="{l}">{n}</a>'
        for l, (n, o, _, _) in GUIDES.items()) + '</nav>\n'
    # après le lien « retour » : choix de la langue, puis le texte du guide (modifiable)
    body = body.replace('</p>\n', '</p>\n' + switch + '<div id="guideDoc">\n', 1) + '</div>\n'
    apsa = ('<div class="apsa"><img src="logo-apsa.png" alt="APSA, Actions pour la Promotion de la Santé en Afrique" width="200" height="77">'
            + '<p>' + '<br>'.join(html.escape(x) for x in APSA_CONTACTS) + '</p>'
            + f'<p class="app">Kibo · {html.escape(nom_app(lang))}</p></div>\n')
    body = apsa + body
    h = head.replace('<html lang="fr">', f'<html lang="{lang}"' + (' dir="rtl"' if lang in RTL else '') + '>', 1)
    h = re.sub(r'<title>.*?</title>', f'<title>{html.escape(title)}</title>', h, count=1)
    h = re.sub(r'(<meta name="claude:search" content=")[^"]*', lambda m: m.group(1) + html.escape(desc), h, count=1)
    (app / out).write_text(h + '<main>\n' + body + '</main>\n<script src="guide-outils.js"></script>\n</body>\n</html>\n', encoding='utf-8')
    print('app/' + out)
