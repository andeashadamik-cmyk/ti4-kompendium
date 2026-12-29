"""Kleiner MCP-Server mit genau einem Werkzeug: bild_erstellen (Nano Banana Pro = Gemini 3 Pro Image).

Claude Code startet ihn über .mcp.json. Er braucht nur Python; mit Pillow kann er zusätzlich
.webp speichern und eine kleine Vorschau zurückgeben.

Schlüssel: In der Cloud setzt die Umgebung ihn selbst ein (Netzwerk-Geheimnis für
generativelanguage.googleapis.com). Auf dem eigenen Rechner die Variable GEMINI_API_KEY setzen.
Den Schlüssel nie in diese Datei oder in .mcp.json schreiben.
"""
import base64, io, json, os, sys, urllib.error, urllib.request
from pathlib import Path

MODELL = 'gemini-3-pro-image'
URL = f'https://generativelanguage.googleapis.com/v1beta/models/{MODELL}:generateContent'
WURZEL = Path(__file__).resolve().parents[2]
FORMATE = {'.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp'}
SEITEN = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9']
MAX_VORLAGEN, MAX_BYTES = 6, 15_000_000
try: from PIL import Image
except ImportError: Image = None

WERKZEUG = {
    'name': 'bild_erstellen',
    'description': 'Erstellt oder bearbeitet EIN Bild mit Nano Banana Pro (Gemini 3 Pro Image) und speichert es im Projekt. '
                   'Jeder Aufruf kostet Geld über den Gemini-Schlüssel des Nutzers. Mit vorlagen werden vorhandene Bilder umgestaltet oder als Stilvorbild genutzt.',
    'inputSchema': {
        'type': 'object', 'additionalProperties': False, 'required': ['beschreibung', 'ziel'],
        'properties': {
            'beschreibung': {'type': 'string', 'minLength': 1, 'description': 'Was zu sehen sein soll: Motiv, Stil, Licht, Ausschnitt. Englisch klappt meist am besten.'},
            'ziel': {'type': 'string', 'description': 'Zieldatei im Projekt, z. B. bilder/stimmung/neu.webp (.png, .jpg oder .webp)'},
            'vorlagen': {'type': 'array', 'items': {'type': 'string'}, 'maxItems': MAX_VORLAGEN, 'description': 'Bilddateien aus dem Projekt als Vorlage'},
            'seitenverhaeltnis': {'type': 'string', 'enum': SEITEN, 'default': '16:9'},
            'groesse': {'type': 'string', 'enum': ['1K', '2K', '4K'], 'default': '1K', 'description': '4K kostet deutlich mehr'},
            'ueberschreiben': {'type': 'boolean', 'default': False, 'description': 'Vorhandene Zieldatei ersetzen'}}},
    'annotations': {'title': 'Bild mit Nano Banana erstellen', 'readOnlyHint': False, 'destructiveHint': True, 'idempotentHint': False, 'openWorldHint': True}}


class Fehler(Exception): pass


def pfad(text):
    """Nur Bilddateien innerhalb des Projekts"""
    p = (WURZEL / text).resolve()
    if not p.is_relative_to(WURZEL) or '.git' in p.relative_to(WURZEL).parts: raise Fehler(f'„{text}“ liegt außerhalb des Projekts.')
    if p.suffix.lower() not in FORMATE: raise Fehler(f'„{text}“: nur .png, .jpg oder .webp.')
    return p


