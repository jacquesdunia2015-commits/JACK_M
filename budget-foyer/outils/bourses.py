#!/usr/bin/env python3
"""Indices boursiers du monde pour les bandeaux de Kibo (site et application).

Lancé par GitHub Actions (.github/workflows/kibo-bourses.yml) toutes les 15 minutes
en semaine. Écrit bourses.json : dernier cours, clôture précédente, variation en %.
Sources : Yahoo Finance, puis Stooq si Yahoo refuse (cours souvent différés de 15 à 20 minutes selon la place).
Usage : python3 bourses.py sortie.json
"""
import csv, datetime, http.cookiejar, io, json, sys, time, urllib.request, urllib.parse

# [nom affiché, symbole Yahoo, symbole Stooq, pays (ISO), place]
INDICES = [
    ['S&P 500', '^GSPC', '^spx', 'US', 'New York'], ['Dow Jones', '^DJI', '^dji', 'US', 'New York'], ['Nasdaq', '^IXIC', '^ndq', 'US', 'New York'],
    ['S&P/TSX', '^GSPTSE', '^tsx', 'CA', 'Toronto'], ['CAC 40', '^FCHI', '^cac', 'FR', 'Paris'], ['BEL 20', '^BFX', '^bel20', 'BE', 'Bruxelles'],
    ['DAX', '^GDAXI', '^dax', 'DE', 'Francfort'], ['FTSE 100', '^FTSE', '^ukx', 'GB', 'Londres'], ['Euro Stoxx 50', '^STOXX50E', '^stx', 'EU', 'Zone euro'],
    ['AEX', '^AEX', '^aex', 'NL', 'Amsterdam'], ['FTSE MIB', 'FTSEMIB.MI', '^fmib', 'IT', 'Milan'], ['IBEX 35', '^IBEX', '^ibex', 'ES', 'Madrid'],
    ['PSI', 'PSI20.LS', '^psi20', 'PT', 'Lisbonne'], ['SMI', '^SSMI', '^smi', 'CH', 'Zurich'], ['OMX Stockholm 30', '^OMX', '^omxs', 'SE', 'Stockholm'],
    ['OMX Copenhague 25', '^OMXC25', '^omxc25', 'DK', 'Copenhague'], ['OBX', 'OBX.OL', '^obx', 'NO', 'Oslo'],
    ['Nikkei 225', '^N225', '^nkx', 'JP', 'Tokyo'], ['Hang Seng', '^HSI', '^hsi', 'HK', 'Hong Kong'], ['SSE Composite', '000001.SS', '^shc', 'CN', 'Shanghai'],
    ['Sensex', '^BSESN', '^snx', 'IN', 'Bombay'], ['Nifty 50', '^NSEI', '^nifty', 'IN', 'Bombay'], ['KOSPI', '^KS11', '^kospi', 'KR', 'Séoul'],
    ['ASX 200', '^AXJO', '^aor', 'AU', 'Sydney'], ['Bovespa', '^BVSP', '^bvp', 'BR', 'São Paulo'], ['IPC', '^MXX', '^ipc', 'MX', 'Mexico'],
    ['Tadawul', '^TASI.SR', '^tasi', 'SA', 'Riyad'], ['EGX 30', '^CASE30', '^egx30', 'EG', 'Le Caire'], ['JSE Top 40', '^J200.JO', '^jtopi', 'ZA', 'Johannesburg'],
    ['MOEX', 'IMOEX.ME', '^moex', 'RU', 'Moscou'],
]
# Grandes entreprises cotées : [nom, symbole Yahoo, symbole Stooq ('' = aucun), pays, place]
ACTIONS = [
    ['Apple', 'AAPL', 'aapl.us', 'US', 'Nasdaq'], ['Microsoft', 'MSFT', 'msft.us', 'US', 'Nasdaq'], ['Nvidia', 'NVDA', 'nvda.us', 'US', 'Nasdaq'],
    ['Amazon', 'AMZN', 'amzn.us', 'US', 'Nasdaq'], ['Alphabet (Google)', 'GOOGL', 'googl.us', 'US', 'Nasdaq'], ['Meta', 'META', 'meta.us', 'US', 'Nasdaq'],
    ['Tesla', 'TSLA', 'tsla.us', 'US', 'Nasdaq'], ['Coca-Cola', 'KO', 'ko.us', 'US', 'New York'], ['Visa', 'V', 'v.us', 'US', 'New York'],
    ['LVMH', 'MC.PA', '', 'FR', 'Paris'], ['TotalEnergies', 'TTE.PA', '', 'FR', 'Paris'], ['Airbus', 'AIR.PA', '', 'FR', 'Paris'], ["L'Oréal", 'OR.PA', '', 'FR', 'Paris'],
    ['SAP', 'SAP.DE', '', 'DE', 'Francfort'], ['Siemens', 'SIE.DE', '', 'DE', 'Francfort'], ['Shell', 'SHEL.L', '', 'GB', 'Londres'], ['HSBC', 'HSBA.L', '', 'GB', 'Londres'],
    ['Nestlé', 'NESN.SW', '', 'CH', 'Zurich'], ['Toyota', '7203.T', '', 'JP', 'Tokyo'], ['Sony', '6758.T', '', 'JP', 'Tokyo'], ['Samsung', '005930.KS', '', 'KR', 'Séoul'],
    ['TSMC', '2330.TW', '', 'TW', 'Taipei'], ['Tencent', '0700.HK', '', 'CN', 'Hong Kong'], ['Alibaba', '9988.HK', '', 'CN', 'Hong Kong'],
    ['Reliance', 'RELIANCE.NS', '', 'IN', 'Bombay'], ['Infosys', 'INFY.NS', '', 'IN', 'Bombay'], ['Shopify', 'SHOP.TO', '', 'CA', 'Toronto'], ['RBC', 'RY.TO', '', 'CA', 'Toronto'],
    ['Petrobras', 'PETR4.SA', '', 'BR', 'São Paulo'], ['MTN Group', 'MTN.JO', '', 'ZA', 'Johannesburg'], ['Naspers', 'NPN.JO', '', 'ZA', 'Johannesburg'], ['Saudi Aramco', '2222.SR', '', 'SA', 'Riyad'],
]
# Symboles CNBC (source de secours) ; les actions américaines gardent le même symbole.
CNBC = {'^GSPC': '.SPX', '^DJI': '.DJI', '^IXIC': '.IXIC', '^GSPTSE': '.GSPTSE', '^FCHI': '.FCHI', '^BFX': '.BFX', '^GDAXI': '.GDAXI',
        '^FTSE': '.FTSE', '^STOXX50E': '.STOXX50E', '^AEX': '.AEX', 'FTSEMIB.MI': '.FTMIB', '^IBEX': '.IBEX', 'PSI20.LS': '.PSI20',
        '^SSMI': '.SSMI', '^OMX': '.OMXS30', '^OMXC25': '.OMXC25', 'OBX.OL': '.OBX', '^N225': '.N225', '^HSI': '.HSI', '000001.SS': '.SSEC',
        '^BSESN': '.BSESN', '^NSEI': '.NSEI', '^KS11': '.KS11', '^AXJO': '.AXJO', '^BVSP': '.BVSP', '^MXX': '.MXX', '^TASI.SR': '.TASI',
        '^CASE30': '.EGX30', '^J200.JO': '.JTOPI', 'IMOEX.ME': '.IMOEX',
        'AAPL': 'AAPL', 'MSFT': 'MSFT', 'NVDA': 'NVDA', 'AMZN': 'AMZN', 'GOOGL': 'GOOGL', 'META': 'META', 'TSLA': 'TSLA', 'KO': 'KO', 'V': 'V',
        'MC.PA': 'MC-FR', 'TTE.PA': 'TTE-FR', 'AIR.PA': 'AIR-FR', 'OR.PA': 'OR-FR', 'SAP.DE': 'SAP-DE', 'SIE.DE': 'SIE-DE', 'SHEL.L': 'SHEL-GB',
        'HSBA.L': 'HSBA-GB', 'NESN.SW': 'NESN-CH', '7203.T': '7203-JP', '6758.T': '6758-JP', '005930.KS': '005930-KR', '2330.TW': '2330-TW',
        '0700.HK': '700-HK', '9988.HK': '9988-HK', 'RELIANCE.NS': 'RELIANCE-IN', 'INFY.NS': 'INFY-IN', 'SHOP.TO': 'SHOP-CA', 'RY.TO': 'RY-CA',
        'PETR4.SA': 'PETR4-BR', 'MTN.JO': 'MTN-ZA', 'NPN.JO': 'NPN-ZA', '2222.SR': '2222-SA'}
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36'}


