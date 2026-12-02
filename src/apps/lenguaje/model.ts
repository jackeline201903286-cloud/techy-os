import type { Tier } from '../shared/levelTypes';
export type PictureId = 'sun' | 'moon' | 'cat' | 'fish' | 'frog' | 'house' | 'child' | 'gnu' | 'tree' | 'flower' | 'book' | 'turtle' | 'butterfly' | 'keyboard';
export type Word = { id: PictureId; text: string; spoken: string };
export const WORDS: readonly Word[] = [
  {id:'sun',text:'SOL',spoken:'sol'}, {id:'moon',text:'LUNA',spoken:'luna'},
  {id:'cat',text:'GATO',spoken:'gato'}, {id:'fish',text:'PEZ',spoken:'pez'},
  {id:'frog',text:'RANA',spoken:'rana'}, {id:'house',text:'CASA',spoken:'casa'},
  {id:'child',text:'NIÑO',spoken:'niño'}, {id:'gnu',text:'ÑU',spoken:'ñu'},
  {id:'tree',text:'ÁRBOL',spoken:'árbol'}, {id:'flower',text:'FLOR',spoken:'flor'},
  {id:'book',text:'LIBRO',spoken:'libro'}, {id:'turtle',text:'TORTUGA',spoken:'tortuga'},
  {id:'butterfly',text:'MARIPOSA',spoken:'mariposa'}, {id:'keyboard',text:'TECLADO',spoken:'teclado'},
];
export const ALPHABET = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
export type Random = () => number;
export function mix<T>(values: readonly T[], rng: Random = Math.random): T[] {
  const a=[...values];
  for(let i=a.length-1;i>0;i--){const j=Math.max(0,Math.min(i,Math.floor(rng()*(i+1))));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
export type LetterRound = { prompt: string; answer: string; choices: string[]; upper: boolean };
export function letterRounds(rng: Random = Math.random,tier:Tier=1): LetterRound[] {
  const alphabet=tier<=2?ALPHABET:tier<=4?[...ALPHABET,'Á','É','Í','Ó','Ú','Ü']:WORDS.map(w=>w.text);
  const anchor=tier>=5?'NIÑO':'Ñ';
  const picked=[...mix(alphabet.filter(c=>c!==anchor),rng).slice(0,tier+3),anchor];
  return picked.map((c,i)=>{const upper=(i+tier-1)%2===0;const answer=upper?c.toLowerCase():c;const options=[c,...mix(alphabet.filter(x=>x!==c),rng).slice(0,Math.min(5,tier+1))].map(x=>upper?x.toLowerCase():x);return {prompt:upper?c:c.toLowerCase(),answer,choices:mix(options,rng),upper};});
}
export type WordRound = { word: Word; answer: string; choices: string[]; letterIndex:number; instruction:string };
export function wordRounds(kind:'initial'|'word',rng:Random=Math.random,tier:Tier=1):WordRound[]{
  const available=tier===1?WORDS.filter(w=>!['tree','flower','book','turtle','butterfly','keyboard'].includes(w.id)):WORDS;
  const selected=[...mix(available.filter(w=>w.id!=='gnu'),rng).slice(0,Math.min(7,tier+3)),WORDS.find(w=>w.id==='gnu')!];
  return selected.map((word,i)=>{const letterIndex=tier<=2?0:tier<=4?word.text.length-1:Math.min(word.text.length-1,1+(tier===6?i%3:0));const source=kind==='initial'?word.text[letterIndex]:word.text;const lower=tier%2===0;const answer=lower?source.toLowerCase():source;const alternatives=kind==='initial'?[...ALPHABET,'Á','É','Í','Ó','Ú','Ü']:WORDS.map(w=>w.text);const candidates=alternatives.map(x=>lower?x.toLowerCase():x);return {word,answer,letterIndex,instruction:kind==='word'?'¿Cuál palabra nombra el dibujo?':letterIndex===0?'¿Con qué letra empieza?':letterIndex===word.text.length-1?'¿Con qué letra termina?':`¿Cuál es la letra número ${letterIndex+1} de ${word.spoken}?`,choices:mix([answer,...mix(candidates.filter(x=>x!==answer),rng).slice(0,Math.min(5,tier+1))],rng)};});
}
export function assemblyWords(rng:Random=Math.random,tier:Tier=1):Word[]{
 const ids=[['cat','moon','house','child'],['sun','fish','frog','gnu'],['book','flower','child','cat'],['tree','child','moon','house'],['turtle','keyboard','butterfly','tree'],['butterfly','keyboard','turtle','book']][tier-1];
 return mix(WORDS.filter(w=>ids.includes(w.id)),rng).map(w=>tier===2||tier===6?{...w,text:w.text.toLowerCase()}:w);
}
export type LetterTile={id:string;letter:string};
export function letterTiles(word:Word,rng:Random=Math.random):LetterTile[]{return mix([...word.text].map((letter,i)=>({id:`${word.id}-${i}`,letter})),rng);}
export function validLetterDrop(word:string,slots:readonly (string|null)[],tiles:readonly LetterTile[],tileId:string,slot:number):boolean {
  const tile=tiles.find(t=>t.id===tileId);
  return !!tile && Number.isInteger(slot) && slot>=0 && slot<word.length && !slots.includes(tileId) && slots[slot]===null && tile.letter===word[slot];
}

export const LITTLE_STORY = {
  title:'Luna y la semilla',
  pages:[
    {scene:0,text:'Luna salió al jardín. Vio una semilla junto al camino. La recogió con mucho cuidado.'},
    {scene:1,text:'Luna puso la semilla en la tierra. Después trajo agua y la regó. El sol iluminó el jardín.'},
    {scene:2,text:'Con el tiempo, creció una flor. Luna llamó a su amigo Techy. Los dos miraron la flor y sonrieron.'},
  ],
  questions:[
    {prompt:'¿Qué encontró Luna?',choices:['Una semilla','Una pelota','Un zapato'],answer:'Una semilla'},
    {prompt:'¿Qué creció al final?',choices:['Una casa','Una flor','Una montaña'],answer:'Una flor'},
  ],
} as const;

export type ReadingTheme = 'seed' | 'bridge' | 'beach' | 'music' | 'note' | 'space';
export type ShortReading = {
  id: string; title: string; theme: ReadingTheme; level: 'Primeras lecturas' | 'Sigo leyendo' | 'Leo un poco más';
  pages: readonly { scene: number; text: string }[];
  questions: readonly { prompt: string; choices: readonly string[]; answer: string }[];
};
/** Original short stories in Spanish. IDs also identify each saved reading result. */
export const SHORT_READINGS: readonly ShortReading[] = [
  { id: 'cuento-semilla', theme: 'seed', level: 'Primeras lecturas', ...LITTLE_STORY },
  {
    id: 'cuento-puente', title: 'El puente de Rita', theme: 'bridge', level: 'Primeras lecturas',
    pages: [
      { scene: 0, text: 'Rita, la rana, quería cruzar un charco. Al otro lado estaba su amigo Techy.' },
      { scene: 1, text: 'Techy acercó una rama. Rita la colocó sobre el agua. Juntos hicieron un puente.' },
      { scene: 2, text: 'Rita cruzó despacio y abrazó a su amigo. Después jugaron en el jardín.' },
    ],
    questions: [
      { prompt: '¿Qué usaron para hacer el puente?', choices: ['Una rama', 'Una silla', 'Una caja'], answer: 'Una rama' },
      { prompt: '¿Quién ayudó a Rita?', choices: ['Luna', 'Techy', 'Iñaki'], answer: 'Techy' },
    ],
  },
  {
    id: 'cuento-playa', title: 'Huellas en la playa', theme: 'beach', level: 'Sigo leyendo',
    pages: [
      { scene: 0, text: 'Luna paseaba por la playa cuando vio unas huellas pequeñas en la arena. Las siguió con curiosidad.' },
      { scene: 1, text: 'Detrás de una roca encontró un cangrejo. El pequeño animal caminaba de lado y buscaba una concha.' },
      { scene: 2, text: 'Luna le mostró una concha junto al mar. Luego se sentó lejos para observarlo sin molestarlo. Había descubierto un vecino de la playa.' },
    ],
    questions: [
      { prompt: '¿De quién eran las huellas?', choices: ['Un perro', 'Un cangrejo', 'Una rana'], answer: 'Un cangrejo' },
      { prompt: '¿Qué buscaba el cangrejo?', choices: ['Una concha', 'Una flor', 'Un libro'], answer: 'Una concha' },
    ],
  },
  {
    id: 'cuento-tambor', title: 'El ritmo de Tomás', theme: 'music', level: 'Sigo leyendo',
    pages: [
      { scene: 0, text: 'Tomás encontró una caja vacía. La puso sobre una mesa y la golpeó suavemente con las manos. Sonaba como un tambor.' },
      { scene: 1, text: 'Su hermana marcó un ritmo con palmas: dos golpes y una pausa. Tomás escuchó y lo repitió en la caja.' },
      { scene: 2, text: 'Al final tocaron juntos una canción. Cuando la abuela llegó, le regalaron un pequeño concierto.' },
    ],
    questions: [
      { prompt: '¿Qué usó Tomás como tambor?', choices: ['Una caja vacía', 'Un vaso', 'Un zapato'], answer: 'Una caja vacía' },
      { prompt: '¿Quién recibió el concierto?', choices: ['El vecino', 'La abuela', 'Techy'], answer: 'La abuela' },
    ],
  },
  {
    id: 'cuento-nota', title: 'La nota de Iñaki', theme: 'note', level: 'Leo un poco más',
    pages: [
      { scene: 0, text: 'Iñaki quería invitar a su amiga a leer. Como ella no estaba en casa, escribió una nota con letras grandes: «Te espero mañana en el jardín».' },
      { scene: 1, text: 'Dibujó un libro junto al mensaje y guardó la nota en un sobre. Después la dejó en el buzón de su amiga.' },
      { scene: 2, text: 'Al día siguiente, los dos se sentaron bajo un árbol. Ella llevó un cuento de animales e Iñaki llevó uno sobre las estrellas. Se turnaron para leer.' },
    ],
    questions: [
      { prompt: '¿Dónde dejó Iñaki la nota?', choices: ['En el buzón', 'En la cocina', 'En una mochila'], answer: 'En el buzón' },
      { prompt: '¿Dónde se sentaron para leer?', choices: ['En la playa', 'Bajo un árbol', 'En un autobús'], answer: 'Bajo un árbol' },
    ],
  },
  {
    id: 'cuento-estrella', title: 'La estrella de papel', theme: 'space', level: 'Leo un poco más',
    pages: [
      { scene: 0, text: 'Techy y Luna preparaban una fiesta en el jardín. Querían colgar una estrella de papel, pero el viento movía la cinta y no lograban sujetarla.' },
      { scene: 1, text: 'Primero pusieron la estrella sobre la mesa. Después ataron una cinta a cada punta. Por último, Techy sostuvo la decoración mientras Luna hacía los nudos.' },
      { scene: 2, text: 'La estrella quedó firme entre dos ramas. Cuando llegaron sus amigos, todos miraron la decoración. Techy sonrió: seguir los pasos con calma les había ayudado.' },
    ],
    questions: [
      { prompt: '¿De qué estaba hecha la estrella?', choices: ['De papel', 'De piedra', 'De hielo'], answer: 'De papel' },
      { prompt: '¿Qué ataron a las puntas?', choices: ['Una cuerda gruesa', 'Una cinta', 'Una flor'], answer: 'Una cinta' },
    ],
  },
];

export type StoryRole='character'|'place'|'action'|'ending';
export type StoryCard={id:string;role:StoryRole;label:string;line:string};
export const STORY_CARDS:readonly StoryCard[]=[
  {id:'cat',role:'character',label:'Luna, la gata',line:'Luna, la gata, salió a explorar.'},
  {id:'techy',role:'character',label:'Techy',line:'Techy salió a explorar.'},
  {id:'frog',role:'character',label:'Rita, la rana',line:'Rita, la rana, salió a explorar.'},
  {id:'garden',role:'place',label:'El jardín',line:'Llegó a un jardín lleno de colores.'},
  {id:'beach',role:'place',label:'La playa',line:'Llegó a una playa tranquila.'},
  {id:'space',role:'place',label:'Un planeta',line:'Llegó a un planeta de un cuento.'},
  {id:'draw',role:'action',label:'Dibujar una flor',line:'Allí dibujó una flor para sus amigos.'},
  {id:'ball',role:'action',label:'Encontrar una pelota',line:'Allí encontró una pelota y jugó un rato.'},
  {id:'meet',role:'action',label:'Saludar a un amigo',line:'Allí saludó a un amigo y le contó su aventura.'},
  {id:'home',role:'ending',label:'Volver a casa',line:'Al final, volvió a casa con una gran sonrisa.'},
  {id:'friends',role:'ending',label:'Invitar a sus amigos',line:'Al final, invitó a sus amigos a compartir la aventura.'},
  {id:'remember',role:'ending',label:'Guardar un recuerdo',line:'Al final, hizo un dibujo para recordar aquel día.'},
];
export const STORY_ROLES:readonly StoryRole[]=['character','place','action','ending'];
export const STORY_ROLE_LABELS:Record<StoryRole,string>={character:'¿Quién?',place:'¿Dónde?',action:'¿Qué pasó?',ending:'¿Cómo terminó?'};
export type StoryProject={title:string;paper:'mint'|'cream'|'pink';panels:[string|null,string|null,string|null,string|null]};
export function defaultStory():StoryProject{return {title:'Mi historia',paper:'cream',panels:[null,null,null,null]};}
export function sanitizeStory(raw:unknown):StoryProject|undefined{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return undefined;
  const v=raw as Record<string,unknown>;
  const panels=STORY_ROLES.map((role,i)=>{const id=Array.isArray(v.panels)?v.panels[i]:null;return typeof id==='string'&&STORY_CARDS.some(c=>c.id===id&&c.role===role)?id:null;}) as StoryProject['panels'];
  // Control characters are removed from imported titles before rendering or speech.
  // eslint-disable-next-line no-control-regex
  return {title:typeof v.title==='string'?v.title.replace(/[\u0000-\u001f]/g,'').trim().slice(0,40)||'Mi historia':'Mi historia',paper:v.paper==='mint'||v.paper==='pink'?v.paper:'cream',panels};
}
export function placeStoryCard(project:StoryProject,cardId:string,slot:number):StoryProject|null{
  const card=STORY_CARDS.find(c=>c.id===cardId);
  if(!card||card.role!==STORY_ROLES[slot])return null;
  const panels=[...project.panels] as StoryProject['panels'];panels[slot]=cardId;return {...project,panels};
}
export function storyLines(project:StoryProject):string[]{return project.panels.map(id=>STORY_CARDS.find(c=>c.id===id)?.line??'');}
