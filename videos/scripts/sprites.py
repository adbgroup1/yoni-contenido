#!/usr/bin/env python3
"""Recorta una hoja de poses de ChatGPT (fondo verde croma, cuadrícula) en PNG transparentes.
  python3 scripts/sprites.py <hoja.png> <prefijo> <columnas> <filas> nombre1 nombre2 …
Deja public/sprites/<prefijo>/<nombre>.png, todos en el mismo lienzo de celda, para que al cambiar de pose no salte."""
import sys
from collections import deque
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter
color = '--color' in sys.argv   # conserva los marrones oscuros (pelo)
hoja, pre, c, f, *nombres = [a for a in sys.argv[1:] if a != '--color']; c, f = int(c), int(f)
im = Image.open(hoja).convert("RGB"); W, H = im.size
r, g, b = im.split()
verde = ImageChops.subtract(g, ImageChops.lighter(r, b))            # cuánto más verde que lo demás
alfa = verde.point(lambda v: 255 if v < 40 else 0 if v > 130 else int(255 * (130 - v) / 90))
g2 = ImageChops.darker(g, ImageChops.lighter(r, b))                  # quita el borde verde
lim = Image.merge("RGB", (r, g2, b))
gris = lim.convert("L"); oscuro = gris.point(lambda v: 255 if v < 70 else 0)   # guantes y tinta: gris neutro, no marrón
if not color: lim.paste(Image.merge("RGB", (gris,) * 3), mask=oscuro)
# islas: cada figura entera, aunque se salga de su celda
def buscar(S, margen):
    peq = alfa.resize((W // S, H // S))
    if margen: peq = peq.filter(ImageFilter.MaxFilter(3))
    px = peq.load(); w, h = peq.size
    marca = [[0] * w for _ in range(h)]; islas = []
    for y in range(h):
        for x in range(w):
            if px[x, y] > 60 and not marca[y][x]:
                n = len(islas) + 1; q = deque([(x, y)]); marca[y][x] = n; pts = []
                while q:
                    a, e = q.popleft(); pts.append((a, e))
                    for i, j in ((a+1, e), (a-1, e), (a, e+1), (a, e-1)):
                        if 0 <= i < w and 0 <= j < h and px[i, j] > 60 and not marca[j][i]: marca[j][i] = n; q.append((i, j))
                islas.append(pts)
    return w, h, sorted((p for p in islas if len(p) > 400 * 16 // S ** 2), key=len, reverse=True)[: c * f]
# si dos figuras casi se tocan salen pegadas: se repite con más detalle hasta que cuadren
for S, margen in ((4, True), (4, False), (2, False)):
    w, h, grandes = buscar(S, margen)
    if len(grandes) == len(nombres): break
caja = lambda p: (min(a for a, _ in p), min(e for _, e in p), max(a for a, _ in p) + 1, max(e for _, e in p) + 1)
grandes.sort(key=lambda p: (int((caja(p)[1] + caja(p)[3]) / 2 / h * f), (caja(p)[0] + caja(p)[2])))
def ancla(p):
    y1 = caja(p)[3]; b = [a for a, e in p if e >= y1 - 4]; return (min(b) + max(b)) // 2
lado = (2 * max(max(caja(p)[2] - ancla(p), ancla(p) - caja(p)[0]) for p in grandes) + 8) * S, (max(caja(p)[3] - caja(p)[1] for p in grandes) + 6) * S
out = Path("public/sprites") / pre; out.mkdir(parents=True, exist_ok=True)
assert len(grandes) == len(nombres), f"{len(grandes)} figuras y {len(nombres)} nombres"
for p, n in zip(grandes, nombres):
    m = Image.new("L", (w, h)); mp = m.load()
    for a, e in p: mp[a, e] = 255
    m = m.filter(ImageFilter.MaxFilter(3)).resize((W, H))
    fig = lim.copy(); fig.putalpha(ImageChops.darker(alfa, m))
    x0, y0, x1, y1 = [v * S for v in caja(p)]
    lienzo = Image.new("RGBA", lado); fig = fig.crop((x0 - 4, y0 - 4, x1 + 4, y1 + 4))
    lienzo.paste(fig, (lado[0] // 2 - ancla(p) * S + x0 - 4, lado[1] - fig.height))   # el apoyo (pies o sillón) siempre en el centro
    lienzo = lienzo.resize((lado[0] * 3, lado[1] * 3), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 70, 3))   # aguanta primeros planos
    lienzo.save(out / f"{n}.png")
print(out, lado)
