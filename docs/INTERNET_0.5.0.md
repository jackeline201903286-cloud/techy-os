# Internet: seis niveles por capítulo

Esta actualización conserva los cinco capítulos de Internet y añade los niveles 4, 5 y 6 a cada uno. Son **15 niveles nuevos, con cuatro exploraciones por nivel**: 48 preguntas de elección y 12 actividades de ordenar tarjetas. Los niveles iniciales conservan sus actividades visuales.

## Contenido añadido

| Capítulo | Nivel 4: reconocer | Nivel 5: aplicar | Nivel 6: deducir |
|---|---|---|---|
| La red | Router, proveedor, servidor y recorrido desde casa | Ruta alternativa y relación entre red local e Internet | Fallos del enlace de salida o del destino; límites de los caminos alternativos |
| Correo de imágenes | Partes, orden, dirección y pieza ausente | Cuatro partes, duplicados, recuperación y etiquetas de destino | Cinco partes, retransmisión con TCP y reconstrucción tras incidencias |
| Cables bajo el mar | Fibra óptica, luz y conexiones entre lugares | Comparación de tiempos, distancias y prueba de ida y vuelta | Mediciones que cambian, suma de tiempos y condiciones de una ruta alternativa |
| Las direcciones | Relación entre nombres y direcciones; consulta de una tabla DNS | Nombre exacto, consulta y distinción entre nombre del sitio y ruta | Direcciones que cambian, varias direcciones y nombres parecidos que llevan a otro sitio |
| El candado | Información privada y alcance de HTTPS | Mensajes con premios, descargas inesperadas y ayuda de confianza | HTTPS en un sitio engañoso, identificación del sitio, contraseñas y cierre de sesión |

Cada exploración tiene una explicación que puede abrirse antes de responder. Leer, escuchar o tomarse tiempo no consume estrellas. La lectura en voz alta es opcional y utiliza el sistema de voz en español del programa; no se añadieron voces automáticas ni servicios externos.

## Interacción y accesibilidad

Las tarjetas de ordenamiento permiten **arrastrar a un espacio numerado o pulsar las tarjetas en orden**. Los botones ofrecen la misma alternativa mediante teclado. Una tarjeta colocada se acepta una sola vez. Una tarjeta externa al reto o un evento duplicado de una tarjeta ya colocada se ignora; colocar una tarjeta del reto en un orden o espacio incorrecto cuenta como una equivocación.

Las preguntas se bloquean después de una respuesta correcta. El botón de avance se habilita entonces. Se muestra el avance de las cuatro exploraciones y las estrellas restantes: tres al empezar y una menos por equivocación, con mínimo de cero. No existe límite de tiempo.

Los dibujos de red, paquetes, cable submarino, DNS y candado son SVG originales de esta actualización. El gráfico de red incluye una descripción accesible de sus enlaces y de los que están rotos. Las tablas tienen encabezados y los textos se ajustan al ancho disponible. Las direcciones de ejemplo se muestran en el navegador simulado del programa; no se visitan sitios ni se piden datos reales.

## Finalización, desbloqueo y Bytes

`InternetAdvanced` recibe `chapter`, `tier` y `onDone`. Al terminar llama **una sola vez a `onDone(totalDeErrores)`**, incluso si se pulsa dos veces el último botón. El componente admite `onMistake` opcional para observación, pero la integración de `InternetApp` utiliza únicamente el total final para no contar errores dos veces.

`InternetApp` convierte los errores en estrellas con la misma regla que el resto del programa. La calidad del intento y la dificultad completada se guardan por separado. Completar el nivel 4 con al menos una estrella abre el 5; terminar con cero estrellas permite repetir y no concede Bytes ni adelanta la dificultad. Un intento de cero estrellas tampoco elimina un récord anterior. Las recompensas y los premios por repetición utilizan el sistema compartido del perfil.