OPENER = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
YAHOO_OK = True


def get(u):
    with OPENER.open(urllib.request.Request(u, headers=UA), timeout=20) as r:
        return r.read()


def yahoo(sym):
    """Yahoo Finance ; abandonné pour toute la suite après des refus répétés (429)."""
    global YAHOO_OK
    if not YAHOO_OK:
        return None
    for host in ('query2', 'query1'):
        u = f'https://{host}.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(sym)}?range=5d&interval=1d'
        try:
            m = json.loads(get(u))['chart']['result'][0]['meta']
            v, p = m.get('regularMarketPrice'), m.get('chartPreviousClose') or m.get('previousClose')
            if v and p:
                return float(v), float(p), m.get('regularMarketTime')
        except urllib.error.HTTPError as e:
            print('  yahoo', sym, host, e.code, file=sys.stderr)
            if e.code == 429:
                YAHOO_OK = False
                return None
        except Exception as e:  # noqa: BLE001 — une place indisponible ne bloque pas les autres
            print('  yahoo', sym, host, e, file=sys.stderr)
    return None


def stooq(sym):
    """Stooq : historique journalier ; dernier cours = clôture du jour (mise à jour en séance)."""
    d2 = datetime.date.today()
    d1 = d2 - datetime.timedelta(days=14)
    u = f'https://stooq.com/q/d/l/?s={urllib.parse.quote(sym)}&i=d&d1={d1:%Y%m%d}&d2={d2:%Y%m%d}'
    try:
        rows = [r for r in csv.DictReader(io.StringIO(get(u).decode('utf-8', 'replace'))) if r.get('Close')]
        if len(rows) >= 2:
            v, p = float(rows[-1]['Close']), float(rows[-2]['Close'])
            t = int(time.mktime(time.strptime(rows[-1]['Date'], '%Y-%m-%d')))
            return v, p, t
        print('  stooq', sym, 'pas de données :', get(u)[:120], file=sys.stderr)
    except Exception as e:  # noqa: BLE001
        print('  stooq', sym, e, file=sys.stderr)
    return None


