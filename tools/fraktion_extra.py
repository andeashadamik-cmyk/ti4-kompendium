"""Ergänzt die fertigen Fraktionsseiten: Einheitenwerte, erste Runde mit Kartenbildern, passende Aufträge,
Gegner zum Antippen, große Anführer und Checkliste zum Abhaken.

Läuft nur über die Webseite und die Einzeldatei, nicht über die Vorlage der Kurzkarten.
Daten: daten/fraktionen_extra.yaml, daten/paarungen.yaml und daten/spielplan.yaml
"""
import html
import json
import re
from pathlib import Path

import yaml

from bilder import KARTE

ROOT = Path(__file__).resolve().parents[1]

KARTEN = dict(zip(('Führungsstärke', 'Diplomatie', 'Politik', 'Infrastruktur', 'Handel', 'Kriegsführung', 'Technologie', 'Imperium'), KARTE.values()))
FELDER = ('Kosten', 'Kampf', 'Bewegung', 'Kapazität')
IMMER = {'Runde 1': [], 'Runde 2': ['Mindestens einen Auftrag gewertet'], 'Runde 3': ['Einen Geheimauftrag gewertet oder fest geplant'],
         'Runde 4+': ['Siegpunkte aller Spieler gezählt']}
# Punkte der alten Checkliste, die das Ziel nach Runde 1 schon enthält
DOPPELT = {'Weitere Planeten besetzen', '2 Systeme besetzen', '3 Systeme besetzen', '2 Technologien erforschen', 'Technologien erforschen',
           'Gravitationsantrieb erforschen', 'Nanomachines erforschen', 'Exiles aufstellen', 'Planeten erkunden', 'Schläfer legen', 'Mit 2 Trägern ausbreiten',
           'Planeten befreien (Liberate)', 'Einen zusätzlichen Transporter bauen'}
STATS = re.compile(r'^(?:(?:Kosten|Kampf|Bewegung|Kapazität) \d+(?: \(x\d\))?(?:, | · )?)+\. ')
QUELLE = ' <span class="mk mk-ok">✔ QUELLE</span>'
esc = lambda t: html.escape(str(t), quote=False)
mark = '<span class="mk mk-e">◆ EINSCHÄTZUNG</span>'


NTE = ' <span class="nte">nur mit Thunder’s Edge</span>'


def lesen(root):
    d = Path(root) / 'daten'
    return tuple(yaml.safe_load((d / n).read_text(encoding='utf-8')) for n in ('fraktionen_extra.yaml', 'paarungen.yaml'))


def ersetze(t, alt, neu, wo):
    if t.count(alt) != 1: raise SystemExit(f'FEHLER: fraktion_extra – {wo}: „{alt[:60]}“ kommt {t.count(alt)}-mal vor')
    return t.replace(alt, neu, 1)


def werte(w):
    return '<dl class="uw">' + ''.join(f'<div><dt>{n}</dt><dd>{esc(x)}</dd></div>' for n, x in zip(FELDER, w) if x != '–') + '</dl>'


def einheiten(liste):
    """Grundversion und Aufwertung stehen auf einer Karte: „8 → 7“"""
    paare = {}
    for sym, name, *w, faehig in liste:
        m = re.match(r'(.*?) (I{1,2}|V[12])$', name)
        paare.setdefault(m[1] if m and name != 'Memoria II' else name, []).append((sym, m[2] if m else '', w, faehig))
    aus = ''
    for name, v in paare.items():
        w = [str(a) if len({str(x[2][i]) for x in v}) == 1 else ' → '.join(str(x[2][i]) for x in v) for i, a in enumerate(v[0][2])]
        f = [(x[1], x[3]) for x in v if x[3]]
        gleich = len(v) > 1 and len(f) == len(v) and len({x[1] for x in f}) == 1
        text = ''.join(f'<p>{f"<b>{esc(k)}:</b> " if len(v) > 1 and not gleich else ""}{esc(t[0].upper() + t[1:])}.</p>' for k, t in (f[:1] if gleich else f))
        stufen = f' <small>{esc(v[0][1])} → {esc(v[1][1])}</small>' if len(v) > 1 else ''
        aus += f'<div class="card ue"><h3><i class="sy sy-{v[0][0]}" aria-hidden="true"></i>{esc(name)}{stufen}</h3>{werte(w)}{text}</div>'
    return aus


