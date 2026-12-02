# Validación de Techy OS 0.4.0

Fecha: 2 de diciembre de 2026. Base de trabajo: Techy OS 0.3.0.

## Compilación y pruebas de lógica

- `npm run test:run`: **240 pruebas aprobadas en 30 archivos**.
- `npm run build`: TypeScript correcto y compilación de producción de Vite correcta (**207 módulos**).
- `npm run lint`: sin errores; se conserva una advertencia anterior de Fast Refresh en `src/apps/techy/MouseGames.tsx` (`only-export-components`).
- No se incorporaron dependencias de ejecución nuevas. Se conservó la licencia original de Computerfuchs.

Las nuevas pruebas cubren las cinco carpetas y los requisitos compartidos por todos sus accesos; perfiles de 4 años y mayores; bienvenida y trabajo antiguo; orden del escritorio; migración del color activo; despensa y compras repetidas; alimentación sin existencias o con mascota satisfecha; protección contra saldos negativos; sonidos sintetizados y su limpieza; Typing con ñ, tildes y composición; lecturas y persistencia.

## Interacciones de componentes

Se utilizaron React real y HappyDOM para ejecutar interacciones y comprobar el estado resultante. Estas pruebas no usan capturas de un navegador real.

| Área | Grupos comprobados | Cobertura |
| --- | ---: | --- |
| Escritorio y ruta | 13 | Bienvenida abre Computación y la primera introducción de Mouse; cinco carpetas; bloqueo central de apps y papelera; desbloqueo con una estrella; arrastre sin apertura accidental; Alt + flecha; cancelación del gesto y separación entre clic y arrastre; orden persistido; acceso antiguo conservado. |
| Tienda | 8 | Compra repetida de comida; doble clic en confirmación; saldo actualizado antes del cobro; límite de 99 raciones; fondos insuficientes; compra permanente de colores; reapertura. |
| Typing | 10 | Tres dificultades, modalidades y retos; ñ/tildes/ü/signos; composición y normalización; borrado sin castigo adicional; lecciones opcionales; Enter y foco; un resultado por finalización; 4 Bytes al repetir. |
| Mascotas | 17 | Compra/consumo de comida; protección contra consumo doble; mascota llena; despensa vacía; colores comprados; accesorios; estados por mascota; pizarrón con Ñ; pausas por foco/visibilidad y limpieza de temporizadores. |
| Español e historias | 15 | Colocación por arrastre y por clic; cuatro viñetas; vista de libro; guardado automático y al cerrar; conservación de otras actualizaciones del perfil; confirmación antes de reemplazar el libro; restauración; seis lecturas y preguntas; estrellas y Bytes. |
| Regresiones de creación y ventanas | 21 | Pixel art, cuadrícula, deshacer/rehacer y persistencia; música y pausa al perder foco; menú de colores junto al borde, en dos columnas y sin alemán; maximizar sigue requiriendo el desbloqueo; controles de adultos en español. |

Las pruebas del escritorio mostraron avisos del arnés de React por resolución asíncrona de componentes `Suspense`; las aserciones finalizaron correctamente. No corresponden a un error de aplicación reportado por TypeScript o por Vite.

## Revisión gráfica y referencias

Se renderizaron los SVG de gatos, perros y accesorios para comprobar su visibilidad real y su posición compartida. Se revisaron 36 combinaciones de mascota y accesorio, más combinaciones de cabeza, cuerpo y juguete. Se revisaron las escenas de las historias y sus ilustraciones de lectura renderizadas.

El cuaderno adjunto se inspeccionó en hojas de contacto de sus 89 páginas y en páginas ampliadas; se usó OCR selectivo porque no contiene texto extraíble. La correspondencia pedagógica se documenta en `GUIA_PEDAGOGICA_0.4.0.md`. Sus imágenes y textos no se distribuyen con el programa. Mokito-web se consultó como referencia funcional; sus recursos no se incorporaron.

## Límites de esta validación

No hubo un navegador gráfico disponible para una prueba de extremo a extremo. HappyDOM verifica estructura e interacción, pero no sustituye la medida visual del diseño, el arrastre nativo ni los eventos de un dispositivo físico en Chrome o Edge. Las capturas SVG comprueban los dibujos; no son capturas de la aplicación completa.

Las pruebas de audio comprueban la creación, volumen, silencio, cancelación y limpieza de los sonidos. No certifican su naturalidad audible en el equipo final. Los maullidos y ladridos son **sintéticos**, sin grabaciones humanas ni de animales.

## Comprobación breve en el equipo de uso

1. Exportar la copia del perfil existente antes de actualizar. Después, comprobar saldo, compras, estrellas y creaciones usando el mismo navegador y `http://localhost:5173/`.
2. Crear un perfil adicional de prueba: bienvenida → Mouse → Linterna. Las otras cuatro carpetas deben mostrar sus requisitos.
3. Completar los primeros retos de Mouse y comprobar el desbloqueo. Arrastrar una carpeta después de Alimenta animales, cerrar sesión y verificar que conserva su orden.
4. Comprar comida, alimentar una vez y comprobar la ración restante. Equipar un accesorio y probar silencio/volumen con «Oír un miau» u «Oír un guau».
5. Crear una historia, leer el libro, cerrar la ventana y volver. Comprobar Typing con ñ/tildes y que se puede practicar sin abrir las lecciones.
6. Probar una ventana estrecha y maximizada, los menús de colores cerca del borde y el orden de iconos con el mouse del aula.

## Paquetes

La actualización es acumulativa respecto de 0.2.3, 0.2.4 y 0.3.0: se compara la superposición de sus archivos con el paquete completo. Se comprueban la integridad CRC de los ZIP y la identidad de `LICENSE`. Se excluyen dependencias instaladas, compilaciones y datos personales. La compilación de una extracción del ZIP completo confirma que el paquete contiene los archivos necesarios.
