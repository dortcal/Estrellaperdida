/* Estado global, ajustes, guardado local y registro de evidencias */
window.EP = window.EP || {};
EP.State = (function () {
  const KEY = 'estrellaperdida.v1';
  const D = () => EP.DATA;
  const defaults = { music: 0.45, sfx: 0.8, voice: 1, muted: false, textScale: 1, calm: false, reduceMotion: false, subtitles: true, videoSubs: false, contrast: false, pad: 'auto' };
  let store = { settings: Object.assign({}, defaults), counter: 0, sessions: [], current: null };
  let ok = true;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const o = JSON.parse(raw); store = Object.assign(store, o); store.settings = Object.assign({}, defaults, o.settings || {}); }
    } catch (e) { ok = false; }
    if (!matchMedia) return;
    try { if (matchMedia('(prefers-reduced-motion: reduce)').matches && !localStorage.getItem(KEY)) store.settings.reduceMotion = true; } catch (e) {}
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { ok = false; } }
  const S = () => store.settings;
  function applySettings() {
    const r = document.documentElement, s = S();
    r.style.setProperty('--ts', s.textScale);
    r.classList.toggle('hc', !!s.contrast);
    r.classList.toggle('rm', !!s.reduceMotion);
    const touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    r.classList.toggle('pad-on', s.pad === 'on' || (s.pad === 'auto' && touch));
  }
  function set(k, v) { store.settings[k] = v; save(); applySettings(); EP.Audio && EP.Audio.refresh(); }

  /* ---------- Sesión ---------- */
  function newSession(cycle) {
    store.counter = (store.counter || 0) + 1;
    const code = 'ESTRELLA-' + D().cycles[cycle].tag + '-' + String(store.counter).padStart(3, '0');
    const cur = store.current = {
      code, cycle, created: Date.now(), updated: Date.now(),
      lights: { spell: 0, math: 0, english: 0 }, runs: { spell: 0, math: 0, english: 0 },
      final: null, log: [], runLog: [], ornaments: [], done: false
    };
    save(); return cur;
  }
  const cur = () => store.current;
  function resume() { return store.current && !store.current.done ? store.current : null; }

  /* evidencia: {st, crit, id, cat, kind, ok, tries, hints, repeats, ms, shown} */
  function record(ev) {
    const c = cur(); if (!c) return;
    if (ev.kind === 'calculo') ev.crit = 'CALC';
    ev.t = Date.now(); ev.run = c.runs[ev.st] || 0;
    c.log.push(ev); c.updated = Date.now(); save();
  }
  function startRun(st) { const c = cur(); c.runs[st] = (c.runs[st] || 0) + 1; return c.runs[st]; }
  function endRun(st, info) {
    const c = cur(); c.runLog.push(Object.assign({ st, run: c.runs[st], t: Date.now() }, info));
    c.lights[st] = Math.max(c.lights[st] || 0, info.lights || 0);
    (info.ornaments || []).forEach(o => { if (!c.ornaments.includes(o)) c.ornaments.push(o); });
    c.updated = Date.now(); save();
  }
  const totalLights = () => { const l = cur().lights; return l.spell + l.math + l.english; };
  function endSession() { const c = cur(); c.done = true; c.updated = Date.now(); store.sessions.unshift(JSON.parse(JSON.stringify(c))); store.sessions = store.sessions.slice(0, 20); save(); }

  /* ---------- Niveles por criterio (solo desempeño observado) ---------- */
  const CRITS = ['LCL 9.1', 'LCL 5.1', 'MAT 2.2', 'MAT 2.1', 'LE 1.1', 'LE 1.2'];
  /* Umbrales de evidencia (nº de ítems por criterio):
   * 0 = sin evidencia · 1–2 = evidencia insuficiente (no se valora) · 3–4 = valoración parcial · 5 o más = valoración completa */
  const EVID = { parcial: 3, completa: 5 };
  function levelFor(p) { return D().levels.find(l => p >= l.min); }
  function summarize(log) {
    log = log || cur().log; const out = {};
    CRITS.concat(['CALC']).forEach(k => {
      const ev = log.filter(e => e.crit === k);
      const first = ev.filter(e => e.ok && e.tries === 1 && !e.hints).length;
      const n = ev.length, okAny = ev.filter(e => e.ok).length;
      const pctFirst = n ? Math.round(100 * first / n) : 0;
      const repeats = ev.reduce((a, e) => a + (e.repeats || 0), 0);
      let status;
      if (!n) status = 'sin-evidencia';
      else if (k === 'LE 1.2' || k === 'CALC') status = 'descriptivo';
      else if (n < EVID.parcial) status = 'insuficiente';
      else if (n < EVID.completa) status = 'parcial';
      else status = 'completa';
      const valorado = status === 'parcial' || status === 'completa';
      out[k] = { crit: k, n, first, okAny, pctFirst, pctAny: n ? Math.round(100 * okAny / n) : 0, repeats, status, level: valorado ? levelFor(pctFirst) : null };
    });
    return out;
  }
  function errorsByCat(log) {
    const m = {}; (log || cur().log).filter(e => e.st !== 'english' && !e.ok || (e.tries > 1)).forEach(e => { const k = e.st + '|' + (e.q || e.id || '') + '|' + (e.cat || '-'); (m[k] = m[k] || { st: e.st, cat: e.cat || '-', q: e.q || null, ans: e.ans || null, n: 0 }).n++; });
    return Object.values(m).sort((a, b) => b.n - a.n);
  }
  load();
  return { S, set, applySettings, save, newSession, cur, resume, record, startRun, endRun, totalLights, endSession, summarize, errorsByCat, CRITS, EVID, store: () => store, storageOk: () => ok };
})();
