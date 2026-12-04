/* Matemáticas navideñas — «Batalla de nieve».
 * Generadores de ítems por ciclo. Cada ítem: { id, kind:'calculo'|'problema', text, answer, options:[4 números], hint, rule, crit }
 * - kind 'problema' aporta evidencia de MAT 2.2 (elegir y usar la operación). 'calculo' solo cálculo.
 * - Pistas progresivas: hint1 (estrategia) y hint2 (casi la respuesta).
 */
window.EP = window.EP || {};
EP.DATA = EP.DATA || {};

(function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // 4 opciones distintas, enteras o decimales, con distractores «plausibles»
  function options(answer, extras, dec) {
    const set = new Set([answer]);
    const cand = (extras || []).map((x) => (dec ? Math.round(x * 100) / 100 : x)).filter((x) => x !== answer && x >= 0 && isFinite(x));
    for (const c of shuffle(cand)) { if (set.size >= 4) break; set.add(c); }
    let guard = 0;
    while (set.size < 4 && guard++ < 60) {
      const d = pick([-10, -2, -1, 1, 2, 10, 5, -5, 20]);
      const v = dec ? Math.round((answer + d * 0.5) * 100) / 100 : answer + d;
      if (v >= 0 && v !== answer) set.add(v);
    }
    return shuffle([...set]);
  }
  const fmt = (n) => String(n).replace(".", ",");

  const things = ["galletas", "turrones", "bolas del árbol", "luces", "estrellas", "regalos", "mantecados", "bombones", "campanas", "adornos"];
  const eat = ["galletas", "turrones", "mantecados", "bombones"];
  const kids = ["Lucía", "Mateo", "Daniel", "Sara", "Yeray", "Aitana", "Iker", "Nerea"];
  const places = ["en el Puerto", "en la plaza", "en el belén", "en el Teide", "en el mercadillo", "en el cole"];

  /* ───── 1.er ciclo: suma y resta (estructura aditiva), dobles, completar a la decena ───── */
  const C1 = [
    // nivel 1
    () => { const a = R(3, 9), b = R(2, 9); return { kind: "calculo", d: 1, text: `${a} + ${b} = ?`, answer: a + b, extras: [a + b + 1, a + b - 1, a - b > 0 ? a - b : a + b + 2, a + b + 10], hint: `Parte de ${Math.max(a, b)} y cuenta ${Math.min(a, b)} más.`, rule: "Suma: junta las cantidades." }; },
    () => { const a = R(11, 19), b = R(2, 8); return { kind: "calculo", d: 1, text: `${a} − ${b} = ?`, answer: a - b, extras: [a - b + 1, a - b - 1, a + b, a - b + 10], hint: `Quita ${b} a ${a}. Puedes contar hacia atrás.`, rule: "Resta: quita una cantidad." }; },
    () => { const n = R(2, 9); return { kind: "calculo", d: 1, text: `Doble de ${n}`, answer: n * 2, extras: [n * 2 + 1, n * 2 - 1, n + 1, n * 3], hint: `El doble es ${n} + ${n}.`, rule: "El doble es sumar el mismo número dos veces." }; },
    () => { const n = R(11, 19), t = n < 10 ? 10 : 20; return { kind: "calculo", d: 1, text: `¿Cuánto falta para llegar a ${t}?  ${n} + ? = ${t}`, answer: t - n, extras: [t - n + 1, t - n - 1, t - n + 2, n], hint: `Cuenta desde ${n} hasta ${t}.`, rule: "Completar a la decena: cuánto falta para llegar." }; },
    () => { const t = pick(eat), a = R(6, 14), b = R(2, 5); const w = pick(kids); return { kind: "problema", d: 1, text: `${w} tiene ${a} ${t} y se come ${b}. ¿Cuántas le quedan?`, answer: a - b, extras: [a + b, a - b + 1, a - b - 1, a - b + 10], hint: "«Se come» es quitar: usa la resta.", rule: "Si se quita, se resta." }; },
    () => { const t = pick(things), a = R(5, 12), b = R(3, 8); const w = pick(kids); return { kind: "problema", d: 1, text: `${w} guarda ${a} ${t} y su hermana le regala ${b} más. ¿Cuántas tiene ahora?`, answer: a + b, extras: [a - b, a + b + 1, a + b - 1, a + b + 10], hint: "«Regala más» es juntar: usa la suma.", rule: "Si se junta, se suma." }; },
    // nivel 2
    () => { const a = R(21, 59), b = R(11, 29); return { kind: "calculo", d: 2, text: `${a} + ${b} = ?`, answer: a + b, extras: [a + b + 10, a + b - 10, a + b + 1, a + b - 1], hint: `Suma primero las decenas (${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}) y luego las unidades.`, rule: "Suma decenas con decenas y unidades con unidades." }; },
    () => { const a = R(45, 99), b = R(11, 39); return { kind: "calculo", d: 2, text: `${a} − ${b} = ?`, answer: a - b, extras: [a - b + 10, a - b - 10, a - b + 1, a + b > 99 ? a - b + 2 : a + b], hint: `Quita primero las decenas de ${b} y luego las unidades.`, rule: "Resta decenas y luego unidades." }; },
    () => { const n = R(10, 45); return { kind: "calculo", d: 2, text: `Doble de ${n}`, answer: n * 2, extras: [n * 2 + 10, n * 2 - 10, n * 2 + 2, n + 2], hint: `Dobla las decenas y dobla las unidades: ${Math.floor(n / 10) * 20} + ${(n % 10) * 2}.`, rule: "Doble de un número de dos cifras: dobla decenas y unidades." }; },
    () => { const n = pick([10, 12, 14, 16, 18, 20, 24, 30, 40]); return { kind: "calculo", d: 2, text: `Mitad de ${n}`, answer: n / 2, extras: [n / 2 + 1, n / 2 - 1, n * 2, n / 2 + 5], hint: "La mitad es repartir en dos partes iguales.", rule: "La mitad es repartir en dos partes iguales." }; },
    () => { const t = pick(things), a = R(25, 48), b = R(12, 29), w = pick(kids); return { kind: "problema", d: 2, text: `En ${pick(["el belén", "el árbol", "la caja"])} hay ${a} ${t}. ${w} añade ${b}. ¿Cuántas hay en total?`, answer: a + b, extras: [a - b, a + b + 10, a + b - 10, a + b + 1], hint: "«Añade» es juntar: suma.", rule: "Si se añade, se suma." }; },
    () => { const t = pick(things), a = R(52, 98), b = R(11, 40), w = pick(kids); return { kind: "problema", d: 2, text: `${w} tenía ${a} ${t} y regaló ${b}. ¿Cuántas le quedan?`, answer: a - b, extras: [a + b, a - b + 10, a - b - 10, a - b + 1], hint: "«Regaló» es quitar: resta.", rule: "Si se regala, se resta." }; },
    // nivel 3
    () => { const a = R(38, 78), b = R(19, 45); return { kind: "calculo", d: 3, text: `${a} + ${b} = ?  (llevando)`, answer: a + b, extras: [a + b + 10, a + b - 10, a + b - 1, a + b + 1], hint: `Descompón: ${a} + ${b} = ${a} + ${Math.floor(b / 10) * 10} + ${b % 10}.`, rule: "Descompón el segundo sumando en decenas y unidades." }; },
    () => { const a = R(62, 99), b = R(25, 48); return { kind: "calculo", d: 3, text: `${a} − ${b} = ?`, answer: a - b, extras: [a - b + 10, a - b - 10, a - b + 1, a - b - 1], hint: `Resta ${Math.floor(b / 10) * 10} y luego ${b % 10}.`, rule: "Quita primero las decenas y luego las unidades." }; },
    () => { const a = R(30, 60), b = R(15, 35), c = R(5, 20), w = pick(kids); return { kind: "problema", d: 3, text: `${w} tiene ${a} cromos de Navidad. Gana ${b} y regala ${c}. ¿Cuántos tiene ahora?`, answer: a + b - c, extras: [a + b + c, a - b - c > 0 ? a - b - c : a + b, a + b - c + 10, a + b - c - 10], hint: "Gana: suma. Regala: resta. Hazlo en dos pasos.", rule: "Problema de dos pasos: primero suma y después resta." }; },
    () => { const a = R(70, 99), b = R(20, 40), c = R(10, 25); return { kind: "problema", d: 3, text: `En la tienda hay ${a} bolas. Se venden ${b} por la mañana y ${c} por la tarde. ¿Cuántas quedan?`, answer: a - b - c, extras: [a - b + c, a + b + c, a - b - c + 10, a - b - c - 10], hint: "Se venden dos veces: resta las dos cantidades.", rule: "Se resta cada venta." }; }
  ];

  /* ───── 2.º ciclo: tablas, suma/resta hasta 9999, euros, división como inversa ───── */
  const C2 = [
    () => { const a = pick([2, 3, 4, 5, 10]), b = R(2, 10); return { kind: "calculo", d: 1, text: `${a} × ${b} = ?`, answer: a * b, extras: [a * (b + 1), a * (b - 1), a + b, a * b + a], hint: `Suma ${a} ${b} veces, o usa la tabla del ${a}.`, rule: `Tabla del ${a}.` }; },
    () => { const a = pick([6, 8, 9]), b = R(2, 10); return { kind: "calculo", d: 2, text: `${a} × ${b} = ?`, answer: a * b, extras: [a * (b + 1), a * (b - 1), a * b + 2, a * b - 2], hint: a === 9 ? "En la tabla del 9, la suma de las cifras del resultado es 9." : `Prueba con ${a} × ${Math.floor(b / 2)} y dobla el resultado.`, rule: `Tabla del ${a}.` }; },
    () => { const a = 7, b = R(2, 10); return { kind: "calculo", d: 3, text: `7 × ${b} = ?`, answer: 7 * b, extras: [7 * (b + 1), 7 * (b - 1), 7 * b + 2, 7 * b - 1], hint: `7 × ${b} = 5 × ${b} + 2 × ${b}.`, rule: "Descomposición: 7 = 5 + 2." }; },
    () => { const a = pick([3, 4, 5, 6, 8]), b = R(2, 9); return { kind: "calculo", d: 2, text: `${a * b} ÷ ${a} = ?`, answer: b, extras: [b + 1, b - 1, a, b + 2], hint: `¿Por cuánto multiplico ${a} para llegar a ${a * b}?`, rule: "La división es la operación inversa de la multiplicación." }; },
    () => { const a = R(1200, 4800), b = R(120, 980); return { kind: "calculo", d: 2, text: `${a} + ${b} = ?`, answer: a + b, extras: [a + b + 100, a + b - 100, a + b + 10, a + b - 10], hint: `Descompón ${b} en centenas, decenas y unidades.`, rule: "Suma con descomposición." }; },
    () => { const a = R(2400, 8800), b = R(205, 990); return { kind: "calculo", d: 3, text: `${a} − ${b} = ?`, answer: a - b, extras: [a - b + 100, a - b - 100, a - b + 10, a - b - 10], hint: `Resta primero ${Math.floor(b / 100) * 100}, luego las decenas y las unidades.`, rule: "Resta por partes." }; },
    () => { const t = pick(things), p = pick([3, 4, 5, 6]), n = R(3, 9), w = pick(kids); return { kind: "problema", d: 1, text: `${w} prepara ${n} bandejas con ${p} ${t} en cada una. ¿Cuántas ${t} prepara en total?`, answer: n * p, extras: [n + p, n * p + p, n * p - p, p * (n + 2)], hint: "Grupos iguales: usa la multiplicación.", rule: "Grupos iguales → multiplicación." }; },
    () => { const t = pick(things), p = pick([3, 4, 5, 6, 8]), n = R(3, 9), w = pick(kids); return { kind: "problema", d: 2, text: `${w} reparte ${p * n} ${t} en bolsas iguales de ${p}. ¿Cuántas bolsas llena?`, answer: n, extras: [n + 1, n - 1, p * n, p], hint: "Repartir en grupos iguales: usa la división.", rule: "Repartir en grupos iguales → división." }; },
    () => { const a = R(2, 9), pr = pick([2, 3, 4, 5]), c = R(2, 9); return { kind: "problema", d: 2, text: `Un adorno cuesta ${pr} € y compras ${a}. Pagas con ${a * pr + c} €. ¿Cuánto te devuelven?`, answer: c, extras: [c + pr, c + 1, c - 1 < 0 ? c + 2 : c - 1, a * pr], hint: "Primero multiplica para saber el precio total; después resta.", rule: "Dos pasos: multiplicar y restar." }; },
    () => { const a = R(120, 450), b = R(130, 390), c = R(60, 180); return { kind: "problema", d: 3, text: `Un mercadillo vende ${a} bolas el sábado y ${b} el domingo. Tenía ${a + b + c}. ¿Cuántas le quedan?`, answer: c, extras: [a + b, c + 100, c - 10 > 0 ? c - 10 : c + 20, a + b + c], hint: "Suma lo vendido y réstalo del total.", rule: "Suma y resta en dos pasos." }; },
    () => { const eur = R(2, 9), cent = pick([25, 50, 75]), n = R(2, 4); const tot = (eur * 100 + cent) * n; return { kind: "problema", d: 3, text: `Un mantecado cuesta ${eur} € con ${cent} céntimos. ¿Cuánto cuestan ${n}? (en céntimos)`, answer: tot, extras: [tot + 100, tot - 100, tot + cent, (eur + cent) * n], hint: `Pasa a céntimos: ${eur * 100 + cent} céntimos × ${n}.`, rule: "Pasa a céntimos antes de multiplicar." }; }
  ];

  /* ───── 3.er ciclo: fracciones de cantidad, porcentajes, ×10/×100, decimales, problemas combinados ───── */
  const C3 = [
    () => { const f = pick([[2, "1/2"], [4, "1/4"], [5, "1/5"], [10, "1/10"], [3, "1/3"]]), n = f[0] * R(2, 9) * (f[0] === 10 ? 1 : 1); return { kind: "calculo", d: 1, text: `${f[1]} de ${n} = ?`, answer: n / f[0], extras: [n / f[0] + 1, n / f[0] * 2, n / f[0] - 1, n - n / f[0]], hint: `Un ${f[1]} es repartir ${n} en ${f[0]} partes iguales.`, rule: "Fracción de una cantidad: divide entre el denominador." }; },
    () => { const n = pick([40, 60, 80, 100, 120, 200]); return { kind: "calculo", d: 1, text: `50 % de ${n} = ?`, answer: n / 2, extras: [n / 4, n / 2 + 10, n / 10, n * 2], hint: "El 50 % es la mitad.", rule: "50 % = mitad." }; },
    () => { const n = pick([40, 60, 80, 120, 200]); return { kind: "calculo", d: 2, text: `25 % de ${n} = ?`, answer: n / 4, extras: [n / 2, n / 4 + 5, n / 10, n / 8], hint: "El 25 % es la mitad de la mitad.", rule: "25 % = un cuarto." }; },
    () => { const n = pick([30, 50, 70, 90, 120, 250]); return { kind: "calculo", d: 2, text: `10 % de ${n} = ?`, answer: n / 10, extras: [n / 5, n / 100, n / 10 + 1, n * 10], hint: "El 10 % es dividir entre 10.", rule: "10 % = un décimo." }; },
    () => { const a = R(12, 99), m = pick([10, 100]); return { kind: "calculo", d: 1, text: `${a} × ${m} = ?`, answer: a * m, extras: [a * m * 10, a * m / 10, a + m, a * 10], hint: `Multiplicar por ${m} añade ${m === 10 ? "un cero" : "dos ceros"}.`, rule: `× ${m}: se desplaza el número.` }; },
    () => { const a = R(15, 80) * 2; return { kind: "calculo", d: 1, text: `${a} × 0,5 = ?`, answer: a / 2, extras: [a * 5, a / 2 + 1, a / 4, a], hint: "Multiplicar por 0,5 es calcular la mitad.", rule: "× 0,5 = mitad." }; },
    () => { const a = R(11, 49) / 10, b = R(11, 39) / 10; const s = Math.round((a + b) * 10) / 10; return { kind: "calculo", d: 2, text: `${fmt(a)} + ${fmt(b)} = ?`, answer: s, extras: [s + 1, s - 1, s + 0.1, s - 0.1], dec: true, hint: "Alinea las comas: décimas con décimas.", rule: "Suma de decimales: alinea la coma." }; },
    () => { const b = pick([6, 8, 12]), q = R(6, 20), a = b * q; return { kind: "calculo", d: 3, text: `${a} ÷ ${b} = ?`, answer: q, extras: [q + 2, q - 2, q * 2, q + 10], hint: `Busca cuántas veces cabe ${b} en ${a}: usa múltiplos de ${b}.`, rule: "División: busca el cociente con múltiplos del divisor." }; },
    () => { const p = R(3, 9), q = pick([12, 15, 18, 24]), c = R(5, 25), w = pick(kids); return { kind: "problema", d: 2, text: `${w} compra ${p} paquetes de ${q} turrones y se come ${c}. ¿Cuántos turrones le quedan?`, answer: p * q - c, extras: [p * q + c, p + q - c, p * q, p * q - c + 10], hint: "Primero multiplica los paquetes; después resta los que se come.", rule: "Problema combinado: multiplicar y restar." }; },
    () => { const n = pick([40, 60, 80, 120]), pc = pick([25, 50]), w = pick(kids); return { kind: "problema", d: 2, text: `En una tienda de Navidad hay ${n} adornos. ${w} se lleva el ${pc} % de ellos. ¿Cuántos adornos se lleva?`, answer: pc === 50 ? n / 2 : n / 4, extras: [n / 2 + 5, n / 4 + 5, n - n / 4, n / 10], hint: pc === 50 ? "El 50 % es la mitad." : "El 25 % es un cuarto (la mitad de la mitad).", rule: "Porcentaje de una cantidad." }; },
    () => { const p = R(4, 12), pr = pick([3, 4, 5, 6]), d = R(10, 30), w = pick(kids); return { kind: "problema", d: 3, text: `${w} compra ${p} adornos a ${pr} € cada uno. Tiene un cupón de ${d} €. ¿Cuánto paga?`, answer: p * pr - d > 0 ? p * pr - d : p * pr, extras: [p * pr, p * pr + d, p + pr - d > 0 ? p + pr - d : p, p * pr - d + 10], hint: "Calcula el total con la multiplicación y resta el cupón.", rule: "Multiplicación y resta en dos pasos." }; },
    () => { const grupos = R(4, 8), por = pick([12, 15, 20, 25]), extra = R(3, 9), w = pick(kids); return { kind: "problema", d: 3, text: `${w} tiene ${grupos} cajas con ${por} luces cada una y encuentra ${extra} cajas más iguales. ¿Cuántas luces tiene en total?`, answer: (grupos + extra) * por, extras: [grupos * por + extra, grupos * por, (grupos + extra) * por + por, grupos * por + extra * 10], hint: "Suma las cajas y multiplica por las luces de cada caja.", rule: "Primero suma las cajas, luego multiplica." }; }
  ];

  const GEN = { 1: C1, 2: C2, 3: C3 };
  let uid = 0;
  EP.DATA.mathMake = function (cycle, d) {
    const pool = GEN[cycle].map((g, i) => ({ g, i }));
    const gens = pool.filter(() => true);
    // ítems de dificultad d (1-3); si no hay, cualquiera
    let tries = 0, it;
    while (tries++ < 30) {
      const g = pick(gens).g;
      it = g();
      if (it.d === d || tries > 24) break;
    }
    const answer = it.answer;
    const opts = options(answer, it.extras, it.dec).map((v) => ({ v, label: fmt(Math.round(v * 100) / 100) }));
    return { id: "m" + cycle + "-" + (++uid), cycle, kind: it.kind, d: it.d, text: it.text, answer, options: opts, hint: it.hint, rule: it.rule, crit: "MAT 2.2" };
  };

  /* Retos finales de «elegir la operación» (MAT 2.1/2.2). Devuelve {text, ops:[3 opciones], correct, answer, why}. */
  EP.DATA.mathFinal = function (cycle) {
    const w = pick(kids), t = pick(things);
    if (cycle === 1) {
      const a = R(18, 35), b = R(6, 12);
      return { text: `${w} tiene ${a} ${t} y regala ${b}. ¿Cuántas le quedan?`, ops: [`${a} − ${b}`, `${a} + ${b}`, `${a} + ${a}`], correct: 0, answer: a - b, why: "Regalar es quitar: se resta." };
    }
    if (cycle === 2) {
      const n = R(4, 8), p = pick([4, 5, 6]);
      return { text: `${w} llena ${n} cajas con ${p} ${t} en cada caja. ¿Cuántas ${t} hay en total?`, ops: [`${n} + ${p}`, `${n} × ${p}`, `${n * p} ÷ ${p}`], correct: 1, answer: n * p, why: "Grupos iguales: se multiplica." };
    }
    const n = R(4, 7), p = pick([12, 15, 20]), c = R(5, 15), te = pick(eat);
    return { text: `${w} compra ${n} paquetes de ${p} ${te} y se come ${c}. ¿Cuántas le quedan?`, ops: [`${n} × ${p} − ${c}`, `${n} + ${p} − ${c}`, `${n} × ${p} + ${c}`], correct: 0, answer: n * p - c, why: "Primero se multiplican los paquetes y después se resta lo que se come." };
  };
})();
