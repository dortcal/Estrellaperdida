"""Mezcla de «La Estrella Perdida» (fases y final): música original sintetizada, foley procedural y voz Kokoro ef_dora.
Uso (desde la raíz de la biblioteca): .venv/bin/python films/<carpeta>/mix.py <ortografia|mates|ingles|final>
Lee events.json (los eventos que exporta la escena) y lines.json (la voz, con su hora de inicio)."""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'core', 'audio'))
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import uniform_filter1d
import sfx
from sfx import SR, add, t_, env_exp, lp, hp, bp, noise, norm

FILM = sys.argv[1] if len(sys.argv) > 1 else 'ortografia'
ev = json.load(open(os.path.join(HERE, 'events.json')))
DUR = float(ev['dur']); N = int(round(DUR * SR))
mus = np.zeros((N, 2)); fol = np.zeros((N, 2)); voc = np.zeros((N, 2))
fr = lambda m: 440 * 2 ** ((m - 69) / 12)
E8 = 60 / 72 / 3; BAR = 6 * E8    # corchea del 6/8 a 72 bpm

def box(m, d=1.6):   # caja de música: parciales inarmónicos suaves (firma de la intro)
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
G, A, B, C, D, E, Fs = 67, 69, 71, 72, 74, 76, 78
ARPS = [[55, 59, 62, 67, 62, 59], [55, 60, 64, 67, 64, 60], [57, 62, 66, 69, 66, 62], [55, 59, 62, 67, 62, 59]]

