#!/bin/sh
# sh scripts/render.sh <ID> [fotogramas] [dB, 4 si no se dice; menos si el pico pasa de -1]  → out/<ID>.mp4 y out/<ID>-hoja.jpg, con duración y volumen
B=""; [ -e /opt/pw-browsers/chromium ] && B="--browser-executable=/opt/pw-browsers/chromium --chrome-mode=chrome-for-testing"   # la nube trae su propio Chromium
mkdir -p out; node scripts/registrar.mjs || exit 1
npx tsc --noEmit & T=$!
npx remotion bundle src/index.ts --out-dir out/bundle >/dev/null 2>&1 || { echo "falla el bundle"; exit 1; }
wait $T || exit 1
npx remotion render out/bundle "$1" "out/$1.mp4" --log=error $B || exit 1
npx remotion ffmpeg -y -v error -i "out/$1.mp4" -c:v copy -af volume=${3:-4}dB -c:a aac -b:a 192k "out/$1-f.mp4" && mv "out/$1-f.mp4" "out/$1.mp4" || exit 1   # sube el conjunto para el móvil
node scripts/medir.mjs "out/$1.mp4" | head -1 & python3 scripts/hoja.py "out/$1.mp4" "out/$1-hoja.jpg" "${2:-12}" & 
npx remotion ffprobe -v error -show_entries format=duration -of csv=p=0 "out/$1.mp4"; wait
