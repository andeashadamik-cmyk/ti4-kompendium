"""Baut das TI4-Kompendium für GitHub Pages.

Ablauf:
  1. Setzt das Kompendium aus vorlage/ (Aufbau, design.css, app.js) und daten/fraktionen/*.yaml zusammen
     und ordnet die Fraktionsseiten neu an (tools/umbau_fraktionen.py)
  2. Prüft es (Schreibfehler in YAML, Sprungmarken, doppelte IDs, Vollständigkeit)
  3. Erzeugt die Webseite in site/ (+ App-Dateien, offline nutzbar)
  4. Legt eine Einzeldatei site/TI4_Strategie_Kompendium.html zum Herunterladen ab
  5. Klicktests und Kontrastprüfung im Browser
  6. Baut das Kurzkarten-PDF site/TI4_Kurzkarten_A5.pdf

Lokal starten:  python tools/bauen.py
"""
import re, json, html, base64, shutil, sys, collections, os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from zusammensetzen import zusammensetzen
from umbau_fraktionen import umbauen
import bilder as BI
import technik
import fraktion_extra as extra

SITE = ROOT / 'site'
CHROME = os.environ.get('CHROME') or None
FEHLER, WARN = [], []

# ---------- 1. Zusammensetzen ----------
S, _, yamlfehler = zusammensetzen(ROOT, einzeldatei=True)
if yamlfehler:
    print('Die Webseite wurde NICHT neu gebaut – bitte diese Stellen korrigieren:\n')
    for f in yamlfehler: print('FEHLER:', f)
    sys.exit(1)
WEB, APP, _ = zusammensetzen(ROOT, einzeldatei=False)
S, WEB, APP, umbaufehler, n_umbau = umbauen(S, WEB, APP)
FEHLER += umbaufehler
print(f'Neue Fraktionsstruktur: {n_umbau} Fraktionen umgebaut')
VERSION = (re.search(r'<title>TI4 Strategie-Kompendium v(\d+)', S) or [0, '?'])[1]
print(f'Zusammengesetzt: Kompendium v{VERSION}')

# ---------- 2. Prüfen ----------
ids = collections.Counter(re.findall(r' id="([^"]+)"', S))
doppelt = [k for k, v in ids.items() if v > 1]
if doppelt: FEHLER.append(f'Doppelte IDs: {doppelt[:10]}')
links = set(re.findall(r'href="#([^"\']+)"', S))
kaputt = [x for x in links if x not in ids and '+' not in x]
if kaputt: FEHLER.append(f'Sprungmarken ohne Ziel: {kaputt[:10]}')
FIDS = re.findall(r'<section class="page fpage" data-fid="(\w+)"', S)
if len(FIDS) != 30: FEHLER.append(f'Erwartet 30 Fraktionen, gefunden {len(FIDS)}')
for f in FIDS:
    a = S.index(f'data-fid="{f}"'); t = S[a:S.index('</section>', a)]
    if t.count('<div') != t.count('</div>'): FEHLER.append(f'{f}: <div>-Struktur unausgeglichen')
    if 'Wert prüfen' in t: WARN.append(f'{f}: enthält noch „Wert prüfen“')
CSS_TEXT = (ROOT / 'vorlage' / 'design.css').read_text(encoding='utf-8')
if '/* ENDE' not in CSS_TEXT[-200:] or CSS_TEXT.count('{') != CSS_TEXT.count('}'):
    FEHLER.append('design.css ist unvollständig – vermutlich beim Einfügen abgeschnitten (letzte Zeile muss mit „/* ENDE“ beginnen)')
print(f'Prüfung: {len(FIDS)} Fraktionen, {len(ids)} IDs, {len(links)} Sprungmarken')

