# La Estrella Perdida · Navidad en Canarias

Videojuego educativo web (Educación Primaria, 3 ciclos) del estudio **GAME LAB EDU**. Una nube gruñona, Brumo, se ha tragado la estrella de Navidad de la isla. Con ayuda de Chispa y Baifito, el alumnado recupera las luces superando tres pruebas arcade y sube al Teide para el reto final.

| Prueba | Mecánica | Área | Criterio principal |
|---|---|---|---|
| Buzón de las Cartas | atrapar con el saco de Baifito la letra correcta entre copos que caen | Lengua | LCL 9.1 |
| Batalla de Nieve | apuntar y lanzar la bola al muñeco con el resultado correcto | Matemáticas | MAT 2.2 |
| Mercadillo (Decorate the tree) | escuchar a Ginger en inglés y colgar el adorno (y lugar) correcto | Inglés | LE 1.1 / LE 1.2 |
| Cumbre del Teide (final) | elegir operación · corregir las faltas de una carta (2.º y 3.º ciclo: 5 cartas por ciclo) · instrucción en inglés | Interdisciplinar | MAT 2.1, LCL 5.1, LE 1.1 |

## Jugar
- **En línea (GitHub Pages)**: abre la URL publicada. No requiere instalación.
- **En local**: abre `index.html` (funciona también con doble clic). Para probar con servidor: `python3 -m http.server` y entra en `http://localhost:8000`.
- **Controles**: ◀ ▶ o A D mover · ESPACIO/Enter acción · H pista · Esc/P pausa · ratón o táctil · botones en pantalla (se muestran automáticamente en dispositivos táctiles) · compatible con Makey Makey.
- **Accesibilidad**: subtítulos, texto grande, alto contraste, reducir movimiento, modo tranquilo (sin prisa), volumen independiente de música, efectos y voz, repetición de audio y audio lento en inglés.

## Informe para el profesorado
Al terminar (o desde «Informe» en el mapa): niveles por criterio (1-2 ítems: evidencia insuficiente; 3-4: valoración parcial; 5 o más: valoración completa), errores por categoría, recomendaciones, intentos, matriz de trazabilidad e impresión / PDF. Datos anónimos (`ESTRELLA-<ciclo>-<n>`) guardados solo en el navegador (`localStorage`). Más en `docs/MATRIZ_TRAZABILIDAD.md`.

## Publicar en GitHub Pages (cuenta `estrellaperdida`)
1. Crea un repositorio público (p. ej. `estrellaperdida`) y sube **todo el contenido de esta carpeta** a la rama `main` (la carpeta debe quedar en la raíz: `index.html` junto a `js/`, `css/`, `data/`, `assets/`).
2. En GitHub: *Settings → Pages → Build and deploy → Deploy from a branch → `main` / `(root)` → Save*.
3. Espera 1–2 minutos y abre `https://estrellaperdida.github.io/<repositorio>/` (si el repositorio se llama igual que la cuenta, `https://estrellaperdida.github.io/`).
4. Comprueba: portada, voces (audio tras el primer clic), vídeo de introducción y el informe.
Todas las rutas son relativas: no hay que cambiar nada.

## Estructura
`index.html` · `css/` · `js/core` (estado, arte SVG, audio Web Audio, voz, entrada, UI, efectos) · `js/scenes` (título, mapa, tres pruebas, final, victoria, informe) · `data/` (currículo, ítems, vídeos) · `assets/` (fuentes, voces Kokoro, vídeo) · `tools/` (generación de voces y guion del vídeo Opuscar) · `docs/`.

## Tecnologías y licencias
Ver `CREDITS.md`. HTML5/CSS/JavaScript sin dependencias ni servidor. Gráficos SVG propios, sonido sintetizado, voces Kokoro pregrabadas con **voz del navegador como respaldo**.

## Límites que conviene conocer
- Una partida da evidencia **orientativa**; ningún criterio se declara «dominado». LCL 5.1, LCL 9.1, MAT 2.1 se observan solo de forma parcial (ver matriz).
- Los textos de criterios son paráfrasis del Decreto 211/2022: usa el texto oficial en documentos institucionales.
- El texto dinámico de mates y la carta del reto final usan la voz del navegador (sin mp3).
