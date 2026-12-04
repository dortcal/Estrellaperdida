"""Mezcla de «La Estrella Perdida» v2: música original (sintetizada), foley procedural, voz Kokoro ef_dora.
Uso (desde la raíz de la biblioteca): .venv/bin/python films/estrella-intro-v2/mix.py"""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'core', 'audio'))
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import sfx
from sfx import SR, add, t_, env_exp, lp, hp, bp, noise, norm
DUR = 32.0; N = int(DUR * SR); rng = np.random.default_rng(11)
mus = np.zeros((N, 2)); fol = np.zeros((N, 2)); voc = np.zeros((N, 2))
fr = lambda m: 440 * 2 ** ((m - 69) / 12)
E8 = 60 / 72 / 3           # corchea (6/8, negra con puntillo = 72 bpm)
BAR = 6 * E8

def box(m, d=1.6):   # caja de música: parciales inarmónicos suaves
    tt = t_(d); f = fr(m)
    x = sum(a * np.sin(2 * np.pi * f * k * tt) * np.exp(-tt / tau) for k, a, tau in [(1, 1, .55), (2.76, .3, .18), (5.4, .12, .08), (4, .25, .3)])
    x *= np.minimum(1, tt / .002); return x * .5
def harp(m, d=2.0):
    tt = t_(d); f = fr(m)
    x = sum(a * np.sin(2 * np.pi * f * k * tt) * np.exp(-tt / (.9 / k ** .6)) for k, a in [(1, 1), (2, .4), (3, .2), (4, .1)])
    return x * np.minimum(1, tt / .003) * .45
def felt(m, d=2.4):
    tt = t_(d); f = fr(m)
    x = (np.sin(2 * np.pi * f * tt) + .35 * np.sin(4 * np.pi * f * tt) + .12 * np.sin(6 * np.pi * f * tt)) * np.exp(-tt / 1.1)
    return lp(x, 1800) * np.minimum(1, tt / .01) * .5
def pad(ms, d, a=1.2, r=1.5):
    tt = t_(d); x = 0
    for m in ms:
        f = fr(m)
        for det in (-.004, 0, .004):
            ph = 2 * np.pi * f * (1 + det) * tt
            x = x + (np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph))
    x = lp(x, 1400) / (3 * len(ms))
    env = np.minimum(1, tt / a) * np.minimum(1, (d - tt) / r).clip(0); return x * env * (1 + .08 * np.sin(2 * np.pi * 4.7 * tt))

def seg_gate(t0, t1, buf, fi=.05, fo=.4):
    """silencio duro entre t0 y t1 con fundidos cortos"""
    g = np.ones(N); a, b = int(t0 * SR), int(t1 * SR); g[a:b] = 0
    fo_n = int(fo * SR); g[a - fo_n:a] = np.linspace(1, 0, fo_n) if a - fo_n >= 0 else g[a - fo_n:a]
    fi_n = int(fi * SR); g[b:b + fi_n] = np.linspace(0, 1, fi_n)
    return buf * g[:, None]

# ---- melodía: sol mayor, 6/8. (compás, corchea, midi, dur) ----
G, A, B, C, D, E, Fs = 67, 69, 71, 72, 74, 76, 78
theme = [  # frase A (4 compases) + B
 (0, 0, G + 12), (0, 3, B + 12), (1, 0, D + 12 + 0), (1, 3, B + 12), (2, 0, A + 12), (2, 3, Fs + 12), (3, 0, G + 12), (3, 3, D + 12)]
phraseB = [(0, 0, E + 12), (0, 3, D + 12), (1, 0, B + 12), (1, 3, D + 12), (2, 0, C + 12), (2, 3, A + 12), (3, 0, G + 12)]
chords = [[43, 55, 59, 62], [48, 55, 60, 64], [50, 57, 62, 66], [43, 55, 59, 62]]   # G, C, D, G (graves)
arps = [[55, 59, 62, 67, 62, 59], [55, 60, 64, 67, 64, 60], [57, 62, 66, 69, 66, 62], [55, 59, 62, 67, 62, 59]]

def place_phrase(notes, bar0, gain=1.0, inst=box, oct=0, until=None):
    for b, e, m in notes:
        t = (bar0 + b) * BAR + e * E8
        if until is not None and t >= until: continue
        add(mus, inst(m + oct), t, .22 * gain, pan=.15 * np.sin(t))