# ---------- 3./4. Webseite ----------
if SITE.exists(): shutil.rmtree(SITE)
(SITE / 'daten').mkdir(parents=True)
ADRESSE = 'https://andeashadamik-cmyk.github.io/ti4-kompendium/'
TEXT = 'Alle 30 Fraktionen aus Twilight Imperium 4 auf Deutsch: Stärken, erste Runde, Technologien und Gegner. Dazu Spielhilfe, Kampfrechner und Kurzkarten.'
KOPF = ('<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0f1428">'
        '<link rel="icon" sizes="48x48" href="symbol-48.png"><link rel="icon" sizes="192x192" href="symbol-192.png"><link rel="apple-touch-icon" href="symbol-apple-180.png">'
        '<meta name="apple-mobile-web-app-capable" content="yes">'
        + ''.join(f'<meta {a}="{n}" content="{t}">' for a, n, t in (  # Vorschau beim Teilen in WhatsApp, Discord und Co.
            ('name', 'description', TEXT), ('property', 'og:type', 'website'), ('property', 'og:locale', 'de_DE'), ('property', 'og:site_name', 'TI4 Strategie-Kompendium'),
            ('property', 'og:title', 'TI4 Strategie-Kompendium'), ('property', 'og:description', TEXT), ('property', 'og:url', ADRESSE),
            ('property', 'og:image', ADRESSE + 'vorschau.jpg'), ('property', 'og:image:width', '1200'), ('property', 'og:image:height', '630'), ('name', 'twitter:card', 'summary_large_image'))))
SW = ("<script>if('serviceWorker' in navigator&&location.protocol==='https:')"
      "addEventListener('load',function(){navigator.serviceWorker.register('sw.js');"
      "if(!(navigator.connection&&navigator.connection.saveData))navigator.serviceWorker.ready.then(function(r){setTimeout(function(){r.active.postMessage('bilder')},3000)})});</script>")
BILDER, STIMMUNG, SCHAU, WELT = BI.lesen(ROOT), BI.stimmung(ROOT), BI.schaubilder(ROOT), BI.welten(ROOT)
SYMBOLE = BI.symbole(ROOT)
# App-Symbol oben links: klein genug, um es in beide Fassungen direkt einzubetten
LOGO = '<img class="logo" src="data:image/webp;base64,%s" width="48" height="48" alt="">' % base64.b64encode((ROOT / 'bilder' / 'app-symbol.webp').read_bytes()).decode()
assert '<!--@logo-->' in S and '<!--@logo-->' in WEB
S, WEB = S.replace('<!--@logo-->', LOGO), WEB.replace('<!--@logo-->', LOGO)
S, WEB = technik.einbauen(S, ROOT), technik.einbauen(WEB, ROOT)  # Daten für den Technologieplaner
WEB = BI.stimmung_einbauen(WEB, STIMMUNG, einzeldatei=False, film=BI.filme(ROOT))
WEB = BI.schaubilder_einbauen(BI.einbauen(WEB, BILDER, einzeldatei=False), SCHAU, einzeldatei=False)
WEB = BI.welten_einbauen(WEB, WELT, einzeldatei=False)
WEB = extra.einbauen(technik.schreibweise(BI.symbole_einbauen(WEB, SYMBOLE, einzeldatei=False)), ROOT)  # „STUFE I · PLANETEN“ → „Stufe I · Planeten“
BEWEGT = BI.bewegt(ROOT)
if BEWEGT: WEB = WEB.replace('</head>', f'<script>window.TI4BEWEGT={json.dumps(BEWEGT, separators=(",", ":"))}</script></head>', 1)
(SITE / 'index.html').write_text(WEB.replace('</head>', KOPF + '</head>', 1).replace('</body>', SW + '</body>', 1), encoding='utf-8')
(SITE / 'app.js').write_text(APP, encoding='utf-8')
shutil.copy(ROOT / 'vorlage' / 'design.css', SITE / 'design.css')
# Überschriften-Schrift „Oxanium“ (freie Lizenz OFL, siehe tools/schrift/LICENSE-Oxanium)
(SITE / 'schrift').mkdir()
for name in ('oxanium-latin-600-normal.woff2', 'oxanium-latin-700-normal.woff2', 'ti4-zeichen.woff2'):
    shutil.copy(ROOT / 'tools' / 'schrift' / name, SITE / 'schrift' / name)
    S = S.replace(f'url("schrift/{name}")', 'url("data:font/woff2;base64,%s")' % base64.b64encode((ROOT / 'tools' / 'schrift' / name).read_bytes()).decode())
