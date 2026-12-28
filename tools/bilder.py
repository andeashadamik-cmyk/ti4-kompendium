"""Fügt Wappen und Anführer-Porträts ein – wird von bauen.py aufgerufen.

Bilder liegen in bilder/<fraktion>/ als wappen.webp, agent.webp, kommandant.webp, held.webp.
Weitere Porträts: agent2/agent3 (Nomade: drei Agenten-Karten) und held2/held3 (Keleres: drei
mögliche Helden auf einer Karte).
Fehlt ein Bild, bleibt an dieser Stelle die bisherige Darstellung (farbiger Kreis mit Kürzel).
Stimmungsbilder (KI-erzeugt mit Higgsfield) liegen in bilder/stimmung/: start.webp für die
Startseite, sonst <kapitel>.webp mit der Sprungmarke des Kapitels, z. B. zag.webp = Agendakarten.
Teilen sich Kapitel ein Bild, stehen die Sprungmarken im Namen: za_zau.webp.
fraktion.webp ist der Hintergrund aller Fraktionsköpfe (wird in der Fraktionsfarbe eingefärbt).
In klein/ liegen dieselben Motive als Vorschau (480 × 320) für die Kacheln der Startseite.
Alle Bilder wieder entfernen: den Ordner bilder/ löschen und neu bauen.
"""
import re, json, base64
from pathlib import Path

ARTEN = ('wappen', 'agent', 'agent2', 'agent3', 'kommandant', 'held', 'held2', 'held3')
NAMEN = {'AGENT': 'agent', 'KOMMANDANT': 'kommandant', 'HELD': 'held'}
HINWEIS = '<p class="bildrecht">Inoffizielles Fan-Projekt. Wappen und Porträts © Fantasy Flight Games / Asmodee.</p>'
HINWEIS_START = HINWEIS.replace('</p>', ' Stimmungsbilder mit KI erstellt.</p>')


def breite(b):
    """Breite einer WebP-Datei (VP8, VP8L oder VP8X)."""
    art = b[12:16]
    if art == b'VP8X': return int.from_bytes(b[24:27], 'little') + 1
    if art == b'VP8L': return (int.from_bytes(b[21:25], 'little') & 0x3fff) + 1
    return int.from_bytes(b[26:28], 'little') & 0x3fff


def lesen(root):
    """{fraktion: {art: Bytes}} für alle vorhandenen Bilder"""
    da = {}
    for p in sorted((Path(root) / 'bilder').glob('*/*.webp')):
        if p.stem in ARTEN: da.setdefault(p.parent.name, {})[p.stem] = p.read_bytes()
    return da


def stimmung(root):
    """{name: Bytes} für die Stimmungsbilder; Vorschaubilder heißen klein/<name>"""
    d = Path(root) / 'bilder' / 'stimmung'
    return {p.relative_to(d).with_suffix('').as_posix(): p.read_bytes() for p in sorted(d.rglob('*.webp'))}


def stimmung_einbauen(seite, bilder, einzeldatei):
    """Legt je Bild eine CSS-Variable an: --st-<kapitel> groß, --sk-<kapitel> Vorschau"""
    if not bilder: return seite
    wurzel, css = [], []
    for k, b in bilder.items():
        url = data_uri(b) if einzeldatei else f'bilder/stimmung/{k}.webp'
        name = k.split('/')[-1]; art = 'sk' if k.startswith('klein/') else 'st'
        wurzel.append(f'--{art}-{name}:url("{url}")')
        kapitel = name.split('_')
        if len(kapitel) > 1: wurzel += [f'--{art}-{x}:var(--{art}-{name})' for x in kapitel]
        if art == 'sk': continue
        if name == 'start': css.append('.home-hero{--band:var(--st-start)}'); continue
        if name == 'fraktion': css.append('.fpage .fhead{--band:var(--st-fraktion)}'); continue
        for x in kapitel:
            if f'class="fhead" id="{x}"' not in seite: raise SystemExit(f'FEHLER: bilder/stimmung/{k}.webp – Kapitel „{x}“ gibt es nicht')
            seite = seite.replace(f'class="fhead" id="{x}"', f'class="fhead band" id="{x}"', 1)
            css.append(f'#{x}{{--band:var(--st-{x})}}')
    kopf = '<style id="stimmung">:root{' + ';'.join(wurzel) + '}' + ''.join(css) + '</style>'
    if 'start' in bilder: kopf += '<script>window.TI4START=1</script>'
    return seite.replace('</head>', kopf + '</head>', 1)


