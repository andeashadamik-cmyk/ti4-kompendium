"""Schneidet das App-Symbol frei und schreibt alle Größen: python3 tools/app_symbol.py <quellbild>

Das Quellbild zeigt ein abgerundetes Symbol auf dunklem Grund. Die Ecken werden mit dem
Hintergrund des Symbols aufgefüllt, weil Handys ihre eigene Form ausstanzen.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

WEB = Path(__file__).resolve().parent.parent / 'web'
BILDER = WEB.parent / 'bilder'
RAND, SEITE, RADIUS = 108, 808, 172


def freistellen(pfad):
    m = Image.open(pfad).convert('RGB').crop((RAND, RAND, RAND + SEITE, RAND + SEITE))
    maske = Image.new('L', m.size, 0)
    ImageDraw.Draw(maske).rounded_rectangle((0, 0, SEITE - 1, SEITE - 1), RADIUS, fill=255)
    px, mx, mitte = m.load(), maske.load(), SEITE / 2
    voll = m.copy(); vx = voll.load()
    for y in range(SEITE):
        for x in range(SEITE):
            if mx[x, y] < 255:                       # zur Mitte laufen, bis das Symbol beginnt
                t = 1.0
                while True:
                    t -= .004
                    a, b = int(mitte + (x - mitte) * t), int(mitte + (y - mitte) * t)
                    if mx[a, b] == 255:
                        vx[x, y] = px[a, b]
                        break
    weich = voll.filter(ImageFilter.GaussianBlur(9))
    return Image.composite(voll, weich, maske.filter(ImageFilter.GaussianBlur(3)))


def rund(m, anteil=.2):
    g = m.width * 4
    k = Image.new('L', (g, g), 0)
    ImageDraw.Draw(k).rounded_rectangle((0, 0, g - 1, g - 1), int(g * anteil), fill=255)
    m = m.convert('RGBA'); m.putalpha(k.resize(m.size, Image.LANCZOS))
    return m


if __name__ == '__main__':
    voll = freistellen(sys.argv[1])
    gr = lambda n, b=voll: b.resize((n, n), Image.LANCZOS)
    gr(512).save(WEB / 'symbol-voll-512.png', optimize=True)      # Android stanzt die Form selbst aus
    gr(180).save(WEB / 'symbol-apple-180.png', optimize=True)
    rund(gr(512)).save(WEB / 'symbol-512.png', optimize=True)
    rund(gr(192)).save(WEB / 'symbol-192.png', optimize=True)
    eng = voll.crop((68, 68, SEITE - 68, SEITE - 68))              # klein: Motiv größer
    rund(gr(48, eng)).save(WEB / 'symbol-48.png', optimize=True)
    rund(gr(144, eng)).save(BILDER / 'app-symbol.webp', quality=88)