(SITE / 'TI4_Strategie_Kompendium.html').write_text(extra.einbauen(technik.schreibweise(BI.symbole_einbauen(BI.welten_einbauen(BI.schaubilder_einbauen(BI.einbauen(BI.stimmung_einbauen(S, STIMMUNG, einzeldatei=True), BILDER, einzeldatei=True), SCHAU, einzeldatei=True), WELT, einzeldatei=True), SYMBOLE, einzeldatei=True)), ROOT), encoding='utf-8')
for d in (ROOT / 'web').iterdir(): shutil.copy(d, SITE / d.name)
pfade = [f'./bilder/{f}/{a}.webp' for f, arten in BILDER.items() for a in arten] + [f'./schrift/{n}.woff2' for n in ('oxanium-latin-600-normal', 'oxanium-latin-700-normal', 'ti4-zeichen')] + [f'./bilder/stimmung/{k}.webp' for k in STIMMUNG] + [f'./bilder/schaubild/{k}.webp' for k in SCHAU] + [f'./bilder/symbol/{k}.webp' for k in SYMBOLE] + [f'./bilder/welt/{k}.webp' for k in WELT if '/' in k]
for p in pfade:
    if p.startswith('./schrift/'): continue
    (SITE / p).parent.mkdir(parents=True, exist_ok=True); shutil.copy(ROOT / p, SITE / p)
# Große Heimatwelten: erst beim Ansehen speichern, offline reicht sonst die Vorschau
for k in WELT:
    if '/' not in k: shutil.copy(ROOT / 'bilder' / 'welt' / f'{k}.webp', SITE / 'bilder' / 'welt' / f'{k}.webp')
# Bewegte Bilder: nur online, deshalb nicht in der Offline-Liste
for k in BI.filme(ROOT):
    (SITE / 'bilder' / 'film').mkdir(parents=True, exist_ok=True); shutil.copy(ROOT / 'bilder' / 'film' / f'{k}.mp4', SITE / 'bilder' / 'film' / f'{k}.mp4')
for n, e in BEWEGT.items():
    (SITE / 'bilder' / 'schaubild' / 'bewegt').mkdir(parents=True, exist_ok=True)
    for k in ['0', *e]: shutil.copy(ROOT / 'bilder' / 'schaubild' / 'bewegt' / f'{n}_{k}.webp', SITE / 'bilder' / 'schaubild' / 'bewegt' / f'{n}_{k}.webp')
sw = (SITE / 'sw.js').read_text(encoding='utf-8')
(SITE / 'sw.js').write_text(sw.replace("/*@bilder*/", ''.join(f", '{p}'" for p in pfade)), encoding='utf-8')
for f in FIDS if BILDER else []:
    fehlt = [a for a in ('wappen', 'agent', 'kommandant', 'held') if a not in BILDER.get(f, {})]
    if fehlt: WARN.append(f'{f}: Bild fehlt ({", ".join(fehlt)})')
print(f'Bilder: {len(pfade)} für {len(BILDER)} Fraktionen')
print(f'Webseite: index.html {len(WEB) // 1024} KB + design.css + app.js')

# Startseite fest ins HTML, damit sie vor app.js zu sehen ist
try:
    import startseite
    f_ = startseite.einbauen(SITE / 'index.html', CHROME)
    if f_: FEHLER.append(f_)
except Exception as ex:
    WARN.append(f'Startseite nicht vorab eingebaut: {ex}')

# ---------- 5. Klicktests & Kontrast ----------
try:
    from browsertests import pruefen
    f_, w_ = pruefen(SITE / 'index.html', CHROME)
    FEHLER += f_; WARN += w_
    print('Klicktests: ' + ('bestanden' if not f_ else f'{len(f_)} fehlgeschlagen'))