Los identificadores de progreso de los cinco capítulos se mantienen: `netz`, `post`, `meer`, `telefonbuch` y `schloss`. No se renombraron registros de partidas existentes. Las descripciones y explicaciones de los niveles nuevos están en `ADVANCED_HINTS` y `ADVANCED_LESSONS`; las tareas y reglas de ordenamiento están en `advancedModel.ts`.

## Precisiones de los modelos

Los recorridos dibujados son ejemplos reducidos. Una red real puede tener más equipos, protocolos y rutas. El archivo con piezas numeradas representa cómo organizar información, sin equiparar todas las partes dibujadas con un formato único de paquete real.

Las preguntas que mencionan retransmisión se refieren expresamente a TCP; no afirman que todas las aplicaciones recuperen datos de la misma manera. El DNS se presenta mediante una de sus funciones, consultar direcciones asociadas a nombres. La comparación de distancias fija explícitamente condiciones iguales; otras preguntas enseñan que distancia, ruta y esperas pueden cambiar el tiempo observado.

HTTPS protege la conexión y no certifica la veracidad de una página. Las actividades piden revisar además el nombre completo y el contexto de la solicitud. Todos los nombres de sitios usan el dominio reservado `.example`.

## Fuentes técnicas

Se consultaron fuentes primarias para revisar los conceptos. Los textos y dibujos educativos son propios; no se reprodujeron ilustraciones de estas fuentes.

- [RFC 2606 — Reserved Top Level DNS Names](https://www.rfc-editor.org/rfc/rfc2606): reserva `.example` para documentación y ejemplos.
- [RFC 1034 — Domain Names: Concepts and Facilities](https://www.rfc-editor.org/rfc/rfc1034): organiza la consulta de información asociada a nombres, incluidas direcciones de hosts y conjuntos de registros.
- [RFC 9293 — Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293): describe fiabilidad, secuenciación y retransmisión en TCP, así como el tratamiento de datos repetidos.
- [Ayuda de Google Chrome — Comprobar si la conexión de un sitio es segura](https://support.google.com/chrome/answer/95617?hl=es): explica las indicaciones de la conexión y la necesidad de revisar el sitio y las advertencias antes de compartir información.

## Verificación realizada

La suite `advancedModel.test.ts` aprobó **cuatro pruebas unitarias** sobre las 60 tareas: unicidad y validez de respuestas, orden de tarjetas, eventos repetidos/externos, conservación de opciones y nombres de ejemplo. Pasaron TypeScript y el lint de los archivos añadidos.

El harness externo `qa-internet-advanced050.mjs` cargó los componentes React reales mediante Vite en HappyDOM. Aprobó **28 comprobaciones DOM**:

- Finalización de los quince niveles nuevos y sus sesenta tareas, sin errores y con una sola llamada al finalizar.
- Ordenamientos mediante arrastre y botones; un espacio incorrecto resta una estrella, mientras que tarjetas externas o colocaciones duplicadas se ignoran.
- Intentos con 1, 2, 3 y 4 errores conservan el total y muestran 2, 1, 0 y 0 estrellas.
- Respuestas y avances dobles no duplican finalizaciones ni premios; cambiar capítulo/nivel reinicia el reto.
- Integración con perfil: haber completado el nivel 3 permite iniciar el 4 y mantiene bloqueado el 5; aprobar el 4 permite continuar al 5.
- Con «Todo desbloqueado», los cinco capítulos presentan seis botones accesibles y permiten iniciar el nivel 6.
- Terminar el 4 con cero estrellas conserva el récord anterior, no entrega Bytes y mantiene el 5 bloqueado.

**Límites:** HappyDOM verifica eventos, estados y contenido, pero no sustituye el diseño visual de un navegador real ni permite juzgar las voces instaladas en Windows. No se obtuvo una ejecución de Chromium en este entorno. La revisión de los quince niveles originales de Internet se realiza por separado de esta ampliación.
