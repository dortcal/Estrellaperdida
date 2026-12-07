/* Prueba 2 · Matemáticas · «Batalla de nieve»: lanza la bola de nieve al muñeco con el resultado correcto */
(function () {
  const { h } = EP.U, A = EP.Art, D = () => EP.DATA, S = () => EP.State.S();
  const LANES = [250, 490, 790, 1030], LANES3 = [300, 640, 980], BASE_Y = 478, SHOOT_Y = 628;
  let st;
  // Partida: 10 ítems del banco (data/math.js), sin enunciados repetidos y con al menos 3 problemas (MAT 2.2)
  function makeItems(cycle) {
    return D().mathSession(cycle).map(x => Object.assign({ attempts: 0, hints: 0, repeats: 0, off: new Set() }, x));
  }
  // Texto para la voz: los símbolos se leen como palabras
  function speak(t) {
    return t.replace(/\?\s*=\s*(\d+)/, 'cuánto falta para llegar a $1').replace(/\s*=\s*\?/, ' es igual a').replace(/\?$/, '')
      .replace(/×/g, ' por ').replace(/÷/g, ' entre ').replace(/−/g, ' menos ').replace(/\+/g, ' más ').replace(/€/g, ' euros').replace(/%/g, ' por ciento');
  }
  const E = {
    pausable: true,
    enter() {
      st = { phase: 'intro', px: 640, tx: 640, streak: 0, best: 0, pts: 0, done: 0, first: 0, missed: [], queue: [], item: null, ball: null, men: [], t0: 0 };
      EP.Audio.music('noche'); this.intro();
    },
    intro() {
      const root = EP.UI.root(), d = D().chispa;
      root.appendChild(h('div', { class: 'bubble abs', style: { left: '60px', top: '90px', width: '560px' } }, h('div', { class: 'chip', style: { background: '#ffd166', color: '#4a1d00', marginBottom: '6px' } }, 'Prueba 2 · Matemáticas'), h('div', null, d.mates_intro)));
      root.appendChild(h('div', { class: 'panel abs', style: { left: '660px', top: '110px', width: '560px', fontSize: 'calc(21px*var(--ts))', lineHeight: 1.4 } },
        h('div', { class: 'lilita', style: { fontSize: '34px', color: '#ffd166' } }, 'Batalla de nieve'),
        h('p', { style: { margin: '8px 0' } }, 'Resuelve la operación o el problema. Cada muñeco lleva un resultado en su cartel: ¡lanza la bola al correcto!'),
        h('p', { style: { margin: '8px 0' } }, h('span', { class: 'key' }, '◀'), ' ', h('span', { class: 'key' }, '▶'), ' apuntar · ', h('span', { class: 'key' }, 'ESPACIO'), ' lanzar · ', h('span', { class: 'key' }, 'H'), ' pista'),
        h('p', { style: { margin: '8px 0' } }, 'Con el dedo o el ratón: toca un muñeco para lanzarle la bola.')));
      root.appendChild(h('div', { class: 'abs center', style: { top: '520px' } }, EP.UI.btn('¡A JUGAR!', { cls: 'red', def: true, style: { fontSize: '40px', minWidth: '360px' }, onclick: () => this.begin() })));
      EP.Voice.say('es_mates_intro', d.mates_intro);
    },
    begin() {
      EP.Voice.stop(); EP.UI.sub(null); EP.UI.clear(); const cur = EP.State.cur(); st.run = EP.State.startRun('math'); st.queue = makeItems(cur.cycle); st.total = st.queue.length; st.t0 = Date.now();
      EP.Audio.music('jingle'); this.hud(); EP.Input.menu = false;
      EP.Input.set({ action: () => this.onAction(), pause: () => EP.Game.pause(), pointerdown: p => this.tap(p), pointerup: p => this.release(p) });
      this.keyH = e => { if ((e.key === 'h' || e.key === 'H') && st.phase === 'play') this.hint(); }; addEventListener('keydown', this.keyH);
      this.next();
    },
    hud() {
      const root = EP.UI.root(); st.dom = {};
      st.dom.pts = h('b', { class: 'lilita', style: { fontSize: '26px', color: '#ffd166' } }, '0'); st.dom.streak = h('span', null, '–'); st.dom.prog = h('b', { class: 'lilita', style: { fontSize: '24px', color: '#ffd166' } }, '0 / ' + st.total);
      root.appendChild(h('div', { class: 'hud' }, h('div', { class: 'pill' }, 'Muñecos ', st.dom.prog), h('div', { class: 'pill' }, 'Puntos ', st.dom.pts), h('div', { class: 'pill' }, 'Racha ', st.dom.streak), S().calm ? h('div', { class: 'chip', style: { background: '#06d6a0', color: '#053b2c' } }, 'Modo tranquilo') : null));
      st.dom.card = h('div', { class: 'abs center', style: { top: '82px', minWidth: '520px', maxWidth: '900px', textAlign: 'center', pointerEvents: 'none' } },
        st.dom.lab = h('div', { style: { font: '600 calc(16px*var(--ts)) Fredoka', color: '#ffd166', letterSpacing: '3px' } }, '¡ACIERTA AL MUÑECO QUE TIENE EL RESULTADO!'),
        st.dom.q = h('div', { 'aria-live': 'polite', style: { display: 'inline-block', marginTop: '6px', background: '#fffdf5', color: '#1b2550', borderRadius: '22px', padding: '6px 34px', boxShadow: '0 8px 0 #c9cff0,0 16px 30px rgba(0,0,0,.4)', lineHeight: 1.2 } }));
      // Apoyo visual (objetos y leyenda) para el 1.er ciclo y, cuando el ítem lo trae, para cualquier ciclo
      st.dom.vis = h('div', { 'aria-hidden': 'true', style: { fontSize: 'calc(34px*var(--ts))', lineHeight: 1.25, letterSpacing: '2px' } });
      st.dom.leg = h('div', { style: { fontSize: 'calc(17px*var(--ts))', fontWeight: 600, marginTop: '4px' } });
      st.dom.vb = h('div', { style: { display: 'none', marginTop: '10px', background: '#fffdf5', color: '#1b2550', borderRadius: '18px', padding: '8px 18px', boxShadow: '0 6px 0 #c9cff0', maxWidth: '860px' } }, st.dom.vis, st.dom.leg);
      st.dom.card.appendChild(st.dom.vb);
      root.appendChild(st.dom.card);
      root.appendChild(h('div', { class: 'abs', style: { right: '24px', top: '200px', display: 'flex', flexDirection: 'column', gap: '12px' } }, EP.UI.btn('🔊 Leer', { cls: 'ghost sm', onclick: () => this.say() }), EP.UI.btn('💡 Pista', { cls: 'ghost sm', onclick: () => this.hint() })));
      st.dom.hint = h('div', { class: 'bubble abs', style: { left: '24px', bottom: '150px', width: '380px', fontSize: 'calc(19px*var(--ts))', display: 'none' }, role: 'status' }); root.appendChild(st.dom.hint);
    },
    next() {
      EP.Voice.stop(); st.fb && st.fb.remove(); st.fb = null; st.dom.hint.style.display = 'none'; st.waiting = false;
      if (!st.queue.length) return this.finish();
      const it = st.item = st.queue.shift(); st.phase = 'play'; st.itemT = Date.now(); st.ball = null;
      const long = it.text.length > 30; st.dom.q.innerHTML = ''; st.dom.q.style.font = (long ? '600 calc(26px*var(--ts))' : '64px') + ' ' + (long ? 'Fredoka' : 'Lilita'); st.dom.q.style.maxWidth = '860px'; st.dom.q.textContent = it.text;
      st.dom.vis.textContent = it.visual || ''; st.dom.leg.textContent = it.legend || ''; st.dom.vb.style.display = it.visual ? 'block' : 'none';
      const opts = EP.U.shuffle(it.options), L = opts.length === 3 ? LANES3 : LANES; st.men = opts.map((o, i) => ({ x: EP.Safe.map(L[i], 250, 1030, 70), o, off: false, hit: 0, ph: Math.random() * 6, ok: o.v === it.answer, pop: 0 }));
      // 1.er ciclo: cada enunciado se lee en voz alta al empezar
      if (EP.State.cur().cycle === 1) this.say(true);
    },
    say(auto) { const it = st.item; if (!it) return; it.repeats++; EP.Voice.say('es_dyn', speak(it.text), { sub: false }); },
    hint() {
      if (st.phase !== 'play') return; const it = st.item; it.hints++; st.streak = 0; this.upd();
      st.dom.hint.style.display = 'block'; st.dom.hint.innerHTML = '<span class="chip" style="background:#8fd3ff;color:#0b2a55">Pista</span> ' + EP.U.esc(it.hint); EP.Audio.sfx('pop');
    },
    tap(p) {
      if (st.phase !== 'play') return; const k = st.men.findIndex(m => Math.abs(p.x - (m.x + 25)) < 120 && p.y > 300 && p.y < 560 && !m.off);
      if (k >= 0) { st.tx = st.men[k].x; st.px = st.tx; this.throw(); } else { st.tx = p.x; st.tapX = p.x; }
    },
    release(p) { // toque corto en zona libre = lanzar (sustituye al botón de acción en pantalla)
      const x0 = st.tapX; st.tapX = null;
      if (x0 == null || st.phase !== 'play' || Math.abs(p.x - x0) > 24) return;
      st.px = st.tx = p.x; this.throw();
    },
    onAction() { if (st.phase === 'fb') this.next(); else if (st.phase === 'play') this.throw(); },
    target() { let best = null, bd = 1e9; st.men.forEach(m => { const d = Math.abs(m.x - st.px); if (d < bd && !m.off) { bd = d; best = m; } }); return bd < 130 ? best : null; },
    throw() {
      if (st.phase !== 'play' || st.ball) return; const m = this.target(); EP.Audio.sfx('throw');
      st.ball = { x: st.px + 28, y: SHOOT_Y - 70, t: 0, m, tx: m ? (m.sx != null ? m.sx : m.x) : st.px + 28 };
    },
    land() {
      const b = st.ball, m = b.m, it = st.item; st.ball = null; if (!m) { EP.Audio.sfx('miss'); EP.Fx.burst(b.x, 420, { n: 8, colors: ['#fff'] }); return; }
      it.attempts++; EP.Audio.sfx('hit'); EP.Fx.burst(m.x, 430, { n: 18, colors: ['#fff', '#cfd8ff'] });
      if (m.ok) {
        const first = it.attempts === 1 && !it.hints; m.pop = 1; st.phase = 'fb'; st.streak++; st.best = Math.max(st.best, st.streak); st.pts += Math.max(20, 100 + (it.attempts === 1 ? 10 * Math.min(st.streak, 8) : 0) - it.hints * 30 - (it.attempts - 1) * 25); if (first) st.first++;
        EP.Audio.sfx('good', st.streak); EP.Fx.burst(m.x, 430, { n: 30 }); EP.Fx.text(m.x, 360, '¡' + EP.U.pick(['Bien', 'Genial', 'Eso es', 'Perfecto']) + '!', '#ffd166'); this.resolve(it, true);
        if (st.streak === 3 || st.streak === 6) EP.Voice.say('es_racha', D().chispa.racha); else if (Math.random() < .5) { const k = 'acierto' + (1 + Math.floor(Math.random() * 4)); EP.Voice.say('es_' + k, D().chispa[k]); }
        this.feedback(true, it); setTimeout(() => { if (st.phase === 'fb' && st.item === it && !st.waiting) this.next(); }, S().calm ? 5200 : (EP.State.cur().cycle === 1 ? 4200 : 2400));
      } else {
        m.off = true; m.hit = 1; st.streak = 0; EP.Audio.sfx('soft');
        const left = st.men.filter(x => !x.off).length; const final = it.attempts >= 3 || left <= 1;
        if (final) { st.phase = 'fb'; st.waiting = true; this.resolve(it, false); st.men.forEach(x => { if (x.ok) x.hl = true; }); this.feedback(false, it, true); }
        else {
          st.dom.hint.style.display = 'block'; st.dom.hint.innerHTML = '<span class="chip" style="background:#ffb703;color:#4a1d00">Casi</span> ' + EP.U.esc(it.attempts === 1 ? it.hint : it.rule + ' Inténtalo otra vez.'); it.hints += 0;
          const k = 'error' + (1 + Math.floor(Math.random() * 3)); EP.Voice.say('es_' + k, D().chispa[k]);
        }
      }
      this.upd();
    },
    resolve(it, ok) {
      st.done++; const ev = { st: 'math', crit: 'MAT 2.2', id: it.id, cat: it.kind + '·' + it.d, q: it.text, kind: it.kind, ok, tries: it.attempts, hints: it.hints, repeats: it.repeats, ms: Date.now() - st.itemT };
      EP.State.record(ev); if (!ok || it.attempts > 1 || it.hints) st.missed.push(it); st.dom.prog.textContent = st.done + ' / ' + st.total;
    },
    feedback(ok, it, fin) {
      const ans = it.options.find(o => o.v === it.answer).label;
      const msg = ok ? [h('b', null, '¡Muy bien! '), it.rule] : [h('b', null, 'El resultado era ' + ans + '. '), it.rule];
      const box = h('div', { class: 'fb ' + (ok ? 'ok' : 'no'), role: 'status', style: { left: '24px', bottom: '150px', width: '400px', zIndex: 4 } }, h('div', null, msg));
      if (!ok) { box.appendChild(h('div', { style: { marginTop: '10px' } }, EP.UI.btn('Seguir ▶', { cls: 'sm green', def: true, onclick: () => { this.next(); } }))); setTimeout(() => { const b = box.querySelector('button'); b && b.focus && b.focus({ preventScroll: true }); }, 20); }
      st.dom.hint.style.display = 'none'; st.fb = box; EP.UI.root().appendChild(box);
    },
    upd() { st.dom.pts.textContent = st.pts; st.dom.streak.innerHTML = st.streak > 1 ? `<b class="lilita" style="font-size:26px;color:#ffd166">×${st.streak}</b>` : '–'; },
    finish() {
      st.phase = 'end'; EP.Audio.music('noche'); EP.UI.clear(); EP.UI.showPause(false); removeEventListener('keydown', this.keyH); EP.Input.menu = true; EP.Input.set({});
      const first = st.first, n = st.total, lights = first >= 8 ? 3 : first >= 5 ? 2 : 1;
      EP.State.endRun('math', { lights, first, n, pts: st.pts, best: st.best, ms: Date.now() - st.t0, ornaments: ['ball-blue'] });
      EP.Audio.sfx('light'); EP.Fx.confetti(60); EP.Voice.say('es_luz' + lights, D().chispa['luz' + lights]);
      const miss = [...new Map(st.missed.map(m => [m.rule, m])).values()].slice(0, 3);
      EP.Video.then('fase_mates', () => EP.UI.add(h('div', { class: 'panel abs center', style: { top: '50px', width: '860px', textAlign: 'center' } },
        h('div', { class: 'lilita', style: { fontSize: '56px', color: '#ffd166' } }, '¡Prueba superada!'), h('div', { style: { display: 'flex', justifyContent: 'center', margin: '8px 0' }, html: Array.from({ length: 3 }, (_, i) => EP.UI.bulb(i < lights).replace('width="26" height="32"', 'width="74" height="92"')).join('') }),
        h('div', { style: { fontSize: 'calc(24px*var(--ts))', fontWeight: 600 } }, `${first} de ${n} muñecos a la primera · mejor racha ×${st.best} · ${st.pts} puntos`),
        miss.length ? h('div', { style: { textAlign: 'left', margin: '14px 0 0', fontSize: 'calc(19px*var(--ts))', lineHeight: 1.35 } }, h('b', { style: { color: '#ffd166' } }, 'Para recordar:'), h('ul', { style: { margin: '6px 0 0 20px', padding: 0 } }, miss.map(m => h('li', null, m.rule)))) : h('div', { style: { marginTop: '12px', fontSize: 'calc(20px*var(--ts))' } }, '¡Todos los resultados a la primera!'),
        h('div', { style: { display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '18px' } }, EP.UI.btn('Mejorar luces ↻', { cls: 'ghost', onclick: () => EP.Game.go('math') }), EP.UI.btn('Volver al mapa ▶', { cls: 'red', def: true, onclick: () => EP.Game.go('map') })))));
    },
    abort() { removeEventListener('keydown', this.keyH); EP.Game.go('map'); },
    exit() { removeEventListener('keydown', this.keyH); },
    update(dt) {
      if (!st || !['play', 'fb'].includes(st.phase)) return; const I = EP.Input, sp = 620;
      if (I.held.left) { st.px -= sp * dt; st.tx = st.px; } if (I.held.right) { st.px += sp * dt; st.tx = st.px; }
      st.px += (st.tx - st.px) * Math.min(1, dt * 14); st.px = EP.U.clamp(st.px, EP.Safe.lo(90), EP.Safe.hi(90)); st.tx = EP.U.clamp(st.tx, EP.Safe.lo(90), EP.Safe.hi(90));
      st.men.forEach(m => { m.ph += dt * 1.6; if (m.hit > 0) m.hit = Math.max(0, m.hit - dt * .8); if (m.pop > 0) m.pop += dt; });
      if (st.ball) { const b = st.ball; b.t += dt / .32; b.y = EP.U.lerp(SHOOT_Y - 70, 440, Math.min(1, b.t)) - Math.sin(Math.min(1, b.t) * Math.PI) * 40; b.x = EP.U.lerp(st.px + 28, b.tx, Math.min(1, b.t)); if (b.t >= 1) this.land(); }
    },
    draw(ctx) {
      const t = EP.Game.t, m0 = S().reduceMotion ? 0 : 1; ctx.drawImage(A.get('bg_math'), 0, 0); EP.Fx.drawSnow(ctx);
      if (!st) return; const play = ['play', 'fb'].includes(st.phase);
      if (play) {
        const tgt = st.phase === 'play' ? this.target() : null;
        st.men.forEach(m => {
          const sway = S().calm || !m0 ? 0 : Math.sin(m.ph) * 34 * (EP.State.cur().cycle > 1 ? 1 : .6), mx = m.x + sway; m.sx = mx; const bob = Math.sin(m.ph * 2) * 3 * m0, pop = m.pop ? Math.sin(Math.min(1, m.pop * 3) * Math.PI) * 30 : 0;
          ctx.save(); ctx.globalAlpha = m.off ? .4 : 1; A.draw(ctx, 'snowman', { oops: m.hit > 0 || m.off ? 1 : 0 }, mx, BASE_Y + bob - pop, { s: .95 });
          A.draw(ctx, 'plank', { hl: m === tgt || m.hl }, mx + 74, BASE_Y - 88 + bob - pop, { s: 1 });
          const lab = m.o.label, fs = lab.length <= 4 ? 44 : lab.length <= 7 ? 34 : lab.length <= 10 ? 26 : 20; ctx.fillStyle = '#fff8e7'; ctx.font = fs + 'px Lilita, Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(lab, mx + 74, BASE_Y - 88 + bob - pop + fs * .32 - 3); ctx.restore();
          if (m.off) { ctx.strokeStyle = '#e63946'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mx + 36, BASE_Y - 118); ctx.lineTo(mx + 112, BASE_Y - 58); ctx.moveTo(mx + 112, BASE_Y - 118); ctx.lineTo(mx + 36, BASE_Y - 58); ctx.stroke(); }
        });
        if (st.phase === 'play' && tgt) { ctx.strokeStyle = 'rgba(255,209,102,.8)'; ctx.setLineDash([4, 14]); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(st.px + 28, SHOOT_Y - 80); ctx.lineTo(tgt.sx != null ? tgt.sx : tgt.x, BASE_Y + 20); ctx.stroke(); ctx.setLineDash([]); }
        if (st.ball) { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#cfd8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(st.ball.x, st.ball.y, 17 - st.ball.t * 5, 0, 6.3); ctx.fill(); ctx.stroke(); }
      }
      A.draw(ctx, 'baifo', { sack: false }, st.px || 640, SHOOT_Y - 20 + Math.sin(t * 6) * ((EP.Input.held.left || EP.Input.held.right) ? 2 : 0) * m0, { s: 1.05 });
      if (play && !st.ball) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(st.px + 30, SHOOT_Y - 62, 15, 0, 6.3); ctx.fill(); }
    }
  };
  E._st = () => st; EP.Scenes.math = E;
})();
