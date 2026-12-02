# Verificación de mascotas, Arcade y juguetes — Techy OS 0.5.0

Fecha: 2 de diciembre de 2026.

## Alcance y método

Se verificaron los modelos con Vitest, las interacciones con React y Happy DOM y los dibujos SVG con renderizado e inspección visual mediante Inkscape. Las pruebas de arrastre despacharon `dragstart`, `dragover`, `drop` y `dragend` con un objeto `DataTransfer` compartido; también se probaron las alternativas de seleccionar y hacer clic.

Estas comprobaciones no equivalen a una revisión del diseño completo en un navegador real. Conviene confirmar el tamaño de las ventanas y el arrastre físico en Windows antes de publicar.

## Mascotas

Cinco compañeros principales: Michi, Cachorro, Capibara, Serpiente y Gallo. Las diez mascotas anteriores mantienen sus identificadores; las tres nuevas se añaden al catálogo. Capibara cuesta 120 Bytes, Serpiente 100 y Gallo 90.

- 24 pruebas unitarias de inventario, conservación de datos y audio.
- 25 grupos de comprobaciones DOM: selección, compras, cuidado, alimentación, colores, cambio de mascota, pausa cuando la ventana pierde el foco, guardado y limpieza al cerrar.
- 90 combinaciones de mascota y accesorio comprobadas en DOM y renderizadas: los 18 accesorios en cada uno de los cinco SVG.
- 25 dibujos adicionales con las cinco acciones de cuidado, conservando los tres accesorios equipados.
- Sonidos sintéticos propios para los cinco animales; no se invoca síntesis de voz humana para ellos.
- La comida se consume una ración a la vez, se compra con Bytes y se presenta como comida imaginaria del juego.

## Arcade

Dino a la carrera, Memoria de flechas y la corrección de Serpiente superaron 26 pruebas unitarias y 13 grupos de comprobaciones DOM.

Se verificó que mantener una tecla no produzca saltos o respuestas repetidas, que Tab y Enter sigan permitiendo usar botones, que perder el foco o cambiar de pestaña pause los temporizadores y que cerrar el juego los limpie.

### Dino a la carrera

Cada obstáculo superado suma 10 puntos. Un intento sin saltos ni obstáculos superados no permite cobrar recompensa. Se comprobaron colisiones, salto y aterrizaje, puntuación una sola vez por tronco, fin único y 40 obstáculos consecutivos mediante una estrategia de salto, incluyendo la velocidad máxima.

Hay un dinosaurio gratuito y cuatro dibujos comprables: Nube (45 Bytes), Sol (55), Pop (65) y Cosmos (75). Cambian el aspecto, conservan la misma dificultad y usan el inventario existente. Se verificaron la compra única, la conservación al volver a cargar, el rechazo por saldo insuficiente y el bloqueo de un segundo cargo por doble clic.

### Memoria de flechas

La secuencia crece una flecha por ronda. Solo las secuencias completas suman puntos. Se verificaron teclado y botones, errores que vuelven a mostrar la secuencia, final al tercer error, guardado único y rechazo de recompensa cuando no se ha completado ninguna secuencia.

### Serpiente

La partida termina al tocar cualquiera de los cuatro bordes o su propio cuerpo; no reaparece al otro lado. Puede entrar en la casilla que deja libre la cola cuando no está creciendo. Se verificaron el rechazo de giros opuestos, direcciones inválidas, reinicio, controles con etiquetas y el guardado solo después de dirigirla y conseguir una manzana.

## Los 18 niveles de juguetes

Se completaron los seis niveles de cada actividad. En total se ejecutaron 116 operaciones de arrastre y 45 colocaciones mediante clic. Todos los niveles notificaron el resultado una sola vez, incluso repitiendo la última acción.

| Actividad | Nivel | Objetivo completado | Errores introducidos y registrados |
|---|---:|---|---:|
| Rompecabezas | 1 | 4 piezas | 1 |
| Rompecabezas | 2 | 6 piezas | 1 |
| Rompecabezas | 3 | 9 piezas | 1 |
| Rompecabezas | 4 | 12 piezas | 1 |
| Rompecabezas | 5 | 16 piezas | 1 |
| Rompecabezas | 6 | 20 piezas | 1 |
| Caritas | 1 | 3 piezas | 2 |
| Caritas | 2 | 3 piezas | 2 |
| Caritas | 3 | 4 piezas | 2 |
| Caritas | 4 | 5 piezas | 2 |
| Caritas | 5 | 6 piezas | 2 |
| Caritas | 6 | 6 piezas | 2 |
| Máquina de pedidos | 1 | 3 pedidos | 2 |
| Máquina de pedidos | 2 | 4 pedidos | 2 |
| Máquina de pedidos | 3 | 4 pedidos | 2 |
| Máquina de pedidos | 4 | 4 pedidos | 2 |
| Máquina de pedidos | 5 | 5 pedidos | 2 |
| Máquina de pedidos | 6 | 6 pedidos, con código | 3 |

En Caritas se probaron una pieza de la categoría equivocada y una variante diferente de la requerida. En la máquina se probaron un producto equivocado, una cantidad incorrecta y, en el nivel 6, un código incorrecto. Se verificó que se puedan pagar todos los pedidos con las fichas disponibles, retirar las fichas, introducir el código en minúsculas, evitar compras duplicadas y rechazar fichas adicionales después de entregar el pedido.

El saldo de prueba permaneció en 531 Bytes durante los 18 niveles, sin ninguna actualización del perfil: las fichas de la máquina no gastan dinero del juego.

## Revisión visual y corrección

Se inspeccionaron los seis dibujos completos de rompecabezas, las seis caritas, todas las piezas de caritas, los cinco dibujos de dinosaurio y el paisaje del corredor. En Caritas se corrigió una superposición: los brazos ahora se dibujan detrás del cuerpo y los guantes permanecen dentro de su lienzo SVG.

`FACE_POS` se trasladó al modelo `toys.ts` y el catálogo de actividades a `ToyCatalog.tsx` para mantener separados los datos compartidos y los componentes que usa la recarga en desarrollo.
