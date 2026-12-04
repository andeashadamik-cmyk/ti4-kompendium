"""Erzeugt die HTML-Bausteine einer Fraktion aus ihrer YAML-Datei.

Wird von tools/bauen.py benutzt. Du musst hier normalerweise nichts ändern.
"""
import html, math, json, re

E = lambda x: html.escape(str(x))            # mit Anführungszeichen (Attribute, Technologie-Karten)
T = lambda x: html.escape(str(x), quote=False)  # Fließtext
QM = '<span class="mk mk-ok">✔ QUELLE</span>'
ACHSEN = ['Mobilität', 'Kampfkraft', 'Wirtschaft', 'Diplomatie', 'Expansion', 'Verteidigung', 'Spielende', 'Fehlertoleranz']
HERKUNFT = {'Grundspiel': 'GRUNDSPIEL', 'Prophezeiung der Könige': 'PROPHEZEIUNG DER KÖNIGE',
            "Thunder's Edge": "THUNDER'S EDGE", "Codex / Thunder's Edge": "CODEX / THUNDER'S EDGE"}
SCHWIERIG = {'Leicht': ('NIEDRIG', 'd1'), 'Mittel': ('MITTEL', 'd2'), 'Schwer': ('HOCH', 'd3')}
EMPF = {'ja': ('t-g', '✔ Lohnt sich'), 'situativ': ('t-y', '◐ Situativ'), 'nein': ('t-r', '✘ Eher nicht')}
SVG = '<svg class="ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
HEIMAT_KOPF = '<div class="card homebox"><div class="prof-h"><h3 class="ich">' + SVG + '<circle cx="12" cy="12" r="5"/><path d="M3.5 15.5c-1.5 2.6 7 .4 11.5-2.6s7.5-6.8 5.5-7.4"/></svg>Dein Heimatsystem</h3>'


class Fehler(Exception):
    pass


def an(x, std=False):
    """true/ja/yes → True, false/nein/no → False"""
    if x is None: return std
    return x is True or str(x).strip().lower() in ('ja', 'true', 'yes', '1')


def zahl(v, wo):
    if isinstance(v, bool) or not isinstance(v, (int, float)):
        raise Fehler(f'{wo}: „{v}“ ist keine Zahl')
    return v


def fmt(v):                       # 7.5 -> "7,5", 6 -> "6"
    return ('%g' % v).replace('.', ',')


def etiketten(d):
    h = d['herkunft']
    if h not in HERKUNFT: raise Fehler(f'herkunft „{h}“ unbekannt – erlaubt: {", ".join(HERKUNFT)}')
    s = d['schwierigkeit']
    if s not in SCHWIERIG: raise Fehler(f'schwierigkeit „{s}“ unbekannt – erlaubt: Leicht, Mittel, Schwer')
    stil = d.get('spielstil') or []
    raw = ' · '.join([HERKUNFT[h]] + [x.upper() for x in stil] + ['SCHWIERIGKEIT ' + SCHWIERIG[s][0]])
    tags = ''.join(f'<span class="kt">{T(x)}</span>' for x in stil)
    return f'<div class="kick ktags" data-raw="{raw}"><span class="kt ko">{T(h)}</span><span class="kt {SCHWIERIG[s][1]}">{s}</span>{tags}</div>'


def eckdaten(d):
    return '<div class="stats">' + ''.join(f'<div class="stat"><small>{T(k)}</small><b>{T(v)}</b></div>' for k, v in d['eckdaten'].items()) + '</div>'


def geschichte(d):
    g = d['geschichte']
    mk = '' if an(g.get('sicher'), True) else ' <span class="mk mk-w">⚠ KNAPP – ORIGINAL AUF DEM FRAKTIONSBOGEN</span>'
    return (f'<p style="margin:10px 0 6px">{T(g["text"])}</p><p class="hint" style="margin:0">Eigene Zusammenfassung des Hintergrunds{mk}. '
            f'Den Originaltext findest du auf der Rückseite des Fraktionsbogens in deiner Box · '
            f'<a href="https://twilight-imperium.fandom.com/wiki/{g["wiki"]}">TI-Wiki</a></p>')


