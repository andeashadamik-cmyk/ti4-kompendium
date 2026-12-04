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


def zusammensetzen(root):
    root = Path(root)
    index = (root / 'vorlage' / 'index.html').read_text(encoding='utf-8')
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
            vorlage = (root / 'vorlage' / 'fraktionen' / f'{fid}.html').read_text(encoding='utf-8')
            html = FR.fraktion(vorlage, d)
        except FR.Fehler as e:
            fehler.append(f'{datei.name}: {e}'); continue
        index = index.replace(f'<!--@fraktion:{fid}-->', html, 1)
        daten.append(d)
    if fehler:
        return None, fehler
    allg = json.loads((root / 'vorlage' / 'tooltips_allgemein.json').read_text(encoding='utf-8'))
    index = index.replace('/*@tooltips*/', json.dumps(FR.tooltips(allg, daten), ensure_ascii=False), 1)
    return index, []


if __name__ == '__main__':
    html, f = zusammensetzen(Path(__file__).resolve().parent.parent)
    if f: print('\n'.join(f)); sys.exit(1)
    print(len(html))