def place_arp(bar0, n, gain=1.0, until=None, start=0.0):
    for i in range(n):
        for k, m in enumerate(arps[i % 4]):
            t = (bar0 + i) * BAR + k * E8
            if t < start or (until is not None and t >= until): continue
            add(mus, harp(m), t, .16 * gain, pan=-.2 + .08 * k)

# 0–8.5 s: tema alegre (caja de música + arpegio de arpa + fieltro), se corta antes del trago
place_arp(0, 6, until=8.4); place_phrase(theme, 0, until=8.4); place_phrase(phraseB, 2.4, .8, until=8.4)
add(mus, felt(43), 0.1, .3); add(mus, felt(48), 1 * BAR, .24); add(mus, felt(50), 2 * BAR, .24); add(mus, felt(43), 3 * BAR, .24)
add(mus, pad([55, 59, 62], 4.0), 0.3, .2); add(mus, pad([55, 60, 64], 3.6), 4.5, .2)
# 9.2–13.6 oscuridad: zumbido grave tras el telón (de 10.5 a 13.6), luego silencio total
tt = t_(3.2); drone = lp(np.sin(2 * np.pi * 49 * tt) + .4 * np.sin(2 * np.pi * 73.5 * tt) + .2 * np.sin(2 * np.pi * 98.7 * tt), 220) * np.minimum(1, tt / 1.2) * np.minimum(1, (3.2 - tt) / .7) * .5
add(mus, drone, 10.5, .35)
# 15.2 chispa: celesta aguda, motivo tímido que crece
spark = [(15.2, G + 24), (16.2, B + 24), (17.4, D + 24), (18.2, A + 23)]
for t, m in spark: add(mus, box(m, 2.0), t, .2, pan=.3)
add(mus, pad([55, 59], 5.5, a=2.2), 15.4, .14)
# 19.2–24: la esperanza: arpa dispersa + tres luces (notas ascendentes sincronizadas con las luces)
for t, m in [(20.25, G + 12), (21.85, B + 12), (23.35, D + 24)]:
    add(mus, box(m, 2.4), t, .26); add(mus, harp(m - 12), t, .2)
add(mus, pad([55, 59, 62], 5.0, a=1.5), 19.6, .18)
for i in range(6):
    for k, m in enumerate(arps[i % 4]):
        t = 21.2 + (i * 6 + k) * E8
        if t < 25.2: add(mus, harp(m), t, .08 + .012 * (t - 21.2), pan=-.2 + .08 * k)
# 23.8 Reyes: acorde + 25.9 título: tema completo con cuerdas
for m in [55, 59, 62, 67]: add(mus, pad([m], 2.8, a=.6), 23.7, .16)
b0 = 25.9 / BAR
place_arp(b0, 4, gain=1.1, start=25.9); place_phrase(theme, b0, 1.2); place_phrase(phraseB, b0 + 4, 1.0)
add(mus, pad([43, 55, 59, 62, 67], 6.0, a=.5, r=2.5), 25.9, .3)
for i, m in enumerate([43, 48, 50, 43]): add(mus, felt(m), 25.9 + i * BAR, .28)
add(mus, box(G + 24, 3.0), 25.9, .26); add(mus, box(G + 12, 3.0), 27.5, .2)
# silencios reales de la música: 9.45–10.5 y 13.6–15.2 (el foley respeta los mismos huecos)
mus = seg_gate(8.45, 8.5, mus, fo=.15) if False else mus

# ---- foley ----
ev = json.load(open(os.path.join(HERE, 'events.json')))['ev']
def wind(d, v=1.0):
    n = noise(d); x = bp(n, 200, 900, 2); tt = t_(d); return x * (.5 + .5 * np.sin(2 * np.pi * .35 * tt + 1)) * v
