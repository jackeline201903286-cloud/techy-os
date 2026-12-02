import { useEffect, useId, useRef, useState } from 'react';
import { Icon } from '../../os/Icon';
import { speak } from '../../core/speech';
import type { GameFinish } from './MouseGames';
import type { Tier } from '../shared/levelTypes';
import type { PracticeSection } from './PracticeHub';
import { DIFFERENCE_REGIONS, differenceRounds, matchingRounds, sizeRounds, tokenKey, describeToken, type DifferenceId, type SceneDetails, type Token, type SizeRound } from './observationModel';
import './observationGames.css';

type Props = { onFinish: GameFinish; tier: Tier };
function useObservation(total: number, onFinish: GameFinish, score: number = total) {
  const [round, setRound] = useState(0), [solved, setSolved] = useState(false), [message, setMessage] = useState('Mira con calma. No hay tiempo límite.');
  const [errorCount,setErrorCount]=useState(0);
  const errors = useRef(0), seen = useRef(new Set<string>()), complete = useRef(false), won = useRef(false);
  function answer(key: string, correct: boolean) {
    if (won.current || complete.current) return;
    if (!correct) { seen.current.add(key); errors.current++;setErrorCount(errors.current); setMessage('Mira los detalles y vuelve a probar.'); return; }
    won.current = true; setSolved(true); setMessage('¡Muy bien! Lo encontraste.'); speak('¡Muy bien!');
  }
  function next() {
    if (!won.current || complete.current) return;
    if (round + 1 === total) { complete.current = true; onFinish(errors.current, score); return; }
    won.current = false; seen.current.clear(); setSolved(false); setMessage('Mira con calma. No hay tiempo límite.'); setRound(n => n + 1);
  }
  return { round, solved, message, total, answer, next, errors:errorCount };
}
type RoundState = ReturnType<typeof useObservation>;
function RoundFooter({ state }: { state: RoundState }) {
  return <footer className="observation-footer"><p role="status">{state.message}</p>{state.solved && <button className="btn btn-leaf" onClick={state.next}>{state.round + 1 === state.total ? 'Ver mis estrellas' : 'Siguiente'}<Icon name="next" size={21} /></button>}</footer>;
}
function RoundProgress({ state }: { state: RoundState }) {
  return <><div className="observation-progress" aria-label={`Ronda ${state.round + 1} de ${state.total}`}>{Array.from({ length: state.total }, (_, i) => <span key={i} className={i < state.round ? 'done' : i === state.round ? 'active' : ''}>{i < state.round ? <Icon name="check" size={15} /> : i + 1}</span>)}</div><small role="status">{Math.max(0,3-state.errors)} de 3 estrellas en este intento</small></>;
}

