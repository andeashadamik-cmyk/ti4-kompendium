"""Prüft den empfohlenen Technologie-Weg jeder Fraktion und schreibt darunter, was dafür fehlt.
Dazu steht an jeder Technologie, wie oft die Fraktion sie am Ende der Partie hatte (daten/statistik.yaml).

Ein Schritt darf höchstens eine Voraussetzung offen lassen (ein Technologie-Planet füllt sie). Fehlt mehr, bricht der Bau ab –
außer der Quantensprung schließt die Lücke oder der Schritt nennt selbst eine Spezialisierung bzw. „bei Bedarf“."""
import html as H
import re
from collections import Counter
from itertools import product
from pathlib import Path
import yaml

NAME = {'b': 'Blau', 'g': 'Grün', 'y': 'Gelb', 'r': 'Rot'}
PLANET = {'b': 'blauer', 'g': 'grüner', 'y': 'gelber', 'r': 'roter'}
KI = 'AI Development Algorithm'
FREI = {'helios v2': ('4X41C „Helios“ V2',), 'träger ii': ('Träger II', 'Advanced Carrier II'), 'kriegssonne ii': ('Prototype War Sun II',), 'magen-abwehrschirm': ('Magen-Abwehrschirm ΩΩ',)}
klar = lambda t: re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', t))).strip()
norm = lambda n: re.sub(r'\s*(Ω+|\(.*?\))\s*', ' ', n).strip().lower()


def offen(hat, pre, syn=''):
    """Welche Voraussetzungen fehlen? syn = zwei Farben, die mit dem Quantensprung füreinander zählen"""
    n, h = Counter(pre), Counter(hat)
    fehl = {c: n[c] - h[c] for c in n if n[c] > h[c]}
    if syn:
        a, b = syn
        for x, y in ((a, b), (b, a)):
            if x in fehl:
                fehl[x] -= min(fehl[x], max(0, h[y] - n[y]))
                if not fehl[x]: del fehl[x]
    return fehl


def suche(text, tech):
    t = norm(text)
    if t in FREI:
        for n in FREI[t]:
            if norm(n) in tech and (len(FREI[t]) == 1 or n != 'Träger II' or 'advanced carrier ii' not in tech): return tech[norm(n)]
    return tech.get(t)


def pruefen(fid, knoten, o, allg):
    tech = {norm(t[1]): t for t in list(allg) + list(o['t'])}
    hat, namen, zeilen, fehler = [], set(), [], []
    syn = o.get('y', '')
    for text, wann in knoten:
        start = re.match('Start|Setup', wann)
        if start:
            for f, n in (('b', 'Blau'), ('g', 'Grün'), ('y', 'Gelb'), ('r', 'Rot')):
                if re.search(rf'1× (?:\w+ oder )?{n}', text) and not (f in 'gy' and 'oder' in text and hat): hat.append(f)
            if text.startswith('4 Start') or not any(norm(x) in tech for x in re.split(r' \+ | oder ', text)):
                for k in o['s']:
                    t = next(t for t in tech.values() if t[0] == k); hat.append(t[2]); namen.add(t[1])
                if hat or 'fremde' in text or text == '–': continue
            for x in re.split(r' \+ ', re.sub(r'\(.*?\)', '', text)):
                t = suche(re.split(' oder ', x)[0], tech)
                if t: hat.append(t[2]); namen.add(t[1])
            continue
        m = re.search(r'(Zwei|Zweite|Eine|Eine zweite) (blaue|grüne|gelbe|rote) Technologien?', text)
        if m:
            hat += [{'bl': 'b', 'gr': 'g', 'ge': 'y', 'ro': 'r'}[m[2][:2]]] * (2 if m[1] == 'Zwei' else 1); continue
        for i, folge in enumerate(re.split(r' → |, dann | \+ ', text)):
            neu = []; wahl = [suche(x, tech) for x in re.split(r' / | oder ', folge)]
            for j, t in enumerate(wahl):
                if not t: continue
                f = offen(hat, t[3])
                if f:
                    auf = not t[2]; ki = auf and any(KI in n for n in namen)
                    rest = dict(f)
                    if ki: c = max(rest, key=rest.get); rest[c] -= 1; rest = {k: v for k, v in rest.items() if v}
                    mit = offen(hat, t[3], syn) if syn else f
                    if ki and mit: c = max(mit, key=mit.get); mit = {k: v for k, v in {**mit, c: mit[c] - 1}.items() if v}
                    was = ' und '.join(f'{n}× {NAME[c]}' for c, n in f.items())
                    if not rest: loesung = 'Diese Voraussetzung ersetzt AI Development Algorithm.'
                    else:
                        c = next(iter(rest)); n = sum(rest.values())
                        w = [('Ein ' + PLANET[c] + ' Technologie-Planet füllt die Lücke') if n == 1 else f'Du brauchst {" und ".join(f"{v} Technologie-Planeten in {NAME[k]}" for k, v in rest.items())}']
                        if not mit: w.append(f'mit deinem Quantensprung brauchst du ihn nicht mehr, weil {NAME[syn[0]]} und {NAME[syn[1]]} füreinander zählen' if n == 1 else f'mit deinem Quantensprung keinen, weil {NAME[syn[0]]} und {NAME[syn[1]]} füreinander zählen')
                        elif auf and n == 1: w.append('oder du erforschst vorher AI Development Algorithm')
                        loesung = (w[0] + (', ' if len(w) > 1 and w[1].startswith('oder') else '. ' if len(w) > 1 else '') + (w[1] if len(w) > 1 and w[1].startswith('oder') else w[1][:1].upper() + w[1][1:] if len(w) > 1 else '') + '.')
                        if n > 1 and mit and not re.search('bei Bedarf|Spezialisierung', wann): fehler.append(f'{fid}: „{t[1]}“ ({wann}) – es fehlen {was}')
                    zeilen.append((t[1], was, loesung, bool(rest)))
                if j == 0 or ' / ' in folge: neu.append(t[2]); namen.add(t[1])
            hat = [x for x in hat + neu if x]
    return zeilen, fehler