def schaubilder(root):
    """{name: Bytes} für die Schaubilder der Spielhilfe (erzeugt mit tools/schaubilder/)"""
    return {p.stem: p.read_bytes() for p in sorted((Path(root) / 'bilder' / 'schaubild').glob('*.webp'))}


def schaubilder_einbauen(seite, bilder, einzeldatei):
    """Prüft die Verweise; in der Einzeldatei stecken die Bilder in der HTML"""
    for k in sorted(set(re.findall(r'bilder/schaubild/([\w-]+)\.webp', seite))):
        if k not in bilder: raise SystemExit(f'FEHLER: bilder/schaubild/{k}.webp fehlt')
        if einzeldatei: seite = seite.replace(f'bilder/schaubild/{k}.webp', data_uri(bilder[k]))
    return seite


def data_uri(b): return 'data:image/webp;base64,' + base64.b64encode(b).decode()


def einbauen(seite, bilder, einzeldatei):
    """einzeldatei=True: Bilder stecken in der HTML, sonst Verweise auf bilder/…"""
    if not bilder: return seite
    css = []
    for f, arten in bilder.items():
        for art, b in arten.items():
            url = data_uri(b) if einzeldatei else f'bilder/{f}/{art}.webp'
            css.append(f'.bi-{f}-{art}{{background-image:url("{url}")!important}}')

        a = seite.index(f'<section class="page fpage" data-fid="{f}"'); z = seite.index('</section>', a)
        t = seite[a:z]
        if 'wappen' in arten:
            t = t.replace('class="em fi"', f'class="em fi wp bi-{f}-wappen"', 1)
        if 'held' in arten:
            klein = ' klein' if breite(arten['held']) < 200 else ''
            t = t.replace('<div class="fhead"', '<div class="fhead mitbild"', 1)
            # Porträt ans Ende des Kopfbereichs setzen: passendes </div> suchen
            i = t.index('<div class="fhead mitbild"'); tiefe = 0
            for m in re.finditer(r'<(/?)div\b', t[i:]):
                tiefe += -1 if m.group(1) else 1
                if tiefe == 0: ende = i + m.start(); break
            t = t[:ende] + f'<div class="hp{klein} bi-{f}-held" aria-hidden="true"></div>' + t[ende:]

        zahl = {}
        n_karten = {k: len(re.findall(rf'<span class="tag">{k}</span><h3', t)) for k in NAMEN}

        def karte(m):
            tag, art = m.group(2), NAMEN[m.group(2)]
            zahl[tag] = zahl.get(tag, 0) + 1
            if n_karten[tag] > 1: da = [art if zahl[tag] == 1 else f'{art}{zahl[tag]}']
            else: da = [art, art + '2', art + '3']
            da = [x for x in da if x in arten]
            if not da: return m.group(0)
            name = re.sub('<[^>]+>', '', m.group(4))
            portraets = ''.join(f'<div class="lp bi-{f}-{x}" role="img" aria-label="Porträt: {name}"></div>' for x in da)
            mehr = ' mehr' if len(da) > 1 else ''
            return (f'{m.group(1)}<div class="lk{mehr}">{portraets}<div class="lt">'
                    f'<span class="tag">{tag}</span>{m.group(3)}</div></div>')
        t = re.sub(r'(<div class="card[^"]*">)<span class="tag">(AGENT|KOMMANDANT|HELD)</span>(<h3[^>]*>(.*?)</h3>)', karte, t)
        seite = seite[:a] + t + HINWEIS + seite[z:]
        # Kleine Abzeichen (Seitenleiste und Übersichtstabelle)
        if 'wappen' in arten:
            seite = seite.replace(f'<a href="#{f}"><span class="fi sm"', f'<a href="#{f}"><span class="fi sm wp bi-{f}-wappen"')
            seite = re.sub(rf'(<a[^>]*data-id="{f}"[^>]*><b class="fi)"', rf'\1 wp bi-{f}-wappen"', seite)
    # JS erfährt, für welche Fraktionen es Bilder gibt
    liste = {f: list(a) for f, a in bilder.items()}
    kopf = '<style id="bilder">' + ''.join(css) + '</style><script>window.TI4BILDER=' + json.dumps(liste) + '</script>'
    seite = seite.replace('<div id="home"></div></section>', '<div id="home"></div>' + HINWEIS_START + '</section>', 1)
    return seite.replace('</head>', kopf + '</head>', 1)
