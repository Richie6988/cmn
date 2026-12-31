import unicodedata,re
def strip(s): return ''.join(c for c in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(c)!='Mn')
def pkey(s):
    """Clé phonétique prudente : regroupe les orthographes d'un même son (Mathis/Matis/Mathys).
    « ai » / « ay » restent a + i : Laya ≠ Léa, Thaïs ≠ Tess, Ismaïl ≠ Ismaël."""
    s=strip(s).replace(' ','').replace("'",'')
    if '-' in s: return '-'.join(pkey(x) for x in s.split('-'))  # composés gardés à part
    for a,b in [('sch','§'),('sh','§'),('chr','kr'),('ch','§'),('ph','f'),('th','t'),('ck','k'),('qu','k'),('c','k'),('ae','e'),('y','i'),('w','v'),('oo','ou')]:
        s=s.replace(a,b)
    s=re.sub(r'^h','',s)
    s=re.sub(r'([^aeiou])h',r'\1',s)
    s=re.sub(r'h$','',s)
    s=re.sub(r'(.)\1+',r'\1',s)
    s=re.sub(r'(ane|an|ann|anne)$','an',s)
    s=re.sub(r'(ene|enne)$','en',s)
    s=re.sub(r'(ie|i)$','i',s)
    s=re.sub(r'(eo|eau|o)$','o',s)
    s=re.sub(r'(inah)$','ina',s)
    return s
