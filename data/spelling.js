/* Ortografía navideña y canaria — «Copos de letras».
 * Cada ítem: [categoría, dificultad(1-3), frase con {} en el hueco, respuesta, opciones, regla, grabada?]
 * La frase completa (para el dictado) se obtiene sustituyendo {} por la respuesta.
 * El séptimo campo es opcional: false indica que la frase cambió respecto a la grabación pregrabada
 * (voces/es_spX_N.mp3), así que se lee con la voz del navegador. Los ítems nuevos (índice mayor que
 * el de las grabaciones) también usan la voz del navegador.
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
    ["ll-y", 1, "Canto un vi{}ancico en la plaza.", "ll", ["ll", "y"], "Villancico y villa se escriben con ll."],
    ["b-v", 1, "Cae la nie{}e sobre la isla.", "v", ["v", "b"], "Nieve se escribe con v: nieve, nevar, nevada."],
    ["b-v", 2, "El a{}rigo me da mucho calor.", "b", ["b", "v"], "Las sílabas bra, bre, bri, bro y bru se escriben con b: abrigo, libro, hombre."],
    ["b-v", 1, "Enciendo la {}ela de Navidad.", "v", ["v", "b"], "Vela (la de cera) se escribe con v."],
    ["g-gu", 2, "Mi hermano quiere un ju{}ete nuevo.", "gu", ["gu", "g"], "Con e, i el sonido suave de la g se escribe gu: juguete, guitarra."],
    ["g-gu", 1, "El {}orro de Papá Noel es rojo.", "g", ["g", "j"], "Con a, o, u el sonido suave se escribe g: gato, gorro, gusano."],
    ["ch", 1, "Tomo un {}ocolate caliente.", "ch", ["ch", "c"], "Chocolate se escribe con ch: dos letras que suenan como una sola."],
    ["c-z", 2, "Esta noche hay una {}ena especial.", "c", ["c", "s", "z"], "Cena se escribe con c: cena, cenar, cereal."],
    ["rr", 1, "Mi pe{}o juega en el jardín con la pelota.", "rr", ["rr", "r"], "Entre vocales, el sonido fuerte de la r se escribe rr: pe-rr-o."],
    ["r", 1, "En el recreo me como una pe{}a madura.", "r", ["r", "rr"], "Entre vocales, una sola r suena suave: pe-r-a, cara, mirar."],
    ["g-j", 1, "Para desayunar tomo {}ofio con leche.", "g", ["g", "j"], "Con a, o, u la g suena suave: gofio, gato, gorro. El gofio es de Canarias."],
    ["j", 1, "En el zoo vimos una {}irafa muy alta.", "j", ["j", "g"], "Con je y ji se escribe j: jirafa, jefe, jamón."],
    ["h", 1, "¡{}ola, amigos! Vamos a la playa.", "h", ["h", "j"], "La h no suena, pero se escribe: hola, hoy, hielo."],
    ["c-qu", 1, "Escribo una {}arta a los Reyes Magos.", "c", ["c", "qu"], "Con a, o, u el sonido /k/ se escribe c: carta, cama, cuna."],
    ["ll-y", 1, "Ayer {}ovió mucho en la isla.", "ll", ["ll", "y"], "Llover y lluvia se escriben con ll: llovió, lluvia."]
  ],
  2: [
    ["b-v", 2, "En{}uelvo los regalos con papel brillante.", "v", ["v", "b"], "Después de n se escribe v: envolver, invierno, invitar."],
    ["b-v", 2, "En in{}ierno hace mucho frío.", "v", ["v", "b"], "Después de n se escribe v: invierno, invitar, envolver."],
    ["b-v", 2, "Voy a in{}itar a mis primos a cenar.", "v", ["v", "b"], "Después de n se escribe v: invitar, invierno, envolver."],
    ["b-v", 2, "El {}urro lleva a la Virgen María.", "b", ["b", "v"], "Las palabras que empiezan por bu-, bur- o bus- se escriben con b: burro, buscar."],
    ["b-v", 2, "Mi {}isabuela hace dulces de Navidad.", "b", ["b", "v"], "Las palabras que empiezan por bi-, bis- o biz- se escriben con b: bisabuela, bizcocho, biblioteca."],
    ["b-v", 1, "Feliz Na{}idad a todos.", "v", ["v", "b"], "Navidad se escribe con v: Navidad, navideño, navidades."],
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
    ["tilde", 2, "Hoy es el {} día de clase del año.", "último", ["último", "ultimo"], "Último es esdrújula: siempre lleva tilde."],
    ["b-v", 2, "Los niños de Canarias {}uscan la estrella en el cielo.", "b", ["b", "v"], "Las palabras que empiezan por bu-, bur- o bus- se escriben con b: buscar, burro, busco."],
    ["b-v", 2, "Mi abuela prepara el {}izcocho más rico de Navidad.", "b", ["b", "v"], "Las palabras que empiezan por bi-, bis- o biz- se escriben con b: bizcocho, bisabuela, biblioteca."],
    ["g-j", 2, "Mi maestra es muy {}enerosa con todos.", "g", ["g", "j"], "Las palabras que empiezan por gen- se escriben con g: generoso, general, gente."],
    ["h", 2, "Mi primo {} ganado el concurso del belén.", "ha", ["ha", "a"], "Ha (del verbo haber) lleva h: ha ganado, ha llegado."],
    ["ll-y", 2, "Mi hermano {}ega tarde al colegio los lunes.", "ll", ["ll", "y"], "Llegar se escribe con ll: llega, llegó, llegamos."],
    ["tilde", 2, "Este verano visitamos {} en Gran Canaria.", "Gáldar", ["Gáldar", "Galdar"], "Gáldar es llana y acaba en -r: lleva tilde."],
    ["tilde", 2, "Escribo mi carta con un {} de colores.", "lápiz", ["lápiz", "lapiz"], "Lápiz es llana y acaba en -z: lleva tilde."],
    ["mayus", 2, "Vivo en {}ran Canaria, una isla muy bonita.", "G", ["G", "g"], "Los nombres propios llevan mayúscula inicial: Gran Canaria, Tenerife."],
    ["ch", 2, "Por la mañana comemos {}urros con miel.", "ch", ["ch", "c"], "Churros se escribe con ch: churro, chocolate, chiste."]
  ],
  3: [
    ["diacr", 2, "Mi abuela me hace un {} caliente.", "té", ["té", "te"], "Té (la bebida) lleva tilde; te (pronombre) no: te quiero."],
    ["diacr", 3, "¿Quién ha envuelto los regalos? {}, mi hermano.", "Él", ["Él", "El"], "Él (pronombre, esa persona) lleva tilde; el (artículo) no: el regalo."],
    ["diacr", 3, "Este regalo es para {}, dijo Ana.", "mí", ["mí", "mi"], "Mí (pronombre tras preposición) lleva tilde; mi (posesivo) no: mi carta."],
    ["diacr", 2, "¿{} has escrito la carta a los Reyes?", "Tú", ["Tú", "Tu"], "Tú (pronombre) lleva tilde; tu (posesivo) no: tu carta."],
    ["diacr", 2, "Quiero {} turrón, por favor.", "más", ["más", "mas"], "Más (cantidad) lleva tilde; mas (=pero) no la lleva."],
    ["diacr", 3, "{} llueve, iremos al belén con paraguas.", "Si", ["Si", "Sí"], "Si (conjunción condicional) no lleva tilde; sí (respuesta afirmativa) sí: «Sí, quiero».", false],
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
    ["tambien", 3, "Mi hermano canta {} que parece un ruiseñor.", "tan bien", ["tan bien", "también"], "Tan bien (dos palabras) indica cómo se canta; también (una palabra) significa «además».", false],
    ["tambien", 2, "Yo {} quiero cantar este villancico.", "también", ["también", "tan bien"], "También (una palabra) significa «además»."],
    ["hacia", 3, "Los Reyes Magos caminaban {} Belén.", "hacia", ["hacia", "hacía"], "Hacia (preposición: dirección) no lleva tilde; hacía (del verbo hacer) sí."],
    ["hecho", 2, "Ya he {} la carta a los Reyes.", "hecho", ["hecho", "echo"], "Hecho (de hacer) lleva h; echo es del verbo echar."],
    ["vaya", 3, "¡{} regalo tan bonito!", "Vaya", ["Vaya", "Valla", "Baya"], "Vaya (del verbo ir, también exclamación) se escribe con v y y."],
    ["haber", 3, "Vamos {} el belén del pueblo.", "a ver", ["a ver", "haber"], "A ver (a + ver) significa mirar; haber es otro verbo: «ha de haber»."],
    ["g-j", 2, "El mensa{}ero de los Reyes llegó al pueblo.", "j", ["j", "g"], "Las palabras terminadas en -jero se escriben con j: mensajero, extranjero, relojero."],
    ["g-j", 2, "Los niños van a reco{}er castañas.", "g", ["g", "j"], "Los verbos terminados en -ger se escriben con g: recoger, proteger, coger."],
    ["h", 2, "¡{}, qué susto me has dado!", "Ay", ["Ay", "Hay", "Ahí"], "Ay es una interjección (dolor o sorpresa); hay es del verbo haber; ahí es un lugar."],
    ["b-v", 2, "El Teide se cubre de nieve en in{}ierno.", "v", ["v", "b"], "Después de n se escribe v: invierno, enviar, invitar."],
    ["diacr", 3, "Los Reyes {} no han llegado a casa.", "aún", ["aún", "aun"], "Aún (=todavía) lleva tilde; aun (=incluso) no: aun así."],
    ["hiato", 2, "Mi abuela muele el {} para hacer gofio.", "maíz", ["maíz", "maiz"], "Maíz tiene hiato (a-í): la í tónica lleva tilde."],
    ["c-z", 2, "Esta es la primera ve{} que canto villancicos.", "z", ["z", "c"], "Vez se escribe con z: una vez, dos veces, otra vez."],
    ["s-x", 3, "Hicimos una e{}cursión al Teide.", "x", ["x", "s"], "Excursión se escribe con x: ex-cur-sión."],
    ["h", 2, "Por la noche {}ace frío en las cumbres del Teide.", "h", ["h", "j"], "Hace se escribe con h: hacer, hecho, hace."],
    ["ll-y", 3, "Ayer {}amé a mis primos para la cena de Nochebuena.", "ll", ["ll", "y"], "Llamar se escribe con ll: llamé, llamo, llamada."],
    ["b-v", 2, "Bailamos en la {}erbena de San Juan.", "v", ["v", "b"], "Verbena se escribe con v: verbena, vela, vuelta."]
  ]
};

/* Reto final · «La carta con faltas». Cada carta marca sus errores como [[mal|bien|otra opción incorrecta]].
 * Los errores son de contenido ortográfico del currículo; el resto del texto está escrito correctamente.
 * Ciclo 1: cartas sencillas (2 faltas). Ciclos 2 y 3: cartas más largas, con más faltas.
 * Ciclo 2 (3.º y 4.º): b/v, g/j, h, ll/y, r/rr, mayúsculas, acentuación.
 * Ciclo 3 (5.º y 6.º): además tildes diacríticas, hiatos, c/z y s/x.
 */
