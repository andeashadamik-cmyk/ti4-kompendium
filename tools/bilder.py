"""Fügt Wappen und Anführer-Porträts ein – wird von bauen.py aufgerufen.

Bilder liegen in bilder/<fraktion>/ als wappen.webp, agent.webp, kommandant.webp, held.webp.
Weitere Porträts: agent2/agent3 (Nomade: drei Agenten-Karten) und held2/held3 (Keleres: drei
mögliche Helden auf einer Karte). heimat.webp ist das Original-Systemfeld der Heimat; heimat2 zeigt
bei Firmament die Obsidian-Seite. Keleres nutzt die Felder von Mentak, Xxcha und Argent.
Fehlt ein Bild, bleibt an dieser Stelle die bisherige Darstellung (farbiger Kreis mit Kürzel).
Stimmungsbilder (KI-erzeugt mit Higgsfield) liegen in bilder/stimmung/: start.webp für die
Startseite, sonst <kapitel>.webp mit der Sprungmarke des Kapitels, z. B. zag.webp = Agendakarten.
Teilen sich Kapitel ein Bild, stehen die Sprungmarken im Namen: zc_ov.webp.
fraktion.webp ist der Hintergrund aller Fraktionsköpfe (wird in der Fraktionsfarbe eingefärbt).
In klein/ liegen dieselben Motive als Vorschau (480 × 320) für die Kacheln der Startseite.
welt/ enthält die Heimatwelten (KI-erzeugt): <fraktion>.webp (1800 × 771) für Fraktionskopf, Startseite und
Heldenauftritt, klein/ dieselben als Vorschau (900 × 386) und lage/ die Lagen im Spielplan (<fraktion>-<lage>.webp).
symbol/ enthält die Spielsymbole (Technologiefarben, Handelswaren, Einheiten …); in HTML und JavaScript
stehen sie als <i class="sy sy-<name>"></i> bereit.
Alle Bilder wieder entfernen: den Ordner bilder/ löschen und neu bauen.
"""
import re, json, base64
from pathlib import Path

ARTEN = ('wappen', 'agent', 'agent2', 'agent3', 'kommandant', 'held', 'held2', 'held3', 'heimat', 'heimat2')
NAMEN = {'AGENT': 'agent', 'KOMMANDANT': 'kommandant', 'HELD': 'held'}
HINWEIS = '<p class="bildrecht">Inoffizielles Fan-Projekt. Wappen, Porträts, Systemfelder und Spielsymbole © Fantasy Flight Games / Asmodee. Bilder und Filme der Heimatwelten mit KI erstellt.</p>'
HINWEIS_START = HINWEIS.replace('</p>', ' Stimmungs- und Schaubilder mit KI erstellt.</p>')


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


def welten(root):
    """{name: Bytes} der Heimatwelten; Vorschau heißt klein/<fraktion>, Lagen im Spielplan lage/<fraktion>-<lage>"""
    d = Path(root) / 'bilder' / 'welt'
    return {p.relative_to(d).with_suffix('').as_posix(): p.read_bytes() for p in sorted(d.rglob('*.webp'))}


def welten_einbauen(seite, bilder, einzeldatei):
    """CSS-Variablen --w-<fraktion> (groß), --wk-<fraktion> (Vorschau), --wl-<fraktion>-<lage>; die Einzeldatei enthält nur die Vorschau"""
    fids = [k[6:] for k in bilder if k.startswith('klein/')]
    if not fids: return seite
    wurzel, css = [], []
    for k, b in bilder.items():
        if einzeldatei and '/' not in k: continue
        url = data_uri(b) if einzeldatei else f'bilder/welt/{k}.webp'
        art = 'wk' if k.startswith('klein/') else 'wl' if '/' in k else 'w'
        wurzel.append(f'--{art}-{k.split("/")[-1]}:url("{url}")')
    for f in fids:
        if f'<section class="page fpage" data-fid="{f}"' not in seite: raise SystemExit(f'FEHLER: bilder/welt/klein/{f}.webp – Fraktion gibt es nicht')
        if f in bilder and not einzeldatei: css.append(f'.welt-{f}{{--w:var(--w-{f});--wk:var(--wk-{f})}}')
        else: css.append(f'.welt-{f}{{--w:none;--wk:var(--wk-{f})}}')
        a = seite.index(f'<section class="page fpage" data-fid="{f}"')
        seite = seite[:a] + seite[a:].replace('<div class="fhead mitbild"', f'<div class="fhead mitbild welt welt-{f}"', 1)
    return seite.replace('</head>', '<style id="welten">:root{' + ';'.join(wurzel) + '}' + ''.join(css) + f'</style><script>window.TI4WELT={json.dumps(fids)}</script></head>', 1)


def filme(root):
    """[Name] der bewegten Bilder in bilder/film/ (KI-Schleifen, siehe tools/film/)"""
    return sorted(p.stem for p in (Path(root) / 'bilder' / 'film').glob('*.mp4'))


