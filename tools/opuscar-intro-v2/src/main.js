// La Estrella Perdida · introducción (Paper-cut Lightbox). Un único mundo de papel, una cámara con keyframes; window.render(t) determinista.
import * as THREE from 'three';
import { Pipe } from './post.js';
import { world, DUR, EV } from './world.js';
import { ss, seg, clamp } from './lib.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1280, H = 720;
window.DUR = DUR; window.EV = EV;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, H, SSAA);
await Promise.all([document.fonts.load('60px IMFell', 'LA ESTRELLA PERDIDA Ñ+Hi!')]);
const w = world();
window.render = t => {
  w.update(t);
  pipe.shot(w.S.scene, w.S.cam, w.post(t), pipe.rtA);
  const g = w.grade(t);
  pipe.final({ ...g, mixB: 0, fade: (g.fade ?? 1) * ss(clamp(t / .35)) * (1 - ss(seg(t, DUR - .7, DUR))) });
};
window.READY = true;
