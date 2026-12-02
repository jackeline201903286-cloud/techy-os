# Validación de Techy OS 0.5.0

Fecha: 2 de diciembre de 2026. Base de trabajo: Techy OS 0.4.0. Actualización acumulativa compatible con 0.2.3, 0.2.4, 0.3.0 y 0.4.0.

## Resultado de compilación y pruebas

- `npm run test:run`: **324 pruebas aprobadas en 42 archivos**, sin pruebas fallidas. El informe completo está en `docs/qa-0.5.0/unit-tests.json`.
- `npm run build`: TypeScript correcto y compilación de producción de Vite correcta (**253 módulos**).
- `npm run lint`: aprobado, sin errores ni advertencias del código.
- El comando de npm mostró una advertencia de configuración `http-proxy` del entorno de ejecución; no es una advertencia del código del proyecto.

Se conservaron los identificadores de perfiles, actividades y artículos anteriores, la clave de guardado `computerfuchs.save` y la licencia original de Computerfuchs. No se añadieron dependencias de ejecución.

## Correcciones que motivaron esta entrega

**Linterna.** La luna forma parte de los objetivos encontrables. La detección usa la posición y el tamaño actuales de los elementos visibles, también después de cambiar el tamaño de la ventana. El contador ocupa un área separada de los objetos. Los seis niveles se completaron mediante eventos de puntero con permanencia sobre el objetivo, incluida la luna, y con un cambio de geometría durante cada partida.

**Mouse clásico.** Se impide contar dos veces un globo, se cancela el temporizador del doble clic al salir y se evalúa el destino de comida con la posición real al soltar. Completar Abeja o Colorear congela la puntuación durante la celebración. Cerrar una ventana de práctica termina una sola vez y sus objetivos caben en un área compacta.

**Inicio y ventanas.** Un perfil nuevo practica maximizar, restaurar tamaño, minimizar, recuperar desde la barra, volver a maximizar y cerrar. Después se abre la introducción de Linterna. Al completar la práctica se habilitan los controles reales de la ventana del simulador.

**Cuenta de práctica.** Crear un perfil requiere usuario, contraseña repetida y un ensayo de entrada. Ingresar requiere ambos datos; la contraseña distingue mayúsculas. Las pruebas verifican rechazo de datos incorrectos, una sal aleatoria por cuenta, comprobación después de exportar/importar y ausencia de contraseña en texto legible en la copia. Los perfiles antiguos conservan su entrada anterior. Estas cuentas son un ejercicio local, sin servicio de autenticación en un servidor.

**Puntuación.** Las pruebas comprueban 0, 1, 2, 3 y 4 errores, que dan 3, 2, 1, 0 y 0 estrellas. Cero estrellas no entrega Bytes, no habilita funciones ni avanza niveles; el mejor resultado previo se conserva. Seis niveles se distinguen de tres estrellas: completar el nivel 6 no produce seis estrellas.

**Voces.** Con voces españolas y alemanas simuladas, se verifica que se seleccionan solamente voces con idioma español. Sin voz española no se recurre a alemán. Se comprueban tono 1.14, velocidad 1.06, pausa de 180 ms, cambios de preferencias, separación entre frases, cancelación y protección frente a eventos de fin duplicados. Los valores de los sintetizadores no garantizan una naturalidad audible determinada.

**Escritorio.** La organización de siete carpetas y cinco accesos funciona desde el comienzo. Arrastrar no abre una aplicación por accidente. El orden se conserva tras guardar y recargar; los accesos de Subir y Descargas abren la pestaña o carpeta correspondiente y respetan los mismos desbloqueos que los otros accesos.

## Interacciones verificadas

Se utilizaron los componentes React reales con Vite y HappyDOM. Los relojes virtuales aceleran animaciones y transiciones; la geometría controlada permite comprobar coordenadas y cancelaciones. Las cifras de la tabla describen grupos de comprobaciones, niveles o recorridos; no deben sumarse como si fueran pruebas independientes de navegador.

