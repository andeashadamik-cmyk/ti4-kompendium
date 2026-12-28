"""Fügt Wappen und Anführer-Porträts ein – wird von bauen.py aufgerufen.

Bilder liegen in bilder/<fraktion>/ als wappen.webp, agent.webp, kommandant.webp, held.webp.
Weitere Porträts: agent2/agent3 (Nomade: drei Agenten-Karten) und held2/held3 (Keleres: drei
mögliche Helden auf einer Karte).
Fehlt ein Bild, bleibt an dieser Stelle die bisherige Darstellung (farbiger Kreis mit Kürzel).
Stimmungsbilder (KI-erzeugt mit Higgsfield) liegen in bilder/stimmung/: start.webp für die
Startseite, sonst <kapitel>.webp mit der Sprungmarke des Kapitels, z. B. zag.webp = Agendakarten.
Teilen sich Kapitel ein Bild, stehen beide Sprungmarken im Namen: zh_zg.webp.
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
    """{kapitel: Bytes} für die Stimmungsbilder"""
    return {p.stem: p.read_bytes() for p in sorted((Path(root) / 'bilder' / 'stimmung').glob('*.webp'))}


def stimmung_einbauen(seite, bilder, einzeldatei):
    css = []
    for k, b in bilder.items():
        url = data_uri(b) if einzeldatei else f'bilder/stimmung/{k}.webp'
        if k == 'start':
            css.append(f'.home-hero{{--band:url("{url}")}}'); continue
        kapitel = k.split('_')
        css.append(','.join(f'#{x}' for x in kapitel) + f'{{--band:url("{url}")}}')
        for x in kapitel:
            if f'class="fhead" id="{x}"' not in seite: raise SystemExit(f'FEHLER: bilder/stimmung/{k}.webp – Kapitel „{x}“ gibt es nicht')
            seite = seite.replace(f'class="fhead" id="{x}"', f'class="fhead band" id="{x}"', 1)
    if not css: return seite
    kopf = '<style id="stimmung">' + ''.join(css) + '</style>' + ('<script>window.TI4START=1</script>' if 'start' in bilder else '')
    return seite.replace('</head>', kopf + '</head>', 1)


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
