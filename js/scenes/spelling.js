/* Prueba 1 · Lengua · «Copos de letras»: Baifito atrapa en su saco el copo con la letra correcta */
(function () {
  const { h } = EP.U, A = EP.Art, D = () => EP.DATA, S = () => EP.State.S();
  const TOTAL = 10, LANES = [180, 340, 500, 660, 820, 980, 1110], GROUND = 585;
  const COLS = ['#1d6fd1', '#e63946', '#2a9d5c', '#8338ec'];
  let st;
  function pickItems(cycle) {
    const all = D().spelling[cycle].map((it, i) => ({ idx: i, cat: it[0], d: it[1], text: it[2], ans: it[3], opts: it[4], rule: it[5] }));
    const by = { 1: [], 2: [], 3: [] }; all.forEach(x => (by[Math.min(3, x.d)] || by[3]).push(x));
    const want = [[1, 3], [2, 4], [3, 3]], out = [], used = new Set(); const seenCat = {};
    want.forEach(([d, n]) => { const pool = EP.U.shuffle(by[d]); pool.sort((a, b) => (seenCat[a.cat] || 0) - (seenCat[b.cat] || 0)); for (const x of pool) { if (out.filter(o => o.d === d).length >= n) break; out.push(x); used.add(x.idx); seenCat[x.cat] = (seenCat[x.cat] || 0) + 1; } });
    const rest = EP.U.shuffle(all.filter(x => !used.has(x.idx))); while (out.length < TOTAL && rest.length) out.push(rest.pop());
    return out.sort((a, b) => a.d - b.d || Math.random() - .5).map(x => Object.assign({ attempts: 0, hints: 0, repeats: 0 }, x));
  }
  const E = {
    pausable: true,
    enter() {
      const cur = EP.State.cur(); st = { phase: 'intro', px: 640, tx: 640, flakes: [], streak: 0, best: 0, pts: 0, done: 0, first: 0, missed: [], queue: [], item: null, t0: 0, hearts: 0 };
      EP.Audio.music('noche'); this.intro();
    },
    intro() {
      const root = EP.UI.root(), d = D().chispa;
      root.appendChild(h('div', { class: 'bubble abs', style: { left: '60px', top: '90px', width: '560px' } }, h('div', { class: 'chip', style: { background: '#ffd166', color: '#4a1d00', marginBottom: '6px' } }, 'Prueba 1 · Lengua'), h('div', null, d.ortografia_intro)));
      root.appendChild(h('div', { class: 'panel abs', style: { left: '660px', top: '110px', width: '560px', fontSize: 'calc(21px*var(--ts))', lineHeight: 1.4 } },
        h('div', { class: 'lilita', style: { fontSize: '34px', color: '#ffd166' } }, 'Copos de letras'),
        h('p', { style: { margin: '8px 0' } }, 'Lee la frase de la carta. Caen copos con letras: atrapa el que completa bien la palabra.'),
        h('p', { style: { margin: '8px 0' } }, h('span', { class: 'key' }, '◀'), ' ', h('span', { class: 'key' }, '▶'), ' mueven a Baifito · ', h('span', { class: 'key' }, 'ESPACIO'), ' escucha la frase · ', h('span', { class: 'key' }, 'H'), ' pista'),
        h('p', { style: { margin: '8px 0' } }, 'También puedes arrastrar con el dedo o el ratón.')));
      root.appendChild(h('div', { class: 'abs center', style: { top: '520px' } }, EP.UI.btn('¡A JUGAR!', { cls: 'red', def: true, style: { fontSize: '40px', minWidth: '360px' }, onclick: () => this.begin() })));
      EP.Voice.say('es_ortografia_intro', d.ortografia_intro);
    },
    begin() {
      EP.Voice.stop(); EP.UI.sub(null); EP.UI.clear(); const cur = EP.State.cur(); st.run = EP.State.startRun('spell'); st.queue = pickItems(cur.cycle); st.total = st.queue.length; st.t0 = Date.now();
      st.log = []; EP.Audio.music('jingle'); this.hud(); EP.Input.menu = false;
      EP.Input.set({ action: () => this.onAction(), pause: () => EP.Game.pause(), pointerdown: p => { st.tx = p.x; }, pointermove: p => { if (EP.Input.pointer.down || !('ontouchstart' in window)) st.tx = p.x; } });
      this.keyH = e => { if ((e.key === 'h' || e.key === 'H') && st.phase === 'play') this.hint(); }; addEventListener('keydown', this.keyH);
      this.next();
    },
    hud() {
      const root = EP.UI.root(); st.dom = {};
      st.dom.card = h('div', { class: 'abs center', style: { top: '84px', width: '820px', background: '#fffaf0', borderRadius: '18px', padding: '14px 26px 16px', color: '#3b2a1a', boxShadow: '0 12px 28px rgba(0,0,0,.45)', border: '4px solid #e9b872', pointerEvents: 'none', zIndex: 3 } },
        st.dom.head = h('div', { style: { font: '600 calc(17px*var(--ts)) Fredoka', color: '#8a5a2b' } }), st.dom.sent = h('div', { 'aria-live': 'polite', style: { font: '500 calc(30px*var(--ts)) Fredoka', marginTop: '4px', lineHeight: 1.25 } }));
      st.dom.pts = h('b', { class: 'lilita', style: { fontSize: '26px', color: '#ffd166' } }, '0'); st.dom.streak = h('span', null);
      root.appendChild(h('div', { class: 'hud' }, h('div', { class: 'pill' }, 'Puntos ', st.dom.pts), h('div', { class: 'pill' }, 'Racha ', st.dom.streak)));
      st.dom.card.style.pointerEvents = 'none'; root.appendChild(st.dom.card);
      st.dom.tools = h('div', { class: 'abs', style: { right: '24px', top: '200px', display: 'flex', flexDirection: 'column', gap: '12px' } },
        EP.UI.btn('🔊 Escuchar', { cls: 'ghost sm', onclick: () => this.say() }), EP.UI.btn('💡 Pista', { cls: 'ghost sm', onclick: () => this.hint() }));
      root.appendChild(st.dom.tools);
      st.dom.calm = S().calm ? h('div', { class: 'abs', style: { left: '16px', top: '200px' } }, h('span', { class: 'chip', style: { background: '#06d6a0', color: '#053b2c' } }, 'Modo tranquilo')) : null; st.dom.calm && root.appendChild(st.dom.calm);
    },
    sentenceHTML(it, fill) { const [a, b] = it.text.split('{}'); const gap = fill ? `<span style="display:inline-block;min-width:38px;text-align:center;border-bottom:5px solid #06d6a0;color:#06845f;font:36px Lilita">${EP.U.esc(it.ans)}</span>` : '<span style="display:inline-block;width:56px;border-bottom:5px solid #ff9f1c">&nbsp;</span>'; return EP.U.esc(a) + gap + EP.U.esc(b); },
    next() {
      EP.Voice.stop(); st.fb && st.fb.remove(); st.fb = null;
      if (!st.queue.length) return this.finish();
      const it = st.item = st.queue.shift(); st.phase = 'play'; st.itemT = Date.now();
      st.dom.head.textContent = 'Carta ' + (st.done + 1) + ' de ' + st.total + ' · para los Reyes Magos'; st.dom.sent.innerHTML = this.sentenceHTML(it, false);
      const lanes = EP.U.shuffle(LANES).slice(0, it.opts.length), cyc = EP.State.cur().cycle, base = S().calm ? 34 : [0, 50, 60, 70][cyc] + (it.d - 1) * 6;
      st.flakes = it.opts.map((o, i) => ({ opt: o, x: lanes[i], y: 215, wait: i * (S().calm ? 2.4 : 1.7), vy: base * (.9 + Math.random() * .2), c: COLS[i % 4], ph: Math.random() * 6, gone: false, ok: o === it.ans }));
      this.say();
    },
    say() { const it = st.item; if (!it) return; it.repeats++; EP.Voice.say('es_sp' + EP.State.cur().cycle + '_' + it.idx, it.text.replace('{}', it.ans), { sub: false }); },
    hint() {
      if (st.phase !== 'play') return; const w = st.flakes.filter(f => !f.ok && !f.gone); if (w.length < 1 || st.flakes.filter(f => !f.gone).length <= 2) { EP.UI.toast('Ya quedan pocas opciones'); return; }
      const f = w[0]; f.gone = true; st.item.hints++; EP.Audio.sfx('pop'); EP.Fx.burst(f.x, f.y, { n: 12 }); EP.UI.toast('Pista: un copo menos'); st.streak = 0; this.upd();
    },
    onAction() { if (st.phase === 'fb') this.next(); else if (st.phase === 'play') this.say(); },
    upd() { st.dom.pts.textContent = st.pts; st.dom.streak.innerHTML = st.streak > 1 ? `<b class="lilita" style="font-size:26px;color:#ffd166">×${st.streak}</b>` : '–'; },
    catchFlake(f) {
      const it = st.item; f.gone = true; it.attempts++; const good = f.ok, first = it.attempts === 1 && !it.hints && good;
      st.phase = 'fb'; st.flakes.forEach(x => { if (x !== f && !x.gone) x.fade = true; });
      if (good) {
        st.streak++; st.best = Math.max(st.best, st.streak); const gain = 100 + (it.attempts === 1 ? 10 * Math.min(st.streak, 8) : 0) - it.hints * 30; st.pts += Math.max(20, gain); if (first) st.first++;
        EP.Audio.sfx('good', st.streak); EP.Fx.burst(st.px, GROUND - 30, { n: 26 }); EP.Fx.text(st.px, GROUND - 90, '¡' + EP.U.pick(['Bien', 'Genial', 'Eso es', 'Perfecto']) + '!', '#ffd166');
        st.dom.sent.innerHTML = this.sentenceHTML(it, true); this.resolve(it, true);
        if (st.streak === 3 || st.streak === 6) EP.Voice.say('es_racha', D().chispa.racha); else if (Math.random() < .6) { const k = 'acierto' + (1 + Math.floor(Math.random() * 4)); EP.Voice.say('es_' + k, D().chispa[k]); }
        this.feedback(true, it); setTimeout(() => { if (st.phase === 'fb' && st.item === it && !st.waiting) this.next(); }, S().calm ? 5200 : 2600);
      } else {
        st.streak = 0; EP.Audio.sfx('soft'); EP.Fx.burst(st.px, GROUND - 30, { n: 10, colors: ['#ff9f1c', '#fff'] });
        st.dom.sent.innerHTML = this.sentenceHTML(it, true); const final = it.attempts >= 2;
        if (final) this.resolve(it, false); else { st.queue.splice(Math.min(st.queue.length, 2), 0, it); }
        { const k = 'error' + (1 + Math.floor(Math.random() * 3)); EP.Voice.say('es_' + k, D().chispa[k]); }
        this.feedback(false, it); st.waiting = true;
      }
      this.upd();
    },
    resolve(it, ok) {
      st.done++; const ev = { st: 'spell', crit: 'LCL 9.1', id: 'c' + EP.State.cur().cycle + '-' + it.idx, cat: it.cat, kind: 'ortografia', ok, tries: it.attempts, hints: it.hints, repeats: it.repeats - 1, ms: Date.now() - st.itemT };
      EP.State.record(ev); st.log.push(ev); if (!ok || it.attempts > 1) st.missed.push(it);
    },
    feedback(ok, it) {
      const msg = ok ? [h('b', null, '¡Muy bien! '), it.rule] : [h('b', null, 'Casi. '), 'Aquí va ', h('b', null, '«' + it.ans + '»'), '. ', it.rule];
      const box = h('div', { class: 'fb ' + (ok ? 'ok' : 'no'), role: 'status', style: { left: '430px', top: '190px', width: '440px', zIndex: 4 } }, h('div', null, msg));
      if (!ok) { st.waiting = true; box.appendChild(h('div', { style: { marginTop: '10px' } }, EP.UI.btn('Seguir ▶', { cls: 'sm green', def: true, onclick: () => { st.waiting = false; this.next(); } }))); setTimeout(() => { const b = box.querySelector('button'); b && b.focus && b.focus({ preventScroll: true }); }, 20); }
      st.fb = box; EP.UI.root().appendChild(box);
    },
    finish() {
      st.phase = 'end'; EP.Audio.music('noche'); EP.UI.clear(); EP.UI.showPause(false); removeEventListener('keydown', this.keyH); EP.Input.menu = true; EP.Input.set({});
      const first = st.first, n = st.total, lights = first >= 8 ? 3 : first >= 5 ? 2 : 1;
      EP.State.endRun('spell', { lights, first, n, pts: st.pts, best: st.best, ms: Date.now() - st.t0, ornaments: ['bell-red'] });
      EP.Audio.sfx('light'); EP.Fx.confetti(60); EP.Voice.say('es_luz' + lights, D().chispa['luz' + lights]);
      const miss = [...new Map(st.missed.map(m => [m.rule, m])).values()].slice(0, 3);
      EP.Video.then('fase_ortografia', () => EP.UI.add(h('div', { class: 'panel abs center', style: { top: '50px', width: '860px', textAlign: 'center' } },
        h('div', { class: 'lilita', style: { fontSize: '56px', color: '#ffd166' } }, '¡Prueba superada!'), h('div', { style: { display: 'flex', justifyContent: 'center', margin: '8px 0' }, html: Array.from({ length: 3 }, (_, i) => EP.UI.bulb(i < lights).replace('width="26" height="32"', 'width="74" height="92"')).join('') }),
        h('div', { style: { fontSize: 'calc(24px*var(--ts))', fontWeight: 600 } }, `${first} de ${n} palabras a la primera · mejor racha ×${st.best} · ${st.pts} puntos`),
        miss.length ? h('div', { style: { textAlign: 'left', margin: '14px 0 0', fontSize: 'calc(19px*var(--ts))', lineHeight: 1.35 } }, h('b', { style: { color: '#ffd166' } }, 'Para recordar:'), h('ul', { style: { margin: '6px 0 0 20px', padding: 0 } }, miss.map(m => h('li', null, m.rule)))) : h('div', { style: { marginTop: '12px', fontSize: 'calc(20px*var(--ts))' } }, '¡Ninguna palabra se te ha resistido!'),
        h('div', { style: { display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '18px' } }, EP.UI.btn('Mejorar luces ↻', { cls: 'ghost', onclick: () => EP.Game.go('spelling') }), EP.UI.btn('Volver al mapa ▶', { cls: 'red', def: true, onclick: () => EP.Game.go('map') })))));
    },
    abort() { removeEventListener('keydown', this.keyH); EP.Game.go('map'); },
    exit() { removeEventListener('keydown', this.keyH); },
    update(dt) {
      if (st.phase !== 'play' && st.phase !== 'fb') return; const I = EP.Input; const sp = 560;
      if (I.held.left) { st.px -= sp * dt; st.tx = st.px; } if (I.held.right) { st.px += sp * dt; st.tx = st.px; }
      st.px += (st.tx - st.px) * Math.min(1, dt * 14); st.px = EP.U.clamp(st.px, 90, 1190); st.tx = EP.U.clamp(st.tx, 90, 1190);
      if (st.phase !== 'play') { st.flakes.forEach(f => { if (f.fade) f.y += 0; }); return; }
      let alive = 0;
      st.flakes.forEach(f => { if (f.gone) return; alive++; if (f.wait > 0) { f.wait -= dt; return; } f.y += f.vy * dt; f.ph += dt * 2; if (f.y > 520 && f.y < GROUND + 30 && Math.abs(f.x - st.px) < 66) this.catchFlake(f); else if (f.y > GROUND + 50) { f.gone = true; EP.Fx.burst(f.x, GROUND + 50, { n: 6, colors: ['#fff', '#8fd3ff'], g: 100 }); } });
      if (st.phase === 'play' && st.flakes.every(f => f.gone)) { // nada atrapado: la misma frase vuelve a caer sin penalización
        st.item.timeouts = (st.item.timeouts || 0) + 1; EP.UI.toast('Sin prisa: vuelve a caer'); const it = st.item; const lanes = EP.U.shuffle(LANES).slice(0, it.opts.length);
        st.flakes = it.opts.map((o, i) => ({ opt: o, x: lanes[i], y: 215, wait: i * 1.8, vy: (S().calm ? 34 : 52), c: COLS[i % 4], ph: 0, gone: false, ok: o === it.ans })); this.say();
      }
    },
    draw(ctx) {
      const t = EP.Game.t, m = S().reduceMotion ? 0 : 1; ctx.drawImage(A.get('bg_spell'), 0, 0); EP.Fx.drawSnow(ctx);
      if (st.phase === 'play' || st.phase === 'fb') {
        st.flakes.forEach(f => { if (f.gone || f.wait > 0) return; const ci = COLS.indexOf(f.c); ctx.save(); ctx.translate(f.x + Math.sin(f.ph) * 8 * m, f.y); ctx.globalAlpha = (f.fade ? .35 : 1) * Math.min(1, (f.y - 205) / 40) * (f.y > GROUND + 20 ? Math.max(0, 1 - (f.y - GROUND - 20) / 30) : 1); ctx.rotate(Math.sin(f.ph * .7) * .15 * m); ctx.scale(.95, .95); A.draw(ctx, 'flake', { c: f.c }, 0, 0, {}); ctx.fillStyle = f.c; ctx.font = (f.opt.length > 1 ? '40px' : '48px') + ' Lilita, Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(f.opt, 0, f.opt.length > 1 ? 14 : 17); ctx.restore(); });
        A.draw(ctx, 'baifo', { sack: true }, st.px, 560 + Math.sin(t * 8) * (EP.Input.held.left || EP.Input.held.right ? 2 : 0) * m, { s: 1.15, flip: false });
      } else { A.draw(ctx, 'baifo', { sack: true }, st.px || 640, 560, { s: 1.15 }); A.draw(ctx, 'chispa', { mood: 'happy' }, 1060, 380 + Math.sin(t * 1.4) * 8 * m, { s: 1 }); }
    }
  };
  E._st = () => st; EP.Scenes.spelling = E;
})();
