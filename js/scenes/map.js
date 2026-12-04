/* Mapa de la isla: elegir prueba; con 6 luces se abre la Cumbre del Teide */
(function () {
  const { h } = EP.U, A = EP.Art, D = () => EP.DATA;
  const NODES = [
    { id: 'spell', x: 250, y: 470, name: 'Buzón de las Cartas', sub: 'Lengua · Copos de letras', scene: 'spelling', spr: ['cart', {}, 1.5] },
    { id: 'math', x: 600, y: 520, name: 'Batalla de Nieve', sub: 'Matemáticas', scene: 'math', spr: ['snowman', {}, .62] },
    { id: 'english', x: 1010, y: 540, name: 'Mercadillo del Puerto', sub: 'Inglés · Decorate the tree', scene: 'english', spr: ['ginger', {}, .8] },
    { id: 'final', x: 860, y: 190, name: 'Cumbre del Teide', sub: 'Reto final', scene: 'final', spr: ['gstar', {}, 1.1] }
  ];
  let sel = 0, bx = 250, by = 470, buttons = [];
  const lights = () => EP.State.cur().lights;
  const total = () => EP.State.totalLights();
  EP.Scenes.map = {
    pausable: false,
    enter(p) {
      const cur = EP.State.cur(); if (!cur) { EP.Game.go('title'); return; }
      EP.Audio.music('noche'); EP.Fx.initSnow();
      const root = EP.UI.root(); buttons = [];
      NODES.forEach((n, i) => {
        const locked = n.id === 'final' && total() < 6, L = n.id === 'final' ? (cur.final ? cur.final.lights || 0 : 0) : lights()[n.id];
        const b = h('button', { class: 'abs', 'data-nav': '', 'data-default': i === 0 ? '' : null, 'aria-label': n.name + '. ' + n.sub + (locked ? '. Bloqueado: necesitas 6 luces' : '. ' + L + ' de 3 luces'), style: { left: (n.x - 110) + 'px', top: (n.y - 150) + 'px', width: '220px', height: '260px', background: 'transparent', border: '0', borderRadius: '28px', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: '4px', padding: '0' },
          onclick: () => this.open(i), onfocus: () => { sel = i; EP.Audio.sfx('tick'); }, onpointerenter: () => { sel = i; } },
          h('div', { class: 'pill', style: { flexDirection: 'column', gap: '2px', padding: '6px 16px', fontSize: 'calc(18px*var(--ts))', textAlign: 'center', lineHeight: 1.15, opacity: locked ? .75 : 1 } }, h('b', null, (locked ? '🔒 ' : '') + n.name), h('span', { style: { fontSize: 'calc(13px*var(--ts))', fontWeight: 500, color: '#c9d2ff' } }, n.sub),
            n.id === 'final' && locked ? null : EP.UI.lightsRow(L, 3)));
        buttons.push(b); root.appendChild(b);
      });
      root.appendChild(h('div', { class: 'hud' }, h('div', { class: 'pill' }, 'Luces de la isla ', h('b', { class: 'lilita', style: { fontSize: '26px', color: '#ffd166' } }, total() + ' / 9')), h('div', { class: 'pill', style: { fontSize: 'calc(16px*var(--ts))' } }, 'Código: ' + cur.code)));
      root.appendChild(h('div', { class: 'abs', style: { left: '24px', bottom: '24px', display: 'flex', gap: '12px' } }, EP.UI.btn('Informe', { cls: 'ghost sm', onclick: () => EP.Game.go('report', { live: true }) }), EP.UI.btn('Inicio', { cls: 'ghost sm', onclick: () => EP.Game.go('title') })));
      root.appendChild(h('div', { class: 'abs', style: { right: '24px', bottom: '24px' } }, h('div', { class: 'pill', style: { fontSize: 'calc(16px*var(--ts))', fontWeight: 500 } }, h('span', { class: 'key' }, '◀'), h('span', { class: 'key' }, '▶'), ' elegir · ', h('span', { class: 'key' }, 'ESPACIO'), ' entrar')));
      EP.Input.menu = true; this.say(p);
      setTimeout(() => { const f = buttons[total() >= 6 && !cur.done && !cur.final ? 3 : 0]; f && f.focus(); }, 60);
    },
    say(p) {
      const d = D().chispa, c = EP.State.cur(); const bub = h('div', { class: 'bubble abs', style: { left: '24px', top: '90px', width: '440px', fontSize: 'calc(21px*var(--ts))' } });
      let k = 'mapa1'; if (total() >= 6 && !c.final) k = 'mapa2'; bub.textContent = d[k]; EP.UI.root().appendChild(bub);
      EP.Voice.say('es_' + k, d[k], { sub: false }); setTimeout(() => bub.remove(), 9000);
    },
    open(i) {
      const n = NODES[i]; const c = EP.State.cur();
      if (n.id === 'final' && total() < 6) { EP.Audio.sfx('soft'); EP.Voice.say('es_mapa_bloqueado', D().chispa.mapa_bloqueado); EP.UI.toast('Necesitas 6 luces para subir al Teide'); return; }
      EP.Audio.sfx('whoosh'); EP.Game.go(n.scene);
    },
    update(dt) { const n = NODES[sel]; bx += (n.x - bx) * Math.min(1, dt * 5); by += (n.y - by) * Math.min(1, dt * 5); },
    draw(ctx) {
      const t = EP.Game.t, m = EP.State.S().reduceMotion ? 0 : 1, L = total(); ctx.drawImage(A.get('bg_map'), 0, 0);
      // guirnalda de 9 luces
      for (let i = 0; i < 9; i++) { const x = 70 + i * 135, y = 70 + Math.sin(i * .9) * 14; ctx.strokeStyle = '#2b2b2b'; ctx.globalAlpha = .5; if (i) { ctx.beginPath(); ctx.moveTo(x - 135, 70 + Math.sin((i - 1) * .9) * 14); ctx.quadraticCurveTo(x - 67, 100, x, y); ctx.stroke(); } ctx.globalAlpha = 1; const on = i < L; ctx.fillStyle = on ? '#ffd166' : '#3a4478'; if (on) { ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 18; } ctx.beginPath(); ctx.arc(x, y + 8, 12, 0, 6.3); ctx.fill(); ctx.shadowBlur = 0; }
      A.draw(ctx, 'brumo', {}, 160 + Math.sin(t * .4) * 12 * m, 310, { s: .85, alpha: .9 });
      NODES.forEach((n, i) => {
        const locked = n.id === 'final' && L < 6, s = n.spr[2] * (i === sel ? 1.12 : 1) * (1 + Math.sin(t * 2 + i) * .02 * m);
        if (i === sel) { ctx.fillStyle = 'rgba(255,226,122,.22)'; ctx.beginPath(); ctx.ellipse(n.x, n.y + 30, 100, 24, 0, 0, 6.3); ctx.fill(); }
        A.draw(ctx, n.spr[0], n.spr[1], n.x, n.y - 45, { s, alpha: locked ? .45 : 1 });
      });
      A.draw(ctx, 'baifo', { sack: true }, bx + 112, by - 5 + Math.sin(t * 3) * 3 * m, { s: .62 });
      A.draw(ctx, 'chispa', { mood: 'happy' }, 520, 140 + Math.sin(t * 1.4) * 8 * m, { s: .6 });
      EP.Fx.drawSnow(ctx);
    }
  };
})();
