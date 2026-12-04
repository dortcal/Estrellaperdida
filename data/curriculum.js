/* La Estrella Perdida · Datos curriculares
 * Fuente: Decreto 211/2022, de 10 de noviembre (Canarias), BOC n.º 231 de 23/11/2022.
 * Los textos de "resumen" son paráfrasis breves para el profesorado, NO el texto oficial.
 * Consulta siempre la redacción literal del Decreto antes de usarlos en documentos institucionales.
 */
window.EP = window.EP || {};
EP.DATA = EP.DATA || {};

EP.DATA.cycles = {
  1: { name: "1.er ciclo", cursos: "1.º y 2.º", tag: "1C" },
  2: { name: "2.º ciclo", cursos: "3.º y 4.º", tag: "2C" },
  3: { name: "3.er ciclo", cursos: "5.º y 6.º", tag: "3C" }
};

/* Criterios usados. "evidence" indica el alcance real de lo que el juego puede observar. */
EP.DATA.criteria = {
  "LCL 5.1": {
    area: "Lengua Castellana y Literatura",
    title: "Producción de textos escritos con normas ortográficas y revisión",
    summary: {
      1: "Producir textos escritos de forma acompañada aplicando normas gramaticales y de ortografía natural (con atención al español de Canarias) y estrategias de revisión.",
      2: "Producir textos escritos de forma guiada aplicando normas gramaticales y ortográficas (con atención al español de Canarias) y estrategias de revisión.",
      3: "Producir textos escritos aplicando normas gramaticales y ortográficas (con atención al español de Canarias) y estrategias de planificación, redacción, revisión y edición."
    },
    evidence: "PARCIAL. El juego solo observa la aplicación de normas ortográficas en palabras y frases cortas, y la detección de faltas en una carta (reto final). No observa planificación, redacción ni producción de textos propios."
  },
  "LCL 9.1": {
    area: "Lengua Castellana y Literatura",
    title: "Reflexión sobre el funcionamiento de la lengua",
    summary: {
      1: "Formular conclusiones, de forma acompañada, sobre el funcionamiento de la lengua a partir de observar y manipular palabras.",
      2: "Formular conclusiones, de forma guiada, sobre el funcionamiento de la lengua (hipótesis y contraejemplos) a partir de observar y manipular palabras.",
      3: "Establecer generalizaciones sobre el funcionamiento de la lengua (hipótesis y contraejemplos) a partir de observar y manipular palabras, enunciados y textos."
    },
    evidence: "PARCIAL. El juego muestra la regla tras el error y registra si el alumno elige la grafía correcta; NO observa que el alumno formule o generalice la regla por sí mismo."
  },
  "MAT 2.1": {
    area: "Matemáticas",
    title: "Elección y aplicación de estrategias de resolución de problemas",
    summary: {
      1: "Reconocer alguna estrategia que resuelva problemas aritméticos, geométricos o lógicos y aplicarla para obtener soluciones.",
      2: "Elegir una estrategia para resolver problemas, justificar la elección y aplicarla (cambiando de estrategia si no funciona).",
      3: "Elegir de forma autónoma una estrategia, justificarla y aplicarla, perseverando con otras si la primera no funciona."
    },
    evidence: "PARCIAL. En el reto final el alumno elige entre operaciones/estrategias dadas. No se observa la justificación oral ni la perseverancia con otras estrategias."
  },
  "MAT 2.2": {
    area: "Matemáticas",
    title: "Elección y uso de las operaciones pertinentes en problemas",
    summary: {
      1: "Elegir y utilizar las operaciones pertinentes en problemas de estructura aditiva (suma y resta).",
      2: "Elegir y utilizar las operaciones pertinentes en problemas de estructura aditiva o multiplicativa.",
      3: "Elegir y utilizar las operaciones pertinentes en problemas que combinan estructura aditiva y multiplicativa."
    },
    evidence: "Los ítems de «problema» aportan evidencia directa de elegir y resolver la operación. Los ítems de «cálculo» solo aportan evidencia sobre el cálculo (saberes básicos de numeración y cálculo), no sobre la elección de la operación."
  },
  "LE 1.1": {
    area: "Lengua Extranjera: Inglés",
    title: "Comprensión de palabras y expresiones en textos orales",
    summary: {
      1: "Identificar e interpretar palabras y expresiones habituales en textos orales muy sencillos sobre temas cotidianos.",
      2: "Reconocer e interpretar el sentido global y palabras y frases breves y sencillas en textos orales sobre temas cotidianos.",
      3: "Reconocer, interpretar y analizar el sentido global y palabras y frases sencillas en textos orales sobre temas cotidianos."
    },
    evidence: "El juego observa si el alumno comprende instrucciones orales breves (objeto, color, lugar) y las ejecuta."
  },
  "LE 1.2": {
    area: "Lengua Extranjera: Inglés",
    title: "Estrategias para comprender (repetir, apoyos visuales y escritos)",
    summary: {
      1: "Seleccionar y aplicar, de forma guiada, estrategias elementales para captar el sentido global e identificar información explícita.",
      2: "Seleccionar y aplicar, de forma codirigida, estrategias básicas para captar el sentido global y procesar información explícita.",
      3: "Seleccionar, organizar y aplicar, de forma progresivamente autónoma, estrategias para captar el sentido global y procesar información explícita."
    },
    evidence: "PARCIAL. El juego registra el uso de REPEAT, audio lento y subtítulos, y si ayudan a acertar. Es una evidencia indirecta de estrategias."
  }
};

