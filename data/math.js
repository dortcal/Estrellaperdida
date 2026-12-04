/* Matemáticas navideñas — «Batalla de nieve» (Prueba 2). Banco de plantillas por ciclo.
 * Cada plantilla genera un ítem: { id, cycle, tpl, kind:'calculo'|'problema', d:1-3, text, expr, answer, options:[{v,label}], hint, rule, visual, legend, dp }
 * - expr: operación exacta (+ - * /). answer sale de expr, así que enunciado, resultado y comprobación usan los mismos datos.
 * - 1.er ciclo (1.º y 2.º): 3 opciones. Nivel 1 hasta 20; niveles 2-3 hasta 100, sin llevadas. Apoyo visual con objetos (emoji) y leyenda.
 * - 2.º ciclo (3.º y 4.º): 4 opciones. Sin decimales.
 * - 3.er ciclo (5.º y 6.º): 4 opciones. Con decimales (euros con céntimos, décimas, km).
 * - Las etiquetas de las opciones muestran siempre los decimales del resultado (dp).
 * - kind 'problema' aporta evidencia de MAT 2.2 (elegir y usar la operación). 'calculo' solo cálculo.
 * - mathSession(cycle): 10 ítems de la partida, sin enunciados repetidos, con al menos 3 problemas.
 */
window.EP = window.EP || {};
EP.DATA = EP.DATA || {};

