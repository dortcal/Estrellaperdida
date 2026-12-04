/* Voz: mp3 pregenerados con Kokoro-82M; si no existe el archivo → voz del navegador (speechSynthesis); siempre con subtítulos */
window.EP = window.EP || {};
EP.Voice = (function () {
  const S = () => EP.State.S();
  let audio = null, token = 0, voices = [];
  const synth = window.speechSynthesis;
  function loadVoices() { try { voices = synth ? synth.getVoices() : []; } catch (e) { voices = []; } }
  if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }
  function pickVoice(lang) {
    const want = lang === 'es' ? ['es-ES', 'es_ES', 'es'] : ['en-GB', 'en_GB', 'en'];
    for (const w of want) { const v = voices.find(v => (v.lang || '').replace('_', '-').toLowerCase().startsWith(w.toLowerCase())); if (v) return v; }
    return null;
  }
  function refresh() { if (audio) audio.volume = S().muted ? 0 : Math.min(1, S().voice); }
  function stop() { token++; try { if (audio) { audio.pause(); audio = null; } if (synth) synth.cancel(); } catch (e) {} }
  /* say(clave, texto, {lang:'es'|'en', slow, sub:true}) → Promise (se resuelve al terminar) */
  function say(key, text, o) {
    o = o || {}; stop(); const my = token; const lang = o.lang || (key.startsWith('en_') ? 'en' : 'es');
    if (S().subtitles && o.sub !== false && text) EP.UI && EP.UI.sub(text, lang);
    const readMs = Math.max(1400, (text || '').length * 62);
    if (S().muted || !S().voice) return EP.U.sleep(readMs).then(() => 'mute');
    return new Promise(res => {
      let done = false; const fin = r => { if (done) return; done = true; if (r === 'none' || r === 'timeout') setTimeout(() => res(r), readMs); else res(r); };
      const useSynth = () => {
        if (!synth || !text) return fin('none');
        try { const u = new SpeechSynthesisUtterance(text); const v = pickVoice(lang); if (v) u.voice = v; u.lang = lang === 'es' ? 'es-ES' : 'en-GB'; u.rate = o.slow ? .6 : .92; u.volume = Math.min(1, S().voice);
          u.onend = () => fin('synth'); u.onerror = () => fin('none'); synth.speak(u); setTimeout(() => fin('timeout'), 20000); } catch (e) { fin('none'); }
      };
      const file = key + (o.slow && EP.VOICES && EP.VOICES[key + '_slow'] ? '_slow' : '');
      if (EP.VOICES && EP.VOICES[file]) {
        const a = new Audio('assets/audio/voces/' + file + '.mp3'); audio = a; a.volume = Math.min(1, S().voice);
        a.onended = () => { if (token === my) fin('file'); }; a.onerror = () => { if (token === my) useSynth(); };
        const p = a.play(); if (p && p.catch) p.catch(() => { if (token === my) useSynth(); });
      } else useSynth();
    });
  }
  return { say, stop, refresh, hasSynth: () => !!synth };
})();