/* Niveles de desempeño observado (porcentaje de aciertos al primer intento). */
EP.DATA.levels = [
  { min: 90, id: 4, name: "Avanzado", color: "#2a9d5c" },
  { min: 70, id: 3, name: "Adecuado", color: "#4a90e2" },
  { min: 40, id: 2, name: "En proceso", color: "#e9a400" },
  { min: 0,  id: 1, name: "Insuficiente", color: "#d62839" }
];
EP.DATA.MIN_EVIDENCE = 5; // desde 5 ítems, valoración completa (3-4 parcial, 1-2 insuficiente)

/* Textos de Chispa (voz en español). Clave → texto. */
EP.DATA.chispa = {
  "intro1": "¡Hola! Soy Chispa, un trocito de la estrella de Navidad. Brumo, la nube gruñona, se ha tragado la estrella y las luces de la isla se han apagado.",
  "intro2": "Baifito y yo necesitamos tu ayuda. Supera tres pruebas para volver a encender las luces. ¡Después subiremos al Teide!",
  "mapa1": "Elige una prueba del mapa. Cada prueba te da hasta tres luces.",
  "mapa2": "¡Ya tenemos suficientes luces! Sube a la cumbre del Teide.",
  "mapa_bloqueado": "Necesitamos seis luces para subir al Teide. ¡Sigue jugando!",
  "ortografia_intro": "Es el Buzón de las Cartas. Atrapa en el saco de Baifito la letra correcta para completar cada palabra.",
  "mates_intro": "Es la Batalla de Nieve. Apunta al muñeco que tiene el resultado correcto y lanza la bola.",
  "ingles_intro": "Es el Mercadillo del Puerto. Ginger solo habla inglés. Escucha y cuelga el adorno en el árbol.",
  "final_intro": "¡Estamos en la cumbre del Teide! Brumo guarda la estrella. Resuelve los retos para devolverle la luz.",
  "acierto1": "¡Muy bien!",
  "acierto2": "¡Eso es!",
  "acierto3": "¡Perfecto!",
  "acierto4": "¡Genial!",
  "error1": "Casi. Mira la pista.",
  "error2": "No pasa nada. Fíjate en la regla.",
  "error3": "Vamos a intentarlo otra vez.",
  "racha": "¡Qué racha! ¡Sigue así!",
  "luz1": "¡Se enciende una luz!",
  "luz2": "¡Dos luces!",
  "luz3": "¡Tres luces! ¡Prueba perfecta!",
  "fin_prueba": "¡Prueba terminada! Mira cuántas luces has encendido.",
  "victoria": "¡Lo conseguimos! La estrella vuelve a brillar sobre la isla. ¡Feliz Navidad!",
  "reyes": "Y mira: ¡los Reyes Magos ya han visto la estrella y vienen de camino!",
  "pausa": "Pausa. Cuando quieras, seguimos.",
  "tranquilo": "Modo tranquilo activado: sin prisa y sin vidas."
};

/* Textos de Ginger (voz en inglés británico). */
EP.DATA.ginger = {
  "hello": "Hello! I'm Ginger. I only speak English. Listen carefully and decorate the tree!",
  "great": "Great job!",
  "yes": "Yes! That's right!",
  "wow": "Wow! Beautiful!",
  "oops": "Oops! Listen again.",
  "tryagain": "Not quite. Listen again, slowly.",
  "look": "Look! It's this one.",
  "done": "The tree looks amazing. Merry Christmas!"
};