(function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const evalExpr = (e) => { if (!/^[0-9+\-*/(). ]+$/.test(e)) throw new Error('Expresión no válida: ' + e); return Function('"use strict"; return (' + e + ');')(); };
  const round = (v, dp) => Math.round(v * 10 ** dp) / 10 ** dp;
  const fmt = (v, dp) => round(v, dp).toFixed(dp).replace('.', ',');
  const row = (n, e) => e.repeat(n);
  const bund = (n) => '📦'.repeat(Math.floor(n / 10)) + '🍪'.repeat(n % 10);
  const LEG_BUND = '📦 = 10 · 🍪 = 1';
  const LEG_CROSS = '❌ = se quita';
  const LEG_BLANK = '⬜ = lo que falta';

  const KIDS = ['Lucía', 'Mateo', 'Daniel', 'Sara', 'Yeray', 'Aitana', 'Iker', 'Nerea', 'Tomás', 'Carmen'];
  // Sustantivos con género (para «¿Cuántos…?» / «¿Cuántas…?») y emoji de apoyo visual
  const MASC = [{ n: 'plátanos', e: '🍌' }, { n: 'mantecados', e: '🍪' }, { n: 'caramelos', e: '🍬' }, { n: 'turrones', e: '🍫' }, { n: 'regalos', e: '🎁' }, { n: 'adornos', e: '🔔' }];
  const FEM = [{ n: 'velas', e: '🕯️' }, { n: 'estrellas', e: '⭐' }, { n: 'luces', e: '💡' }, { n: 'bolas', e: '🔵' }, { n: 'galletas', e: '🍪' }, { n: 'campanas', e: '🔔' }];
  const SWEET = [{ n: 'mantecados', m: true }, { n: 'galletas', m: false }, { n: 'rosquetes', m: true }, { n: 'bombones', m: true }, { n: 'bienmesabes', m: true }];
  const LUGARES = ['el belén', 'la plaza', 'el árbol', 'el mercadillo', 'el cole'];

  /* Parejas sin llevada (suma) y sin enlace (resta) con números de dos cifras, todos ≤ 99 */
  const noCarry = () => { const t1 = R(1, 4), t2 = R(1, 4), u1 = R(0, 4), u2 = R(0, 5); return { a: 10 * t1 + u1, b: 10 * t2 + u2 }; };
  const noBorrow = () => { const t1 = R(2, 9), u1 = R(1, 9), t2 = R(1, t1 - 1), u2 = R(0, u1); return { a: 10 * t1 + u1, b: 10 * t2 + u2 }; };

  /* Distractores: valores enteros o con dp decimales, positivos, distintos del resultado. n = número de opciones. */
  function options(answer, extras, o) {
    const { n, dp, unit } = o;
    const fills = dp ? [0.1, -0.1, 0.5, -0.5, 1, -1, 2, -2] : [1, -1, 2, -2, 3, -3, 5, -5, 10, -10];
    const vals = [];
    const add = (v) => { const x = round(v, dp); if (x >= 0 && x !== answer && !vals.includes(x) && vals.length < n - 1) vals.push(x); };
    shuffle(extras || []).forEach(add);
    shuffle(fills).forEach((f) => add(answer + f));
    if (vals.length < n - 1) throw new Error('Faltan distractores para el resultado ' + answer);
    return shuffle([answer, ...vals]).map((v) => ({ v, label: fmt(v, dp) + (unit ? ' ' + unit : '') }));
  }

  const T = (tpl, kind, d, gen) => ({ tpl, kind, d, gen });

  /* ───── 1.er ciclo (1.º y 2.º): hasta 20 en el nivel 1; hasta 100 sin llevadas en los niveles 2-3 ───── */
  const C1 = [
    T('suma20', 'calculo', 1, () => { const a = R(2, 9), b = R(2, 9); return { expr: `${a}+${b}`, text: `${a} + ${b} = ?`, hint: `Empieza por ${Math.max(a, b)} y cuenta ${Math.min(a, b)} más.`, rule: 'Juntar cantidades es sumar.', extras: [a + b + 1, a + b - 1, a + b + 10, Math.abs(a - b)], visual: `${row(a, '🍪')} + ${row(b, '⭐')}` }; }),
    T('resta20', 'calculo', 1, () => { const a = R(11, 20), b = R(1, Math.min(9, a - 1)); return { expr: `${a}-${b}`, text: `${a} − ${b} = ?`, hint: `Cuenta hacia atrás ${b} desde ${a}.`, rule: 'Quitar es restar.', extras: [a - b + 1, a - b - 1, a + b, a - b + 10], visual: `${row(a - b, '🍪')}${row(b, '❌')}`, legend: LEG_CROSS }; }),
    T('quitar20', 'problema', 1, () => { const x = pick(MASC), w = pick(KIDS), a = R(6, 15), b = R(2, Math.min(8, a - 3)); return { expr: `${a}-${b}`, text: `${w} tiene ${a} ${x.n} y se come ${b}. ¿Cuántos le quedan?`, hint: '«Se come» es quitar: usa la resta.', rule: 'Si se quita, se resta.', extras: [a + b, a - b + 1, a - b - 1, a - b + 10], visual: `${row(a - b, x.e)}${row(b, '❌')}`, legend: LEG_CROSS }; }),
    T('juntar20', 'problema', 1, () => { const x = pick(MASC), w = pick(KIDS), a = R(3, 11), b = R(2, 9); return { expr: `${a}+${b}`, text: `${w} tiene ${a} ${x.n} y le regalan ${b} más. ¿Cuántos tiene ahora?`, hint: '«Le regalan más» es juntar: usa la suma.', rule: 'Si se junta, se suma.', extras: [a - b, a + b + 1, a + b - 1, a + b + 10], visual: `${row(a, x.e)} + ${row(b, x.e)}` }; }),
    T('doble10', 'calculo', 1, () => { const n = R(2, 9); return { expr: `${n}*2`, text: `¿Cuánto es el doble de ${n}?`, hint: `Es ${n} más ${n}. Cuenta los dos grupos.`, rule: 'El doble es sumar el mismo número dos veces.', extras: [2 * n + 1, 2 * n - 1, n + 1, n + 2], visual: `${row(n, '🎁')} + ${row(n, '🎁')}` }; }),
    T('completa10', 'calculo', 1, () => { const n = R(3, 9); return { expr: `10-${n}`, text: `${n} + ? = 10`, hint: `Cuenta con los dedos desde ${n} hasta 10.`, rule: 'Completar a 10: cuánto falta para llegar.', extras: [11 - n, 9 - n, n, n + 1], visual: `${row(n, '🍪')}${row(10 - n, '⬜')}`, legend: LEG_BLANK }; }),
    T('completa20', 'calculo', 2, () => { const n = R(11, 19); return { expr: `20-${n}`, text: `${n} + ? = 20`, hint: 'Primero llega a 10 y después sigue hasta 20.', rule: 'Completar la decena: cuánto falta para llegar.', extras: [21 - n, 19 - n, n, 22 - n], visual: `${row(n, '🍪')}${row(20 - n, '⬜')}`, legend: LEG_BLANK }; }),
    T('suma100', 'calculo', 2, () => { const { a, b } = noCarry(); return { expr: `${a}+${b}`, text: `${a} + ${b} = ?`, hint: `Suma las decenas (${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}) y después las unidades (${a % 10} + ${b % 10}).`, rule: 'Suma decenas con decenas y unidades con unidades.', extras: [a + b + 10, a + b - 10, a + b + 1, a + b - 1], visual: `${bund(a)} + ${bund(b)}`, legend: LEG_BUND }; }),
    T('resta100', 'calculo', 2, () => { const { a, b } = noBorrow(); return { expr: `${a}-${b}`, text: `${a} − ${b} = ?`, hint: `Quita primero las decenas (${Math.floor(b / 10) * 10}) y después las unidades (${b % 10}).`, rule: 'Resta decenas y luego unidades.', extras: [a - b + 10, a - b - 10, a - b + 1, a - b - 1], visual: `${bund(a)} − ${bund(b)}`, legend: LEG_BUND }; }),
    T('doble50', 'calculo', 2, () => { const n = R(6, 25); return { expr: `${n}*2`, text: `Doble de ${n} = ?`, hint: `Dobla las decenas (${Math.floor(n / 10) * 20}) y las unidades (${(n % 10) * 2}).`, rule: 'Doble de un número de dos cifras: se doblan decenas y unidades.', extras: [2 * n + 10, 2 * n - 10, 2 * n + 2, n + 2], visual: `${bund(n)} + ${bund(n)}`, legend: LEG_BUND }; }),
    T('mitad20', 'calculo', 2, () => { const n = 2 * R(1, 10); return { expr: `${n}/2`, text: `Mitad de ${n} = ?`, hint: 'Reparte en dos montones iguales.', rule: 'La mitad es repartir en dos partes iguales.', extras: [n / 2 + 1, n / 2 - 1, n * 2, n / 2 + 2], visual: `${row(n / 2, '🍪')} | ${row(n / 2, '🍪')}`, legend: 'Dos montones iguales' }; }),
    T('juntar100', 'problema', 2, () => { const { a, b } = noCarry(), x = pick(FEM), lugar = pick(LUGARES), w = pick(KIDS); return { expr: `${a}+${b}`, text: `En ${lugar} hay ${a} ${x.n}. ${w} añade ${b} más. ¿Cuántas hay en total?`, hint: '«Añade» es juntar: suma las decenas y después las unidades.', rule: 'Si se añade, se suma.', extras: [a + b + 10, a + b - 10, a + b + 1, a - b], visual: `${bund(a)} + ${bund(b)}`, legend: LEG_BUND }; }),
    T('quitar100', 'problema', 2, () => { const { a, b } = noBorrow(), x = pick(FEM), w = pick(KIDS); return { expr: `${a}-${b}`, text: `${w} tenía ${a} ${x.n} y regaló ${b}. ¿Cuántas le quedan?`, hint: '«Regaló» es quitar: usa la resta.', rule: 'Si se regala, se resta.', extras: [a + b, a - b + 10, a - b - 10, a - b + 1], visual: bund(a - b), legend: LEG_BUND }; }),
    T('parte100', 'problema', 2, () => { const { a, b } = noBorrow(), x = pick(FEM); return { expr: `${a}-${b}`, text: `En una bolsa hay ${a} ${x.n}. ${b} son de chocolate. ¿Cuántas son de otro sabor?`, hint: 'Si se quitan las de chocolate, se resta.', rule: 'Parte y todo: si al total se le quita una parte, queda la otra.', extras: [a + b, a - b + 10, a - b - 10, a - b + 1], visual: bund(a), legend: LEG_BUND }; }),
    T('comparar100', 'problema', 3, () => { const { a, b } = noBorrow(), x = pick(FEM), w = pick(KIDS), v = pick(KIDS.filter((k) => k !== w)); return { expr: `${a}-${b}`, text: `${w} tiene ${a} ${x.n} y ${v} tiene ${b}. ¿Cuántas más tiene ${w}?`, hint: 'Comparar es buscar la diferencia: usa la resta.', rule: 'Comparar dos cantidades: se resta la menor de la mayor.', extras: [a + b, a - b + 10, a - b - 10, a - b + 1], visual: `${bund(a)} y ${bund(b)}`, legend: LEG_BUND }; }),
    T('cambio100', 'problema', 3, () => { const { a, b } = noCarry(), x = pick(MASC), w = pick(KIDS); return { expr: `${a + b}-${a}`, text: `${w} tenía ${a} ${x.n}. Ahora tiene ${a + b}. ¿Cuántos le han dado?`, hint: 'Compara lo que tenía al principio con lo que tiene ahora.', rule: 'Si falta una parte, se busca restando.', extras: [a, a + b, b + 1, b - 1], visual: `${bund(a)} → ${bund(a + b)}`, legend: LEG_BUND }; }),
    T('complemento100', 'calculo', 3, () => { const a = 10 * R(1, 9); return { expr: `100-${a}`, text: `${a} + ? = 100`, hint: 'Cuenta de diez en diez hasta llegar a 100.', rule: 'Completar hasta 100: se cuenta de decena en decena.', extras: [a, 110 - a, 90 - a, 101 - a], visual: `${'📦'.repeat(a / 10)}${'⬜'.repeat(10 - a / 10)}`, legend: '📦 = 10 · ⬜ = 10 que faltan' }; })
  ];

  /* ───── 2.º ciclo (3.º y 4.º): tablas, sumas y restas hasta 9999, multiplicación y división. Sin decimales. ───── */
  const C2 = [
    T('tabla_facil', 'calculo', 1, () => { const a = pick([2, 3, 4, 5, 10]), b = R(2, 10); return { expr: `${a}*${b}`, text: `${a} × ${b} = ?`, hint: `Usa la tabla del ${a}: ${a} × ${b} son ${b} grupos de ${a}.`, rule: `Tabla del ${a}.`, extras: [a * (b + 1), a * (b - 1), a + b, a * b + a] }; }),
    T('tabla_dificil', 'calculo', 2, () => { const a = pick([6, 7, 8, 9]), b = R(3, 10); return { expr: `${a}*${b}`, text: `${a} × ${b} = ?`, hint: a === 9 ? 'En la tabla del 9, las cifras del resultado suman 9.' : `Descompón: ${a} × ${b} = ${a} × ${b - 1} + ${a}.`, rule: `Tabla del ${a}.`, extras: [a * (b + 1), a * (b - 1), a * b + 2, a * b - 2] }; }),
    T('division_inversa', 'calculo', 2, () => { const a = pick([3, 4, 5, 6, 8]), b = R(2, 9); return { expr: `${a * b}/${a}`, text: `${a * b} ÷ ${a} = ?`, hint: `¿Por cuánto hay que multiplicar ${a} para llegar a ${a * b}?`, rule: 'La división es la operación contraria de la multiplicación.', extras: [b + 1, b - 1, a, b + 2] }; }),
    T('suma_4cifras', 'calculo', 2, () => { const a = R(1200, 4800), b = R(120, 980); return { expr: `${a}+${b}`, text: `${a} + ${b} = ?`, hint: `Descompón ${b} en ${Math.floor(b / 100) * 100} y ${b % 100}.`, rule: 'Suma con descomposición.', extras: [a + b + 100, a + b - 100, a + b + 10, a + b - 10] }; }),
    T('resta_4cifras', 'calculo', 3, () => { const a = R(2400, 8800), b = R(205, 990); return { expr: `${a}-${b}`, text: `${a} − ${b} = ?`, hint: `Resta primero ${Math.floor(b / 100) * 100} y después ${b % 100}.`, rule: 'Resta por partes.', extras: [a - b + 100, a - b - 100, a - b + 10, a - b - 10] }; }),
    T('resta_3cifras', 'calculo', 1, () => { const a = R(120, 500), b = R(10, 99); return { expr: `${a}-${b}`, text: `${a} − ${b} = ?`, hint: `Quita primero las decenas de ${b} y luego las unidades.`, rule: 'Resta por partes.', extras: [a - b + 10, a - b - 10, a - b + 1, a - b - 1] }; }),
    T('grupos_iguales', 'problema', 1, () => { const x = pick(SWEET), w = pick(KIDS), n = R(3, 9), p = pick([3, 4, 5, 6]); return { expr: `${n}*${p}`, text: `${w} prepara ${n} bandejas con ${p} ${x.n} en cada una. ¿${x.m ? 'Cuántos' : 'Cuántas'} ${x.n} prepara en total?`, hint: 'Grupos iguales: usa la multiplicación.', rule: 'Grupos iguales: se multiplica.', extras: [n + p, n * p + p, n * p - p, p * (n + 2)] }; }),
    T('reparto_bolsas', 'problema', 2, () => { const x = pick(SWEET), w = pick(KIDS), n = R(3, 9), p = pick([3, 4, 5, 6, 8]); return { expr: `${p * n}/${p}`, text: `${w} reparte ${p * n} ${x.n} en bolsas iguales de ${p}. ¿Cuántas bolsas llena?`, hint: 'Repartir en grupos iguales: usa la división.', rule: 'Repartir en grupos iguales: se divide.', extras: [n + 1, n - 1, p * n, p] }; }),
    T('cajas_platanos', 'problema', 2, () => { const k = R(4, 9), total = 12 * k; return { expr: `${total}/12`, text: `En una finca de la isla se llenan cajas con 12 plátanos cada una. ¿Cuántas cajas hacen falta para ${total} plátanos?`, hint: `¿Cuántas veces cabe 12 en ${total}?`, rule: 'Llenar cajas de igual tamaño: se divide entre lo que cabe en cada una.', extras: [k + 1, k - 1, 12, k + 2] }; }),
    T('guagua_subidas', 'problema', 2, () => { const a = R(20, 40), b = R(5, 20), c = R(3, b); return { expr: `${a}+${b}-${c}`, text: `Una guagua lleva ${a} personas. En la parada del Puerto suben ${b} y bajan ${c}. ¿Cuántas personas van ahora en la guagua?`, hint: 'Primero suben (se suma) y después bajan (se resta).', rule: 'Dos pasos: primero se suma y después se resta.', extras: [a + b + c, a - b + c, a + b - c + 10, a + b - c - 10] }; }),
    T('teide_km', 'problema', 2, () => { const a = R(8, 19), b = R(6, 17); return { expr: `${a}+${b}`, text: `Un grupo recorre ${a} km el lunes por la Montaña del Teide y ${b} km el martes. ¿Cuántos km recorre en total?`, hint: 'Son dos tramos: súmalos.', rule: 'Juntar dos cantidades: se suma.', extras: [a + b + 10, a + b - 10, Math.abs(a - b), a + b + 1] }; }),
    T('adorno_cambio', 'problema', 2, () => { const a = R(2, 9), pr = pick([2, 3, 4, 5]), c = R(2, 9), pag = a * pr + c; return { expr: `${pag}-${a}*${pr}`, text: `Un adorno cuesta ${pr} €. Compras ${a} y pagas con ${pag} €. ¿Cuánto te devuelven?`, unit: '€', hint: 'Primero calcula cuánto cuestan todos los adornos y después resta.', rule: 'Dos pasos: multiplicar y restar.', extras: [c + pr, c + 1, c - 1, a * pr] }; }),
    T('horas_minutos', 'calculo', 2, () => { const h = R(2, 9); return { expr: `${h}*60`, text: `¿Cuántos minutos son ${h} horas?`, hint: 'Una hora tiene 60 minutos: multiplica las horas por 60.', rule: 'Pasar horas a minutos: se multiplica por 60.', extras: [h * 6, h + 60, h * 50, h * 60 + 60] }; }),
    T('gofio_gramos', 'problema', 3, () => { const p = R(3, 9), g = pick([250, 500]); return { expr: `${p}*${g}`, text: `En el súper hay ${p} paquetes de gofio de ${g} g cada uno. ¿Cuántos gramos hay en total?`, hint: 'Multiplica el número de paquetes por los gramos de cada uno.', rule: 'Varios paquetes iguales: se multiplica.', extras: [p + g, p * g / 2, p * g + g, p * g * 2] }; }),
    T('mercadillo_quedan', 'problema', 3, () => { const a = R(10, 30), b = R(10, 30), c = R(10, 60), t = a + b + c; return { expr: `${t}-${a}-${b}`, text: `En el mercadillo había ${t} adornos. El sábado se vendieron ${a} y el domingo ${b}. ¿Cuántos quedan?`, hint: 'Suma lo vendido los dos días y réstalo del total.', rule: 'Varias ventas: se suman y se restan del total.', extras: [a + b, c, t - a + b, t] }; }),
    T('veces_mas', 'problema', 3, () => { const a = R(4, 15), k = pick([2, 3, 4]), w = pick(KIDS), v = pick(KIDS.filter((z) => z !== w)); return { expr: `${a}*${k}`, text: `${w} tiene ${a} mantecados. ${v} tiene ${k} veces más. ¿Cuántos mantecados tiene ${v}?`, hint: '«Veces más» es multiplicar.', rule: 'Veces más: se multiplica.', extras: [a + k, a * (k - 1), a * k + a, a * k + 10] }; })
  ];

  /* ───── 3.er ciclo (5.º y 6.º): fracciones, porcentajes, decimales y problemas de dinero ───── */
  const MASC_SWEET = SWEET.filter((x) => x.m);
  const C3 = [
    T('fraccion', 'calculo', 1, () => { const f = pick([[2, '1/2'], [3, '1/3'], [4, '1/4'], [5, '1/5'], [10, '1/10']]), n = f[0] * R(2, 10), q = n / f[0]; return { expr: `${n}/${f[0]}`, text: `${f[1]} de ${n} = ?`, hint: `Reparte ${n} en ${f[0]} partes iguales.`, rule: 'Una fracción de una cantidad: se divide entre el denominador.', extras: [q + 1, q - 1, q * 2, n - q] }; }),
    T('fraccion_problema', 'problema', 1, () => { const f = pick([[2, 'la mitad'], [4, 'la cuarta parte'], [5, 'la quinta parte']]), x = pick(MASC_SWEET), w = pick(KIDS), n = f[0] * R(2, 8), q = n / f[0]; return { expr: `${n}/${f[0]}`, text: `${w} se come ${f[1]} de los ${n} ${x.n} de la caja. ¿Cuántos se come?`, hint: `Reparte ${n} en ${f[0]} partes iguales y coge una.`, rule: 'Una parte de un todo: se divide el total entre las partes.', extras: [q + 1, q - 1, q * 2, n - q] }; }),
    T('por10', 'calculo', 1, () => { const A = R(11, 99); return { dp: 0, expr: `${A}/10*10`, text: `${fmt(A / 10, 1)} × 10 = ?`, hint: 'Al multiplicar por 10, la coma se mueve una cifra a la derecha.', rule: 'Por 10: los decimales se convierten en unidades.', extras: [A + 1, A - 1, A * 10, A + 10] }; }),
    T('entre10', 'calculo', 1, () => { const A = R(10, 99); return { dp: 1, expr: `${A}/10`, text: `${A} ÷ 10 = ?`, hint: 'Al dividir entre 10, la coma se mueve una cifra a la izquierda.', rule: 'Entre 10: las unidades pasan a décimas.', extras: [A / 10 + 1, A / 10 - 1, A / 100, A / 10 + 0.1, A / 10 - 0.1] }; }),
    T('tres_cuartos', 'calculo', 2, () => { const n = 4 * R(2, 10), q = n / 4; return { expr: `(${n}/4)*3`, text: `3/4 de ${n} = ?`, hint: `Primero calcula 1/4 de ${n}, que es ${q}. Después multiplica por 3.`, rule: 'Varias partes de una fracción: primero se halla una parte y luego se multiplica.', extras: [q, q * 2, q * 3 + 1, q * 3 - 1] }; }),
    T('porcentaje', 'calculo', 2, () => { const p = pick([10, 25, 50, 75]), n = 20 * R(1, 10), ans = n * p / 100, hint = { 10: 'El 10 % es dividir entre 10.', 25: 'El 25 % es la cuarta parte: divide entre 4.', 50: 'El 50 % es la mitad.', 75: 'El 75 % son tres cuartas partes: calcula el 25 % y multiplica por 3.' }[p]; return { expr: `${n}*${p}/100`, text: `${p} % de ${n} = ?`, hint, rule: `${p} % de una cantidad.`, extras: [ans + 1, ans - 1, ans * 2, n / 10] }; }),
    T('suma_dec', 'calculo', 2, () => { const ca = R(50, 600), cb = R(50, 600), s = (ca + cb) / 100; return { dp: 2, expr: `(${ca}+${cb})/100`, text: `${fmt(ca / 100, 2)} + ${fmt(cb / 100, 2)} = ?`, hint: 'Alinea las comas: céntimos con céntimos y euros con euros.', rule: 'Suma de decimales: alinea la coma.', extras: [s + 0.1, s - 0.1, s + 1, s - 1] }; }),
    T('mantecado', 'problema', 2, () => { const e = R(1, 3), c = pick([20, 25, 40, 50, 75, 80]), n = R(2, 6), cents = e * 100 + c, tot = cents * n; return { dp: 2, unit: '€', expr: `(${e}*100+${c})*${n}/100`, text: `Un mantecado cuesta ${fmt(cents / 100, 2)} €. ¿Cuánto cuestan ${n} mantecados?`, hint: `${cents} céntimos × ${n} = ${tot} céntimos, es decir, ${fmt(tot / 100, 2)} €.`, rule: 'Con decimales: se multiplica el precio de uno por el número de unidades.', extras: [tot / 100 + 0.1, tot / 100 - 0.1, tot / 100 + 1, tot / 100 - 1] }; }),
    T('cambio_euros', 'problema', 2, () => { const n = R(2, 4), e = R(1, 4), c = pick([20, 40, 50, 75]), cents = e * 100 + c, tot = cents * n, billete = tot < 1000 ? 10 : tot < 2000 ? 20 : 50, ans = (billete * 100 - tot) / 100; return { dp: 2, unit: '€', expr: `${billete}-(${cents})*${n}/100`, text: `Compras ${n} bienmesabes a ${fmt(cents / 100, 2)} € cada uno y pagas con ${billete} €. ¿Cuánto te devuelven?`, hint: `${cents} × ${n} = ${tot} céntimos, es decir, ${fmt(tot / 100, 2)} €. Resta esa cantidad de ${billete} €.`, rule: 'Cambio: se calcula el total y se resta del billete.', extras: [ans + 0.5, ans - 0.5, ans + 1, tot / 100] }; }),
    T('mult_dec', 'calculo', 3, () => { const A = R(11, 99), b = R(2, 9), s = A * b / 10; return { dp: 1, expr: `(${A}*${b})/10`, text: `${fmt(A / 10, 1)} × ${b} = ?`, hint: `Multiplica ${A} × ${b} = ${A * b} y pon una cifra decimal: la coma va delante de la última cifra.`, rule: 'Multiplicar un decimal: primero se multiplica como si fuera entero y después se coloca la coma.', extras: [s + 1, s - 1, s + 0.1, s - 0.1, A * b] }; }),
    T('guagua_cobro', 'problema', 3, () => { const n = R(3, 9), c = pick([120, 135, 150, 175]), tot = c * n * 2; return { dp: 2, unit: '€', expr: `${c}*${n}*2/100`, text: `Un billete de guagua cuesta ${fmt(c / 100, 2)} €. Cada una de las ${n} personas de un grupo hace 2 viajes. ¿Cuánto paga el grupo?`, hint: `Son ${n * 2} billetes en total. Multiplica ${n * 2} por ${fmt(c / 100, 2)} €.`, rule: 'Varios billetes con el mismo precio: se multiplica el precio por el número de billetes.', extras: [tot / 100 + 0.5, tot / 100 - 0.5, tot / 100 + 1, c / 100] }; }),
    T('porcentaje_grupo', 'problema', 3, () => { const p = pick([10, 25, 50, 75]), n = 20 * R(2, 10), ans = n * p / 100; return { expr: `${n}*${p}/100`, text: `Van ${n} alumnos al Teide. El ${p} % lleva bocadillo. ¿Cuántos alumnos llevan bocadillo?`, hint: `Calcula el ${p} % de ${n}.`, rule: 'Porcentaje de una cantidad: se multiplica por el porcentaje y se divide entre 100.', extras: [n - ans, ans + 5, ans * 2, n] }; }),
    T('comparar_km', 'problema', 3, () => { const ca = R(150, 300), cb = R(100, ca - 10), dif = ca - cb; return { dp: 2, unit: 'km', expr: `(${ca}-${cb})/100`, text: `Lucía camina ${fmt(ca / 100, 2)} km y Mateo camina ${fmt(cb / 100, 2)} km. ¿Cuántos km más camina Lucía?`, hint: `Resta con céntimos: ${ca} − ${cb} = ${dif}. Después pon la coma.`, rule: 'Comparar dos cantidades con decimales: se restan alineando la coma.', extras: [dif / 100 + 0.1, dif / 100 - 0.1, dif / 100 + 1, cb / 100] }; }),
    T('compra_dos_pasos', 'problema', 3, () => { const p = R(2, 4), pg = pick([120, 150, 180]), m = R(2, 5), pm = pick([60, 80, 125]), A = p * pg, B = m * pm, tot = A + B; return { dp: 2, unit: '€', expr: `(${p}*${pg}+${m}*${pm})/100`, text: `Compras ${p} paquetes de gofio a ${fmt(pg / 100, 2)} € cada uno y ${m} mantecados a ${fmt(pm / 100, 2)} € cada uno. ¿Cuánto pagas en total?`, hint: `Calcula cada compra por separado: ${A} céntimos de gofio y ${B} céntimos de mantecados. Después súmalos.`, rule: 'Dos compras: se calcula cada una y después se suman.', extras: [tot / 100 + 0.2, tot / 100 - 0.2, A / 100, B / 100] }; })
  ];

  const TPL = { 1: C1, 2: C2, 3: C3 };
  /* Partida: 10 ítems, de menos a más dificultad. Tipo: [dificultad, clase]. */
  const PLAN = [[1, 'calculo'], [1, 'problema'], [1, 'calculo'], [2, 'problema'], [2, 'calculo'], [2, 'problema'], [2, 'calculo'], [3, 'problema'], [3, 'calculo'], [3, 'problema']];
  let uid = 0;

  function build(cycle, t) {
    const g = t.gen(), dp = g.dp || 0, unit = g.unit || '', n = cycle === 1 ? 3 : 4;
    const answer = round(evalExpr(g.expr), dp);
    if (!isFinite(answer) || answer < 0) throw new Error('Resultado no válido en ' + t.tpl);
    return { id: '', cycle, tpl: t.tpl, kind: t.kind, d: t.d, text: g.text, expr: g.expr, dp, unit, answer, options: options(answer, g.extras, { n, dp, unit }), hint: g.hint, rule: g.rule, visual: g.visual || '', legend: g.legend || '' };
  }

  /* Ítem suelto de una dificultad (compatibilidad). */
  EP.DATA.mathMake = function (cycle, d) {
    const list = TPL[cycle].filter((t) => t.d === d), it = build(cycle, pick(list.length ? list : TPL[cycle]));
    it.id = 'm' + cycle + '-' + (++uid); return it;
  };

  /* Partida completa: sin enunciados repetidos y con varias plantillas distintas; al menos 3 problemas (MAT 2.2). */
  EP.DATA.mathSession = function (cycle) {
    const list = TPL[cycle], used = new Set(), seen = new Set(), out = [];
    for (const [d, kind] of PLAN) {
      const tiers = [
        list.filter((t) => t.d === d && t.kind === kind && !used.has(t.tpl)),
        list.filter((t) => t.d === d && !used.has(t.tpl)),
        list.filter((t) => t.kind === kind && !used.has(t.tpl)),
        list.filter((t) => t.d === d),
        list
      ];
      let it = null;
      for (const tier of tiers) {
        for (const t of shuffle(tier)) {
          for (let k = 0; k < 25 && !it; k++) { const c = build(cycle, t); if (!seen.has(c.text)) it = c; }
          if (it) break;
        }
        if (it) break;
      }
      if (!it) throw new Error('No hay ítems únicos para el ciclo ' + cycle);
      used.add(it.tpl); seen.add(it.text); it.id = 'm' + cycle + '-' + (++uid); out.push(it);
    }
    return out;
  };

  /* Reto final «elegir la operación» (MAT 2.1/2.2). Devuelve {text, ops:[3 operaciones], correct: índice, answer, why}. */
  EP.DATA.mathFinal = function (cycle) {
    const w = pick(KIDS);
    let text, correctOp, others, answer, why;
    if (cycle === 1) {
      const x = pick(MASC), a = R(10, 15), b = R(2, 5);
      if (Math.random() < .5) {
        text = `${w} tiene ${a} ${x.n} y regala ${b}. ¿Cuántos le quedan?`; correctOp = `${a} − ${b}`; others = [`${a} + ${b}`, `${a} + ${a}`]; answer = a - b; why = 'Regalar es quitar: se resta.';
      } else {
        text = `${w} tiene ${a} ${x.n} y le regalan ${b} más. ¿Cuántos tiene ahora?`; correctOp = `${a} + ${b}`; others = [`${a} − ${b}`, `${a} + ${a}`]; answer = a + b; why = 'Si se junta, se suma.';
      }
    } else if (cycle === 2) {
      const x = pick(SWEET), w2 = pick(KIDS), p = pick([4, 5, 6]), n = R(4, 8);
      if (Math.random() < .5) {
        text = `${w2} llena ${n} cajas con ${p} ${x.n} en cada caja. ¿${x.m ? 'Cuántos' : 'Cuántas'} ${x.n} hay en total?`; correctOp = `${n} × ${p}`; others = [`${n} + ${p}`, `${n * p} ÷ ${p}`]; answer = n * p; why = 'Grupos iguales: se multiplica.';
      } else {
        text = `${w2} reparte ${n * p} ${x.n} en bolsas de ${p} cada una. ¿Cuántas bolsas llena?`; correctOp = `${n * p} ÷ ${p}`; others = [`${n * p} × ${p}`, `${n * p} − ${p}`]; answer = n; why = 'Repartir en grupos iguales: se divide.';
      }
    } else {
      const x = pick(SWEET), n = R(4, 7), p = pick([12, 15, 20]), c = R(5, 15);
      text = `${w} compra ${n} paquetes de ${p} ${x.n} y se come ${c}. ¿${x.m ? 'Cuántos' : 'Cuántas'} le quedan?`; correctOp = `${n} × ${p} − ${c}`; others = [`${n} + ${p} − ${c}`, `${n} × ${p} + ${c}`]; answer = n * p - c; why = 'Primero se multiplican los paquetes y después se resta lo que se come.';
    }
    const ops = shuffle([correctOp, ...others]);
    return { text, ops, correct: ops.indexOf(correctOp), answer, why };
  };
})();
