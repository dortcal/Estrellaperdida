/* Final del juego: la estrella vuelve, llegan los Reyes Magos y el árbol luce los adornos conseguidos */
(function () {
  const { h } = EP.U, A = EP.Art; let st;
  const SLOTS = [[-62, -150], [58, -150], [-95, -70], [0, -90], [95, -70], [-60, 5], [60, 5], [-125, 55], [125, 55], [0, 40]];
  EP.Scenes.win = {
    enter() {
      st = { t: 0 }; const c = EP.State.cur(); if (c && !c.done) EP.State.endSession(); EP.Audio.music('jingle'); EP.Audio.sfx('jingle'); EP.UI.showPause(false); EP.Input.menu = true; EP.Input.set({});
      const d = EP.DATA.chispa;
      EP.UI.add(h('div', { class: 'bubble abs', style: { left: '40px', top: '40px', width: '560px' } }, h('div', { class: 'lilita', style: { fontSize: '40px', color: '#e63946' } }, '¡Feliz Navidad!'), h('div', null, d.victoria + ' ' + d.reyes)),
        h('div', { class: 'abs', style: { left: '40px', bottom: '28px', display: 'flex', gap: '14px' } }, EP.UI.btn('Informe del profesorado', { cls: 'ghost', onclick: () => EP.Game.go('report', { saved: 0 }) }), EP.UI.btn('Volver al inicio ▶', { cls: 'red', def: true, onclick: () => EP.Game.go('title') })));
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
