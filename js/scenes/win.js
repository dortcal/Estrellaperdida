/* Final del juego: la estrella vuelve, llegan los Reyes Magos y el árbol luce los adornos conseguidos */
(function () {
  const { h } = EP.U, A = EP.Art; let st;
  const SLOTS = [[-62, -150], [58, -150], [-95, -70], [0, -90], [95, -70], [-60, 5], [60, 5], [-125, 55], [125, 55], [0, 40]];
  /* Calificación por luces conseguidas (0–9): S=9, A=8, B=7, C=6, D=5, E=resto */
  function gradeOf(n) {
    if (n >= 9) return { letter: 'S', color: '#ffd166' };
    if (n === 8) return { letter: 'A', color: '#7ee787' };
    if (n === 7) return { letter: 'B', color: '#79c0ff' };
    if (n === 6) return { letter: 'C', color: '#d2a8ff' };
    if (n === 5) return { letter: 'D', color: '#ffa657' };
    return { letter: 'E', color: '#ff7b72' };
  }
  /* Frases graciosas por calificación; no se repite la última mostrada */
  const PHRASES = {
    S: ['¡Los Reyes Magos te piden el puesto de ayudante!', 'Ni los duendes del taller lo habrían hecho mejor.', 'Tu estrella brilla más que el Teide en Nochebuena.', '¡Hasta el camello ha aplaudido!'],
    A: ['Casi perfecto: solo te faltó una lucecita para el árbol.', 'Eres de los que no se rinden ante un copo de nieve.', 'Tu trineo va muy rápido, ¡ojo a no pasarte de frenada!'],
    B: ['Buen trabajo, ¡el turrón ya te lo has ganado!', 'Muy bien. Las lucecitas se encienden mejor con cada partida.', 'Has salvado media Navidad. ¡La otra mitad te espera!'],
    C: ['¡Vas por buen camino, como el pastor que sigue la estrella!', 'Aprobado con sonrisa. Los camellos también se equivocan.', 'Un poco más de práctica y el buzón se llenará de cartas perfectas.'],
    D: ['Los Reyes Magos se han perdido un poquito, pero vuelven a intentarlo.', 'Hoy las luces han hecho la siesta. ¡Mañana se despiertan!', 'Cada intento te acerca a la cumbre del Teide.'],
    E: ['¡Ánimo! Hasta la estrella tardó en encontrar el camino.', 'El mejor truco: volver a jugar. ¡Los duendes te esperan!', 'Esta vez no brillaste mucho, pero la próxima sí.']
  };
  let lastPhrase = null;
  function pickPhrase(letter) {
    const list = PHRASES[letter].filter(p => p !== lastPhrase), p = list[Math.floor(Math.random() * list.length)];
    lastPhrase = p; return p;
  }
  EP.Scenes.win = {
    enter() {
      st = { t: 0 }; const c = EP.State.cur(); if (c && !c.done) EP.State.endSession(); EP.Audio.music('jingle'); EP.Audio.sfx('jingle'); EP.UI.showPause(false); EP.Input.menu = true; EP.Input.set({});
      const d = EP.DATA.chispa;
      EP.UI.add(h('div', { class: 'bubble abs', style: { left: '40px', top: '40px', width: '560px' } }, h('div', { class: 'lilita', style: { fontSize: '40px', color: '#e63946' } }, '¡Feliz Navidad!'), h('div', null, d.victoria + ' ' + d.reyes)),
        h('div', { class: 'abs', style: { left: '40px', bottom: '28px', display: 'flex', gap: '14px' } }, EP.UI.btn('Informe del profesorado', { cls: 'ghost', onclick: () => EP.Game.go('report', { saved: 0 }) }), EP.UI.btn('Volver al inicio ▶', { cls: 'red', def: true, onclick: () => EP.Game.go('title') })));
      const lights = Math.min(9, EP.State.totalLights ? EP.State.totalLights() : 0), g = gradeOf(lights), phrase = pickPhrase(g.letter);
      EP.UI.add(h('div', { class: 'bubble abs', style: { right: '40px', top: '120px', width: '330px', textAlign: 'center' } },
        h('div', { style: { fontSize: '18px', fontWeight: 600 } }, 'Puntuación final'),
        h('div', { class: 'lilita', style: { fontSize: '96px', lineHeight: 1, color: g.color } }, g.letter),
        h('div', { style: { fontSize: '22px', fontWeight: 600 } }, lights + ' / 9 luces'),
        h('div', { style: { marginTop: '10px', fontSize: '19px', fontStyle: 'italic' } }, '«' + phrase + '»')));
      EP.Fx.confetti(90); setTimeout(() => EP.Fx.confetti(60), 1800);
      EP.Voice.say('es_victoria', d.victoria).then(() => EP.Voice.say('es_reyes', d.reyes));
    },
    exit() { EP.Voice.stop(); },
    update(dt) { st.t += dt; },
    draw(ctx) {
      const t = st.t, c = EP.State.cur(), m0 = EP.State.S().reduceMotion ? 0 : 1; ctx.drawImage(A.get('bg_win'), 0, 0); EP.Fx.drawSnow(ctx);
      const k = Math.min(1, t / 2.5), e = k * k * (3 - 2 * k);
      A.draw(ctx, 'gstar', {}, 640, EP.U.lerp(-60, 170, e), { s: 2.2 + Math.sin(t * 3) * .1 * m0, rot: Math.sin(t) * .05 * m0 });
      const rx = ((t * 55) % 1500) - 200; A.draw(ctx, 'reyes', {}, rx, 505, { s: .85 });
      const tx = 1020, ty = 560; A.draw(ctx, 'tree', {}, tx, ty, { s: .9 }); A.draw(ctx, 'gstar', {}, tx, ty - 330 * .9 - 2, { s: .9 });
      ((c && c.ornaments) || []).forEach((o, i) => { const [obj, col] = o.split('-'); const s = SLOTS[i % SLOTS.length]; try { A.draw(ctx, 'o_' + obj, { c: col }, tx + s[0], ty + s[1] - 20, { s: .6 }); } catch (e) {} });
    }
  };
})();