def auftraege(d, pa, wo):
    def zeile(k, grund):
        if k not in pa: raise SystemExit(f'FEHLER: fraktion_extra – {wo}: Auftrag „{k}“ gibt es nicht')
        name, stufe, regel = pa[k]
        return (f'<li><a href="#pa-{k}"><i class="sy sy-st{stufe}" aria-hidden="true"></i><b>{name}</b></a>'
                f'<span class="aur">{regel}</span><span class="aug">{esc(grund)}</span></li>')
    return ('<div class="g2 aul"><div class="card"><h3>Kommen dir entgegen</h3><ul class="aus gut">' + ''.join(zeile(*x) for x in d['leicht'].items()) +
            '</ul></div><div class="card"><h3>Fallen dir schwer</h3><ul class="aus">' + ''.join(zeile(*x) for x in d['schwer'].items()) + '</ul></div></div>')


def kurve(p):
    """Weiche Linie durch die Punkte, ohne über Hoch- und Tiefpunkte hinauszuschießen."""
    n = len(p); s = [(p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]) for i in range(n - 1)]
    m = [0] + [0 if s[i - 1] * s[i] <= 0 else 2 * s[i - 1] * s[i] / (s[i - 1] + s[i]) for i in range(1, n - 1)] + [0]
    aus = f'M{p[0][0]:.1f} {p[0][1]:.1f}'
    for i in range(n - 1):
        (x, y), (u, v) = p[i], p[i + 1]; h = (u - x) / 3
        aus += f'C{x + h:.1f} {y + m[i] * h:.1f} {u - h:.1f} {v - m[i + 1] * h:.1f} {u:.1f} {v:.1f}'
    return aus


def spielplan(f, d):
    P = d['punkte']; r = [x['runde'] for x in P]
    if not 3 <= len(P) <= 5 or r != sorted(set(r)) or r[0] <= 1 or r[-1] >= 6 or any(x['art'] not in ('stark', 'schwach') or not 0 <= x['staerke'] <= 10 for x in P):
        raise SystemExit(f'FEHLER: daten/spielplan.yaml – {f}: Punkte prüfen')
    X = lambda v: (v - 1) * 20; Y = lambda v: 100 - v * 9
    w = kurve([(0, Y(d['start']))] + [(X(x['runde']), Y(x['staerke'])) for x in P] + [(100, Y(d['ende']))])
    nr = 0; knopf = liste = ''
    lagen = list(dict.fromkeys(x['lage'] for x in P if x.get('lage')))
    for l in lagen:
        if not (ROOT / 'bilder' / 'welt' / 'lage' / f'{f}-{l}.webp').exists(): raise SystemExit(f'FEHLER: daten/spielplan.yaml – {f}: bilder/welt/lage/{f}-{l}.webp fehlt')
    if lagen and not all(x.get('lage') for x in P): raise SystemExit(f'FEHLER: daten/spielplan.yaml – {f}: „lage“ bei allen Punkten oder bei keinem')
    for x in P:
        stark = x['art'] == 'stark'; nr += stark; z = nr if stark else '!'; k = '' if stark else ' class="sw"'
        ort = f'style="left:{X(x["runde"]):.1f}%;top:{Y(x["staerke"]):.1f}%"'
        knopf += (f'<button type="button"{k} {ort} data-lage="{x["lage"]}" aria-pressed="{"false" if liste else "true"}" aria-label="{html.escape(x["wann"] + ": " + x["name"])}"><b aria-hidden="true">{z}</b></button>'
                  if lagen else f'<b{k} {ort}>{z}</b>')
        liste += (f'<li{k}><i aria-hidden="true">{z}</i><small>{esc(x["wann"])}</small><h4>{esc(x["name"])}</h4>'
                  f'<p>{esc(x["was"])}</p><p class="spl-t"><b>{"Jetzt" if stark else "So kommst du durch"}:</b> {esc(x["tun"])}</p></li>')
    q = ', '.join(f'<a href="{html.escape(u)}">{esc(n)}</a>' for n, u in d['quellen'])
    welt = ''.join(f'<div class="spl-b{"" if i else " an"}" data-lage="{l}" style="background-image:var(--wl-{f}-{l})"></div>' for i, l in enumerate(lagen))
    if lagen: # Kurve über dem Bild der Heimatwelt; die Punkte wechseln die Lage
        return (f'<div class="sub" id="{f}-sp">Spielplan: wann du stark bist{mark}</div><div class="splan mitwelt">'
                f'<div class="spl-k" role="group" aria-label="Verlauf der Stärke von Runde 1 bis 5"><div class="spl-w" aria-hidden="true">{welt}</div><div class="spl-s" aria-live="polite"><small>{esc(P[0]["wann"])}</small><strong>{esc(P[0]["name"])}</strong></div>'
                f'<span class="spl-y" aria-hidden="true"><i>stark</i><i>schwach</i></span><div class="spl-f"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="fl" d="{w}L100 100L0 100Z"/><path class="li" d="{w}"/></svg>{knopf}</div>'
                f'<div class="spl-r" aria-hidden="true">{"".join(f"<span>Runde {i}</span>" for i in range(1, 5))}<span>Runde 5+</span></div></div>'
                f'<ol class="spl-l" style="--n:{len(P)}">{liste}</ol><p class="hint">Quelle: {q}. Mit den Kartentexten abgeglichen. Der Verlauf der Kurve ist geschätzt. Bilder mit KI erstellt.</p></div>')
    return (f'<div class="sub" id="{f}-sp">Spielplan: wann du stark bist{mark}</div><div class="splan">'
            f'<div class="spl-k" aria-hidden="true"><span class="spl-y"><i>stark</i><i>schwach</i></span><div class="spl-f"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="fl" d="{w}L100 100L0 100Z"/><path class="li" d="{w}"/></svg>{knopf}</div>'
            f'<div class="spl-r">{"".join(f"<span>Runde {i}</span>" for i in range(1, 5))}<span>Runde 5+</span></div></div>'
            f'<ol class="spl-l" style="--n:{len(P)}">{liste}</ol><p class="hint">Quelle: {q}. Mit den Kartentexten abgeglichen. Der Verlauf der Kurve ist geschätzt.</p></div>')


