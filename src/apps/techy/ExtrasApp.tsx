import type { Tier } from '../shared/levelTypes';
import { useEffect, useRef, useState } from 'react';
import { speak } from '../../core/speech';
import { Emoji } from '../../os/Emoji';
import { Icon } from '../../os/Icon';
import type { EmojiName } from '../../core/emoji';
import { PracticeHub, type PracticeSection } from './PracticeHub';
import { shuffled, PuzzleGame, MemoryGame, type GameFinish } from './MouseGames';
import { BlocksGame, SnakeGame } from './ArcadeGames';
import { MatchGame } from './MatchGame';
import { RunnerGame } from './RunnerGame';
import { RunnerArt } from './RunnerArt';
import { ArrowPatternGame, ArrowPatternArt } from './ArrowPatternGame';
import { TOY_GAMES } from './ToyCatalog';
import { PuzzlePicture } from './ToyArt';
import { OBSERVATION_GAMES } from './ObservationGames';
type Kind='palabras'|'patrones'|'conteo'|'intruso'|'igual';
type Question={prompt:string;picture?:EmojiName;sequence?:EmojiName[];choices:string[];answer:string;visual?:boolean;ask?:string};
const words:[EmojiName,string][]=[['cat-face','GATO'],['dog-face','PERRO'],['bear','OSO'],['crescent-moon','LUNA'],['fish','PEZ'],['duck','PATO'],['frog','RANA'],['monkey-face','MONO'],['house','CASA'],['sunflower','FLOR'],['turtle','TORTUGA'],['rocket','COHETE']];
const pictures:EmojiName[]=['red-apple','banana','star','red-heart','cat-face','fish','rabbit-face','rocket','turtle','butterfly','frog','sunflower'];
function questions(kind:Kind,tier:Tier):Question[]{return Array.from({length:3+tier},()=>{
 const choices=Math.min(6,2+tier);
 if(kind==='palabras'){const [pic,word]=shuffled(words)[0];return{prompt:'¿Cuál es la palabra?',picture:pic,choices:shuffled([word,...shuffled(words.filter(w=>w[1]!==word)).slice(0,choices-1).map(w=>w[1])]),answer:word,ask:`¿Cuál dice ${word}?`};}
 if(kind==='patrones'){const bank=shuffled(pictures),patterns=[[0,1],[0,0,1],[0,1,1],[0,1,2],[0,1,1,0],[0,1,2,3]],pattern=patterns[tier-1],length=pattern.length*2-1;return{prompt:'¿Qué sigue?',sequence:Array.from({length},(_,i)=>bank[pattern[i%pattern.length]]),choices:shuffled(bank.slice(0,Math.max(3,pattern.length))),answer:bank[pattern[length%pattern.length]],visual:true};}
 if(kind==='intruso'){const[a,b]=shuffled(pictures);return{prompt:'¿Cuál es diferente?',sequence:shuffled([...Array<EmojiName>(3+tier).fill(a),b]),choices:shuffled([a,b]),answer:b,visual:true};}
 if(kind==='igual'){const bank=shuffled(pictures).slice(0,choices),a=bank[0];return{prompt:'Encuentra el que es igual',picture:a,choices:shuffled(bank),answer:a,visual:true};}
 const n=1+Math.floor(Math.random()*(3+tier*2)),other=Array.from({length:choices-1},(_,i)=>n+i+1);return{prompt:'¿Cuántos hay?',sequence:Array<EmojiName>(n).fill(shuffled(pictures)[0]),choices:shuffled([n,...other].map(String)),answer:String(n)};
});}
function Quiz({kind,onFinish,tier}:{kind:Kind;onFinish:GameFinish;tier:Tier}) {
 const [qs]=useState(()=>questions(kind,tier));
 const [i,setI]=useState(0),[message,setMessage]=useState(''),[accepted,setAccepted]=useState(false);
 const errors=useRef(0),finished=useRef(false),acceptedRef=useRef(false);
 const q=qs[i];
 useEffect(()=>{speak(q.ask??q.prompt);},[q]);
 function answer(v:string) {
  if(finished.current||acceptedRef.current)return;
  if(v!==q.answer){errors.current++;setMessage('Mira con calma y prueba otra vez.');return;}
  acceptedRef.current=true;setAccepted(true);setMessage('¡Muy bien!');
 }
 function next() {
  if(!acceptedRef.current||finished.current)return;
  if(i+1===qs.length){finished.current=true;onFinish(errors.current,qs.length);return;}
  acceptedRef.current=false;setAccepted(false);setMessage('');setI(n=>n+1);
 }
 return <><h3>{q.prompt} <button className="btn btn-ghost" aria-label="Escuchar pregunta" onClick={()=>speak(q.ask??q.prompt,{force:true})}><Icon name="speaker" size={22}/></button></h3><p>{i+1} de {qs.length}</p><div className="techy-pics">{q.picture&&<Emoji name={q.picture} size={110}/>} {q.sequence?.map((e,j)=><Emoji key={j} name={e} size={60}/>)}{kind==='patrones'&&<strong>?</strong>}</div><div className="techy-choices">{q.choices.map(c=><button key={c} className="btn btn-sky btn-big" disabled={accepted} onClick={()=>answer(c)}>{q.visual?<Emoji name={c as EmojiName} size={60}/>:c}</button>)}</div><p aria-live="polite">{message}</p>{accepted&&<button className="btn btn-leaf" onClick={next}>{i+1===qs.length?'Ver mis estrellas':'Siguiente'}</button>}</>;
}

