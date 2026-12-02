# Validación de Techy OS 0.2.4

Preparación: 2 de diciembre de 2026. Versión base: el paquete completo Techy OS 0.2.3 suministrado en la conversación. Se conserva esa base y se entregan archivos nuevos con la versión 0.2.4.

## Resultado comprobado

| Comprobación | Resultado |
|---|---|
| Instalación de dependencias fijadas | Correcta: `npm ci`, sin agregar dependencias de ejecución. |
| TypeScript | `npm run typecheck`: correcto. |
| Lint | Sin errores. Una advertencia preexistente de Fast Refresh en `MouseGames.tsx` por exportar también `shuffled`. |
| Pruebas unitarias | 161 aprobadas, 19 archivos. |
| Compilación de producción | `npm run build`: correcta; genera `dist/`. |
| Interacción de componentes React | Correcta en DOM simulado, como se detalla abajo. |
| Recorrido visual en Chrome/Edge | Pendiente. No hubo un ejecutable utilizable de navegador en el entorno y la descarga oficial no estuvo disponible. |

Las dependencias utilizadas solamente para las comprobaciones temporales de componentes se instalaron fuera del proyecto. No forman parte de la aplicación ni de su archivo de dependencias.

## Interacciones verificadas con componentes reales

Se montaron los componentes React con Happy DOM y se enviaron eventos DOM. Esto verifica los manejadores y estados de la aplicación, pero **no mide el diseño visual, el motor de captura real de puntero o la disposición CSS de un navegador**.

### Matemática y ruta común

Se completaron las seis actividades desde la información visible en el DOM: conteos, secuencias, grupos y etiquetas de clasificación. Se verificaron cuatro o cinco rondas por actividad y 22 piezas de clasificación.

Se comprobó que:

- El primer reto está abierto y el siguiente se abre al completar el anterior.
- La primera finalización con tres estrellas paga 112 Bytes exactamente una vez.
- Repetir con errores paga cuatro Bytes y conserva las tres estrellas anteriores.
- Repetir la activación de una respuesta aceptada no salta preguntas.
- Los registros nuevos sobreviven a la validación de perfiles.

### Mouse: páginas y ventanas

Trece comprobaciones, con ocho partidas de componentes: los cuatro juegos con eventos de puntero y los cuatro nuevamente con teclado.

Se verificó que un clic sin desplazamiento no complete la actividad, que la cancelación restaure la ventana, que la pérdida de captura de otro puntero no interrumpa el arrastre activo, que el mapa acepte varios trazos, que Escape cancele la selección y que una doble activación de finalización llame a `onFinish` una sola vez. Para los eventos de puntero se suministraron dimensiones simuladas conocidas.

### Programación

Cuatro grupos de pruebas de interacción comprobaron añadir y reordenar mediante eventos de arrastre, detener una ejecución y salir mientras estaba activa, completar los retos iniciales y de repetición, detectar piedras e instrucciones bloqueadas, editar bloques, ejecutar acciones creativas y reiniciar el taller al salir.

Se registraron dos retos completos, dos resultados de tres estrellas y 224 Bytes en total, sin premio doble. El taller no concedió puntos ni estrellas. El mensaje «¡Llegaste!» solo apareció cuando se alcanzó la meta.

## Pruebas unitarias nuevas

- Generación de preguntas matemáticas válidas: resultados y opciones del rango correspondiente, comparaciones y clasificación por regla.
- Intérprete de bloques: orden, repetición de grupos completos, obstáculos, límites, ausencia de estado residual, 12 mapas resolubles y reordenación sin duplicados.
- Geometría de arrastre: límites normalizados, desplazamiento, tolerancia de destino y colocación de páginas.
- Compatibilidad: progreso de Matemática/Programación/Mouse junto a compras, mascota, accesorios, pizarrón y archivos anteriores; premios de repetición.

Se corrigieron además tres aserciones desactualizadas de pruebas antiguas: el nombre español del avatar, un aviso de importación ya traducido y las expectativas de la tienda tras añadir mascotas/accesorios. No se retiraron las pruebas anteriores.

## Recorridos de navegador preparados, todavía no ejecutados

Con Vite iniciado en otra terminal, los siguientes scripts usan un contexto aislado y un perfil de prueba. No abren ni modifican el perfil de Chrome/Edge del usuario.

```powershell
node tests/e2e/matematica-024.mjs
node tests/e2e/programacion-024.mjs
node tests/e2e/page-drag-024.mjs
```

Buscan Chrome/Edge/Chromium instalados. Si hace falta indicar uno en Windows:

```powershell
$env:CHROME_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
```

Verifica que la ruta exista en ese equipo. Los scripts nuevos esperan el servidor de desarrollo en `http://127.0.0.1:5173`, con acceso a los módulos de Vite para crear su perfil de prueba. Incluyen pruebas de recompensas, recarga, arrastres y tamaños de ventana, pero sus resultados solo deben considerarse aprobados después de ejecutarlos con un navegador real.

El recorrido histórico `tests/e2e/walkthrough.mjs` pertenece al proyecto alemán y no se actualizó íntegramente para esta adaptación.

## Límites conocidos

- No se verificó visualmente el funcionamiento completo en Windows, pantalla táctil ni resoluciones reducidas.
- Las voces españolas dependen del navegador y del sistema. No se generaron grabaciones.
- Persisten textos alemanes de capítulos internos de Internet heredados; las secciones nuevas son españolas.
- El taller de programación es temporal; al salir se reinicia. Los resultados de los retos sí forman parte del perfil.
- El guardado sigue siendo local al navegador, equipo y origen. No hay sincronización Moodle/GitHub ni publicación remota realizada.
