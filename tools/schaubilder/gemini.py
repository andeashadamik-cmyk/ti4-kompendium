"""Schaubilder mit Gemini (Nano Banana Pro) neu malen.

Aufruf: python3 gemini.py <Ordner mit den 3D-Vorlagen als PNG> <Zielordner> <Szene ...>
Die Vorlagen erzeugt rendern.js, die Beschreibungen stehen in gemini.json.
Der Schlüssel steht nie im Code: In der Cloud-Umgebung setzt ihn das Netzwerk ein,
sonst aus der Umgebungsvariable GEMINI_API_KEY.
"""
import base64, json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image:generateContent'
STIL = ("Use the attached picture only as a guide for composition, meaning and which side is blue or red. Repaint it completely as high-end cinematic science-fiction concept art: "
"realistic detailed spaceships and materials, dramatic volumetric light, deep space with blue and violet nebula, rich colours, painterly but crisp. "
"Original designs, no existing franchise. Must stay readable as a small instruction picture: one clear main action, strong contrast, uncluttered. "
"No text, letters, logos or watermark. Wide 16:10 framing. Scene: ")
SZENEN = json.loads(Path(__file__).with_name('gemini.json').read_text(encoding='utf-8'))


def malen(vorlagen, ziel, name):
    bild = base64.b64encode((Path(vorlagen) / f'{name}.png').read_bytes()).decode()
    daten = {'contents': [{'parts': [{'text': STIL + SZENEN[name]}, {'inlineData': {'mimeType': 'image/png', 'data': bild}}]}],
             'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '3:2', 'imageSize': '1K'}}}
    kopf = {'Content-Type': 'application/json'}
    if os.environ.get('GEMINI_API_KEY'):
        kopf['x-goog-api-key'] = os.environ['GEMINI_API_KEY']
    with urllib.request.urlopen(urllib.request.Request(URL, json.dumps(daten).encode(), kopf), timeout=120) as r:
        teile = json.load(r)['candidates'][0]['content']['parts']
    roh = next(t['inlineData'] for t in teile if 'inlineData' in t)
    endung = roh['mimeType'].split('/')[-1]
    (Path(ziel) / f'{name}.{endung}').write_bytes(base64.b64decode(roh['data']))
    return name


if __name__ == '__main__':
    vorlagen, ziel, *namen = sys.argv[1:]
    Path(ziel).mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(6) as p:
        for n in p.map(lambda n: malen(vorlagen, ziel, n), namen):
            print(n)
