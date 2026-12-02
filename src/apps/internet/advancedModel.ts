import type { InternetChapterId } from './chapters';
import type { Tier } from '../shared/levelTypes';

export type AdvancedTier = 4 | 5 | 6;
export type InternetScene = 'network' | 'packet' | 'cable' | 'dns' | 'shield';
export interface AdvancedOption { id: string; label: string }
export interface AdvancedTask {
  id: string;
  kind: 'choice' | 'order';
  prompt: string;
  scene: InternetScene;
  options: AdvancedOption[];
  answer: string[];
  explanation: string;
  context?: string;
  address?: string;
  table?: { headings: [string,string]; rows: [string,string][] };
  /** Edges absent from this fictional four-node network. */
  broken?: string[];
}
export const ADVANCED_HINTS:Record<InternetChapterId,readonly [string,string,string]>={
  netz:['Reconoce las partes y ordena un viaje.','Aplica lo aprendido a una red con caminos alternativos.','Deduce qué ocurre cuando fallan uno o varios enlaces.'],
  post:['Reconoce y ordena partes de un archivo.','Recupera partes, revisa etiquetas y evita duplicados.','Explica cómo se reconstruye un envío con incidencias.'],
  meer:['Relaciona cables, luz y conexiones entre lugares.','Compara rutas y tiempos de respuesta.','Interpreta mediciones y decide si existe otra ruta.'],
  telefonbuch:['Relaciona nombres y direcciones en una tabla DNS.','Aplica consultas y revisa nombres completos.','Detecta cambios de dirección y nombres engañosos.'],
  schloss:['Distingue datos privados y conexiones cifradas.','Decide qué hacer ante formularios o mensajes dudosos.','Combina dirección, conexión y contexto antes de confiar.'],
};
export const ADVANCED_LESSONS:Record<InternetChapterId,readonly [string,string,string]>={
  netz:['Una red conecta dispositivos. Un router dirige datos y un proveedor ofrece conexión a otras redes.','Un camino alternativo solo sirve si todos sus enlaces necesarios están disponibles.','Tener varios caminos ayuda, pero no garantiza conexión si falla el único enlace de salida o el destino.'],
  post:['En este modelo, un archivo se divide en partes con etiquetas para enviarlo y reconstruirlo.','Las etiquetas permiten reconocer el destino, ordenar partes y detectar una parte ausente o repetida.','Protocolos como TCP pueden detectar datos ausentes y volver a enviarlos. No todas las aplicaciones trabajan igual.'],
  meer:['Los cables de fibra óptica transportan información mediante luz. Algunos conectan lugares a través del mar.','El ping mide un tiempo de ida y vuelta. Las mediciones se comparan en las mismas unidades.','Una medición describe un momento. La distancia, las rutas y las esperas influyen en el tiempo de respuesta.'],
  telefonbuch:['El DNS permite consultar datos asociados a nombres, como direcciones IP.','Revisa el nombre completo: una palabra parecida no convierte dos direcciones en la misma.','Un nombre puede tener varias direcciones o cambiar. Escribir un nombre conocido no sustituye revisar dónde estás.'],
  schloss:['Los datos privados requieren cuidado. Una conexión HTTPS protege el transporte de información.','Comprueba la dirección y busca ayuda si un mensaje pide contraseñas, descargas o información inesperada.','Una conexión cifrada no garantiza que el contenido sea confiable. Examina también el nombre del sitio y lo que te solicita.'],
};
const option=(label:string,index:number):AdvancedOption=>({id:`op-${index}`,label});
function choice(id:string,prompt:string,scene:InternetScene,labels:string[],answer:number,explanation:string,extras:Partial<AdvancedTask>={}):AdvancedTask{
  return {id,kind:'choice',prompt,scene,options:labels.map(option),answer:[`op-${answer}`],explanation,...extras};
}
function order(id:string,prompt:string,scene:InternetScene,labels:string[],explanation:string,extras:Partial<AdvancedTask>={}):AdvancedTask{
  const options=labels.map(option);
  return {id,kind:'order',prompt,scene,options:[...options.slice(1),options[0]],answer:options.map(o=>o.id),explanation,...extras};
}
const DNS_TABLE:NonNullable<AdvancedTask['table']>={headings:['Nombre de ejemplo','Dirección IP de ejemplo'],rows:[['zoo.example','192.0.2.17'],['escuela.example','203.0.113.42'],['biblioteca.example','192.0.2.130']]};
const NETWORK_STEPS=['Dispositivo de casa','Router de casa','Proveedor de Internet','Servidor de la página'];