except Exception as ex:
    WARN.append(f'Klicktests nicht ausgeführt: {ex}')

# ---------- 6. Daten für die Kurzkarten ----------
S2 = re.sub(r'<svg.*?</svg>', '', S, flags=re.S)
def P(x): return html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', x)).strip())
def sec(t, f, k):
    i = t.index(f'id="{f}-{k}"'); m = re.search(r'<div class="sub" id="' + f + '-', t[i + 10:])
    end = i + 10 + m.start() if m else len(t); j = t.find('<div class="tabp"', i)
    return t[i:min(end, j) if j > 0 else end]
def suche(muster, text, gruppe=1, std=''):
    m = re.search(muster, text, re.S); return P(m.group(gruppe)) if m else std

C = []
for f in FIDS:
    try:
        a = S2.index(f'data-fid="{f}"'); t = S2[a:S2.index('</section>', a)]
        d = dict(id=f, col=re.search(r'--c:(#[0-9a-fA-F]+)', t).group(1))
        m = re.search(r'data-code="(\w+)" style="--fc:([^;]+);--ft:([^"]+)"', t)
        d['code'], d['fcol'] = (m.group(1), m.group(3)) if m else (f[:2].upper(), '#ffffff')
        d['name'] = suche(r'<h1>(.*?)</h1>', t)
        k = re.search(r'<div class="kick ktags".*?</div>', t, re.S)
        d['tags'] = [P(x) for x in re.findall(r'<span class="kt[^"]*">(.*?)</span>', k.group(0))] if k else []
        d['en'] = suche(r'<b>EN:</b>(.*?)<span', t).split(' · ')[0].strip(' ·')
        d['stat'] = dict((P(x), P(y)) for x, y in re.findall(r'<div class="stat[^"]*"><small>(.*?)</small><b>(.*?)</b>', t))
        d['syn'] = re.findall(r'(Blau|Grün|Gelb|Rot)', suche(r'class="bt-f">(.*?)</p>', t))
        d['intro'] = suche(r'Kurz erklärt für Einsteiger</h3><p[^>]*>(.*?)</p>', t)
        hb = re.search(r'<table class="hsys">(.*?)</table>', t, re.S) or re.search(r'class="card homebox">(.*?)</div><div class="card profile"', t, re.S)
        d['home'] = [(P(n), P(r), P(i)) for n, r, i in re.findall(r'<tr><td><b>(.*?)</b>.*?</td><td[^>]*>(.*?)</td><td[^>]*>(.*?)</td></tr>', hb.group(1))] if hb else []
        pr = t[t.find('class="card profile"'):]
        d['rt'] = [(P(x), float(P(v).replace(',', '.'))) for x, v in re.findall(r'<tr><td style="width:180px">(.*?)</td><td>.*?</td><td style="width:50px">(.*?)</td></tr>', pr, re.S)][:8]
        fn = sec(t, f, 'fn')
        d['abil'] = [(P(n), P(x)) for n, x in re.findall(r'<h3>([^<]+)</h3><div class="rule">.*?</div><p><b>Was das im Spiel bedeutet:</b>(.*?)</p>', fn, re.S)]
        bt = sec(t, f, 'bt'); d['bt'] = suche(r'<h3>(.*?)</h3>', bt); d['bttip'] = suche(r'<div class="tip">(.*?)</div>', bt)
        ld = sec(t, f, 'ld')
        d['lead'] = [(P(a_), P(n), P(x)) for a_, n, x in re.findall(r'<span class="tag">(.*?)</span><h3[^>]*>(.*?)</h3><div class="rule">.*?</div><div class="tip">(.*?)</div>', ld, re.S)]
        d['path'] = [(P(n), P(x)) for n, x in re.findall(r'<span class="node">(.*?)<small>(.*?)</small></span>', sec(t, f, 'te'))]
        d['ft'] = [(P(re.sub(r'<span class="hint">.*?</span>', '', h)), P(v), P(w)) for h, v, w in
                   re.findall(r'<h3[^>]*>(.*?)</h3></div><span class="vd[^"]*">(.*?)</span>.*?<b>Wann\?</b>(.*?)</div>', sec(t, f, 'ft'), re.S)]
        r1 = sec(t, f, 'r1')
        d['cards'] = [(P(a_), P(w), 'mk-ok' in w) for a_, w in re.findall(r'<tr><td>\d</td><td>(.*?)</td><td>(.*?)</td></tr>', r1)]
        d['steps'] = [P(x) for x in re.findall(r'<div class="step" data-n="\d">(.*?)</div>', r1)]
        ph = sec(t, f, 'ph'); i1 = ph.find('Spielmitte (Runde 2–3)'); i2 = ph.find('Dein Weg zum Sieg')
        d['mid'] = [P(x) for x in re.findall(r'<li>(.*?)</li>', ph[i1:i2])] if i1 >= 0 and i2 > i1 else []
        w = ph[i2:] if i2 >= 0 else ''
        j = w.find('So kann dein Siegzug')
        d['pts'] = [P(x) for x in re.findall(r'<li>(.*?)</li>', w[:j])] if j > 0 else []
        d['zug'] = [P(x) for x in re.findall(r'<div class="step" data-n="\d">(.*?)</div>', w)]
        d['held'] = suche(r'Helden richtig einsetzen:</b>(.*?)</div>', w)
        d['err'] = [P(x) for x in re.findall(r'<li>(.*?)</li>', sec(t, f, 'er'))]
        C.append(d)
    except Exception as e:
        WARN.append(f'{f}: Daten für die Kurzkarte konnten nicht gelesen werden ({e})')
