#!/bin/sh
# Construye intro.mp4 desde la raíz de la biblioteca Lemo-Opuscar:  sh films/estrella-intro-v2/build.sh
set -e
F=films/estrella-intro-v2
.venv/bin/python core/tts/tts.py $F/lines.json $F/voices
node core/render/events.mjs $F --size 1280x720
.venv/bin/python $F/mix.py
node core/render/video.mjs $F --size 1280x720 --fps 30 --workers 2 --q ssaa=1 --out $F/out/silent.mp4
sh core/render/mux.sh $F/out/silent.mp4 $F/out/mix.wav $F/out/estrella-intro-v2.mp4 30 1
