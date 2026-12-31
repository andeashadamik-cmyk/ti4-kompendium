"""Daten für den Technologieplaner: allgemeine Technologien aus den Karten der Technologie-Seite,
Fraktionstechnologien und Starttechnologien aus daten/fraktionen/*.yaml, Farbsynergie und empfohlener Weg aus der Fraktionsseite."""
import html as H
import json
import re
from pathlib import Path
import yaml
import techweg

F = {'Blau': 'b', 'Grün': 'g', 'Gelb': 'y', 'Rot': 'r'}
ERSATZ = {'INFANTERIE': 'infantry2', 'ZERSTÖRER': 'destroyer2', 'RAUMWERFT': 'dock2', 'SCHLACHTSCHIFF': 'dread2', 'KRIEGSSONNE': 'warsun',
          'JÄGER': 'fighter2', 'TRÄGER': 'carrier2', 'KREUZER': 'cruiser2', 'PVS': 'pds2', 'FLAGGSCHIFF': ''}
klar = lambda t: re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', t))).strip()
kurz = lambda n: re.sub(r'\s*[Ω]+$', '', n)
vor = lambda t: ''.join(F[f] * int(n) for n, f in re.findall(r'(\d)×\s*(Blau|Grün|Gelb|Rot)', t))


def daten(seite, root):
    allg = []  # [Kennung, Name, Farbe ('' = Einheiten-Aufwertung), Voraussetzungen, Empfehlung 0–2]
    for m in re.finditer(r'<div class="card[^>]*id="tech-([\w-]+)"[^>]*>', seite):
        b = seite[m.end():m.end() + 4000]
        art = klar(re.search(r'class="tag"[^>]*>(.*?)</span>', b, re.S)[1])
        name = klar(re.sub(r'<span class="hint">.*?</span>', '', re.search(r'<h3[^>]*>(.*?)</h3>', b, re.S)[1]))
        pre = vor(klar(re.search(r'Voraussetzung:</b>(.*?)</p>', b, re.S)[1]))
        farbe = '' if 'AUFWERTUNG' in art else {'BLAU': 'b', 'GRÜN': 'g', 'GELB': 'y', 'ROT': 'r'}[art.split(' ')[0]]
        vd = re.search(r'class="vd t-(\w)">\s*(\S)', b)
        allg.append([m[1], name, farbe, pre, 2 if vd and vd[1] == 'g' else 1 if vd and vd[1] == 'y' else 0])
    if len(allg) != 33: raise ValueError(f'Technologieplaner: 33 allgemeine Technologien erwartet, {len(allg)} gefunden')
    nach = {kurz(t[1]): t[0] for t in allg}
    teile = {re.search(r'data-fid="(\w+)"', p[:400])[1]: p for p in re.split(r'(?=<section[^>]*class="[^"]*fpage)', seite) if 'data-fid="' in p[:400]}
    frak = {}
    for f in sorted((Path(root) / 'daten' / 'fraktionen').glob('*.yaml')):
        fid = f.stem; d = yaml.safe_load(f.read_text(encoding='utf-8')); p = teile[fid]
        eigen, namen = [], dict(nach)
        for i, t in enumerate(d['fraktionstechnologien']):
            pre = vor(t['voraussetzung']); auf = re.search(r'AUFWERTUNG \((.*?)\)', t['art'])
            if not auf and len(set(pre)) > 1: raise ValueError(f'{fid}: Farbe von {t["name"]} nicht eindeutig')
            k = f'{fid}-{i}'; eigen.append([k, t['name'], '' if auf else pre[:1], pre, ERSATZ[auf[1]] if auf else None])
            namen[kurz(t['name'])] = k
        start = str(d['eckdaten']['Start-Technologie'])
        liste = [nach.get(kurz(x.strip())) for x in start.split(',')]
        o = {'t': eigen, 's': [x for x in liste if x] if all(liste) else []}
        if not all(liste) and start != 'keine' and fid != 'nekro': o['w'] = start
        syn = re.search(r'<b>Synergie:</b>\s*(Blau|Grün|Gelb|Rot) ⇄ (Blau|Grün|Gelb|Rot)', p)
        if syn: o['y'] = F[syn[1]] + F[syn[2]]
        ers = {e[4]: e[0] for e in eigen if e[4]}
        weg = []
        for k in re.split(r'(?=<h3)', p):
            h = re.match(r'<h3[^>]*>(.*?)</h3>', k, re.S); w = re.search(r'<span class="tp-when">Im Pfad:\s*([^<]+)<', k)
            if h and w: weg.append((kurz(klar(re.sub(r'<span class="hint">.*?</span>', '', h[1]))), klar(w[1])))
        for n, _ in weg:
            if n not in namen: raise ValueError(f'{fid}: „{n}“ im empfohlenen Weg ist keine bekannte Technologie')
        o['p'] = [ers.get(namen[n], namen[n]) for n, w in weg if not re.match('Start|Setup', w)]
        frak[fid] = o
    return {'a': allg, 'f': frak}


def einbauen(seite, root):
    d = daten(seite, root); seite = techweg.einbauen(seite, d, root)
    return seite.replace('</head>', '<script>window.TI4TECH=' + json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + '</script></head>', 1)


KLEIN = {'der', 'im', 'je', 'nur', 'wähle', 'ausser', 'dafür', 'dagegen', 'verdeckt', 'gewerteten', 'geheimen', 'gefährlichen', 'like', 'a'}
FEST = {'PVS', 'I', 'II', 'III', 'IV', 'VI', 'X', 'HYPERION', '4X41D'}


def schreibweise(seite):
    """Kartenzeilen in normaler Schreibweise statt in Großbuchstaben"""
    def wort(m, anfang):
        w = m[0]
        if w in FEST: return {'HYPERION': 'Hyperion'}.get(w, w)
        k = w.lower()
        if k in KLEIN and not anfang: return 'außer' if k == 'ausser' else k
        return '-'.join(t[:1].upper() + t[1:] for t in k.split('-'))
    def zeile(m):
        teile = H.unescape(m[2]).split(' · ')
        if any(c.islower() for c in H.unescape(m[2]).replace('×', '')): return m[0]
        neu = [re.sub(r"[0-9]*[A-ZÄÖÜ][A-ZÄÖÜ0-9’'\\-]*", lambda w: wort(w, w.start() == 0), t) for t in teile]
        return m[1] + H.escape(' · '.join(neu), quote=False) + '</span>'
    return re.sub(r'(<span class="tag"[^>]*>)([^<]*)</span>', zeile, seite)
