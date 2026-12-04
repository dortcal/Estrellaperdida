// La Estrella Perdida · escena de papel compartida por las tres fases y el final (misma isla, misma firma).
// El plan (plan.js) decide qué ventanas están encendidas, cuál se enciende ahora, dónde aterriza Chispa y, en el final, la subida al Teide.
// Unidades en metros, y arriba. Todo es función del tiempo: update(t) coloca cada hoja; ningún estado pasa de un fotograma a otro.
import * as THREE from 'three';
import { sheet, skyPanel, cv } from './paper.js';
import { stage, aim } from './stage.js';
import { clamp, lerp, seg, ss, eio, back, mulberry, TAU, track } from './lib.js';
import { PLAN } from './plan.js';

export const DUR = PLAN.dur;
export const EV = [];

const SYMS = ['Ñ', '+', 'Hi!'];
const PP = 3400;
const CH_Z = -.006;                       // profundidad de Chispa (delante de las casas, detrás de la palmera)
const ISLAND_LEN = 9;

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

// Casas de la isla (índice = zona). sym: estación que enciende esa ventana (0 Ñ · 1 + · 2 Hi!)
const HOUSES = [
  { x: -.30, w: .07, top: -.050, roof: 0, win: [-.30] }, { x: -.225, w: .08, top: -.038, roof: 1, win: [-.225] }, { x: -.15, w: .065, top: -.052, roof: 0, win: [-.15] },
  { x: -.085, w: .075, top: -.034, roof: 1, win: [-.085], sym: 0 }, { x: -.01, w: .07, top: -.049, roof: 0, win: [-.01] }, { x: .06, w: .08, top: -.032, roof: 1, win: [.06], sym: 1 },
  { x: .13, w: .06, top: -.052, roof: 0, win: [.13] }, { x: .20, w: .085, top: -.036, roof: 1, win: [.20], sym: 2 }, { x: .285, w: .07, top: -.05, roof: 0, win: [.285] },
];

