import {useRef,useState} from 'react';
import { Emoji } from '../../os/Emoji';
import type { EmojiName } from '../../core/emoji';
import { sfx } from '../../core/sound';
import { SIDE, makeBoard, neighbor, swap, matches, hint, settle } from './match';
import type { GameFinish } from './MouseGames';
const sweets:EmojiName[]=['lollipop','cupcake','doughnut','strawberry','soft-ice-cream'];
const labels=['Paleta','Pastelito','Dona','Fresa','Helado'];
export function MatchGame({onFinish}:{onFinish:GameFinish}){
 const [board,setBoard]=useState(makeBoard),[selected,setSelected]=useState<number|null>(null),[suggest,setSuggest]=useState<number[]>([]),[score,setScore]=useState(0),[message,setMessage]=useState('Elige dos dulces vecinos.');const done=useRef(false);
 function choose(i:number){if(done.current)return;setSuggest([]);if(selected===null||!neighbor(selected,i)){setSelected(i);return;}const next=swap(board,selected,i);setSelected(null);if(!matches(next).length){setMessage('¡Prueba otra pareja!');sfx.tap();return;}const r=settle(next);setBoard(r.board);setScore(s=>s+r.points);setMessage(`¡Dulces combinados! +${r.points} puntos`);sfx.success();}
 function finish(){if(done.current||score===0)return;done.current=true;onFinish(score>=180?0:score>=90?2:4,score);}
 return <><h3>Dulces de colores</h3><p>Haz clic en dos dulces vecinos para juntar tres o más iguales.</p><strong>Puntos: {score}</strong><div className="match-board" style={{gridTemplateColumns:`repeat(${SIDE},1fr)`}}>{board.map((v,i)=><button type="button" className={`match-cell${selected===i?' selected':''}${suggest.includes(i)?' hint':''}`} key={i} aria-label={`${labels[v]}, fila ${Math.floor(i/SIDE)+1}, columna ${i%SIDE+1}`} aria-pressed={selected===i} onClick={()=>choose(i)}><Emoji name={sweets[v]} size="80%"/></button>)}</div><p role="status">{message}</p><div className="techy-choices"><button className="btn btn-sky" onClick={()=>{const move=hint(board);setSelected(null);setSuggest(move??[]);setMessage('Prueba los dos dulces iluminados.');}}>💡 Pista</button><button className="btn btn-leaf" disabled={!score} onClick={finish}>Guardar puntos</button></div><small>Sin reloj ni vidas limitadas. Sigue jugando o guarda tu puntuación.</small></>;
}
