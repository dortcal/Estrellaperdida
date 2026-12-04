/* Entrada unificada: teclado (flechas/A-D/espacio/Enter), puntero/táctil, botones en pantalla. Compatible con Makey Makey. */
window.EP = window.EP || {};
EP.Input = (function () {
  const I = { held: { left: false, right: false }, menu: true, h: {}, pointer: { x: 640, y: 360, down: false, moved: false }, canvas: null };
  const KEY = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ' ': 'action', Enter: 'action', ArrowUp: 'up', ArrowDown: 'down', Escape: 'pause', p: 'pause', P: 'pause' };
  I.set = h => { I.h = h || {}; };
  function navList() {
    const modal = EP.U.$('.modal'); const root = modal || EP.U.$('#ui');
    const els = EP.U.$$('button:not([disabled]), [data-nav], input[type=range], select', root);
    const chrome = modal ? [] : EP.U.$$('#chrome button');
    return els.concat(chrome).filter(e => e.offsetParent !== null && !e.closest('[hidden]'));
  }
  function focusMove(d) {
    const l = navList(); if (!l.length) return; let i = l.indexOf(document.activeElement); i = i < 0 ? (d > 0 ? 0 : l.length - 1) : (i + d + l.length) % l.length;
    l[i].focus(); EP.Audio.sfx('tick');
  }
  function press(name, down, ev) {
    EP.Audio.init();
    const inMenu = I.menu || EP.U.$('.modal');
    if (name === 'left' || name === 'right') {
      if (inMenu) { if (down) { const a = document.activeElement; if (a && a.type === 'range') { a.stepDown && name === 'left' ? a.stepDown() : a.stepUp(); a.dispatchEvent(new Event('input', { bubbles: true })); } else focusMove(name === 'left' ? -1 : 1); } return; }
      I.held[name] = down; if (down && I.h[name]) I.h[name](); return;
    }
    if (name === 'up' || name === 'down') { if (inMenu && down) focusMove(name === 'up' ? -1 : 1); return; }
    if (!down) { if (name === 'action' && I.h.actionUp) I.h.actionUp(); return; }
    if (name === 'pause') { if (EP.UI.closeModal()) return; if (I.h.pause) I.h.pause(); return; }
    if (name === 'action') {
      if (inMenu) { const a = document.activeElement; if (a && a !== document.body && a.click && a.closest && (a.closest('#ui') || a.closest('.modal') || a.closest('#chrome'))) { a.click(); return; } const l = navList(); if (l.length && I.h.menuDefault !== false) { (EP.U.$('[data-default]') || l[0]).click(); } return; }
      if (I.h.action) I.h.action();
    }
  }
  I.press = press;
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const n = KEY[e.key]; if (!n) return;
    const t = e.target; if (t && (t.tagName === 'SELECT' || (t.tagName === 'INPUT' && t.type !== 'range' && t.type !== 'checkbox'))) return;
    if (e.repeat && n !== 'left' && n !== 'right') { e.preventDefault(); return; } if (e.repeat) { e.preventDefault(); return; }
    e.preventDefault(); press(n, true, e);
  });
  addEventListener('keyup', e => { const n = KEY[e.key]; if (!n) return; if (n === 'left' || n === 'right') I.held[n] = false; if (n === 'action') press(n, false); });
  addEventListener('blur', () => { I.held.left = I.held.right = false; });
  /* puntero sobre el escenario (coordenadas lógicas 1280×720) */
  I.toLogical = e => { const r = I.canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height }; };
  I.bindCanvas = cv => {
    I.canvas = cv;
    cv.addEventListener('pointerdown', e => { EP.Audio.init(); const p = I.toLogical(e); Object.assign(I.pointer, p, { down: true, moved: true }); if (I.h.pointerdown) I.h.pointerdown(p); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
    cv.addEventListener('pointermove', e => { const p = I.toLogical(e); Object.assign(I.pointer, p, { moved: true }); if (I.h.pointermove) I.h.pointermove(p); });
    cv.addEventListener('pointerup', e => { I.pointer.down = false; if (I.h.pointerup) I.h.pointerup(I.toLogical(e)); });
  };
  /* botones en pantalla */
  I.bindPad = pad => {
    [['left', 'left'], ['right', 'right'], ['action', 'action']].forEach(([id, name]) => {
      const b = EP.U.$('[data-pad=' + id + ']', pad); if (!b) return;
      const dn = e => { e.preventDefault(); b.classList.add('down'); press(name, true); }, up = e => { e.preventDefault(); b.classList.remove('down'); if (name !== 'action') I.held[name] = false; else press('action', false); };
      b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
      b.addEventListener('contextmenu', e => e.preventDefault());
    });
  };
  return I;
})();