def yahoo_bulk(syms):
    """Yahoo en une seule requête, avec cookie et « crumb » (méthode de yfinance)."""
    try:
        try:
            get('https://fc.yahoo.com')
        except Exception:  # noqa: BLE001 — la page répond 404 mais pose le cookie
            pass
        crumb = get('https://query2.finance.yahoo.com/v1/test/getcrumb').decode().strip()
        out = {}
        for i in range(0, len(syms), 40):
            part = ','.join(syms[i:i + 40])
            u = f'https://query2.finance.yahoo.com/v7/finance/quote?symbols={urllib.parse.quote(part)}&crumb={urllib.parse.quote(crumb)}'
            for q in json.loads(get(u))['quoteResponse']['result']:
                v, p = q.get('regularMarketPrice'), q.get('regularMarketPreviousClose')
                if v and p:
                    out[q['symbol']] = (float(v), float(p), q.get('regularMarketTime'))
        print('yahoo (bloc) :', len(out), 'cours', file=sys.stderr)
        return out
    except Exception as e:  # noqa: BLE001
        print('yahoo (bloc) indisponible :', e, file=sys.stderr)
        return {}


def cnbc_bulk(syms):
    """CNBC, cotations publiques en une requête. syms : {symbole_yahoo: symbole_cnbc}."""
    out = {}
    try:
        inv = {c: y for y, c in syms.items() if c}
        for i in range(0, len(inv), 40):
            part = '|'.join(list(inv)[i:i + 40])
            u = ('https://quote.cnbc.com/quote-html-webservice/restQuote/symbolType/symbol?symbols='
                 + urllib.parse.quote(part) + '&requestMethod=itv&noform=1&partnerId=2&fund=1&exthrs=1&output=json')
            data = json.loads(get(u))
            for q in data['FormattedQuoteResult']['FormattedQuote']:
                try:
                    num = lambda x: float(str(x).replace(',', '').replace('%', ''))
                    v, p = num(q['last']), num(q['previous_day_closing'])
                    if v and p and q.get('symbol') in inv:
                        out[inv[q['symbol']]] = (v, p, None)
                except Exception:  # noqa: BLE001
                    pass
        print('cnbc (bloc) :', len(out), 'cours', file=sys.stderr)
    except Exception as e:  # noqa: BLE001
        print('cnbc indisponible :', e, file=sys.stderr)
    return out


def main(out):
    res = []
    tout = [('i', *x) for x in INDICES] + [('s', *x) for x in ACTIONS]
    yb = yahoo_bulk([x[2] for x in tout])
    cb = cnbc_bulk({x[2]: CNBC.get(x[2], '') for x in tout if x[2] not in yb})
    for kind, nom, sym, sq, pays, place in tout:
        q = yb.get(sym) or cb.get(sym)
        if not q:
            q = yahoo(sym) or (stooq(sq) if sq else None)
            time.sleep(1.2)
        if q:
            v, p, t = q
            res.append({'k': kind, 'n': nom, 's': sym, 'c': pays, 'pl': place, 'v': round(v, 2), 'p': round(p, 2), 'ch': round(v / p - 1, 5), 't': t})
            print(f'{nom:20} {v:>12.2f} {100*(v/p-1):+.2f} %')
    if len(res) < 5:
        sys.exit('Trop peu d’indices récupérés : fichier non mis à jour.')
    json.dump({'t': int(time.time()), 'i': res}, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'bourses.json')
