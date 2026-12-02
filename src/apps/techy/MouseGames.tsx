import { useEffect, useRef, useState, type DragEvent } from 'react';
import { type EmojiName } from '../../core/emoji';
import { speak } from '../../core/speech';
import { Emoji } from '../../os/Emoji';
import { Icon } from '../../os/Icon';
import type { Tier } from '../shared/levelTypes';
import './mouseGames050.css';

export type GameFinish = (errors: number, score?: number) => void;
// eslint-disable-next-line react/only-export-components
export function shuffled<T>(values: readonly T[]): T[] {
  const out = [...values];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.min(i, Math.max(0, Math.floor(Math.random() * (i + 1)))); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
const animals: EmojiName[] = ['cat-face','dog-face','t-rex','butterfly','turtle','frog','bear','rabbit-face'];
const fruit: EmojiName[] = ['red-apple','banana','grapes','strawberry','watermelon','cherries'];
const LABELS: Partial<Record<EmojiName,string>> = {'cat-face':'Gato','dog-face':'Perro','t-rex':'Dinosaurio',butterfly:'Mariposa',turtle:'Tortuga',frog:'Rana',bear:'Oso','rabbit-face':'Conejo','red-apple':'Manzana',banana:'Banana',grapes:'Uvas',strawberry:'Fresa',watermelon:'Sandía',cherries:'Cerezas',rocket:'Cohete',star:'Estrella',sunflower:'Girasol',rainbow:'Arcoíris'};
const encouragement = '¡Inténtalo otra vez!';
type Props = { onFinish: GameFinish; tier: Tier };
function AttemptStars({ errors }: { errors: number }) { return <small role="status">{Math.max(0,3-errors)} de 3 estrellas en este intento</small>; }

// Refs accept each target only once, including events dispatched in one render.
export function ClickGame({ mode, onFinish, tier }: Props & { mode:'izquierdo'|'derecho'|'doble'|'mixto' }) {
  const count = 4 + tier;
  const [step,setStep] = useState(0), [errors,setErrors] = useState(0), [message,setMessage] = useState('');
  const [positions] = useState(()=>Array.from({length:10},()=>({x:15+Math.random()*70,y:18+Math.random()*64})));
  const [actions] = useState(()=>shuffled(Array.from({length:count},(_,i)=>(['izquierdo','derecho','doble'] as const)[(i+tier-1)%3])));
  const done = useRef(false), accepted = useRef(-1), mistakes = useRef(0);
  const action = mode==='mixto'?actions[step]:mode;
  const target = tier%2?'el regalo':'la estrella';
  const instruction = action==='derecho'?`Haz clic derecho en ${target}.`:action==='doble'?`Haz doble clic en ${target}.`:`Haz clic izquierdo en ${target}.`;
  useEffect(()=>{speak(instruction);},[instruction,step]);
  function hit(kind:string) {
    if(done.current||accepted.current===step)return;
    if(kind!==action){mistakes.current++;setErrors(mistakes.current);setMessage(encouragement);speak(instruction);return;}
    accepted.current=step;setMessage('¡Muy bien!');
    if(step===count-1){done.current=true;onFinish(mistakes.current,count);}else setStep(step+1);
  }
  return <><h3>{instruction}</h3><button className="btn btn-ghost" onClick={()=>speak(instruction,{force:true})}><Icon name="speaker" size={20}/> Escuchar</button><p>{step+1} de {count}</p><AttemptStars errors={errors}/><div className="techy-playfield" onContextMenu={e=>e.preventDefault()}><button key={step} className="techy-target" style={{left:`${positions[step].x}%`,top:`${positions[step].y}%`}} onClick={()=>{if(action!=='doble')hit('izquierdo');}} onDoubleClick={()=>{if(action==='doble')hit('doble');}} onContextMenu={e=>{e.preventDefault();e.stopPropagation();hit('derecho');}} aria-label={instruction}><Emoji name={tier%2?'wrapped-gift':'glowing-star'} size={94-tier*6}/></button></div><p aria-live="polite">{message}</p></>;
}

export function HoldGame({ onFinish, tier }: Props) {
  const count=3+Math.ceil(tier/2);
  const [step,setStep]=useState(0),[errors,setErrors]=useState(0),[fill,setFill]=useState(0),[message,setMessage]=useState('Mantén presionado el botón izquierdo.');
  const started=useRef<number|null>(null),pointer=useRef<number|null>(null),timer=useRef(0),finished=useRef(false),mistakes=useRef(0);
  const duration=650+tier*100+(step%3)*200;
  function stop(){started.current=null;pointer.current=null;window.clearInterval(timer.current);}
  function cancel(){stop();setFill(0);setMessage('Puedes volver a tomar el corazón.');}
  useEffect(()=>{
    const blur=()=>{started.current=null;pointer.current=null;window.clearInterval(timer.current);setFill(0);setMessage('Puedes volver a tomar el corazón.');};
    window.addEventListener('blur',blur);
    return()=>{window.removeEventListener('blur',blur);window.clearInterval(timer.current);};
  },[]);
  useEffect(()=>{speak('Mantén presionado hasta llenar el corazón. Después, suelta.');},[]);
  function begin(pointerId:number|null){
    if(started.current!==null||finished.current)return;
    pointer.current=pointerId;started.current=performance.now();setMessage('¡Sigue presionando!');
    timer.current=window.setInterval(()=>{const value=Math.min(1,(performance.now()-(started.current??performance.now()))/duration);setFill(value);if(value>=1){setMessage('¡Ahora suelta!');window.clearInterval(timer.current);}},30);
  }
  function release(){
    if(started.current===null||finished.current)return;
    const enough=performance.now()-started.current>=duration;stop();setFill(0);
    if(!enough){mistakes.current++;setErrors(mistakes.current);setMessage('Un poquito más. Vuelve a intentarlo.');return;}
    if(step===count-1){finished.current=true;onFinish(mistakes.current,count);}else{setStep(step+1);setMessage('¡Bien! Llena otro corazón.');}
  }
  return <><h3>Llena el corazón y suelta</h3><button className="btn btn-ghost" onClick={()=>speak('Mantén presionado el botón izquierdo hasta llenar el corazón. Luego suelta.',{force:true})}><Icon name="speaker" size={20}/> Escuchar</button><p>{step+1} de {count}</p><AttemptStars errors={errors}/><button className="techy-hold" onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{if(e.button!==0||started.current!==null||finished.current)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);begin(e.pointerId);}} onPointerUp={e=>{if(pointer.current===e.pointerId)release();}} onPointerCancel={e=>{if(pointer.current===e.pointerId)cancel();}} onLostPointerCapture={e=>{if(pointer.current===e.pointerId)cancel();}} onBlur={cancel} onKeyDown={e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();begin(null);}if(e.key==='Escape'){e.preventDefault();cancel();}}} onKeyUp={e=>{if((e.key===' '||e.key==='Enter')&&pointer.current===null){e.preventDefault();release();}}} aria-label="Mantener presionado y soltar"><Emoji name="red-heart" size={110}/><span className="techy-meter"><span style={{width:`${fill*100}%`}}/></span></button><p aria-live="polite">{message}</p><small>También puedes mantener Espacio y soltar la tecla cuando se llene.</small></>;
}

