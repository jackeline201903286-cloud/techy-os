# Validación de Techy OS 0.3.0

Fecha: 2 de diciembre de 2026. Base de trabajo: Techy OS 0.2.4. El paquete de actualización acumula también los cambios de 0.2.4 respecto de 0.2.3.

## Comprobaciones ejecutadas

| Comprobación | Resultado |
|---|---|
| TypeScript | Correcto, incluido en `npm run build` y ejecutado por separado durante la integración. |
| Pruebas unitarias | **206 aprobadas en 26 archivos**, mediante `npm run test:run`. |
| Lint | Sin errores. Una advertencia preexistente de Fast Refresh en `MouseGames.tsx`, que exporta también una función auxiliar. |
| Compilación de producción | Correcta: `npm run build`, 195 módulos transformados, `dist/` y service worker generados. |
| Dependencias | Sin dependencias de ejecución nuevas respecto de 0.2.4; se mantiene el archivo de versiones fijadas. |
| Interacción de componentes | Aprobada en DOM simulado con componentes React reales. Detalle abajo. |
| Navegador real y audio audible | Pendientes. No hubo un ejecutable de navegador utilizable; no se presenta la simulación como prueba visual. |

## Menú de colores y controles

El menú de Colores mágicos se monta fuera del contenedor que lo recortaba, pero su posición se ajusta a los límites de la actividad y de la pantalla. Mide su tamaño, adopta dos columnas cerca del borde, vuelve a medir al cambiar de contenido o tamaño y permite desplazamiento si el espacio no alcanza. La medida usa dimensiones sin la escala de la animación de entrada.

Se verificaron posición acotada con dimensiones simuladas, las ocho opciones presentes en el submenú, clase de dos columnas, cierre con Escape y clic exterior, y ausencia de las etiquetas alemanas de la captura. La disposición CSS final y la captura física del puntero necesitan revisión en un navegador real.

**El desbloqueo de los controles de ventana se conserva**, conforme a la aclaración de la usuaria. Se comprobó que Maximizar permanece oculto antes de ese desbloqueo y despacha la acción correcta cuando está habilitado.

## Pixel art y Música

Un recorrido inicial de **21 comprobaciones** cubre PixelArtApp, MusicaApp, el menú, WindowFrame y ParentGate. Otro recorrido con estado de perfil React real añade **11 comprobaciones de regresión**:

- Trazo de píxeles continuo sin huecos, borrado, Deshacer/Rehacer y reapertura.
- Ocultar cuadrícula sin cambiar píxeles; conservar título y cuadrícula al deshacer.
- Guardado del borrador incluso al cerrar inmediatamente.
- Guardar imagen crea un registro de imagen y su archivo en el perfil.
- Grabación musical de 32 notas mediante teclado o activación accesible; sin desbordamiento y con salida del modo Grabar.
- Conservación de patrón, melodía e instrumento entre aperturas.
- Cancelación de reproducción e intervalos al perder foco, silenciar o cerrar; no se emiten nuevas notas después de cerrar.

AudioContext y canvas se simularon en las regresiones. Se comprobaron llamadas, temporizadores y registros, **no la calidad audible, la codificación real del PNG ni el trazado visual del navegador**.

## Lenguaje, historias y observación

Se completaron los cinco retos guiados de Lenguaje: parejas de mayúscula/minúscula, iniciales, reconocimiento de palabras, construcción con letras y lectura de cuento. Incluyen Ñ/ñ, ÑU, NIÑO y letras repetidas. El cuento tiene tres páginas, menos de 60 palabras y dos preguntas literales.

Se comprobó el creador de historias con arrastre válido, rechazo de una tarjeta de rol equivocado, alternativa por selección, cuatro frases, guardado, sanitización y reapertura. Empezar otro borrador conserva el cuento guardado hasta pulsar Guardar.

Se completaron las doce diferencias en tres pares de jardines; los cuatro modelos de figura igual; y las cuatro rondas de mayor y menor tamaño. Volver a tocar una diferencia encontrada no penaliza.

