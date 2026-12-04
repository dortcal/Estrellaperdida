/* Efectos: partículas, nieve ambiente, textos flotantes */
window.EP = window.EP || {};
EP.Fx = (function () {
  const P = [], T = []; let snow = [];
  const rm = () => EP.State.S().reduceMotion;
  function burst(x, y, o) {
    o = o || {}; const n = rm() ? Math.ceil((o.n || 20) / 4) : (o.n || 20), cols = o.colors || ['#ffd166', '#fff', '#ff6b6b', '#8fd3ff'];
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = (o.speed || 240) * (.3 + Math.random()); P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (o.up || 60), life: 0, max: (o.life || .9) * (.6 + Math.random() * .6), r: (o.r || 5) * (.5 + Math.random()), c: cols[i % cols.length], g: o.g == null ? 520 : o.g, shape: o.shape || 'c' }); }
  }
  function confetti(n) { const cols = ['#ffd166', '#ef476f', '#06d6a0', '#8fd3ff', '#fff', '#8338ec']; for (let i = 0; i < (rm() ? 10 : n || 80); i++) P.push({ x: Math.random() * 1280, y: -20 - Math.random() * 200, vx: (Math.random() - .5) * 120, vy: 80 + Math.random() * 200, life: 0, max: 6, r: 6 + Math.random() * 6, c: cols[i % 6], g: 30, shape: 'r' }); }
  function text(x, y, s, c, size) { T.push({ x, y, s, c: c || '#fff', life: 0, max: 1.1, size: size || 34 }); }
  function initSnow() { snow = []; const n = rm() ? 0 : 60; for (let i = 0; i < n; i++) snow.push({ x: Math.random() * 1280, y: Math.random() * 720, r: Math.random() * 2.6 + .8, v: 18 + Math.random() * 40, w: Math.random() * 6 }); }
  function update(dt) {
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.life += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.life > p.max || p.y > 760) P.splice(i, 1); }
    for (let i = T.length - 1; i >= 0; i--) { const t = T[i]; t.life += dt; t.y -= 40 * dt; if (t.life > t.max) T.splice(i, 1); }
    snow.forEach(s => { s.y += s.v * dt; s.w += dt; s.x += Math.sin(s.w) * 12 * dt; if (s.y > 730) { s.y = -10; s.x = Math.random() * 1280; } });
  }
  function drawSnow(ctx) { ctx.fillStyle = 'rgba(255,255,255,.75)'; snow.forEach(s => { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.3); ctx.fill(); }); }
  function draw(ctx) {
    P.forEach(p => { const a = 1 - p.life / p.max; ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = p.c; if (p.shape === 'r') ctx.fillRect(p.x, p.y, p.r, p.r * .6); else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.3); ctx.fill(); } }); ctx.globalAlpha = 1;
    T.forEach(t => { ctx.globalAlpha = Math.max(0, 1 - t.life / t.max); ctx.font = `${t.size}px Lilita, Fredoka, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.strokeText(t.s, t.x, t.y); ctx.fillStyle = t.c; ctx.fillText(t.s, t.x, t.y); }); ctx.globalAlpha = 1;
  }
  const clear = () => { P.length = 0; T.length = 0; };
  return { burst, confetti, text, update, draw, drawSnow, initSnow, clear };
})();
