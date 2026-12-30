import unicodedata,re
def strip(s): return ''.join(c for c in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(c)!='Mn')
def pkey(s):
    s=strip(s).replace('-','').replace(' ','').replace("'",'')
    for a,b in [('ph','f'),('th','t'),('ck','k'),('qu','k'),('c','k'),('y','i'),('w','ou'),('ae','e'),('ai','e'),('ei','e'),('ea','i'),('ee','i'),('oo','ou'),('z','s')]:
        s=s.replace(a,b)
    s=re.sub(r'h','',s)
    s=re.sub(r'(.)\1+',r'\1',s)
    s=re.sub(r'(ane|an|ann|anne)$','an',s)
    s=re.sub(r'(ene|en|enne)$','en',s)
    s=re.sub(r'(ise|is|ys|iss)$','is',s)
    s=re.sub(r'([^aeiou])e$',r'\1',s)  # silent e
    s=re.sub(r'(ie|i)$','i',s)
    s=re.sub(r'(eo|eau|o)$','o',s)
    s=re.sub(r'(ina|inah)$','ina',s)
    return s