def heimat(d):
    h = d['heimat']; pl = h['planeten']
    rows = ''
    for i, p in enumerate(pl):
        r = zahl(p['ressourcen'], f'heimat → Planet {i + 1} → ressourcen'); x = zahl(p['einfluss'], f'heimat → Planet {i + 1} → einfluss')
        chk = ' <span class=chk>Wert prüfen</span>' if an(p.get('wert_pruefen')) else ''
        rows += f'<tr><td><b>{E(p["planet"])}</b>{chk}</td><td style="text-align:center">{r}</td><td style="text-align:center">{x}</td></tr>'
    tot = '' if not an(h.get('summe_zeigen'), True) else \
        f'<tr class="hsum"><td>Summe</td><td style="text-align:center">{sum(p["ressourcen"] for p in pl)}</td><td style="text-align:center">{sum(p["einfluss"] for p in pl)}</td></tr>'
    ok = not any(an(p.get('wert_pruefen')) for p in pl)
    return (HEIMAT_KOPF + f'<span class="mk {"mk-ok" if ok else "mk-w"}">{"✔ BELEGT" if ok else "⚠ TEILWEISE"}</span></div>'
            f'<table class="htab"><tr><th>Planet</th><th style="width:110px;text-align:center">Ressourcen</th><th style="width:90px;text-align:center">Einfluss</th></tr>{rows}{tot}</table>'
            f'<p style="margin:10px 0 0">{E(h["hinweis"])}</p><p class="hint" style="margin:4px 0 0">Ressourcen bezahlen Einheiten und Technologien, Einfluss bezahlt Kommandomarker und gilt als Stimmen.</p></div>')


def radar(v):
    cx = cy = 150; R = 96; n = len(ACHSEN)
    pt = lambda i, r: (cx + r * math.sin(2 * math.pi * i / n), cy - r * math.cos(2 * math.pi * i / n))
    g = ''
    for k in (2.5, 5, 7.5, 10):
        g += '<polygon class="rg" points="' + ' '.join('%.1f,%.1f' % pt(i, R * k / 10) for i in range(n)) + '"/>'
    for i in range(n):
        x, y = pt(i, R); g += f'<line class="rg" x1="{cx}" y1="{cy}" x2="{x:.1f}" y2="{y:.1f}"/>'
    g += '<polygon class="rv" points="' + ' '.join('%.1f,%.1f' % pt(i, R * v[a] / 10) for i, a in enumerate(ACHSEN)) + '"/>'
    for i, a in enumerate(ACHSEN):
        x, y = pt(i, R * v[a] / 10); g += f'<circle class="rp" cx="{x:.1f}" cy="{y:.1f}" r="3.2"/>'
        lx, ly = pt(i, R + 22); anc = 'middle' if abs(lx - cx) < 8 else ('start' if lx > cx else 'end')
        g += f'<text class="rl" x="{lx:.1f}" y="{ly:.1f}" text-anchor="{anc}"><tspan>{a}</tspan><tspan class="rn" x="{lx:.1f}" dy="13">{fmt(v[a])}</tspan></text>'
    desc = '; '.join(f'{a} {fmt(v[a])} von 10' for a in ACHSEN)
    return f'<svg class="radar" viewBox="-40 -10 380 330" role="img" aria-label="Stärkeprofil: {desc}">{g}</svg>'


def staerkeprofil(d):
    v = d['staerkeprofil']
    for a in ACHSEN:
        if a not in v: raise Fehler(f'staerkeprofil: „{a}“ fehlt')
        if not 0 <= zahl(v[a], f'staerkeprofil → {a}') <= 10: raise Fehler(f'staerkeprofil → {a}: Wert muss zwischen 0 und 10 liegen')
    best = sorted(ACHSEN, key=lambda k: -v[k]); worst = sorted(ACHSEN, key=lambda k: v[k])
    tab = ''.join(f'<tr><td style="width:180px">{a}</td><td><div class="bar"><i style="width:{v[a] * 10}%"></i></div></td><td style="width:50px">{v[a]}</td></tr>' for a in ACHSEN)
    return ('<div class="card profile"><div class="prof-h"><h3>Stärkeprofil auf einen Blick</h3><span class="mk mk-e">◆ EINSCHÄTZUNG</span></div><div class="prof-b">'
            + radar(v) + f'<div class="prof-t"><p><b class="t-g">Stark in:</b> {best[0]} und {best[1]}</p><p><b class="t-r">Schwächer in:</b> {worst[0]} und {worst[1]}</p>'
            '<p class="hint">Je weiter außen, desto stärker (1 = schwach, 10 = sehr stark). „Fehlertoleranz“ heißt: Wie gut verzeiht die Fraktion Fehler. </p>'
            f'<details class="ptab"><summary>Alle Werte als Tabelle</summary><table>{tab}</table></details></div></div></div>')


