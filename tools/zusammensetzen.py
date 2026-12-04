"""Setzt die komplette Kompendium-HTML aus vorlage/ und daten/ zusammen."""
import re, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import fraktion_render as FR

try:
    import yaml
except ImportError:
    import subprocess
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-q', 'pyyaml'])
    import yaml


def zusammensetzen(root, einzeldatei=True):
    """einzeldatei=True: Design und Skripte stehen in der HTML (zum Herunterladen).
       einzeldatei=False: HTML verweist auf design.css und app.js (für die Webseite).
       Rückgabe: (html, app_js, fehlerliste)"""
    root = Path(root); V = root / 'vorlage'
    index = (V / 'index.html').read_text(encoding='utf-8')
    fehler, daten = [], []
    for fid in re.findall(r'<!--@fraktion:(\w+)-->', index):
        datei = root / 'daten' / 'fraktionen' / f'{fid}.yaml'
        try:
            d = yaml.safe_load(datei.read_text(encoding='utf-8'))
        except yaml.YAMLError as e:
            z = getattr(e, 'problem_mark', None)
            fehler.append(f'{datei.name}: Schreibfehler' + (f' in Zeile {z.line + 1}' if z else '') + f' ({getattr(e, "problem", e)})')
            continue
        except FileNotFoundError:
            fehler.append(f'{datei.name}: Datei fehlt'); continue
        try:
            html = FR.fraktion((V / 'fraktionen' / f'{fid}.html').read_text(encoding='utf-8'), d)
        except FR.Fehler as e:
            fehler.append(f'{datei.name}: {e}'); continue
        index = index.replace(f'<!--@fraktion:{fid}-->', html, 1)
        daten.append(d)
    if fehler:
        return None, None, fehler
    allg = json.loads((V / 'tooltips_allgemein.json').read_text(encoding='utf-8'))
    app = (V / 'app.js').read_text(encoding='utf-8').replace('/*@tooltips*/', json.dumps(FR.tooltips(allg, daten), ensure_ascii=False), 1)
    css = (V / 'design.css').read_text(encoding='utf-8')
    if einzeldatei:
        teile = re.split(r'\n;\n', app)
        index = index.replace('<!--@design-->', '<style>' + css + '</style>', 1)
        index = index.replace('<!--@app-->', ''.join('<script>' + t + '</script>' for t in teile), 1)
    else:
        index = index.replace('<!--@design-->', '<link rel="stylesheet" href="design.css">', 1)
        index = index.replace('<!--@app-->', '<script src="app.js"></script>', 1)
    return index, app, []
