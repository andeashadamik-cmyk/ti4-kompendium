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
import re, json, html, shutil, sys, collections, os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from zusammensetzen import zusammensetzen
from umbau_fraktionen import umbauen
import bilder as BI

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
KOPF = ('<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0f1428">'
        '<link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">'
        '<meta name="apple-mobile-web-app-capable" content="yes">')
SW = ("<script>if('serviceWorker' in navigator&&location.protocol==='https:')"
      "addEventListener('load',function(){navigator.serviceWorker.register('sw.js')});</script>")
BILDER, STIMMUNG, SCHAU = BI.lesen(ROOT), BI.stimmung(ROOT), BI.schaubilder(ROOT)
SYMBOLE = BI.symbole(ROOT)
WEB = BI.stimmung_einbauen(WEB, STIMMUNG, einzeldatei=False)
WEB = BI.schaubilder_einbauen(BI.einbauen(WEB, BILDER, einzeldatei=False), SCHAU, einzeldatei=False)
WEB = BI.symbole_einbauen(WEB, SYMBOLE, einzeldatei=False)
(SITE / 'index.html').write_text(WEB.replace('</head>', KOPF + '</head>', 1).replace('</body>', SW + '</body>', 1), encoding='utf-8')
(SITE / 'app.js').write_text(APP, encoding='utf-8')
shutil.copy(ROOT / 'vorlage' / 'design.css', SITE / 'design.css')
(SITE / 'TI4_Strategie_Kompendium.html').write_text(BI.symbole_einbauen(BI.schaubilder_einbauen(BI.einbauen(BI.stimmung_einbauen(S, STIMMUNG, einzeldatei=True), BILDER, einzeldatei=True), SCHAU, einzeldatei=True), SYMBOLE, einzeldatei=True), encoding='utf-8')
for d in (ROOT / 'web').iterdir(): shutil.copy(d, SITE / d.name)
pfade = [f'./bilder/{f}/{a}.webp' for f, arten in BILDER.items() for a in arten] + [f'./bilder/stimmung/{k}.webp' for k in STIMMUNG] + [f'./bilder/schaubild/{k}.webp' for k in SCHAU] + [f'./bilder/symbol/{k}.webp' for k in SYMBOLE]
for p in pfade:
    (SITE / p).parent.mkdir(parents=True, exist_ok=True); shutil.copy(ROOT / p, SITE / p)
sw = (SITE / 'sw.js').read_text(encoding='utf-8')
(SITE / 'sw.js').write_text(sw.replace("/*@bilder*/", ''.join(f", '{p}'" for p in pfade)), encoding='utf-8')
for f in FIDS if BILDER else []:
    fehlt = [a for a in ('wappen', 'agent', 'kommandant', 'held') if a not in BILDER.get(f, {})]
    if fehlt: WARN.append(f'{f}: Bild fehlt ({", ".join(fehlt)})')
print(f'Bilder: {len(pfade)} für {len(BILDER)} Fraktionen')
print(f'Webseite: index.html {len(WEB) // 1024} KB + design.css + app.js')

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
        d['en'] = suche(r'<b>EN:</b>(.*?)<span', t).split(' · ')[0]
        d['stat'] = dict((P(x), P(y)) for x, y in re.findall(r'<div class="stat[^"]*"><small>(.*?)</small><b>(.*?)</b>', t))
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
        j = w.find('2 · So kann')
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
VDC = {'✔': '#0b8a55', '◐': '#a66f00', '✘': '#c4223e'}
CSS = (ROOT / 'tools' / 'kurzkarten.css').read_text(encoding='utf-8')
seiten = []
def wappen(d):
    w = BILDER.get(d['id'], {}).get('wappen')
    return f'<div class="badge wp"><img src="{BI.data_uri(w)}" alt=""></div>' if w else f'<div class="badge">{e(d["code"])}</div>'
