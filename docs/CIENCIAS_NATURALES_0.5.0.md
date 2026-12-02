# Ciencias naturales — Techy OS 0.5.0

## Contenido

Cinco rutas con seis niveles cada una, más un jardín libre persistente. Los niveles avanzan de reconocimiento visual a comparación, lectura de pistas y explicación. No hay cronómetros. Las lecturas y el botón de voz son opcionales. Los dibujos son SVG originales del proyecto.

| Ruta | Niveles 1–2 | Niveles 3–4 | Niveles 5–6 |
|---|---|---|---|
| De semilla a planta | Necesidades básicas y orden de crecimiento | Partes y condiciones de germinación | Comparación de experimentos y deducciones |
| Animales por dentro | Columna vertebral con ejemplos y pistas | Más especies y comparación de parejas | Intrusos y explicación de la clasificación |
| ¿Qué comen? | Dos grupos, luego omnívoros | Sin pistas y clasificación de menús | Comparar dietas y combinar dos características |
| Mira el cielo | Dibujos y descripciones | Causas y diferencias | Deducir a partir de observaciones y conectar fenómenos |
| El viaje del agua | Reconocer etapas y un recorrido | Vocabulario y cambios de estado | Distintos caminos y conexiones del ciclo |

Los ejemplos se refieren a especies o grupos concretos; no se asigna una dieta genérica a todos los peces o a todos los osos. La actividad usa específicamente el oso negro americano.

## Jardín

Cuatro macetas y tres semillas: frijol, girasol y rábano. Las acciones son sembrar, regar, dar luz y observar. El crecimiento muestra semilla, primera raíz, brote y planta joven. Una observación representa varios días, lo que se explica en pantalla. No hay reloj, pérdidas por ausencia ni plantas que mueran al cerrar la aplicación.

El modelo conserva humedad y luz por maceta. La germinación inicial no requiere pulsar luz; el desarrollo de las hojas sí. El aire y una temperatura apropiada se consideran condiciones del entorno. Es una simulación educativa simplificada, no una guía de cultivo. No reparte Bytes por regar o pulsar observar. Los premios vienen de los retos.

`Profile.garden` guarda un `GardenProject` versionado. `sanitizeGarden()` limita a cuatro macetas, reconoce solo semillas válidas y normaliza etapas y valores booleanos. Las actualizaciones utilizan el perfil vigente para conservar compras y otros avances simultáneos. Vaciar una maceta exige confirmación dentro de la aplicación.

## Evaluación y desbloqueo

Cada intento comienza con tres estrellas; cada equivocación resta una hasta un mínimo de cero. Una estrella abre el siguiente nivel de la misma ruta. Con cero estrellas se termina la práctica sin Bytes ni nuevos desbloqueos. El récord anterior no se borra. Las recompensas pasan por `OsApi.completeLevel`, incluidos los premios por repetir.

Identificadores estables: `naturales / germinacion-1` hasta `germinacion-6`, y los mismos sufijos para `huesos`, `alimentacion`, `fenomenos` y `agua`. El jardín es libre y no produce una finalización puntuable.

## Fuentes de consulta

Consulta realizada el 2 de diciembre de 2026. Se redactó contenido propio en español; no se copiaron fotografías, ilustraciones ni párrafos de estas fuentes.

- [University of Illinois Extension — Germination](https://web.extension.illinois.edu/gpe/case3/c3facts3.html). Agua, oxígeno y temperatura adecuada; diferencias entre especies respecto a la luz; aparición de la raíz antes del brote.
- [University of Minnesota — Seed Physiology](https://open.lib.umn.edu/horticulture/chapter/9-2-seed-physiology/). Condiciones de germinación y relación entre exceso de agua y falta de oxígeno.
- [Smithsonian National Museum of Natural History — How Do Skeletons Affect Animal Lifestyles?](https://naturalhistory.si.edu/education/teaching-resources/featured-collections/how-do-skeletons-affect-animal-lifestyles). La columna vertebral como criterio; un invertebrado puede tener esqueleto externo u otras estructuras de soporte. El juego evita equiparar “invertebrado” con “sin ninguna estructura dura”.
- [San Diego Zoo Wildlife Explorers — Capybara](https://sdzwildlifeexplorers.org/animals/capybara). Capibara herbívoro.
- [University of Minnesota Extension — Raising chickens for eggs](https://extension.umn.edu/agriculture/animals-and-livestock/poultry/raising-chickens-for-eggs). Gallos y gallinas omnívoros, con semillas, vegetales e insectos entre sus alimentos.
- [National Park Service — Black Bears](https://www.nps.gov/subjects/bears/black-bears.htm). Oso negro americano omnívoro.
- [San Diego Zoo — Snake](https://animals.sandiegozoo.org/animals/snake). Serpientes carnívoras.
- [Smithsonian National Zoo — Lion](https://nationalzoo.si.edu/animals/lion). León carnívoro.
- [NOAA — Water cycle](https://www.noaa.gov/education/resource-collections/freshwater/water-cycle). Circulación continua con múltiples recorridos entre atmósfera, superficie y subsuelo.
- [NOAA SciJinks — Water Cycle Board Game](https://scijinks.gov/about/k-12-education/understanding-our-planet/water-cycle-board-game). Evaporación, condensación y precipitación como parte de una explicación inicial del ciclo.
- [NOAA SciJinks — What Causes a Rainbow?](https://scijinks.gov/about/k-12-education/optical-phenomena/what-causes-rainbow). Interacción de luz solar y gotas de agua; refracción, reflexión y separación de colores.
- [NOAA — Types of Weather Phenomena](https://www.noaa.gov/jetstream/synoptic/types-of-weather-phenomena). Formas de precipitación y fenómenos meteorológicos.
- [NSIDC — Snow](https://nsidc.org/learn/parts-cryosphere/snow). Nieve como cristales de hielo. El juego no enseña que la nieve sea algodón ni vapor visible.

## Comprobaciones

- Diez pruebas unitarias: saneamiento, independencia entre macetas, germinación, luz para desarrollo, treinta conjuntos distintos y respuestas válidas.
- Harness React + Vite + HappyDOM: los treinta niveles se pueden completar; arrastrar una tarjeta funciona; puntuación exacta para 0–4 errores; ningún premio duplicado; desbloqueo con una estrella; repetición; récord conservado; guardado, recarga y vaciado seguro del jardín.
- Los SVG se renderizan aparte para inspección visual. La prueba DOM no equivale a una comprobación de diseño en un navegador real ni a una escucha de las voces del sistema.