def zuege(f, er, erste):
    """Erste Runde Zug für Zug: was du tust, was es kostet und warum (daten/erste_runde.yaml)"""
    if er['karte'] != erste: raise SystemExit(f'FEHLER: daten/erste_runde.yaml – {f}: geschrieben für {er["karte"]}, empfohlen ist {erste}')
    z = ''.join(f'<div class="step r1s" data-n="{i}"><b>{esc(x["was"])}</b>{NTE if "Expedition" in x["was"] else ""}<span class="r1o"><i>Kostet</i> {esc(x["kostet"])}</span>'
                f'<span class="r1w">{esc(x["warum"])}{QUELLE if x.get("quelle") else ""}</span></div>' for i, x in enumerate(er['zuege'], 1))
    return (f'<div class="card r1zz"><h3>So kann deine erste Runde aussehen</h3><p class="r1v">Mit der Karte <b>{er["karte"]}</b>. Jede Nummer ist ungefähr ein Zug, dazwischen sind die anderen dran.</p>'
            f'<div class="timeline">{z}</div><p class="r1d"><b>Danach:</b> {esc(er["danach"])}</p></div>')


def seite(t, f, d, pa, sp=None, er=None):
    if sp:
        t, n = re.subn(r'(<h3 class="nurvor">Kurz erklärt für Einsteiger</h3><p>).*?</p></div>', lambda m: f'{m[1]}{esc(sp["idee"])}</p><p class="spl-z"><a href="#{f}-sp">Zum Spielplan: wann du stark bist</a></p></div>', t, count=1, flags=re.S)
        if n != 1: raise SystemExit(f'FEHLER: fraktion_extra – {f}: Kurztext nicht gefunden')
        t = ersetze(t, f'<div class="sub" id="{f}-r1">', spielplan(f, sp) + f'<div class="sub" id="{f}-r1">', f)
        t = ersetze(t, f'<a href="#{f}-r1">Die erste Runde</a>', f'<a href="#{f}-sp">Spielplan</a> <a href="#{f}-r1">Die erste Runde</a>', f)
    # Kopf: der Hinweis auf die Namensquelle wandert in den Quellencheck
    m = re.search(r' <span class="hint">DE-Name lt\. deutschem TI-Wiki</span>', t)
    if m:
        t = t.replace(m[0], '', 1)
        i = t.rindex('<p class="hint">⇄ korrigiert') if '<p class="hint">⇄ korrigiert' in t else t.rindex('</div></div><div class="pager">')
        t = t[:i] + '<p class="hint">Deutscher Fraktionsname: laut deutschem TI-Wiki.</p>' + t[i:]

    # Anführer: große Porträts, Freischaltbedingung hervorgehoben
    a, b = t.index(f'id="{f}-ld"'), t.index(f'id="{f}-un"')
    ld = t[a:b].replace('<div class="grid">', '<div class="grid ldg">', 1)
    ld, n = re.subn(r'(<div class="rule">)Freischalten: (.*?)\. (?=\S)', lambda m: f'{m[1]}<span class="frei"><b>Freischalten</b> {m[2][0].upper() + m[2][1:]}</span>', ld)
    if n != 1: raise SystemExit(f'FEHLER: fraktion_extra – {f}: {n} Freischaltbedingungen statt 1')
    t = t[:a] + ld + t[b:]

    # Einheiten: Symbol und Werte
    a = t.index(f'id="{f}-un"'); b = t.index('data-tab="tech"', a); un = t[a:b]
    k, bw, kap, *mehr = d['flagge']; mk = d.get('mech', ['6'])
    for art, sym, w, zusatz in (('Mech', 'mech', (2, mk[0], '–', '–'), ['Schadensresistenz', *mk[1:]]), ('Flaggschiff', 'flagg', (8, k, bw, kap), ['Schadensresistenz', *mehr])):
        un, n = re.subn(rf'<div class="card ?"><h3>{art}: (.*?)</h3><div class="rule">(.*?)</div>', lambda m: (
            f'<div class="card ue"><h3><i class="sy sy-{sym}" aria-hidden="true"></i><span><small>{art}</small>{m[1]}</span></h3>{werte(w)}'
            f'<p class="uf">{esc(", ".join(zusatz))}</p><div class="rule">{STATS.sub("", m[2])}</div>'), un, count=1)
        if n != 1: raise SystemExit(f'FEHLER: fraktion_extra – {f}: {art} nicht gefunden')
    un = un.replace('<div class="g2">', '<div class="g2 ueg">', 1)
    if d.get('einheiten'):
        neu = ('<h3 class="uet">Besondere Einheiten</h3>' + ('<p class="hint">Steht ein Pfeil zwischen zwei Werten, gilt der zweite nach der Aufwertung.</p>' if '→' in einheiten(d['einheiten']) else '') +
               f'<div class="g2 ueg">{einheiten(d["einheiten"])}</div>')
        i = un.index('<div class="g2 ueg">'); tiefe = 0
        for m in re.finditer(r'<(/?)div\b[^>]*>', un[i:]):
            tiefe += -1 if m[1] else 1
            if tiefe == 0: ende = i + m.end(); break
        un = un[:ende] + neu + un[ende:]
    t = t[:a] + un + t[b:]

    # Erste Runde: Originalkarten statt Tabelle, daneben das Ziel
    def runde(m):
        z = re.findall(r'<tr><td>(\d)</td><td>(.*?)</td><td>(.*?)</td></tr>', m[1])
        if not z or any(x[1] not in KARTEN for x in z): raise SystemExit(f'FEHLER: fraktion_extra – {f}: Strategiekarten {[x[1] for x in z]}')
        k = ''.join(f'<li><button type="button" class="skb sy-{KARTEN[n]}" aria-label="{n} vergrößern" aria-expanded="false"></button><div><b>{n}</b><p>{w}</p></div></li>' for _, n, w in z)
        ziel = ''.join(f'<li>{esc(x)}</li>' for x in d['ziel'])
        ablauf = zuege(f, er, z[0][1]) if er else m[2].replace('Expedition: Quantensprung freischalten.', 'Expedition bezahlen und den Quantensprung freischalten.' + NTE)
        return (f'<h3 class="uet">Welche Strategiekarte zuerst?</h3><ol class="r1k">{k}</ol><p class="r1sr"><b>In der Schlussrunde zählt etwas anderes:</b> Dann gewinnen am häufigsten Spieler mit Imperium, Führungsstärke oder Diplomatie. <a href="#zsk4">Mehr dazu</a></p><div class="g2 r1g{" lang" if er else ""}">{ablauf}'
                f'<div class="card r1z"><h3>So stehst du nach Runde 1 gut da</h3><ul class="pro">{ziel}</ul></div></div>')
    a, b = t.index(f'id="{f}-r1"'), t.index(f'id="{f}-ph"')
    r1, n = re.subn(r'<div class="g2"><div class="card ?"><h3>Welche Strategiekarte zuerst\?</h3><table>(.*?)</table></div>(<div class="card ?"><h3>Beispiel:.*?</div></div></div>)</div>', runde, t[a:b], flags=re.S)
    if n != 1: raise SystemExit(f'FEHLER: fraktion_extra – {f}: erste Runde nicht gefunden')
    t = t[:a] + r1 + t[b:]

    # Aufträge vor die Gegner setzen
    t = ersetze(t, f'<a href="#{f}-mu">Gegner im Vergleich</a>', f'<a href="#{f}-au">Passende Aufträge</a> <a href="#{f}-mu">Gegner im Vergleich</a>', f)
    t = ersetze(t, f'<div class="sub" id="{f}-mu">', f'<div class="sub" id="{f}-au">Passende Aufträge{mark}</div><p class="hint hinfo" style="margin:-4px 0 10px">'
                'Welche öffentlichen Aufträge zu deiner Fraktion passen. Antippen zeigt den Auftrag mit Tipps.</p>' + auftraege(d, pa, f) + f'<div class="sub" id="{f}-mu">', f)
    # Gegner: Auswahl füllt app.js
    a, b = t.index(f'id="{f}-mu"'), t.index(f'id="{f}-er"')
    t = t[:a] + t[a:b].replace('<div class="g2">', f'<div class="mpick" data-fid="{f}"></div><div class="g2">', 1) + t[b:]

    # Checkliste: aufgefüllt und zum Abhaken
    a = t.index(f'id="{f}-ck"'); b = t.index('data-tab="qc"', a); ck = t[a:b]; nr = [0]
    eigene = dict(zip(('Runde 2', 'Runde 3', 'Runde 4+'), d.get('runden', [])))

    def liste(m):
        alt = re.findall(r'<li>(.*?)</li>', m[2], flags=re.S)
        if m[1] == 'Runde 1': alt = list(d['ziel']) + [x for x in alt if x not in DOPPELT]
        punkte = alt + ([esc(eigene[m[1]])] if eigene.get(m[1]) else []) + IMMER[m[1]]
        aus = ''
        for p in punkte:
            aus += f'<li><label><input type="checkbox" data-n="{nr[0]}"><span>{p}</span></label></li>'; nr[0] += 1
        return f'<h3>{m[1]}</h3><ul class="ckl">{aus}</ul>'
    ck, n = re.subn(r'<h3>(Runde [\d+]+)</h3><ul class="">(.*?)</ul>', liste, ck, flags=re.S)
    if n != 4: raise SystemExit(f'FEHLER: fraktion_extra – {f}: Checkliste hat {n} Runden')
    ck = ck.replace('<div class="grid">', f'<div class="grid ckg" data-fid="{f}">', 1)
    return t[:a] + ck + t[b:]


