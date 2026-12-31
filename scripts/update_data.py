#!/usr/bin/env python3
"""Met à jour les données quand l'INSEE publie une nouvelle année de naissances :
1. ajoute les prénoms devenus courants dont l'origine et le sens sont documentés (sans jamais retirer un prénom existant) ;
2. recalcule les naissances et l'historique de tous les prénoms (data/names.js, data/hist.js) ;
3. liste les prénoms courants encore sans origine documentée (à compléter dans scripts/supplement.txt).

Lancé chaque semaine par .github/workflows/update-data.yml ; ne fait rien si l'année publiée est déjà en place.
Usage : python3 scripts/update_data.py [--force]   (--force : tout recalculer, par exemple après avoir complété supplement.txt)

La page de l'outil « classement des prénoms » (stable) pointe vers la page du fichier en cours,
qui contient le lien prenoms-AAAA-nat_csv.zip. Origines et fêtes : jeux de données Super Prénom (Licence Ouverte).
"""
import io, json, os, re, subprocess, sys, tempfile, urllib.request, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', 'data')
SITE = 'https://www.insee.fr'
TOOL = SITE + '/fr/statistiques/3532172'
ORIG = {'orig.csv': 'https://superprenom.fr/datasets/prenoms-origines.csv', 'fete.csv': 'https://superprenom.fr/datasets/prenoms-fete.csv'}
MISSING = os.path.join(os.environ.get('RUNNER_TEMP', tempfile.gettempdir()), 'prenoms-a-documenter.md')


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'say-my-name-data-update'})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def latest():
    """(année, url du zip national) de la dernière édition."""
    tool = get(TOOL).decode('utf-8', 'replace')
    for pid in dict.fromkeys(re.findall(r'/fr/statistiques/(\d+)\?sommaire=', tool)):
        page = get(f'{SITE}/fr/statistiques/{pid}').decode('utf-8', 'replace')
        found = sorted(set(re.findall(r'/fr/statistiques/fichier/\d+/prenoms-(\d{4})-nat_csv\.zip', page)))
        if found:
            y = found[-1]
            return int(y), SITE + re.search(rf'/fr/statistiques/fichier/\d+/prenoms-{y}-nat_csv\.zip', page).group(0)
    sys.exit('Lien du fichier national introuvable sur ' + TOOL)


def read_names(path):
    src = open(path, encoding='utf-8').read()
    head, body = re.match(r'(.*?)window\.NAMES=(\[.*\]);', src, re.S).groups()
    return head, json.loads(body)


def current_year():
    m = re.search(r'window\.HIST_Y=(\d{4})', open(os.path.join(DATA, 'hist.js'), encoding='utf-8').read())
    return int(m.group(1)) if m else 0


year, url = latest()
have = current_year()
print(f'Dernière année publiée : {year} · en place : {have}')
if year <= have and '--force' not in sys.argv:
    print('Rien à faire.'); sys.exit(0)

with tempfile.TemporaryDirectory() as tmp:
    z = zipfile.ZipFile(io.BytesIO(get(url)))
    csv_name = next(n for n in z.namelist() if n.endswith('.csv'))
    z.extract(csv_name, tmp)
    national = os.path.join(tmp, csv_name)

    # 1. nouveaux prénoms documentés (ajout seulement)
    missing = []
    try:
        for fn, u in ORIG.items(): open(os.path.join(tmp, fn), 'wb').write(get(u))
        fresh = os.path.join(tmp, 'names.js')
        log = subprocess.run([sys.executable, os.path.join(HERE, 'build_names.py'), tmp, fresh], check=True, capture_output=True, text=True).stdout
        m = re.search(r'Sans origine \(populaires\) : (.*)', log)
        missing = [x.strip().title() for x in m.group(1).split(',') if x.strip()] if m else []
        head, names = read_names(os.path.join(DATA, 'names.js'))
        have_n = {x['n'] for x in names}
        new = {x['n']: x for x in read_names(fresh)[1]}
        added = [x for x in new.values() if x['n'] not in have_n and x['m']]
        filled = 0
        for x in names:  # complète un sens resté vide (ajout manuel dans supplement.txt), sans rien écraser d'autre
            y = new.get(x['n'])
            if not x['m'] and y and y['m']: x.update(o=y['o'], m=y['m'], fam=y['fam']); filled += 1
        missing = [n for n in missing if n not in have_n]
        if added or filled:
            with open(os.path.join(DATA, 'names.js'), 'w', encoding='utf-8') as fh:
                fh.write(head + 'window.NAMES=' + json.dumps(names + added, ensure_ascii=False, separators=(',', ':')) + ';\n')
        print(len(added), 'nouveaux prénoms :', ', '.join(x['n'] for x in added), '·', filled, 'sens complétés')
    except Exception as e:  # les origines sont un plus : sans elles, on met quand même les chiffres à jour
        print('Ajout de prénoms ignoré :', e)

    # 2. naissances et historique de tous les prénoms
    subprocess.run([sys.executable, os.path.join(HERE, 'build_hist.py'), national], check=True)

# 3. rapport : prénoms courants sans origine documentée, sens sans traduction anglaise (ticket GitHub ouvert par la tâche planifiée)
names = read_names(os.path.join(DATA, 'names.js'))[1]
en = json.loads(re.search(r'window\.MEAN_EN=(\{.*\});', open(os.path.join(DATA, 'names.en.js'), encoding='utf-8').read(), re.S).group(1))
no_en = sorted({x['m'] for x in names if x['m'] and x['m'] not in en})
report = ''
if missing: report += f"## Prénoms courants sans origine ({year})\n\nÀ ajouter dans `scripts/supplement.txt` (format `Prénom|Origine|Sens`), puis relancer la tâche « Mise à jour des données » avec --force :\n\n" + ''.join(f'- {n}\n' for n in missing)
if no_en: report += "\n## Sens sans traduction anglaise\n\nÀ ajouter dans `data/names.js` → `data/names.en.js` (l'app affiche le français en attendant) :\n\n" + ''.join(f'- {m}\n' for m in no_en)
open(MISSING, 'w', encoding='utf-8').write(report)
print(len(missing), 'prénoms courants à documenter ·', len(no_en), 'sens sans anglais →', MISSING)
print('Données mises à jour jusqu’en', year)
