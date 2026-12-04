/* Reto final · Cumbre del Teide: tres retos (operación, carta con faltas, instrucción en inglés) para devolver la luz a la estrella */
(function () {
  const { h } = EP.U, A = EP.Art, D = () => EP.DATA, ST = () => EP.State;
  let st;
  const lastLetter = {}; // última carta usada por ciclo, para no repetirla seguida
  const rec = (crit, id, cat, kind, ok, tries, extra) => ST().record(Object.assign({ st: 'final', crit, id, cat, kind, ok, tries, hints: 0, repeats: 0, ms: Date.now() - st.t0 }, extra || {}));
  const card = (w) => h('div', { class: 'panel abs', style: { left: ((1280 - w) / 2) + 'px', top: '150px', width: w + 'px', textAlign: 'center', fontSize: 'calc(24px*var(--ts))', lineHeight: 1.4 } });
  const E = {
    pausable: true,
    enter() {
      st = { n: 0, solved: 0, first: 0, t0: Date.now(), glow: 0, target: 0 }; EP.Audio.music('deseo');
      EP.State.startRun('final'); EP.Input.menu = true; EP.Input.set({ pause: () => EP.Game.pause() });
      const root = EP.UI.root(), t = D().chispa.final_intro;
      root.appendChild(h('div', { class: 'bubble abs', style: { left: '340px', top: '120px', width: '600px', textAlign: 'center' } }, h('div', { class: 'chip', style: { background: '#ffd166', color: '#4a1d00', marginBottom: '6px' } }, 'Reto final'), h('div', null, t)));
      root.appendChild(h('div', { class: 'abs center', style: { top: '420px' } }, EP.UI.btn('¡SUBIR AL TEIDE!', { cls: 'red', def: true, style: { fontSize: '36px' }, onclick: () => this.step() })));
      EP.Voice.say('es_final_intro', t);
    },
    step() {
      EP.Voice.stop(); EP.UI.sub(null); EP.UI.clear(); EP.UI.showPause(true); st.t0 = Date.now();
      const k = st.n++; if (k === 0) this.math(); else if (k === 1) this.letter(); else if (k === 2) this.english(); else this.finish();
    },
    head(i, title) {
      const root = EP.UI.root();
      root.appendChild(h('div', { class: 'hud' }, h('div', { class: 'pill' }, 'Reto ', h('b', { class: 'lilita', style: { color: '#ffd166' } }, i + ' / 3')), h('div', { class: 'pill' }, title)));
    },
    solved(first) { st.solved++; if (first) st.first++; st.target = st.solved / 3; EP.Audio.sfx('star'); EP.Fx.confetti(40); setTimeout(() => this.step(), 1700); },
    /* ---------- Reto 1: elegir la operación ---------- */
    math() {
      this.head(1, 'La operación correcta'); const cyc = ST().cur().cycle, q = D().mathFinal(cyc), root = EP.UI.root(); let tries = 0, done = false;
      const c = card(900); c.appendChild(h('div', { class: 'lilita', style: { fontSize: '30px', color: '#ffd166' } }, 'Brumo propone un problema'));
      c.appendChild(h('p', { style: { margin: '10px 0 16px' } }, q.text)); const fb = h('div', { style: { minHeight: '56px', margin: '12px 0 0', fontWeight: 600 }, 'aria-live': 'polite' });
      const row = h('div', { style: { display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' } });
      const order = EP.U.shuffle(q.ops.map((o, i) => i)); const btns = {};
      order.forEach(i => { btns[i] = EP.UI.btn(q.ops[i], { cls: 'ghost', style: { fontSize: '30px', minWidth: '210px' }, onclick: () => {
        if (done) return; tries++;
        if (i === q.correct) { done = true; btns[i].classList.add('ok'); fb.innerHTML = ''; fb.appendChild(h('div', { class: 'fb ok', style: { position: 'relative', display: 'inline-block' } }, `¡Eso es! ${q.why} Resultado: ${q.answer}.`)); EP.Voice.say('es_acierto3', D().chispa.acierto3, { sub: false });
          rec('MAT 2.1', 'fin-mat-' + cyc, 'elegir-operacion', 'estrategia', true, tries); this.solved(tries === 1); }
        else { btns[i].disabled = true; btns[i].style.opacity = .45; EP.Audio.sfx('soft'); fb.innerHTML = ''; fb.appendChild(h('div', { class: 'fb no', style: { position: 'relative', display: 'inline-block' } }, tries === 1 ? 'Casi. Relee el problema: ¿se juntan, se quitan, se repiten grupos iguales o se reparte?' : 'Pista: ' + q.why));
          if (tries >= 3) { done = true; fb.innerHTML = ''; fb.appendChild(h('div', { class: 'fb no', style: { position: 'relative', display: 'inline-block' } }, `La operación era ${q.ops[q.correct]}. ${q.why} Resultado: ${q.answer}.`)); rec('MAT 2.1', 'fin-mat-' + cyc, 'elegir-operacion', 'estrategia', false, tries); this.solved(false); } } } }); row.appendChild(btns[i]); });
      c.appendChild(row); c.appendChild(fb); root.appendChild(c);
      root.appendChild(h('div', { class: 'abs', style: { right: '24px', top: '96px' } }, EP.UI.btn('🔊 Leer', { cls: 'ghost sm', onclick: () => EP.Voice.say('es_dyn', q.text, { sub: false }) })));
      if (cyc === 1) EP.Voice.say('es_dyn', q.text, { sub: false });
    },
    /* ---------- Reto 2: la carta con faltas ---------- */
    letter() {
      this.head(2, 'La carta con faltas'); const cyc = ST().cur().cycle, root = EP.UI.root();
      /* Carta al azar; no vuelve a salir la misma que la última vez en este ciclo */
      const pool = D().letters[cyc]; let k = Math.floor(Math.random() * pool.length); if (pool.length > 1 && k === lastLetter[cyc]) k = (k + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length; lastLetter[cyc] = k; const src = pool[k];
      /* Tokens: palabras (clicables), signos (texto) y espacios; [[mal|bien|otra]] es una palabra con falta */
      const words = [], seq = [];
      (src.match(/\[\[.+?\]\]|[\p{L}\p{N}]+(?:['’][\p{L}]+)?|\s+|[^\p{L}\p{N}\s]/gu) || []).forEach(s => {
        const m = s.match(/^\[\[(.+?)\|(.+?)(?:\|(.+?))?\]\]$/);
        if (m) { const w = { t: m[1], good: m[2], alt: m[3] || m[1], err: m[1] !== m[2] }; words.push(w); seq.push({ w }); }
        else if (/[\p{L}\p{N}]/u.test(s)) { const w = { t: s, err: false }; words.push(w); seq.push({ w }); }
        else seq.push({ s: /\s/.test(s) ? ' ' : s });
      });
      let found = 0, falseAl = 0; const faults = words.filter(w => w.err), need = faults.length;
      const c = card(1000); c.style.top = '96px'; c.appendChild(h('div', { class: 'lilita', style: { fontSize: '28px', color: '#ffd166' } }, 'Encuentra las ' + need + ' faltas de ortografía'));
      const paper = h('div', { style: { background: '#fff8e6', color: '#3b2a14', borderRadius: '14px', padding: '16px 22px', margin: '10px 0', textAlign: 'left', fontSize: 'calc(23px*var(--ts))', lineHeight: 1.7, boxShadow: 'inset 0 0 0 3px #e7cf9c' } });
      const info = h('div', { style: { minHeight: '40px', fontWeight: 600 }, 'aria-live': 'polite' }, 'Toca una palabra que creas mal escrita.'); const pick = h('div', { style: { minHeight: '60px', display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' } });
      words.forEach(w => { const sp = h('button', { class: 'wd', type: 'button', style: { all: 'unset', cursor: 'pointer', padding: '0 2px', borderRadius: '6px', margin: '0' }, tabindex: 0 }, w.t); w.el = sp; sp.onmouseenter = () => { if (!w.fixed) sp.style.background = '#ffe9a8'; }; sp.onmouseleave = () => { if (!w.fixed) sp.style.background = ''; };
        sp.onclick = () => { if (w.fixed || st.busy) return; pick.innerHTML = '';
          if (!w.err) { falseAl++; EP.Audio.sfx('soft'); info.textContent = '«' + w.t.replace(/[.,;:!?¡¿]/g, '') + '» está bien escrita. Sigue buscando.'; return; }
          let tr = 0; st.busy = true; info.textContent = '¿Cómo se escribe bien?'; const opts = EP.U.shuffle([w.good, w.t, w.alt].filter((v, i, a) => a.indexOf(v) === i));
          opts.forEach(o => { const b = EP.UI.btn(o, { cls: 'ghost', style: { fontSize: '26px' }, onclick: () => { tr++;
            if (o === w.good) { w.fixed = true; w.ok = true; sp.textContent = w.good; sp.style.background = '#b8f0c8'; sp.style.fontWeight = 700; pick.innerHTML = ''; st.busy = false; found++; EP.Audio.sfx('good'); info.textContent = '¡Corregida!';
              rec('LCL 5.1', 'fin-carta-' + cyc + '-' + found, 'detectar-falta', 'revision', true, tr, { fa: falseAl }); if (found === need) { fin(); } }
            else { b.disabled = true; b.style.opacity = .45; EP.Audio.sfx('soft'); info.textContent = 'Casi. Fíjate en la regla y prueba otra vez.'; if (tr >= 2 && opts.length - tr === 1) { /* queda una */ } } } }); pick.appendChild(b); }); }; });
      seq.forEach(k => paper.appendChild(k.w ? k.w.el : document.createTextNode(k.s)));
      const fin = () => { st.busy = false; this.solved(falseAl === 0); info.textContent = '¡La carta está lista para los Reyes Magos!'; };
      c.appendChild(paper); c.appendChild(info); c.appendChild(pick);
      c.appendChild(h('div', { style: { textAlign: 'right', marginTop: '6px' } }, EP.UI.btn('🔊 Leer carta', { cls: 'ghost sm', onclick: () => EP.Voice.say('es_dyn', seq.map(k => k.w ? k.w.t : k.s).join(''), { sub: false }) })));
      root.appendChild(c);
    },
    /* ---------- Reto 3: instrucción en inglés ---------- */
    english() {
      this.head(3, 'Listen!'); const cyc = ST().cur().cycle, root = EP.UI.root(), it = D().englishFinal(cyc, Math.floor(Math.random() * 20)), M = D().enMeta; let si = 0, tries = 0, rep = 0, first = true;
      const c = card(940); c.style.top = '110px'; const title = h('div', { class: 'lilita', style: { fontSize: '30px', color: '#ffd166' } }, 'Ginger says…'); const sub = h('div', { style: { minHeight: '40px', fontSize: 'calc(22px*var(--ts))', margin: '8px 0' } }); const row = h('div', { style: { display: 'flex', gap: '14px', justifyContent: 'center', margin: '10px 0' } }); const fb = h('div', { style: { minHeight: '48px', fontWeight: 600 }, 'aria-live': 'polite' });
      c.append(title, sub, row, fb); root.appendChild(c);
      const say = (slow) => { rep++; EP.Voice.say('en_' + it.id + (slow ? '_slow' : ''), it.say, { lang: 'en', slow, sub: false }); };
      root.appendChild(h('div', { class: 'abs', style: { right: '24px', top: '96px', display: 'flex', flexDirection: 'column', gap: '12px' } }, EP.UI.btn('↻ REPEAT', { cls: 'red sm', onclick: () => say(false) }), EP.UI.btn('🐢 Slowly', { cls: 'ghost sm', onclick: () => say(true) })));
      const show = () => { const tgt = it.steps[si]; row.innerHTML = ''; fb.innerHTML = ''; tries = 0; first = true; sub.textContent = ST().S().subtitles ? it.say : '🎧 Listen and choose';
        const set = [tgt]; const key = o => o.obj + '|' + o.color; EP.U.shuffle(M.COLORS.filter(x => x !== tgt.color)).slice(0, 1).forEach(x => set.push({ obj: tgt.obj, color: x })); EP.U.shuffle(M.OBJECTS.filter(x => x !== tgt.obj)).slice(0, 1).forEach(x => set.push({ obj: x, color: tgt.color })); set.push({ obj: EP.U.pick(M.OBJECTS.filter(x => x !== tgt.obj)), color: EP.U.pick(M.COLORS.filter(x => x !== tgt.color)) });
        EP.U.shuffle(set).forEach(o => { const cv = h('canvas', { width: 110, height: 110 }); const x = cv.getContext('2d'); A.draw(x, 'o_' + o.obj, { c: o.color }, 55, 58, { s: 1.0 }); const b = h('button', { class: 'btn ghost', style: { padding: '8px', minWidth: '130px' }, 'aria-label': o.color + ' ' + M.OBJ_NAME[o.obj], type: 'button' }, cv, ST().S().subtitles ? h('div', { style: { fontSize: '15px' } }, o.color + ' ' + M.OBJ_NAME[o.obj]) : null);
          b.onclick = () => { tries++; if (key(o) === key(tgt)) { b.classList.add('ok'); EP.Audio.sfx('good'); rec('LE 1.1', it.id + '.f' + (si + 1), 'objeto+color', 'comprension-oral', true, tries, { repeats: rep }); rep = 0; fb.innerHTML = ''; fb.appendChild(h('div', { class: 'fb ok', style: { position: 'relative', display: 'inline-block' } }, 'Great!')); if (tries > 1) first = false; si++; if (si < it.steps.length) setTimeout(() => { show(); setTimeout(() => say(false), 400); }, 900); else this.solved(first && tries === 1); }
            else { b.disabled = true; b.style.opacity = .4; EP.Audio.sfx('soft'); first = false; fb.innerHTML = ''; fb.appendChild(h('div', { class: 'fb no', style: { position: 'relative', display: 'inline-block' } }, 'Oops! Listen again.')); EP.Voice.say('en_oops', D().ginger.oops, { lang: 'en', sub: false }); if (tries >= 3) { rec('LE 1.1', it.id + '.f' + (si + 1), 'objeto+color', 'comprension-oral', false, tries, { repeats: rep }); rep = 0; si++; if (si < it.steps.length) setTimeout(() => { show(); }, 900); else this.solved(false); } } }; row.appendChild(b); }); };
      show(); setTimeout(() => say(false), 500);
    },
    finish() {
      const lights = st.first >= 3 ? 3 : st.first === 2 ? 2 : 1; ST().cur().final = { lights, first: st.first, solved: st.solved }; ST().endRun('final', { lights, first: st.first, n: 3, ms: Date.now() - st.t0, ornaments: ['star-yellow'] }); EP.Video.then('final', () => EP.Game.go('win'));
    },
    abort() { EP.Game.go('map'); }, exit() { EP.Voice.stop(); },
    update(dt) { if (!st) return; st.glow += (st.target - st.glow) * Math.min(1, dt * 2); },
    draw(ctx) {
      const t = EP.Game.t, m0 = ST().S().reduceMotion ? 0 : 1; ctx.drawImage(A.get('bg_final'), 0, 0); EP.Fx.drawSnow(ctx); if (!st) return;
      const k = 1.25 - st.glow * .85; if (st.glow < .98) { ctx.globalAlpha = Math.max(0, 1 - st.glow * 1.05); A.draw(ctx, 'brumo', {}, 1040 + st.glow * 200, 150 + Math.sin(t * 1.5) * 8 * m0, { s: k }); ctx.globalAlpha = 1; }
      ctx.globalAlpha = .25 + st.glow * .75; A.draw(ctx, 'gstar', {}, 1060, 330 + Math.sin(t * 2) * 5 * m0, { s: 1 + st.glow * .8 }); ctx.globalAlpha = 1;
      A.draw(ctx, 'chispa', { mood: st.glow > .6 ? 'happy' : 'happy' }, 150, 610 + Math.sin(t * 3) * 4 * m0, { s: .8 });
    }
  };
  E._st = () => st; EP.Scenes.final = E;
})();