EP.DATA.letters = {
  1: [
    "Querido Rey Mago: este año quiero un [[tren|tren]] pequeño y una [[vufanda|bufanda]] roja. Dejo agua para los camellos y unos [[turones|turrones|turones]]. ¡Me porto bien!",
    "Queridos Reyes Magos: me gustaría un [[cuento|cuento]] de dragones y una [[vicicleta|bicicleta|bisicleta]] azul. Gracias por los [[rregalos|regalos|rregalos]]. ¡Os espero con ilusión!"
  ],
  2: [
    "Queridos Reyes Magos: este año me he portado [[bién|bien]] y ayudo en casa a mi madre. Os pido un libro de aventuras y un juego de mesa para jugar con mis primos. En Navidad [[bisitamos|visitamos]] a mis abuelos en La Laguna y comemos gofio con leche. Dejaré [[turron|turrón]] y un vaso de agua para los camellos. Mi hermana quiere una [[yama|llama]] de peluche, pero yo prefiero un cuento. Me gustaría [[azer|hacer]] un dibujo del Teide para vosotros.",
    "Querido Baltasar: ayer hizo mucho frío en el [[inbierno|invierno]] y los niños jugamos en la plaza. En el colegio aprendimos a escribir cartas con [[mayusculas|mayúsculas]] al principio de cada frase. Mi amiga pintó una [[pizara|pizarra]] con dibujos de estrellas. Por la noche, la [[jente|gente]] del pueblo canta villancicos y la estrella [[cayo|cayó]] sobre el belén. Un día te escribiré una carta más larga para contarte todo lo que hicimos en Canarias.",
    "Queridos [[reyes|Reyes]] Magos: este año he ayudado mucho en casa y he estudiado cada día. [[Bamos|Vamos]] a Belén en Navidad con mi familia y cantamos villancicos. Vi un camino de [[ormigas|hormigas]] en el jardín. Mi primo tiene un [[cabayo|caballo]] de juguete y yo le regalo un [[lapiz|lápiz]] de colores. Gracias por todo, Reyes Magos.",
    "Querida Seño: en el [[colejio|colegio]] hemos aprendido muchas cosas nuevas. El mercado estaba [[cerado|cerrado]] por la tormenta. Mi abuela [[bino|vino]] de La Gomera con un regalo. El niño [[ace|hace]] un muñeco de nieve en el Teide. Mi tía toca la [[musica|música]] en el coro de la iglesia.",
    "Querida Maestra: la [[yuvia|lluvia]] cayó toda la tarde y no pudimos salir al recreo. El [[ultimo|último]] día de clase fue muy bonito. Mi [[ermano|hermano]] pequeño canta en el coro del colegio. Mi familia viajó a [[tenerife|Tenerife]] para ver el mar. Me encanta mirar la [[tiera|tierra]] de los volcanes, que es negra y muy especial."
  ],
  3: [
    "Queridos Reyes Magos: yo [[se|sé]] que me he portado bastante bien este año. Este año no quiero [[mas|más]] juguetes, pero sí un telescopio para ver el cielo de Canarias. Espero que nos [[de|dé]] salud y mucha paz. ¿[[Tu|Tú]] sabes dónde están los regalos? Mi hermano hizo un dibujo [[estraordinario|extraordinario]] del Teide. Mi familia enciende las [[luzes|luces]] del árbol cada noche. Gracias por todo, y felices fiestas a todos los niños del mundo.",
    "Queridos Reyes Magos: el [[dia|día]] de Nochebuena fuimos al [[belen|belén]] de la iglesia. Mi [[tio|tío]] trae turrón y mazapán cada año. En el pesebre hay pastores, ovejas y una estrella muy brillante. En la calle vimos un [[jigante|gigante]] de cartón. Esta noche hacemos la [[zena|cena]] de Nochebuena en casa. ¿Quieres un [[te|té]] caliente mientras esperamos? Mañana, si el tiempo lo permite, volveremos a la plaza.",
    "Querida Seño: este curso he aprendido mucho sobre el [[volcan|volcán]] del Teide. Mi abuelo [[biene|viene]] cada domingo desde Telde en la guagua con su gofio. Mi tía me enseñó la [[istoria|historia]] de las islas mientras comíamos papas arrugadas. Corté el queso de cabra con un [[cuchiyo|cuchillo]] afilado. Mi tío toca la [[guitara|guitarra]] en las fiestas del pueblo. Mi maestra sabe [[esplicar|explicar]] muy bien cómo nacen las islas. Por eso quiero visitar el Teide con mi familia este verano.",
    "Querido Baltasar. [[ayer|Ayer]] fui a ver el belén de la plaza con mi familia. Caminábamos [[hacía|hacia]] el centro mientras sonaban villancicos. Me puse el gorro en la [[cabesa|cabeza]] porque hacía frío. Fue un día [[esepcional|excepcional]] para todos. Debemos [[protejer|proteger]] los volcanes y el mar. Mi perro está [[bivo|vivo]] y juega en el jardín. Gracias por tu ayuda, querido amigo.",
    "Queridos Reyes Magos: ¿quién dejó el paquete? [[El|Él]] fue mi abuelo, que vive en Gáldar. ¿Quieres un telescopio? [[Si|Sí]], quiero uno. Mi tía [[ace|hace]] los dulces de Navidad con miel de palma. Nos fuimos al [[estremo|extremo]] norte de la isla para ver el mar. En el zoo vimos una [[zebra|cebra]] de rayas negras. Vinieron [[mas|más]] de cien personas al belén del pueblo. Felices fiestas a todos, y gracias por la luz de la estrella."
  ]
};
