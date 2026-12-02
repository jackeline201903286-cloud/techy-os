import { useEffect, useRef, useState } from 'react';
import { useWindow } from '../../os/osContext';
import { useKeys } from '../tastatur/useKeys';
import { blockAction, BLOCK_W, makeBlocks, makeSnake, snakeStep, SNAKE_W, SNAKE_H, type Cell } from './arcade';
import type { GameFinish } from './MouseGames';
import { useArcadeKeys } from './useArcadeKeys';
import { useArcadeAvailable } from './useArcadeAvailable';
import './arcade050.css';
const seed=()=>Math.floor(Math.random()*0x100000000);
const colors=['#edf0fb','#ea6394','#ffab4d','#44b979','#5c91f4','#8d76eb'];
export function BlocksGame({onFinish}:{onFinish:GameFinish}){
 const [game,setGame]=useState(()=>makeBlocks(seed())),[running,setRunning]=useState(false);const done=useRef(false),win=useWindow();
 const action=(a:Parameters<typeof blockAction>[1])=>{if(running&&!done.current)setGame(s=>blockAction(s,a));};
 useKeys(e=>{const controls:Record<string,Parameters<typeof blockAction>[1]>={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'rotate',ArrowDown:'down',' ':'drop'};const a=controls[e.key];if(a)action(a);},running&&!game.over);
 useEffect(()=>{if(!running||!win.focused||game.over)return;const id=window.setInterval(()=>setGame(s=>blockAction(s,'down')),Math.max(750,1500-game.lines*70));return()=>window.clearInterval(id);},[running,win.focused,game.over,game.lines]);
 const score=game.pieces+game.lines*10;
 function finish(){if(done.current||game.pieces<4)return;done.current=true;onFinish(game.lines>=3?0:game.lines>=1?1:3,score);}
 function restart(){setGame(makeBlocks(seed()));setRunning(true);}
 return <><h3>Construye filas de colores</h3><p>← → Mover · ↑ Girar · ↓ Bajar · Espacio: soltar</p><strong>Puntos: {score} · Filas: {game.lines}</strong><div className="techy-arcade-board" style={{gridTemplateColumns:`repeat(${BLOCK_W},1fr)`,width:'min(100%,260px)'}}>{game.board.flatMap((row,y)=>row.map((v,x)=>{const active=!game.over&&game.shape.some(p=>p.x+game.x===x&&p.y+game.y===y);return <span key={`${x}-${y}`} style={{background:colors[active?game.color:v]}}/>;}))}</div><div className="techy-choices">{!running?<button className="btn btn-leaf" onClick={()=>setRunning(true)}>▶ Jugar</button>:!game.over?<button className="btn btn-sky" onClick={()=>setRunning(false)}>⏸ Pausa</button>:<button className="btn btn-sky" onClick={restart}>↻ Otra partida</button>}{game.pieces>=4&&<button className="btn btn-leaf" onClick={finish}>Guardar puntos</button>}</div>{running&&!game.over&&<div className="techy-choices">{([['left','←'],['rotate','↻'],['right','→'],['down','↓'],['drop','Soltar']] as const).map(([a,label])=><button key={a} className="btn btn-ghost" onClick={()=>action(a)}>{label}</button>)}</div>}<p>{game.over?'¡Buen intento! Guarda tus puntos o vuelve a jugar.':'Coloca al menos 4 piezas para guardar tu partida.'}</p></>;
}
const SNAKE_CONTROLS = [
 {key:'ArrowLeft',label:'Izquierda',symbol:'←',dir:{x:-1,y:0}},
 {key:'ArrowRight',label:'Derecha',symbol:'→',dir:{x:1,y:0}},
 {key:'ArrowUp',label:'Arriba',symbol:'↑',dir:{x:0,y:-1}},
 {key:'ArrowDown',label:'Abajo',symbol:'↓',dir:{x:0,y:1}},
] as const;
const SNAKE_KEYS=SNAKE_CONTROLS.map(control=>control.key);
export function SnakeGame({onFinish}:{onFinish:GameFinish}) {
 const [game,setGame]=useState(()=>makeSnake(seed())),[running,setRunning]=useState(false),[turns,setTurns]=useState(0),[submitted,setSubmitted]=useState(false);
 const done=useRef(false),dir=useRef<Cell>({x:1,y:0}),available=useArcadeAvailable();
 const active=running&&available&&!game.over&&!submitted;
 const move=(next:Cell)=>{
  if(!active||next.x===-game.dir.x&&next.y===-game.dir.y||next.x===dir.current.x&&next.y===dir.current.y)return;
  dir.current=next;setTurns(n=>n+1);
 };
 useArcadeKeys(SNAKE_KEYS,e=>{const control=SNAKE_CONTROLS.find(c=>c.key===e.key);if(control&&!e.repeat)move(control.dir);},active);
 useEffect(()=>{
  if(!active)return;
  const id=window.setInterval(()=>setGame(s=>snakeStep(s,dir.current)),Math.max(320,650-game.score*12));
  return()=>window.clearInterval(id);
 },[active,game.score]);
 function finish(){if(done.current||game.score<1||turns<1)return;done.current=true;setSubmitted(true);setRunning(false);onFinish(game.over?1:0,game.score);}
 function restart(){done.current=false;setSubmitted(false);dir.current={x:1,y:0};setTurns(0);setGame(makeSnake(seed()));setRunning(true);}
 const reason=game.reason==='edge'?'La serpiente tocó el borde.':game.reason==='body'?'La serpiente tocó su cuerpo.':'¡Llenaste el jardín!';
 return <section className="arcade050 snake050" aria-label="Juego de la serpiente">
  <header className="arcade050-heading"><div><span className="arcade050-eyebrow">GUÍA CON LAS FLECHAS</span><h3>Alimenta a la serpiente</h3></div><strong className="arcade050-score">{game.score} manzanas</strong></header>
  <p>Usa las flechas o los botones para comer manzanas. Evita tocar el borde y tu propio cuerpo.</p>
  <div className="techy-arcade-board snake" role="img" aria-label={`Jardín de ${SNAKE_W} por ${SNAKE_H} casillas. ${game.score} manzanas recogidas.`} style={{gridTemplateColumns:`repeat(${SNAKE_W},1fr)`,width:'min(100%,420px)'}}>{Array.from({length:SNAKE_W*SNAKE_H},(_,i)=>{
   const x=i%SNAKE_W,y=Math.floor(i/SNAKE_W),n=game.body.findIndex(p=>p.x===x&&p.y===y);
   return <span key={i} style={{background:n===0?'#377e62':n>0?'#88c59c':'#edf8ed'}}>{game.food.x===x&&game.food.y===y?<svg viewBox="0 0 32 32" width="80%" height="80%" aria-hidden="true"><path d="M16 10C4 0 0 16 7 25c4 6 7 2 9 2s5 4 9-2C32 16 28 0 16 10Z" fill="#e69d9d" stroke="#b87883" strokeWidth="2"/><path d="M16 10V5m0 2q8-8 11-3-5 8-11 3" fill="#8cbca2" stroke="#6b927f" strokeWidth="2"/></svg>:n===0?<svg viewBox="0 0 32 32" width="90%" height="90%" aria-hidden="true"><circle cx="10" cy="12" r="3" fill="white"/><circle cx="22" cy="12" r="3" fill="white"/><path d="M10 21q6 7 12 0" fill="none" stroke="white" strokeWidth="2.3" strokeLinecap="round"/></svg>:null}</span>;
  })}</div>
  <p className="arcade050-help" role="status">{game.over?`${reason} Puedes volver a intentarlo.`:running&&!available?'En pausa. Vuelve a esta ventana para continuar.':!running?'Pulsa Jugar para empezar.':'Gira antes de llegar al borde.'}</p>
  <div className="arcade050-actions">{game.over?<button className="btn btn-sky" onClick={restart}>Otra partida</button>:<button className="btn btn-sky" onClick={()=>setRunning(v=>!v)}>{running?'Pausa':turns?'Continuar':'Jugar'}</button>}<button className="btn btn-leaf" disabled={game.score<1||turns<1||submitted} onClick={finish}>Guardar mis puntos</button></div>
  <div className="arcade050-actions" role="group" aria-label="Dirigir la serpiente">{SNAKE_CONTROLS.map(control=><button key={control.key} className="btn btn-ghost" aria-label={control.label} disabled={!active} onClick={()=>move(control.dir)}>{control.symbol}</button>)}</div>
  <p className="arcade050-help">Guía a la serpiente y come al menos una manzana para guardar tus puntos.</p>
 </section>;
}