const sections:PracticeSection[]=[{title:'Palabras y números',games:[
 {id:'palabras',title:'Encuentra la palabra',icon:'memo',description:'Escucha y elige la palabra de la imagen.',Game:p=><Quiz {...p} kind="palabras"/>},
 {id:'conteo',title:'Cuenta los objetos',icon:'input-numbers',description:'Cuenta y elige el número.',Game:p=><Quiz {...p} kind="conteo"/>},
]},{title:'Lógica y memoria',games:[
 {id:'patrones',title:'Completa el patrón',icon:'puzzle-piece',description:'Descubre qué objeto sigue.',Game:p=><Quiz {...p} kind="patrones"/>},
 {id:'igual',title:'Busca el igual',icon:'magnifying-glass-tilted-left',description:'Encuentra el objeto que se parece al modelo.',Game:p=><Quiz {...p} kind="igual"/>},
 {id:'intruso',title:'El intruso',icon:'light-bulb',description:'Encuentra el objeto diferente.',Game:p=><Quiz {...p} kind="intruso"/>},
 {id:'memoria',title:'Parejas',icon:'brain',description:'Recuerda las tarjetas y encuentra parejas.',Game:MemoryGame},
 {id:'rompecabezas',title:'Rompecabezas',icon:'puzzle-piece',Art:PuzzlePicture,description:'Arma seis escenas, desde 4 hasta 20 piezas.',Game:PuzzleGame},
]},{title:'Arcade · Partidas sin límite',games:[
 {id:'dulces',title:'Dulces de colores',icon:'lollipop',description:'Intercambia dos dulces vecinos y junta tres iguales. Juega sin límite y guarda tus puntos.',Game:MatchGame,arcade:true},
 {id:'bloques',title:'Bloques de colores',icon:'joystick',description:'Mueve y gira bloques para completar filas.',Game:BlocksGame,arcade:true},
 {id:'serpiente',title:'Serpiente',icon:'red-apple',description:'Recoge manzanas con las flechas. Evita tocar los bordes y tu cuerpo.',Game:SnakeGame,arcade:true},
 {id:'corredor',title:'Dino a la carrera',icon:'joystick',Art:RunnerArt,description:'Salta los troncos con Espacio, ↑ o un clic. Elige tus dibujitos y guarda tus puntos.',Game:RunnerGame,arcade:true},
 {id:'flechas-memoria',title:'Memoria de flechas',icon:'brain',Art:ArrowPatternArt,description:'Observa y repite las flechas. Cada ronda añade una; el intento termina con tres errores.',Game:ArrowPatternGame,arcade:true},
]}];
const allSections = [...OBSERVATION_GAMES, ...TOY_GAMES, ...sections];
export default function ExtrasApp(){return <PracticeHub appId="extras" title="Extras: juega y descubre" sections={allSections}/>;}