(SITE / 'daten' / 'fraktionen.json').write_text(json.dumps(C, ensure_ascii=False, indent=1), encoding='utf-8')

# ---------- 7. Kurzkarten ----------
QS = json.loads((ROOT / 'daten' / 'quellen_kurz.json').read_text(encoding='utf-8'))
e = html.escape
cl = lambda x: x.replace('✔ QUELLE', '').strip()
Q = '<span class="q">✔</span>'
def first(x):
    m = re.match(r'(.+?[.!?])(\s|$)', x); return m.group(1) if m and len(m.group(1)) < len(x) - 5 else x
def sh(x):
    f_ = first(x); return e(x) if f_ == x else f'<span class="sh" data-s="{e(f_)}">{e(x)}</span>'
def li(x, i, keep, p): return f'<li class="tr" data-p="{p}">{x}</li>' if i >= keep else f'<li>{x}</li>'
VDC = {'✔': '#0b7a4c', '◐': '#8f6200', '✘': '#b3243c'}
CSS = (ROOT / 'tools' / 'kurzkarten.css').read_text(encoding='utf-8')
# Schrift „Inter“ (freie Lizenz OFL, siehe tools/schrift/LICENSE), damit die Karten überall gleich aussehen
for datei, bereich in (('inter-latin-wght-normal', 'U+0000-024F,U+2000-206F,U+20AC,U+2122,U+2212'), ('inter-greek-wght-normal', 'U+0370-03FF')):
    b64 = base64.b64encode((ROOT / 'tools' / 'schrift' / f'{datei}.woff2').read_bytes()).decode()
    CSS = f'@font-face{{font-family:"Inter K";src:url(data:font/woff2;base64,{b64}) format("woff2");font-weight:100 900;unicode-range:{bereich}}}\n' + CSS
ICO = {
    'fn': '<path d="M12 3l2.7 5.8 6.3.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z"/>',
    'bt': '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>', 'ld': '<path d="M4 8l4 4 4-7 4 7 4-4-2 11H6z"/>',
    'r1': '<path d="M6 21V4h11l-2 4 2 4H6"/>', 'mi': '<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>',
    'ft': '<circle cx="6" cy="6" r="2.500"/><circle cx="18" cy="12" r="2.500"/><circle cx="6" cy="18" r="2.500"/><path d="M6 8.500v7M8.500 6h4c3 0 5 1 5 3.500"/>',
    'sieg': '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 1 5 4 5M16 6h4c0 3-1 5-4 5M12 14v4M8 20h8"/>',
    'er': '<path d="M12 4L2.500 20h19zM12 10v4M12 17v.01"/>', 'qu': '<path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"/>'}
