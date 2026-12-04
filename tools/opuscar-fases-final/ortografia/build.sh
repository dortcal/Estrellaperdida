#!/bin/sh
# Construye estrella-fase-ortografia desde la raíz de la biblioteca Lemo-Opuscar:  sh films/estrella-fase-ortografia/build.sh
set -e
F=films/estrella-fase-ortografia
.venv/bin/python core/tts/tts.py $F/lines.json $F/voices
node core/render/events.mjs $F --size 1280x720 --out $F/events.json
.venv/bin/python $F/mix.py ortografia
node core/render/video.mjs $F --size 1280x720 --fps 30 --workers 2 --q ssaa=1 --out $F/out/silent.mp4
sh core/render/mux.sh $F/out/silent.mp4 $F/out/mix.wav $F/out/estrella-fase-ortografia.mp4 30 1