def einbauen(seite, daten, root):
    stat = yaml.safe_load((Path(root) / 'daten' / 'statistik.yaml').read_text(encoding='utf-8'))
    teile = re.split(r'(?=<section[^>]*class="[^"]*fpage)', seite); fehler = []
    for i, p in enumerate(teile):
        m = re.search(r'data-fid="(\w+)"', p[:400])
        if not m: continue
        fid = m[1]; o = daten['f'][fid]
        def weg(w):
            kn = [(klar(a), klar(b)) for a, b in re.findall(r'<span class="node">(.*?)<small>(.*?)</small></span>', w[0])]
            if fid == 'nekro': return w[0]
            z, f = pruefen(fid, kn, o, daten['a']); fehler.extend(f)
            if not z: return w[0] + '<p class="twp"><b>Alle Voraussetzungen passen.</b> Für diesen Weg brauchst du keinen Technologie-Planeten.</p>'
            offene = any(x[3] for x in z)
            return (w[0] + f'<div class="twp"><b>{"Das brauchst du zusätzlich" if offene else "Alle Voraussetzungen passen"}</b><ul>'
                    + ''.join(f'<li><b>{H.escape(n)}:</b> Dir {"fehlt" if a.startswith("1×") and " und " not in a else "fehlen"} {a}. {l}</li>' for n, a, l, _ in z) + '</ul></div>')
        p = re.sub(r'<div class="path">.*?</div>', weg, p, count=1, flags=re.S)
        # Besitzquote an jede Technologie-Karte dieser Fraktion
        q = {norm(t[1]): stat[fid].get(t[0]) for t in list(daten['a']) + list(o['t'])}
        def karte(h):
            n = norm(klar(re.sub(r'<span class="hint">.*?</span>', '', h[2])))
            return h[0] + (f'<p class="tq">In <b>{q[n]} %</b> der Partien am Ende erforscht</p>' if q.get(n) else '')
        p = re.sub(r'(<div class="ftc-h"><div>(?:<span class="tag"[^>]*>[^<]*</span>)?<h3[^>]*>)(.*?)</h3>', karte, p, flags=re.S)
        teile[i] = p
    if fehler: raise SystemExit('FEHLER: Technologie-Weg geht nicht auf\n  ' + '\n  '.join(fehler))
    return ''.join(teile)
