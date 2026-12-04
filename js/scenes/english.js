/* Prueba 3 · Inglés · «Decorate the tree»: Ginger dice qué adorno colgar (y dónde); Chispa lo recoge de la cinta y lo cuelga */
(function () {
  const { h } = EP.U, A = EP.Art, D = () => EP.DATA, S = () => EP.State.S(), M = () => EP.DATA.enMeta;
  const BELT_X0 = 170, BELT_X1 = 1110, BELT_P = 7 * 190, BELT_Y = 650, TREE = { x: 520, y: 575 }, SPOTS = {
    left: { x: 415, y: 440, lab: 'left branch' }, top: { x: 520, y: 300, lab: 'top of the tree' }, under: { x: 520, y: 596, lab: 'under the tree' }, right: { x: 625, y: 440, lab: 'right branch' }, snowman: { x: 800, y: 585, lab: 'next to the snowman' } };
  const ORDER = ['left', 'top', 'under', 'right', 'snowman'];
  let st;
  /* Ítems usados recientemente por ciclo (localStorage, separado de la partida). Evita repetir frases entre partidas. */
  const RECENT_KEY = 'estrellaperdida.en.recent';
  function recentAll() { try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || {}; } catch (e) { return {}; } }
  function recentIds(cycle) { return recentAll()[cycle] || []; }
  function saveRecent(cycle, ids) { try { const o = recentAll(); o[cycle] = ids; localStorage.setItem(RECENT_KEY, JSON.stringify(o)); } catch (e) { /* sin almacenamiento: se reparte al azar */ } }
  function belt(target) {
    const { OBJECTS, COLORS } = M(); const set = [target]; const key = o => o.obj + '|' + o.color; const used = new Set([key(target)]);
    const add = o => { if (!used.has(key(o))) { used.add(key(o)); set.push(o); } };
    EP.U.shuffle(COLORS.filter(c => c !== target.color)).slice(0, 2).forEach(c => add({ obj: target.obj, color: c }));
    EP.U.shuffle(OBJECTS.filter(o => o !== target.obj)).slice(0, 2).forEach(o => add({ obj: o, color: target.color }));
    let g = 0; while (set.length < 7 && g++ < 30) add({ obj: EP.U.pick(OBJECTS), color: EP.U.pick(COLORS) });
    return EP.U.shuffle(set).map((o, i) => Object.assign({ x: BELT_X0 + 40 + i * 190, sx: BELT_X0 + 40 + i * 190, ok: key(o) === key(target) }, o));
  }
  const nameOf = o => o.color + ' ' + M().OBJ_NAME[o.obj];
  const E = {
    pausable: true,
    enter() {
      st = { phase: 'intro', cx: 640, tx: 640, hung: [], done: 0, first: 0, best: 0, streak: 0, pts: 0, steps: [], held: null, spot: 0, item: null, step: 0, missed: [], belt: [], t0: 0, anim: null };
      EP.Audio.music('noche'); this.intro();
    },
    intro() {
      const root = EP.UI.root(), d = D().chispa;
      root.appendChild(h('div', { class: 'bubble abs', style: { left: '60px', top: '90px', width: '560px' } }, h('div', { class: 'chip', style: { background: '#ffd166', color: '#4a1d00', marginBottom: '6px' } }, 'Prueba 3 · Inglés'), h('div', null, d.ingles_intro)));
      root.appendChild(h('div', { class: 'panel abs', style: { left: '660px', top: '110px', width: '560px', fontSize: 'calc(21px*var(--ts))', lineHeight: 1.4 } },
        h('div', { class: 'lilita', style: { fontSize: '34px', color: '#ffd166' } }, 'Decorate the tree'),
        h('p', { style: { margin: '8px 0' } }, 'Ginger te dice en inglés qué adorno colgar' + (EP.State.cur().cycle > 1 ? ' y dónde' : '') + '. Escucha, recoge el adorno de la cinta y cuélgalo.'),
        h('p', { style: { margin: '8px 0' } }, h('span', { class: 'key' }, '◀'), ' ', h('span', { class: 'key' }, '▶'), ' mover · ', h('span', { class: 'key' }, 'ESPACIO'), ' coger / colgar · ', h('span', { class: 'key' }, 'R'), ' repetir'),
        h('p', { style: { margin: '8px 0' } }, 'Puedes repetir la frase o escucharla despacio las veces que quieras.')));
      root.appendChild(h('div', { class: 'abs center', style: { top: '520px' } }, EP.UI.btn('¡A JUGAR!', { cls: 'red', def: true, style: { fontSize: '40px', minWidth: '360px' }, onclick: () => this.begin() })));
      EP.Voice.say('es_ingles_intro', d.ingles_intro);
    },
    begin() {
      EP.Voice.stop(); EP.UI.sub(null); EP.UI.clear(); const cur = EP.State.cur(); st.run = EP.State.startRun('english'); st.t0 = Date.now();
      const n = cur.cycle === 3 ? 8 : 10, bank = D().english[cur.cycle], rec = recentIds(cur.cycle);
      /* Primero los ítems que no salieron en las últimas partidas; solo se repiten cuando el banco se agota */
      const picked = EP.U.shuffle(bank.filter(x => !rec.includes(x.id))).concat(EP.U.shuffle(bank.filter(x => rec.includes(x.id)))).slice(0, n);
      saveRecent(cur.cycle, picked.map(x => x.id).concat(rec).filter((id, i, a) => a.indexOf(id) === i).slice(0, bank.length - n));
      st.queue = picked.map(x => Object.assign({ attempts: 0 }, x)); st.total = st.queue.length;
      EP.Audio.music('deseo'); this.hud(); EP.Input.menu = false;
      EP.Input.set({ action: () => this.onAction(), pause: () => EP.Game.pause(), pointerdown: p => this.tap(p), left: () => { if (st.phase === 'place') this.moveSpot(-1); }, right: () => { if (st.phase === 'place') this.moveSpot(1); } });
      this.keyR = e => { if ((e.key === 'r' || e.key === 'R') && ['pick', 'place'].includes(st.phase)) this.repeat(false); }; addEventListener('keydown', this.keyR);
      this.next();
    },
    hud() {
      const root = EP.UI.root(); st.dom = {};
      st.dom.prog = h('b', { class: 'lilita', style: { fontSize: '24px', color: '#ffd166' } }, '0 / ' + st.total); st.dom.pts = h('b', { class: 'lilita', style: { fontSize: '26px', color: '#ffd166' } }, '0'); st.dom.step = h('span', { class: 'chip', style: { background: '#8fd3ff', color: '#0b2a55', display: 'none' } });
      root.appendChild(h('div', { class: 'hud' }, h('div', { class: 'pill' }, 'Adornos ', st.dom.prog), h('div', { class: 'pill' }, 'Puntos ', st.dom.pts), st.dom.step, S().calm ? h('div', { class: 'chip', style: { background: '#06d6a0', color: '#053b2c' } }, 'Modo tranquilo') : null));
      st.dom.bub = h('div', { class: 'bubble abs', style: { left: '30px', top: '104px', width: '430px', display: 'flex', gap: '12px', alignItems: 'center', fontSize: 'calc(26px*var(--ts))' }, 'aria-live': 'polite' });
      root.appendChild(st.dom.bub);
      root.appendChild(h('div', { class: 'abs', style: { right: '24px', top: '96px', display: 'flex', flexDirection: 'column', gap: '12px' } },
        EP.UI.btn('↻ REPEAT', { cls: 'red sm', onclick: () => this.repeat(false) }), EP.UI.btn('🐢 Slowly', { cls: 'ghost sm', onclick: () => this.repeat(true) }),
        EP.UI.btn('CC Subtítulos', { cls: 'ghost sm', onclick: () => { EP.State.set('subtitles', !S().subtitles); this.setBub(); } })));
      st.dom.msg = h('div', { class: 'abs center', style: { top: '82px', pointerEvents: 'none', width: '500px', textAlign: 'center' } }); root.appendChild(st.dom.msg);
    },
    setBub() {
      const it = st.item; if (!it) return; st.dom.bub.innerHTML = '';
      st.dom.bub.appendChild(h('span', { style: { flex: 'none', width: '46px', height: '46px', borderRadius: '50%', background: '#ffd166', display: 'grid', placeItems: 'center' }, html: EP.UI.ICON.ear }));
      st.dom.bub.appendChild(h('span', null, S().subtitles ? it.say : '🎧 Listen…')); st.dom.bub.setAttribute('aria-label', S().subtitles ? it.say : 'Escucha la instrucción');
    },
    next() {
      EP.Voice.stop(); if (!st.queue.length) return this.finish();
      st.item = st.queue.shift(); st.step = 0; st.itemT = Date.now(); st.rep = 0; st.slow = 0; st.subsOn = S().subtitles; st.stepRes = []; this.setBub(); this.startStep(true);
    },
    startStep(first) {
      const it = st.item, step = it.steps[st.step]; st.cur = { obj: step.obj, color: step.color, place: step.place }; st.wrong = 0; st.hint = 0; st.held = null; st.phase = 'pick'; st.stepT = Date.now(); st.msg = '';
      st.belt = belt(st.cur); st.dom.msg.innerHTML = ''; st.dom.step.style.display = it.steps.length > 1 ? 'inline-block' : 'none'; st.dom.step.textContent = 'Paso ' + (st.step + 1) + ' de ' + it.steps.length;
      if (first) this.speak(false);
    },
    speak(slow) { const it = st.item; EP.Voice.say('en_' + it.id, it.say, { lang: 'en', slow, sub: false }); },
    repeat(slow) { if (!['pick', 'place'].includes(st.phase)) return; st.rep++; if (slow) st.slow++; EP.Audio.sfx('click'); this.speak(slow); },
    tap(p) {
      if (st.phase === 'pick') { const o = st.belt.find(o => Math.abs(p.x - o.sx) < 62 && p.y > 580 && o.sx > BELT_X0 - 20 && o.sx < BELT_X1 + 20); if (o) { st.tx = o.sx; st.cx = o.sx; this.grab(); } else st.tx = p.x; }
      else if (st.phase === 'place') { const k = ORDER.findIndex(n => this.spots().includes(n) && Math.hypot(p.x - SPOTS[n].x, p.y - SPOTS[n].y) < 70); if (k >= 0) { st.spot = this.spots().indexOf(ORDER[k]); this.put(); } }
    },
    spots() { return EP.State.cur().cycle === 1 ? [] : ORDER; },
    moveSpot(d) { const n = this.spots().length; st.spot = (st.spot + d + n) % n; EP.Audio.sfx('tick'); },
    onAction() { if (st.phase === 'pick') this.grab(); else if (st.phase === 'place') this.put(); },
    grab() {
      const o = st.belt.filter(o => !o.gone && o.sx > BELT_X0 - 30 && o.sx < BELT_X1 + 30).sort((a, b) => Math.abs(a.sx - st.cx) - Math.abs(b.sx - st.cx))[0];
      if (!o || Math.abs(o.sx - st.cx) > 64) { EP.Audio.sfx('miss'); return; }
      EP.Audio.sfx('grab'); const good = o.ok; st.picked = o; o.gone = true;
      if (!good) { this.wrongBeat('pick', o); return; }
      st.held = { obj: o.obj, color: o.color }; st.pickOk = true;
      if (EP.State.cur().cycle === 1) { st.phase = 'anim'; this.hangAt(null); } else { st.phase = 'place'; st.spot = 0; EP.Fx.text(640, 150, 'Now… where?', '#8fd3ff', 30); }
    },
    put() {
      const sp = this.spots()[st.spot]; if (!sp) return; const good = sp === st.cur.place;
      if (!good) { this.wrongBeat('place', sp); return; } st.phase = 'anim'; this.hangAt(sp);
    },
    wrongBeat(kind, what) {
      st.wrong++; st.streak = 0; EP.Audio.sfx('soft'); const g = D().ginger;
      EP.Voice.say(st.wrong === 1 ? 'en_oops' : 'en_tryagain', st.wrong === 1 ? g.oops : g.tryagain, { lang: 'en', sub: false }).then(() => { if (st.phase !== 'anim') setTimeout(() => this.speak(st.wrong >= 1), 200); });
      let msg;
      if (kind === 'pick') { const o = what; const bad = [o.obj !== st.cur.obj ? 'el adorno' : null, o.color !== st.cur.color ? 'el color' : null].filter(Boolean).join(' y '); msg = 'Casi. Revisa ' + bad + '. Escucha otra vez.'; setTimeout(() => { what.gone = false; }, 900); st.held = null; st.phase = 'pick'; }
      else { msg = 'Casi. Era «' + SPOTS[st.cur.place].lab + '» (' + M().PLACE_ES[st.cur.place] + ').'; }
      if (st.wrong >= 2) { st.hint = 1; }
      st.lastWrong = kind; st.dom.msg.innerHTML = ''; st.dom.msg.appendChild(h('div', { class: 'fb no', style: { position: 'relative', display: 'inline-block', maxWidth: '480px' } }, msg)); EP.Fx.burst(kind === 'pick' ? what.sx : SPOTS[what].x, kind === 'pick' ? 620 : SPOTS[what].y, { n: 10, colors: ['#ff9f1c', '#fff'] });
      if (st.wrong >= 3) { /* se muestra la solución y se avanza */ st.phase = 'anim'; st.solve = true; setTimeout(() => { st.held = { obj: st.cur.obj, color: st.cur.color }; this.hangAt(st.cur.place && EP.State.cur().cycle > 1 ? st.cur.place : null, true); }, 1200); }
    },
    hangAt(spot, forced) {
      const ok = !forced, first = ok && st.wrong === 0; const sp = spot ? SPOTS[spot] : { x: 440 + st.hung.length * 22 % 160, y: 380 + (st.hung.length * 37) % 120 };
      const n = st.hung.filter(x => x.spot === spot).length; const tx = sp.x + (n % 3) * 26 - 26 * (spot === 'under' || spot === 'snowman' ? 0 : 0), ty = sp.y + Math.floor(n / 3) * 24;
      st.anim = { t: 0, fx: st.cx, fy: 585, tx: tx, ty: ty, held: st.held, spot, ok, first, forced };
    },
    afterHang() {
      const a = st.anim; st.anim = null; st.hung.push({ obj: a.held.obj, color: a.held.color, x: a.tx, y: a.ty, spot: a.spot }); EP.Audio.sfx('hang'); EP.Fx.burst(a.tx, a.ty, { n: 22, up: 120 });
      const cur = EP.State.cur(), it = st.item, g = D().ginger; const ev = { st: 'english', crit: 'LE 1.1', id: it.id + (it.steps.length > 1 ? '.' + (st.step + 1) : ''), q: it.say, cat: cur.cycle === 1 ? 'objeto+color' : 'objeto+color+lugar', kind: 'comprension-oral', ok: a.ok, tries: st.wrong + 1, hints: st.hint, repeats: st.rep, slow: st.slow, subs: st.subsOn ? 1 : 0, ms: Date.now() - st.stepT };
      EP.State.record(ev); st.rep = 0; st.slow = 0; if (a.first) { st.first++; st.streak++; st.best = Math.max(st.best, st.streak); st.pts += 100 + 10 * Math.min(st.streak, 8); EP.Fx.text(a.tx, a.ty - 50, EP.U.pick(['Great!', 'Yes!', 'Wow!', 'Well done!']), '#ffd166'); } else if (a.ok) { st.pts += 50; EP.Fx.text(a.tx, a.ty - 50, 'Good!', '#ffd166'); } else { st.missed.push(it); EP.Fx.text(a.tx, a.ty - 50, 'Next time!', '#fff'); }
      if (a.ok) { const k = EP.U.pick(['great', 'yes', 'wow']); EP.Voice.say('en_' + k, g[k], { lang: 'en', sub: false }); }
      st.dom.pts.textContent = st.pts; st.dom.msg.innerHTML = '';
      if (st.step + 1 < it.steps.length) { st.step++; st.phase = 'wait'; setTimeout(() => this.startStep(false), 900); }
      else { st.done++; st.dom.prog.textContent = st.done + ' / ' + st.total; st.phase = 'wait'; setTimeout(() => this.next(), 1300); }
    },
    finish() {
      st.phase = 'end'; EP.Audio.music('noche'); EP.UI.clear(); EP.UI.showPause(false); removeEventListener('keydown', this.keyR); EP.Input.menu = true; EP.Input.set({});
      const first = st.first, n = EP.State.cur().log.filter(e => e.st === 'english' && e.run === st.run).length, ratio = n ? first / n : 0, lights = ratio >= .8 ? 3 : ratio >= .5 ? 2 : 1;
      EP.State.endRun('english', { lights, first, n, pts: st.pts, best: st.best, ms: Date.now() - st.t0, ornaments: ['candy-green'] });
      EP.Audio.sfx('light'); EP.Fx.confetti(60); EP.Voice.say('es_luz' + lights, D().chispa['luz' + lights]);
      const miss = [...new Map(st.missed.map(m => [m.say, m])).values()].slice(0, 3);
      EP.Video.then('fase_ingles', () => EP.UI.add(h('div', { class: 'panel abs center', style: { top: '50px', width: '860px', textAlign: 'center' } },
        h('div', { class: 'lilita', style: { fontSize: '56px', color: '#ffd166' } }, '¡Prueba superada!'), h('div', { style: { display: 'flex', justifyContent: 'center', margin: '8px 0' }, html: Array.from({ length: 3 }, (_, i) => EP.UI.bulb(i < lights).replace('width="26" height="32"', 'width="74" height="92"')).join('') }),
        h('div', { style: { fontSize: 'calc(24px*var(--ts))', fontWeight: 600 } }, `${first} de ${n} adornos a la primera · ${st.pts} puntos`),
        miss.length ? h('div', { style: { textAlign: 'left', margin: '14px 0 0', fontSize: 'calc(19px*var(--ts))', lineHeight: 1.35 } }, h('b', { style: { color: '#ffd166' } }, 'Para repasar:'), h('ul', { style: { margin: '6px 0 0 20px', padding: 0 } }, miss.map(m => h('li', null, m.say)))) : h('div', { style: { marginTop: '12px', fontSize: 'calc(20px*var(--ts))' } }, 'Great listening!'),
        h('div', { style: { display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '18px' } }, EP.UI.btn('Mejorar luces ↻', { cls: 'ghost', onclick: () => EP.Game.go('english') }), EP.UI.btn('Volver al mapa ▶', { cls: 'red', def: true, onclick: () => EP.Game.go('map') })))));
    },
    abort() { removeEventListener('keydown', this.keyR); EP.Game.go('map'); },
    exit() { removeEventListener('keydown', this.keyR); },
    update(dt) {
      if (!st) return; const I = EP.Input, calm = S().calm, cyc = EP.State.cur() ? EP.State.cur().cycle : 2;
      if (['pick', 'place', 'anim', 'wait'].includes(st.phase) || st.phase === 'intro') {
        if (st.phase === 'pick' || st.phase === 'place') { if (st.phase === 'pick') { if (I.held.left) { st.cx -= 520 * dt; st.tx = st.cx; } if (I.held.right) { st.cx += 520 * dt; st.tx = st.cx; } } st.cx += (st.tx - st.cx) * Math.min(1, dt * 12); st.cx = EP.U.clamp(st.cx, BELT_X0 + 20, BELT_X1 - 20); st.tx = EP.U.clamp(st.tx, BELT_X0 + 20, BELT_X1 - 20); }
        const v = (calm ? 30 : [0, 42, 56, 70][cyc]) * dt; st.belt.forEach(o => { if (st.phase === 'pick' || st.phase === 'place') o.x -= v; if (o.x < BELT_X0 - 70) { o.x += BELT_P; o.gone = false; } o.sx = o.x; });
      }
      if (st.anim) { const a = st.anim; a.t += dt / .7; if (a.t >= 1) this.afterHang(); }
    },
    draw(ctx) {
      const t = EP.Game.t, m0 = S().reduceMotion ? 0 : 1; ctx.drawImage(A.get('bg_english'), 0, 0); EP.Fx.drawSnow(ctx);
      A.draw(ctx, 'snowman', {}, 905, 500, { s: .72 }); A.draw(ctx, 'tree', {}, TREE.x, TREE.y, { s: .95 }); A.draw(ctx, 'gstar', {}, TREE.x, TREE.y - 330 * .95 - 4, { s: 1 + Math.sin(t * 3) * .05 * m0 });
      A.draw(ctx, 'ginger', {}, 160, 520 + Math.sin(t * 2) * 3 * m0, { s: 1.15 });
      if (!st) return; (st.hung || []).forEach(o => A.draw(ctx, 'o_' + o.obj, { c: o.color }, o.x, o.y, { s: .62 }));
      const cyc = EP.State.cur() ? EP.State.cur().cycle : 2, play = ['pick', 'place', 'anim', 'wait'].includes(st.phase);
      if (!play) { A.draw(ctx, 'chispa', { mood: 'happy' }, st.cx || 640, 585, { s: .8 }); return; }
      // cinta transportadora
      ctx.save(); ctx.beginPath(); ctx.rect(BELT_X0, BELT_Y - 60, BELT_X1 - BELT_X0, 130); ctx.clip(); ctx.fillStyle = '#3a2a18'; ctx.fillRect(BELT_X0, BELT_Y + 40, BELT_X1 - BELT_X0, 14); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(BELT_X0, BELT_Y - 50, BELT_X1 - BELT_X0, 98); for (let x = BELT_X0 - ((t * 60) % 40); x < BELT_X1; x += 40) { ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(x, BELT_Y + 40, 18, 14); }
      st.belt.forEach(o => { if (o.gone) return; const pulse = st.hint && o.ok && st.phase === 'pick' ? 1 + Math.sin(t * 8) * .12 : 1; A.draw(ctx, 'o_' + o.obj, { c: o.color }, o.sx, BELT_Y - 4, { s: 1.0 * pulse }); if (S().subtitles) { ctx.font = '600 15px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.7)'; const lab = nameOf(o); ctx.strokeText(lab, o.sx, BELT_Y + 40); ctx.fillText(lab, o.sx, BELT_Y + 40); } }); ctx.restore();
      // puntos de colgado
      if (st.phase === 'place') { this.spots().forEach((n, i) => { const sp = SPOTS[n], on = i === st.spot, hint = st.hint && n === st.cur.place; ctx.strokeStyle = on ? '#ffd166' : 'rgba(255,255,255,.7)'; ctx.lineWidth = on ? 6 : 3; ctx.setLineDash(on ? [] : [6, 8]); ctx.beginPath(); ctx.arc(sp.x, sp.y, 38 + (on || hint ? Math.sin(t * 6) * 4 : 0), 0, 6.3); ctx.stroke(); ctx.setLineDash([]); if (on || S().subtitles) { ctx.font = '600 16px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.fillStyle = on ? '#ffd166' : '#fff'; const yy = sp.y + (n === 'top' ? -50 : 62); ctx.strokeText(sp.lab, sp.x, yy); ctx.fillText(sp.lab, sp.x, yy); } }); }
      // Chispa lleva el adorno
      let cx = st.cx, cy = 560 + Math.sin(t * 3) * 4 * m0; const a = st.anim;
      if (a) { const k = Math.min(1, a.t), e = k * k * (3 - 2 * k); cx = EP.U.lerp(a.fx, a.tx, e); cy = EP.U.lerp(560, a.ty - 50, e) - Math.sin(k * Math.PI) * 80; A.draw(ctx, 'o_' + a.held.obj, { c: a.held.color }, cx, cy + 55, { s: EP.U.lerp(1, .62, e) }); }
      else if (st.held) { const sp = st.phase === 'place' ? SPOTS[this.spots()[st.spot]] : null; if (sp) { cx = EP.U.lerp(st.cx, sp.x, .0); } A.draw(ctx, 'o_' + st.held.obj, { c: st.held.color }, cx, cy + 58, { s: 1 }); }
      A.draw(ctx, 'chispa', { mood: 'happy' }, cx, cy, { s: .72 });
      if (st.phase === 'pick') { ctx.strokeStyle = 'rgba(255,209,102,.7)'; ctx.lineWidth = 4; ctx.setLineDash([4, 10]); ctx.beginPath(); ctx.moveTo(cx, cy + 40); ctx.lineTo(cx, BELT_Y - 56); ctx.stroke(); ctx.setLineDash([]); }
    }
  };
  E._st = () => st; EP.Scenes.english = E;
})();
