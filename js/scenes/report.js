/* Informe para el profesorado: niveles por criterio (parcial desde 3 ítems, completa desde 5), errores, recomendaciones, trazabilidad, impresión/PDF y pie de autoría-licencia */
(function () {
  const { h, esc } = EP.U, D = () => EP.DATA, ST = () => EP.State;
  const ST_NAME = { spell: 'Buzón de las Cartas', math: 'Batalla de Nieve', english: 'Mercadillo (Decorate the tree)', final: 'Cumbre del Teide (reto final)' };
  const TRACE = [
    ['LCL 9.1', 'Buzón de las Cartas (atrapar copos de letras)', 'Atrapa la grafía correcta de cada palabra con el saco de Baifito', 'Ítem, categoría ortográfica, intentos, ayudas, acierto', '% de ítems acertados a la primera (n ≥ 5)'],
    ['LCL 5.1', 'Reto final: carta con faltas de ortografía', 'Localiza una palabra mal escrita y elige la grafía correcta', 'Falta corregida, intentos al elegir, falsas alarmas', 'Faltas corregidas / falsas alarmas (PARCIAL: no hay redacción)'],
    ['MAT 2.2', 'Batalla de Nieve (ítems de problema)', 'Lanza la bola al muñeco con el resultado correcto de un problema', 'Ítem, tipo (problema/cálculo), intentos, ayudas', '% de problemas acertados a la primera (n ≥ 5)'],
    ['MAT 2.1', 'Reto final: elegir la operación', 'Elige entre tres operaciones la que resuelve el problema', 'Intentos hasta acertar', 'Elección correcta a la primera (PARCIAL: 1 solo ítem)'],
    ['LE 1.1', 'Mercadillo + reto final en inglés', 'Escucha una instrucción y elige/cuelga el adorno (y lugar) correcto', 'Acierto, intentos, repeticiones, uso de subtítulos', '% de instrucciones ejecutadas a la primera (n ≥ 5)'],
    ['LE 1.2', 'Botones REPEAT, Slowly y subtítulos', 'Decide repetir o ralentizar el audio o mostrar el texto', 'Número de repeticiones y uso de apoyos', 'Descriptivo (evidencia indirecta; no se valora con nivel)']
  ];
  const fmtT = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ' min ' + (s % 60) + ' s'; };
  const lvl = l => h('span', { class: 'lvl', style: { background: l.color } }, l.name);
  function recs(c, sum) {
    const out = [], err = ST().errorsByCat(c.log);
    const sp = err.filter(e => e.st === 'spell').slice(0, 2); sp.forEach(e => out.push('Ortografía: reforzar «' + e.cat + '» (' + e.n + ' ítems con error o más de un intento). Trabajar la regla con ejemplos y contraejemplos.'));
    const ma = c.log.filter(e => e.crit === 'MAT 2.2' && !(e.ok && e.tries === 1)); if (ma.length) out.push('Matemáticas: ' + ma.length + ' problemas no acertados a la primera. Practicar a identificar la operación (juntar, quitar, grupos iguales, repartir) antes de calcular.');
    const ca = c.log.filter(e => e.crit === 'CALC' && !(e.ok && e.tries === 1)); if (ca.length) out.push('Cálculo: ' + ca.length + ' operaciones con error o ayuda. Revisar la tabla o estrategia de cálculo implicada.');
    const le = sum['LE 1.1']; if (le.n >= ST().EVID.parcial && le.pctFirst < 70) out.push('Inglés: comprensión oral con apoyo. Practicar vocabulario de objetos, colores y lugares con instrucciones breves y apoyo visual.');
    if (sum['LE 1.2'].repeats > 6) out.push('Inglés: el alumno recurre mucho a repetir el audio; es una buena estrategia, pero conviene ir reduciéndola con apoyos graduales.');
    if (!out.length) out.push('No se detectan dificultades destacadas en lo observado. Contrastar con otras evidencias de aula.');
    return out;
  }
  EP.Scenes.report = {
    enter(p) {
      p = p || {}; const store = ST().store(); let c = p.live && ST().cur() ? ST().cur() : (store.sessions[p.saved || 0] || ST().cur()); const root = EP.UI.root(); EP.UI.showPause(false); EP.Input.menu = true; EP.Input.set({});
      const back = () => EP.Game.go(p.live ? 'map' : 'title');
      if (!c) { EP.UI.add(h('div', { class: 'panel abs center', style: { top: '200px' } }, 'Todavía no hay partidas guardadas.'), EP.UI.btn('Volver', { cls: 'red', def: true, onclick: back })); return; }
      const sum = ST().summarize(c.log), box = h('div', { class: 'panel reportbox' });
      box.appendChild(h('h2', { style: { marginTop: 0 } }, 'La Estrella Perdida · Informe de sesión'));
      box.appendChild(h('div', null, h('b', null, 'Código anónimo: '), c.code, ' · ', h('b', null, 'Ciclo: '), D().cycles[c.cycle].name + ' (' + D().cycles[c.cycle].cursos + ')', ' · ', h('b', null, 'Áreas: '), 'Matemáticas, Lengua Castellana y Literatura, Inglés', ' · ', new Date(c.created).toLocaleString('es-ES'), c.done ? ' · Partida completada' : ' · Partida en curso'));
      const fld = (t, w) => h('span', { style: { display: 'inline-flex', alignItems: 'flex-end', gap: '6px', flex: w } }, h('b', null, t), h('span', { style: { flex: 1, minWidth: w.split(' ').pop(), borderBottom: '1.5px solid #000', minHeight: '22px' } }));
      box.appendChild(h('div', { class: 'printonly idbox' }, fld('Nombre y apellidos:', '3 1 230px'), fld('Curso y grupo:', '1 1 110px'), fld('Fecha:', '1 1 90px')));
      const L = c.lights || {}; box.appendChild(h('div', { style: { margin: '8px 0' } }, `Luces: Ortografía ${L.spell || 0}/3 · Matemáticas ${L.math || 0}/3 · Inglés ${L.english || 0}/3 · Reto final ${(c.final && c.final.lights) || 0}/3`));
      const EV = ST().EVID;
      box.appendChild(h('div', { class: 'note' }, 'Cómo se lee el nivel (nº de ítems por criterio): 0 = sin evidencia · 1–' + (EV.parcial - 1) + ' = evidencia insuficiente, no se valora · ' + EV.parcial + '–' + (EV.completa - 1) + ' = valoración parcial, provisional · ' + EV.completa + ' o más = valoración completa, solo referida a esta partida. El nivel usa el % de aciertos a la primera, sin ayudas. Una partida de juego aporta evidencia orientativa: no sustituye a la evaluación del criterio.'));
      box.appendChild(h('h2', null, 'Criterios de evaluación observados'));
      const tb = h('table', { class: 'rep' }, h('tr', null, ['Criterio', 'Qué observa el juego', 'Ítems', '1.er intento', 'Resultado'].map(x => h('th', null, x))));
      EP.State.CRITS.concat(['CALC']).forEach(k => { const s = sum[k], cr = D().criteria[k]; if (k === 'CALC') { tb.appendChild(h('tr', null, h('td', null, h('b', null, 'Cálculo')), h('td', null, 'Operaciones de cálculo (no son un criterio; ver MAT 2.2 para problemas).'), h('td', null, s.n), h('td', null, s.n ? s.pctFirst + ' %' : '–'), h('td', null, s.n ? 'Descriptivo' : 'Sin evidencia'))); return; }
        let res;
        if (s.status === 'sin-evidencia') res = 'Sin evidencia en esta partida';
        else if (s.status === 'insuficiente') res = h('span', null, 'Evidencia insuficiente (' + s.n + ' ' + (s.n === 1 ? 'ítem' : 'ítems') + '; mínimo ' + EV.parcial + ' para valorar)');
        else if (s.status === 'descriptivo') res = 'Descriptivo: ' + s.repeats + ' repeticiones/apoyos';
        else if (s.status === 'parcial') res = h('span', null, lvl(s.level), h('div', { style: { fontSize: '14px', marginTop: '4px' } }, 'Valoración parcial (provisional; valoración completa a partir de ' + EV.completa + ' ítems)'));
        else res = h('span', null, lvl(s.level), h('div', { style: { fontSize: '14px', marginTop: '4px' } }, 'Valoración completa de esta partida (no acredita dominio por sí sola)'));
        tb.appendChild(h('tr', null, h('td', null, h('b', null, k), h('div', { style: { fontSize: '14px' } }, cr.area)), h('td', null, h('div', null, cr.title), h('div', { style: { fontSize: '14px', opacity: .85 } }, cr.evidence)), h('td', null, s.n), h('td', null, s.n ? s.pctFirst + ' % (' + s.first + '/' + s.n + ')' : '–'), h('td', null, res))); });
      box.appendChild(tb);
      box.appendChild(h('div', { class: 'note' }, 'Criterios trabajados ≠ criterios con evidencia ≠ criterios dominados. Ningún criterio se declara «dominado» a partir de esta sola partida, ni con menos de ' + EV.completa + ' ítems.'));
      const err = ST().errorsByCat(c.log); box.appendChild(h('h2', null, 'Errores y dificultades detectadas'));
      box.appendChild(err.length ? h('ul', null, err.slice(0, 12).map(e => h('li', null, (ST_NAME[e.st] || e.st) + ' — ' + (e.q ? '«' + e.q + '»' + (e.ans ? ' (respuesta: ' + e.ans + ')' : '') : e.cat) + (e.n > 1 ? ' · ' + e.n + ' fallos' : ''))) ) : h('div', null, 'No se registraron errores ni segundos intentos.'));
      box.appendChild(h('h2', null, 'Recomendaciones de refuerzo')); box.appendChild(h('ul', null, recs(c, sum).map(r => h('li', null, r))));
      box.appendChild(h('h2', null, 'Intentos y evolución')); const at = h('table', { class: 'rep' }, h('tr', null, ['Prueba', 'Intento', '1.er intento', 'Luces', 'Puntos', 'Tiempo'].map(x => h('th', null, x))));
      (c.runLog || []).forEach(r => at.appendChild(h('tr', null, h('td', null, ST_NAME[r.st] || r.st), h('td', null, r.run), h('td', null, (r.first != null ? r.first : '–') + (r.n ? ' / ' + r.n : '')), h('td', null, r.lights != null ? r.lights : '–'), h('td', null, r.pts != null ? r.pts : '–'), h('td', null, r.ms ? fmtT(r.ms) : '–'))));
      box.appendChild(c.runLog && c.runLog.length ? at : h('div', null, 'Aún no se ha terminado ninguna prueba.'));
      if (store.sessions.length > 1) { box.appendChild(h('h2', null, 'Sesiones guardadas en este navegador')); box.appendChild(h('table', { class: 'rep' }, h('tr', null, ['Código', 'Ciclo', 'Fecha', 'Luces', ''].map(x => h('th', null, x))), store.sessions.map((s, i) => h('tr', null, h('td', null, s.code), h('td', null, D().cycles[s.cycle].name), h('td', null, new Date(s.created).toLocaleDateString('es-ES')), h('td', null, (s.lights.spell + s.lights.math + s.lights.english) + ' + ' + ((s.final && s.final.lights) || 0)), h('td', { class: 'noprint' }, EP.UI.btn('Ver', { cls: 'ghost sm', onclick: () => EP.Game.go('report', { saved: i }) })))))); }
      box.appendChild(h('h2', null, 'Matriz de trazabilidad')); box.appendChild(h('table', { class: 'rep' }, h('tr', null, ['Criterio', 'Mecánica del juego', 'Acción observable', 'Evidencia recogida', 'Indicador de logro'].map(x => h('th', null, x))), TRACE.map(r => h('tr', null, r.map((x, i) => h('td', null, i === 0 ? h('b', null, x) : x))))));
      box.appendChild(h('div', { class: 'note' }, 'Datos tratados de forma anónima y guardados solo en este navegador (almacenamiento local). Referencia curricular: Decreto 211/2022 (Canarias); los resúmenes de criterios son paráfrasis: consulta el texto oficial para documentos institucionales.'));
      /* Pie con autoría y licencia (CC BY-NC-ND 4.0). Va dentro del informe para que se vea también al imprimir.
       * Fondo claro y texto oscuro: legible en pantalla y en PDF. El texto de la licencia es el respaldo si la insignia no carga. */
      box.appendChild(h('footer', { style: { marginTop: '18px', padding: '10px 14px', background: '#fff', color: '#111', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '16px', lineHeight: 1.35 } },
        h('div', { style: { flex: '1 1 340px' } }, h('div', { style: { fontWeight: 700 } }, 'Diseñado por David OZC · © David 2026'), h('div', null, 'Juego educativo «La Estrella Perdida» para uso en centros educativos.')),
        h('a', { href: 'https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es', target: '_blank', rel: 'noopener', style: { display: 'inline-flex', alignItems: 'center', gap: '10px', color: '#111', textDecoration: 'none' } },
          h('img', { src: 'https://licensebuttons.net/l/by-nc-nd/4.0/88x31.png', alt: 'Licencia Creative Commons BY-NC-ND 4.0', width: '88', height: '31', style: { display: 'block' } }),
          h('span', { style: { textAlign: 'left' } }, 'Reconocimiento - NoComercial - SinObraDerivada 4.0 Internacional'))));
      root.appendChild(box);
      root.appendChild(h('div', { class: 'abs noprint', style: { left: '40px', top: '14px', display: 'flex', gap: '10px' } }, EP.UI.btn('◀ Volver', { cls: 'red sm', def: true, onclick: back }), EP.UI.btn('Imprimir / PDF', { cls: 'ghost sm', onclick: () => window.print() })));
    },
    draw(ctx) { ctx.fillStyle = '#0d1b4a'; ctx.fillRect(0, 0, 1280, 720); }
  };
})();
