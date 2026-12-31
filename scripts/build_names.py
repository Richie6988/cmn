"""Construit data/names.js à partir du fichier national des prénoms (prenoms-AAAA-nat.csv ou nat2021.csv),
de la base d'origines Super Prénom (Licence Ouverte) et du complément maison.
Usage : python3 scripts/build_names.py <dossier contenant le fichier national, orig.csv, fete.csv>
Puis python3 scripts/build_hist.py <fichier national> pour l'historique.
Option : un 2e argument donne le fichier de sortie (par défaut data/names.js) ; scripts/update_data.py s'en sert
pour ajouter les nouveaux prénoms sans jamais retirer les anciens."""
import csv, collections, json, re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from key import pkey, strip
from insee import births
import glob

D = sys.argv[1].rstrip('/') + '/'
HERE = os.path.dirname(os.path.abspath(__file__))
DECADES = list(range(1900, 2030, 10))

tot = collections.Counter(); rec = collections.Counter(); bysex = collections.Counter()
dec = collections.defaultdict(lambda: [0]*len(DECADES)); year = collections.defaultdict(collections.Counter)
last = collections.Counter()
B = births(sorted(glob.glob(D + '*nat*.csv'))[-1]); LAST = max(b[2] for b in B)
for sx, p, y, n in B:
    sx = str(sx); tot[p] += n; bysex[(p, sx)] += n
    dec[p][(y-1900)//10] += n; year[p][y] += n
    if y > LAST - 10: rec[p] += n
    if y >= 2000: bysex[(p, 'r' + sx)] += n
    if y == LAST: last[p] += n

orig = {}; exact = {}
def add(k, o, m, root, d=orig):
    if k and k not in d: d[k] = (o, m, root)
SUPP = []
for fn in ('corrections.txt', 'supplement.txt'):
    path = os.path.join(HERE, fn)
    if not os.path.exists(path): continue
    for line in open(path, encoding='utf-8'):
        if line.count('|') == 2:
            n, o, m = [x.strip() for x in line.split('|')]; SUPP.append((n, o, m))
rows = list(csv.DictReader(open(D+'orig.csv', encoding='utf-8-sig')))
# 1) correspondance exacte (prioritaire) : corrections > complément > base > variantes déclarées
for n, o, m in SUPP: add(strip(n), o, m, n, exact)
for r in rows: add(strip(r['prenom']), r['origine'], r['signification'], r['prenom'], exact)
for r in rows:
    for v in (r['variantes'] or '').split(';'):
        if v.strip(): add(strip(v.strip()), r['origine'], r['signification'], r['prenom'], exact)
# 2) repli phonétique, uniquement sur les prénoms principaux
for n, o, m in SUPP: add(pkey(n), o, m, n)
for r in rows: add(pkey(r['prenom']), r['origine'], r['signification'], r['prenom'])
for r in rows:
    for v in (r['variantes'] or '').split(';'):
        if v.strip(): add(pkey(v.strip()), r['origine'], r['signification'], r['prenom'])
def lookup(p): return exact.get(strip(p)) or orig.get(pkey(p))
fete = {strip(r['prenom']): r['fete'] for r in csv.DictReader(open(D+'fete.csv', encoding='utf-8-sig'))}

def lcfirst(s): return s if re.match(r'(Dieu|Yahvé|Allah|Seigneur)\b', s) else s[:1].lower() + s[1:]

def title(p):
    return re.sub(r"(^|[-' ])(\w)", lambda m: m.group(1)+m.group(2).upper(), p.lower())

ISL = re.compile(r"\b(Dieu|Allah|prophète|serviteur|foi|loué|paradis|ange|muezzin|Mecque|Coran|religion|Tout-Puissant|islam|miséricorde|Abou Bakr|Othmane|guidé|sacrée|soumission|verset|pèlerin)", re.I)
MYT = re.compile(r"\b(dieu|déesse|mytholog\w*|nymphe|muse|titan\w*)\b", re.I)
ISL_NAMES = {pkey(x) for x in "Mohamed Mohammed Muhammad Ahmed Ahmad Fatima Fatma Aicha Khadija Ali Omar Othmane Hamza Bilal Bilel Hussein Hassan Zineb Zaynab Mariam Maryam Ibrahim Ismail Youssef Yusuf Moussa Issa Yacine Yassine Taha Mahdi Imran Amine Amina Soumaya Hafsa Asma Safiya Ilyes".split()}

out = []; missing = []
rec00 = collections.Counter()
for p in tot:
    if not (tot[p] >= 2000 or rec[p] >= 300): continue
    k = pkey(p); info = lookup(p)
    if not info and '-' in p:
        parts = [lookup(x) for x in p.split('-')]
        if all(parts):
            info = (' / '.join(dict.fromkeys(x[0] for x in parts)),
                    ' ; '.join(f"{title(a)}, « {lcfirst(x[1])} »" for a, x in zip(p.split('-'), parts)), p)
    if not info:
        if rec[p] >= 1500: missing.append(p)
        continue
    o, m, root = info
    mm = re.match(r"^(?:Forme|Dérivé|Diminutif|Variante)[^:;]*? (?:de |d'|du )([A-ZÉÈ][\wéèëïîôàç-]+)\)?$", m)
    rt = lookup(mm.group(1)) if mm else None
    if rt and rt[1] != m and not rt[1].startswith(('Forme', 'Variante', 'Dérivé', 'Diminutif')):
        m = m + ' : ' + lcfirst(rt[1])
    m_, f_ = (bysex[(p, 'r1')], bysex[(p, 'r2')]) if bysex[(p, 'r1')] + bysex[(p, 'r2')] >= 200 else (bysex[(p, '1')], bysex[(p, '2')])
    g = 'X' if min(m_, f_) / max(m_, f_, 1) > 0.15 else ('M' if m_ > f_ else 'F')
    rel = []
    if strip(p) in fete or all(strip(x) in fete for x in p.split('-')): rel.append('chr')
    if re.search(r'Hébra|Araméen', o): rel.append('bib')
    if (o.startswith(('Arabe', 'Turc', 'Perse', 'Mandingue'))) and (ISL.search(m) or k in ISL_NAMES): rel.append('isl')
    if k in ISL_NAMES and 'isl' not in rel: rel.append('isl')
    if re.search(r'Sanskrit|Hindi', o): rel.append('hin')
    if MYT.search(m) and not rel: rel.append('myt')
    peak = year[p].most_common(1)[0][0]
    out.append({'n': title(p), 'g': g, 't': tot[p], 'r': rec[p], 'l': last[p], 'o': o, 'm': m, 'k': k, 'fam': title(root), 'rel': rel,
                'f': fete.get(strip(p), ''), 'c': 1 if '-' in p else 0})

out.sort(key=lambda x: -x['r'])
with open(sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, '..', 'data', 'names.js'), 'w', encoding='utf-8') as fh:
    fh.write(f'/* Généré par scripts/build_names.py — Sources : INSEE Fichier des prénoms (1900-{LAST}), '
             'Super Prénom / data.gouv.fr (Licence Ouverte 2.0), compléments maison. */\n')
    fh.write('window.NAMES=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('Sans origine (populaires) :', ', '.join(missing))
print(len(out), 'prénoms', collections.Counter(x['g'] for x in out), collections.Counter(r for x in out for r in x['rel']))