def stimmung_einbauen(seite, bilder, einzeldatei, film=()):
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
        if name == 'start': css.append('.gx{--band:var(--st-start)}'); continue
        if name == 'fraktion': css.append('.fpage .fhead{--band:var(--st-fraktion)}'); continue
        for x in kapitel:
            if f'class="fhead" id="{x}"' not in seite: raise SystemExit(f'FEHLER: bilder/stimmung/{k}.webp – Kapitel „{x}“ gibt es nicht')
            seite = seite.replace(f'class="fhead" id="{x}"', f'class="fhead band" id="{x}"', 1)
            css.append(f'#{x}{{--band:var(--st-{x})}}')
    kopf = '<style id="stimmung">:root{' + ';'.join(wurzel) + '}' + ''.join(css) + '</style>'
    if 'start' in bilder: kopf += '<script>window.TI4START=1</script>'
    if film: kopf += f'<script>window.TI4FILM={list(film)}</script>'
    return seite.replace('</head>', kopf + '</head>', 1)


def schaubilder(root):
    """{name: Bytes} für die Schaubilder der Spielhilfe (3D-Vorlage und KI, siehe tools/schaubilder/)"""
    return {p.stem: p.read_bytes() for p in sorted((Path(root) / 'bilder' / 'schaubild').glob('*.webp'))}


def bewegt(root):
    """Ebenen der bewegten Schaubilder: {Szene: {Ebene: [x, y, Breite, Höhe]}} – siehe tools/schaubilder/ebenen/"""
    f = Path(root) / 'bilder' / 'schaubild' / 'bewegt' / 'ebenen.json'
    return json.loads(f.read_text(encoding='utf-8')) if f.exists() else {}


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


def symbole(root):
    """{name: Bytes} für die Spielsymbole"""
    return {p.stem: p.read_bytes() for p in sorted((Path(root) / 'bilder' / 'symbol').glob('*.webp'))}


FARBE = {'Blau': 'tb', 'Grün': 'tg', 'Gelb': 'ty', 'Rot': 'tr'}
SPALTE = {**FARBE, 'Blau · Antriebstechnik': 'tb', 'Grün · Biotechnik': 'tg', 'Gelb · Kybernetik': 'ty', 'Rot · Militärtechnik': 'tr',
          'Kulturell': 'kult', 'Gefährlich': 'gefahr', 'Industriell': 'ind', 'Wilder Raum': 'raum',
          'Stufe I · 1 Siegpunkt': 'st1', 'Stufe II · 2 Siegpunkte': 'st2'}
ART = {'BLAU': 'tb', 'GRÜN': 'tg', 'GELB': 'ty', 'ROT': 'tr', 'KULTURELL': 'kult', 'GEFÄHRLICH': 'gefahr', 'INDUSTRIELL': 'ind', 'WILDER RAUM': 'raum'}
PLANET = {'lp-hope': 'hope', 'lp-primor': 'primor', 'lp-mallice': 'mallice', 'lp-mirage': 'mirage', 'lp-mecatol': 'mecatol',
          'lp-thunders': 'thunders', 'lp-styx': 'styx', 'lp-avernus': 'avernus'}
KARTE = {n: f'sk{i}' for i, n in enumerate(('leadership', 'diplomacy', 'politics', 'construction', 'trade', 'warfare', 'technology', 'imperial'), 1)}
EINHEIT = {'Jäger': 'jaeger', 'Infanterie': 'inf', 'Träger': 'traeger', 'Raumwerft': 'werft', 'Kreuzer': 'kreuzer', 'PVS': 'pvs', 'Zerstörer': 'zerstoerer',
           'Schlachtschiff': 'schlacht', 'Kriegssonne': 'sonne', 'Mech': 'mech', 'Flaggschiff': 'flagg'}
LEXIKON = {'Handelswaren und Massenprodukte': ('hw', 'mp'), 'Erkundung, Fragmente und Relikte': ('kult', 'gefahr', 'ind', 'relikt'),
           'Expedition und Quantensprung': ('expedition',), 'Legendärer Planet': ('legend',), 'Mecatol Rex': ('mecatol',), 'PVS': ('pvs',),
           'Raumwerft': ('werft',), 'Ressourcen und Einfluss': ('res', 'ein'), 'Siegpunkte': ('st1', 'st2'), 'Technologiefarben': ('tb', 'tg', 'ty', 'tr'),
           'Wilder Raum': ('raum',), 'Zerbrochene Dimension': ('dimension',)}


def sy(*namen, mehr=''):
    return ''.join(f'<i class="sy sy-{n}{mehr}" aria-hidden="true"></i>' for n in namen)


