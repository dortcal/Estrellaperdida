/* Portada, selección de ciclo, cinemática de introducción (vídeo Opuscar si existe; si no, cinemática del propio juego) */
(function () {
  const { h } = EP.U, A = EP.Art, D = () => EP.DATA;
  let t = 0;
  function bgFloat(ctx, big) {
    t = EP.Game.t; const m = EP.State.S().reduceMotion ? 0 : 1;
    ctx.drawImage(A.get('bg_title'), 0, 0);
    A.draw(ctx, 'brumo', {}, 300 + Math.sin(t * .5) * 14 * m, 330 + Math.sin(t * .9) * 8 * m, { s: big ? 1.5 : 1.25 });
    A.draw(ctx, 'chispa', { mood: 'happy' }, 760 + Math.cos(t * .8) * 14 * m, 250 + Math.sin(t * 1.1) * 10 * m, { s: 1.1, rot: Math.sin(t) * .08 * m });
    A.draw(ctx, 'baifo', { sack: true }, 1000, 600 + Math.sin(t * 2) * 2 * m, { s: 1.35 });
    EP.Fx.drawSnow(ctx);
  }
  function help() {
    EP.UI.modal(h('div', null, h('h2', null, 'Cómo se juega'),
      h('div', { class: 'row', style: { display: 'block', lineHeight: 1.5 } },
        h('p', null, 'Ayuda a Chispa y a Baifito a recuperar la estrella que se tragó Brumo. Cada prueba da hasta 3 luces.'),
        h('p', null, h('span', { class: 'key' }, '◀'), ' ', h('span', { class: 'key' }, '▶'), ' mover · ', h('span', { class: 'key' }, 'ESPACIO'), ' o ', h('span', { class: 'key' }, 'ENTER'), ' lanzar / elegir.'),
        h('p', null, 'También puedes tocar o hacer clic en la pantalla, o usar los botones grandes. Funciona con Makey Makey (flechas + espacio).'),
        h('p', null, 'Pantalla completa: en ordenador y Android, el botón de la esquina superior derecha. En iPhone o iPad, pulsa Compartir y «Añadir a pantalla de inicio»; así se abre sin barras del navegador.'),
        h('p', null, 'Equivocarse no pasa nada: el juego te explica la regla y vuelves a intentarlo. En Opciones hay modo tranquilo (sin prisa).')),
      EP.UI.btn('¡Entendido!', { def: true, cls: 'sm', onclick: () => EP.UI.closeModal() })));
  }
  EP.Scenes.title = {
    enter() {
      EP.Audio.music('noche'); EP.Fx.initSnow();
      const root = EP.UI.root(); const cur = EP.State.resume(), hist = EP.State.store().sessions;
      const col = h('div', { class: 'abs center', style: { top: '40px', width: '900px', textAlign: 'center' } },
        h('div', { class: 'title-logo' }, 'La Estrella', h('br'), 'Perdida', h('small', null, 'NAVIDAD EN CANARIAS')));
      const btns = h('div', { class: 'abs', style: { left: '50%', transform: 'translateX(-50%)', top: '420px', display: 'flex', flexDirection: 'column', gap: '18px', width: '420px' } });
      const play = EP.UI.btn('▶  JUGAR', { cls: 'red', def: true, style: { fontSize: '44px' }, onclick: () => this.pickCycle() }); btns.appendChild(play);
      if (cur) btns.appendChild(EP.UI.btn('Continuar partida · ' + cur.code, { cls: 'sm', onclick: () => EP.Game.go('map') }));
      btns.appendChild(h('div', { style: { display: 'flex', gap: '14px' } }, EP.UI.btn('Cómo se juega', { cls: 'ghost', onclick: help }), hist.length ? EP.UI.btn('Informes', { cls: 'ghost', onclick: () => EP.Game.go('report', { saved: 0 }) }) : null));
      EP.UI.add(col, btns);
      root.appendChild(h('div', { class: 'abs', style: { left: '18px', top: '14px', fontSize: '14px', color: 'rgba(255,255,255,.6)' } }, 'Prueba piloto · Primaria · Currículo de Canarias (LOMLOE)'));
      /* Aviso al inicio en iPhone/iPad: instalar la app en la pantalla de inicio (Safari no ofrece pantalla completa) */
      const ua = navigator.userAgent, isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
      if (isIOS && !standalone) {
        const close = () => card.remove();
        const card = h('div', { role: 'dialog', 'aria-label': 'Instalar la app', style: { position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: '560px', padding: '24px 28px', borderRadius: '22px', background: 'rgba(18,22,60,.97)', border: '3px solid #ffd166', boxShadow: '0 20px 60px rgba(0,0,0,.6)', color: '#fff', zIndex: 60, pointerEvents: 'auto' } },
          h('div', { style: { fontFamily: 'Lilita,Fredoka,sans-serif', fontSize: '30px', color: '#ffd166', marginBottom: '8px' } }, '¡Juega a pantalla completa!'),
          h('div', { style: { fontSize: '19px', lineHeight: 1.4, marginBottom: '12px' } }, 'Instala el juego en tu iPhone para que se abra sin barras del navegador:'),
          h('ol', { style: { fontSize: '18px', lineHeight: 1.5, margin: '0 0 16px 22px', padding: 0 } },
            h('li', null, 'Pulsa el botón Compartir ⬆︎ de Safari.'),
            h('li', null, 'Elige «Añadir a pantalla de inicio».'),
            h('li', null, 'Pulsa «Añadir» y abre el juego desde ese icono.')),
          h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: '12px' } },
            h('button', { class: 'ghost sm', onclick: close }, 'Seguir en Safari')));
        root.appendChild(card);
      }
      /* Pie de portada: autoría y licencia (CC BY-NC-ND 4.0). Insignia oficial desde licensebuttons.net; si no carga, queda el texto. */
      root.appendChild(h('footer', { class: 'abs', style: { left: '14px', bottom: '8px', width: 'max-content', maxWidth: '560px', padding: '6px 10px', borderRadius: '10px', background: 'rgba(18,22,60,.82)', textAlign: 'left', color: '#fff', fontSize: '12px', lineHeight: 1.3 } },
        h('div', { style: { fontWeight: 700, marginBottom: '3px' } }, 'Diseñado por David OZC · © David 2026 · Uso gratuito en centros educativos'),
        h('a', { href: 'https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es', target: '_blank', rel: 'noopener', style: { display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#fff', textDecoration: 'none' } },
          h('img', { src: 'https://licensebuttons.net/l/by-nc-nd/4.0/88x31.png', alt: 'Licencia Creative Commons CC BY-NC-ND 4.0', width: '66', height: '23', style: { display: 'block' } }),
          h('span', { style: { textAlign: 'left' } }, 'Reconocimiento - NoComercial - SinObraDerivada 4.0 Internacional'))));
    },
    pickCycle() {
      EP.UI.clear(); const root = EP.UI.root();
      root.appendChild(h('div', { class: 'abs center', style: { top: '70px', width: '1000px', textAlign: 'center' } }, h('div', { class: 'title-logo', style: { fontSize: '64px' } }, '¿Qué curso juega?'),
        h('div', { style: { marginTop: '10px', fontSize: 'calc(22px*var(--ts))', fontWeight: 600 } }, 'El juego ajusta las preguntas y la dificultad al ciclo.')));
      const row = h('div', { class: 'abs center', style: { top: '250px', display: 'flex', gap: '26px' } });
      [[1, 'Aprender las reglas básicas: r/rr, c/qu, m antes de p/b · sumas y restas · colores y objetos en inglés'], [2, 'b/v, g/j, h, tildes · tablas y problemas · colocar adornos (on, under, next to)'], [3, 'Tilde diacrítica, hiatos, -aba · fracciones, % y euros · instrucciones en dos pasos']].forEach(([c, d], i) => {
        const card = h('button', { class: 'panel', 'data-default': i === 1 ? '' : null, style: { width: '300px', height: '340px', textAlign: 'center', color: '#fff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', justifyContent: 'center' }, onclick: () => { EP.Audio.sfx('good'); EP.State.newSession(c); EP.Game.go('intro'); }, 'aria-label': D().cycles[c].name + ', cursos ' + D().cycles[c].cursos },
          h('div', { class: 'lilita', style: { fontSize: '70px', color: '#ffd166', lineHeight: 1 } }, ['1.º y 2.º', '3.º y 4.º', '5.º y 6.º'][c - 1].replace(' y ', ' – ')),
          h('div', { style: { fontSize: 'calc(26px*var(--ts))', fontWeight: 700 } }, D().cycles[c].name),
          h('div', { style: { fontSize: 'calc(17px*var(--ts))', fontWeight: 500, color: '#dfe4ff', lineHeight: 1.3 } }, d));
        row.appendChild(card);
      });
      EP.UI.add(row, h('div', { class: 'abs', style: { left: '30px', bottom: '28px' } }, EP.UI.btn('◀ Volver', { cls: 'ghost', onclick: () => EP.Game.go('title') })));
      setTimeout(() => { const f = document.querySelector('#ui [data-default]'); f && f.focus(); }, 50);
    },
    update(dt) { EP.Fx.update; }, draw(ctx) { bgFloat(ctx); }
  };

  /* ---------- Cinemática de introducción ---------- */
  let seq = 0, vid = null;
  EP.Scenes.intro = {
    enter() {
      seq++; const my = seq; EP.Audio.music(null); const root = EP.UI.root();
      const skip = EP.UI.btn('Saltar ▶▶', { cls: 'ghost sm', def: true, style: { position: 'absolute', right: '20px', bottom: '24px', zIndex: 5 }, onclick: () => this.finish() }); this.skip = skip;
      const V = EP.VIDEOS && EP.VIDEOS.intro;
      if (V) {
        vid = h('video', { src: V.src, playsinline: '', preload: 'auto', style: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', background: '#000', objectFit: 'contain' }, 'aria-label': 'Vídeo de introducción' });
        vid.onended = () => this.finish(); vid.onerror = () => { vid = null; this.cine(my); };
        const vv = vid; vv.ontimeupdate = () => { const c = (V.cues || []).find(c => vv.currentTime >= c[0] && vv.currentTime < c[1]); EP.UI.sub(c && EP.State.S().videoSubs ? c[2] : null, 'es'); };
        root.appendChild(vid); root.appendChild(skip); this.mode = 'video'; EP.Audio.init();
        const p = vid.play(); if (p && p.catch) p.catch(() => { root.removeChild(vid); vid = null; this.cine(my); });
        vid.volume = EP.State.S().muted ? 0 : Math.min(1, EP.State.S().voice + .2);
      } else { root.appendChild(skip); this.cine(my); }
    },
    async cine(my) {
      this.mode = 'cine'; this.t0 = EP.Game.t; this.phase = 0; EP.Audio.music('noche');
      const d = D().chispa; this.phase = 1;
      await EP.Voice.say('es_intro1', d.intro1); if (my !== seq) return; this.phase = 2; EP.Audio.sfx('brumo');
      await EP.U.sleep(500); if (my !== seq) return; this.phase = 3;
      await EP.Voice.say('es_intro2', d.intro2); if (my !== seq) return; await EP.U.sleep(400); if (my === seq) this.finish();
    },
    finish() { if (this.done) return; this.done = true; seq++; if (vid) { try { vid.pause(); } catch (e) {} vid = null; } EP.UI.sub(null); EP.Game.go('map', { first: true }); },
    exit() { this.done = false; seq++; if (vid) { try { vid.pause(); } catch (e) {} vid = null; } },
    update() {},
    draw(ctx) {
      if (this.mode === 'video') { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1280, 720); return; }
      const t = EP.Game.t - (this.t0 || 0), m = EP.State.S().reduceMotion ? 0 : 1; ctx.drawImage(A.get('bg_title'), 0, 0);
      const ph = this.phase || 0;
      if (ph <= 1) { A.draw(ctx, 'chispa', { mood: 'happy' }, 640 + Math.sin(t) * 20 * m, 330 + Math.sin(t * 1.7) * 14 * m, { s: 2 }); A.draw(ctx, 'baifo', { sack: true }, 330, 560, { s: 1.5 }); }
      else { const k = Math.min(1, (t - 12) / 1.2); const bx = EP.U.lerp(-200, 360, Math.max(0, Math.min(1, (t - 11) / 4))); A.draw(ctx, 'brumo', {}, 400 + Math.sin(t * .5) * 10 * m, 300, { s: 1.7 }); A.draw(ctx, 'chispa', { mood: 'sad' }, 900, 340 + Math.sin(t * 1.5) * 10 * m, { s: 1.7 }); A.draw(ctx, 'baifo', { sack: true }, 1050, 600, { s: 1.5 }); }
      EP.Fx.drawSnow(ctx);
    }
  };
})();
