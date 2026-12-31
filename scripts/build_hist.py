#!/usr/bin/env python3
"""Historique des naissances de chaque prénom de data/names.js -> data/hist.js,
et mise à jour des chiffres de data/names.js (t = total, r = 10 dernières années, l = dernière année, k = clé phonétique).

Source : fichier national des prénoms (prenoms-AAAA-nat.csv ou nat2021.csv, voir README).
Usage : python3 scripts/build_hist.py chemin/vers/le/fichier/national.csv

Par prénom : "sommet|premiere_annee|pct_filles|annee_mediane|meilleur_rang|annee_du_meilleur_rang|rang_derniere_annee|forme"
forme = périodes de 5 ans depuis 1900 (la dernière peut être plus courte), bébés par an ramenés de 0 à 61
et codés sur un caractère [0-9a-zA-Z] ; sommet = bébés par an de la période la plus haute.
"""
import collections, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from insee import births
from key import pkey

A62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
NJS = os.path.join(HERE, '..', 'data', 'names.js')
src = open(NJS, encoding='utf-8').read()
head, body = re.match(r'(.*?)window\.NAMES=(\[.*\]);', src, re.S).groups()
names = json.loads(body)
want = {x['n'].upper(): x for x in names}

B = births(sys.argv[1]); LAST = max(b[2] for b in B); NB = (LAST - 1900) // 5 + 1
year = collections.defaultdict(collections.Counter)      # prénom -> année -> bébés (deux sexes)
sex = collections.defaultdict(lambda: [0, 0])             # prénom -> [garçons, filles]
cohort = collections.defaultdict(collections.Counter)     # (sexe, année) -> prénom -> bébés, pour les rangs
for s, p, y, n in B:
    cohort[(s, y)][p] += n
    if p in want: year[p][y] += n; sex[p][s - 1] += n

rank = {}  # (sexe, année, prénom) -> rang (ex aequo au même rang)
for (s, y), c in cohort.items():
    prev, rk = None, 0
    for i, (p, n) in enumerate(sorted(c.items(), key=lambda a: -a[1])):
        if n != prev: rk, prev = i + 1, n
        if p in want: rank[(s, y, p)] = rk

out, miss = {}, []
for P, x in want.items():
    x['k'] = pkey(x['n'])
    ys = year.get(P)
    if not ys: miss.append(x['n']); continue
    x['t'], x['r'], x['l'] = sum(ys.values()), sum(v for y, v in ys.items() if y > LAST - 10), ys[LAST]
    bins = []
    for b in range(NB):
        yrs = range(1900 + 5 * b, min(1905 + 5 * b, LAST + 1))
        bins.append(sum(ys[y] for y in yrs) / len(yrs))
    peak = max(bins) or 1
    total = sum(ys.values()); cum = 0
    for y in sorted(ys):
        cum += ys[y]
        if cum * 2 >= total: median = y; break
    g, f = sex[P]; s = 2 if f >= g else 1
    best = min(((rank[(s, y, P)], y) for y in ys if (s, y, P) in rank), default=(0, 0))
    out[x['n']] = '|'.join(map(str, [round(peak), min(ys), round(100 * f / (f + g)), median, best[0], best[1], rank.get((s, LAST, P), 0),
                                      ''.join(A62[round(v / peak * 61)] for v in bins)]))

names.sort(key=lambda x: (-x['r'], x['n']))
out = {x['n']: out[x['n']] for x in names if x['n'] in out}  # ordre stable : pas de faux changement d'une semaine à l'autre
head = re.sub(r'\(1900-\d{4}\)', f'(1900-{LAST})', head)
with open(NJS, 'w', encoding='utf-8') as fh:
    fh.write(head + 'window.NAMES=' + json.dumps(names, ensure_ascii=False, separators=(',', ':')) + ';\n')
with open(os.path.join(HERE, '..', 'data', 'hist.js'), 'w', encoding='utf-8') as fh:
    fh.write(f'/* Généré par scripts/build_hist.py : naissances par période de 5 ans, de 1900 à {LAST}. */\n')
    fh.write(f'window.HIST_Y={LAST};\nwindow.HIST=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), 'prénoms jusqu’en', LAST, '·', len(miss), 'absents du fichier :', ', '.join(miss[:20]))