export function ScrollGame({ onFinish, tier }: Props) {
  const count=3+tier;
  const [items]=useState(()=>shuffled([...animals,...fruit,'rocket','star','sunflower','rainbow'] as EmojiName[]));
  const [targets]=useState(()=>Array.from({length:count},(_,i)=>items[i%2===0?items.length-1-Math.floor(i/2):Math.floor(i/2)]));
  const [step,setStep]=useState(0),[errors,setErrors]=useState(0),[message,setMessage]=useState('Usa la rueda del mouse para buscar.');
  const lastScroll=useRef(0),distance=useRef(0),moved=useRef(false),done=useRef(false),mistakes=useRef(0);
  const target=targets[step];
  function find(pic:EmojiName){
    if(done.current)return;
    if(!moved.current){setMessage('Primero desplaza la lista con la rueda o su barra.');return;}
    if(pic!==target){mistakes.current++;setErrors(mistakes.current);setMessage(encouragement);return;}
    moved.current=false;distance.current=0;setMessage('¡Encontrado! Ahora busca el siguiente.');
    if(step===count-1){done.current=true;onFinish(mistakes.current,count);}else setStep(step+1);
  }
  return <><h3>Busca el objeto escondido</h3><div className="techy-tools"><Emoji name={target} size={64} alt={`Busca: ${LABELS[target]}`}/><button className="btn btn-ghost" onClick={()=>speak(`Busca ${LABELS[target]}. Mueve la rueda o la barra hacia arriba o abajo y haz clic en el objeto.`,{force:true})}><Icon name="speaker" size={20}/> Escuchar</button><strong>{step+1} de {count}</strong></div><AttemptStars errors={errors}/><div className="techy-scrollgame" tabIndex={0} aria-label="Lista de objetos para desplazar" onScroll={e=>{const top=e.currentTarget.scrollTop;distance.current+=Math.abs(top-lastScroll.current);if(distance.current>12)moved.current=true;lastScroll.current=top;}}><div className="techy-scrollhint">Desliza hacia arriba y abajo</div>{items.map((p,i)=><button className="techy-scrollitem" key={p} onClick={()=>find(p)} aria-label={`Elegir ${LABELS[p]}`}><Emoji name={p} size={78}/><span>{i+1}</span></button>)}</div><p aria-live="polite">{message}</p></>;
}

