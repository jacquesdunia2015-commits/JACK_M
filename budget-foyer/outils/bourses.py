#!/usr/bin/env python3
"""Indices boursiers du monde pour les bandeaux de Kibo (site et application).

Lancé par GitHub Actions (.github/workflows/kibo-bourses.yml) toutes les 15 minutes
en semaine. Écrit bourses.json : dernier cours, clôture précédente, variation en %.
Source : Yahoo Finance (cours souvent différés de 15 à 20 minutes selon la place).
Usage : python3 bourses.py sortie.json
"""
import json, sys, time, urllib.request, urllib.parse

# [nom affiché, symbole Yahoo, pays (ISO), place]
INDICES = [
    ['S&P 500', '^GSPC', 'US', 'New York'], ['Dow Jones', '^DJI', 'US', 'New York'], ['Nasdaq', '^IXIC', 'US', 'New York'],
    ['S&P/TSX', '^GSPTSE', 'CA', 'Toronto'], ['CAC 40', '^FCHI', 'FR', 'Paris'], ['BEL 20', '^BFX', 'BE', 'Bruxelles'],
    ['DAX', '^GDAXI', 'DE', 'Francfort'], ['FTSE 100', '^FTSE', 'GB', 'Londres'], ['Euro Stoxx 50', '^STOXX50E', 'EU', 'Zone euro'],
    ['AEX', '^AEX', 'NL', 'Amsterdam'], ['FTSE MIB', 'FTSEMIB.MI', 'IT', 'Milan'], ['IBEX 35', '^IBEX', 'ES', 'Madrid'],
    ['PSI', 'PSI20.LS', 'PT', 'Lisbonne'], ['SMI', '^SSMI', 'CH', 'Zurich'], ['OMX Stockholm 30', '^OMX', 'SE', 'Stockholm'],
    ['OMX Copenhague 25', '^OMXC25', 'DK', 'Copenhague'], ['OBX', 'OBX.OL', 'NO', 'Oslo'],
    ['Nikkei 225', '^N225', 'JP', 'Tokyo'], ['Hang Seng', '^HSI', 'HK', 'Hong Kong'], ['SSE Composite', '000001.SS', 'CN', 'Shanghai'],
    ['Sensex', '^BSESN', 'IN', 'Bombay'], ['Nifty 50', '^NSEI', 'IN', 'Bombay'], ['KOSPI', '^KS11', 'KR', 'Séoul'],
    ['ASX 200', '^AXJO', 'AU', 'Sydney'], ['Bovespa', '^BVSP', 'BR', 'São Paulo'], ['IPC', '^MXX', 'MX', 'Mexico'],
    ['Tadawul', '^TASI.SR', 'SA', 'Riyad'], ['EGX 30', '^CASE30', 'EG', 'Le Caire'], ['JSE Top 40', '^J200.JO', 'ZA', 'Johannesburg'],
    ['MOEX', 'IMOEX.ME', 'RU', 'Moscou'],
]
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36'}


def yahoo(sym):
    for host in ('query1', 'query2'):
        u = f'https://{host}.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(sym)}?range=5d&interval=1d'
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=20) as r:
                m = json.load(r)['chart']['result'][0]['meta']
            v, p = m.get('regularMarketPrice'), m.get('chartPreviousClose') or m.get('previousClose')
            if v and p:
                return float(v), float(p), m.get('regularMarketTime')
        except Exception as e:  # noqa: BLE001 — une place indisponible ne bloque pas les autres
            print('  ', sym, host, e, file=sys.stderr)
    return None


def main(out):
    res = []
    for nom, sym, pays, place in INDICES:
        q = yahoo(sym)
        if q:
            v, p, t = q
            res.append({'n': nom, 's': sym, 'c': pays, 'pl': place, 'v': round(v, 2), 'p': round(p, 2), 'ch': round(v / p - 1, 5), 't': t})
            print(f'{nom:20} {v:>12.2f} {100*(v/p-1):+.2f} %')
        time.sleep(0.4)
    if len(res) < 5:
        sys.exit('Trop peu d’indices récupérés : fichier non mis à jour.')
    json.dump({'t': int(time.time()), 'src': 'Yahoo Finance', 'i': res}, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'bourses.json')
