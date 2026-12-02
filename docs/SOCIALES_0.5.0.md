# Ciencias sociales · Techy OS 0.5.0

Nueva aplicación: `src/apps/sociales/SocialesApp.tsx`. Se registra como `sociales` y usa `PracticeHub`; no agrega campos de perfil ni almacenamiento aparte.

## Actividades y seis niveles

| ID estable del reto | Contenido | Progresión |
| --- | --- | --- |
| `lectura-parque` | Seis historias ilustradas con dos preguntas cada una | Pelota y turnos; compartir un parque; compartir un banco; cambio de lugar; acuerdos revisables; participación y adaptación |
| `lectura-familias` | Seis historias de hogares, cuidados y comunidad | Nora y su abuelo; hogares diversos; recuerdos y costumbres; tareas compartidas; horarios; distintas maneras de expresarse |
| `lugares-comunidad` | Pistas de lugares y actividades del barrio | Dos opciones visuales; nuevos lugares; tareas y oficios; anuncios; destinos; información precisa y avisos actualizados |
| `mapa-barrio` | Plano de nueve lugares y ficha de Techy | Arriba/abajo/lados; un paso; relaciones espaciales; dos pasos; rutas de varios pasos y reconocimiento del origen |
| `antes-despues` | Ordenar tarjetas por arrastre o selección | Historias de tres pasos; cuatro pasos; cinco pasos; proyectos de seis pasos |
| `convivencia` | Situaciones para elegir acuerdos respetuosos | Turnos; bienvenida; pedir ayuda; apoyos; necesidades e información; adaptación, revisión y reparación |

El primer nivel conserva el ID base. Los demás usan el contrato global `ID-nivel-2` hasta `ID-nivel-6`. Cada actividad tiene seis variantes reales de contenido. Hay 12 lecturas originales, con tres páginas y dos preguntas cada una.

## Criterios de contenido

Los relatos y el barrio son ficticios. No atribuyen leyes, costumbres universales ni hechos históricos a Guatemala o a otro país. Incluyen hogares diversos, personas con distintos tonos de piel, cuidados compartidos y oficios sin asignarlos por género. Los ejemplos de convivencia invitan a escuchar necesidades, preguntar y revisar acuerdos. Las escenas usan SVG originales y la mascota Techy del proyecto.

Los niveles iniciales tienen consignas breves y opciones ilustradas. Cada pantalla permite escuchar la consigna; las lecturas pueden escucharse o leerse acompañadas. La autonomía lectora no es un requisito técnico para responder. Los niveles superiores agregan inferencias, varias pistas y secuencias más largas; no se asigna un nivel por edad de forma rígida.

## Interacción y recompensas

- Las ideas introductorias son desplegables opcionales.
- Arrastrar tiene alternativa: elegir una ficha o tarjeta y después pulsar el destino. Los controles son botones y pueden operarse con Tab y Enter.
- Un clic neutral sin ficha elegida o un dato de arrastre ajeno no resta estrellas.
- Cada respuesta incorrecta real resta una estrella del intento, hasta cero. Se permite corregir y terminar; el hub global decide el desbloqueo y los Bytes.
- El resultado se comunica una sola vez. Cero estrellas no abre el siguiente nivel ni entrega Bytes. Repetir conserva el récord anterior.
- El mapa indica fila/columna y la ubicación actual. Las historias permiten volver a leer durante las preguntas sin reiniciar errores.
- La voz utiliza el módulo global en español; no se solicita ninguna voz humana para mascotas.

## Verificación realizada

`src/apps/sociales/levels.test.ts`: 5 pruebas de modelo aprobadas. Verifican respuestas alcanzables, opciones únicas, doce lecturas, variantes por nivel, coordenadas/rutas, y rechazo de tarjetas incorrectas, repetidas o inexistentes.

Recorrido React real con HappyDOM y Vite SSR (`qa-sociales050.mjs`, herramienta externa al producto): completó los 36 niveles y cinco regresiones adicionales. Se comprobaron desbloqueos, recompensa única, arrastre nativo, alternativa de selección, entradas ajenas ignoradas, errores y cero estrellas, repetición y restauración del perfil. Un intento perfecto produjo 112 Bytes; repetirlo produjo 4 Bytes, según las reglas globales vigentes.

`oxlint src/apps/sociales`: sin advertencias. La compilación TypeScript no informó errores en Sociales; al ejecutar la revisión todavía había cambios en curso de otras áreas.

Se renderizaron e inspeccionaron las dos escenas SVG con Inkscape. No se verificó el diseño en un navegador real ni la reproducción audible de voces; el entorno no tenía acceso autorizado a un navegador funcional. HappyDOM no sustituye una revisión visual del diseño responsivo.