La ruta se probó con desbloqueo secuencial, una sola finalización aunque haya doble clic, **112 Bytes** por primera partida perfecta, **4 Bytes** al repetir sin mejorar y conservación de las mejores estrellas. Los talleres libres no conceden premios.

Las **13 pruebas unitarias** de los modelos de lenguaje y observación cubren respuestas sin ambigüedad, letras españolas, 81 combinaciones de historias, contenido de lectura, importaciones, diferencias exactas, zonas de selección y tamaños sin empate.

## Estudio de programación

Se verificaron **cuatro grupos de interacción**:

1. Programas de bandera concurrentes, repeticiones visibles, evento al tocar independiente, Detener y Reiniciar.
2. Arrastre y orden de bloques, texto con Ñ, espera, aislamiento por personaje y evento, posiciones por puntero/teclado, guardado y reapertura.
3. Límites de tres personajes y doce bloques, protección del último personaje, bloqueo de edición mientras se reproduce y limpieza al salir.
4. Acceso desde PracticeHub, permanencia de los retos y taller anteriores, restauración de perfil y ausencia de premios en el estudio libre.

Las **8 pruebas unitarias** del modelo cubren importación, límites, intérprete, repetición, estados y aislamiento. El estudio usa guardado explícito con el botón Guardar historia.

## Mascotas

**13 comprobaciones de interacción** y **10 pruebas unitarias** verifican:

- Comida, juego, baño, descanso y caricia; una sola acción ante clics rápidos.
- Pausa de la disminución de necesidades cuando Mi rincón no está activo, la pestaña está oculta o el navegador pierde foco.
- Nombres y necesidades independientes por mascota.
- Accesorios: poner y quitar sin perder propiedad.
- Pizarrón con Ñ, arrastre, movimiento, borrado y persistencia.
- Limpieza de temporizadores al cerrar y ausencia de deterioro al reabrir.
- Conservación de las mascotas, accesorios y campos antiguos del perfil.

## Traducción heredada

Se revisaron los cinco capítulos de Internet, sus datos de contenido, controles, narraciones y etiquetas accesibles. Un recorrido montó las **15 combinaciones de capítulo y nivel** y verificó que las instrucciones iniciales y controles revisados estén en español, además de comprobar los datos traducidos y la conservación de claves internas. No se completaron nuevamente los 15 juegos de Internet; su lógica se mantuvo y sigue cubierta por las pruebas unitarias existentes.

También se tradujeron controles de ayuda, teclado numérico, ventana de práctica, contador de galletas y acceso de adultos. Los comentarios, identificadores internos y documentación histórica no son textos de la interfaz.

## Compatibilidad de guardado

Las nuevas pruebas de integración exportan e importan un perfil con estudio, historia, pixel art, música, cuidados, compras y progreso anteriores. Verifican reparación de campos dañados sin borrar progreso ni compras y que un perfil antiguo no reciba automáticamente controles de ventana desbloqueados.

Los dibujos PNG guardados como archivos usan el almacén de imágenes existente. Los proyectos pequeños editables están en el perfil. El guardado sigue siendo local al navegador, origen y equipo; no se añadió sincronización con Moodle.

## Revisión recomendada en Windows antes de publicar

1. Abrir Colores mágicos y desplegar la paleta cerca de las cuatro esquinas, con una ventana normal y con una ventana maximizada ya desbloqueada. Comprobar los ocho colores y las dos columnas.
2. Dibujar un trazo rápido de pixel art, ocultar cuadrícula, deshacer, guardar imagen y abrir el PNG descargado.
3. Escuchar piano, trompeta y los cuatro ritmos, cambiar de ventana y comprobar que el sonido se detiene. Revisar también la voz española elegida en Ajustes.
4. Cuidar a Michi y a Cachorro, equipar un accesorio, cerrar y volver. Comprobar las animaciones con movimiento reducido del sistema activado y desactivado.
5. Guardar un cuento y un estudio con dos personajes. Recargar la página y comprobar que se pueden reabrir.

No se realizó publicación ni se modificó un repositorio remoto. Los scripts históricos de navegador de `tests/e2e/` no constituyen una aprobación visual de esta versión.
