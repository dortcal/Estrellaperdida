/* Prueba 1 · Lengua · «Copos de letras»: Baifito atrapa en su saco el copo con la letra correcta */
(function () {
  const { h } = EP.U, A = EP.Art, D = () => EP.DATA, S = () => EP.State.S();
  const TOTAL = 10, LANES = [240, 400, 560, 720, 880, 1040], GROUND = 585, SPAWN_Y = 290;
  const COLS = ['#1d6fd1', '#e63946', '#2a9d5c', '#8338ec'];
  const MEAS = document.createElement('canvas').getContext('2d');
  let st;
  /* Parte de la palabra antes y después del hueco ({}), solo con letras: «tu{}ones» → tu / ones */
  const parts = it => { const m = it.text.match(/([\p{L}]*)\{\}([\p{L}]*)/u); return { pre: m ? m[1] : '', suf: m ? m[2] : '' }; };
  const fullWord = it => { const p = parts(it); return (p.pre + it.ans + p.suf).toLowerCase(); };
  /* Elige 10 ítems: reparto por dificultad, sin repetir la misma palabra ni el mismo ítem en una partida */
  function pickItems(cycle) {
    const all = D().spelling[cycle].map((it, i) => ({ idx: i, cat: it[0], d: it[1], text: it[2], ans: it[3], opts: it[4], rule: it[5], rec: it[6] !== false }));
    const by = { 1: [], 2: [], 3: [] }; all.forEach(x => (by[Math.min(3, x.d)] || by[3]).push(x));
    const want = [[1, 3], [2, 4], [3, 3]], out = [], used = new Set(), words = new Set(), seenCat = {};
    const free = x => !used.has(x.idx) && !words.has(fullWord(x));
    const take = x => { out.push(x); used.add(x.idx); words.add(fullWord(x)); seenCat[x.cat] = (seenCat[x.cat] || 0) + 1; };
    want.forEach(([d, n]) => { const pool = EP.U.shuffle(by[d]); pool.sort((a, b) => (seenCat[a.cat] || 0) - (seenCat[b.cat] || 0)); for (const x of pool) { if (out.filter(o => o.d === d).length >= n) break; if (free(x)) take(x); } });
    const rest = EP.U.shuffle(all.filter(free)); while (out.length < TOTAL && rest.length) { const x = rest.pop(); if (free(x)) take(x); }
    return out.sort((a, b) => a.d - b.d || Math.random() - .5).map(x => Object.assign({ attempts: 0, hints: 0, repeats: 0 }, x));
  }
  /* Ancho del hueco según la longitud de la respuesta */
  const gapW = it => Math.max(44, it.ans.length * 26);
  /* Copos: texto grande en una tarjeta clara, con ancho medido para que no se pisen */
  const fontFor = s => (s.length <= 2 ? 52 : s.length <= 4 ? 44 : s.length <= 7 ? 36 : 32) + 'px Lilita, Fredoka, sans-serif';
  function spawn(it, slow) {
    const cyc = EP.State.cur().cycle, base = S().calm ? 26 : [0, 40, 46, 52][cyc] + (it.d - 1) * 4;
    const items = it.opts.map((o, i) => { MEAS.font = fontFor(o); const tw = Math.ceil(MEAS.measureText(o).width); return { opt: o, font: fontFor(o), w: Math.max(96, tw + 36), c: COLS[i % 4], ok: o === it.ans }; });
    const cand = EP.U.shuffle(LANES), placed = [];
    items.forEach(f => { const x = cand.find(x => placed.every(p => Math.abs(p.x - x) >= (p.w + f.w) / 2 + 16)); f.x = EP.Safe.map(x !== undefined ? x : cand[placed.length % cand.length], 240, 1040, f.w / 2); placed.push(f); });
    return items.map((f, i) => ({ opt: f.opt, font: f.font, w: f.w, x: f.x, y: SPAWN_Y, wait: i * (slow ? 2.4 : 1.7), vy: base * (.9 + Math.random() * .2), c: f.c, ph: Math.random() * 6, gone: false, ok: f.ok }));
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
        h('p', { style: { margin: '8px 0' } }, 'Mira la palabra de arriba y lee la frase de la carta. Caen copos con letras: atrapa el que completa bien la palabra.'),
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
      st.dom.card = h('div', { class: 'abs center', style: { top: '74px', width: '860px', background: '#fffaf0', borderRadius: '18px', padding: '12px 26px 14px', color: '#3b2a1a', boxShadow: '0 12px 28px rgba(0,0,0,.45)', border: '4px solid #e9b872', pointerEvents: 'none', zIndex: 3 } },
        st.dom.head = h('div', { style: { font: '600 calc(16px*var(--ts)) Fredoka', color: '#8a5a2b' } }),
        st.dom.word = h('div', { 'aria-live': 'polite', style: { marginTop: '4px', lineHeight: 1.1 } }),
        st.dom.sent = h('div', { 'aria-live': 'polite', style: { font: '500 calc(26px*var(--ts)) Fredoka', marginTop: '6px', lineHeight: 1.25 } }));
      st.dom.pts = h('b', { class: 'lilita', style: { fontSize: '26px', color: '#ffd166' } }, '0'); st.dom.streak = h('span', null);
      root.appendChild(h('div', { class: 'hud' }, h('div', { class: 'pill' }, 'Puntos ', st.dom.pts), h('div', { class: 'pill' }, 'Racha ', st.dom.streak)));
      st.dom.card.style.pointerEvents = 'none'; root.appendChild(st.dom.card);
      st.dom.tools = h('div', { class: 'abs', style: { right: '24px', top: '200px', display: 'flex', flexDirection: 'column', gap: '12px' } },
        EP.UI.btn('🔊 Escuchar', { cls: 'ghost sm', onclick: () => this.say() }), EP.UI.btn('💡 Pista', { cls: 'ghost sm', onclick: () => this.hint() }));
      root.appendChild(st.dom.tools);
      st.dom.calm = S().calm ? h('div', { class: 'abs', style: { left: '16px', top: '200px' } }, h('span', { class: 'chip', style: { background: '#06d6a0', color: '#053b2c' } }, 'Modo tranquilo')) : null; st.dom.calm && root.appendChild(st.dom.calm);
    },
    /* Palabra completa con su hueco (sin revelar la letra hasta responder) */
    wordHTML(it, fill) {
      const p = parts(it), gap = fill ? `<span style="display:inline-block;min-width:${gapW(it)}px;text-align:center;border-bottom:5px solid #06d6a0;color:#06845f">${EP.U.esc(it.ans)}</span>` : `<span style="display:inline-block;width:${gapW(it)}px;border-bottom:5px solid #ff9f1c">&nbsp;</span>`;
      return `<span style="font:600 calc(15px*var(--ts)) Fredoka;color:#8a5a2b;margin-right:10px">PALABRA</span><span style="font-family:Lilita,Fredoka,sans-serif;font-size:calc(40px*var(--ts));color:#3b2a1a">${EP.U.esc(p.pre)}${gap}${EP.U.esc(p.suf)}</span>`;
    },
    /* Frase: solo aparece el hueco; el resto de palabras van completas */
    sentenceHTML(it, fill) {
      const [a, b] = it.text.split('{}'); const gap = fill ? `<span style="display:inline-block;min-width:${gapW(it)}px;text-align:center;border-bottom:5px solid #06d6a0;color:#06845f;font:36px Lilita">${EP.U.esc(it.ans)}</span>` : `<span style="display:inline-block;width:${gapW(it)}px;border-bottom:5px solid #ff9f1c">&nbsp;</span>`;
      return EP.U.esc(a) + gap + EP.U.esc(b);
    },
    next() {
      EP.Voice.stop(); st.fb && st.fb.remove(); st.fb = null;
      if (!st.queue.length) return this.finish();
      const it = st.item = st.queue.shift(); st.phase = 'play'; st.itemT = Date.now();
      st.dom.head.textContent = 'Carta ' + (st.done + 1) + ' de ' + st.total + ' · para los Reyes Magos';
      st.dom.word.innerHTML = this.wordHTML(it, false); st.dom.sent.innerHTML = this.sentenceHTML(it, false);
      st.flakes = spawn(it, S().calm);
      this.say();
    },
    say() { const it = st.item; if (!it) return; it.repeats++; EP.Voice.say(it.rec ? 'es_sp' + EP.State.cur().cycle + '_' + it.idx : 'es_sp_tts', it.text.replace('{}', it.ans), { sub: false }); },
    hint() {
      if (st.phase !== 'play') return; const it = st.item; if (!it) return;
      const alive = st.flakes.filter(f => !f.gone), wrong = alive.filter(f => !f.ok), vis = wrong.filter(f => f.wait <= 0 && f.y > 0).sort((a, b) => b.y - a.y);
      st.streak = 0; it.hints++; this.upd(); EP.Audio.sfx('pop');
      if (alive.length > 2 && (vis[0] || wrong[0])) {
        const f = vis[0] || wrong[0]; f.gone = true; EP.Fx.burst(f.x, f.y, { n: 12 }); EP.Fx.text(f.x, Math.max(f.y, 330), 'No es ésta', '#ffd166'); EP.UI.toast('Pista: se va un copo incorrecto 💡');
      } else {
        this.say(); EP.UI.toast('Pista: escucha otra vez y piensa qué letra falta 🔊', 3200);
      }
    },
    onAction() { if (st.phase === 'fb') this.next(); else if (st.phase === 'play') this.say(); },
    upd() { st.dom.pts.textContent = st.pts; st.dom.streak.innerHTML = st.streak > 1 ? `<b class="lilita" style="font-size:26px;color:#ffd166">×${st.streak}</b>` : '–'; },
    catchFlake(f) {
      const it = st.item; f.gone = true; it.attempts++; const good = f.ok, first = it.attempts === 1 && !it.hints && good;
      st.phase = 'fb'; st.flakes.forEach(x => { if (x !== f && !x.gone) x.fade = true; });
      if (good) {
        st.streak++; st.best = Math.max(st.best, st.streak); const gain = 100 + (it.attempts === 1 ? 10 * Math.min(st.streak, 8) : 0) - it.hints * 30; st.pts += Math.max(20, gain); if (first) st.first++;
        EP.Audio.sfx('good', st.streak); EP.Fx.burst(st.px, GROUND - 30, { n: 26 }); EP.Fx.text(st.px, GROUND - 90, '¡' + EP.U.pick(['Bien', 'Genial', 'Eso es', 'Perfecto']) + '!', '#ffd166');
        st.dom.word.innerHTML = this.wordHTML(it, true); st.dom.sent.innerHTML = this.sentenceHTML(it, true); this.resolve(it, true);
        if (st.streak === 3 || st.streak === 6) EP.Voice.say('es_racha', D().chispa.racha); else if (Math.random() < .6) { const k = 'acierto' + (1 + Math.floor(Math.random() * 4)); EP.Voice.say('es_' + k, D().chispa[k]); }
        this.feedback(true, it); setTimeout(() => { if (st.phase === 'fb' && st.item === it && !st.waiting) this.next(); }, S().calm ? 5200 : 2600);
      } else {
        st.streak = 0; EP.Audio.sfx('soft'); EP.Fx.burst(st.px, GROUND - 30, { n: 10, colors: ['#ff9f1c', '#fff'] });
        st.dom.word.innerHTML = this.wordHTML(it, true); st.dom.sent.innerHTML = this.sentenceHTML(it, true); const final = it.attempts >= 2;
        if (final) this.resolve(it, false); else { st.queue.splice(Math.min(st.queue.length, 2), 0, it); }
        { const k = 'error' + (1 + Math.floor(Math.random() * 3)); EP.Voice.say('es_' + k, D().chispa[k]); }
        this.feedback(false, it); st.waiting = true;
      }
      this.upd();
    },
    resolve(it, ok) {
      st.done++; const ev = { st: 'spell', crit: 'LCL 9.1', id: 'c' + EP.State.cur().cycle + '-' + it.idx, cat: it.cat, q: it.text.replace('{}', it.ans), ans: it.ans, kind: 'ortografia', ok, tries: it.attempts, hints: it.hints, repeats: it.repeats - 1, ms: Date.now() - st.itemT };
      EP.State.record(ev); st.log.push(ev); if (!ok || it.attempts > 1) st.missed.push(it);
    },
    feedback(ok, it) {
      const msg = ok ? [h('b', null, '¡Muy bien! '), it.rule] : [h('b', null, 'Casi. '), 'Aquí va ', h('b', null, '«' + it.ans + '»'), '. ', it.rule];
      const box = h('div', { class: 'fb ' + (ok ? 'ok' : 'no'), role: 'status', style: { left: '380px', top: '300px', width: '520px', zIndex: 4 } }, h('div', null, msg));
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
      st.px += (st.tx - st.px) * Math.min(1, dt * 14); st.px = EP.U.clamp(st.px, EP.Safe.lo(90), EP.Safe.hi(90)); st.tx = EP.U.clamp(st.tx, EP.Safe.lo(90), EP.Safe.hi(90));
      if (st.phase !== 'play') return;
      st.flakes.forEach(f => { if (f.gone || st.phase !== 'play') return; if (f.wait > 0) { f.wait -= dt; return; } f.y += f.vy * dt; f.ph += dt * 2; if (f.y > 520 && f.y < GROUND + 30 && Math.abs(f.x - st.px) < 66) this.catchFlake(f); else if (f.y > GROUND + 50) { f.gone = true; EP.Fx.burst(f.x, GROUND + 50, { n: 6, colors: ['#fff', '#8fd3ff'], g: 100 }); } });
      if (st.phase === 'play' && st.flakes.every(f => f.gone)) { // nada atrapado: la misma frase vuelve a caer sin penalización
        st.item.timeouts = (st.item.timeouts || 0) + 1; EP.UI.toast('Sin prisa: vuelve a caer'); st.flakes = spawn(st.item, S().calm); this.say();
      }
    },
    draw(ctx) {
      const t = EP.Game.t, m = S().reduceMotion ? 0 : 1; ctx.drawImage(A.get('bg_spell'), 0, 0); EP.Fx.drawSnow(ctx);
      if (st.phase === 'play' || st.phase === 'fb') {
        st.flakes.forEach(f => {
          if (f.gone || f.wait > 0) return;
          const w = f.w, hh = 68, r = 20;
          ctx.save(); ctx.translate(f.x + Math.sin(f.ph) * 6 * m, f.y);
          ctx.globalAlpha = (f.fade ? .4 : 1) * (f.y > GROUND + 20 ? Math.max(0, 1 - (f.y - GROUND - 20) / 30) : 1);
          ctx.rotate(Math.sin(f.ph * .7) * .06 * m);
          A.draw(ctx, 'flake', { c: f.c }, 0, 0, {}); // copo de fondo; la etiqueta va encima
          ctx.beginPath(); ctx.moveTo(-w / 2 + r, -hh / 2); ctx.arcTo(w / 2, -hh / 2, w / 2, hh / 2, r); ctx.arcTo(w / 2, hh / 2, -w / 2, hh / 2, r); ctx.arcTo(-w / 2, hh / 2, -w / 2, -hh / 2, r); ctx.arcTo(-w / 2, -hh / 2, w / 2, -hh / 2, r); ctx.closePath();
          ctx.fillStyle = '#fffdf6'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = f.c; ctx.stroke();
          ctx.fillStyle = '#23170b'; ctx.font = f.font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f.opt, 0, 3);
          ctx.restore();
        });
        A.draw(ctx, 'baifo', { sack: true }, st.px, 560 + Math.sin(t * 8) * (EP.Input.held.left || EP.Input.held.right ? 2 : 0) * m, { s: 1.15, flip: false });
      } else { A.draw(ctx, 'baifo', { sack: true }, st.px || 640, 560, { s: 1.15 }); A.draw(ctx, 'chispa', { mood: 'happy' }, 1060, 380 + Math.sin(t * 1.4) * 8 * m, { s: 1 }); }
    }
  };
  E._st = () => st; EP.Scenes.spelling = E;
})();