def harp_run(t0, t1, shift=0, gain=.12):
    n = 0
    while True:
        t = t0 + n * E8
        if t >= t1: break
        m = ARPS[(n // 6) % 4][n % 6] + shift
        add(mus, harp(m), t, gain, pan=-.2 + .08 * (n % 6)); n += 1

# ---------- música por película ----------
if FILM in ('ortografia', 'mates', 'ingles'):
    CFG = {
        'ortografia': dict(motif=[G + 12, B + 12, D + 24, G + 24, B + 24], chord=[43, 55, 59, 62], shift=0, voice=(4.4, 'Muy bien. La isla vuelve a brillar.')),
        'mates':      dict(motif=[D + 12, Fs + 12, A + 12, D + 24, Fs + 24], chord=[50, 57, 62, 66], shift=2, voice=(4.4, 'Eso es. Otra zona de la isla se enciende.')),
        'ingles':     dict(motif=[B + 12, D + 24, E + 24, Fs + 24, G + 24], chord=[48, 55, 60, 64], shift=-2, voice=(4.4, 'Lo has conseguido. Vuelve la luz y el árbol de Navidad.')),
    }[FILM]
    add(mus, pad(CFG['chord'], DUR, a=1.5, r=2.0), 0.0, .16)
    # pulsos de caja de música al caer en cada salto (las mismas notas que el foley de salto)
    for k, e in enumerate([e for e in ev['ev'] if e['type'] == 'hop']):
        add(mus, box(CFG['motif'][k % len(CFG['motif'])], 2.0), e['t'], .2, pan=.2 * np.sin(k))
    harp_run(4.4, 9.5, CFG['shift'], .11)
    add(mus, felt(CFG['chord'][0] + 12), 1.8, .22)
    add(mus, felt(CFG['chord'][1] + 12), 3.2, .18)
    tail = [e for e in ev['ev'] if e['type'] == 'relight'][0]['t']
    add(mus, box(CFG['motif'][0] + 12, 2.6), tail + .1, .14)
    # fin musical: la caja se apaga en el último compás
    g = np.ones(N); a = int((DUR - 1.2) * SR); g[a:] = np.linspace(1, 0, N - a); mus *= g[:, None]
    # foley
    for e in ev['ev']:
        t, ty, i = e['t'], e['type'], e.get('i', e.get('k', 0))
        if ty == 'chispa_in': add(fol, sfx.whoosh(1.0, .6), t - .1, .14); add(fol, sfx.ding(.8), t + .1, .22)
        elif ty == 'land': add(fol, sfx.thump(.7, 80), t, .3)
        elif ty == 'winon': add(fol, sfx.pop(.6), t, .16, pan=-.8 + .2 * (i % 9) / 4)
        elif ty == 'relight': add(fol, sfx.ignite(.6), t, .28); add(fol, sfx.pop(.9), t, .26)
        elif ty == 'hop': add(fol, sfx.pop(.7), t, .2, pan=.3 * np.sin(i))
        elif ty == 'lights': add(fol, sfx.ignite(.4), t, .18); add(fol, sfx.ding(.5), t + .05, .12)
        elif ty == 'orn': add(fol, sfx.click(1.6, .8), t, .18, pan=-.4 + .15 * i)
    # la voz (una frase) va por delante; la música baja con ducking
    t_voice, _ = CFG['voice']
elif FILM == 'final':
    t_voice = None
    # tema de la intro (sol mayor, 6/8): caja de música + arpa + fieltro
    theme = [(0, 0, G + 12), (0, 3, B + 12), (1, 0, D + 12), (1, 3, B + 12), (2, 0, A + 12), (2, 3, Fs + 12), (3, 0, G + 12), (3, 3, D + 12)]
    def phrase(notes, bar0, gain=1.0):
        for b, e_, m in notes: add(mus, box(m), (bar0 + b) * BAR + e_ * E8, .22 * gain, pan=.15 * np.sin(b))
    add(mus, pad([55, 59, 62], 6.0, a=1.5), 0.2, .18)                       # 0-6: colchón de la isla
    harp_run(0.4, 4.0, 0, .10)
    add(mus, box(G + 12, 2.0), 2.2, .16)                                     # elevación de Chispa
    harp_run(4.6, 13.4, 0, .12)
    CLIMB = [G + 12, A + 12, B + 12, D + 24, E + 24, Fs + 24, G + 24, A + 24, B + 24, D + 36, E + 36, Fs + 36]
    for k, m in enumerate(CLIMB): add(mus, box(m, 1.8), 4.6 + k * .7, .10, pan=-.3 + .05 * k)
    add(mus, pad([50, 57, 62, 66], 4.0, a=1.0), 13.4, .18); add(mus, box(G + 24, 2.6), 13.4, .22)   # cumbre
    for m in [55, 59, 62, 67]: add(mus, pad([m], 3.0, a=.8), 16.3, .12)     # la estrella vuelve
    for m, t in [(G + 12, 16.4), (B + 12, 16.6), (D + 24, 16.8), (G + 24, 17.0)]: add(mus, box(m, 2.4), t, .24)
    add(mus, box(G + 24, 2.4), 17.4, .18)                                    # la estrella absorbe a Chispa
    phrase(theme, 19.4 / BAR, .9)                                            # Reyes: tema completo
    add(mus, pad([55, 59, 62, 67], 5.0, a=1.2), 19.6, .16)
    harp_run(19.6, 23.6, 0, .09)
    for m in [43, 55, 59, 62, 67]: add(mus, pad([m], 4.0, a=.6), 22.2, .10)
    add(mus, box(G + 12, 2.6), 22.2, .18)
    b0 = 23.8 / BAR
    phrase(theme, b0, 1.1); harp_run(23.8, DUR, 0, .10)                    # título: el tema vuelve
    add(mus, pad([43, 55, 59, 62, 67], 5.5, a=.5, r=2.5), 25.8, .22)
    for m, t in [(G + 24, 26.0), (G + 12, 27.6)]: add(mus, box(m, 3.0), t, .2)
    for e in ev['ev']:
        t, ty, i = e['t'], e['type'], e.get('i', e.get('k', 0))
        if ty == 'lift': add(fol, sfx.whoosh(1.2, .6), t - .1, .18); add(fol, sfx.ding(.5), t + .3, .10)
        elif ty == 'climb': add(fol, sfx.pop(.4), t, .07, pan=-.5 + .08 * i)
        elif ty == 'summit': add(fol, sfx.ding(.9), t, .3); add(fol, sfx.thump(.8, 110), t, .25)
        elif ty == 'starup': add(fol, sfx.whoosh(1.4, .6), t - .3, .16); add(fol, sfx.ignite(.6), t, .22)
        elif ty == 'absorb': add(fol, sfx.ding(1.0), t, .3); add(fol, sfx.pop(.9), t, .2)
        elif ty == 'kings': add(fol, sfx.whoosh(1.8, .5), t - .2, .14); add(fol, hp(noise(1.6), 3000) * env_exp(1.6, .5), t, .05)
        elif ty == 'kingbell': add(fol, sfx.ding(.5), t, .18)
        elif ty == 'title': add(fol, sfx.whoosh(1.4, .8), t - .1, .18); add(fol, sfx.thump(.8, 90), t, .35)
        elif ty == 'seal': add(fol, sfx.thump(.9, 140), t, .4); add(fol, sfx.click(1.2), t, .3)
    t_voice = None
else:
    sys.exit('mix.py: film must be ortografia, mates, ingles or final')

# ---------- voz (lines.json: [{id, text, t}] en el orden de la escena) ----------
lines = json.load(open(os.path.join(HERE, 'lines.json')))
VOICE_T = {ln['id']: ln['t'] for ln in lines}
voice_env = np.zeros(N)
for ln in lines:
    w, sr = sf.read(os.path.join(HERE, 'voices', ln['id'] + '.wav')); w = w if w.ndim == 1 else w.mean(1)
    w = resample_poly(w, SR, sr).astype(np.float32); w = hp(w, 90); w = norm(w, .9)
    add(voc, w, ln['t'], .9)
voc_env = np.abs(voc.mean(1))
duck = 1 - .45 * np.clip(uniform_filter1d(voc_env, int(.25 * SR)) * 6, 0, 1)
mix = mus * duck[:, None] * .9 + fol * (1 - .2 * np.clip(uniform_filter1d(voc_env, int(.25 * SR)) * 6, 0, 1))[:, None] + voc * 1.1
for c in (0, 1): mix[:, c] = sfx.limit(mix[:, c], .9)
mix[:int(.01 * SR)] *= np.linspace(0, 1, int(.01 * SR))[:, None]; mix[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR))[:, None]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix ok', mix.shape, 'pico', float(np.abs(mix).max()))
