/* Audio: efectos sintetizados (Web Audio) + música de villancicos de dominio público (arreglos propios) */
window.EP = window.EP || {};
EP.Audio = (function () {
  let ctx, master, musicG, sfxG, echo, started = false, curTrack = null, timer = null, nextT = 0, idx = 0;
  const S = () => EP.State.S();
  function init() {
    if (started) { if (ctx && ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      ctx = new AC(); master = ctx.createGain(); musicG = ctx.createGain(); sfxG = ctx.createGain();
      echo = ctx.createDelay(1); echo.delayTime.value = 0.27; const fb = ctx.createGain(); fb.gain.value = 0.28; const ef = ctx.createGain(); ef.gain.value = 0.35;
      musicG.connect(master); musicG.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(ef); ef.connect(master); sfxG.connect(master); master.connect(ctx.destination);
      started = true; refresh(); if (curTrack) { const t = curTrack; curTrack = null; music(t); }
    } catch (e) { started = false; }
  }
  function refresh() {
    if (!started) return; const s = S(), m = s.muted ? 0 : 1;
    master.gain.value = m; musicG.gain.value = s.music * 0.5; sfxG.gain.value = s.sfx;
    if (EP.Voice) EP.Voice.refresh();
  }
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function tone(f, d, type, v, when, slide, bus) {
    if (!started) return; const t = (when != null ? when : ctx.currentTime), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.3, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(bus || sfxG); o.start(t); o.stop(t + d + 0.05);
  }
  function noise(d, v, hp, when) {
    if (!started) return; const t = when != null ? when : ctx.currentTime, n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(); s.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 800; const g = ctx.createGain(); g.gain.value = v || .3;
    s.connect(f); f.connect(g); g.connect(sfxG); s.start(t);
  }
  const SFX = {
    click: () => tone(660, .07, 'triangle', .25),
    good: (n = 0) => { const b = 523 * Math.pow(2, Math.min(n, 7) / 12 * 2); tone(b, .12, 'triangle', .3); tone(b * 1.5, .2, 'sine', .25, ctx.currentTime + .08); },
    bad: () => { tone(220, .22, 'sine', .3, null, 150); },
    soft: () => { tone(300, .18, 'sine', .22, null, 240); },
    throw: () => { noise(.18, .22, 1200); tone(400, .15, 'sine', .12, null, 800); },
    hit: () => { noise(.12, .4, 400); tone(180, .15, 'sine', .3, null, 90); },
    miss: () => { noise(.25, .12, 2500); },
    pop: () => tone(900, .08, 'triangle', .3, null, 1400),
    grab: () => { tone(500, .08, 'square', .1); tone(750, .1, 'triangle', .2, ctx.currentTime + .05); },
    hang: () => { [1047, 1319, 1568].forEach((f, i) => tone(f, .35, 'sine', .25, ctx.currentTime + i * .07)); },
    light: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .4, 'sine', .22, ctx.currentTime + i * .09)); },
    star: () => { [784, 988, 1175, 1568, 1976, 2349].forEach((f, i) => tone(f, .6, 'triangle', .2, ctx.currentTime + i * .12)); },
    whoosh: () => { noise(.35, .2, 500); },
    jingle: () => { for (let i = 0; i < 5; i++) tone(2400 + i * 150, .12, 'triangle', .12, ctx.currentTime + i * .05); },
    tick: () => tone(1200, .03, 'square', .08),
    brumo: () => { tone(110, .5, 'sawtooth', .18, null, 70); }
  };
  function sfx(n, a) { if (!started) init(); if (!started || S().muted || !SFX[n]) return; try { SFX[n](a); } catch (e) {} }

  /* ---- Música: [nota midi (0 = silencio), pulsos] ---- */
  const N = (s) => s.split(' ').map(t => { const [n, d] = t.split(':'); return [n === 'r' ? 0 : +n, +d]; });
  const TRACKS = {
    noche: { bpm: 76, notes: N('67:1.5 69:.5 67:1 64:3 67:1.5 69:.5 67:1 64:3 74:3 74:1.5 71:1.5 72:3 72:1.5 67:1.5 69:3 69:1.5 72:.5 71:1 69:1 67:1.5 69:.5 67:1 64:3 69:3 69:1.5 72:.5 71:1 69:1 67:1.5 69:.5 67:1 64:3 74:3 74:1.5 77:.5 74:1 71:1 72:3 76:3 72:1.5 67:1 64:1 67:1.5 65:.5 62:1 60:4 r:2') },
    jingle: { bpm: 126, notes: N('64:1 64:1 64:2 64:1 64:1 64:2 64:1 67:1 60:1.5 62:.5 64:4 65:1 65:1 65:1.5 65:.5 65:1 64:1 64:1 64:.5 64:.5 64:1 62:1 62:1 64:1 62:2 67:2 r:2 64:1 64:1 64:2 64:1 64:1 64:2 64:1 67:1 60:1.5 62:.5 64:4 65:1 65:1 65:1.5 65:.5 65:1 64:1 64:1 64:.5 64:.5 67:1 67:1 65:1 62:1 60:4 r:2') },
    deseo: { bpm: 118, notes: N('62:1 67:1 67:.5 69:.5 67:.5 66:.5 64:1 64:1 64:1 69:1 69:.5 71:.5 69:.5 67:.5 66:1 62:1 62:1 71:1 71:.5 72:.5 71:.5 69:.5 67:1 64:1 62:.5 62:.5 64:1 69:1 66:1 67:3 r:2') }
  };
  function music(name) {
    if (name === curTrack) return; curTrack = name; clearInterval(timer); timer = null;
    if (!started || !name) return; const tr = TRACKS[name]; idx = 0; nextT = ctx.currentTime + .15;
    const beat = 60 / tr.bpm;
    timer = setInterval(() => {
      if (!ctx) return;
      if (ctx.state !== 'running') { wake(); return; }
      if (nextT < ctx.currentTime - .25) nextT = ctx.currentTime + .05; /* tras una pausa del navegador, no tocar de golpe lo atrasado */
      while (nextT < ctx.currentTime + .6) {
        const [m, d] = tr.notes[idx]; const dur = d * beat;
        if (m) { const f = mtof(m + 12); tone(f, Math.min(1.6, dur * 1.8), 'sine', .5, nextT, null, musicG); tone(f * 2, .5, 'triangle', .12, nextT, null, musicG); if (idx % 6 === 0) tone(mtof(m - 12), dur * 2, 'sine', .22, nextT, null, musicG); }
        nextT += dur; idx = (idx + 1) % tr.notes.length;
      }
    }, 120);
  }
  /* Safari/iOS puede dejar el contexto en 'suspended' o 'interrupted' (llamada, bloqueo, cambio de app).
     Se reanuda con cualquier gesto del usuario y al volver a la pestaña. */
  function wake() { if (ctx && ctx.state !== 'running' && !document.hidden) { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {} } }
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => document.addEventListener(ev, wake, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { try { ctx.suspend(); } catch (e) {} } else wake(); });
  return { init, refresh, sfx, music, started: () => started };
})();