def erstellen(a):
    # Erst alles prüfen, dann bezahlen
    fremd = set(a) - set(WERKZEUG['inputSchema']['properties'])
    if fremd: raise Fehler('Unbekannte Angabe: ' + ', '.join(sorted(fremd)))
    text, ziel, vorlagen = a.get('beschreibung'), a.get('ziel'), a.get('vorlagen') or []
    if not isinstance(text, str) or not text.strip(): raise Fehler('Die Beschreibung fehlt.')
    if not isinstance(ziel, str) or not ziel: raise Fehler('Die Zieldatei fehlt.')
    if not isinstance(vorlagen, list) or not all(isinstance(v, str) for v in vorlagen): raise Fehler('vorlagen muss eine Liste von Dateinamen sein.')
    if len(vorlagen) > MAX_VORLAGEN: raise Fehler(f'Höchstens {MAX_VORLAGEN} Vorlagen.')
    seite, groesse = a.get('seitenverhaeltnis', '16:9'), a.get('groesse', '1K')
    if seite not in SEITEN: raise Fehler('Seitenverhältnis: ' + ', '.join(SEITEN))
    if groesse not in ('1K', '2K', '4K'): raise Fehler('Größe: 1K, 2K oder 4K')
    z = pfad(ziel)
    if z.exists() and a.get('ueberschreiben') is not True: raise Fehler(f'{ziel} gibt es schon. Anderen Namen wählen oder ueberschreiben setzen.')
    if z.suffix.lower() == '.webp' and not Image: raise Fehler('Für .webp fehlt Pillow (pip install pillow). Alternativ .png wählen.')
    teile, summe = [{'text': text}], 0
    for v in vorlagen:
        p = pfad(v)
        if not p.is_file(): raise Fehler(f'Vorlage {v} gibt es nicht.')
        b = p.read_bytes(); summe += len(b)
        if summe > MAX_BYTES: raise Fehler('Die Vorlagen sind zusammen größer als 15 MB.')
        teile.append({'inlineData': {'mimeType': FORMATE[p.suffix.lower()], 'data': base64.b64encode(b).decode()}})
    kopf = {'Content-Type': 'application/json'}
    if os.environ.get('GEMINI_API_KEY'): kopf['x-goog-api-key'] = os.environ['GEMINI_API_KEY']
    anfrage = {'contents': [{'parts': teile}], 'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': seite, 'imageSize': groesse}}}
    try:
        with urllib.request.urlopen(urllib.request.Request(URL, json.dumps(anfrage).encode(), kopf), timeout=240) as r: d = json.load(r)
    except urllib.error.HTTPError as e:
        roh = e.read().decode('utf-8', 'replace')
        try: grund = json.loads(roh)['error']['message']
        except (ValueError, KeyError, TypeError): grund = roh[:300]
        hilfe = ' – Ist der Gemini-Schlüssel eingetragen (GEMINI_API_KEY)?' if e.code in (401, 403) else ' – Kontingent oder Guthaben prüfen.' if e.code == 429 else ''
        raise Fehler(f'Gemini meldet Fehler {e.code}: {grund}{hilfe}')
    except (OSError, ValueError) as e: raise Fehler(f'Gemini nicht erreichbar: {e}')
    kand = (d.get('candidates') or [{}])[0]
    bild = next((p['inlineData'] for p in (kand.get('content') or {}).get('parts') or [] if 'inlineData' in p and not p.get('thought')), None)
    if not bild: raise Fehler('Gemini hat kein Bild geliefert: ' + str(kand.get('finishMessage') or kand.get('finishReason') or d.get('promptFeedback') or 'ohne Begründung'))
    daten, art = base64.b64decode(bild['data']), bild.get('mimeType')
    antwort, masse = [], ''
    z.parent.mkdir(parents=True, exist_ok=True)
    if Image:
        im = Image.open(io.BytesIO(daten)).convert('RGB'); masse = f', {im.width}×{im.height}'
        if FORMATE[z.suffix.lower()] == art: z.write_bytes(daten)
        else: im.save(z, **({} if z.suffix.lower() == '.png' else {'quality': 88}))
        im.thumbnail((1024, 1024)); k = io.BytesIO(); im.save(k, 'JPEG', quality=80)
        antwort.append({'type': 'image', 'mimeType': 'image/jpeg', 'data': base64.b64encode(k.getvalue()).decode()})
    else:
        if FORMATE[z.suffix.lower()] != art: z = z.with_suffix({'image/png': '.png', 'image/webp': '.webp'}.get(art, '.jpg'))
        if z.exists() and a.get('ueberschreiben') is not True: z = z.with_name(f'{z.stem}-neu{z.suffix}')
        z.write_bytes(daten)
    return [{'type': 'text', 'text': f'Gespeichert: {z.relative_to(WURZEL).as_posix()}{masse}, {z.stat().st_size // 1024} KB'}] + antwort


def antworte(m):
    """Antwort auf eine Nachricht oder None bei Mitteilungen ohne id"""
    if not isinstance(m, dict) or 'method' not in m: return None
    art, p = m['method'], m.get('params') or {}
    if 'id' not in m: return None
    ok = lambda r: {'jsonrpc': '2.0', 'id': m['id'], 'result': r}
    nein = lambda c, t: {'jsonrpc': '2.0', 'id': m['id'], 'error': {'code': c, 'message': t}}
    if art == 'initialize':
        v = p.get('protocolVersion')
        return ok({'protocolVersion': v if v in ('2024-11-05', '2025-03-26', '2025-06-18') else '2025-06-18', 'capabilities': {'tools': {}}, 'serverInfo': {'name': 'nanobanana', 'version': '1.0.0'}})
    if art == 'ping': return ok({})
    if art == 'tools/list': return ok({'tools': [WERKZEUG]})
    if art == 'tools/call':
        if p.get('name') != WERKZEUG['name']: return nein(-32602, 'Unbekanntes Werkzeug')
        try: return ok({'content': erstellen(p.get('arguments') or {}), 'isError': False})
        except Fehler as e: return ok({'content': [{'type': 'text', 'text': str(e)}], 'isError': True})
        except Exception as e: return ok({'content': [{'type': 'text', 'text': f'Unerwarteter Fehler: {type(e).__name__}: {e}'}], 'isError': True})
    return nein(-32601, f'Unbekannte Methode: {art}')


def main():
    sys.stdin.reconfigure(encoding='utf-8'); sys.stdout.reconfigure(encoding='utf-8', newline='\n')
    for zeile in sys.stdin:
        if not zeile.strip(): continue
        try: a = antworte(json.loads(zeile))
        except ValueError: a = {'jsonrpc': '2.0', 'id': None, 'error': {'code': -32700, 'message': 'Kein gültiges JSON'}}
        if a: print(json.dumps(a, ensure_ascii=False), flush=True)


if __name__ == '__main__': main()