export function world() {
  const S = stage({ light: [0, .01, -.1], lightR: .3, lightCol: '#a9bff0', key: 1.5, keyCol: '#c9d6ff', amb: .28, floor: .3, ambCol: '#8fa3d8' });
  const { U, cam } = S;
  const layers = [];
  // capa genérica: se dibuja en coordenadas del mundo (se compensa el centro de la hoja)
  function layer(o) {
    const cx = o.cx ?? 0, cy = o.cy ?? 0, dr = o.draw, gd = o.glowDraw;
    const m = sheet({ U, ppm: o.ppm ?? PP, ...o, x: cx, y: cy, draw: (x, k) => { x.translate(-cx, -cy); dr(x, k); }, glowDraw: gd && ((x, k) => { x.translate(-cx, -cy); gd(x, k); }) });
    S.add(m); m.userData.base = o.trans ?? .25; layers.push(m); return m;
  }
  const u = m => m.material.userData.u;

  // ———— cielo y estrella (la estrella falta hasta el final: queda su contorno punteado) ————
  const sky = skyPanel({ w: 1.3, h: .62, z: -.142, stops: [[0, '#040821'], [.55, '#0d1a47'], [1, '#26397a']], stars: 420, seed: 9, ppm: 1300, starMinY: -.1 });
  S.add(sky);
  const STAR = { x: .03, y: .1, z: -.138, R: .02 };
  const starM = layer({ w: .07, h: .07, cx: 0, cy: 0, z: STAR.z, trans: .9, glow: 2.6, glowCol: '#ffd36b', shadow: false, recv: false, ppm: 6000, finish: { rim: 0, under: 0 },
    draw: x => { x.fillStyle = '#ffd36b'; star5(x, 0, 0, STAR.R, STAR.R * .45); x.fill(); x.lineJoin = 'round'; x.lineWidth = .003; x.strokeStyle = '#ffd36b'; x.stroke(); },
    glowDraw: x => { x.fillStyle = '#fff'; star5(x, 0, 0, STAR.R, STAR.R * .45); x.fill(); x.lineJoin = 'round'; x.lineWidth = .003; x.strokeStyle = '#fff'; x.stroke(); } });
  starM.visible = false;
  const ghost = layer({ w: .07, h: .07, cx: 0, cy: 0, z: STAR.z + .001, trans: .5, glow: .8, glowCol: '#ffd36b', shadow: false, recv: false, ppm: 6000, finish: { rim: 0, under: 0 },
    draw: x => { x.strokeStyle = '#8a7a52'; x.lineWidth = .0016; x.lineJoin = 'round'; x.setLineDash([.0035, .003]); star5(x, 0, 0, STAR.R, STAR.R * .45); x.stroke(); },
    glowDraw: x => { x.strokeStyle = '#fff'; x.lineWidth = .0016; x.lineJoin = 'round'; x.setLineDash([.0035, .003]); star5(x, 0, 0, STAR.R, STAR.R * .45); x.stroke(); } });
  ghost.position.set(STAR.x, STAR.y, STAR.z + .001);
  const halo = (col, r, g) => {
    const c = cv(256, 256), x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(col).multiplyScalar(g) }));
    m.renderOrder = 10; m.userData = { col, g }; S.add(m); return m;
  };
  const setHalo = (m, k) => { m.material.color.set(m.userData.col).multiplyScalar(m.userData.g * Math.max(0, k)); m.visible = k > .002; };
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
  // los Reyes Magos cruzando el mar de nubes (solo el final)
  const kings = layer({ w: .22, h: .06, cx: 0, cy: 0, z: -.0905, trans: .15, ppm: 6000, finish: { rim: .2 }, draw: x => {
    x.fillStyle = '#131c44';
    for (let i = 0; i < 3; i++) {
      const ox = -.075 + i * .075, s = .0145 + (i === 1 ? .0015 : 0);
      x.save(); x.translate(ox, -.018); x.scale(s / .01, s / .01);   // 1 unidad = .01 m del camello
      x.beginPath(); x.ellipse(0, .012, .0105, .0052, 0, 0, TAU); x.fill();
      x.beginPath(); x.ellipse(-.004, .0195, .0034, .0032, 0, 0, TAU); x.fill();
      x.beginPath(); x.ellipse(.0035, .0195, .0034, .0032, 0, 0, TAU); x.fill();
      poly(x, [[.0075, .014], [.0125, .0235], [.0165, .0235], [.0165, .0205], [.0145, .0205], [.0105, .012]]);
      for (const lx of [-.0075, -.0035, .0035, .0078]) poly(x, [[lx - .0013, .009], [lx + .0013, .009], [lx + .0010, 0], [lx - .0008, 0]]);
      poly(x, [[-.0105, .0105], [-.0125, .006], [-.0108, .0035], [-.0092, .0095]]);
      poly(x, [[-.004, .0225], [.004, .0225], [.0048, .0285], [-.0048, .0285]]);
      x.beginPath(); x.arc(0, .0305, .0027, 0, TAU); x.fill();
      poly(x, [[-.0028, .0328], [-.0016, .0348], [0, .0332], [.0016, .0348], [.0028, .0328]]);
      x.restore();
    }
  } });
  kings.visible = false;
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
  layer({ w: 1.0, h: .3, cx: 0, cy: -.06, z: 0, trans: .03, ppm: 3000, finish: { under: .15 }, draw: x => {
    x.fillStyle = '#0a1028'; x.beginPath(); x.moveTo(-.5, -.2); for (let px = -.5; px <= .5; px += .01) x.lineTo(px, -.082 + .006 * Math.sin(px * 13 + 2) + .003 * Math.sin(px * 37)); x.lineTo(.5, -.2); x.fill();
    const px = .13, ty = .026; x.beginPath(); x.moveTo(px - .0045, -.09); x.quadraticCurveTo(px - .003, -.03, px - .001, ty); x.lineTo(px + .0035, ty); x.quadraticCurveTo(px + .004, -.03, px + .0045, -.09); x.fill();
    for (let i = 0; i < 11; i++) { const a = Math.PI * (.08 + i * .084); leaf(x, px + .001, ty, a, .042 + .006 * Math.sin(i * 2.1), .18 + (Math.abs(Math.cos(a)) * .38), .0042); }
    for (const [ax, h] of [[-.2, .02], [-.185, .014], [-.22, .012]]) { for (let k = 0; k < 9; k++) { const a = Math.PI * (.1 + k * .1); x.beginPath(); x.moveTo(ax, -.08); x.lineTo(ax + Math.cos(a) * h, -.08 + Math.sin(a) * h * 1.7 + .004); x.lineTo(ax + Math.cos(a + .1) * h * .3, -.08 + Math.sin(a + .1) * h * .3); x.fill(); } }
  } });

  // ———— árbol de Navidad (fase de inglés): silueta, luces y adornos que se cuelgan uno a uno ————
  const TREE = { x: .262, y: -.024, w: .06, h: .1 };
  const TIERS = [[-.05, .028, .036], [-.022, .022, .03], [.004, .014, .026]];   // [base y, semiancho, alto] en coordenadas locales
  const treeM = sheet({ U, w: TREE.w, h: TREE.h, ppm: 5200, x: TREE.x, y: TREE.y, z: -.0018, trans: .12, shadow: false, recv: false, finish: { under: .1 }, draw: x => {
    x.fillStyle = '#131d47'; x.fillRect(-.0025, -.062, .005, .014);
    for (const [yb, hw, hh] of TIERS) poly(x, [[-hw, yb], [0, yb + hh], [hw, yb]]);
  } });
  const lightSpots = (() => { const R = mulberry(31), out = []; for (let i = 0; i < 22; i++) { const [yb, hw, hh] = TIERS[i % 3]; const y = yb + .004 + R() * (hh - .008), half = hw * (1 - (y - yb) / hh) - .003; out.push([(R() * 2 - 1) * half, y]); } return out; })();
  const treeLights = sheet({ U, w: TREE.w, h: TREE.h, ppm: 5200, x: TREE.x, y: TREE.y, z: -.0016, trans: .05, glow: 2.4, glowCol: '#ffcf86', shadow: false, recv: false, finish: { rim: 0, under: 0 },
    draw: x => { x.fillStyle = '#ffd36b'; for (const [a, b] of lightSpots) { x.beginPath(); x.arc(a, b, .0016, 0, TAU); x.fill(); } },
    glowDraw: x => { x.fillStyle = '#fff'; for (const [a, b] of lightSpots) { x.beginPath(); x.arc(a, b, .0016, 0, TAU); x.fill(); } } });
  const ORN_COL = ['#b8321f', '#ffd36b', '#e8e0c8', '#b8321f', '#ffd36b', '#e8e0c8'];
  const ORN_POS = [[-.012, -.034], [.011, -.038], [-.006, -.012], [.008, -.008], [-.014, .008], [.004, .014]];
  const ornaments = ORN_POS.map(([a, b], k) => {
    const m = sheet({ U, w: .008, h: .008, ppm: 9000, x: TREE.x + a, y: TREE.y + b, z: -.0013, trans: .4, glow: 1.2, glowCol: ORN_COL[k], shadow: false, recv: false, finish: { rim: 0, under: 0 },
      draw: x => { x.fillStyle = ORN_COL[k]; x.beginPath(); x.arc(0, 0, .0036, 0, TAU); x.fill(); },
      glowDraw: x => { x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, .0036, 0, TAU); x.fill(); } });
    m.visible = false; S.add(m); return m;
  });
  const treeTop = sheet({ U, w: .02, h: .02, ppm: 7000, x: TREE.x, y: TREE.y + .038, z: -.0012, trans: .3, glow: 2.4, glowCol: '#ffd36b', shadow: false, recv: false, finish: { rim: 0, under: 0 },
    draw: x => { x.fillStyle = '#ffd36b'; star5(x, 0, 0, .0095, .0042); x.fill(); },
    glowDraw: x => { x.fillStyle = '#fff'; star5(x, 0, 0, .0095, .0042); x.fill(); } });
  treeTop.visible = false; S.add(treeM, treeLights, treeTop);
  treeM.visible = treeLights.visible = PLAN.tree; treeTop.visible = PLAN.tree;
  ornaments.forEach(o => { o.visible = false; });

  // ———— Chispa: un trocito de estrella con ojos recortados ————
  const CH = { R: .0165 };
  const chFace = (x, fill) => { x.fillStyle = fill; x.beginPath(); x.ellipse(-.0042, .0018, .0019, .0026, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(.0042, .0018, .0019, .0026, 0, 0, TAU); x.fill();
    x.strokeStyle = fill; x.lineWidth = .0012; x.lineCap = 'round'; x.beginPath(); x.arc(0, -.0012, .003, .2 * Math.PI, .8 * Math.PI); x.stroke(); };
  const chispa = layer({ w: .05, h: .05, cx: 0, cy: 0, z: CH_Z, trans: .9, glow: 1.9, glowCol: '#ffd36b', shadow: false, recv: false, ppm: 7000, finish: { rim: 0, under: 0 },
    draw: x => { x.fillStyle = '#ffd36b'; star5(x, 0, 0, CH.R, CH.R * .5); x.fill(); x.lineJoin = 'round'; x.lineWidth = .003; x.strokeStyle = '#ffd36b'; x.stroke(); chFace(x, '#5a3a0c'); },
    glowDraw: x => { x.fillStyle = '#fff'; star5(x, 0, 0, CH.R, CH.R * .5); x.fill(); x.lineJoin = 'round'; x.lineWidth = .003; x.strokeStyle = '#fff'; x.stroke(); x.globalCompositeOperation = 'destination-out'; chFace(x, '#000'); } });
  const chHalo = halo('#ffcf80', .045, .32);
  const chTrail = Array.from({ length: 7 }, () => halo('#ffd36b', .008, .5));
  const sparkHalos = Array.from({ length: 5 }, () => halo('#ffd36b', .01, .6));

  // ———— título (solo el final): tira de papel con las letras recortadas, luz cálida detrás; sello rojo ————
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
  strip.visible = stripLight.visible = PLAN.title === true;

  // ———— cámara: claves (posición y objetivo) según el plan ————
  const cx0 = PLAN.camX ?? 0;
  const CAM = PLAN.kind === 'final'
    ? track([[0, [.04, .014, .46, .04, 0, -.08]], [5, [.02, .02, .44, .02, .035, -.09]], [13, [-.02, .03, .43, -.01, .06, -.11]], [18, [0, .05, .43, .01, .09, -.12]],
        [22, [.02, .03, .44, .03, -.01, -.06]], [30, [0, .016, .5, 0, -.01, -.06]]])
    : track([[0, [cx0, .03, .42, cx0, 0, -.07]], [PLAN.dur, [cx0, .02, .37, cx0, -.01, -.07]]]);

  // ———— ventanas: qué casa está encendida en cada instante ————
  const prevSet = new Set(PLAN.prev), zoneSet = new Set(PLAN.zone);
  const relT = i => PLAN.wave0 + Math.abs(i - PLAN.lead) * .14;   // la ola de luz sale desde la ventana que se completa
  const houseK = (i, t) => prevSet.has(i) ? 1 : zoneSet.has(i) ? ss(seg(t, relT(i), relT(i) + .3)) : 0;

  // ———— Chispa: trayectoria en el mundo y proyección a su plano (así el Teide y la estrella caen donde deben) ————
  const LX = HOUSES[PLAN.lead].x, LAND = HOUSES[PLAN.lead].top + .03;
  const HOP0 = 4.4, HOP_GAP = .62, HOP_LEN = .5, hopT = k => HOP0 + k * HOP_GAP;
  const HOPS = 5, HOP_H = k => .03 * Math.pow(.75, k);
  const chWP = PLAN.kind === 'final'
    ? track([[0, [.2, -.004, -.04]], [2.2, [.2, -.004, -.04]], [4.4, [.23, .05, -.07]], [6.4, [.2, .1, -.1]], [8.6, [.12, .09, -.128]],
        [10.4, [.055, .038, -.128]], [12.4, [.03, .052, -.128]], [13.4, [-.006, .071, -.128]], [15.2, [-.006, .071, -.128]], [16.9, [.03, .1, -.138]], [17.6, [.03, .1, -.138]]])
    : track([[0, [LX - .06, .13, CH_Z]], [1.8, [LX, LAND, CH_Z]], [ISLAND_LEN + 3, [LX, LAND, CH_Z]]]);
  const chispaWorld = t => {
    const w = chWP(t);
    if (PLAN.kind === 'final') return w;
    let y = w[1];
    for (let k = 0; k < HOPS; k++) { const u = seg(t, hopT(k), hopT(k) + HOP_LEN); if (u > 0 && u < 1) y += HOP_H(k) * Math.sin(Math.PI * u); }
    return [w[0], y, CH_Z];
  };
  const proj = (W, c) => { const k = (c.z - CH_Z) / (c.z - W[2]); return [c.x + (W[0] - c.x) * k, c.y + (W[1] - c.y) * k]; };
  const spinAt = t => { let r = 0; for (let k = 0; k < HOPS; k++) { const u = seg(t, hopT(k), hopT(k) + HOP_LEN); if (u > 0 && u < 1) r += (k % 2 ? -1 : 1) * TAU * u; } return r; };

  // ———— eventos de sonido (el mezclador los lee de EV) ————
  const EVt = [];
  if (PLAN.kind === 'phase') {
    EVt.push({ t: .2, type: 'chispa_in' }, { t: 1.8, type: 'land' });
    for (const i of PLAN.zone) EVt.push({ t: relT(i), type: 'winon', i });
    EVt.push({ t: relT(PLAN.lead) + .05, type: 'relight', k: PLAN.lead });
    if (PLAN.farAt > 0) EVt.push({ t: PLAN.farAt, type: 'winon', i: 99 });
    for (let k = 0; k < HOPS; k++) EVt.push({ t: hopT(k) + HOP_LEN, type: 'hop', k });
    if (PLAN.tree) { EVt.push({ t: 4.6, type: 'lights' }); ORN_POS.forEach((_, k) => EVt.push({ t: 6 + k * .3, type: 'orn', k })); }
  } else {
    EVt.push({ t: 2.2, type: 'lift' });
    for (let k = 0; k < 12; k++) EVt.push({ t: 4.6 + k * .7, type: 'climb', k });
    EVt.push({ t: 13.4, type: 'summit' }, { t: 16.4, type: 'starup' }, { t: 17.2, type: 'absorb' });
    EVt.push({ t: 19.4, type: 'kings' }, { t: 22.2, type: 'kingbell' }, { t: 23.8, type: 'title' }, { t: 25.8, type: 'seal' });
  }
  EVt.sort((a, b) => a.t - b.t);
  EV.length = 0; EVt.forEach(e => EV.push(e));

  // ———— update(t): coloca todo ————
  function update(t) {
    aim(cam, CAM(t), t, { hand: .0007 });
    const c = cam.position, ca = { x: c.x, y: c.y, z: c.z };
    const k0 = ss(seg(t, 0, .8));
    S.U.uLit.value = 1;
    S.key.intensity = S.base.key * (.5 + .5 * k0); S.amb.intensity = S.base.amb * (.6 + .4 * k0);
    for (const m of layers) u(m).uTrans.value = m.userData.base * (m === chispa ? 1 : k0);
    const wk = HOUSES.map((_, i) => houseK(i, t));
    const litF = wk.reduce((a, b) => a + b, 0) / HOUSES.length;
    sky.material.color.setScalar(sky.userData.base * (.5 + .5 * k0) * (.62 + .38 * litF));

    // estrella: falta en las fases (contorno) y vuelve en el final
    const starK = PLAN.kind === 'final' ? ss(seg(t, 16.4, 17.4)) : 0, pulse = 1 + .05 * Math.sin(t * 2.6);
    starM.visible = starK > 0; starM.position.set(STAR.x, STAR.y, STAR.z); u(starM).uGlowLit.value = starK * pulse;
    starHalo.position.set(STAR.x, STAR.y, STAR.z + .002); starHalo.scale.setScalar(1 + .4 * starK); setHalo(starHalo, starK * pulse);
    ghost.visible = true; u(ghost).uGlowLit.value = PLAN.kind === 'final' ? .9 * (1 - ss(seg(t, 15.6, 16.5))) : .45 + .25 * Math.sin(t * 1.7);

    // ventanas
    wins.forEach((m, i) => {
      const k = wk[i], fl = k > 0 ? 1 + .06 * Math.sin(t * 7.3 + i) * Math.sin(t * 3.1 + i * 2) : 1;
      const boost = PLAN.kind === 'phase' && i === PLAN.lead ? .25 * ss(seg(t, relT(PLAN.lead) + .2, relT(PLAN.lead) + .6)) : 0;
      m.material.color.setScalar(lerp(.045, 1, k)); u(m).uGlowLit.value = k * fl * (1 + boost);
    });
    { const k = ss(seg(t, PLAN.farAt, PLAN.farAt + .4)); farWin.material.color.setScalar(lerp(.045, 1, k)); u(farWin).uGlowLit.value = k; }

    // árbol (fase de inglés): las luces se encienden y luego se cuelgan los adornos
    if (PLAN.tree) {
      const tl = ss(seg(t, 4.6, 5.6));
      treeLights.material.color.setScalar(lerp(.2, 1, tl)); u(treeLights).uGlowLit.value = tl * (1 + .05 * Math.sin(t * 5));
      treeTop.material.color.setScalar(lerp(.2, 1, tl)); u(treeTop).uGlowLit.value = tl;
      ornaments.forEach((o, k) => { const t0 = 6 + k * .3, s = back(seg(t, t0, t0 + .35), 2.2); o.visible = t >= t0; o.scale.setScalar(Math.max(.001, s)); });
    }

    // Reyes Magos (final)
    const kx = lerp(-.33, .06, ss(seg(t, 19.5, 26))), kk = ss(seg(t, 19.6, 21));
    kings.visible = PLAN.kings && t > 19.2; kings.position.set(kx, -.034 + .0007 * Math.sin(t * 5), -.0905);
    kingHalos.forEach((h, i) => { h.position.set(kx - .075 + i * .075, -.034 + .0016 * Math.sin(t * 5) + .0145 * 1.7 + .002, -.089); setHalo(h, kk * (1 + .1 * Math.sin(t * 4 + i * 2))); });

    // Chispa
    const cp = proj(chispaWorld(t), ca), app = PLAN.kind === 'final' ? 1 : back(seg(t, .2, 1.0), 1.4);
    const absorb = PLAN.kind === 'final' ? 1 - ss(seg(t, 17.2, 17.8)) : 1;
    const sc = Math.max(.001, app) * absorb * (1 + .04 * Math.sin(t * 5));
    chispa.visible = app > .01 && absorb > .01;
    chispa.position.set(cp[0], cp[1], CH_Z); chispa.scale.setScalar(sc); chispa.rotation.z = .1 * Math.sin(t * 2.2) + spinAt(t);
    u(chispa).uGlowLit.value = 1 + .1 * Math.sin(t * 6);
    chHalo.position.set(cp[0], cp[1], CH_Z + .0005); chHalo.scale.setScalar(Math.max(.001, sc)); setHalo(chHalo, (.8 + .1 * Math.sin(t * 6)) * sc * absorb);
    chTrail.forEach((h, i) => { const tp = proj(chispaWorld(Math.max(0, t - (i + 1) * .075)), ca); h.position.set(tp[0], tp[1], CH_Z - .0004); h.scale.setScalar(Math.max(.001, sc)); setHalo(h, PLAN.kind === 'final' ? .6 * (1 - i / 7) * absorb : 0); });
    // destellos al caer en cada salto (solo fases)
    sparkHalos.forEach((h, k) => {
      if (PLAN.kind !== 'phase' || k >= HOPS) { setHalo(h, 0); return; }
      const u1 = seg(t, hopT(k), hopT(k) + .6), a = [.7, 2.0, 2.6, .9, 2.3][k], r = .02 + .02 * u1;
      h.position.set(cp[0] + Math.cos(a) * r, cp[1] + Math.sin(a) * r * .8 + .004, CH_Z - .0008);
      h.scale.setScalar(.7 + .6 * u1); setHalo(h, u1 > 0 && u1 < 1 ? .7 * (1 - u1) : 0);
    });

    // título y sello (final)
    { const k = eio(seg(t, 23.8, 25.8)), edge = lerp(-TW / 2 - .02, TW / 2 + .01, k), R = 3, vis = t >= 23.8 && PLAN.title;
      for (const m of [strip, stripLight]) { m.visible = vis; u(m).uClip.value.set(edge - R, TY, R, 0); }
      u(stripLight).uGlowLit.value = vis ? .9 + .1 * Math.sin(t * 2) : 0; stripLight.material.color.setScalar(1);
      const sk = back(seg(t, 25.8, 26.3), 2.4); seal.visible = PLAN.title && t >= 25.8; seal.scale.setScalar(Math.max(.001, sk)); seal.rotation.z = -.12 * (1 - sk); }
  }
  const post = t => {
    const focus = Math.max(.12, cam.position.z + .06);
    return { focus, aper: 15, maxCoc: 13, bloom: { strength: lerp(.45, .3, ss(seg(t, DUR - 4, DUR - 2.5))), radius: .6, threshold: 1.05 } };
  };
  const grade = t => ({ vig: .45, expo: 1.03, sat: 1.05, contrast: .12 });
  return { S, update, post, grade, cam };
}
