# Informe de pruebas · La Estrella Perdida
Entorno: Chrome (headless, Playwright) servido por `http.server` y también por `file://`. Fecha: 4-dic-2026.

## Ejecutado (probado de verdad)
| Aspecto | Resultado |
|---|---|
| Sintaxis JS (`node --check`) | OK en todos los archivos |
| Portada → selección de ciclo → vídeo Opuscar (reproduce, `Saltar`) → mapa | OK (ciclo 1, 2, 3) |
| Buzón de las Cartas, partida completa | OK ciclos 1, 2, 3 (10 ítems, 3 luces); ruta de error con regla y «Seguir» probada en ciclo 2 |
| Batalla de Nieve, partida completa con fallos intencionados | OK ciclos 1, 2, 3 (2 luces con errores; pistas progresivas) |
| Mercadillo (inglés), partida completa | OK ciclos 1 (con fallos), 2, 3 (2 pasos) |
| Reto final (operación, carta con 2 faltas, inglés) → victoria → informe | OK ciclos 1, 2, 3 |
| Informe: niveles, «evidencia insuficiente» con n < 3 (parcial 3–4, completa desde 5), trazabilidad | visto en pantalla; ciclo 2 |
| Guardado y recarga (`Continuar`, luces conservadas) | OK |
| Pausa con Esc (abre y cierra), modo tranquilo, pulsación repetida de ESPACIO | OK, sin errores |
| Táctil/tablet 1024×768 (tap, cruceta visible solo al jugar) | OK tras corregir un fallo hallado: la cruceta tapaba «Saltar» |
| Carga por `file://` | OK, sin errores de consola |
| Errores de consola en todas las pruebas | ninguno |
| Voces mp3 Kokoro | 242 frases generadas |

## Revisado (leído, no ejecutado)
Impresión / PDF del informe (código revisado; descarga e impresión no probadas en navegador). Atajos de teclado H y R. Alto contraste y tamaño de texto (aplican variables CSS).

## No verificado
- Publicación real en GitHub Pages: **no se pudo subir** (token de GitHub no válido en la sesión). Rutas relativas y `file://` sí probados.
- Pizarra digital interactiva, Mac, Safari/Firefox, iPad real, Makey Makey.
- Calidad de oído de audio y música (no se puede escuchar aquí); solo se midió el vídeo: −14,8 LUFS, pico −1,5 dBFS.
- Rendimiento en equipos antiguos.
- Rutas de «perder todas las vidas» y abandono a mitad no tienen caso (no hay vidas; el error no penaliza); abandono con «Salir al mapa» no probado.
- Reproducción de vídeo en Safari/iOS (H.264+AAC, debería funcionar).
- Solo hay un vídeo (introducción); el final usa animación propia del juego.
