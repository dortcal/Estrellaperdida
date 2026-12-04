/* Vídeos del juego (hechos con Opuscar). cues = [inicio, fin, texto] para subtítulos. */
window.EP = window.EP || {};
EP.VIDEOS = {
  intro: { src: 'assets/video/intro.mp4', cues: [
    [1.9, 4.5, 'Cada Navidad, una estrella ilumina la isla.'],
    [6.1, 8.9, 'Pero Brumo, la nube gruñona, se la ha tragado.'],
    [15.5, 18.2, 'Solo queda Chispa, un trocito de estrella.'],
    [19.5, 23.2, 'Ayúdala a encender tres luces: letras, números e inglés.'],
    [26.4, 28.7, 'Hay que encontrar… la estrella perdida.']
  ] },
  fase_ortografia: { src: 'assets/video/estrella-fase-ortografia.mp4', cues: [
    [4.4, 6.84, 'Muy bien. La isla vuelve a brillar.']
  ] },
  fase_mates: { src: 'assets/video/estrella-fase-mates.mp4', cues: [
    [4.4, 7.23, 'Eso es. Otra zona de la isla se enciende.']
  ] },
  fase_ingles: { src: 'assets/video/estrella-fase-ingles.mp4', cues: [
    [4.4, 8.06, 'Lo has conseguido. Vuelve la luz y el árbol de Navidad.']
  ] },
  final: { src: 'assets/video/estrella-final.mp4', cues: [
    [0.7, 3.89, 'Las tres luces ya brillan. Ahora, a la cumbre.'],
    [5.2, 7.88, 'Chispa sube hasta lo alto del Teide.'],
    [15.4, 17.59, 'Y la estrella vuelve al cielo.'],
    [19.6, 21.68, 'Ya llegan los Reyes Magos.']
  ] }
};
