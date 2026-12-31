#!/usr/bin/env python3
"""Met à jour les naissances (data/hist.js et les chiffres de data/names.js) quand l'INSEE publie une nouvelle année.

Lancé chaque semaine par .github/workflows/update-data.yml ; ne fait rien si l'année publiée est déjà en place.
Usage : python3 scripts/update_data.py [--force]

La page de l'outil « classement des prénoms » (stable) pointe vers la page du fichier en cours,
qui contient le lien prenoms-AAAA-nat_csv.zip.
"""
import io, os, re, subprocess, sys, tempfile, urllib.request, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = 'https://www.insee.fr'
TOOL = SITE + '/fr/statistiques/3532172'


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'say-my-name-data-update'})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def latest():
    """(année, url du zip national) de la dernière édition."""
    tool = get(TOOL).decode('utf-8', 'replace')
    pages = list(dict.fromkeys(re.findall(r'/fr/statistiques/(\d+)\?sommaire=', tool)))
    for pid in pages:
        page = get(f'{SITE}/fr/statistiques/{pid}').decode('utf-8', 'replace')
        found = sorted(set(re.findall(r'/fr/statistiques/fichier/\d+/prenoms-(\d{4})-nat_csv\.zip', page)))
        if found:
            y = found[-1]
            path = re.search(rf'/fr/statistiques/fichier/\d+/prenoms-{y}-nat_csv\.zip', page).group(0)
            return int(y), SITE + path
    sys.exit('Lien du fichier national introuvable sur ' + TOOL)


def current_year():
    m = re.search(r'window\.HIST_Y=(\d{4})', open(os.path.join(HERE, '..', 'data', 'hist.js'), encoding='utf-8').read())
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
    subprocess.run([sys.executable, os.path.join(HERE, 'build_hist.py'), os.path.join(tmp, csv_name)], check=True)
print('Données mises à jour jusqu’en', year)
