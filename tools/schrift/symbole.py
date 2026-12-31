#!/usr/bin/env python3
"""Zeichnet die kleine Symbolschrift ti4-zeichen.woff2 (Haken, Kreuz, Kreise, Dreiecke, Stern, Warnung …).

So sehen diese Zeichen auf jedem Gerät gleich aus. Nur nötig, wenn ein Zeichen dazukommt:
    pip install fonttools brotli && python3 tools/schrift/symbole.py
Alle Formen sind selbst gezeichnet; die Schrift enthält keine fremden Zeichen."""
from math import cos, sin, pi
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

MX, MY = 400, 350  # Mitte der Zeichen
P = lambda r, w, x=MX, y=MY: (x + r * cos(w * pi / 180), y + r * sin(w * pi / 180))


def bogen(r, a, b, x=MX, y=MY, n=48):
    return [P(r, a + (b - a) * i / n, x, y) for i in range(n + 1)]


def linie(x1, y1, x2, y2, d):
    l = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** .5; nx, ny = -(y2 - y1) / l * d / 2, (x2 - x1) / l * d / 2
    return [(x1 + nx, y1 + ny), (x2 + nx, y2 + ny), (x2 - nx, y2 - ny), (x1 - nx, y1 - ny)]


def flaeche(p): return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))
def voll(p): return p if flaeche(p) < 0 else p[::-1]      # im Uhrzeigersinn: gefüllt
def loch(p): return p if flaeche(p) > 0 else p[::-1]      # dagegen: ausgespart
def kreis(r, x=MX, y=MY): return bogen(r, 0, 360, x, y)[:-1]
def ring(r, d): return [voll(kreis(r)), loch(kreis(r - d))]
def haken(d):
    k = d * .7071
    return [voll([(90, 330), (90 + k, 330 + k), (320, 100 + 2 * k), (690 - k, 620 + k * .6), (700, 620 - k * .4), (320, 100)])]
def kreuz(r, d): return [voll(linie(*P(r, w), *P(r, w + 180), d)) for w in (45, 135)]
def stern(r, i): return [P(r if k % 2 == 0 else i, 90 + 36 * k) for k in range(10)]
def ecke(r, w, y=MY): return [P(r, w + 120 * k, MX, y) for k in range(3)]


def zahnrad():
    p = []
    for k in range(8):
        for w, r in ((-13, 250), (-9, 345), (9, 345), (13, 250)): p.append(P(r, 45 * k + w))
    return [voll(p), loch(kreis(115))]


def mond():
    a = bogen(320, 60, 300); x, y = a[-1]; x0, y0 = a[0]
    # Innenkante: Bogen um einen nach rechts versetzten Mittelpunkt
    from math import atan2, hypot
    cx = MX + 170; r = hypot(x - cx, y - MY); w1 = atan2(y - MY, x - cx) * 180 / pi; w0 = atan2(y0 - MY, x0 - cx) * 180 / pi
    return [voll(a + bogen(r, w1 % 360, w0 % 360, cx)[1:-1])]


def warnung():
    return [voll([(400, 690), (770, 40), (30, 40)]), loch([(352, 470), (448, 470), (430, 250), (370, 250)]), loch(kreis(48, 400, 160))]


FORM = {
    '✔': haken(125), '✓': haken(95), '✘': kreuz(330, 135), '✕': kreuz(310, 90), '✚': [voll(linie(400, 60, 400, 640, 150)), voll(linie(110, 350, 690, 350, 150))],
    '●': [voll(kreis(270))], '○': ring(270, 75), '◐': ring(290, 70) + [voll(bogen(235, 90, 270))],
    '◷': ring(320, 75) + [voll(linie(400, 330, 400, 560, 75)), voll(linie(365, 350, 560, 350, 75))],
    '⊘': ring(320, 85) + [voll(linie(*P(270, 135), *P(270, 315), 85))],
    '◆': [voll([(400, 690), (690, 350), (400, 10), (110, 350)])],
    '▲': [voll([(400, 640), (720, 80), (80, 80)])], '▼': [voll([(400, 60), (720, 620), (80, 620)])],
    '▴': [voll([(400, 540), (610, 200), (190, 200)])], '▾': [voll([(400, 160), (610, 500), (190, 500)])],
    '★': [voll(stern(380, 160))], '☆': [voll(stern(380, 160)), loch(stern(250, 100))],
    '⚠': warnung(), '⚙': zahnrad(), '☾': mond(),
    '☀': [voll(kreis(170))] + [voll(linie(*P(235, 45 * k), *P(350, 45 * k), 70)) for k in range(8)],
    '☰': [voll(linie(90, y, 710, y, 95)) for y in (120, 350, 580)],
    '⇄': [voll(linie(90, 500, 560, 500, 80)), voll([(710, 500), (520, 640), (520, 360)]), voll(linie(240, 200, 710, 200, 80)), voll([(90, 200), (280, 340), (280, 60)])],
    'ⓘ': ring(330, 65) + [voll(kreis(48, 400, 500)), voll(linie(400, 160, 400, 410, 80))],
}
FORM['ℹ'] = FORM['ⓘ']


def main():
    namen = ['.notdef'] + [f'u{ord(z):04X}' for z in FORM]; g = {'.notdef': TTGlyphPen(None).glyph()}
    for z, teile in FORM.items():
        pen = TTGlyphPen(None)
        for t in teile:
            t = [(round(x), round(y)) for x, y in t]
            pen.moveTo(t[0]); [pen.lineTo(p) for p in t[1:]]; pen.closePath()
        g[f'u{ord(z):04X}'] = pen.glyph()
    fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(namen); fb.setupCharacterMap({ord(z): f'u{ord(z):04X}' for z in FORM}); fb.setupGlyf(g)
    fb.setupHorizontalMetrics({n: (800, fb.font['glyf'][n].xMin if n != '.notdef' else 0) for n in namen}); fb.setupHorizontalHeader(ascent=800, descent=-200)
    fb.setupNameTable({'familyName': 'TI4 Zeichen', 'styleName': 'Regular'}); fb.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=800, usWinDescent=200); fb.setupPost()
    ziel = Path(__file__).with_name('ti4-zeichen.woff2'); fb.font.flavor = 'woff2'; fb.save(ziel)
    print(ziel.name, ziel.stat().st_size, 'Bytes;', 'unicode-range:', ','.join(sorted(f'U+{ord(z):X}' for z in FORM)))


if __name__ == '__main__': main()
