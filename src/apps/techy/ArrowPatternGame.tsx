import {useCallback,useEffect,useRef,useState} from 'react';
import {useArcadeKeys} from './useArcadeKeys';
import {sfx} from '../../core/sound';
import type {GameFinish} from './MouseGames';
import {ARROW_DIRECTIONS,answerArrow,arrowCanFinish,makeArrowPattern,nextArrowRound,recallArrows,type ArrowDirection,type ArrowPattern} from './arrow-pattern-model';
import {useArcadeAvailable} from './useArcadeAvailable';
import './arcade050.css';
const ARROWS:Record<ArrowDirection,{symbol:string;label:string;rotation:number}>={up:{symbol:'↑',label:'Arriba',rotation:0},right:{symbol:'→',label:'Derecha',rotation:90},down:{symbol:'↓',label:'Abajo',rotation:180},left:{symbol:'←',label:'Izquierda',rotation:270}};
const KEYS:Record<string,ArrowDirection>={ArrowUp:'up',ArrowRight:'right',ArrowDown:'down',ArrowLeft:'left'};
const PATTERN_KEYS=Object.keys(KEYS);
function ArrowDrawing({direction,size=52}:{direction:ArrowDirection;size?:number}) {
  return <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false"><path transform={`rotate(${ARROWS[direction].rotation} 32 32)`} d="m32 8 22 23H40v25H24V31H10Z" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/></svg>;
}
export function ArrowPatternArt({size=76}:{size?:number}) {
  return <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true"><rect x="5" y="5" width="90" height="90" rx="24" fill="#ebe7f9"/>{ARROW_DIRECTIONS.map((direction,i)=><g key={direction} transform={`translate(${i%2*40+13} ${Math.floor(i/2)*40+12}) scale(.58)`} color={['#9e91cb','#72acaf','#d6a474','#a3b68a'][i]}><ArrowDrawing direction={direction}/></g>)}</svg>;
}
export function ArrowPatternGame({onFinish}:{onFinish:GameFinish}) {
  const available=useArcadeAvailable();
  const [game,setGame]=useState(()=>makeArrowPattern(Math.floor(Math.random()*0x100000000)));
  const [running,setRunning]=useState(false),[watchIndex,setWatchIndex]=useState(0),[lit,setLit]=useState(true),[feedback,setFeedback]=useState(''),[submitted,setSubmitted]=useState(false);
  const current=useRef(game),done=useRef(false);
  const active=running&&available&&!submitted;
  const replace=(next:ArrowPattern)=>{current.current=next;setGame(next);};
  const finish=useCallback(()=>{
    if(done.current||!arrowCanFinish(current.current))return;
    done.current=true;setSubmitted(true);setRunning(false);onFinish(current.current.errors,current.current.score);
  },[onFinish]);
  const answer=(direction:ArrowDirection)=>{
    if(!active||current.current.phase!=='input')return;
    const before=current.current,next=answerArrow(before,direction);replace(next);
    if(next.errors>before.errors){setFeedback(next.phase==='over'?'Terminó el intento. Puedes volver a practicar.':'Mira otra vez la misma secuencia.');setWatchIndex(0);setLit(true);sfx.boing();}
    else {setFeedback(next.phase==='success'?'¡Secuencia completa! La siguiente tendrá una flecha más.':'Bien. Sigue con la próxima flecha.');sfx.tap();}
    if(next.phase==='over'){setRunning(false);if(arrowCanFinish(next))finish();}
  };
  useArcadeKeys(PATTERN_KEYS,e=>{if(!e.repeat&&KEYS[e.key])answer(KEYS[e.key]);},active&&game.phase==='input');
  useEffect(()=>{
    if(!active||game.phase!=='watch')return;
    const illuminate=window.setTimeout(()=>setLit(true),0);
    const hide=window.setTimeout(()=>setLit(false),650);
    const advance=window.setTimeout(()=>{
      if(watchIndex+1<current.current.sequence.length){setWatchIndex(index=>index+1);setLit(true);}
      else {replace(recallArrows(current.current));setLit(false);setFeedback('Tu turno: repite las flechas en el mismo orden.');}
    },950);
    return()=>{window.clearTimeout(illuminate);window.clearTimeout(hide);window.clearTimeout(advance);};
  },[active,game.phase,watchIndex,game.errors]);
  const start=()=>{
    if(game.phase==='over'){done.current=false;setSubmitted(false);replace(makeArrowPattern(Math.floor(Math.random()*0x100000000)));setWatchIndex(0);setLit(true);setFeedback('');}
    if(!done.current)setRunning(true);
  };
  const nextRound=()=>{if(game.phase!=='success'||!active)return;replace(nextArrowRound(current.current));setWatchIndex(0);setLit(true);setFeedback('Mira la nueva secuencia.');};
  const showing=active&&game.phase==='watch'&&lit?game.sequence[watchIndex]:null;
  return <section className="arcade050 pattern050" aria-label="Memoria de flechas">
    <header className="arcade050-heading"><div><span className="arcade050-eyebrow">MIRA, RECUERDA Y REPITE</span><h3>Memoria de flechas</h3></div><strong className="arcade050-score">{game.score} puntos</strong></header>
    <p>Observa las flechas iluminadas. Después repite su orden con el teclado o los botones. En cada ronda se añade una flecha.</p>
    <div className="pattern-status"><strong>Ronda {game.round} · {game.sequence.length} {game.sequence.length===1?'flecha':'flechas'}</strong><span aria-label={`${game.errors} de 3 errores`}>{[0,1,2].map(i=><i key={i} className={i<game.errors?'is-used':''} aria-hidden="true"/>)} {game.errors}/3 errores</span></div>
    <div className="pattern-instruction" role="status" aria-live="polite">{!running?'Pulsa Jugar para empezar.':!available?'En pausa. Vuelve a esta ventana para continuar.':game.phase==='watch'?`Observa: ${watchIndex+1} de ${game.sequence.length}`:game.phase==='input'?`Tu turno: ${game.index} de ${game.sequence.length}`:game.phase==='success'?'¡Muy bien! Preparado para la siguiente ronda.':'Buen intento. Vuelve a jugar.'}</div>
    <div className="pattern-pad" role="group" aria-label="Cuatro direcciones">{ARROW_DIRECTIONS.map(direction=><button key={direction} className={`pattern-key pattern-${direction}${showing===direction?' is-lit':''}`} data-direction={direction} aria-label={ARROWS[direction].label} aria-disabled={!active||game.phase!=='input'} onClick={()=>answer(direction)}><ArrowDrawing direction={direction}/><span>{ARROWS[direction].label}</span></button>)}</div>
    <p className="arcade050-help" aria-live="polite">{feedback||'Primero observa. Los botones se activan cuando llega tu turno.'}</p>
    <div className="arcade050-actions">
      {!running||game.phase==='over'?<button className="btn btn-leaf" onClick={start}>{game.phase==='over'?'Otra partida':game.actions?'Continuar':'Jugar'}</button>:<button className="btn btn-sky" onClick={()=>setRunning(false)}>Pausa</button>}
      {game.phase==='success'&&<button className="btn btn-leaf" onClick={nextRound} disabled={!active}>Siguiente ronda</button>}
      <button className="btn btn-ghost" onClick={finish} disabled={!arrowCanFinish(game)||submitted}>Guardar mis puntos</button>
    </div>
    <p className="arcade050-help">Cada secuencia completa suma puntos. Puedes guardarlos al completar la primera. El intento termina con 3 errores.</p>
  </section>;
}
