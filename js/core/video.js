/* Reproductor de vídeos de Opuscar (fases y final). EP.Video.then(clave, cb) reproduce el vídeo
   a pantalla completa dentro del escenario y llama a cb al terminar, al saltarlo o si no se puede reproducir. */
window.EP = window.EP || {};
EP.Video = (function () {
  const { h } = EP.U;
  function then(key, cb) {
    const V = EP.VIDEOS && EP.VIDEOS[key];
    const host = document.getElementById('ui');
    if (!V || !host) return cb();
    EP.Voice.stop();
    let done = false, vid = null;
    const end = () => { if (done) return; done = true; try { if (vid) vid.pause(); } catch (e) {} EP.UI.sub(null); if (box.parentNode) box.parentNode.removeChild(box); cb(); };
    const skip = h('button', { class: 'ghost', style: { position: 'absolute', right: '18px', bottom: '18px', zIndex: 2 }, onclick: end }, 'Saltar ▶');
    const box = h('div', { style: { position: 'absolute', inset: '0', background: '#000', zIndex: 50 } });
    vid = h('video', { src: V.src, playsinline: '', preload: 'auto', style: { position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: '1280px', height: '720px', background: '#000', objectFit: 'contain' }, 'aria-label': 'Vídeo' });
    vid.onended = end; vid.onerror = end;
    vid.ontimeupdate = () => { const c = (V.cues || []).find(c => vid.currentTime >= c[0] && vid.currentTime < c[1]); EP.UI.sub(c && EP.State.S().videoSubs ? c[2] : null, 'es'); };
    vid.volume = EP.State.S().muted ? 0 : Math.min(1, EP.State.S().voice + .2);
    box.appendChild(vid); box.appendChild(skip); host.appendChild(box);
    try { EP.Audio.init(); } catch (e) {}
    const p = vid.play(); if (p && p.catch) p.catch(end);
  }
  return { then };
})();