def symbole_einbauen(seite, bilder, einzeldatei):
    """Setzt die Spielsymbole an Karten, Überschriften und Werte. Der Text bleibt immer vollständig stehen."""
    if not bilder: return seite
    css = ''.join(f'.sy-{n}{{background-image:url("{data_uri(b) if einzeldatei else f"bilder/symbol/{n}.webp"}")}}' for n, b in bilder.items())
    for n in ('b', 'g', 'y', 'r'):  # unterstrichene Technologien im Text
        css = css.replace(f'.sy-t{n}{{', f'.sy-t{n},.tt.tc-{n}::before{{', 1)
    seite = seite.replace('</head>', f'<style id="symbole">{css}</style></head>', 1)

    # Spaltenköpfe und Überschriften
    seite = re.sub(r'(<div class="tch">|<h3 class="tcolh"[^>]*>)([^<]+)', lambda m: m[1] + (sy(SPALTE[m[2]]) if m[2] in SPALTE else '') + m[2], seite)

    # Karten: Technologien, Erkundungskarten, Relikte
    def karte(m):
        art = 'relikt' if m[2] == 'rel' else ART.get(m[4].strip())
        return m[1] + m[3] + m[4] + m[5] + (sy(art) if art else '')
    seite = re.sub(r'(<div class="card[^>]*id="(tech|ex|rel)-[\w-]+"[^>]*>)(<div class="ftc-h"><div><span class="tag"[^>]*>)([^<·]+)([^<]*</span><h3[^>]*>)', karte, seite)

    # Voraussetzungen: „2× Blau“ bekommt zwei blaue Symbole
    mal = lambda t: re.sub(r'(\d)× (Blau|Grün|Gelb|Rot)', lambda m: f'<span class="syv">{sy(FARBE[m[2]]) * int(m[1])}{m[0]}</span>', t)
    seite = re.sub(r'(<b>Voraussetzung:</b>)([^<]+)', lambda m: m[1] + mal(m[2]), seite)
    seite = re.sub(r'(>[^<>]*?)\b(Blau|Grün|Gelb|Rot) ⇄ (Blau|Grün|Gelb|Rot)\b', lambda m: f'{m[1]}<span class="syv">{sy(FARBE[m[2]])}{m[2]} ⇄ {sy(FARBE[m[3]])}{m[3]}</span>', seite)

    # Legendäre Planeten, Ressourcen und Einfluss
    def planet(m):
        bild = PLANET.get(m[2])
        return m[1] + (sy(bild, mehr=' syp') if bild else '') + m[3] + sy('legend')
    seite = re.sub(r'(<div class="card[^>]*id="(lp-[\w-]+)"[^>]*><div class="ftc-h"><div>)(<span class="tag"[^>]*>[^<]*</span><h3[^>]*>)', planet, seite)
    wert = lambda art, z: f'<b class="syz sy-{art}">{z}</b>'
    seite = re.sub(r'<b>(\d+)</b> Ress\. · <b>(\d+)</b> Einfl\.', lambda m: f'{wert("res", m[1])} Ress. · {wert("ein", m[2])} Einfl.', seite)
    seite = re.sub(r'<td class="n">(\d+)</td><td class="n">(\d+)</td></tr>', lambda m: f'<td class="n">{wert("res", m[1])}</td><td class="n">{wert("ein", m[2])}</td></tr>', seite)

    # Strategiekarten im Original
    for k, b in KARTE.items():
        seite = re.sub(rf'(<div class="card[^>]*id="sk-{k}"[^>]*><div class="ftc-h">.*?</div><span class="vd[^>]*>[^<]*</span></div>)',
                       lambda m: m[1] + f'<button type="button" class="skb sy-{b}" aria-label="Originalkarte vergrößern" aria-expanded="false"></button>', seite, count=1, flags=re.S)

    # Fraktionskopf: Massenprodukte und Startaufstellung
    seite = re.sub(r'(<div class="stat"><small>)(Massenprodukte</small>)', lambda m: m[1] + sy('mp') + m[2], seite)

    def einheit(m):
        n = re.sub(r'^\d+ ', '', m[1]); n = EINHEIT.get(n) or EINHEIT.get((re.findall(r'\(([^)]+)\)', n) or [''])[0])
        return '<span class="uchip">' + (sy(n) if n else '') + m[1]
    seite = re.sub(r'<span class="uchip">([^<]+)', einheit, seite)
    seite = re.sub(r'<dt>([^<]+)</dt>', lambda m: '<dt>' + (f'<span class="syl">{sy(*LEXIKON[m[1]])}</span>' if m[1] in LEXIKON else '') + m[1] + '</dt>', seite)

    fehlt = set(re.findall(r'\bsy-(\w+)', re.sub(r'<style id="symbole">.*?</style>', '', seite))) - set(bilder)
    if fehlt: raise SystemExit('FEHLER: bilder/symbol/ – es fehlen ' + ', '.join(sorted(fehlt)))
    return seite