def h2(art, text): return f'<h2 class="h-{art}"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">{ICO[art]}</svg><span>{e(text)}</span></h2>'
# Technologien mit ihrem Farbsymbol (an der Form auch schwarz-weiß erkennbar)
SYB = SYMBOLE
TT_DATEN = json.JSONDecoder().raw_decode(APP, APP.index('var TT=') + 7)[0]
TFARBE = {n: next((s for w, s in (('blau', 'tb'), ('grün', 'tg'), ('gelb', 'ty'), ('rot', 'tr')) if w in str(v[0]).lower()), None) for n, v in TT_DATEN.items()}
TRE = re.compile(r'(?<![\w-])(' + '|'.join(re.escape(e(n)) for n in sorted((n for n, s in TFARBE.items() if s), key=len, reverse=True)) + r')(?!\w)')
TSYM = {e(n): f'<i class="tsy" data-t="{s}"></i>' for n, s in TFARBE.items() if s}
SYF = {'Blau': 'tb', 'Grün': 'tg', 'Gelb': 'ty', 'Rot': 'tr'}
def tech(x): return TRE.sub(lambda m: f'<span class="tn">{TSYM[m[1]]}{m[1]}</span>', e(x))
SKN = {'Führungsstärke': (1, '#b3243c'), 'Diplomatie': (2, '#b35a00'), 'Politik': (3, '#8f6200'), 'Infrastruktur': (4, '#0f7546'),
       'Handel': (5, '#0b6f69'), 'Kriegsführung': (6, '#17609f'), 'Technologie': (7, '#3a49b8'), 'Imperium': (8, '#6a3fbf')}
def skn(k):
    n, f = next((v for a, v in SKN.items() if k.startswith(a)), ('·', '#525a78')); return f'<span class="nr" style="--n:{f}">{n}</span>'
def bild(d, art):
    b = BILDER.get(d['id'], {}).get(art); return f'<img class="jp" src="{BI.data_uri(b)}" alt="">' if b else ''
seiten = []
def wappen(d):
    w = BILDER.get(d['id'], {}).get('wappen')
    return f'<div class="badge wp{" hell" if d["id"] == "firmament" else ""}"><img src="{BI.data_uri(w)}" alt=""></div>' if w else f'<div class="badge">{e(d["code"])}</div>'
