/* Inglés navideño — «Decorate the tree».
 * Los ítems son DETERMINISTAS (mismo orden siempre) para que las voces pregeneradas con Kokoro
 * (assets/audio/voces) coincidan con el texto. No uses Math.random aquí.
 * Criterios: LE 1.1 (comprensión oral de palabras y expresiones) y LE 1.2 (estrategias: REPEAT, lento, subtítulos).
 */
window.EP = window.EP || {};
EP.DATA = EP.DATA || {};

(function () {
  const COLORS = ["red", "blue", "green", "yellow", "white", "purple"];
  const OBJECTS = ["star", "ball", "bell", "candy", "sock", "gift"];
  const OBJ_NAME = { star: "star", ball: "ball", bell: "bell", candy: "candy cane", sock: "sock", gift: "gift" };
  const PLACES = ["top", "left", "right", "under", "snowman"];
  const PLACE_TEXT = {
    top: "at the top of the tree",
    left: "on the left branch",
    right: "on the right branch",
    under: "under the tree",
    snowman: "next to the snowman"
  };
  const PLACE_ES = {
    top: "en lo alto del árbol", left: "en la rama izquierda", right: "en la rama derecha",
    under: "debajo del árbol", snowman: "junto al muñeco de nieve"
  };

  // LCG determinista
  function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  function shuffled(arr, seed) { const r = rng(seed), a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const combos = [];
  COLORS.forEach((c) => OBJECTS.forEach((o) => combos.push({ color: c, obj: o })));

  function np(s) { return `the ${s.color} ${OBJ_NAME[s.obj]}`; }

  // 1.er ciclo: objeto + color (sin lugar). 24 ítems.
  const T1 = [
    (s) => `Hang ${np(s)} on the tree.`,
    (s) => `Give me ${np(s)}, please.`,
    (s) => `Take ${np(s)}.`,
    (s) => `Pick ${np(s)}.`
  ];
  const c1 = shuffled(combos, 11).slice(0, 24).map((s, i) => ({
    id: "en1-" + String(i + 1).padStart(2, "0"), cycle: 1,
    say: T1[i % 4](s), steps: [{ obj: s.obj, color: s.color, place: null }]
  }));

  // 2.º ciclo: objeto + color + lugar. 24 ítems.
  const T2 = [
    (s, p) => `Put ${np(s)} ${PLACE_TEXT[p]}.`,
    (s, p) => `Hang ${np(s)} ${PLACE_TEXT[p]}.`,
    (s, p) => `Please, put ${np(s)} ${PLACE_TEXT[p]}.`
  ];
  const c2 = shuffled(combos, 23).slice(0, 24).map((s, i) => {
    const p = PLACES[i % PLACES.length];
    return { id: "en2-" + String(i + 1).padStart(2, "0"), cycle: 2, say: T2[i % 3](s, p), steps: [{ obj: s.obj, color: s.color, place: p }] };
  });

  // 3.er ciclo: dos pasos encadenados con «then».
  const sh = shuffled(combos, 37);
  const shp = shuffled(PLACES.concat(PLACES), 41);
  const c3 = [];
  for (let i = 0; i < 18; i++) {
    const a = sh[i], b = sh[(i + 18) % sh.length];
    const pa = shp[i % shp.length], pb = shp[(i + 3) % shp.length] === pa ? shp[(i + 4) % shp.length] : shp[(i + 3) % shp.length];
    if (a.obj === b.obj && a.color === b.color) continue;
    c3.push({
      id: "en3-" + String(c3.length + 1).padStart(2, "0"), cycle: 3,
      say: `First, put ${np(a)} ${PLACE_TEXT[pa]}. Then, hang ${np(b)} ${PLACE_TEXT[pb]}.`,
      steps: [{ obj: a.obj, color: a.color, place: pa }, { obj: b.obj, color: b.color, place: pb }]
    });
  }

  EP.DATA.english = { 1: c1, 2: c2, 3: c3 };
  EP.DATA.enMeta = { COLORS, OBJECTS, OBJ_NAME, PLACES, PLACE_TEXT, PLACE_ES };

  /* Reto final (inglés): una instrucción corta del ciclo. */
  EP.DATA.englishFinal = function (cycle, idx) {
    const list = EP.DATA.english[cycle];
    return list[idx % list.length];
  };
})();
