import { useRef, useState, type DragEvent } from 'react';
import type { PracticeGameProps } from './PracticeHub';
import { shuffled } from './MouseGames';
import { Icon } from '../../os/Icon';
import { speak } from '../../core/speech';
import { sfx } from '../../core/sound';
import { FACE_LABELS, FACE_PARTS, FACE_TARGETS, FACE_POS, PRODUCTS, PUZZLE_GRIDS, faceSlotFor, vendingCheck, vendingOrders, type FaceSlot, type ProductId } from './toys';
import { FacePart, FacePicture, ProductArt, PuzzlePicture } from './ToyArt';
import './toys.css';
const transfer=(e:DragEvent,id:string)=>{e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';};
const allow=(e:DragEvent)=>{e.preventDefault();e.dataTransfer.dropEffect='move';};
export function PicturePuzzle({onFinish,tier}:PracticeGameProps){
 const cfg=PUZZLE_GRIDS[tier],total=cfg.cols*cfg.rows;
 const [order]=useState(()=>shuffled(Array.from({length:total},(_,i)=>i))),[placed,setPlaced]=useState<number[]>([]),[selected,setSelected]=useState<number|null>(null),[message,setMessage]=useState('Arrastra una pieza a su lugar. También puedes elegirla y tocar el espacio.');
 const errors=useRef(0),done=useRef(false),positions=useRef(new Set<number>());
 function place(piece:number,slot:number){
  if(done.current||positions.current.has(piece)||piece<0||piece>=total)return;
  if(piece!==slot){errors.current++;setMessage('Esa pieza va en otro espacio. Mira el modelo.');sfx.wrong();return;}
  positions.current.add(piece);setPlaced([...positions.current]);setSelected(null);sfx.tap();
  if(positions.current.size===total){done.current=true;onFinish(errors.current,total);}else setMessage('¡Encaja! Sigue con otra pieza.');
 }
 return <section className="toy-game" data-toy="puzzle"><h3>{cfg.name}</h3><p>{placed.length} de {total} piezas · Nivel {tier}</p><div className="toy-puzzle-layout"><figure><PuzzlePicture scene={cfg.scene} size={180}/><figcaption>Modelo</figcaption></figure><div className="toy-puzzle-board" style={{gridTemplateColumns:`repeat(${cfg.cols},1fr)`,aspectRatio:'5 / 4'}}>{Array.from({length:total},(_,slot)=><button type="button" key={slot} data-puzzle-slot={slot} className={`toy-puzzle-slot${placed.includes(slot)?' placed':''}`} aria-label={`Espacio ${slot+1}${placed.includes(slot)?', completo':''}`} disabled={placed.includes(slot)} onDragOver={allow} onDrop={e=>{e.preventDefault();const raw=e.dataTransfer.getData('text/plain');if(/^puzzle-\d+$/.test(raw))place(Number(raw.slice(7)),slot);}} onClick={()=>{if(selected!==null)place(selected,slot);}}>{placed.includes(slot)?<PuzzlePicture scene={cfg.scene} piece={slot} cols={cfg.cols} rows={cfg.rows} size={160}/>:<span>{slot+1}</span>}</button>)}</div></div>
  <div className="toy-piece-bank" aria-label="Piezas del rompecabezas">{order.filter(n=>!placed.includes(n)).map(n=><button type="button" key={n} draggable onDragStart={e=>transfer(e,`puzzle-${n}`)} onClick={()=>setSelected(n)} aria-label={`Pieza ${n+1}`} aria-pressed={selected===n} className={`toy-puzzle-piece${selected===n?' selected':''}`}><PuzzlePicture scene={cfg.scene} piece={n} cols={cfg.cols} rows={cfg.rows} size={92}/></button>)}</div><p role="status">{message}</p>
 </section>;
}
export function FaceMaker({onFinish,tier}:PracticeGameProps){
 const target=FACE_TARGETS[tier],slots=Object.keys(target)as FaceSlot[];
 const [parts,setParts]=useState<Partial<Record<FaceSlot,string>>>({}),[selected,setSelected]=useState<string|null>(null),[message,setMessage]=useState('Arma la carita como el modelo. Arrastra cada pieza.');
 const current=useRef<Partial<Record<FaceSlot,string>>>({}),errors=useRef(0),done=useRef(false);
 const [pieces]=useState(()=>shuffled(slots.flatMap(slot=>FACE_PARTS[slot])));
 function place(id:string,slot:FaceSlot){
  if(done.current||current.current[slot]===target[slot])return;
  if(faceSlotFor(id)!==slot||id!==target[slot]){errors.current++;setMessage('Busca la pieza que se parece al modelo y su lugar.');return;}
  const next={...current.current,[slot]:id};current.current=next;setParts(next);setSelected(null);sfx.tap();
  if(slots.every(s=>next[s]===target[s])){done.current=true;onFinish(errors.current,slots.length);}else setMessage('¡Qué buena carita! Añade otra pieza.');
 }
 return <section className="toy-game" data-toy="face"><h3>Caritas divertidas</h3><p>Ojos, nariz, boca… ¡cada pieza tiene su lugar!</p><div className="toy-face-layout"><figure><FacePicture parts={target} tier={tier} size={190}/><figcaption>Modelo</figcaption></figure><div className="toy-face-board"><FacePicture parts={parts} tier={tier} size={350} slots/>{slots.map(slot=>{const p=slot==='arms'?{x:2,y:143,w:60,h:83}:FACE_POS[slot];return <button type="button" className={`toy-face-slot${parts[slot]?' placed':''}`} data-face-slot={slot} key={slot} style={{left:`${p.x/3}%`,top:`${p.y/3}%`,width:`${p.w/3}%`,height:`${p.h/3}%`}} aria-label={`Colocar ${FACE_LABELS[slot]}`} disabled={!!parts[slot]} onDragOver={allow} onDrop={e=>{e.preventDefault();place(e.dataTransfer.getData('text/plain'),slot);}} onClick={()=>{if(selected)place(selected,slot);}}>{!parts[slot]&&<span>{FACE_LABELS[slot]}</span>}</button>;})}</div></div>
  <div className="toy-piece-bank">{pieces.filter(id=>!Object.values(parts).includes(id)).map(id=><button type="button" key={id} draggable onDragStart={e=>transfer(e,id)} onClick={()=>setSelected(id)} aria-pressed={selected===id} aria-label={id.replaceAll('-',' ')} className={`toy-face-piece${selected===id?' selected':''}`}><svg viewBox="0 0 100 100" width="76" height="76" aria-hidden="true"><FacePart id={id}/></svg><span>{id.replaceAll('-',' ')}</span></button>)}</div><p role="status">{message}</p><small>También puedes elegir una pieza y tocar su lugar.</small>
 </section>;
}
export function VendingMachine({onFinish,tier}:PracticeGameProps){
 const [orders]=useState(()=>vendingOrders(tier)),[round,setRound]=useState(0),[selected,setSelected]=useState<ProductId|null>(null),[credit,setCredit]=useState(0),[code,setCode]=useState(''),[delivered,setDelivered]=useState(false),[message,setMessage]=useState('Elige el producto y arrastra fichas a la ranura.');
 const errors=useRef(0),done=useRef(false),accepted=useRef(false),order=orders[round],product=PRODUCTS.find(p=>p.id===order.product)!;
 const coins=tier<=2?[1]:tier<=4?[1,2,5]:[1,2,5,10];
 function coin(n:number){if(accepted.current||done.current||!coins.includes(n))return;setCredit(c=>Math.min(40,c+n));sfx.tap();}
 function buy(){
  if(accepted.current||done.current)return;
  const result=vendingCheck(order,selected,credit,code,tier);
  if(result!=='ok'){errors.current++;setMessage(result==='product'?`El pedido es ${product.name}. Busca ese dibujo.`:result==='code'?'Revisa el código de la fila y la columna.':`Necesitas exactamente ${order.price} fichas. Puedes retirarlas y volver a contar.`);sfx.wrong();return;}
  accepted.current=true;setDelivered(true);setMessage(`¡Recibiste ${product.name}!`);sfx.found();
 }
 function next(){if(!accepted.current||done.current)return;if(round+1===orders.length){done.current=true;onFinish(errors.current,orders.length);return;}accepted.current=false;setDelivered(false);setSelected(null);setCredit(0);setCode('');setRound(n=>n+1);setMessage('Un nuevo pedido. Elige y cuenta.');}
 return <section className="toy-game" data-toy="vending"><header className="toy-order"><ProductArt id={order.product} size={65}/><div><h3>Compra {product.name}</h3><p>Cuesta <strong>{order.price} fichas</strong>. Paga la cantidad exacta.</p><small>Pedido {round+1} de {orders.length}</small></div><button className="btn btn-ghost" aria-label="Escuchar pedido" onClick={()=>speak(`Compra ${product.name}. Cuesta ${order.price} fichas.`,{force:true})}><Icon name="speaker" size={22}/></button></header>
 <div className="toy-vending-layout"><div className="toy-machine"><h4>La máquina de Techy</h4><div className="toy-products">{PRODUCTS.slice(0,tier===1?3:6).map(p=><button key={p.id} type="button" data-product={p.id} disabled={delivered} className={selected===p.id?'selected':''} aria-pressed={selected===p.id} onClick={()=>setSelected(p.id)}><ProductArt id={p.id} size={58}/><span>{p.code} · {p.name}</span></button>)}</div><div className="toy-delivery" aria-live="polite">{delivered?<><ProductArt id={product.id} size={60}/><span>¡Aquí está!</span></>:<span>El pedido saldrá aquí</span>}</div></div>
 <div className="toy-wallet"><h4>Fichas de práctica</h4><p>No gastan los Bytes de tu perfil.</p><div className="toy-coins">{coins.map(n=><button key={n} type="button" draggable disabled={delivered} className="toy-coin" onDragStart={e=>transfer(e,`coin-${n}`)} onClick={()=>coin(n)} aria-label={`Poner ${n} ${n===1?'ficha':'fichas'}`}>{n}</button>)}</div><div className="toy-coin-slot" onDragOver={allow} onDrop={e=>{e.preventDefault();const raw=e.dataTransfer.getData('text/plain');if(/^coin-(1|2|5|10)$/.test(raw))coin(Number(raw.slice(5)));}}><span className="toy-slot-line"/><strong>{credit} fichas insertadas</strong><small>Arrastra aquí o toca una ficha</small></div>
 {tier===6&&<label className="toy-code">Código del producto<input aria-label="Código del producto" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} maxLength={2} placeholder="A1" disabled={delivered}/></label>}
 <button className="btn btn-ghost" disabled={delivered||credit===0} onClick={()=>setCredit(0)}>Retirar fichas</button><button className="btn btn-leaf btn-big" disabled={delivered||!selected||credit===0} onClick={buy}>Comprar pedido</button></div></div><p role="status">{message}</p>{delivered&&<button className="btn btn-sky" onClick={next}>{round+1===orders.length?'Ver mis estrellas':'Siguiente pedido'}<Icon name="next" size={20}/></button>}
 </section>;
}
