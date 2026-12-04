// La Estrella Perdida · el mundo de papel: una isla de noche, capas recortadas de atrás adelante, luz detrás del papel.
// Unidades en metros, y arriba. Todo es función del tiempo: update(t) coloca cada hoja; ningún estado pasa de un fotograma a otro.
import * as THREE from 'three';
import { sheet, skyPanel, text, paint, cv } from './paper.js';
import { stage, aim } from './stage.js';
import { clamp, lerp, seg, ss, eio, eo, ei, back, vnoise, mulberry, TAU, track, monotone } from './lib.js';

export const DUR = 32;
// ——— línea de tiempo (una sola fuente: el mezclador lee EV, que sale de aquí) ———
export const T = {
  lamp: .15, starOn: .7, winOn: 1.0,
  brumoIn: 6.0, mouthOpen: 8.0, pull0: 7.75, gulp: 9.05, curtain0: 9.2, curtain1: 10.55,
  off0: 10.8, offStep: .2, farOff: 13.1,
  spark: 15.2, relight: [20.25, 21.85, 23.35],
  reyes: 23.8, title0: 25.9, title1: 27.5,
};
const SYMS = ['Ñ', '+', 'Hi!'];
const PP = 3400;

const poly = (x, pts) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
function star5(x, cx, cy, R, r, rot = Math.PI / 2) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, q = i % 2 ? r : R; i ? x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q) : x.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); }
function glyphs(x, s, px, py, size, o = {}) {
  x.save(); x.translate(px, py); x.scale(.001, -.001); x.font = `${size * 1000}px IMFell, serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  if ('letterSpacing' in x) x.letterSpacing = (o.ls || 0) * 1000 + 'px'; x.fillStyle = o.fill || '#000'; x.fillText(s, 0, 0); x.restore();
}
// banco de nubes con borde festoneado (círculos solapados): el mar de nubes
function cloudBank(x, x0, x1, yBase, yTop, seed, rmin, rmax) {
  const R = mulberry(seed); x.fillRect(x0, yBase, x1 - x0, yTop - yBase);
  for (let px = x0; px < x1; px += rmin * .8) { const r = rmin + R() * (rmax - rmin); x.beginPath(); x.arc(px + R() * rmin, yTop - r * .35 + (R() - .5) * rmin, r, 0, TAU); x.fill(); }
}
function leaf(x, px, py, ang, len, droop, wid) {   // hoja de palmera: lanceta curvada
  const ex = px + Math.cos(ang) * len, ey = py + Math.sin(ang) * len - droop * len, mx = (px + ex) / 2 + Math.cos(ang + 1.57) * wid * 1.6, my = (py + ey) / 2 + Math.sin(ang + 1.57) * wid * 1.6 + droop * len * .3;
  const nx = (px + ex) / 2 - Math.cos(ang + 1.57) * wid, ny = (py + ey) / 2 - Math.sin(ang + 1.57) * wid + droop * len * .3;
  x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(mx, my + wid * .3, ex, ey); x.quadraticCurveTo(nx, ny, px, py); x.fill();
}

export function world() {
  const S = stage({ light: [0, .01, -.1], lightR: .3, lightCol: '#a9bff0', key: 1.5, keyCol: '#c9d6ff', amb: .28, floor: .3, ambCol: '#8fa3d8' });
  const { U, cam } = S;
  const EVt = [];
  // capa genérica: se dibuja en coordenadas del mundo (se compensa el centro de la hoja)
  const layers = [];
  function layer(o) {
    const cx = o.cx ?? 0, cy = o.cy ?? 0, dr = o.draw, gd = o.glowDraw;
    const m = sheet({ U, ppm: o.ppm ?? PP, ...o, x: cx, y: cy, draw: (x, k) => { x.translate(-cx, -cy); dr(x, k); }, glowDraw: gd && ((x, k) => { x.translate(-cx, -cy); gd(x, k); }) });
    S.add(m); m.userData.base = o.trans ?? .25; m.userData.on0 = o.on0 ?? 0; layers.push(m); return m;
  }
  const u = m => m.material.userData.u;

  // ———— cielo y estrella ————
  const sky = skyPanel({ w: 1.3, h: .62, z: -.142, stops: [[0, '#040821'], [.55, '#0d1a47'], [1, '#26397a']], stars: 420, seed: 9, ppm: 1300, starMinY: -.1 });
  S.add(sky);
  const STAR = { x: .03, y: .1, z: -.138, R: .02 };
  const starM = layer({ w: .07, h: .07, cx: 0, cy: 0, z: STAR.z, trans: .9, glow: 2.6, glowCol: '#ffd36b', shadow: false, recv: false, ppm: 6000, finish: { rim: 0, under: 0 },
    draw: x => { x.fillStyle = '#ffd36b'; star5(x, 0, 0, STAR.R, STAR.R * .45); x.fill(); x.lineJoin = 'round'; x.lineWidth = .003; x.strokeStyle = '#ffd36b'; x.stroke(); },
    glowDraw: x => { x.fillStyle = '#fff'; star5(x, 0, 0, STAR.R, STAR.R * .45); x.fill(); x.lineJoin = 'round'; x.lineWidth = .003; x.strokeStyle = '#fff'; x.stroke(); } });
  const ghost = layer({ w: .07, h: .07, cx: 0, cy: 0, z: STAR.z + .001, trans: .5, glow: .8, glowCol: '#ffd36b', shadow: false, recv: false, ppm: 6000, finish: { rim: 0, under: 0 },
    draw: x => { x.strokeStyle = '#8a7a52'; x.lineWidth = .0016; x.lineJoin = 'round'; x.setLineDash([.0035, .003]); star5(x, 0, 0, STAR.R, STAR.R * .45); x.stroke(); },
    glowDraw: x => { x.strokeStyle = '#fff'; x.lineWidth = .0016; x.lineJoin = 'round'; x.setLineDash([.0035, .003]); star5(x, 0, 0, STAR.R, STAR.R * .45); x.stroke(); } });
  const halo = (col, r, g) => {
    const c = cv(256, 256), x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(col).multiplyScalar(g) }));
    m.renderOrder = 10; m.userData = { col, g }; S.add(m); return m;
  };
  const setHalo = (m, k) => { m.material.color.set(m.userData.col).multiplyScalar(m.userData.g * k); m.visible = k > .002; };
  const starHalo = halo('#ffcf80', .06, .4);

  // ———— Teide nevado y mar de nubes ————
  const PROF = [[-.62, -.2], [-.62, .0], [-.42, .004], [-.32, .022], [-.24, .03], [-.17, .026], [-.115, .02], [-.085, .026], [-.065, .036], [-.04, .05], [-.02, .064], [-.006, .071], [.01, .067], [.03, .052], [.055, .038], [.09, .03], [.13, .03], [.16, .04], [.19, .046], [.23, .04], [.28, .025], [.36, .018], [.45, .01], [.62, .0], [.62, -.2]];
  layer({ w: 1.3, h: .3, cx: 0, cy: -.04, z: -.128, trans: .8, ppm: 2200, draw: x => { x.fillStyle = '#6a86c2'; poly(x, PROF); } });
  layer({ w: .5, h: .1, cx: 0, cy: .05, z: -.1272, trans: .92, ppm: 6000, draw: x => {
    x.fillStyle = '#dbe8f7'; poly(x, [[-.068, .036], [-.04, .05], [-.02, .064], [-.006, .071], [.01, .067], [.03, .052], [.058, .038], [.046, .044], [.036, .037], [.022, .047], [.01, .038], [-.003, .048], [-.015, .04], [-.03, .047], [-.045, .038]]);
    poly(x, [[.15, .037], [.16, .04], [.19, .046], [.215, .042], [.205, .039], [.195, .042], [.18, .038], [.168, .041]]);
  } });
  layer({ w: 1.3, h: .2, cx: 0, cy: -.07, z: -.108, trans: .78, ppm: 2200, draw: x => { x.fillStyle = '#98a8d6'; cloudBank(x, -.65, .65, -.17, -.022, 11, .02, .036); } });
  layer({ w: 1.3, h: .2, cx: 0, cy: -.08, z: -.094, trans: .7, ppm: 2400, draw: x => { x.fillStyle = '#8394cb'; cloudBank(x, -.65, .65, -.18, -.04, 23, .018, .03); } });
  // los Reyes Magos cruzando el mar de nubes (tres siluetas con camello); farolillo de luz en cada corona
  const kings = layer({ w: .22, h: .06, cx: 0, cy: 0, z: -.0905, trans: .15, ppm: 6000, finish: { rim: .2 }, draw: x => {
    x.fillStyle = '#131c44';
    for (let i = 0; i < 3; i++) {
      const ox = -.075 + i * .075, s = .0145 + (i === 1 ? .0015 : 0);
      x.save(); x.translate(ox, -.018); x.scale(s / .01, s / .01);   // 1 unidad = .01 m del camello
      x.beginPath(); x.ellipse(0, .012, .0105, .0052, 0, 0, TAU); x.fill();                       // cuerpo
      x.beginPath(); x.ellipse(-.004, .0195, .0034, .0032, 0, 0, TAU); x.fill();                  // joroba
      x.beginPath(); x.ellipse(.0035, .0195, .0034, .0032, 0, 0, TAU); x.fill();
      poly(x, [[.0075, .014], [.0125, .0235], [.0165, .0235], [.0165, .0205], [.0145, .0205], [.0105, .012]]);   // cuello y cabeza
      for (const lx of [-.0075, -.0035, .0035, .0078]) poly(x, [[lx - .0013, .009], [lx + .0013, .009], [lx + .0010, 0], [lx - .0008, 0]]);   // patas
      poly(x, [[-.0105, .0105], [-.0125, .006], [-.0108, .0035], [-.0092, .0095]]);              // cola
      poly(x, [[-.004, .0225], [.004, .0225], [.0048, .0285], [-.0048, .0285]]);                  // jinete
      x.beginPath(); x.arc(0, .0305, .0027, 0, TAU); x.fill();
      poly(x, [[-.0028, .0328], [-.0016, .0348], [0, .0332], [.0016, .0348], [.0028, .0328]]);   // corona
      x.restore();
    }
  } });
  const kingHalos = [0, 1, 2].map(() => halo('#ffd9a0', .016, .5));

  // ———— colinas, pueblo lejano, casas con balcones ————
  layer({ w: 1.3, h: .22, cx: 0, cy: -.1, z: -.075, trans: .3, ppm: 2400, draw: x => {
    x.fillStyle = '#33477f'; x.beginPath(); x.moveTo(-.65, -.2); for (let px = -.65; px <= .65; px += .01) x.lineTo(px, -.052 + .014 * Math.sin(px * 17 + .6) + .008 * Math.sin(px * 43 + 1)); x.lineTo(.65, -.2); x.fill();
    for (const [px, h] of [[-.3, .02], [-.26, .016], [-.22, .022], [.2, .02], [.25, .015], [.29, .022], [.04, .012], [-.06, .014]]) { const by = -.052 + .014 * Math.sin(px * 17 + .6) + .008 * Math.sin(px * 43 + 1); poly(x, [[px - h * .35, by], [px, by + h], [px + h * .35, by]]); poly(x, [[px - h * .28, by + h * .45], [px, by + h * 1.3], [px + h * .28, by + h * .45]]); }
  } });
  const FAR = [[-.33, .02, .03], [-.30, .018, .022], [-.24, .02, .026], [-.18, .017, .02], [-.12, .02, .028], [-.04, .016, .02], [.0, .02, .026], [.08, .018, .022], [.14, .02, .03], [.22, .018, .022], [.3, .02, .028]];
  const farHoles = [];
  layer({ w: 1.0, h: .1, cx: 0, cy: -.1, z: -.056, trans: .3, ppm: 3000, draw: x => {
    x.fillStyle = '#2a3c78';
    for (const [px, w, h] of FAR) { x.fillRect(px - w / 2, -.12, w, h + .035); poly(x, [[px - w / 2 - .002, -.085 + h], [px, -.085 + h + .009], [px + w / 2 + .002, -.085 + h]]); }
    x.globalCompositeOperation = 'destination-out';
    FAR.forEach(([px, w, h], i) => { if (i % 2 === 0) { x.fillRect(px - .004, -.098, .004, .005); farHoles.push([px - .002, -.0955]); } });
  } });
  const farWin = layer({ w: 1.0, h: .1, cx: 0, cy: -.1, z: -.0575, trans: .2, glow: 1.5, glowCol: '#ffb862', ppm: 3000, shadow: false, recv: false, finish: { rim: 0, under: 0 },
    draw: x => { x.fillStyle = '#ffd9a0'; farHoles.forEach(([a, b]) => x.fillRect(a - .0025, b - .0035, .0045, .0065)); },
    glowDraw: x => { x.fillStyle = '#fff'; farHoles.forEach(([a, b]) => x.fillRect(a - .0025, b - .0035, .0045, .0065)); } });

  // casas principales con ventanas-hueco y balcones; detrás de cada hueco, una hoja de ventana encendible
  const HOUSES = [
    { x: -.30, w: .07, top: -.050, roof: 0, win: [-.30] }, { x: -.225, w: .08, top: -.038, roof: 1, win: [-.225] }, { x: -.15, w: .065, top: -.052, roof: 0, win: [-.15] },
    { x: -.085, w: .075, top: -.034, roof: 1, win: [-.085], sym: 0 }, { x: -.01, w: .07, top: -.049, roof: 0, win: [-.01] }, { x: .06, w: .08, top: -.032, roof: 1, win: [.06], sym: 1 },
    { x: .13, w: .06, top: -.052, roof: 0, win: [.13] }, { x: .20, w: .085, top: -.036, roof: 1, win: [.20], sym: 2 }, { x: .285, w: .07, top: -.05, roof: 0, win: [.285] },
  ];
  const WB = -.0865, WH = .022, WW = .016, SWW = .021, SWH = .029;   // base de ventana, alto, ancho
  const winSpec = HOUSES.map(h => ({ x: h.win[0], sym: h.sym, w: h.sym != null ? SWW : WW, h: h.sym != null ? SWH : WH }));
  layer({ w: .8, h: .12, cx: 0, cy: -.07, z: -.04, trans: .2, ppm: 4200, draw: x => {
    x.fillStyle = '#1d2a52';
    for (const h of HOUSES) { x.fillRect(h.x - h.w / 2, -.13, h.w, h.top + .13); if (h.roof) poly(x, [[h.x - h.w / 2 - .003, h.top], [h.x, h.top + .014], [h.x + h.w / 2 + .003, h.top]]); else x.fillRect(h.x - h.w / 2 - .002, h.top, h.w + .004, .003); }
    x.globalCompositeOperation = 'destination-out';
    for (const [i, w] of winSpec.entries()) { x.fillRect(w.x - w.w / 2, WB, w.w, w.h); if (i % 2 === 1 && !HOUSES[i].sym) x.fillRect(HOUSES[i].x + .018, WB + .004, .008, .02); }
    x.globalCompositeOperation = 'source-over'; x.fillStyle = '#1d2a52';
    for (const w of winSpec) {   // balcón: losa, barandilla y barrotes (silueta sobre la luz)
      x.fillRect(w.x - w.w / 2 - .003, WB - .003, w.w + .006, .0035); x.fillRect(w.x - w.w / 2 - .003, WB + .010, w.w + .006, .0017);
      for (let bx = w.x - w.w / 2 - .0015; bx <= w.x + w.w / 2 + .0015; bx += .0034) x.fillRect(bx, WB, .0012, .011);
    }
  } });
  const wins = winSpec.map((w, i) => {
    const m = sheet({ U, w: w.w + .004, h: w.h + .004, ppm: 5200, z: -.0425, trans: .1, glow: 2.1, glowCol: '#ffb862', shadow: false, recv: false, finish: { rim: 0, under: 0 },
      draw: x => { x.fillStyle = '#ffcf86'; x.fillRect(-w.w / 2 - .002, -w.h / 2 - .002, w.w + .004, w.h + .004); if (w.sym != null) { x.fillStyle = '#1a0f1c'; glyphs(x, SYMS[w.sym], 0, -.0008, w.sym === 2 ? .0145 : .021, { fill: '#1a0f1c' }); x.strokeStyle = '#1a0f1c'; x.lineWidth = .0012; if (w.sym === 1) { x.lineWidth = .003; x.beginPath(); x.moveTo(-.006, -.0008); x.lineTo(.006, -.0008); x.moveTo(0, -.006); x.lineTo(0, .0046); x.stroke(); } } },
      glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-w.w / 2 - .002, -w.h / 2 - .002, w.w + .004, w.h + .004); if (w.sym != null) { x.globalCompositeOperation = 'destination-out'; glyphs(x, SYMS[w.sym], 0, -.0008, w.sym === 2 ? .0145 : .021, { fill: '#000' }); } } });
    m.position.set(w.x, WB + w.h / 2, -.0425); S.add(m); m.userData.w = w; return m;
  });

  // ———— capa delantera: bancal, palmera canaria, tabaiba ————
  layer({ w: 1.0, h: .3, cx: 0, cy: -.06, z: .0, trans: .03, ppm: 3000, finish: { under: .15 }, draw: x => {
    x.fillStyle = '#0a1028'; x.beginPath(); x.moveTo(-.5, -.2); for (let px = -.5; px <= .5; px += .01) x.lineTo(px, -.082 + .006 * Math.sin(px * 13 + 2) + .003 * Math.sin(px * 37)); x.lineTo(.5, -.2); x.fill();
    // palmera: tronco curvo + penacho de hojas
    const px = .13, ty = .026; x.beginPath(); x.moveTo(px - .0045, -.09); x.quadraticCurveTo(px - .003, -.03, px - .001, ty); x.lineTo(px + .0035, ty); x.quadraticCurveTo(px + .004, -.03, px + .0045, -.09); x.fill();
    for (let i = 0; i < 11; i++) { const a = Math.PI * (.08 + i * .084); leaf(x, px + .001, ty, a, .042 + .006 * Math.sin(i * 2.1), .18 + (Math.abs(Math.cos(a)) * .38), .0042); }
    for (const [ax, h] of [[-.2, .02], [-.185, .014], [-.22, .012]]) { for (let k = 0; k < 9; k++) { const a = Math.PI * (.1 + k * .1); x.beginPath(); x.moveTo(ax, -.08); x.lineTo(ax + Math.cos(a) * h, -.08 + Math.sin(a) * h * 1.7 + .004); x.lineTo(ax + Math.cos(a + .1) * h * .3, -.08 + Math.sin(a + .1) * h * .3); x.fill(); } }
  } });

  // ———— Brumo (nube gruñona): cuerpo + cara por capas sueltas, todo papel ————
  const BR = new THREE.Group(); S.scene.add(BR);
  const bsh = (o) => { const m = sheet({ U, ppm: 5600, ...o }); m.userData.base = o.trans ?? .25; return m; };
  const bodyM = bsh({ w: .13, h: .09, z: 0, trans: .3, finish: { under: .3 }, draw: x => {
    x.fillStyle = '#4b5078'; x.beginPath(); x.ellipse(0, -.004, .043, .022, 0, 0, TAU); x.fill();
    for (const [a, b, r] of [[-.032, .008, .017], [-.014, .017, .021], [.011, .02, .023], [.033, .01, .018], [.042, -.004, .014], [-.042, -.003, .014], [-.025, -.019, .012], [0, -.024, .013], [.026, -.019, .012]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }
  } });
  const eyeW = [-.0155, .0155].map(ex => { const m = bsh({ w: .02, h: .02, z: .0012, trans: .35, shadow: false, finish: { under: .15 }, draw: x => { x.fillStyle = '#f2ecd6'; x.beginPath(); x.ellipse(0, 0, .0082, .0078, 0, 0, TAU); x.fill(); } }); m.position.set(ex, .003, .0012); BR.add(m); return m; });
  const pupil = [-.0155, .0155].map(ex => { const m = bsh({ w: .01, h: .01, z: .0024, trans: .05, shadow: false, finish: { rim: 0, under: 0 }, draw: x => { x.fillStyle = '#10142c'; x.beginPath(); x.arc(0, 0, .0036, 0, TAU); x.fill(); } }); m.userData.ex = ex; BR.add(m); return m; });
  const brows = [-1, 1].map(sg => { const m = bsh({ w: .02, h: .014, z: .0036, trans: .05, shadow: false, finish: { rim: 0 }, draw: x => { x.strokeStyle = '#161a3a'; x.lineCap = 'round'; x.lineWidth = .0034; x.beginPath(); x.moveTo(-sg * .0085, -.0042); x.lineTo(sg * .0085, .0062); x.stroke(); } }); m.position.set(sg * .0155, .0125, .0036); BR.add(m); return m; });
  const mouth = bsh({ w: .03, h: .02, z: .0016, trans: .02, glow: 2.4, glowCol: '#ffd36b', shadow: false, recv: false, finish: { rim: 0, under: 0 },
    draw: x => { x.fillStyle = '#05081a'; x.beginPath(); x.ellipse(0, 0, .0125, .0085, 0, 0, TAU); x.fill(); },
    glowDraw: x => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, 0, .0105, .0068, 0, 0, TAU); x.fill(); } });
  mouth.position.set(0, -.0125, .0016); BR.add(mouth); BR.add(bodyM); BR.visible = false;
  const brumoPos = monotone([[5.9, .31], [6.9, .17], [8.0, .062], [8.6, .056], [9.1, .06], [9.9, -.05], [10.7, -.2]]);
  const brumoY = monotone([[5.9, .062], [6.9, .066], [8.0, .052], [9.1, .05], [9.9, .07], [10.7, .09]]);
  const brumoScale = t => lerp(.9, 1.0, ss(seg(t, 6, 8))) * lerp(1, 1.14, ss(seg(t, 8.5, 9.1)));
  const mouthWorld = t => { const k = brumoScale(t); return [brumoPos(t), brumoY(t) - .0125 * k, -.0122 + .0016]; };

  // telón: nube oscura a ras de cámara que cruza el cuadro entre escenas (sin sombras)
  const curtain = sheet({ U, w: .7, h: .34, ppm: 1800, z: .125, trans: .05, shadow: false, recv: false, finish: { under: .2 }, draw: x => {
    x.fillStyle = '#1a2048'; x.fillRect(-.35, -.17, .7, .32); const R = mulberry(5);
    for (let a = -.36; a < .36; a += .035) { x.beginPath(); x.arc(a, .15 + R() * .012, .028 + R() * .02, 0, TAU); x.fill(); x.beginPath(); x.arc(a + .01, -.155 - R() * .01, .03 + R() * .02, 0, TAU); x.fill(); }
  } }); curtain.visible = false; S.scene.add(curtain);

  // ———— Chispa: un trocito de estrella con ojos recortados ————
  const CH = { R: .0165 };
  const chFace = (x, fill) => { x.fillStyle = fill; x.beginPath(); x.ellipse(-.0042, .0018, .0019, .0026, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(.0042, .0018, .0019, .0026, 0, 0, TAU); x.fill();
    x.strokeStyle = fill; x.lineWidth = .0012; x.lineCap = 'round'; x.beginPath(); x.arc(0, -.0012, .003, .2 * Math.PI, .8 * Math.PI); x.stroke(); };
  const chispa = layer({ w: .05, h: .05, cx: 0, cy: 0, z: -.006, trans: .9, glow: 1.9, glowCol: '#ffd36b', shadow: false, recv: false, ppm: 7000, finish: { rim: 0, under: 0 },
    draw: x => { x.fillStyle = '#ffd36b'; star5(x, 0, 0, CH.R, CH.R * .5); x.fill(); x.lineJoin = 'round'; x.lineWidth = .003; x.strokeStyle = '#ffd36b'; x.stroke(); chFace(x, '#5a3a0c'); },
    glowDraw: x => { x.fillStyle = '#fff'; star5(x, 0, 0, CH.R, CH.R * .5); x.fill(); x.lineJoin = 'round'; x.lineWidth = .003; x.strokeStyle = '#fff'; x.stroke(); x.globalCompositeOperation = 'destination-out'; chFace(x, '#000'); } });
  const chHalo = halo('#ffcf80', .045, .32);
  const chTrail = Array.from({ length: 7 }, () => halo('#ffd36b', .008, .5));
  const chPath = track([[15.2, [-.18, -.02]], [17.2, [-.17, -.014]], [19.0, [-.125, -.035]], [20.1, [-.088, -.052]], [21.0, [-.03, -.03]], [21.75, [.055, -.052]], [22.7, [.14, -.034]], [23.3, [.196, -.052]], [24.6, [.13, .03]], [26.2, [.04, .082]], [32, [.03, .085]]]);
  const chPos = t => { const [x, y] = chPath(t), b = .0035 * Math.sin(t * 3.1) * ss(seg(t, 15.4, 16.2)); return [x, y + b]; };

  // ———— título: tira de papel con las letras recortadas, luz cálida detrás; sello rojo ————
  const TW = .34, TH = .036, TY = -.086, TZ = .012;
  const strip = sheet({ U, w: TW, h: TH, ppm: 3800, z: TZ, trans: .02, shadow: false, recv: false, finish: { under: .2 }, draw: x => {
    x.fillStyle = '#0b1226'; x.fillRect(-TW / 2, -TH / 2, TW, TH); x.globalCompositeOperation = 'destination-out'; glyphs(x, 'LA ESTRELLA PERDIDA', 0, -.001, .021, { fill: '#000', ls: .0027 }); } });
  strip.position.set(0, TY, TZ); S.scene.add(strip);
  const stripLight = sheet({ U, w: TW, h: TH, ppm: 700, z: TZ - .004, trans: .02, glow: 2.2, glowCol: '#ffd9a0', shadow: false, recv: false, finish: { rim: 0, under: 0 },
    draw: x => { x.fillStyle = '#ffe2b0'; x.fillRect(-TW / 2, -TH / 2, TW, TH); }, glowDraw: x => { x.fillStyle = '#fff'; x.fillRect(-TW / 2, -TH / 2, TW, TH); } });
  stripLight.position.set(0, TY, TZ - .004); S.scene.add(stripLight);
  const seal = sheet({ U, w: .018, h: .018, ppm: 6000, z: TZ + .001, trans: .15, shadow: false, recv: false, finish: { under: .25 }, draw: x => {
    x.fillStyle = '#b8321f'; x.beginPath(); x.roundRect(-.0095, -.0095, .019, .019, .0035); x.fill(); x.globalCompositeOperation = 'destination-out'; star5(x, 0, .0004, .0056, .0026); x.fill(); } });
  seal.position.set(TW / 2 - .014, TY + .0015, TZ + .001); seal.visible = false; S.scene.add(seal);

  // ———— cámara (claves de posición y objetivo) y foco ————
  const CAMKEY = track([
    [0, [0, .014, .46, 0, .0, -.08]], [1.6, [0, .014, .455, 0, .0, -.08]], [6.0, [0, .014, .425, .0, .005, -.08]], [7.9, [-.012, .02, .385, .015, .022, -.06]],
    [9.0, [-.004, .034, .318, .05, .045, -.02]], [10.6, [0, .0, .335, 0, -.03, -.04]], [13.6, [0, .016, .46, 0, -.012, -.08]], [15.2, [-.1, .014, .42, -.15, -.02, -.06]],
    [17.0, [-.17, .002, .335, -.17, -.03, -.04]], [19.5, [-.11, 0, .33, -.1, -.04, -.04]], [21.9, [.03, 0, .325, .05, -.04, -.04]], [23.3, [.175, 0, .325, .19, -.04, -.04]],
    [24.8, [.12, .01, .38, .09, -.01, -.05]], [27.0, [.03, .016, .47, .01, -.012, -.06]], [32, [0, .016, .525, 0, -.01, -.06]],
  ]);
  const focusZ = track([[0, [-.07]], [5.8, [-.06]], [6.6, [-.014]], [9.6, [-.014]], [10.7, [-.04]], [15.0, [-.04]], [15.4, [-.04]], [17.0, [-.008]], [23.8, [-.012]], [25.5, [-.05]]]);

  // ———— eventos de sonido (el mezclador los lee de window.EV) ————
  EVt.push({ t: T.lamp, type: 'switch' });
  for (let i = 0; i < 6; i++) EVt.push({ t: T.lamp + .25 + i * .17, type: 'shimmer', i });
  EVt.push({ t: T.starOn, type: 'starup' });
  winSpec.forEach((_, i) => EVt.push({ t: T.winOn + i * .075, type: 'winon', i }));
  EVt.push({ t: 5.4, type: 'windbed' }, { t: 5.9, type: 'brumo_in' }, { t: T.pull0, type: 'pull' }, { t: T.gulp, type: 'gulp' }, { t: T.curtain0, type: 'curtain' });
  const offOrder = winSpec.map((w, i) => i).sort((a, b) => winSpec[b].x - winSpec[a].x);
  offOrder.forEach((wi, k) => EVt.push({ t: T.off0 + k * T.offStep, type: 'winoff', i: wi }));
  EVt.push({ t: T.farOff, type: 'winoff', i: 99 }, { t: T.spark, type: 'chispa_in' });
  T.relight.forEach((t, k) => EVt.push({ t, type: 'relight', k }));
  EVt.push({ t: T.reyes, type: 'reyes' }, { t: T.title0, type: 'title' }, { t: T.title1, type: 'seal' });
  EVt.sort((a, b) => a.t - b.t);
  EV.length = 0; EVt.forEach(e => EV.push(e));

  // ———— luz y estado por tiempo ————
  const lit = t => { let v = ss(seg(t, T.lamp, T.lamp + .9)); v *= 1 - .86 * ss(seg(t, T.gulp, T.gulp + .9)); v += .08 * ss(seg(t, T.relight[0], T.relight[2] + .8)) + .3 * ss(seg(t, 24, 28)); return v; };
  const offTime = i => { const k = offOrder.indexOf(i); return T.off0 + k * T.offStep; };
  const winK = (i, t) => {
    const w = winSpec[i], on = ss(seg(t, T.winOn + i * .075, T.winOn + i * .075 + .22)), off = 1 - ss(seg(t, offTime(i), offTime(i) + .1));
    const k = w.sym != null ? w.sym : -1; const re = k >= 0 ? ss(seg(t, T.relight[k], T.relight[k] + .35)) : 0;
    return t < offTime(i) ? on : Math.max(0, re);
  };
  const starK = t => ss(seg(t, T.starOn, T.starOn + .6)) * (t < T.gulp ? 1 : 0);

  // la estrella: tiembla, se estira hacia la boca de Brumo y desaparece de un trago
  const starPos = t => {
    if (t < T.pull0) return [STAR.x, STAR.y, STAR.z, 1];
    const k = ei(seg(t, T.pull0, T.gulp)), m = mouthWorld(t), sh = Math.sin(t * 70) * .0011 * (1 - k) * seg(t, T.pull0 - .2, T.pull0 + .1);
    return [lerp(STAR.x, m[0], k) + sh, lerp(STAR.y, m[1], k) + Math.sin(k * Math.PI) * .012, lerp(STAR.z, -.0098, ss(seg(t, T.pull0 + .25, T.pull0 + .9))), lerp(1, .12, k)];
  };

  // ———— update(t): coloca todo ————
  function update(t) {
    const E = S.U; E.uLit.value = lit(t);
    S.key.intensity = S.base.key * (.15 + .85 * ss(seg(t, T.lamp + .3, T.lamp + 1.1))) * (.3 + .7 * Math.min(1, lit(t) * 1.4)); S.amb.intensity = S.base.amb * (.2 + .8 * Math.min(1, lit(t) * 1.6));
    // encendido de la lámpara: capa por capa de atrás adelante
    for (const m of layers) { const k = ss(seg(t, T.lamp + .05 + (m.position.z + .14) * 4, T.lamp + .55 + (m.position.z + .14) * 4)); u(m).uTrans.value = m.userData.base * k; }
    sky.material.color.setScalar(sky.userData.base * (.05 + .95 * ss(seg(t, T.lamp, T.lamp + 1.1))) * (.55 + .45 * Math.min(1, lit(t) * 2)));
    // estrella dorada
    const sp = starPos(t), sk = starK(t), pulse = 1 + .05 * Math.sin(t * 2.6);
    starM.position.set(sp[0], sp[1], sp[2]); starM.scale.setScalar(sp[3]); starM.visible = sk > 0; u(starM).uGlowLit.value = sk * pulse;
    starHalo.position.set(sp[0], sp[1], sp[2] + .002); starHalo.scale.setScalar(sp[3] * (1 + .5 * seg(t, T.pull0, T.gulp))); setHalo(starHalo, sk * pulse * (1 + .8 * seg(t, T.pull0, T.gulp)));
    // rastro de luz hacia la boca (reutiliza el halo, escalado a lo largo)
    const trailK = seg(t, T.pull0 + .1, T.pull0 + .3) * (1 - seg(t, T.gulp, T.gulp + .12));
    // fantasma de la estrella que falta
    u(ghost).uGlowLit.value = ss(seg(t, 13.2, 14.4)) * (.5 + .5 * Math.sin(t * 1.7)) * (1 - ss(seg(t, 27, 29))) * .9 + ss(seg(t, 24.2, 26.5)) * .25 * (1 - ss(seg(t, 28, 29.5)));
    ghost.visible = t > 13.1; ghost.position.set(STAR.x, STAR.y, STAR.z + .001);
    // Brumo
    const bv = t > T.brumoIn - .1 && t < 10.8; BR.visible = bv; curtain.visible = t > T.curtain0 && t < T.curtain1;
    if (bv) {
      const k = brumoScale(t), bob = .0018 * Math.sin(t * 3.3);
      BR.position.set(brumoPos(t), brumoY(t) + bob, -.0122); BR.scale.setScalar(k); BR.rotation.z = .05 * Math.sin(t * 2.1) + .12 * ss(seg(t, 9.1, 9.9));
      const open = .12 + .88 * ss(seg(t, T.mouthOpen - .3, T.mouthOpen + .25)) * (1 - ss(seg(t, T.gulp - .05, T.gulp + .2))) + .1 * ss(seg(t, T.gulp, T.gulp + .12)) * (1 - ss(seg(t, T.gulp + .3, T.gulp + .6)));
      mouth.scale.set(1 + .15 * open, open, 1); u(mouth).uGlowLit.value = Math.max(0, seg(t, T.pull0, T.gulp) * (1 - ss(seg(t, T.gulp, T.gulp + .5)))) * .9 + .6 * ss(seg(t, T.gulp - .1, T.gulp + .1)) * (1 - ss(seg(t, T.gulp + .1, T.gulp + .7)));
      const look = ss(seg(t, 6.3, 7.8)), blink = t > T.gulp - .05 && t < T.gulp + .35 ? .1 : 1;
      eyeW.forEach(e => e.scale.y = blink); pupil.forEach((p, i) => { p.position.set(p.userData.ex - .0017 * look + (i ? .0004 : -.0004), .003 + .0018 * look, .0024); p.scale.y = blink; });
      for (const m of [bodyM, ...eyeW, ...brows, mouth]) u(m).uTrans.value = (m.userData.base ?? .25) * ss(seg(t, 5.9, 6.4));
    }
    // telón: cruza de derecha a izquierda
    if (curtain.visible) { const k = eio(seg(t, T.curtain0, T.curtain1)); curtain.position.set(cam.position.x + lerp(.36, -.36, k), cam.position.y - .004, .125); }
    // ventanas (el desapagón y la reaparición)
    wins.forEach((m, i) => {
      const k = winK(i, t), fl = 1 + .06 * Math.sin(t * 7.3 + i) * Math.sin(t * 3.1 + i * 2); m.material.color.setScalar(lerp(.045, 1, k)); u(m).uGlowLit.value = k * fl; m.material.color.setScalar(lerp(.045, 1, k));
    });
    { const k = ss(seg(t, T.winOn + .3, T.winOn + 1)) * (1 - ss(seg(t, T.farOff, T.farOff + .15))); farWin.material.color.setScalar(lerp(.045, 1, k)); u(farWin).uGlowLit.value = k; }
    // Reyes Magos
    { const kx = -.27 + .042 * (t - T.reyes), kv = t > T.reyes - .5; kings.visible = kv; kings.position.set(kx, -.034 + .0007 * Math.sin(t * 5), -.0905); const kk = ss(seg(t, T.reyes + 1, T.reyes + 2.2));
      kingHalos.forEach((h, i) => { h.position.set(kx - .075 + i * .075 + .0, -.034 + .0016 * Math.sin(t * 5) + .0145 * 1.7 + .002, -.089); setHalo(h, kk * (1 + .1 * Math.sin(t * 4 + i * 2))); }); }
    // Chispa
    { const cp = chPos(t), gk = back(seg(t, T.spark, T.spark + .9), 2.2), vis = t >= T.spark - .01; chispa.visible = vis; chispa.position.set(cp[0], cp[1], -.006); chispa.scale.setScalar(Math.max(.001, gk) * (1 + .04 * Math.sin(t * 5))); chispa.rotation.z = .1 * Math.sin(t * 2.2) - .08 * ss(seg(t, 24.6, 26));
      u(chispa).uGlowLit.value = vis ? 1 + .1 * Math.sin(t * 6) : 0;
      chHalo.position.set(cp[0], cp[1], -.0055); chHalo.scale.setScalar(Math.max(.001, gk)); setHalo(chHalo, vis ? (.8 + .1 * Math.sin(t * 6)) * gk : 0);
      chTrail.forEach((h, i) => { const tp = chPos(t - (i + 1) * .075); h.position.set(tp[0], tp[1] - .004 * (i + 1) * .3, -.0058); h.scale.setScalar(Math.max(.001, gk) * (1 - i * .1)); setHalo(h, vis ? gk * .42 * (1 - i / 7) * (.7 + .3 * Math.sin(t * 9 + i)) : 0); }); }
    // título y sello
    { const k = eio(seg(t, T.title0, T.title1)), edge = lerp(-TW / 2 - .02, TW / 2 + .01, k), R = 3, vis = t >= T.title0;
      for (const m of [strip, stripLight]) { m.visible = vis; u(m).uClip.value.set(edge - R, TY, R, 0); }
      u(stripLight).uGlowLit.value = vis ? .9 + .1 * Math.sin(t * 2) : 0; stripLight.material.color.setScalar(1);
      const sk = back(seg(t, T.title1, T.title1 + .5), 2.4); seal.visible = t >= T.title1; seal.scale.setScalar(Math.max(.001, sk)); seal.rotation.z = -.12 * (1 - sk); }
    // cámara (con los keys; micro deriva a mano)
    const ck = CAMKEY(t); aim(cam, ck, t, { hand: .0007 });
  }
  const post = t => {
    const fz = focusZ(t)[0], focus = Math.max(.12, cam.position.z - fz);
    return { focus, aper: 15, maxCoc: 13, bloom: { strength: lerp(.5, .3, ss(seg(t, 14.5, 15.6))), radius: .6, threshold: 1.05 } };
  };
  const grade = t => ({ vig: .45, expo: 1.03, sat: 1.05, contrast: .12 });
  return { S, update, post, grade, cam };
}
export const EV = [];
