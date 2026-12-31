#!/usr/bin/env python3
"""Historique des naissances de chaque prénom de data/names.js -> data/hist.js

Source : fichier national des prénoms 1900-2021 (nat2021.csv, voir README).
Usage : python3 scripts/build_hist.py chemin/vers/nat2021.csv

Par prénom : "sommet|premiere_annee|pct_filles|annee_mediane|meilleur_rang|annee_du_meilleur_rang|rang_2021|forme"
forme = 25 périodes de 5 ans (1900-1904 ... 2015-2019, 2020-2021), bébés par an ramenés de 0 à 61
et codés sur un caractère [0-9a-zA-Z] ; sommet = bébés par an de la période la plus haute.
"""
import collections, csv, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
A62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
names = json.loads(re.search(r'window\.NAMES=(\[.*\]);', open(os.path.join(HERE, '..', 'data', 'names.js'), encoding='utf-8').read(), re.S).group(1))
want = {x['n'].upper(): x['n'] for x in names}

year = collections.defaultdict(collections.Counter)      # prénom -> année -> bébés (deux sexes)
sex = collections.defaultdict(lambda: [0, 0])             # prénom -> [garçons, filles]
cohort = collections.defaultdict(collections.Counter)     # (sexe, année) -> prénom -> bébés, pour les rangs
for r in csv.DictReader(open(sys.argv[1], encoding='utf-8'), delimiter=';'):
    p = r['preusuel']
    if p.startswith('_') or r['annais'] == 'XXXX': continue
    y, n, s = int(r['annais']), int(r['nombre']), int(r['sexe'])
    cohort[(s, y)][p] += n
    if p in want: year[p][y] += n; sex[p][s - 1] += n

rank = {}  # (sexe, année, prénom) -> rang (ex aequo au même rang)
for (s, y), c in cohort.items():
    prev, rk = None, 0
    for i, (p, n) in enumerate(sorted(c.items(), key=lambda a: -a[1])):
        if n != prev: rk, prev = i + 1, n
        if p in want: rank[(s, y, p)] = rk

out, miss = {}, 0
for P, n in want.items():
    ys = year.get(P)
    if not ys: miss += 1; continue
    bins = []
    for b in range(25):
        a = 1900 + 5 * b; years = range(a, min(a + 5, 2022))
        bins.append(sum(ys[y] for y in years) / len(years))
    peak = max(bins) or 1
    total = sum(ys.values()); cum = 0
    for y in sorted(ys):
        cum += ys[y]
        if cum * 2 >= total: median = y; break
    g, f = sex[P]; s = 2 if f >= g else 1
    best = min(((rank[(s, y, P)], y) for y in ys if (s, y, P) in rank), default=(0, 0))
    out[n] = '|'.join(map(str, [round(peak), min(ys), round(100 * f / (f + g)), median, best[0], best[1], rank.get((s, 2021, P), 0),
                                 ''.join(A62[round(v / peak * 61)] for v in bins)]))
with open(os.path.join(HERE, '..', 'data', 'hist.js'), 'w', encoding='utf-8') as fh:
    fh.write('/* Généré par scripts/build_hist.py : naissances par période de 5 ans, de 1900 à 2021. */\n')
    fh.write('window.HIST=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), 'prénoms,', miss, 'sans historique')