const SORT_TRANSFER='application/x-techy-sort';
export function SortGame({ onFinish, tier }: Props) {
  const [objects]=useState(()=>shuffled([...shuffled(animals).slice(0,Math.min(8,2+tier)),...shuffled(fruit).slice(0,Math.min(6,2+tier))]));
  const [placed,setPlaced]=useState<EmojiName[]>([]),[selected,setSelected]=useState<EmojiName|null>(null),[errors,setErrors]=useState(0),[message,setMessage]=useState('Arrastra cada objeto a su caja, o elige un objeto y después su caja.');
  const done=useRef(false),positions=useRef(new Set<EmojiName>()),mistakes=useRef(0);
  function place(id:EmojiName,isFruit:boolean){
    if(done.current||!objects.includes(id)||positions.current.has(id))return;
    if(fruit.includes(id)!==isFruit){mistakes.current++;setErrors(mistakes.current);setMessage('Esa no es su caja. Prueba la otra.');return;}
    positions.current.add(id);setPlaced([...positions.current]);setSelected(null);setMessage('¡Muy bien!');
    if(positions.current.size===objects.length){done.current=true;onFinish(mistakes.current,objects.length);}
  }
  function allowDrop(e:DragEvent<HTMLElement>){if(e.dataTransfer.types.includes(SORT_TRANSFER)){e.preventDefault();e.dataTransfer.dropEffect='move';}}
  return <><h3>Ordena animales y frutas</h3><button className="btn btn-ghost" onClick={()=>speak('Arrastra cada objeto a su caja. También puedes elegir un objeto y después tocar la caja.',{force:true})}><Icon name="speaker" size={20}/> Escuchar</button><p>{placed.length} de {objects.length}</p><AttemptStars errors={errors}/><div className="techy-dragbank">{objects.filter(p=>!placed.includes(p)).map(p=><button type="button" key={p} draggable onDragStart={e=>{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData(SORT_TRANSFER,p);}} onClick={()=>setSelected(p)} className="techy-dragpiece" aria-label={`Tomar ${LABELS[p]}`} aria-pressed={selected===p}><Emoji name={p} size={62}/></button>)}</div><div className="techy-dropgrid">{[false,true].map(f=><button type="button" key={String(f)} className="techy-dropzone" aria-label={f?'Caja de frutas':'Caja de animales'} onDragOver={allowDrop} onDrop={e=>{e.preventDefault();place(e.dataTransfer.getData(SORT_TRANSFER) as EmojiName,f);}} onClick={()=>{if(selected)place(selected,f);else setMessage('Primero elige un objeto.');}}><Emoji name={f?'red-apple':'cat-face'} size={44}/><strong>{f?'Frutas':'Animales'}</strong><span className="techy-tools">{placed.filter(p=>fruit.includes(p)===f).map(p=><Emoji key={p} name={p} size={42}/>)}</span></button>)}</div><p aria-live="polite">{message}</p></>;
}

export { PicturePuzzle as PuzzleGame } from './ToyGames';

export function MemoryGame({ onFinish, tier }: Props) {
  const pairs=Math.min(8,2+tier);
  const [cards]=useState(()=>{const picks=shuffled(animals).slice(0,pairs);return shuffled([...picks,...picks]);});
  const [open,setOpen]=useState<number[]>([]),[matched,setMatched]=useState<number[]>([]),[errors,setErrors]=useState(0);
  const opened=useRef<number[]>([]),matches=useRef(new Set<number>()),mistakes=useRef(0),timer=useRef(0),done=useRef(false);
  useEffect(()=>()=>window.clearTimeout(timer.current),[]);
  function reveal(values:number[]){opened.current=values;setOpen(values);}
  function flip(i:number){
    if(done.current||opened.current.length>=2||opened.current.includes(i)||matches.current.has(i))return;
    if(opened.current.length===0){reveal([i]);return;}
    const first=opened.current[0];reveal([first,i]);
    if(cards[first]===cards[i]){
      matches.current.add(first);matches.current.add(i);setMatched([...matches.current]);reveal([]);
      if(matches.current.size===cards.length){done.current=true;onFinish(mistakes.current,pairs);}
    }else{mistakes.current++;setErrors(mistakes.current);timer.current=window.setTimeout(()=>reveal([]),950);}
  }
  return <><h3>Encuentra las parejas</h3><button className="btn btn-ghost" onClick={()=>speak('Haz clic en dos tarjetas. Encuentra los animales iguales.',{force:true})}><Icon name="speaker" size={20}/> Escuchar</button><p>{matched.length/2} de {pairs} parejas</p><AttemptStars errors={errors}/><div className="techy-memory">{cards.map((p,i)=><button key={i} className={`techy-memorycard ${matched.includes(i)?'matched':''}`} disabled={matched.includes(i)} onClick={()=>flip(i)} aria-label={`Tarjeta ${i+1}${open.includes(i)||matched.includes(i)?`: ${LABELS[p]}`:''}`} aria-pressed={open.includes(i)||matched.includes(i)}>{open.includes(i)||matched.includes(i)?<Emoji name={p} size={68}/>:<strong>?</strong>}</button>)}</div></>;
}
