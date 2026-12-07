/* Interfaz DOM: escenario escalable, botones, ventanas modales, ajustes, subtítulos */
window.EP = window.EP || {};
EP.UI = (function () {
  const { h, $, $$ } = EP.U; let subT = null, root, stage; const UI = {};
  const ICON = {
    full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    exitFull: '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5" fill="none" stroke="#fff" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    on: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="#fff"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    off: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="#fff"/><path d="M16 9l5 6M21 9l-5 6" stroke="#ff8fa3" stroke-width="2.4" stroke-linecap="round"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1" fill="#fff"/><rect x="14" y="4" width="4" height="16" rx="1" fill="#fff"/></svg>',
    ear: '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
  };
  const bulb = on => `<svg width="26" height="32" viewBox="0 0 22 28" aria-hidden="true" style="overflow:visible;${on ? 'filter:drop-shadow(0 0 5px #ffd166)' : ''}"><rect x="7" y="0" width="8" height="7" rx="2" fill="#9aa6d6"/><path d="M11 5 C2 9 2 22 11 27 C20 22 20 9 11 5Z" fill="${on ? '#ffd166' : '#3a4478'}"/></svg>`;
  const heart = on => `<svg width="24" height="22" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15 1 11 1 6.5A5.5 5.5 0 0 1 12 4a5.5 5.5 0 0 1 11 2.5C23 11 19 15 12 21z" fill="${on ? '#ef476f' : '#3a4478'}"/></svg>`;
  const star = on => `<svg width="24" height="24" viewBox="-12 -12 24 24" aria-hidden="true"><polygon points="${EP.Art.starPts(11, 5)}" fill="${on ? '#ffd166' : '#3a4478'}" stroke="${on ? '#ffb703' : '#59649c'}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

  /* Pantalla completa sin bordes: el juego se diseña a 1280×720 y se amplía hasta la altura (o anchura) de la pantalla.
     El espacio sobrante se rellena continuando el propio dibujo en espejo desde el borde, así no hay bandas.
     Además el lienzo se dibuja a la resolución real del dispositivo para que se vea nítido. */
  let bg = null, G2 = null, geo = { W: 1280, H: 720, ox: 0, oy: 0, q: 1 }, probe = null;
  function insets() {
    if (!probe) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;top:env(safe-area-inset-top);left:env(safe-area-inset-left);right:env(safe-area-inset-right);bottom:env(safe-area-inset-bottom)'; document.body.appendChild(probe); }
    const r = probe.getBoundingClientRect(); return { l: r.left, t: r.top, r: innerWidth - r.right, b: innerHeight - r.bottom };
  }
  UI.quality = () => geo.q;
  UI.safeX = () => Math.ceil(geo.ox || 0);
  EP.Safe = { lo: (half) => Math.max(half + 20, Math.min(640 - 60, UI.safeX() + half + 20)), hi: (half) => 1280 - Math.max(half + 20, Math.min(640 - 60, UI.safeX() + half + 20)),
    map: (x, a, b, half) => { const lo = EP.Safe.lo(half), hi = EP.Safe.hi(half); return lo + (x - a) / (b - a) * (hi - lo); },
    x: (x, half) => Math.max(EP.Safe.lo(half), Math.min(EP.Safe.hi(half), x)) };
  UI.drawFill = () => {
    const cv = $('#cv'); if (!bg || !cv) return; const { W, H, ox, oy, q } = geo; if (!ox && !oy) return;
    const g = G2; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, bg.width, bg.height); g.drawImage(cv, ox * q, oy * q); // copia bajo el lienzo: evita la línea en las uniones
    const fade = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(7,13,36,0)'); gr.addColorStop(1, 'rgba(7,13,36,.35)'); g.fillStyle = gr; };
    if (ox > 0) {
      const w = Math.min(ox, 1280) * q, hh = 720 * q;
      g.setTransform(-1, 0, 0, 1, ox * q, 0); g.drawImage(cv, 0, 0, w, hh, ox * q - w, 0, w, hh);
      g.setTransform(-1, 0, 0, 1, (ox + 1280) * q + 1280 * q, 0); g.drawImage(cv, 1280 * q - w, 0, w, hh, 1280 * q - w, 0, w, hh);
      g.setTransform(1, 0, 0, 1, 0, 0);
      fade(ox * q, 0, 0, 0); g.fillRect(0, 0, ox * q, H * q);
      fade((ox + 1280) * q, 0, W * q, 0); g.fillRect((ox + 1280) * q, 0, ox * q + 2, H * q);
    }
    if (oy > 0) {
      const hh = Math.min(oy, 720) * q, w = 1280 * q;
      g.setTransform(1, 0, 0, -1, 0, oy * q); g.drawImage(cv, 0, 0, w, hh, 0, oy * q - hh, w, hh);
      g.setTransform(1, 0, 0, -1, 0, (oy + 720) * q + 720 * q); g.drawImage(cv, 0, 720 * q - hh, w, hh, 0, 720 * q - hh, w, hh);
      g.setTransform(1, 0, 0, 1, 0, 0);
      fade(0, oy * q, 0, 0); g.fillRect(0, 0, W * q, oy * q);
      fade(0, (oy + 720) * q, 0, H * q); g.fillRect(0, (oy + 720) * q, W * q, oy * q + 2);
    }
  };
  function fit() {
    const s = Math.min(innerWidth / 1280, innerHeight / 720);
    const W = Math.max(1280, innerWidth / s), H = Math.max(720, innerHeight / s), ox = (W - 1280) / 2, oy = (H - 720) / 2;
    const q = Math.max(1, Math.min(2, s * (devicePixelRatio || 1)));
    stage.style.width = W + 'px'; stage.style.height = H + 'px'; stage.style.transform = `scale(${s})`;
    const cv = $('#cv');
    if (cv) {
      cv.style.left = ox + 'px'; cv.style.top = oy + 'px'; cv.style.width = '1280px'; cv.style.height = '720px';
      const pw = Math.round(1280 * q), ph = Math.round(720 * q); if (cv.width !== pw) { cv.width = pw; cv.height = ph; }
      if (!bg) { bg = document.createElement('canvas'); bg.id = 'bgfill'; bg.setAttribute('aria-hidden', 'true'); bg.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none'; cv.parentNode.insertBefore(bg, cv); G2 = bg.getContext('2d'); }
      bg.style.display = (ox || oy) ? 'block' : 'none'; bg.style.width = W + 'px'; bg.style.height = H + 'px';
      const bw = Math.round(W * q), bh = Math.round(H * q); if (bg.width !== bw || bg.height !== bh) { bg.width = bw; bg.height = bh; }
    }
    geo = { W, H, ox, oy, q };
    const ins = insets(); // márgenes seguros (isla dinámica, barra de inicio) en unidades del juego
    stage.style.setProperty('--sl', ins.l / s + 'px'); stage.style.setProperty('--sr', ins.r / s + 'px');
    stage.style.setProperty('--st', ins.t / s + 'px'); stage.style.setProperty('--sb', ins.b / s + 'px');
  }
  function init() {
    stage = $('#stage'); root = $('#ui'); addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250)); fit();
    const chrome = $('#chrome');
    const mk = (id, label, fn, ic) => { const b = h('button', { id, 'aria-label': label, title: label, onclick: fn, html: ic }); chrome.appendChild(b); return b; };
    mk('bPause', 'Pausa', () => EP.Game.pause(), ICON.pause).hidden = true;
    mk('bMute', 'Silenciar o activar el sonido', () => { EP.State.set('muted', !EP.State.S().muted); updMute(); }, ICON.on);
    mk('bSet', 'Opciones', () => settings(), ICON.gear);
    const fsOk = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    if (fsOk) {
      const bf = mk('bFull', 'Pantalla completa', () => toggleFull(), ICON.full);
      document.addEventListener('fullscreenchange', () => updFull(bf));
      document.addEventListener('webkitfullscreenchange', () => updFull(bf));
      updFull(bf);
    }
    updMute(); EP.Input.bindPad($('#pad'));
  }
  /* Pantalla completa: solo se puede pedir con un gesto del usuario (el botón). En móviles que
     lo permiten, intenta bloquear la orientación en horizontal; si no, la pantalla de «gira el móvil» lo indica. */
  function toggleFull() {
    const d = document;
    if (!(d.fullscreenElement || d.webkitFullscreenElement)) {
      const el = d.documentElement;
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) { const p = req.call(el); if (p && p.catch) p.catch(() => {}); }
      try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) {}
    } else {
      const ex = d.exitFullscreen || d.webkitExitFullscreen;
      if (ex) { const p = ex.call(d); if (p && p.catch) p.catch(() => {}); }
    }
  }
  function updFull(b) {
    const on = !!(document.fullscreenElement || document.webkitFullscreenElement);
    b.innerHTML = on ? ICON.exitFull : ICON.full;
    b.setAttribute('aria-label', on ? 'Salir de pantalla completa' : 'Pantalla completa');
    b.title = b.getAttribute('aria-label');
  }
  const updMute = () => { const b = $('#bMute'); if (b) b.innerHTML = EP.State.S().muted ? ICON.off : ICON.on; };
  const showPause = on => { const b = $('#bPause'); if (b) b.hidden = !on; };
  const clear = () => { root.innerHTML = ''; };
  const add = (...els) => { els.flat().forEach(e => e && root.appendChild(e)); return els[0]; };
  function btn(text, o) {
    o = o || {}; const b = h('button', { class: 'btn ' + (o.cls || ''), type: 'button', onclick: e => { EP.Audio.sfx('click'); o.onclick && o.onclick(e); }, style: o.style, 'data-default': o.def ? '' : null, 'aria-label': o.label }, text);
    if (o.html) b.innerHTML = o.html; return b;
  }
  function sub(text, lang) {
    const el = $('#sub'); clearTimeout(subT); if (!text) { el.classList.remove('on'); return; }
    el.textContent = text; el.classList.toggle('en', lang === 'en'); el.classList.add('on');
    subT = setTimeout(() => el.classList.remove('on'), Math.max(2600, text.length * 75));
  }
  function toast(text, ms) { const t = h('div', { class: 'toast', role: 'status' }, text); root.appendChild(t); setTimeout(() => t.remove(), ms || 2200); }
  function modal(content, o) {
    o = o || {}; closeModal(true); const m = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' }, h('div', { class: 'panel' }, content)); m._close = o.onclose; stage.appendChild(m);
    setTimeout(() => { const f = $('[data-default]', m) || $('button', m); f && f.focus(); }, 30); return m;
  }
  function closeModal(silent) { const m = $('.modal'); if (!m) return false; m.remove(); if (!silent && m._close) m._close(); return true; }
  function sw(label, key, onchg) {
    const s = EP.State.S(); const b = h('button', { class: 'sw', role: 'switch', 'aria-checked': String(!!s[key]), 'aria-label': label, onclick: () => { const v = !EP.State.S()[key]; EP.State.set(key, v); b.setAttribute('aria-checked', String(v)); onchg && onchg(v); EP.Audio.sfx('click'); } });
    return h('div', { class: 'row' }, h('label', null, label), b);
  }
  function slider(label, key) {
    const i = h('input', { type: 'range', min: 0, max: 1, step: .1, value: EP.State.S()[key], 'aria-label': label });
    i.addEventListener('input', () => { EP.State.set(key, +i.value); if (key === 'sfx') EP.Audio.sfx('good'); });
    return h('div', { class: 'row' }, h('label', null, label), i);
  }
  function settings() {
    const was = EP.Game.paused; const S = EP.State.S();
    const seg = (key, opts) => h('div', { class: 'seg', role: 'group' }, opts.map(([v, t, lab]) => { const b = h('button', { 'aria-pressed': String(S[key] === v), 'aria-label': lab || t, onclick: () => { EP.State.set(key, v); $$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); } }, t); return b; }));
    const c = h('div', null, h('h2', null, 'Opciones'),
      slider('Música', 'music'), slider('Efectos', 'sfx'), slider('Voz', 'voice'),
      h('div', { class: 'row' }, h('label', null, 'Tamaño del texto'), seg('textScale', [[1, 'A'], [1.2, 'A+'], [1.4, 'A++']])),
      sw('Modo tranquilo (sin prisa)', 'calm'), sw('Subtítulos y apoyos de texto', 'subtitles'), sw('Subtítulos de los vídeos (desactivados por defecto)', 'videoSubs'), sw('Alto contraste', 'contrast'), sw('Menos movimiento y efectos', 'reduceMotion'),
      h('div', { class: 'row' }, h('label', null, 'Botones en pantalla'), seg('pad', [['auto', 'Auto'], ['on', 'Sí'], ['off', 'No']])),
      h('div', { style: { display: 'flex', gap: '14px', marginTop: '16px' } }, btn('Cerrar', { cls: 'sm', def: true, onclick: () => closeModal() }),
        btn('Borrar datos guardados', { cls: 'ghost', onclick: () => { try { localStorage.removeItem('estrellaperdida.v1'); } catch (e) {} location.reload(); } })));
    modal(c, { onclose: () => {} });
  }
  /* estructuras reutilizables */
  const lightsRow = (n, max) => h('div', { class: 'lights', 'aria-label': n + ' de ' + max + ' luces', html: Array.from({ length: max }, (_, i) => bulb(i < n)).join('') });
  const heartsRow = (n, max) => h('div', { class: 'lights', 'aria-label': n + ' vidas', html: Array.from({ length: max }, (_, i) => heart(i < n)).join('') });
  return Object.assign(UI, { init, fit, clear, add, btn, sub, toast, modal, closeModal, settings, showPause, ICON, bulb, heart, star, lightsRow, heartsRow, root: () => root, updMute });
})();