toc = ''.join(f'<div><span style="background:{d["col"]}"></span>{i + 2:>2} · {e(d["name"])}</div>' for i, d in enumerate(C))
seiten.append(f"""<div class="pg" style="--c:#2b3a8f"><div class="band" style="padding:10mm 6mm 8mm;display:block"><div class="tags"><span>Grundspiel</span><span>Prophezeiung der Könige</span><span>Codex</span><span>Thunder's Edge</span></div><h1 style="font-size:22pt">Kurzkarten</h1><div class="en" style="font-size:8pt">30 Fraktionen auf je einer Seite · Stand v{VERSION}</div></div>
<div style="padding:4mm 5mm 0;font-size:8pt;line-height:1.38"><div class="intro"><b>So nutzt du die Karten:</b> Jede Seite zeigt eine Fraktion – Heimatsystem, Grundidee, Fähigkeiten, Quantensprung, Anführer, Fraktionstechnologien, Stärkeprofil, die erste Runde, den Weg zum Sieg und typische Fehler. Ein {Q} markiert Tipps, die mit Quellen geprüft wurden; alles andere ist Einschätzung. Details stehen im Kompendium.</div>
<p style="margin-top:1.5mm"><b>Fraktionstechnologien:</b> <b style="color:#0b8a55">✔</b> lohnt sich · <b style="color:#a66f00">◐</b> situativ · <b style="color:#c4223e">✘</b> eher nicht. <b>II</b> = aufgewertete Einheit · <b>Ω</b> = überarbeitete Kartenversion.</p>
<p style="margin-top:1.5mm"><b>Drucken:</b> direkt auf A5 oder auf A4 mit „2 Seiten pro Blatt“.</p></div>
<div class="toc">{toc}</div>
<div class="ft" style="margin-top:auto"><span>Fan-Material · kein offizielles Produkt · Twilight Imperium © Fantasy Flight Games / Asmodee</span><span>Begriffe wie in der deutschen Box</span></div></div>""")
for i, d in enumerate(C):
    st = d['stat']
    home = ' · '.join(f'{e(n)} <b>{r}/{x}</b>' for n, r, x in d['home'])
    abil = ''.join(li(f'<b>{e(n)}:</b> {sh(m)}', j, 2, 2) for j, (n, m) in enumerate(d['abil']))
    lead = ''.join(f'<li><b>{e(k.capitalize())} – {e(n)}:</b> {sh(x)}</li>' for k, n, x in d['lead'])
    ft = ''.join(li(f'<span class="vd" style="color:{VDC.get(v[:1], "#333")}">{e(v[:1])}</span> <b>{e(n)}</b> – {e(w)}', j, 2, 3) for j, (n, v, w) in enumerate(d['ft']))
    path = ' <b>→</b> '.join(f'<span>{e(n)} <small>{e(r)}</small></span>' for n, r in d['path'])
    cards = ''.join(li(f'<b>{e(k)}</b> – {e(cl(w))}{Q if q else ""}', j, 3, 4) for j, (k, w, q) in enumerate(d['cards']))
    steps = ''.join(li(f'{e(cl(x))}{Q if "QUELLE" in x else ""}', j, 3, 5) for j, x in enumerate(d['steps'][:5]))
    mid = ''.join(li(e(cl(x)), j, 2, 5) for j, x in enumerate(d['mid'][:3]))
    zug = ''.join(f'<li>{e(x)}</li>' for x in d['zug'])
    pts = ''.join(li(e(x), j, 2, 3) for j, x in enumerate(d['pts'][:3]))
    err = ''.join(li(f'{e(cl(x))}{Q if "QUELLE" in x else ""}', j, 2, 6) for j, x in enumerate(d['err'][:4]))
    bars = ''.join(f'<div><span>{e(a)}</span><i><em style="width:{v * 10}%"></em></i><b>{("%g" % v).replace(".", ",")}</b></div>' for a, v in d['rt'])
    tags = ''.join(f'<span>{e(x)}</span>' for x in d['tags'])
    seiten.append(f"""<div class="pg" style="--c:{d['col']};--fcol:{d['fcol']}"><div class="band">{wappen(d)}<div><div class="tags">{tags}</div><h1>{e(d['name'])}</h1><div class="en">Englisch: {e(d['en'])}</div></div></div>
<div class="facts"><div><small>Heimatsystem (Ressourcen/Einfluss)</small>{home}</div><div><small>Massenprod.</small>{e(st.get('Massenprodukte', ''))}</div><div><small>Start-Technologie</small>{e(st.get('Start-Technologie', ''))}</div><div><small>Quantensprung</small>{e(d['bt'])}</div></div>
<div class="fit"><div class="intro">{e(d['intro'])}</div><div class="bars">{bars}</div>
<div class="g"><div><h2>Fähigkeiten</h2><ul>{abil}</ul><h2>Quantensprung: {e(d['bt'])}</h2><p>{sh(d['bttip'])}</p><h2>Anführer</h2><ul>{lead}</ul></div>
<div><h2>Erste Runde – Strategiekarte</h2><ol>{cards}</ol><h2>Ablauf Runde 1</h2><ol>{steps}</ol><div class="mib"><h2>Spielmitte</h2><ul>{mid}</ul></div>
<div class="ftb"><h2>Fraktionstechnologien</h2><ul style="list-style:none;padding-left:0">{ft}</ul></div></div></div>
<h2>Technologiepfad</h2><div class="path">{path}</div>
<div class="box win"><b>► Weg zum Sieg</b><div class="g" style="margin-top:.3mm"><div><b>Punktequellen</b><ul>{pts}</ul></div><div><b>Siegzug</b><ol>{zug}</ol></div></div><p class="held" style="margin-top:.4mm"><b>Held:</b> {sh(d['held'])}</p></div>
<div class="g gw"><div class="box warn"><b>⚠ Achtung</b><ul>{err}</ul></div><div class="box src"><b>► Aus den Quellen</b><p>{e(QS.get(d['id'], ''))}</p></div></div>
</div><div class="ft"><span>TI4 Kurzkarten · v{VERSION} · Stärkeprofil 1–10 (◆ Einschätzung)</span><span>{i + 2} / {len(C) + 1}</span></div></div>""")
# Passt jede Karte in die Seite ein: probiert Anordnungen durch und nimmt die mit den wenigsten Kürzungen
JS = """<script>for(const f of document.querySelectorAll(".fit")){const start=f.innerHTML;
function setze(lay){f.innerHTML=start;f.style.fontSize="7.4pt";let s=7.4,cut=0;const ov=()=>f.scrollHeight>f.clientHeight+1,$=q=>f.querySelector(q);
const links=$(".g").children[0];if(lay&2)links.append($(".mib"));if(lay&1)links.append($(".ftb"));if(lay&4)$(".win .g").children[0].append($(".held"));
while(ov()&&s>6.55){s-=.1;f.style.fontSize=s+"pt"}
const tr=[...f.querySelectorAll(".tr")].sort((a,b)=>(+b.dataset.p)-(+a.dataset.p));while(ov()&&tr.length){tr.shift().remove();cut++}
const shs=[...f.querySelectorAll(".sh")].reverse();while(ov()&&shs.length){const x=shs.shift();x.textContent=x.dataset.s;cut++}
return{lay,s,cut,ov:ov()?1:0}}
let best=null;for(let l=0;l<8;l++){const r=setze(l);if(!best||r.ov<best.ov||r.ov==best.ov&&(r.cut<best.cut||r.cut==best.cut&&r.s>best.s+.01))best=r}
setze(best.lay);f.dataset.cut=best.cut;f.dataset.ov=best.ov}</script>"""
karten = SITE / '_kurzkarten.html'
karten.write_text(f'<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{"".join(seiten)}{JS}</body></html>', encoding='utf-8')
try:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=CHROME); p = b.new_page()
        p.goto(karten.as_uri()); p.wait_for_timeout(1000)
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