const NETWORK:Record<AdvancedTier,AdvancedTask[]>={
  4:[
    choice('n4-router','¿Qué aparato dirige los datos entre redes?','network',['Un router','Una impresora sin conexión','Un cuaderno'],0,'Un router dirige paquetes hacia otras redes.'),
    choice('n4-provider','¿Quién ofrece a tu casa conexión con otras redes?','network',['El fondo de pantalla','El proveedor de Internet','El volumen del altavoz'],1,'El proveedor ofrece una conexión que permite llegar a otras redes.'),
    order('n4-trip','Ordena este recorrido sencillo desde casa hasta una página.','network',NETWORK_STEPS,'Este dibujo representa un recorrido posible. En una red real puede haber más equipos intermedios.'),
    choice('n4-server','¿Qué equipo puede responder cuando pides una página?','network',['El servidor de esa página','El papel de una libreta','La tecla de espacio'],0,'Un servidor puede recibir una petición y enviar la información solicitada.'),
  ],
  5:[
    choice('n5-route','El cable A–Destino está roto. ¿Qué recorrido queda abierto?','network',['Casa → A → Destino','Casa → A → B → Destino','Casa → Destino'],1,'A puede enviar por B. El dibujo no tiene un cable directo entre Casa y Destino.',{broken:['a-goal']}),
    choice('n5-local','Dos computadoras comparten archivos en casa, pero ninguna abre páginas de Internet. ¿Qué parte conviene revisar con ayuda?','network',['La conexión del router con el proveedor','El color de los iconos','La longitud de un nombre de archivo'],0,'La red local puede funcionar aunque no esté disponible la conexión hacia otras redes.'),
    order('n5-stages','Sigue esta petición: sale de la tableta y llega al servidor.','network',['Tableta','Router','Red del proveedor','Servidor'],'Es un recorrido simplificado. Los routers intermedios ayudan a dirigir los datos.'),
    choice('n5-alternative','¿Para qué puede servir un segundo camino?','network',['Para que ninguna avería sea posible','Para tener una alternativa si el primero falla','Para eliminar todos los dispositivos'],1,'Un camino alternativo puede ayudar cuando sus enlaces siguen disponibles.'),
  ],
  6:[
    choice('n6-isolated','Se rompe el único cable que sale de Casa. Según este dibujo, ¿puede salir el mensaje?','network',['Sí, por un cable invisible','No: Casa quedó sin enlace','Sí, porque B sigue encendido'],1,'En este dibujo Casa solo está conectada con A. Necesita recuperar ese enlace para enviar.',{broken:['home-a']}),
    choice('n6-two','Los dos cables que llegan a Destino están rotos. ¿Hay un recorrido completo?','network',['Sí, por A','Sí, por B','No: ambos accesos al destino fallaron'],2,'Ninguna ruta dibujada llega al destino si fallan sus dos enlaces de entrada.',{broken:['a-goal','b-goal']}),
    choice('n6-claim','Alguien dice: «Si hay dos caminos, Internet nunca puede fallar». ¿Qué le responderías?','network',['Es cierto en todos los casos','Ayuda, pero el destino u otros enlaces también pueden fallar','Solo depende del teclado'],1,'La existencia de alternativas mejora las posibilidades; no elimina todas las causas de fallo.'),
    order('n6-inspect','Sigue en orden un mensaje por la ruta alternativa dibujada.','network',['Casa','Router A','Router B','Destino'],'Cada paso debe estar unido al siguiente por un enlace disponible.',{broken:['a-goal']}),
  ],
};
const PACKETS:Record<AdvancedTier,AdvancedTask[]>={
  4:[
    choice('p4-parts','En nuestro modelo, ¿cómo viaja un archivo grande?','packet',['Dividido en partes de datos','Dentro de una caja física enviada por avión','Como una hoja pegada al cable'],0,'Representamos el envío mediante pequeñas partes de información.'),
    order('p4-order','Reconstruye el archivo con sus tres partes numeradas.','packet',['Parte 1','Parte 2','Parte 3'],'Las etiquetas indican dónde colocar cada parte, aunque lleguen en otro orden.'),
    choice('p4-missing','Esperamos las partes 1, 2, 3 y 4. Llegaron 1, 2 y 4. ¿Cuál falta?','packet',['Parte 1','Parte 3','Parte 4'],1,'La parte 3 no aparece entre las recibidas.',{context:'Recibidas: 1 · 2 · 4'}),
    choice('p4-address','¿Qué etiqueta ayuda a dirigir los datos al lugar correcto?','packet',['La dirección del destino','El color de tu escritorio','El tamaño de tu silla'],0,'Los equipos de la red utilizan información de dirección para encaminar los datos.'),
  ],
  5:[
    order('p5-order','Las partes llegaron mezcladas. Colócalas en su orden final.','packet',['Parte 1','Parte 2','Parte 3','Parte 4'],'El orden de llegada no tiene por qué ser el orden del archivo.',{context:'Llegada: 3 · 1 · 4 · 2'}),
    choice('p5-missing','El archivo tiene cinco partes. Llegaron 1, 2, 4 y 5. ¿Qué parte hay que recuperar?','packet',['Parte 3','Parte 5','Todas están completas'],0,'Falta la parte 3. En un envío fiable debe recuperarse antes de dar el archivo por completo.'),
    choice('p5-duplicate','Recibiste 1, 2, 2 y 3 para un archivo de tres partes. ¿Qué observas?','packet',['La parte 2 está repetida','Falta la parte 1','Hay cuatro partes diferentes'],0,'Dos copias de la parte 2 no son dos partes distintas; el archivo necesita una de cada una.'),
    choice('p5-destination','El destino es 203.0.113.42. ¿Qué etiqueta corresponde a este envío?','packet',['Destino: 203.0.113.24','Destino: 203.0.113.42','Destino: 192.0.2.17'],1,'La dirección debe coincidir con el destino del ejemplo.'),
  ],
  6:[
    choice('p6-retry','En un envío que usa TCP faltan datos. ¿Qué mecanismo puede ayudar a recuperarlos?','packet',['Volver a enviar los datos que faltan','Cambiar el fondo de pantalla','Dar siempre por completo el archivo'],0,'TCP utiliza mecanismos de retransmisión para recuperar datos ausentes. No todas las aplicaciones funcionan de la misma manera.'),
    order('p6-five','Reconstruye las cinco partes del mensaje.','packet',['Parte 1','Parte 2','Parte 3','Parte 4','Parte 5'],'Se reconstruye el contenido usando el orden de las partes, no el momento en que llegaron.',{context:'Llegada: 5 · 2 · 4 · 1 · 3'}),
    choice('p6-different-route','Dos partes llegaron por rutas diferentes. ¿Eso impide siempre reconstruir el archivo?','packet',['Sí, siempre lo impide','No, si se reciben y organizan las partes necesarias','Solo importa que tengan el mismo color'],1,'En este modelo se puede reconstruir el archivo con todas sus partes, aunque los recorridos difieran.'),
    choice('p6-complete','Esperas 1, 2, 3 y 4. Recibes 1, 2, 2 y 4. ¿Ya está completo?','packet',['Sí: hay cuatro llegadas','No: hay una repetida y falta la 3','Sí: las etiquetas no importan'],1,'Contar llegadas no basta. Hay que revisar qué partes distintas se recibieron.'),
  ],
};
const CABLES:Record<AdvancedTier,AdvancedTask[]>={
  4:[
    choice('m4-sea','¿Qué puede conectar redes situadas a ambos lados de un mar?','cable',['Un cable submarino','Una fila de libros','Un altavoz'],0,'Algunas conexiones entre lugares viajan por cables colocados bajo el mar.'),
    choice('m4-light','¿Qué transporta la información en una fibra óptica?','cable',['Señales de luz','Hojas de papel','Gotas con letras'],0,'La fibra óptica transporta señales luminosas.'),
    order('m4-trip','Ordena este viaje simplificado de una conexión por mar.','cable',['Red del primer lugar','Entrada al cable submarino','Cable bajo el mar','Red del otro lugar'],'El cable forma parte de una conexión más amplia entre redes.'),
    choice('m4-backup','Un cable falla y existe otro recorrido disponible. ¿Qué podrían hacer los datos?','cable',['Tomar el recorrido alternativo','Saltar fuera de todos los cables por magia','Convertirse en tinta'],0,'Una red puede utilizar rutas alternativas disponibles.'),
  ],
  5:[
    choice('m5-ping','En estas mediciones, ¿qué ruta respondió antes?','cable',['Ruta A','Ruta B','Tardaron lo mismo'],0,'25 milisegundos es menos que 60 milisegundos.',{table:{headings:['Ruta','Tiempo de ida y vuelta'],rows:[['A','25 ms'],['B','60 ms']]}}),
    choice('m5-roundtrip','¿Qué mide el ping en esta actividad?','cable',['El tiempo de ida y vuelta de una prueba','Solo el tamaño de una imagen','El número de teclas'],0,'La respuesta vuelve al origen; por eso se observa un tiempo de ida y vuelta.'),
    choice('m5-distance','En este modelo ambas rutas tienen la misma velocidad y ninguna espera. ¿Cuál requiere menos recorrido?','cable',['La de 800 km','La de 1800 km','Son iguales'],0,'Bajo esas condiciones iguales, la ruta más corta tarda menos.',{table:{headings:['Ruta','Distancia del modelo'],rows:[['A','800 km'],['B','1800 km']]}}),
    order('m5-ping-trip','Ordena una prueba de ida y vuelta.','cable',['Sale la prueba','Llega al otro equipo','Regresa una respuesta','Se mide el tiempo total'],'Se mide desde que sale la prueba hasta que vuelve la respuesta.'),
  ],
  6:[
    choice('m6-now','Ayer la ruta A tardó menos; hoy la ruta B respondió antes. ¿Qué puedes concluir?','cable',['La medición puede cambiar con las condiciones','La ruta A será siempre la más rápida','Las mediciones nunca cambian'],0,'Una medición corresponde a un momento. El recorrido y las esperas pueden variar.'),
    choice('m6-trip','Una prueba tardó 30 ms en ir y 40 ms en volver en este ejemplo. ¿Qué tiempo total se observa?','cable',['30 ms','40 ms','70 ms'],2,'La ida y la vuelta suman 70 milisegundos.',{table:{headings:['Tramo','Tiempo del ejemplo'],rows:[['Ida','30 ms'],['Vuelta','40 ms']]}}),
    choice('m6-routes','La única ruta directa se rompió. Queda una ruta más larga y disponible. ¿Es posible seguir comunicándose?','cable',['Sí, si la red puede usar esa alternativa','No, todo cable del mundo dejó de funcionar','Sí, sin ningún equipo ni enlace'],0,'Una alternativa disponible puede permitir la comunicación aunque sea más larga.'),
    choice('m6-short','¿La distancia por sí sola explica siempre el tiempo de respuesta?','cable',['Sí, no influye nada más','No: también importan la ruta y las esperas','Solo importa el color del cable'],1,'La distancia es una parte de la explicación. Las condiciones de la red también influyen.'),
  ],
};
const DNS:Record<AdvancedTier,AdvancedTask[]>={
  4:[
    choice('d4-name','¿Cuál es un nombre de sitio en este ejemplo?','dns',['escuela.example','203.0.113.42','42 + 17'],0,'El nombre resulta más fácil de recordar; se pueden consultar sus direcciones asociadas.'),
    choice('d4-lookup','Busca la dirección de biblioteca.example.','dns',['192.0.2.17','192.0.2.130','203.0.113.42'],1,'La fila de biblioteca.example indica 192.0.2.130.',{table:DNS_TABLE}),
    order('d4-order','Ordena esta consulta simplificada de dirección.','dns',['Escribir el nombre','Consultar el DNS','Recibir una dirección','Conectar con el destino'],'El DNS ayuda a encontrar direcciones asociadas a nombres.'),
    choice('d4-purpose','¿Qué tarea representa nuestro directorio DNS?','dns',['Relacionar nombres con direcciones','Pintar todos los iconos','Elegir automáticamente tus amigos'],0,'Esta tabla representa una de las funciones del DNS: consultar direcciones de nombres.'),
  ],
  5:[
    choice('d5-school','La petición es para escuela.example. ¿Qué dirección usarías según la tabla?','dns',['203.0.113.42','192.0.2.17','192.0.2.130'],0,'Debes consultar la fila del nombre exacto.',{table:DNS_TABLE}),
    choice('d5-similar','Tu docente indicó escuela.example. ¿Cuál coincide exactamente?','dns',['escuela-regalos.example','escuela.example','escue1a.example'],1,'Los nombres parecidos pueden ser sitios distintos. Lee todas las letras.'),
    choice('d5-path','Mira esta dirección. ¿Cuál es el nombre del sitio?','dns',['escuela.example','lecturas','https'],0,'El nombre del sitio está antes de la primera barra que introduce la ruta.',{address:'https://escuela.example/lecturas'}),
    order('d5-query','Ordena lo que hace este modelo antes de pedir la página.','dns',['Elegir zoo.example','Consultar su dirección','Recibir 192.0.2.17','Pedir la página al destino'],'La consulta relaciona el nombre elegido con la dirección que figura en la tabla.',{table:DNS_TABLE}),
  ],
  6:[
    choice('d6-change','Un sitio conocido cambia de dirección IP y el DNS se actualiza. ¿Qué puede seguir usando la persona?','dns',['El mismo nombre del sitio','Obligatoriamente un teclado nuevo','Una contraseña publicada'],0,'El nombre puede mantenerse aunque cambien las direcciones asociadas.'),
    choice('d6-host','¿Es esta dirección exactamente escuela.example?','dns',['Sí, porque contiene esas palabras','No: el nombre completo es distinto','Sí, porque tiene una barra'],1,'El nombre completo es escuela.example.regalos.example, distinto de escuela.example.',{address:'https://escuela.example.regalos.example/premio'}),
    choice('d6-many','Un nombre tiene más de una dirección en un directorio. ¿Es necesariamente un error?','dns',['Sí, todo nombre solo puede tener una','No, un nombre puede tener varias direcciones','Sí, los nombres nunca tienen direcciones'],1,'El DNS puede asociar varias direcciones con un mismo nombre.'),
    choice('d6-no-result','El directorio no encuentra el nombre escrito. ¿Qué revisas primero?','dns',['Las letras del nombre y lo consultas con ayuda','Publicar tu contraseña para que te ayuden','Cambiar el dibujo del mouse'],0,'Un error de escritura puede consultar un nombre distinto. Revisarlo es un primer paso razonable.'),
  ],
};
const SECURITY:Record<AdvancedTier,AdvancedTask[]>={
  4:[
    choice('s4-private','¿Cuál de estos datos debe mantenerse privado?','shield',['Mi contraseña','Mi color favorito','El título de un cuento'],0,'Una contraseña protege el acceso a tu cuenta. No se publica ni se entrega a desconocidos.'),
    choice('s4-https','¿Qué protege principalmente una conexión HTTPS?','shield',['El viaje de la información entre tu navegador y ese sitio','La verdad de todos los textos del sitio','Que nunca haya mensajes engañosos'],0,'HTTPS cifra la conexión. Eso no garantiza que el contenido o quien lo publica sean confiables.'),
    choice('s4-ask','Una página desconocida pide tu dirección de casa. ¿Qué haces?','shield',['La escribo enseguida','Me detengo y consulto con un adulto de confianza','La publico también en comentarios'],1,'Tu dirección es información personal. Conviene detenerse y pedir ayuda antes de compartirla.'),
    order('s4-check','Ordena esta revisión antes de usar una cuenta de práctica.','shield',['Identificar el sitio esperado','Revisar su dirección','Comprobar la conexión y pedir ayuda si hay dudas','Usar la cuenta con permiso'],'La revisión va antes de introducir información.'),
  ],
  5:[
    choice('s5-prize','Un mensaje promete un premio y pide tu contraseña. ¿Qué decisión es adecuada?','shield',['Entregar la contraseña para conseguirlo','No entregarla y consultar con un adulto','Mandarla también a tus contactos'],1,'Una promesa de premio no justifica compartir una contraseña.'),
    choice('s5-http','Esta página de práctica no usa HTTPS. ¿Es buen lugar para escribir una contraseña real?','shield',['No: detente y busca ayuda','Sí, si tiene dibujos bonitos','Sí, porque el nombre es corto'],0,'La conexión indicada no está cifrada con HTTPS. No introduzcas ahí una contraseña real.',{address:'http://escuela.example/entrada'}),
    choice('s5-download','Aparece una descarga inesperada mientras lees. ¿Qué haces?','shield',['La abro sin saber qué es','La reviso con el docente o un adulto antes de abrirla','La envío a todo el grupo'],1,'Una descarga inesperada se revisa antes de abrirse. No hace falta aceptarla para seguir leyendo.'),
    order('s5-help','El sitio pide algo que no esperabas. Ordena una respuesta prudente.','shield',['Detenerme','Evitar enviar mis datos','Pedir ayuda a una persona de confianza','Decidir con esa ayuda cómo seguir'],'Pedir ayuda y detenerse evita actuar por presión.'),
  ],
  6:[
    choice('s6-lock','Hay HTTPS, pero la página imita el nombre de tu escuela y pide tu contraseña para un premio. ¿Qué concluyes?','shield',['HTTPS vuelve confiable cualquier petición','El cifrado no hace confiable esa petición','Debo escribir la contraseña más rápido'],1,'La conexión puede estar cifrada y aun así pertenecer a un sitio engañoso.',{address:'https://escuela.example.regalos.example/premio'}),
    choice('s6-domain','El sitio autorizado es escuela.example. ¿Cuál de estas direcciones coincide con ese nombre?','shield',['https://escuela.example/entrada','https://escuela-segura.example/entrada','https://regalos.example/escuela.example'],0,'La primera usa el nombre indicado. Una palabra dentro de la ruta de otro sitio no cambia su identidad.'),
    choice('s6-friend','Una persona del juego dice que necesita tu contraseña para ayudarte. ¿Qué haces?','shield',['La comparto porque dijo que es mi amigo','No la comparto y busco ayuda fuera de ese mensaje','La pongo en mi nombre de usuario'],1,'Un contacto del juego no necesita conocer tu contraseña. Busca ayuda de una persona de confianza.'),
    choice('s6-shared','Terminaste de usar una cuenta en una computadora compartida. ¿Qué acción ayuda a protegerla?','shield',['Cerrar sesión y revisar que saliste de la cuenta','Dejarla abierta para la siguiente persona','Escribir la contraseña junto al teclado'],0,'Cerrar sesión evita que otra persona continúe usando tu cuenta abierta.'),
  ],
};
export const ADVANCED_TASKS:Record<InternetChapterId,Record<AdvancedTier,AdvancedTask[]>>={netz:NETWORK,post:PACKETS,meer:CABLES,telefonbuch:DNS,schloss:SECURITY};
export function advancedTasks(chapter:InternetChapterId,tier:Tier):AdvancedTask[]{return ADVANCED_TASKS[chapter][Math.min(6,Math.max(4,tier)) as AdvancedTier];}
export function choiceOptions(task:AdvancedTask,index:number):AdvancedOption[]{const offset=(index+1)%task.options.length;return [...task.options.slice(offset),...task.options.slice(0,offset)];}
export function checkOrderPart(task:AdvancedTask,placed:readonly string[],part:string,slot:number):'ignore'|'wrong'|'correct'{
  if(task.kind!=='order'||!task.options.some(o=>o.id===part)||placed.includes(part))return 'ignore';
  return slot===placed.length&&task.answer[slot]===part?'correct':'wrong';
}