def fraktionstechnologien(d):
    out = ''
    for i, t in enumerate(d.get('fraktionstechnologien') or []):
        wo = f'fraktionstechnologien → {i + 1}'
        if t.get('empfehlung') not in EMPF: raise Fehler(f'{wo} → empfehlung: erlaubt sind ja, situativ, nein')
        c, lab = EMPF[t['empfehlung']]
        en = f' <span class="hint">({E(t["englisch"])})</span>' if t.get('englisch') else ''
        q = ' ' + QM if an(t.get('quelle')) else ''
        out += (f'<div class="card ftc"><div class="ftc-h"><div><span class="tag">{E(t["art"].upper())}</span><h3 style="margin:2px 0 0">{E(t["name"])}{en}</h3></div>'
                f'<span class="vd {c}">{lab}</span></div><p class="hint" style="margin:6px 0 0"><b>Voraussetzung:</b> {E(t["voraussetzung"])}</p>'
                f'<div class="rule">{E(t["kartentext"])}</div><p><b>Was das im Spiel bedeutet:</b> {E(t["bedeutung"])}</p><div class="tip">{E(t["tipp"])}</div>'
                f'<div class="ftc-w"><div><b>Wann?</b> {E(t["wann"])}</div><div><b>Warum?</b> {E(t["warum"])}{q}</div></div></div>')
    return f'<div class="ftgrid">{out}</div>'


def fraktion(vorlage, d):
    teile = {'etiketten': etiketten, 'name': lambda d: T(d['name']), 'eckdaten': eckdaten, 'kurz_erklaert': lambda d: T(d['kurz_erklaert']),
             'geschichte': geschichte, 'heimat': heimat, 'staerkeprofil': staerkeprofil, 'fraktionstechnologien': fraktionstechnologien}
    for k, fn in teile.items():
        ph = f'<!--@{k}-->'
        if ph not in vorlage: raise Fehler(f'Platzhalter {ph} fehlt in der Vorlage')
        try:
            vorlage = vorlage.replace(ph, fn(d), 1)
        except KeyError as e:
            raise Fehler(f'Feld {e} fehlt')
    return vorlage


def tooltips(allgemein, fraktionen):
    """Tooltip-Daten: allgemeine Technologien + Fraktionstechnologien aus den YAML-Dateien."""
    tt = dict(allgemein)
    for d in fraktionen:
        kurz = d['name'].split(' ', 1)[1] if d['name'].split(' ', 1)[0] in ('Das', 'Die', 'Der') else d['name']
        for t in d.get('fraktionstechnologien') or []:
            namen = [t['name'], re.sub(r' Ω+$', '', t['name'])]
            if t.get('englisch'): namen += [t['englisch'], re.sub(r' Ω+$', '', t['englisch'])]
            for n in namen:
                n = n.strip()
                if n and n not in tt:
                    tt[n] = ['Fraktion: ' + kurz, t['voraussetzung'], t['bedeutung'], t['art'].capitalize()]
    for weg in ['Vortex', 'Supercharge', 'Plots', 'Executive Order', 'Helios V2']:
        tt.pop(weg, None)
    return {k: v for k, v in tt.items() if len(k) >= 6}


# ---------- YAML schreiben (nur beim einmaligen Zerlegen benutzt) ----------
KOPF = """# {name}
# ---------------------------------------------------------------------------
# Daten dieser Fraktion. Änderungen hier landen nach dem Speichern auf GitHub
# automatisch in der Webseite und im Kurzkarten-PDF.
#
# Regeln:  - Einrückung mit Leerzeichen, nie mit Tab.
#          - Text nach „: “. Enthält er ein „: “ oder beginnt er mit
#            einem Sonderzeichen, in Anführungszeichen setzen.
#          - Zahlen ohne Anführungszeichen (7 oder 7.5).
#          - schwierigkeit: Leicht | Mittel | Schwer
#          - empfehlung:    ja | situativ | nein
#          - ja/nein-Felder (wert_pruefen, quelle, sicher): true | false
# ---------------------------------------------------------------------------

"""


def yaml_text(fid, d):
    import yaml

    class D(yaml.SafeDumper):
        pass

    def s(dumper, x):
        return dumper.represent_scalar('tag:yaml.org,2002:str', x, style='>' if len(x) > 70 and '\n' not in x and '  ' not in x else None)
    D.add_representer(str, s)
    ORD = ['name', 'herkunft', 'schwierigkeit', 'spielstil', 'eckdaten', 'kurz_erklaert', 'heimat', 'staerkeprofil', 'geschichte', 'fraktionstechnologien']
    d = {k: d[k] for k in ORD if k in d}
    txt = yaml.dump(d, Dumper=D, allow_unicode=True, sort_keys=False, width=100, indent=2, default_flow_style=False)
    return KOPF.format(name=d['name']) + txt
