// Genera tools/voices.json con TODAS las frases que lleva voz pregrabada (Kokoro).
// Uso: node tools/build_voice_list.js
global.window = global;
['curriculum','spelling','english','math'].forEach(f => require('../data/' + f + '.js'));
const D = EP.DATA, out = [];
const add = (name, lang, text) => out.push({ name, lang, text });
Object.entries(D.chispa).forEach(([k, t]) => add('es_' + k, 'es', t));
Object.entries(D.ginger).forEach(([k, t]) => add('en_' + k, 'en', t));
[1,2,3].forEach(c => {
  D.english[c].forEach(it => { add('en_' + it.id, 'en', it.say); add('en_' + it.id + '_slow', 'en', it.say); });
  D.spelling[c].forEach((it, i) => add('es_sp' + c + '_' + i, 'es', it[2].replace('{}', it[3])));
});
require('fs').writeFileSync(__dirname + '/voices.json', JSON.stringify(out, null, 1));
console.log(out.length + ' frases');
