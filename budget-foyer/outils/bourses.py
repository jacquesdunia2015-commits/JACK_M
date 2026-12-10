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
        print('  stooq', sym, 'pas de données', file=sys.stderr)
    except Exception as e:  # noqa: BLE001
        print('  stooq', sym, e, file=sys.stderr)
    return None


def main(out):
    res = []
    try:
        get('https://fc.yahoo.com')  # cookie de session, réduit les refus
    except Exception:  # noqa: BLE001
        pass
    for kind, nom, sym, sq, pays, place in [('i', *x) for x in INDICES] + [('s', *x) for x in ACTIONS]:
        q = yahoo(sym) or (stooq(sq) if sq else None)
        if q:
            v, p, t = q
            res.append({'k': kind, 'n': nom, 's': sym, 'c': pays, 'pl': place, 'v': round(v, 2), 'p': round(p, 2), 'ch': round(v / p - 1, 5), 't': t})
            print(f'{nom:20} {v:>12.2f} {100*(v/p-1):+.2f} %')
        time.sleep(1.2)
    if len(res) < 5:
        sys.exit('Trop peu d’indices récupérés : fichier non mis à jour.')
    json.dump({'t': int(time.time()), 'i': res}, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'bourses.json')
