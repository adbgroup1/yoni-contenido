#!/usr/bin/env python3
"""Hoja de fotogramas para revisar un vídeo o juntar imágenes de un vistazo.
  python3 scripts/hoja.py out/x.mp4 out/hoja.jpg [cuantos=12]   ·   python3 scripts/hoja.py --img salida.jpg a.jpg b.jpg …"""
import glob, os, shutil, subprocess, sys, tempfile
from PIL import Image
def monta(fs, salida, cols, ancho):
    ims = [Image.open(f).convert("RGB") for f in fs]
    ims = [i.resize((ancho, round(i.height * ancho / i.width))) for i in ims]
    h = max(i.height for i in ims); filas = -(-len(ims) // cols)
    s = Image.new("RGB", (cols * ancho, filas * h), "white")
    for k, i in enumerate(ims): s.paste(i, ((k % cols) * ancho, (k // cols) * h))
    s.save(salida, quality=88)
if sys.argv[1] == "--img":
    monta(sys.argv[3:], sys.argv[2], len(sys.argv[3:]), 640)
else:
    n = int(sys.argv[3]) if len(sys.argv) > 3 else 12
    d = tempfile.mkdtemp()
    subprocess.run(["npx", "remotion", "ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-q:v", "4", f"{d}/%05d.jpg"], check=True)
    fs = sorted(glob.glob(f"{d}/*.jpg")); paso = len(fs) / n
    monta([fs[int(paso * (k + .5))] for k in range(n)], sys.argv[2], 6, 300); shutil.rmtree(d)