def einbauen(s, root):
    daten, paare = lesen(root)
    plan = yaml.safe_load((Path(root) / 'daten' / 'spielplan.yaml').read_text(encoding='utf-8'))
    erste = yaml.safe_load((Path(root) / 'daten' / 'erste_runde.yaml').read_text(encoding='utf-8'))
    if set(erste) - set(daten): raise SystemExit(f'FEHLER: daten/erste_runde.yaml – unbekannt: {set(erste) - set(daten)}')
    if set(plan) - set(daten): raise SystemExit(f'FEHLER: daten/spielplan.yaml – unbekannt: {set(plan) - set(daten)}')
    pa = {}
    for k, stufe, name, regel in re.findall(r'<div class="card[^>]*id="pa-(\w+)"[^>]*>.*?<span class="tag"[^>]*>Stufe (I{1,2})\b.*?<h3[^>]*>(?:<i[^>]*></i>)*(.*?)</h3>.*?<div class="rule">(.*?)</div>', s, flags=re.S):
        pa[k] = (name, len(stufe), regel)
    for f in re.findall(r'<section class="page fpage" data-fid="(\w+)"', s):
        if f not in daten: raise SystemExit(f'FEHLER: daten/fraktionen_extra.yaml – {f} fehlt')
        a = s.index(f'<section class="page fpage" data-fid="{f}"'); z = s.index('</section>', a)
        s = s[:a] + seite(s[a:z], f, daten[f], pa, plan.get(f), erste.get(f)) + s[z:]
    for p in paare:
        if any(x not in daten for x in p.split('|')): raise SystemExit(f'FEHLER: daten/paarungen.yaml – {p}')
    zusatz = json.dumps(paare, ensure_ascii=False).replace('</', '<\\/')
    karten = json.dumps({f: d['karte'] for f, d in daten.items()}, ensure_ascii=False).replace('</', '<\\/')
    return ersetze(s, 'window.TI4ADV=', f'Object.assign(window.TI4PAIR,{zusatz});window.TI4VK={karten};window.TI4ADV=', 'Gegnerdaten')