for e in ev:
    t, ty = e['t'], e['type']; i = e.get('i', 0)
    if ty == 'switch': add(fol, sfx.click(.8), t, .5)
    elif ty == 'shimmer': add(fol, box(G + 24 + [0, 2, 4, 7, 9, 11][i % 6], .9), t, .05, pan=-.4 + .16 * i)
    elif ty == 'starup': add(fol, sfx.whoosh(.6, .5), t - .15, .12); add(fol, box(G + 12, 1.6), t, .2)
    elif ty == 'winon': add(fol, sfx.pop(.6), t, .18, pan=-.8 + .2 * i)
    elif ty == 'windbed': add(fol, wind(3.7), t, .35)
    elif ty == 'brumo_in': add(fol, sfx.rumble(1.8, .6), t, .35); add(fol, sfx.whoosh(1.2, .6), t, .2)
    elif ty == 'pull': add(fol, sfx.whoosh(1.2, .8), t, .3); add(fol, lp(sfx.whoosh(1.2, .8), 900), t, .2)
    elif ty == 'gulp': add(fol, sfx.thump(1.0, 55), t, .8); add(fol, sfx.creak(.6), t, .3); add(fol, sfx.pop(1), t - .02, .4)
    elif ty == 'curtain': add(fol, lp(sfx.whoosh(1.0, 1), 700), t, .25)
    elif ty == 'winoff': add(fol, sfx.click(.6), t, .22, pan=.8 - .18 * i if i < 20 else 0)
    elif ty == 'chispa_in': add(fol, sfx.ding(.8), t, .3); add(fol, hp(noise(.4), 5000) * env_exp(.4, .1), t, .08)
    elif ty == 'relight': add(fol, sfx.ignite(.7), t, .35); add(fol, sfx.pop(.9), t, .3)
    elif ty == 'reyes': add(fol, sfx.whoosh(1.5, .6), t - .3, .12)
    elif ty == 'title': add(fol, sfx.whoosh(1.4, .8), t - .1, .18); add(fol, sfx.thump(.8, 90), t, .35)
    elif ty == 'seal': add(fol, sfx.thump(.9, 140), t, .4); add(fol, sfx.click(1.2), t, .3)
# viento de fondo suave durante el apagón (11–13.5) y último tercio
add(fol, wind(2.6, .8), 10.9, .18); add(fol, wind(7, .8), 24.5, .12)

# silencios duros (música + foley): 9.45–10.5 y 13.6–15.2
def hole(buf, a, b, fo=.25, fi=.05):
    g = np.ones(N); ia, ib = int(a * SR), int(b * SR); g[ia:ib] = 0
    n = int(fo * SR); g[ia - n:ia] = np.linspace(1, 0, n); n = int(fi * SR); g[ib:ib + n] = np.linspace(0, 1, n); return buf * g[:, None]
# la música termina antes del trago
g = np.ones(N); a, b = int(8.4 * SR), int(8.9 * SR); g[a:b] = np.linspace(1, 0, b - a); g[b:int(10.5 * SR)] = 0; g[int(10.5 * SR):int(10.7 * SR)] = np.linspace(0, 1, int(10.7 * SR) - int(10.5 * SR))
mus *= g[:, None]
for buf_name in ('mus', 'fol'):
    pass
mus = hole(mus, 13.6, 15.15); fol = hole(fol, 13.6, 15.15)
fol = hole(fol, 9.5, 10.5)   # tras el trago, un instante de vacío

# ---- voz ----
lines = [('l1', 1.9), ('l2', 6.1), ('l3', 15.5), ('l4', 19.5), ('l5', 26.4)]
for lid, t in lines:
    w, sr = sf.read(os.path.join(HERE, 'voices', lid + '.wav')); w = w if w.ndim == 1 else w.mean(1)
    w = resample_poly(w, SR, sr).astype(np.float32)
    w = hp(w, 90) ; w = norm(w, .9)
    add(voc, w, t, .9)
voc_env = np.abs(voc.mean(1)); from scipy.ndimage import uniform_filter1d
duck = 1 - .45 * np.clip(uniform_filter1d(voc_env, int(.25 * SR)) * 6, 0, 1)   # la música baja bajo la voz
mix = mus * duck[:, None] * .9 + fol * (1 - .2 * np.clip(uniform_filter1d(voc_env, int(.25 * SR)) * 6, 0, 1))[:, None] + voc * 1.1
# L-cut: el ambiente (viento) ya cubierto; limitar y guardar
for c in (0, 1): mix[:, c] = sfx.limit(mix[:, c], .9)
mix[:int(.01 * SR)] *= np.linspace(0, 1, int(.01 * SR))[:, None]; mix[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR))[:, None]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix ok', mix.shape, 'pico', float(np.abs(mix).max()))
