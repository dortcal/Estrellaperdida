// Plan de la fase de ortografía (Ñ): la isla está a oscuras salvo el pueblo ya terminado; se enciende la zona izquierda y Chispa celebra.
export const PLAN = {
  kind: 'phase', id: 'ortografia', dur: 12,
  prev: [],            // casas ya encendidas al empezar
  zone: [0, 1, 2, 3],  // casas que se encienden en esta fase (ola desde la ventana que se completa)
  lead: 3,             // casa de la ventana Ñ: aquí aterriza Chispa
  wave0: 2.4,          // segundo en que empieza la ola
  farAt: 3.0,          // ventanas del pueblo lejano (0 = ya encendidas)
  tree: false, title: false, kings: false,
  camX: -.12,
};
