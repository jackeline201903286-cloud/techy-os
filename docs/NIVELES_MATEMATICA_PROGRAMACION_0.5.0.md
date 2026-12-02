# Seis niveles — Matemática y Lógica de programación

## Matemática

Se conservan los seis retos originales y sus identificadores. Cada reto recibe el nivel seleccionado en `PracticeHub` y genera contenido correspondiente a ese nivel.

| Reto | Progresión |
|---|---|
| Cuenta conmigo | Cantidades hasta 10, 12, 15, 20, 25 y 30 |
| El número escondido | Paso de uno, números mayores, saltos de dos, saltos de cinco, cuenta descendente y mezcla de saltos positivos/negativos |
| Más, menos o igual | Comparación de grupos hasta 8, 10, 12, 15, 20 y 24 dibujos |
| Figuras a su caja | Una característica; más piezas; cambios de criterio; dos características; más combinaciones; forma, color y tamaño a la vez |
| Vamos a juntar | Sumas con resultado hasta 10, 12, 15, 20, 25 y 30 |
| Cuántos quedan | Restas dentro de esos mismos rangos, incluyendo llegar a cero |

Los objetos siguen siendo contables y marcables. La clasificación funciona arrastrando o pulsando primero la figura y después la caja. Cada figura tiene una sola caja correcta; todas las cajas reciben al menos una figura. Las clasificaciones dobles/triples incluyen etiquetas y dibujos que reflejan las características relevantes.

Las respuestas erróneas descuentan una estrella del intento. Una caja equivocada cuenta cada vez que se intenta colocar una figura; seleccionar una figura, moverla o pedir una pista no descuenta estrellas.

## Lógica de programación

Cuatro retos, seis niveles por reto, tres mapas por nivel: 72 mapas en total. El nivel 1 conserva los mapas originales. Los niveles nuevos incorporan mapas rotados, tableros de 5×5 a 7×7, recorridos de hasta doce instrucciones y corredores con obstáculos.

- **Mis primeras instrucciones:** más desplazamientos horizontales y verticales, hasta doce flechas.
- **Busco un camino:** corredores con giros, cambios de dirección y obstáculos.
- **Una y otra vez:** grupos de tres o cuatro acciones; instrucciones antes/después del grupo; combinación de dos o tres bloques de repetición.
- **Arregla el programa:** direcciones equivocadas, instrucciones ausentes, orden incorrecto y varios problemas en un mismo programa.

Todos los mapas tienen una solución comprobada que cabe en los límites de doce bloques y cuarenta y ocho acciones expandidas. Los programas iniciales de depuración fallan realmente; no se entrega un programa ya resuelto. La repetición ejecuta todo el grupo en orden y se exige al menos un bloque Repetir en ese reto.

Editar bloques y consultar pistas son acciones libres. Ejecutar un programa que no cumple la misión cuenta como una equivocación; detener una animación voluntariamente no cuenta. Salir de la actividad cancela las instrucciones pendientes. El estudio de historias y el taller libre siguen siendo exploraciones sin niveles ni premios por ejecutar código.

## Compatibilidad y comprobación

- Se conservaron los identificadores originales de actividades. `PracticeHub` administra los registros y desbloqueos por nivel.
- Los generadores matemáticos conservan el comportamiento de nivel 1 cuando se invocan sin nivel, por compatibilidad con llamadas anteriores.
- Veintidós pruebas unitarias de los módulos: límites, opciones únicas, secuencias válidas, clasificaciones con una única respuesta, setenta y dos soluciones de programación, programas de depuración incorrectos y límites de ejecución.
- HappyDOM con React real y Vite SSR: finalización de los treinta y seis niveles de Matemática y los veinticuatro de Programación, usando el editor de bloques real para los setenta y dos mapas. El reloj virtual ejecuta los callbacks de animación de forma determinista. Se comprueba también error, detención, cierre y finalización única.
- Esto verifica comportamiento y estados DOM; no sustituye una revisión visual en navegador real.