toc = ''.join(f'<a href="#k-{d["id"]}" style="--c:{d["col"]};--fcol:{d["fcol"]}">{wappen(d)}<span>{e(re.sub("^(Das|Die|Der) ", "", d["name"]))}</span><b>{i + 2}</b></a>' for i, d in enumerate(C))
seiten.append(f"""<div class="pg" id="k-start" style="--c:#5b3fb0"><div class="band" style="padding:9mm 6mm 8mm;display:block"><div class="tags"><span>Grundspiel</span><span>Prophezeiung der Könige</span><span>Codex</span><span>Thunder's Edge</span></div><h1 style="font-size:25pt">Kurzkarten</h1><div class="en" style="font-size:8.5pt">30 Fraktionen auf je einer Seite · Stand v{VERSION}</div></div>
<div style="padding:4mm 6mm 0;font-size:8pt;line-height:1.42"><div class="intro"><b>So nutzt du die Karten:</b> Jede Seite zeigt eine Fraktion – vom Heimatsystem über die erste Runde bis zum Weg zum Sieg. Ein {Q} markiert Tipps, die mit Quellen geprüft wurden; alles andere ist Einschätzung. Details stehen im Kompendium.</div>
<p style="margin-top:1.5mm"><b>Planeten:</b> <span class="hx r">3</span> Ressourcen · <span class="hx e">2</span> Einfluss &nbsp; <b>Technologien:</b> <i class="tsy" data-t="tb"></i>Blau · <i class="tsy" data-t="tg"></i>Grün · <i class="tsy" data-t="ty"></i>Gelb · <i class="tsy" data-t="tr"></i>Rot</p>
<p style="margin-top:1.5mm"><b>Fraktionstechnologien:</b> <b style="color:#0b7a4c">✔</b> lohnt sich · <b style="color:#8f6200">◐</b> situativ · <b style="color:#b3243c">✘</b> eher nicht. <b>II</b> = aufgewertete Einheit · <b>Ω</b> = überarbeitete Kartenversion.</p>
<p style="margin-top:1.5mm"><b>Drucken:</b> direkt auf A5 oder auf A4 mit „2 Seiten pro Blatt“, in Farbe oder Schwarz-Weiß. Am Bildschirm führt ein Klick auf eine Fraktion zu ihrer Karte, ein Klick auf das Wappen dort zurück.</p></div>
<div class="toc">{toc}</div>
<div class="ft" style="margin-top:auto"><span>Fan-Material · kein offizielles Produkt · Twilight Imperium © Fantasy Flight Games / Asmodee</span><span>Begriffe wie in der deutschen Box</span></div></div>""")
STUFE = {'Leicht': 'd1', 'Mittel': 'd2', 'Schwer': 'd3'}
for i, d in enumerate(C):
    st = d['stat']
    syn = '<span class="syn">' + ' ⇄ '.join(f'<i class="tsy" data-t="{SYF[x]}"></i>{x}' for x in d['syn']) + '</span>' if d['syn'] else ''
    home = ' '.join(f'<span class="pl">{e(n)}<span class="hx r">{r}</span><span class="hx e">{x}</span></span>' for n, r, x in d['home'])
    abil = ''.join(li(f'<b>{e(n)}:</b> {sh(m)}', j, 2, 2) for j, (n, m) in enumerate(d['abil']))
    lead = ''.join(f'<li>{bild(d, k.lower()) or "<span></span>"}<div><b>{e(k.capitalize())} · {e(n)}:</b> {sh(x)}</div></li>' for k, n, x in d['lead'])
    ft = ''.join(li(f'<span class="vd" style="color:{VDC.get(v[:1], "#333")}">{e(v[:1])}</span> <b>{tech(n)}</b> – {e(w)}', j, 2, 3) for j, (n, v, w) in enumerate(d['ft']))
    path = ' <b>→</b> '.join(f'<span>{tech(n)} <small>{e(r)}</small></span>' for n, r in d['path'])
    cards = ''.join(li(f'{skn(k)}<div><b>{e(k)}</b> – {e(cl(w))}{Q if q else ""}</div>', j, 3, 4) for j, (k, w, q) in enumerate(d['cards']))
    steps = ''.join(li(f'{e(cl(x))}{Q if "QUELLE" in x else ""}', j, 3, 5) for j, x in enumerate(d['steps'][:5]))
    mid = ''.join(li(e(cl(x)), j, 2, 5) for j, x in enumerate(d['mid'][:3]))
    zug = ''.join(f'<li>{e(x)}</li>' for x in d['zug'])
    pts = ''.join(li(e(x), j, 2, 3) for j, x in enumerate(d['pts'][:3]))
    err = ''.join(li(f'{e(cl(x))}{Q if "QUELLE" in x else ""}', j, 2, 6) for j, x in enumerate(d['err'][:4]))
    bars = ''.join(f'<div class="{"gut" if v >= 7.5 else "schwach" if v <= 5 else "mittel"}"><span>{e(a)}</span><i><em style="width:{v * 10}%"></em></i><b>{("%g" % v).replace(".", ",")}</b></div>' for a, v in d['rt'])
    tags = ''.join(f'<span class="{STUFE.get(x, "")}">{e(x)}</span>' for x in d['tags'])
    seiten.append(f"""<div class="pg" id="k-{d['id']}" style="--c:{d['col']};--fcol:{d['fcol']}"><div class="band"><div class="held-bild">{bild(d, 'held')}</div><a href="#k-start">{wappen(d)}</a><div style="position:relative"><div class="tags">{tags}</div><h1>{e(d['name'])}</h1><div class="en">Englisch: {e(d['en'])}</div></div></div>
<div class="facts"><div><small>Heimatsystem</small>{home}</div><div><small>Massenprodukte</small>{e(st.get('Massenprodukte', ''))}</div><div><small>Start-Technologie</small>{tech(st.get('Start-Technologie', ''))}</div><div><small>Quantensprung</small>{e(d['bt'])}{syn}</div></div>
<div class="fit"><div class="intro">{e(d['intro'])}</div><div class="bars">{bars}</div>
<div class="g"><div>{h2('fn', 'Fähigkeiten')}<ul>{abil}</ul>{h2('bt', 'Quantensprung: ' + d['bt'])}<p>{sh(cl(d['bttip']))}{Q if 'QUELLE' in d['bttip'] else ''}</p>{h2('ld', 'Anführer')}<ul class="ld">{lead}</ul></div>
<div>{h2('r1', 'Erste Runde: Strategiekarte')}<ol class="sk">{cards}</ol>{h2('r1', 'Ablauf Runde 1')}<ol>{steps}</ol><div class="mib">{h2('mi', 'Spielmitte')}<ul>{mid}</ul></div>
<div class="ftb">{h2('ft', 'Fraktionstechnologien')}<ul class="ftl">{ft}</ul></div></div></div>
{h2('ft', 'Technologiepfad')}<div class="path">{path}</div>
<div class="box win">{h2('sieg', 'Weg zum Sieg')}<div class="g"><div><b>Punktequellen</b><ul>{pts}</ul></div><div><b>Siegzug</b><ol>{zug}</ol></div></div><p class="held" style="margin-top:.4mm"><b>Held:</b> {sh(d['held'])}</p></div>
<div class="g gw"><div class="box warn">{h2('er', 'Häufige Fehler')}<ul>{err}</ul></div><div class="box src">{h2('qu', 'Aus den Quellen')}<p>{e(QS.get(d['id'], ''))}</p></div></div>
</div><div class="ft"><span>TI4 Kurzkarten · v{VERSION} · Stärkeprofil 1–10 (◆ Einschätzung)</span><span>{i + 2} / {len(C) + 1}</span></div></div>""")
JS = '<script>const SY=' + json.dumps({k: BI.data_uri(SYB[k]) for k in ('tb', 'tg', 'ty', 'tr')}) + ';' + (ROOT / 'tools' / 'kurzkarten.js').read_text(encoding='utf-8') + '</script>'
karten = SITE / '_kurzkarten.html'
karten.write_text(f'<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{"".join(seiten)}{JS}</body></html>', encoding='utf-8')
try:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=CHROME); p = b.new_page()
        p.goto(karten.as_uri()); p.wait_for_timeout(300); p.evaluate('window.fertig')
        r = p.evaluate("[...document.querySelectorAll('.fit')].map(f=>[+f.dataset.cut,+f.dataset.ov])")
        for d, (cut, ov) in zip(C, r):
            if cut: WARN.append(f'Kurzkarte {d["id"]}: {cut} Stelle(n) gekürzt')
            if ov: WARN.append(f'Kurzkarte {d["id"]}: Text läuft über')
        p.pdf(path=str(SITE / 'TI4_Kurzkarten_A5.pdf'), prefer_css_page_size=True, print_background=True)
        b.close()
    print('Kurzkarten: site/TI4_Kurzkarten_A5.pdf')
except Exception as ex:
    WARN.append(f'Kurzkarten-PDF nicht erzeugt: {ex}')
karten.unlink(missing_ok=True)

# ---------- Ergebnis ----------
print()
for w in WARN: print('Hinweis:', w)
for f_ in FEHLER: print('FEHLER:', f_)
if FEHLER: sys.exit(1)
print('\nFertig – alles in Ordnung.' if not WARN else f'\nFertig mit {len(WARN)} Hinweis(en).')
