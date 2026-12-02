# Revisión de actividades e interacción — 0.5.0

## Correcciones de Mouse y Observación

- Los seis niveles de comparar tamaños presentan alternativas distintas. Los niveles avanzados acercan los tamaños para exigir una observación más precisa.
- Ordenar animales y frutas aumenta a 6, 8, 10, 12, 13 y 14 objetos. Las piezas y cajas son botones: se pueden arrastrar o elegir con clic/teclado. La selección tiene un indicador visible.
- Los clics correctos y objetos colocados se aceptan una sola vez, incluso si llegan varios eventos antes del siguiente render. Las equivocaciones se conservan cuando una respuesta incorrecta y una correcta llegan seguidas.
- Mantener y soltar sigue únicamente el puntero que inició el gesto. Perder el foco, cancelar el gesto o perder la captura lo interrumpe sin premios ni castigos. También admite mantener y soltar Espacio.
- Buscar con scroll suma desplazamientos pequeños; no exige un salto grande en un solo evento. La lista y sus objetos tienen etiquetas accesibles.
- Memoria protege las parejas y el cierre de tarjetas contra eventos repetidos o cambios de estado pendientes.
- Mouse, Observación y los retos de arrastrar páginas muestran las estrellas restantes del intento. Cada equivocación real resta una, con mínimo de cero.

## Arrastrar páginas

Se verificaron los seis niveles de mover ventanas, usar la barra de desplazamiento, explorar una página grande y ordenar páginas. El teclado ofrece un camino alternativo completo: Espacio toma, flechas mueven, Enter coloca y Escape cancela.

Mover una ventana y soltarla lejos del marco cuenta como una equivocación; colocar una página en un número incorrecto también. La navegación por el mapa y la barra permite movimientos parciales para explorar, sin penalizar cada parada. Un clic sin movimiento no completa los retos de arrastre. Cancelar o perder el foco restaura la posición inicial del gesto.

## Evidencia de verificación

Se utilizaron los componentes React reales cargados por Vite en HappyDOM. No se reemplazaron los componentes por simulaciones de sus resultados. Los relojes virtuales solo aceleran callbacks de animación o de mantenimiento para que las pruebas sean deterministas.

| Conjunto | Comprobaciones DOM | Cobertura principal |
|---|---:|---|
| Ciencias naturales | 40 | Treinta niveles, estrellas exactas, premios y repetición, desbloqueo, jardín por perfil y persistencia |
| Matemática y programación | 62 | Treinta y seis niveles matemáticos, veinticuatro de programación, setenta y dos mapas con editor real, detención y cierre |
| Mouse, páginas y observación | 111 | Todos los niveles, duplicados, arrastre y selección accesible, teclado, captura de puntero, cancelación, errores y estrellas |
| Preguntas de Extras | 35 | Cinco variantes por seis niveles, patrones y cantidades, errores seguidos, finalización única y premios por repetición |

En total, estos cuatro harness aprobaron 248 comprobaciones DOM. La revisión final de las preguntas de Extras no necesitó cambios de código: se completaron sus treinta niveles y se verificó que 1, 2, 3 y 4 equivocaciones producen 2, 1, 0 y 0 estrellas. Respuestas dobles y pulsaciones repetidas en Siguiente no duplican premios. Repetir con cero estrellas conserva el récord y no concede Bytes; una repetición aprobada aplica la recompensa normal de cuatro Bytes.

Las suites unitarias de los módulos revisados sumaron 43 pruebas aprobadas. La comprobación de TypeScript y el lint focal de los archivos modificados pasaron. Los SVG de Ciencias naturales se renderizaron y revisaron visualmente.

### Límites de esta revisión

HappyDOM comprueba estados, eventos y contenido; no realiza un diseño visual real. En este entorno no se verificaron posiciones finales con Chromium ni se escucharon voces del sistema. Las pruebas de geometría por puntero usan dimensiones controladas; las pruebas de teclado no dependen de ellas. El jardín y los contenidos no hacen llamadas de red.
