/* Inglés navideño — «Decorate the tree».
 * Los ítems son DETERMINISTAS (mismo orden y mismos textos siempre). No uses Math.random aquí.
 * Cada ciclo tiene una combinación objeto+color distinta por ítem (sin repetir dentro del banco) y
 * marcos de frase variados (saludos, encargos, contextos de la historia). El reparto aleatorio
 * entre partidas y el control de ítems recientes se hacen en js/scenes/english.js.
 * Ids «ev…»: no coinciden con los mp3 antiguos (assets/audio/voces, «en_en…»). Hasta regenerar las voces
 * con tools/gen_voices.py, estos ítems usan la voz del navegador y siempre llevan subtítulos.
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
  const pad = (i) => String(i).padStart(2, "0");

  const combos = [];
  COLORS.forEach((c) => OBJECTS.forEach((o) => combos.push({ color: c, obj: o })));

  function np(s) { return `the ${s.color} ${OBJ_NAME[s.obj]}`; }

  /* 1.er ciclo: objeto + color (sin lugar). Las 36 combinaciones, una vez cada una. */
  const T1 = [
    (n) => `Hang ${n} on the tree.`,
    (n) => `Can you grab ${n}, please?`,
    (n) => `Ginger needs ${n}. Take it!`,
    (n) => `Oh, I need ${n} for the tree!`,
    (n) => `Chispa, bring me ${n}, please.`,
    (n) => `Let's decorate! Pick ${n}.`,
    (n) => `Hurry! Find ${n} and hang it up.`,
    (n) => `Give Ginger ${n}, please.`,
    (n) => `Look! Take ${n} from the belt.`,
    (n) => `Please, pick up ${n}.`,
    (n) => `Quick! Grab ${n} now.`,
    (n) => `Could you hand me ${n}?`
  ];
  const c1 = shuffled(combos, 11).map((s, i) => ({
    id: "ev1-" + pad(i + 1), cycle: 1,
    say: T1[i % T1.length](np(s)), steps: [{ obj: s.obj, color: s.color, place: null }]
  }));

  /* 2.º ciclo: objeto + color + lugar. Las 36 combinaciones, con lugares repartidos. */
  const T2 = [
    (n, p) => `Put ${n} ${p}.`,
    (n, p) => `Hang ${n} ${p}, please.`,
    (n, p) => `Ginger says: put ${n} ${p}.`,
    (n, p) => `Can you hang ${n} ${p}?`,
    (n, p) => `Quick! Place ${n} ${p}.`,
    (n, p) => `Let's decorate: ${n} goes ${p}.`,
    (n, p) => `Oh! Please, add ${n} ${p}.`,
    (n, p) => `Chispa wants ${n} ${p}. Go!`,
    (n, p) => `Look at the tree. Hang ${n} ${p}.`,
    (n, p) => `Ready? Put ${n} ${p}, please.`,
    (n, p) => `Can you put ${n} ${p}, please?`,
    (n, p) => `Ginger needs help. Hang ${n} ${p}.`
  ];
  const c2 = shuffled(combos, 23).map((s, i) => {
    const p = PLACES[i % PLACES.length];
    return { id: "ev2-" + pad(i + 1), cycle: 2, say: T2[i % T2.length](np(s), PLACE_TEXT[p]), steps: [{ obj: s.obj, color: s.color, place: p }] };
  });

  /* 3.er ciclo: dos pasos encadenados. 18 pares que cubren las 36 combinaciones una sola vez. */
  const V_A = ["put", "place", "add"];
  const V_B = ["hang", "put", "place"];
  const PRE3 = ["", "Listen well. ", "Ginger has two jobs. ", "Two jobs for you! ", "Ready? "];
  const CON3 = ["Then", "Next", "After that"];
  const sh = shuffled(combos, 37);
  const c3 = [];
  for (let i = 0; i < 18; i++) {
    const a = sh[i], b = sh[i + 18];
    const pa = PLACES[i % PLACES.length], pb = PLACES[(i + 2) % PLACES.length];
    const va = V_A[i % V_A.length], vb = V_B[(i + 1) % V_B.length];
    const say = `${PRE3[i % PRE3.length]}First, ${va} ${np(a)} ${PLACE_TEXT[pa]}. ${CON3[i % CON3.length]}, ${vb} ${np(b)} ${PLACE_TEXT[pb]}.`;
    c3.push({
      id: "ev3-" + pad(i + 1), cycle: 3, say,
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
