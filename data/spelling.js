/* Ortografía navideña — «Copos de letras».
 * Cada ítem: [categoría, dificultad(1-3), frase con {} en el hueco, respuesta, opciones, regla]
 * La frase completa (para el dictado) se obtiene sustituyendo {} por la respuesta.
 * Criterios asociados (parcial): LCL 5.1 y LCL 9.1 (ver curriculum.js).
 */
window.EP = window.EP || {};
EP.DATA = EP.DATA || {};

EP.DATA.spelling = {
  1: [
    ["rr", 1, "Mi abuela compra tu{}ones de almendra.", "rr", ["rr", "r"], "Entre vocales, el sonido fuerte de la r se escribe rr: tu-rr-ones."],
    ["rr", 1, "La guita{}a suena muy bonito.", "rr", ["rr", "r"], "Entre vocales, el sonido fuerte de la r se escribe rr: guita-rr-a."],
    ["r", 1, "Abro el {}egalo con mucha ilusión.", "r", ["r", "rr"], "Al principio de la palabra el sonido fuerte se escribe con una sola r: regalo, rey."],
    ["r", 2, "La gui{}nalda tiene luces de colores.", "r", ["r", "rr"], "La rr solo va entre vocales. Aquí la r va después de i y antes de n: guirnalda."],
    ["c-qu", 1, "El {}amello de los Reyes Magos es muy alto.", "c", ["c", "qu"], "Con a, o, u el sonido /k/ se escribe c: camello, color, cuna."],
    ["c-qu", 1, "Me gusta el {}eso con membrillo.", "qu", ["c", "qu"], "Con e, i el sonido /k/ se escribe qu: queso, quiero."],
    ["c-qu", 1, "{}iero un regalo muy grande.", "Qu", ["Qu", "Cu"], "Con ie el sonido /k/ se escribe qu: quiero. Y al empezar la frase va mayúscula."],
    ["m-p-b", 1, "Suena la ca{}pana de la iglesia.", "m", ["m", "n"], "Antes de p y de b siempre se escribe m: campana, tambor, también."],
    ["m-p-b", 1, "El ta{}bor suena muy fuerte.", "m", ["m", "n"], "Antes de p y de b siempre se escribe m: tambor, campana, también."],
    ["mayus", 1, "Los {}eyes Magos vienen de Oriente.", "R", ["R", "r"], "Los nombres propios se escriben con mayúscula inicial: Reyes Magos."],
    ["mayus", 1, "Es de noche. {}a estrella brilla mucho.", "L", ["L", "l"], "Después de un punto se escribe mayúscula."],
    ["z", 1, "Me pongo los {}apatos nuevos.", "z", ["z", "c"], "Con za, zo, zu se escribe z: zapatos, zorro, zumo."],
    ["ll-y", 1, "Canto un vi{}ancico en la plaza.", "ll", ["ll", "y"], "Villancico se escribe con ll."],
    ["b-v", 1, "Cae la nie{}e sobre la isla.", "v", ["v", "b"], "Nieve se escribe con v. Es una palabra para recordar."],
    ["b-v", 2, "El a{}rigo me da mucho calor.", "b", ["b", "v"], "Las sílabas bra, bre, bri, bro y bru se escriben con b: abrigo, libro, hombre."],
    ["b-v", 1, "Enciendo la {}ela de Navidad.", "v", ["v", "b"], "Vela (la de cera) se escribe con v."],
    ["g-gu", 2, "Mi hermano quiere un ju{}ete nuevo.", "gu", ["gu", "g"], "Con e, i el sonido suave de la g se escribe gu: juguete, guitarra."],
    ["g-gu", 1, "El {}orro de Papá Noel es rojo.", "g", ["g", "j"], "Con a, o, u el sonido suave se escribe g: gato, gorro, gusano."],
    ["ch", 1, "Tomo un {}ocolate caliente.", "ch", ["ch", "c"], "Chocolate se escribe con ch: es una letra con dos signos."],
    ["c-z", 2, "Esta noche hay una {}ena especial.", "c", ["c", "s", "z"], "Cena se escribe con c."]
  ],
  2: [
    ["b-v", 2, "En{}uelvo los regalos con papel brillante.", "v", ["v", "b"], "Después de n se escribe v: envolver, invierno, invitar."],
    ["b-v", 2, "En in{}ierno hace mucho frío.", "v", ["v", "b"], "Después de n se escribe v: invierno, invitar, envolver."],
    ["b-v", 2, "Voy a in{}itar a mis primos a cenar.", "v", ["v", "b"], "Después de n se escribe v: invitar, invierno, envolver."],
    ["b-v", 2, "El {}urro lleva a la Virgen María.", "b", ["b", "v"], "Las palabras que empiezan por bu-, bur- o bus- se escriben con b: burro, buscar."],
    ["b-v", 2, "Mi {}isabuela hace dulces de Navidad.", "b", ["b", "v"], "Las palabras que empiezan por bi-, bis- o biz- (dos veces) se escriben con b: bisabuela, bizcocho."],
    ["b-v", 1, "Feliz Na{}idad a todos.", "v", ["v", "b"], "Navidad se escribe con v. Es una palabra para recordar."],
    ["b-v", 2, "Los pastores canarios llevan sus ca{}ras al belén.", "b", ["b", "v"], "Las sílabas bra, bre, bri, bro y bru se escriben con b: cabra, abrigo, libro."],
    ["g-j", 2, "Voy a esco{}er un regalo para mi madre.", "g", ["g", "j"], "Los verbos terminados en -ger y -gir se escriben con g: escoger, recoger, elegir."],
    ["g-j", 2, "El via{}e de los Reyes Magos es muy largo.", "j", ["j", "g"], "Las palabras terminadas en -aje se escriben con j: viaje, mensaje, paisaje."],
    ["g-j", 1, "El {}uego de mesa es muy divertido.", "j", ["j", "g"], "Con ja, jo, ju se escribe j: juego, jarra, jugar."],
    ["g-j", 2, "La {}ente canta villancicos en la plaza.", "g", ["g", "j"], "Las palabras que empiezan por gen- se escriben con g: gente, general, generoso."],
    ["h", 2, "Los Reyes {} llegado a Belén.", "han", ["han", "an"], "Han (del verbo haber) lleva h: han llegado, han venido."],
    ["h", 2, "{} muchos regalos bajo el árbol.", "Hay", ["Hay", "Ay", "Ahí"], "Hay (del verbo haber) indica que existe algo: hay regalos."],
    ["h", 2, "Vamos a {} galletas de jengibre.", "hacer", ["hacer", "acer"], "Hacer se escribe con h inicial, igual que hago, hizo, hecho."],
    ["ll-y", 2, "Las estrellas tienen mucho bri{}o.", "ll", ["ll", "y"], "Las palabras terminadas en -illo y -illa se escriben con ll: brillo, castillo, pastilla."],
    ["ll-y", 2, "Los re{}es Magos traen regalos.", "y", ["y", "ll"], "El plural de rey es reyes: la y se mantiene."],
    ["z-c", 1, "El camello come {}anahoria.", "z", ["z", "c"], "Con za, zo, zu se escribe z: zanahoria, zapato, zumo."],
    ["z-c", 2, "Las lu{}es del árbol brillan.", "c", ["c", "z"], "Si una palabra termina en z, en plural la z cambia a c: luz, luces."],
    ["m-p-b", 1, "El ca{}pesino lleva leña al portal.", "m", ["m", "n"], "Antes de p y de b siempre se escribe m: campesino, tambor, campana."],
    ["tilde", 2, "Montamos el {} en el salón.", "belén", ["belén", "belen"], "Belén es aguda y acaba en -n: lleva tilde."],
    ["tilde", 2, "Decoramos el {} de Navidad.", "árbol", ["árbol", "arbol"], "Árbol es llana y acaba en -l (no en n, s ni vocal): lleva tilde."],
    ["tilde", 2, "En lo alto del árbol hay un {} dorado.", "ángel", ["ángel", "angel"], "Ángel es llana y acaba en -l: lleva tilde."],
    ["tilde", 2, "El {} es mi dulce favorito.", "turrón", ["turrón", "turron"], "Turrón es aguda y acaba en -n: lleva tilde."],
    ["tilde", 3, "Feliz {} a todos.", "Navidad", ["Navidad", "Navidád"], "Navidad es aguda y acaba en -d: no lleva tilde. Las agudas solo llevan tilde si acaban en n, s o vocal."],
    ["tilde", 3, "Los {} Magos traen regalos a los niños.", "Reyes", ["Reyes", "Réyes"], "Reyes es llana y acaba en -s: no lleva tilde."],
    ["tilde", 3, "Un {} cuida las ovejas del belén.", "pastor", ["pastor", "pástor"], "Pastor es aguda y acaba en -r: no lleva tilde."],
    ["tilde", 2, "Cantamos {} de Navidad en el cole.", "música", ["música", "musica"], "Música es esdrújula: las esdrújulas siempre llevan tilde."],
    ["tilde", 2, "Los {} vuelan sobre el belén.", "pájaros", ["pájaros", "pajaros"], "Pájaros es esdrújula: siempre lleva tilde."],
    ["tilde", 2, "Hoy es el {} día de clase del año.", "último", ["último", "ultimo"], "Último es esdrújula: siempre lleva tilde."]
  ],
  3: [
    ["diacr", 2, "Mi abuela me hace un {} caliente.", "té", ["té", "te"], "Té (la bebida) lleva tilde; te (pronombre) no: te quiero."],
    ["diacr", 3, "¿Quién ha envuelto los regalos? {}, mi hermano.", "Él", ["Él", "El"], "Él (pronombre, esa persona) lleva tilde; el (artículo) no: el regalo."],
    ["diacr", 3, "Este regalo es para {}, dijo Ana.", "mí", ["mí", "mi"], "Mí (pronombre tras preposición) lleva tilde; mi (posesivo) no: mi carta."],
    ["diacr", 2, "¿{} has escrito la carta a los Reyes?", "Tú", ["Tú", "Tu"], "Tú (pronombre) lleva tilde; tu (posesivo) no: tu carta."],
    ["diacr", 2, "Quiero {} turrón, por favor.", "más", ["más", "mas"], "Más (cantidad) lleva tilde; mas (=pero) no la lleva."],
    ["diacr", 3, "{} llueve, iremos al belén en paraguas.", "Si", ["Si", "Sí"], "Si condicional no lleva tilde; sí (afirmación) sí: «Sí, quiero»."],
    ["diacr", 3, "Yo {} cantar villancicos en inglés.", "sé", ["sé", "se"], "Sé (del verbo saber) lleva tilde; se (pronombre) no: se lava."],
    ["diacr", 3, "Espero que Papá Noel nos {} muchos regalos.", "dé", ["dé", "de"], "Dé (del verbo dar) lleva tilde; de (preposición) no: carta de Navidad."],
    ["hiato", 2, "Pasamos el {} de Nochebuena en familia.", "día", ["día", "dia"], "Día tiene hiato (í-a): la vocal débil tónica lleva tilde."],
    ["hiato", 2, "Mi {} trae turrones cada Navidad.", "tío", ["tío", "tio"], "Tío tiene hiato (í-o): lleva tilde en la í."],
    ["hiato", 3, "Guardo los adornos en el {} del desván.", "baúl", ["baúl", "baul"], "Baúl tiene hiato (a-ú): lleva tilde en la ú."],
    ["hiato", 2, "La Virgen {} y San José llegan a Belén.", "María", ["María", "Maria"], "María tiene hiato (í-a): lleva tilde en la í."],
    ["aba", 2, "Los pastores canta{}an villancicos junto al fuego.", "b", ["b", "v"], "El pretérito imperfecto de los verbos en -ar termina en -aba(n): cantaban."],
    ["aba", 2, "Mi madre prepara{}a la cena de Nochebuena.", "b", ["b", "v"], "El pretérito imperfecto de los verbos en -ar termina en -aba: preparaba."],
    ["porque", 3, "¿{} brilla tanto la estrella?", "Por qué", ["Por qué", "Porque", "Porqué"], "En las preguntas se escribe por qué: separado y con tilde."],
    ["porque", 3, "Brilla tanto {} es una estrella mágica.", "porque", ["porque", "por qué", "porqué"], "Porque (junto y sin tilde) introduce la causa: es la respuesta a un «por qué»."],
    ["sino", 3, "No quiero juguetes, {} libros.", "sino", ["sino", "si no"], "Sino sirve para contraponer: no quiero A, sino B. Si no (separado) expresa condición."],
    ["sino", 3, "Iremos al belén {} llueve.", "si no", ["si no", "sino"], "Si no (separado) expresa condición: si no llueve, iremos."],
    ["tambien", 3, "Mi hermano canta {} que un ruiseñor.", "tan bien", ["tan bien", "también"], "Tan bien (dos palabras) compara; también (una palabra) significa «además»."],
    ["tambien", 2, "Yo {} quiero cantar este villancico.", "también", ["también", "tan bien"], "También (una palabra) significa «además»."],
    ["hacia", 3, "Los Reyes Magos caminaban {} Belén.", "hacia", ["hacia", "hacía"], "Hacia (preposición: dirección) no lleva tilde; hacía (del verbo hacer) sí."],
    ["hecho", 2, "Ya he {} la carta a los Reyes.", "hecho", ["hecho", "echo"], "Hecho (de hacer) lleva h; echo es del verbo echar."],
    ["vaya", 3, "¡{} regalo tan bonito!", "Vaya", ["Vaya", "Valla", "Baya"], "Vaya (del verbo ir, también exclamación) se escribe con v y y."],
    ["haber", 3, "Vamos {} el belén del pueblo.", "a ver", ["a ver", "haber"], "A ver (preposición + verbo ver) es mirar; haber es otro verbo: «ha de haber»."],
    ["g-j", 2, "El mensa{}ero de los Reyes llegó al pueblo.", "j", ["j", "g"], "Las palabras terminadas en -jero se escriben con j: mensajero, extranjero, relojero."],
    ["g-j", 2, "Los niños van a reco{}er castañas.", "g", ["g", "j"], "Los verbos terminados en -ger se escriben con g: recoger, proteger, coger."],
    ["h", 2, "¡{}, qué susto me has dado!", "Ay", ["Ay", "Hay", "Ahí"], "Ay es una interjección (dolor o sorpresa); hay es del verbo haber; ahí es un lugar."],
    ["b-v", 2, "El Teide se cubre de nieve en in{}ierno.", "v", ["v", "b"], "Después de n se escribe v: invierno, enviar, invitar."]
  ]
};

