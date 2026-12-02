import {useCallback,useEffect,useRef,useState} from 'react';
import {RUNNER_SKINS,canUseRunnerSkin,sanitizeRunnerSkin} from '../../core/runner';
import {sfx} from '../../core/sound';
import {useOs} from '../../os/osContext';
import {useArcadeKeys} from './useArcadeKeys';
import type {GameFinish} from './MouseGames';
import {RunnerArt} from './RunnerArt';
import {makeRunner,runnerCanFinish,runnerJump,runnerScore,runnerStep,RUNNER_GROUND,RUNNER_HEIGHT,RUNNER_STEP_MS,RUNNER_WIDTH,RUNNER_X,type RunnerState} from './runner-model';
import {useArcadeAvailable} from './useArcadeAvailable';
import './arcade050.css';
const seed=()=>Math.floor(Math.random()*0x100000000);
const RUNNER_KEYS=[' ','ArrowUp'] as const;

export function RunnerGame({onFinish}:{onFinish:GameFinish}) {
  const os=useOs(),available=useArcadeAvailable();
  const [game,setGame]=useState(()=>makeRunner(seed())),[running,setRunning]=useState(false),[submitted,setSubmitted]=useState(false);
  const current=useRef(game),done=useRef(false);
  const skinId=sanitizeRunnerSkin(os.profile.runnerSkin,os.profile.owned);
  const active=running&&available&&!game.over&&!submitted;
  const replace=(next:RunnerState)=>{current.current=next;setGame(next);};
  const jump=()=>{if(!active)return;const next=runnerJump(current.current);if(next!==current.current){replace(next);sfx.tap();}};
  useArcadeKeys(RUNNER_KEYS,e=>{if(!e.repeat)jump();},active);
  const finish=useCallback((errors:number)=>{
    if(done.current||!runnerCanFinish(current.current))return;
    done.current=true;setSubmitted(true);setRunning(false);onFinish(errors,runnerScore(current.current));
  },[onFinish]);
  useEffect(()=>{
    if(!active)return;
    const timer=window.setInterval(()=>{
      const next=runnerStep(current.current);current.current=next;setGame(next);
      if(next.over){setRunning(false);if(runnerCanFinish(next))finish(1);}
    },RUNNER_STEP_MS);
    return()=>window.clearInterval(timer);
  },[active,finish]);
  const start=()=>{
    if(game.over){done.current=false;setSubmitted(false);replace(makeRunner(seed()));}
    if(!done.current)setRunning(true);
  };
  return <section className="arcade050 runner050" aria-label="Carrera de dinosaurios">
    <header className="arcade050-heading"><div><span className="arcade050-eyebrow">SALTA Y SIGUE EXPLORANDO</span><h3>Dino a la carrera</h3></div><strong className="arcade050-score">{runnerScore(game)} puntos</strong></header>
    <p>Salta con <strong>Espacio</strong>, <strong>↑</strong> o un clic en el paisaje. Cada tronco superado vale 10 puntos.</p>
    <button type="button" className="runner-field" onClick={jump} disabled={!active} aria-label="Saltar con mi dinosaurio">
      <svg viewBox={`0 0 ${RUNNER_WIDTH} ${RUNNER_HEIGHT}`} role="img" aria-label={`Dinosaurio en un paisaje. ${game.cleared} obstáculos superados.`}>
        <rect width={RUNNER_WIDTH} height={RUNNER_HEIGHT} fill="#e6f5f7"/>
        <circle cx="610" cy="53" r="26" fill="#fff0b6"/>
        {[90,330,580].map((x,i)=><g key={i} transform={`translate(${((x-game.distance*.1)%850+850)%850-45} ${42+i%2*30})`} fill="#fff"><ellipse rx="40" ry="13"/><ellipse cx="-13" cy="-8" rx="19" ry="13"/><ellipse cx="15" cy="-8" rx="21" ry="15"/></g>)}
        <path d="M0 213Q100 127 217 199T450 193T720 173V280H0Z" fill="#c8e4ce"/>
        <path d="M0 232Q145 182 302 224T720 209V280H0Z" fill="#b1d6b6"/>
        <path d={`M0 ${RUNNER_GROUND}H720V280H0Z`} fill="#d4ddbb"/>
        <path d={`M0 ${RUNNER_GROUND}H720`} stroke="#829c86" strokeWidth="3"/>
        {Array.from({length:12},(_,i)=><path key={i} d={`M${((i*70-game.distance)%840+840)%840-50} 247h16`} stroke="#b0bf9a" strokeWidth="3" strokeLinecap="round"/>)}
        {game.obstacles.map(obstacle=><g key={obstacle.id} transform={`translate(${obstacle.x} ${RUNNER_GROUND-obstacle.height})`} fill="#c8a482" stroke="#736654" strokeWidth="2.5"><path d={`M3 3h${obstacle.width-6}l2 ${obstacle.height-3}H1Z`}/><ellipse cx={obstacle.width/2} cy="3" rx={obstacle.width/2-2} ry="4" fill="#edcfad"/><path d={`M10 15v${Math.max(4,obstacle.height-21)}m${obstacle.width-20} -8v10`} fill="none"/></g>)}
        <g transform={`translate(${RUNNER_X} ${RUNNER_GROUND-game.height-60})`}><RunnerArt skinId={skinId} size={64} running={active} airborne={game.height>1}/></g>
      </svg>
      {!active&&<span className="runner-overlay"><strong>{game.over?'¡Probemos otra vez!':running?'En pausa':'¿Preparado para saltar?'}</strong><small>{game.over?'Intenta saltar un poco antes del tronco.':running?'Vuelve a esta ventana para continuar.':'Pulsa Jugar para empezar.'}</small></span>}
    </button>
    <div className="arcade050-actions">
      {!running||game.over?<button className="btn btn-leaf" onClick={start}>{game.over?'Volver a intentar':game.distance?'Continuar':'Jugar'}</button>:<button className="btn btn-sky" onClick={()=>setRunning(false)}>Pausa</button>}
      <button className="btn btn-sky" onClick={jump} disabled={!active}>Saltar ↑</button>
      <button className="btn btn-ghost" onClick={()=>finish(0)} disabled={!runnerCanFinish(game)||submitted}>Guardar mis puntos</button>
    </div>
    <p className="arcade050-help" aria-live="polite">{game.over&&game.cleared===0?'Todavía no pasaste un tronco. Vuelve a jugar para conseguir puntos.':`${game.cleared} ${game.cleared===1?'tronco superado':'troncos superados'}. Puedes guardar al superar el primero.`}</p>
    <details className="runner-wardrobe"><summary>Mi dinosaurio y sus dibujitos</summary><p>Los dibujos cambian su aspecto; todos saltan igual. Las compras usan <strong>Bytes</strong>, que ganas practicando.</p><div className="runner-skins">{RUNNER_SKINS.map(skin=>{
      const owned=canUseRunnerSkin(skin.id,os.profile.owned);
      return <button type="button" key={skin.id} aria-label={owned?`Usar ${skin.name}`:`Ver ${skin.name} en la tienda: ${skin.price} Bytes`} aria-pressed={skinId===skin.id} className={skinId===skin.id?'is-selected':''} onClick={()=>{
        setRunning(false);
        if(!owned){os.openApp('laden',{tab:'jugable'});return;}
        os.update(profile=>canUseRunnerSkin(skin.id,profile.owned)?{...profile,runnerSkin:skin.id}:profile);
      }}><RunnerArt skinId={skin.id} size={76}/><strong>{skin.name}</strong><small>{skinId===skin.id?'En uso':owned?'Elegir':`${skin.price} Bytes`}</small></button>;
    })}</div></details>
  </section>;
}