function GardenScene({ details }: { details: SceneDetails }) {
  return <svg viewBox="0 0 400 300" aria-hidden="true" className="observation-garden">
    <rect width="400" height="300" rx="22" fill="#dff4fb" /><path d="M0 231Q80 210 160 231T400 225V300H0Z" fill="#b8dba3" /><path d="M75 257Q135 250 177 300H248Q170 239 100 244Z" fill="#f7e2b6" />
    <g stroke="#edc25d" strokeWidth="4" strokeLinecap="round"><circle cx="53" cy="49" r="18" fill="#ffe68d" />{Array.from({length:8},(_,i)=><path key={i} d="M53 19V12" transform={`rotate(${i*45} 53 49)`}/>)}</g>
    <g fill={details.cloud ? '#adc6d8' : '#fff'}><path d="M133 59c-8-19 13-31 27-22 3-22 38-20 40 0 23-4 33 26 9 27h-64q-12 0-12-5Z" />{details.cloud === 1 && <g fill="#72a5c4"><path d="m152 70-5 11q5 7 10 0Z"/><path d="m177 70-5 11q5 7 10 0Z"/><path d="m202 70-5 11q5 7 10 0Z"/></g>}</g>
    <path d="M38 155H133V253H38Z" fill="#ffedc3" stroke="#788fa8" strokeWidth="4" strokeLinejoin="round" />
    <path d="m28 154 58-47 57 47Z" fill={details.roof ? '#ed9b9e' : '#a99cda'} stroke="#788fa8" strokeWidth="4" strokeLinejoin="round" />
    {details.window ? <g><circle cx="64" cy="189" r="17" fill="#ffe6a3" stroke="#788fa8" strokeWidth="4"/><path d="M64 173v32m-16-16h32" stroke="#788fa8" strokeWidth="3"/></g> : <g><rect x="47" y="172" width="34" height="34" rx="3" fill="#b1dfee" stroke="#788fa8" strokeWidth="4"/><path d="M64 174v30m-15-15h30" stroke="#788fa8" strokeWidth="3"/></g>}
    <path d="M95 254v-44q0-8 8-8h13q8 0 8 8v44Z" fill="#a9c9c3" stroke="#788fa8" strokeWidth="4"/><circle cx="116" cy="230" r="3" fill="#5c7c8e"/>
    <path d="M319 243v-59h14v59" fill="#ba9c7d" stroke="#789078" strokeWidth="4"/><path d="M288 155q-19-35 15-45 26-27 44 3 36 1 17 38 18 28-15 41h-48q-35-8-13-37Z" fill="#90bd91" stroke="#6b9d81" strokeWidth="4"/>
    {details.tree===1&&<g fill="#e99196" stroke="#c86f78" strokeWidth="2"><circle cx="299" cy="152" r="8"/><circle cx="337" cy="132" r="8"/><circle cx="342" cy="174" r="8"/></g>}
    <path d="M168 242v-33m0 22q-19-19-18-4 4 13 18 4m0-8q18-19 18-4-3 12-18 4" fill="#8fbd8f" stroke="#6a9672" strokeWidth="3"/>
    <g fill={details.flower ? '#8ca9dd' : '#e7a0bd'} stroke={details.flower ? '#6d8fb4' : '#ba839f'} strokeWidth="2"><circle cx="168" cy="190" r="9"/><circle cx="178" cy="201" r="9"/><circle cx="173" cy="214" r="9"/><circle cx="160" cy="214" r="9"/><circle cx="156" cy="201" r="9"/></g><circle cx="167" cy="202" r="8" fill="#ffe59e" stroke="#d8b46c" strokeWidth="2"/>
    <g transform="translate(221 260)"><circle r="21" fill={details.ball ? '#ed9a99' : '#8db9d8'} stroke="#6687a3" strokeWidth="3"/><path d="M-16-13Q0 0-16 13M16-13Q0 0 16 13" fill="none" stroke="#fff7e8" strokeWidth="6"/></g>
    <g transform="translate(323 39)"><path d="M0 22q-25 7-13 16t-12 8" fill="none" stroke="#92a3b5" strokeWidth="2"/><path d="m0-27 24 26L0 24-25-1Z" fill={details.kite?'#93d2bd':'#f4cc86'} stroke="#7399a5" strokeWidth="3"/><path d="M0-26v49m-24-24h47" stroke="#ffffffb5" strokeWidth="3"/><path d="m-12 31-9-3 1 9Z" fill="#e7a6bb"/></g>
    <g transform={`translate(${details.bird ? 244 : 201} 138) scale(${details.bird ? -1 : 1} 1)`}><path d="M0 3q8-20 23-12l15 9-14 4Q7 20 0 3Z" fill="#b1a6d2" stroke="#8b83ac" strokeWidth="2"/><path d="m38 0 10 3-10 4Z" fill="#eec77f"/><circle cx="30" cy="-1" r="2" fill="#4e5976"/><path d="m7 1 10 6 3-13Z" fill="#ded4ec"/></g>
  </svg>;
}
export function SpotDifferences({ onFinish, tier }: Props) {
  const [rounds] = useState(()=>differenceRounds(Math.random,tier)); const state = useObservation(rounds.length, onFinish, rounds.reduce((n,r)=>n+r.differences.length,0)); const round = rounds[state.round];
  return <DifferenceBoard key={state.round} round={round} state={state} />;
}
function DifferenceBoard({ round, state }: { round: ReturnType<typeof differenceRounds>[number]; state: RoundState }) {
  const [found, setFound] = useState<DifferenceId[]>([]); const foundNow = useRef(new Set<DifferenceId>());
  useEffect(() => { speak(`Busca ${round.differences.length} diferencias. Toca los detalles que cambiaron en el dibujo de la derecha.`); }, [round.differences.length]);
  function choose(id: DifferenceId | 'background') {
    if (state.solved || foundNow.current.has(id as DifferenceId)) return;
    if (!round.differences.includes(id as DifferenceId)) { state.answer(id, false); return; }
    foundNow.current.add(id as DifferenceId); setFound([...foundNow.current]);
    if (foundNow.current.size === round.differences.length) state.answer('all', true);
  }
  return <section className="observation-activity"><RoundProgress state={state}/><h3>Busca {round.differences.length} diferencias</h3><p className="observation-concept">Comparar es mirar dos cosas y descubrir qué tienen igual y qué cambió.</p><div className="observation-found" aria-live="polite">{found.length} de {round.differences.length} diferencias encontradas</div>
    <div className="observation-scenes"><figure><figcaption>Modelo</figcaption><div className="observation-scene"><GardenScene details={round.original}/></div></figure><figure><figcaption>Toca aquí las diferencias</figcaption><div className="observation-scene is-search" onClick={()=>choose('background')}><GardenScene details={round.changed}/>{DIFFERENCE_REGIONS.map(region=><button key={region.id} className={`observation-region${found.includes(region.id)?' found':''}`} style={{left:`${region.x/4}%`,top:`${region.y/3}%`,width:`${region.w/4}%`,height:`${region.h/3}%`}} aria-label={`${region.label}${found.includes(region.id)?': diferencia encontrada':''}`} aria-pressed={found.includes(region.id)} disabled={state.solved} aria-disabled={found.includes(region.id)||undefined} onClick={event=>{event.stopPropagation();choose(region.id);}}>{found.includes(region.id)&&<span className="observation-found-check"><Icon name="check" size={20}/></span>}</button>)}</div></figure></div><RoundFooter state={state}/></section>;
}
const TOKEN_PATHS = {
  arrow:'M22 49H78V27L132 80 78 133V111H22Z',
  flag:'M32 25H39V31Q63 15 86 31T130 31V88Q108 105 86 88T39 88V135H32Z',
  fish:'M25 49 52 63Q90 25 132 80 90 135 52 97L25 111Z',
  key:'M39 46a28 28 0 1 0 0 56q17 0 25-16h34v20h16V86h18V70H64Q56 46 39 46Z',
} as const;
function TokenPicture({ token, size = 140 }: { token: Token; size?: number }) {
  const clip = useId();
  return <svg viewBox="0 0 160 160" width={size} height={size} aria-hidden="true"><g transform={`rotate(${token.turn*90} 80 80)`}><defs><clipPath id={clip}><path d={TOKEN_PATHS[token.shape]}/></clipPath></defs><path d={TOKEN_PATHS[token.shape]} fill="#9dc9d1" stroke="#54869b" strokeWidth="5" strokeLinejoin="round"/><g clipPath={`url(#${clip})`} fill="#fff4d6" stroke="#fff4d6" strokeWidth="8">{token.pattern==='stripe'?Array.from({length:5},(_,i)=><path key={i} d={`M${12+i*34} 0 ${-25+i*34} 160`}/>):Array.from({length:20},(_,i)=><circle key={i} cx={18+(i%5)*31} cy={24+Math.floor(i/5)*35} r="5" stroke="none"/>)}</g><path d={TOKEN_PATHS[token.shape]} fill="none" stroke="#54869b" strokeWidth="5" strokeLinejoin="round"/></g></svg>;
}
export function FindSame({ onFinish, tier }: Props) {
  const [rounds] = useState(()=>matchingRounds(Math.random,tier)); const state = useObservation(rounds.length,onFinish); const round = rounds[state.round];
  useEffect(()=>{speak('Busca la figura que es igual al modelo. Mira la forma, el dibujo y hacia dónde apunta.');},[state.round]);
  return <section className="observation-activity"><RoundProgress state={state}/><h3>Encuentra la figura igual</h3><p className="observation-concept">Mira su forma, sus puntos o rayas, y su dirección.</p><div className="observation-model" role="img" aria-label={`Modelo: ${describeToken(round.model)}`}><span>Modelo</span><TokenPicture token={round.model}/></div><div className="observation-choices">{round.choices.map((token,index)=><button key={tokenKey(token)} className="observation-choice" aria-label={`Figura ${index+1}: ${describeToken(token)}`} disabled={state.solved} onClick={()=>state.answer(tokenKey(token),tokenKey(token)===round.answer)}><TokenPicture token={token}/></button>)}</div><RoundFooter state={state}/></section>;
}
function SizePicture({ shape, size = 100 }: { shape: SizeRound['shape']; size?: number }) {
  return <svg viewBox="0 0 140 140" width={size} height={size} aria-hidden="true">{shape==='ball'?<g><circle cx="70" cy="70" r="61" fill="#a1c5df" stroke="#668da7" strokeWidth="5"/><path d="M28 25q55 45 0 90m84-90q-55 45 0 90" fill="none" stroke="#fff4dc" strokeWidth="14"/></g>:shape==='leaf'?<g><path d="M17 123Q2 12 123 17 133 127 17 123Z" fill="#a0cda9" stroke="#689b80" strokeWidth="5"/><path d="M25 115 110 30M48 91l-9-40m29 19 38 7M88 50l-5-20" fill="none" stroke="#679b7c" strokeWidth="5" strokeLinecap="round"/></g>:shape==='star'?<path d="m70 7 19 39 44 7-32 31 8 44-39-21-39 21 8-44L7 53l44-7Z" fill="#f5d187" stroke="#c8a95f" strokeWidth="5" strokeLinejoin="round"/>:<g fill="#e7b2c7" stroke="#bb8ea5" strokeWidth="4"><circle cx="70" cy="34" r="26"/><circle cx="106" cy="61" r="26"/><circle cx="92" cy="104" r="26"/><circle cx="48" cy="104" r="26"/><circle cx="34" cy="61" r="26"/><circle cx="70" cy="72" r="23" fill="#f7df9b" stroke="#cdb472"/></g>}</svg>;
}
export function CompareSizes({ kind, onFinish, tier }: Props & { kind: 'biggest' | 'smallest' }) {
  const [rounds] = useState(()=>sizeRounds(kind,Math.random,tier));const state=useObservation(rounds.length,onFinish);const round=rounds[state.round];const instruction=kind==='biggest'?'¿Cuál es el más grande?':'¿Cuál es el más pequeño?';
  useEffect(()=>{speak(instruction);},[instruction,state.round]);
  return <section className="observation-activity"><RoundProgress state={state}/><h3>{instruction}</h3><p className="observation-concept">Las figuras tienen la misma forma. Observa cuánto espacio ocupa cada una.</p><div className="observation-choices size-choices">{round.sizes.map((size,index)=><button key={size} className="observation-choice size-choice" aria-label={`Figura ${index+1}`} disabled={state.solved} onClick={()=>state.answer(String(size),size===round.answer)}><SizePicture shape={round.shape} size={size}/></button>)}</div><RoundFooter state={state}/></section>;
}
function DifferenceArt({size=76}:{size?:number}){return <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true"><rect x="5" y="17" width="53" height="65" rx="12" fill="#d3ecf6" stroke="#7ba5bd" strokeWidth="3"/><rect x="42" y="17" width="53" height="65" rx="12" fill="#f9e3bd" stroke="#c7a776" strokeWidth="3"/><circle cx="30" cy="45" r="10" fill="#95bd9e"/><path d="m68 33 12 23H56Z" fill="#cd99b7"/><path d="m62 68 6 6 13-14" fill="none" stroke="#659d82" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/></svg>;}
function MatchArt({size=76}:{size?:number}){return <TokenPicture size={size} token={{shape:'arrow',turn:0,pattern:'spots'}}/>;}
function SizeArt({size=76}:{size?:number}){return <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true"><circle cx="26" cy="67" r="17" fill="#a3ccdc" stroke="#6896ad" strokeWidth="3"/><circle cx="66" cy="51" r="31" fill="#e4b0c3" stroke="#b58c9d" strokeWidth="3"/></svg>;}
// This catalog deliberately accompanies its private activity components for Extras.
// eslint-disable-next-line react/only-export-components
export const OBSERVATION_GAMES: PracticeSection[] = [{title:'Observo y comparo',games:[
  {id:'diferencias-jardin',title:'Busca las diferencias',icon:'magnifying-glass-tilted-left',Art:DifferenceArt,description:'Compara jardines y encuentra de dos a siete detalles que cambiaron.',Game:SpotDifferences},
  {id:'figura-igual',title:'La figura igual',icon:'puzzle-piece',Art:MatchArt,description:'Encuentra la misma forma, con el mismo dibujo y en la misma dirección.',Game:FindSame},
  {id:'mas-grande',title:'El más grande',icon:'magnifying-glass-tilted-left',Art:SizeArt,description:'Mira los tamaños y encuentra la figura más grande.',Game:p=><CompareSizes {...p} kind="biggest"/>},
  {id:'mas-pequeno',title:'El más pequeño',icon:'magnifying-glass-tilted-left',Art:SizeArt,description:'Mira los tamaños y encuentra la figura más pequeña.',Game:p=><CompareSizes {...p} kind="smallest"/>},
]}];
