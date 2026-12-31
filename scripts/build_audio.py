#!/usr/bin/env python3
"""Génère la prononciation de chaque prénom : audio/<nom en hexadécimal UTF-8>.mp3.

Pourquoi : la synthèse vocale du navigateur est absente ou bloquée sur certains navigateurs (Brave, certains Android).
Un fichier audio se lit partout. Seuls les prénoms sans fichier sont générés : la base reste incrémentale.

Voix : Piper « fr_FR-siwis-medium » (jeu de données SIWIS, Licence CC-BY 4.0). Nécessite : pip install piper-tts, ffmpeg.
Usage : python3 scripts/build_audio.py [--check]   (--check : code 1 s'il manque des fichiers, sans rien générer)
"""
import json, os, re, subprocess, sys, tempfile, time, urllib.request, wave

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
OUT = os.path.join(ROOT, 'audio')
VOICE = 'fr_FR-siwis-medium'
HF = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/fr/fr_FR/siwis/medium/'
CACHE = os.environ.get('PIPER_VOICES', os.path.join(tempfile.gettempdir(), 'piper-voices'))


def fname(n):  # même calcul que clip() dans js/app.js
    return n.encode('utf-8').hex() + '.mp3'


names = [x['n'] for x in json.loads(re.search(r'window\.NAMES=(\[.*\]);', open(os.path.join(ROOT, 'data', 'names.js'), encoding='utf-8').read(), re.S).group(1))]
os.makedirs(OUT, exist_ok=True)
todo = [n for n in names if not os.path.exists(os.path.join(OUT, fname(n)))]
print(len(todo), 'prononciations à générer sur', len(names))
if '--check' in sys.argv: sys.exit(1 if todo else 0)
if not todo: sys.exit(0)

os.makedirs(CACHE, exist_ok=True)
for ext in ('.onnx.json', '.onnx'):
    path = os.path.join(CACHE, VOICE + ext)
    for i in range(6):  # Hugging Face limite parfois le débit (429)
        if os.path.exists(path) and os.path.getsize(path) > 1000: break
        try:
            req = urllib.request.Request(HF + VOICE + ext, headers={'User-Agent': 'say-my-name-audio'})
            with urllib.request.urlopen(req, timeout=300) as r, open(path, 'wb') as fh: fh.write(r.read())
        except Exception as e:
            print('Téléchargement de la voix :', e, '· nouvel essai'); time.sleep(20 * (i + 1))
try:
    from piper_tts import PiperVoice
except ImportError:
    from piper import PiperVoice
voice = PiperVoice.load(os.path.join(CACHE, VOICE + '.onnx'))

AF = ('silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,'
      'adelay=60,apad=pad_dur=0.12')
with tempfile.TemporaryDirectory() as tmp:
    for i, n in enumerate(todo, 1):
        wav = os.path.join(tmp, 'n.wav')
        with wave.open(wav, 'wb') as w: voice.synthesize_wav(n + '.', w)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav, '-af', AF, '-ac', '1', '-ar', '22050', '-b:a', '32k',
                        os.path.join(OUT, fname(n))], check=True)
        if i % 200 == 0: print(i, '/', len(todo))
print('Prononciations prêtes :', len(names))
