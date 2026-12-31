"""Lecture du fichier national des prénoms, ancien format (nat2021.csv : sexe;preusuel;annais;nombre)
comme nouveau (prenoms-AAAA-nat.csv : sexe;prenom;periode;valeur;rang)."""
import csv


def births(path):
    """Renvoie la liste des (sexe, PRÉNOM, année, naissances), sans les prénoms rares ni les années inconnues."""
    out = []
    with open(path, encoding='utf-8') as f:
        for r in csv.DictReader(f, delimiter=';'):
            p = r.get('preusuel') or r.get('prenom') or ''
            y = r.get('annais') or r.get('periode') or ''
            if p.startswith('_') or not y.isdigit() or len(p) < 2: continue
            out.append((int(r['sexe']), p, int(y), int(r.get('nombre') or r.get('valeur'))))
    return out
