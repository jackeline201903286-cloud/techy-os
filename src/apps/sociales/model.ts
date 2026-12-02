export type PlaceId = 'library' | 'park' | 'school' | 'market' | 'plaza' | 'workshop' | 'home' | 'garden' | 'community';
export type SocialArt = PlaceId | 'book' | 'pencil' | 'basket' | 'ball' | 'hands' | 'listen' | 'share' | 'ask' | 'ignore' | 'shout' | 'order' | 'map' | 'family' | 'paint' | 'paper';
export interface SocialChoice { id: string; label: string; art: SocialArt }
export interface SocialQuestion { id: string; prompt: string; choices: readonly SocialChoice[]; answer: string; explanation: string }
export const PLACES: readonly {id:PlaceId;name:string;row:number;column:number}[] = [
  {id:'library',name:'Biblioteca',row:0,column:0}, {id:'park',name:'Parque',row:0,column:1}, {id:'school',name:'Escuela',row:0,column:2},
  {id:'market',name:'Mercado',row:1,column:0}, {id:'plaza',name:'Plaza',row:1,column:1}, {id:'workshop',name:'Taller',row:1,column:2},
  {id:'home',name:'Casas',row:2,column:0}, {id:'garden',name:'Jardín',row:2,column:1}, {id:'community',name:'Centro comunitario',row:2,column:2},
];
const place = (id:PlaceId):SocialChoice => ({id,label:PLACES.find(p=>p.id===id)!.name,art:id});
export const PLACE_QUESTIONS: readonly SocialQuestion[] = [
  {id:'books',prompt:'Queremos escoger un libro para leer. ¿A dónde vamos?',choices:[place('market'),place('library'),place('park')],answer:'library',explanation:'En la biblioteca del barrio podemos encontrar libros para leer.'},
  {id:'fruit',prompt:'La lista de compras dice: frutas y verduras. ¿Qué lugar visitamos?',choices:[place('market'),place('school'),place('library')],answer:'market',explanation:'En este mercado hay puestos de frutas y verduras.'},
  {id:'learn',prompt:'Techy va a aprender con su grupo y su docente. ¿A dónde se dirige?',choices:[place('park'),place('workshop'),place('school')],answer:'school',explanation:'La escuela de nuestro barrio tiene espacios para aprender en grupo.'},
  {id:'repair',prompt:'Una persona del barrio va a reparar una silla en su mesa de trabajo. ¿Qué lugar utiliza?',choices:[place('library'),place('workshop'),place('garden')],answer:'workshop',explanation:'En este taller hay herramientas y un espacio de trabajo para reparar.'},
  {id:'together',prompt:'El barrio organizó una reunión y un taller de dibujo para todos. ¿Dónde será?',choices:[place('community'),place('market'),place('home')],answer:'community',explanation:'En esta historia, la reunión se celebra en el centro comunitario.'},
];
export const MAP_STOPS: readonly {id:string;prompt:string;answer:PlaceId;hint:string}[] = [
  {id:'upper-left',prompt:'Lleva a Techy a la biblioteca: está arriba, a la izquierda.',answer:'library',hint:'Busca el edificio de libros en la esquina de arriba a la izquierda.'},
  {id:'right-center',prompt:'Ahora vamos al taller: está a la derecha de la plaza.',answer:'workshop',hint:'La plaza está en el centro. El taller está justo a su derecha.'},
  {id:'bottom-center',prompt:'Visita el jardín: está debajo de la plaza.',answer:'garden',hint:'Busca la casilla debajo del centro del mapa.'},
  {id:'upper-right',prompt:'Termina en la escuela: está arriba, a la derecha.',answer:'school',hint:'La escuela está en la esquina de arriba a la derecha.'},
];
export const SEQUENCES: readonly {id:string;title:string;cards:readonly SocialChoice[]}[] = [
  {id:'library-day',title:'Un rato de lectura',cards:[{id:'choose-book',label:'Elegimos un libro.',art:'book'},{id:'read-book',label:'Leemos juntos.',art:'family'},{id:'return-book',label:'Guardamos el libro.',art:'library'}]},
  {id:'mural-day',title:'Creamos un mural',cards:[{id:'prepare-paper',label:'Preparamos el papel.',art:'paper'},{id:'draw-mural',label:'Dibujamos el mural.',art:'paint'},{id:'show-mural',label:'Compartimos el dibujo.',art:'hands'}]},
  {id:'workshop-day',title:'Un taller en equipo',cards:[{id:'listen-plan',label:'Escuchamos la propuesta.',art:'listen'},{id:'share-work',label:'Colaboramos en el trabajo.',art:'share'},{id:'tidy-up',label:'Ordenamos al terminar.',art:'basket'}]},
];
export function validSequenceDrop(sequenceId:string,placed:readonly (string|null)[],cardId:string,slot:number):boolean {
  const sequence=SEQUENCES.find(s=>s.id===sequenceId);
  return !!sequence && Number.isInteger(slot) && slot>=0 && slot<sequence.cards.length && !placed[slot] && !placed.includes(cardId) && sequence.cards[slot].id===cardId;
}
export function completeSequence(sequenceId:string,placed:readonly (string|null)[]):boolean {
  const sequence=SEQUENCES.find(s=>s.id===sequenceId);
  return !!sequence && placed.length===sequence.cards.length && sequence.cards.every((card,index)=>placed[index]===card.id);
}
export const COEXISTENCE: readonly SocialQuestion[] = [
  {id:'turns',prompt:'Dos personas quieren usar el mismo libro. ¿Qué acuerdo les ayuda?',choices:[{id:'hide',label:'Esconder el libro.',art:'ignore'},{id:'turns',label:'Organizar turnos.',art:'share'},{id:'pull',label:'Quitárselo de las manos.',art:'shout'}],answer:'turns',explanation:'Con turnos, ambas personas pueden disfrutar del libro.'},
  {id:'listen',prompt:'Alguien está contando una idea. ¿Cómo podemos escucharla?',choices:[{id:'listen',label:'Esperar y escuchar.',art:'listen'},{id:'interrupt',label:'Interrumpir a cada momento.',art:'shout'},{id:'leave',label:'Ignorar lo que dice.',art:'ignore'}],answer:'listen',explanation:'Escuchar y esperar nuestro turno ayuda a conocer otras ideas.'},
  {id:'welcome',prompt:'Llega una persona nueva al grupo. ¿Qué podemos hacer?',choices:[{id:'exclude',label:'Dejarla fuera del juego.',art:'ignore'},{id:'welcome',label:'Invitarla a participar.',art:'hands'},{id:'laugh',label:'Burlarnos de su nombre.',art:'shout'}],answer:'welcome',explanation:'Podemos aprender su nombre y explicarle cómo participar.'},
  {id:'different',prompt:'Una compañera elige señalar una tarjeta para responder. ¿Cómo la acompañamos?',choices:[{id:'rush',label:'Apurarla y responder por ella.',art:'shout'},{id:'block',label:'Quitarle la tarjeta.',art:'ignore'},{id:'respect',label:'Darle tiempo y observar su respuesta.',art:'listen'}],answer:'respect',explanation:'Podemos expresar ideas de distintas maneras. Todas merecen atención y respeto.'},
  {id:'tidy',prompt:'Terminó el taller y quedaron materiales sobre las mesas. ¿Qué ayuda al grupo?',choices:[{id:'tidy',label:'Organizarnos para guardar.',art:'basket'},{id:'blame',label:'Culpar a alguien sin hablar.',art:'shout'},{id:'hide',label:'Esconder los materiales.',art:'ignore'}],answer:'tidy',explanation:'Acordar tareas y colaborar hace más sencillo dejar listo el espacio.'},
];
export interface SocialReading {id:string;title:string;theme:'park'|'family';pages:readonly string[];questions:readonly SocialQuestion[]}
export const READINGS: readonly SocialReading[] = [
  {id:'lectura-parque',title:'Un parque para compartir',theme:'park',pages:[
    'En el barrio de Techy hay un parque pequeño. Una tarde, Ana llega con su abuelo. Iñaki trae un libro y Sol lleva una pelota.',
    'El grupo escucha las ideas de todos. Acuerdan turnos: primero juegan con la pelota y después leen bajo un árbol.',
    'Antes de volver a casa, guardan sus cosas y recogen los papeles que usaron. El parque queda listo para otras personas.',
  ],questions:[
    {id:'park-agreement',prompt:'¿Cómo eligieron qué hacer?',choices:[{id:'together',label:'Escucharon y acordaron turnos.',art:'listen'},{id:'alone',label:'Una persona decidió todo.',art:'ignore'},{id:'argue',label:'Escondieron la pelota.',art:'ball'}],answer:'together',explanation:'Escucharon las ideas del grupo y acordaron turnos.'},
    {id:'park-end',prompt:'¿Qué hicieron antes de irse?',choices:[{id:'leave',label:'Dejaron sus cosas en el parque.',art:'ignore'},{id:'tidy',label:'Guardaron y recogieron lo que usaron.',art:'basket'},{id:'shop',label:'Fueron al mercado.',art:'market'}],answer:'tidy',explanation:'Guardaron sus cosas y recogieron los papeles que usaron.'},
  ]},
  {id:'lectura-familias',title:'Casas distintas, cuidados compartidos',theme:'family',pages:[
    'Nora vive con su abuelo. Iñaki comparte su casa con su papá y su hermana. Sol vive con su mamá. Cada hogar tiene sus propias costumbres.',
    'Un sábado se reúnen en el centro comunitario. Preparan un mural con dibujos de las personas que los cuidan.',
    'Los dibujos son diferentes. Todos escuchan las historias con respeto. Techy aprende que podemos cuidar, ayudar y compartir de muchas maneras.',
  ],questions:[
    {id:'family-meeting',prompt:'¿Dónde prepararon el mural?',choices:[{id:'community',label:'En el centro comunitario.',art:'community'},{id:'market',label:'En un puesto del mercado.',art:'market'},{id:'library',label:'En la biblioteca.',art:'library'}],answer:'community',explanation:'Se reunieron el sábado en el centro comunitario.'},
    {id:'family-respect',prompt:'¿Cómo escucharon las historias?',choices:[{id:'laugh',label:'Con burlas.',art:'shout'},{id:'ignore',label:'Sin prestar atención.',art:'ignore'},{id:'respect',label:'Con atención y respeto.',art:'listen'}],answer:'respect',explanation:'Las historias y los hogares eran diferentes; todos las escucharon con respeto.'},
  ]},
];
