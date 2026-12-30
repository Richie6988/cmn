"""Construit data/names.js à partir du fichier INSEE des prénoms (nat2021.csv),
de la base d'origines Super Prénom (Licence Ouverte) et du complément maison.
Usage : python3 scripts/build_names.py <dossier contenant nat2021.csv, orig.csv, fete.csv>"""
import csv, collections, json, re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from key import pkey, strip

D = sys.argv[1].rstrip('/') + '/'
HERE = os.path.dirname(os.path.abspath(__file__))
DECADES = list(range(1900, 2030, 10))

tot = collections.Counter(); rec = collections.Counter(); bysex = collections.Counter()
dec = collections.defaultdict(lambda: [0]*len(DECADES)); year = collections.defaultdict(collections.Counter)
last = collections.Counter()
for r in csv.DictReader(open(D+'nat2021.csv', encoding='utf-8'), delimiter=';'):
    p = r['preusuel']
    if p.startswith('_') or r['annais'] == 'XXXX' or len(p) < 2: continue
    y = int(r['annais']); n = int(r['nombre'])
    tot[p] += n; bysex[(p, r['sexe'])] += n
    dec[p][(y-1900)//10] += n; year[p][y] += n
    if y >= 2012: rec[p] += n
    if y == 2021: last[p] += n

orig = {}
def add(k, o, m, root):
    if k and k not in orig: orig[k] = (o, m, root)
for line in open(os.path.join(HERE, 'supplement.txt'), encoding='utf-8'):
    if '|' in line:
        n, o, m = line.strip().split('|'); add(pkey(n), o, m, n)
rows = list(csv.DictReader(open(D+'orig.csv', encoding='utf-8-sig')))
for r in rows: add(pkey(r['prenom']), r['origine'], r['signification'], r['prenom'])
for r in rows:
    for v in (r['variantes'] or '').split(';'):
        add(pkey(v.strip()), r['origine'], r['signification'], r['prenom'])
fete = {pkey(r['prenom']): r['fete'] for r in csv.DictReader(open(D+'fete.csv', encoding='utf-8-sig'))}

def lcfirst(s): return s if re.match(r'(Dieu|Yahvé|Allah|Seigneur)\b', s) else s[:1].lower() + s[1:]

def title(p):
    return re.sub(r"(^|[-' ])(\w)", lambda m: m.group(1)+m.group(2).upper(), p.lower())

ISL = re.compile(r"Dieu|Allah|prophète|serviteur|foi|loué|paradis|ange|muezzin|Mecque|Coran|religion|Tout-Puissant|islam|miséricord|Abou Bakr|Othmane|guidé|sacrée", re.I)
ISL_NAMES = {pkey(x) for x in "Mohamed Mohammed Muhammad Ahmed Ahmad Fatima Fatma Aicha Khadija Ali Omar Othmane Hamza Bilal Bilel Hussein Hassan Zineb Zaynab Mariam Maryam Ibrahim Ismail Youssef Yusuf Moussa Issa Yacine Yassine Taha Mahdi Imran Amine Amina Soumaya Hafsa Asma Safiya Ilyes".split()}

out = []
for p in tot:
    if not (tot[p] >= 2000 or rec[p] >= 300): continue
    k = pkey(p); info = orig.get(k)
    if not info and '-' in p:
        parts = [orig.get(pkey(x)) for x in p.split('-')]
        if all(parts):
            info = (' + '.join(dict.fromkeys(x[0] for x in parts)),
                    ' — '.join(f"{title(a)} : {x[1]}" for a, x in zip(p.split('-'), parts)), p)
    if not info: continue
    o, m, root = info
    mm = re.match(r"^(?:Forme|Dérivé|Diminutif|Variante)[^:;]*? (?:de |d'|du )([A-ZÉÈ][\wéèëïîôàç-]+)\)?$", m)
    if mm and pkey(mm.group(1)) in orig and orig[pkey(mm.group(1))][1] != m:
        m = m + ' : ' + lcfirst(orig[pkey(mm.group(1))][1])
    m_, f_ = bysex[(p, '1')], bysex[(p, '2')]
    g = 'X' if min(m_, f_) / max(m_, f_, 1) > 0.15 else ('M' if m_ > f_ else 'F')
    rel = []
    if k in fete: rel.append('chr')
    if re.search(r'Hébra|Araméen', o) or re.search(r'Yahvé|Seigneur|Dieu', m) and not o.startswith('Arabe'): rel.append('bib')
    if (o.startswith('Arabe') or o.startswith('Turc')) and (ISL.search(m) or k in ISL_NAMES): rel.append('isl')
    if k in ISL_NAMES and 'isl' not in rel: rel.append('isl')
    if re.search(r'Sanskrit|Hindi', o): rel.append('hin')
    if re.search(r'dieu|déesse|mytholog', m, re.I) and not rel: rel.append('myt')
    peak = year[p].most_common(1)[0][0]
    out.append({'n': title(p), 'g': g, 't': tot[p], 'r': rec[p], 'l': last[p], 'y': peak,
                'd': dec[p], 'o': o, 'm': m, 'k': k, 'fam': title(root), 'rel': rel,
                'f': fete.get(k, ''), 'c': 1 if '-' in p else 0})

out.sort(key=lambda x: -x['r'])
with open(os.path.join(HERE, '..', 'data', 'names.js'), 'w', encoding='utf-8') as fh:
    fh.write('/* Généré par scripts/build_names.py — Sources : INSEE Fichier des prénoms (1900-2021), '
             'Super Prénom / data.gouv.fr (Licence Ouverte 2.0), compléments maison. */\n')
    fh.write('window.NAMES_DECADES=' + json.dumps(DECADES) + ';\n')
    fh.write('window.NAMES=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), 'prénoms', collections.Counter(x['g'] for x in out), collections.Counter(r for x in out for r in x['rel']))
