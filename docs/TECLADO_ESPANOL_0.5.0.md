# Teclado, Typing y Español · seis niveles

## Teclado clásico

Las siete actividades conservan sus IDs y ahora tienen seis configuraciones y seis instrucciones. Los nuevos niveles cambian el contenido o las condiciones: letra inicial/final/interior y mayúsculas; separación y combinación de obstáculos; dimensiones del laberinto y objetos por recoger; tildes, ñ y casos exactos en estrellas; palabras con diacríticos y frases; filas superior/inferior; puntuación y textos de escritura más largos.

El modelo de escritura normaliza Unicode a NFC. La entrada ignora teclas muertas y eventos intermedios de composición. Una composición de un carácter se confirma al terminar. Tab conserva la navegación por los controles; Enter y Espacio en un botón enfocado permiten activarlo. La repetición automática de teclas no escribe varias respuestas; se permite para desplazarse con flechas.

Se tradujeron rótulos que quedaban en estas pantallas: conteo de estrellas, objetos sin atrapar, conejo, laberinto y reto de escritura. Las estrellas de niveles 4–6 muestran la misma forma de la letra que exigen: una minúscula o tilde no se convierte visualmente a mayúscula.

## Más retos de teclado

Los cinco retos de `KeyboardGames.tsx` tienen seis variantes, con contenido puro en `tastatur/practiceContent.ts`. Las teclas especiales avanzan desde entradas individuales hasta secuencias de cuatro teclas. Las palabras incluyen mayúsculas, ñ, tildes, diéresis, espacios y signos. La última variante de primeras letras solicita dos letras iniciales. Las palabras que caen vuelven a aparecer si llegan al borde; el tiempo por sí solo no resta estrellas.

## Typing

Cuatro recorridos (letras, palabras, frases y reto mixto), con seis niveles cada uno. Los IDs siguen siendo `letters-N`, `words-N`, `sentences-N` y `challenge-N`. Cada recorrido desbloquea su siguiente nivel al conseguir al menos una estrella; el modo abierto permite seleccionarlos todos.

Las estrellas usan la regla global: tres menos el número de errores, con mínimo cero. La precisión porcentual y las palabras por minuto continúan siendo información complementaria. Cero estrellas no ofrece avance ni Bytes. El récord anterior no disminuye. Las lecciones siguen siendo opcionales y no hay límite de tiempo.

## Español

Cuatro actividades de letras/palabras y seis lecturas, cada una con seis niveles: 60 variantes puntuadas. Las parejas avanzan de letras a palabras con mayúsculas y minúsculas; la identificación incluye primeras, últimas e interiores; la construcción suma palabras más largas, minúsculas y tildes. Se agregaron seis ilustraciones SVG: árbol, flor, libro, tortuga, mariposa y teclado.

Cada lectura conserva sus tres páginas y agrega cinco pares de preguntas, además del par original. Así, cada cuento recorre seis tipos de comprensión: recordar, buscar detalles, ordenar/explicar causas, comprender vocabulario, relacionar ideas, y resumir/elegir evidencias. Todo se responde con el texto disponible; no depende de material futuro. Puede volver a leerse durante las preguntas.

`StoryMaker.tsx` no se modificó y sigue siendo exploración libre.

## Verificación

- 44 pruebas Vitest aprobadas entre Teclado, Typing y Español.
- TypeScript y oxlint aprobados para las áreas editadas.
- Recorrido React real con HappyDOM y Vite SSR: 60 niveles Español, 30 extras de teclado y 42 niveles clásicos completados con entradas correctas y cero errores. Reloj virtual para animaciones y transiciones.
- Typing: sus 24 variantes completadas y 11 regresiones que comprueban foco/Enter, composición Unicode, cancelación de composición, borrado, pegado bloqueado sin pérdida de estrellas, recompensa única, repetición, récord conservado y cero estrellas sin avance.
- Las seis ilustraciones nuevas se renderizaron con Inkscape y se inspeccionaron.

Los recorridos de QA están fuera del proyecto, en `qa-keyboard-language050.mjs` y `qa-typing050.mjs`; el informe del primero está en `tmp/qa-keyboard-language050/report.json`. No se verificó la disposición en navegador real ni el sonido reproducido. El reloj virtual comprueba lógica y finalización; no mide comodidad real del ritmo de juego ni velocidad de escritura humana.
