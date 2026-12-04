/* Interfaz DOM: escenario escalable, botones, ventanas modales, ajustes, subtítulos */
window.EP = window.EP || {};
EP.UI = (function () {
  const { h, $, $$ } = EP.U; let subT = null, root, stage;
  const ICON = {
    gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5" fill="none" stroke="#fff" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    on: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="#fff"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    off: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="#fff"/><path d="M16 9l5 6M21 9l-5 6" stroke="#ff8fa3" stroke-width="2.4" stroke-linecap="round"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1" fill="#fff"/><rect x="14" y="4" width="4" height="16" rx="1" fill="#fff"/></svg>',
    ear: '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
  };
  const bulb = on => `<svg width="26" height="32" viewBox="0 0 22 28" aria-hidden="true" style="overflow:visible;${on ? 'filter:drop-shadow(0 0 5px #ffd166)' : ''}"><rect x="7" y="0" width="8" height="7" rx="2" fill="#9aa6d6"/><path d="M11 5 C2 9 2 22 11 27 C20 22 20 9 11 5Z" fill="${on ? '#ffd166' : '#3a4478'}"/></svg>`;
  const heart = on => `<svg width="24" height="22" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15 1 11 1 6.5A5.5 5.5 0 0 1 12 4a5.5 5.5 0 0 1 11 2.5C23 11 19 15 12 21z" fill="${on ? '#ef476f' : '#3a4478'}"/></svg>`;
  const star = on => `<svg width="24" height="24" viewBox="-12 -12 24 24" aria-hidden="true"><polygon points="${EP.Art.starPts(11, 5)}" fill="${on ? '#ffd166' : '#3a4478'}" stroke="${on ? '#ffb703' : '#59649c'}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

  function fit() {
    const s = Math.min(innerWidth / 1280, innerHeight / 720); stage.style.transform = `scale(${s})`;
  }
  function init() {
    stage = $('#stage'); root = $('#ui'); addEventListener('resize', fit); fit();
    const chrome = $('#chrome');
    const mk = (id, label, fn, ic) => { const b = h('button', { id, 'aria-label': label, title: label, onclick: fn, html: ic }); chrome.appendChild(b); return b; };
    mk('bPause', 'Pausa', () => EP.Game.pause(), ICON.pause).hidden = true;
    mk('bMute', 'Silenciar o activar el sonido', () => { EP.State.set('muted', !EP.State.S().muted); updMute(); }, ICON.on);
    mk('bSet', 'Opciones', () => settings(), ICON.gear);
    updMute(); EP.Input.bindPad($('#pad'));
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
      sw('Modo tranquilo (sin prisa)', 'calm'), sw('Subtítulos y apoyos de texto', 'subtitles'), sw('Alto contraste', 'contrast'), sw('Menos movimiento y efectos', 'reduceMotion'),
      h('div', { class: 'row' }, h('label', null, 'Botones en pantalla'), seg('pad', [['auto', 'Auto'], ['on', 'Sí'], ['off', 'No']])),
      h('div', { style: { display: 'flex', gap: '14px', marginTop: '16px' } }, btn('Cerrar', { cls: 'sm', def: true, onclick: () => closeModal() }),
        btn('Borrar datos guardados', { cls: 'ghost', onclick: () => { try { localStorage.removeItem('estrellaperdida.v1'); } catch (e) {} location.reload(); } })));
    modal(c, { onclose: () => {} });
  }
  /* estructuras reutilizables */
  const lightsRow = (n, max) => h('div', { class: 'lights', 'aria-label': n + ' de ' + max + ' luces', html: Array.from({ length: max }, (_, i) => bulb(i < n)).join('') });
  const heartsRow = (n, max) => h('div', { class: 'lights', 'aria-label': n + ' vidas', html: Array.from({ length: max }, (_, i) => heart(i < n)).join('') });
  return { init, fit, clear, add, btn, sub, toast, modal, closeModal, settings, showPause, ICON, bulb, heart, star, lightsRow, heartsRow, root: () => root, updMute };
})();
