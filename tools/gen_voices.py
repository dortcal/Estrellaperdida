"""Genera assets/audio/voces/*.mp3 con Kokoro-82M (kokoro-onnx). Uso:
python3 tools/gen_voices.py <dir_modelo> [ffmpeg]
Voces: ef_dora (es), bf_emma (en-gb). Los *_slow se generan con speed 0.72."""
import json, os, sys, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
mdir = sys.argv[1]; ff = sys.argv[2] if len(sys.argv) > 2 else 'ffmpeg'
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '..', 'assets', 'audio', 'voces')
os.makedirs(out, exist_ok=True)
k = Kokoro(os.path.join(mdir, 'kokoro-v1.0.int8.onnx'), os.path.join(mdir, 'voices-v1.0.bin'))
items = json.load(open(os.path.join(here, 'voices.json'))); done = []
for it in items:
    dst = os.path.join(out, it['name'] + '.mp3')
    if os.path.exists(dst) and os.path.getsize(dst) > 800: done.append(it['name']); continue
    es = it['lang'] == 'es'
    speed = 0.72 if it['name'].endswith('_slow') else (1.0 if es else 0.92)
    s, sr = k.create(it['text'], voice='ef_dora' if es else 'bf_emma', speed=speed, lang='es' if es else 'en-gb')
    s = np.concatenate([np.zeros(int(sr*0.05)), s, np.zeros(int(sr*0.12))])
    tmp = dst + '.wav'; sf.write(tmp, s, sr)
    subprocess.run([ff, '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '56k', dst], check=True)
    os.remove(tmp); done.append(it['name']); print(it['name'], round(len(s)/sr, 1), flush=True)
json.dump(done, open(os.path.join(here, '..', 'assets', 'audio', 'voces', 'manifest.json'), 'w'))
open(os.path.join(here, '..', 'data', 'voices_manifest.js'), 'w').write('window.EP=window.EP||{};EP.VOICES=' + json.dumps({n: 1 for n in done}) + ';')
print('FIN', len(done))
