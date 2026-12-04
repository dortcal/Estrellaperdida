/* Arranque, bucle de juego y gestor de escenas */
window.EP = window.EP || {}; EP.Scenes = EP.Scenes || {};
EP.Game = (function () {
  const G = { scene: null, name: '', paused: false, ctx: null, last: 0, t: 0 };
  G.go = function (name, p) {
    if (G.scene && G.scene.exit) { try { G.scene.exit(); } catch (e) { console.error(e); } }
    EP.UI.closeModal(true); G.paused = false; EP.Voice.stop(); EP.UI.sub(null); EP.Fx.clear();
    const s = EP.Scenes[name]; if (!s) { console.error('Escena desconocida', name); return; }
    G.scene = s; G.name = name; document.body.classList.toggle('playing', ['spelling', 'math', 'english'].includes(name)); EP.UI.clear(); EP.UI.showPause(!!s.pausable); EP.Input.set({}); EP.Input.menu = true;
    try { s.enter(p || {}); } catch (e) { console.error(e); }
  };
  G.pause = function () {
    if (!G.scene || !G.scene.pausable || G.paused) return; G.paused = true;
    const U = EP.U;
    EP.UI.modal(U.h('div', null, U.h('h2', null, 'Pausa'), U.h('div', { style: { display: 'flex', flexDirection: 'column', gap: '16px' } },
      EP.UI.btn('Seguir jugando', { def: true, onclick: () => EP.UI.closeModal() }),
      EP.UI.btn('Opciones', { cls: 'ghost', onclick: () => EP.UI.settings() }),
      EP.UI.btn('Salir al mapa', { cls: 'ghost', onclick: () => { G.paused = false; EP.UI.closeModal(true); G.scene.abort ? G.scene.abort() : G.go('map'); } }))), { onclose: () => { G.paused = false; } });
  };
  function loop(ts) {
    const dt = Math.min(.05, (ts - G.last) / 1000 || 0); G.last = ts; G.t += dt;
    const s = G.scene, ctx = G.ctx;
    if (s) {
      if (!G.paused && !document.hidden) { try { s.update && s.update(dt); } catch (e) { console.error(e); } EP.Fx.update(dt); }
      const q = EP.UI.quality ? EP.UI.quality() : 1; ctx.setTransform(q, 0, 0, q, 0, 0); ctx.clearRect(0, 0, 1280, 720); try { s.draw && s.draw(ctx); } catch (e) { console.error(e); } EP.Fx.draw(ctx); ctx.setTransform(1, 0, 0, 1, 0, 0); if (EP.UI.drawFill) EP.UI.drawFill();
    }
    requestAnimationFrame(loop);
  }
  G.start = async function () {
    EP.State.applySettings(); EP.UI.init(); EP.Input.bindCanvas(document.getElementById('cv'));
    G.ctx = document.getElementById('cv').getContext('2d'); EP.Fx.initSnow();
    try { await Promise.race([EP.Art.preload(), EP.U.sleep(6000)]); if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, EP.U.sleep(1500)]); } catch (e) { console.error(e); }
    document.getElementById('loading').classList.add('off'); setTimeout(() => document.getElementById('loading').remove(), 600);
    G.go('title'); requestAnimationFrame(loop);
  };
  addEventListener('DOMContentLoaded', () => G.start());
  window.addEventListener('error', e => console.error('Error global:', e.message));
  return G;
})();
