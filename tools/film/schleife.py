"""Macht aus einem KI-Video eine nahtlose Schleife ohne Ton für bilder/film/.

Aufruf:  python tools/film/schleife.py roh.mp4 bilder/film/start.mp4 [Breite:Höhe:x:y]
Die letzte Sekunde blendet weich in die erste über; die Schleife ist dadurch 1 Sekunde kürzer.
Braucht ffmpeg und numpy (nur zum Erstellen, nicht für den Bau der Webseite).
"""
import subprocess, sys
import numpy as np

roh, ziel = sys.argv[1:3]
b, h, x, y = map(int, (sys.argv[3] if len(sys.argv) > 3 else '1280:546:0:87').split(':'))
FPS = N = 24
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', roh, '-vf', f'crop={b}:{h}:{x}:{y}', '-r', str(FPS), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                                 capture_output=True, check=True).stdout, np.uint8).reshape(-1, h, b, 3)
aus = a[N:].copy()
for i in range(N):
    t = (i + 1) / (N + 1); t = t * t * (3 - 2 * t)
    aus[len(aus) - N + i] = (a[len(a) - N + i] * (1 - t) + a[i] * t).round()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{b}x{h}', '-r', str(FPS), '-i', '-', '-an', '-pix_fmt', 'yuv420p',
                '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '24', '-movflags', '+faststart', ziel], input=aus.tobytes(), check=True)
d = lambda p, q: abs(p.astype(int) - q).mean()
print(f'{len(aus) / FPS:.0f} s, Sprung an der Naht {d(aus[-1], aus[0]):.2f}, üblich zwischen zwei Bildern {np.mean([d(aus[i], aus[i + 1]) for i in range(0, len(aus) - 1, 8)]):.2f}')