| Área | Cobertura comprobada |
| --- | --- |
| Inicio, perfiles y escritorio | 16 grupos, incluidos los seis niveles de Linterna, introducción de ventanas, cuenta nueva, ingreso, orden y accesos. |
| Mouse clásico | 42 niveles clásicos, cuatro recorridos adicionales a 640 × 360 y diez regresiones de eventos, cancelación y tamaño; todos los recorridos correctos terminaron con tres estrellas. |
| Mouse adicional, páginas y observación | 111 grupos: seis variantes, 24 niveles de arrastrar páginas por teclado, los cuatro retos de arrastre por puntero en nivel 6, 24 niveles de observación, foco, errores y finalización única. |
| Preguntas de Extras | 35 grupos: 30 niveles de palabras, conteo, patrones, igualdad e intruso; errores y respuestas dobles. |
| Matemática y programación | 62 grupos: 36 niveles de matemática, 24 de programación y sus 72 mapas usando el editor real; detener y cerrar cancela la ejecución. |
| Ciencias naturales | 40 grupos: 30 niveles, jardín por perfil, cuatro macetas independientes, persistencia, estrellas y repetición. |
| Ciencias sociales | 36 niveles y cinco regresiones: lecturas, mapas, orden, convivencia, arrastre y premios. |
| Español y teclado | 60 niveles de Español, 30 de extras de teclado, 42 clásicos y regresiones de composición y navegación con Tab. |
| Typing | 24 variantes y 11 regresiones de ñ/tildes, composición, pegado, borrado, foco, Enter, estrellas, repetición y recompensa única. |
| Mascotas | 25 grupos DOM; cinco mascotas principales y 90 combinaciones de accesorios; despensa, cuidados, pausas y persistencia. |
| Arcade | 13 grupos: corredor, compras de aspectos, memoria de flechas y choque de Serpiente con los bordes; teclado, botones, pausas y cierre. |
| Juguetes | 18 niveles de rompecabezas, caritas y máquina de pedidos; 116 arrastres DOM y 45 colocaciones por clic. El saldo de Bytes permanece intacto al usar fichas de práctica. |
| Internet | 30 recorridos de los 15 niveles originales (perfectos y con errores), 38 arrastres de cables, más 28 comprobaciones de los 15 niveles nuevos y su integración. Se verifican los niveles 4–6, errores, duplicados y cero estrellas sin avance. Ver `INTERNET_0.5.0.md`. |

Los informes JSON disponibles se incluyen en `docs/qa-0.5.0/`. Las guías por área describen contenido, fuentes y límites. Las pruebas unitarias reproducibles forman parte de `src`; se ejecutan con `npm.cmd run test:run`. Los arneses de interacción se ejecutaron en el entorno de desarrollo de la entrega.

## Diccionario de animales

Diez pruebas unitarias verifican las 19 fichas, su búsqueda, filtros, alias, Unicode y texto de descarga. Catorce comprobaciones DOM adicionales abren y descargan las 19 fichas bajo React StrictMode: no duplican archivos, no entregan Bytes, respetan archivos movidos y recuperan las fichas desde Papelera. Se verifican los ocho grupos, cuatro dietas, resultados vacíos, foco y desplazamiento al volver, modo quiosco y petición de lectura en español.

Once comprobaciones de integración recorren Buscar → ficha → Descargas → Subir, con persistencia mediante las funciones reales de guardado. También se prueba el enlace desde Internet y cambiar de pestaña mediante parámetros al reutilizar una ventana abierta. Las 19 ilustraciones SVG se renderizaron e inspeccionaron.

Las fuentes institucionales, las especies descritas y los límites de la búsqueda se documentan en `DICCIONARIO_ANIMALES_0.5.0.md`.

## Revisión de dibujos

Se renderizaron e inspeccionaron los SVG nuevos de mascotas y accesorios, los cinco aspectos del corredor y su escenario, seis caritas y sus piezas, seis escenas de rompecabezas, ilustraciones de Ciencias naturales y dibujos nuevos de palabras. Son imágenes de los SVG, no capturas de pantalla de la aplicación completa.

## Límites de la validación

No hubo un navegador gráfico utilizable para ejecutar una prueba visual completa. HappyDOM verifica estados, eventos y contenido, pero no certifica el diseño final, el arrastre físico o el comportamiento del mouse de un equipo Windows. Las pruebas de Linterna y arrastre usan rectángulos controlados, no medidas obtenidas de una pantalla real.

No se escucharon voces del sistema ni sonidos de instrumentos o mascotas. Se comprueba su lógica de reproducción, volumen, silencio y limpieza; la naturalidad de la voz se debe evaluar con las voces instaladas en el equipo de uso. Los sonidos de animales son sintéticos, no grabaciones de animales.

La revisión pedagógica usa textos propios y fuentes primarias citadas en la guía de Ciencias naturales. El jardín y las actividades de Internet son modelos educativos simplificados. No se certifica su eficacia educativa para todas las edades o necesidades.

## Comprobación breve en el equipo de uso

1. Antes de actualizar, exportar los perfiles. Después, abrir el mismo navegador y dirección y comprobar saldo, compras, estrellas y creaciones.
2. Crear un usuario adicional: repetir contraseña, ensayar entrada, practicar las ventanas y encontrar la luna. Maximizar o restaurar durante Linterna y volver a probar.
3. Mover un icono; cerrar sesión y comprobar su orden. Ingresar escribiendo usuario y contraseña.
4. Comprobar un menú de colores junto al borde y una ventana estrecha. Probar el arrastre con el mouse del aula y su alternativa con teclado.
5. Elegir una voz española en Sonido y voz y escuchar una instrucción completa. Ajustar tono, velocidad y pausa si hace falta.
6. Completar una secuencia de Memoria de flechas con teclado y otra con botones. Probar un salto del corredor y un choque de Serpiente con el borde.

## Integridad de los paquetes

El generador compara la actualización superpuesta sobre cada una de las cuatro versiones base con el conjunto completo de archivos de 0.5.0. Comprueba CRC, contenido de los ZIP y licencia original idéntica. Los paquetes excluyen `node_modules`, compilaciones, temporales y datos personales.

La extracción del ZIP completo se compiló correctamente con TypeScript y Vite. La entrega final conserva exactamente el mismo código fuente; después de esa comprobación solo se actualizó este informe y su resumen de verificación.