/* Reto final · «La carta con dos faltas». Cada carta tiene exactamente dos errores marcados [[mal|bien|otra opción incorrecta]]. */
EP.DATA.letters = {
  1: [
    "Querido Rey Mago: este año quiero un [[tren|tren]] pequeño y una [[vufanda|bufanda]] roja. Dejo agua para los camellos y unos [[turones|turrones|turones]]. ¡Me porto bien!",
    "Queridos Reyes Magos: me gustaría un [[cuento|cuento]] de dragones y una [[vicicleta|bicicleta|bisicleta]] azul. Gracias por los [[rregalos|regalos|rregalos]]. ¡Os espero con ilusión!"
  ],
  2: [
    "Queridos Reyes Magos: este año me he portado muy [[ien|bien|bién]] y ayudo en casa. Os pido una bicicleta y un libro de aventuras. Dejaré [[turron|turrón|turrón]] para vosotros.",
    "Querido Baltasar: hoy hace mucho frío en el [[inbierno|invierno|imbierno]]. Quiero un juego de mesa y un abrigo. Gracias por el [[biaje|viaje|viage]] tan largo."
  ],
  3: [
    "Queridos Reyes Magos: aunque este año he tenido algún despiste, me he esforzado mucho. [[Tu|Tú|Tù]] sabes que quiero un telescopio para mirar las estrellas. Os dejo un [[te|té|tè]] caliente.",
    "Queridos Reyes Magos: ¿[[porque|por qué|porqué]] no nos escribís una carta en inglés? Os pido un [[baul|baúl|baùl]] para guardar mis libros. Muchas gracias por todo."
  ]
};
