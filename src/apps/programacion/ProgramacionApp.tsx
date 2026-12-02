import { useEffect, useRef, useState } from 'react';
import { speak } from '../../core/speech';
import { Icon } from '../../os/Icon';
import { TechyMascot } from '../../os/TechyArt';
import { PracticeHub, type PracticeSection } from '../techy/PracticeHub';
import type { GameFinish } from '../techy/MouseGames';
import type { Tier } from '../shared/levelTypes';
import { BlockEditor } from './BlockEditor';
import { CodeTileArt, GoalArt, StoneArt } from './CodeArt';
import { initialActor, initialBlocks, puzzlesForTier, PROGRAM_LEVEL_DESCRIPTIONS, runProgram, samePoint, type Actor, type Block, type Mode, type RunResult, type TraceStep, type World } from './model';
import StudioApp from './studio/StudioApp';
import './programacion.css';

function useProgramRunner(world: World, onEnd: (result: RunResult) => void) {
  const [actor, setActor] = useState<Actor>(() => initialActor(world));
  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<TraceStep | null>(null);
  const timer = useRef(0), epoch = useRef(0), busy = useRef(false);
  useEffect(() => () => { ++epoch.current; window.clearTimeout(timer.current); busy.current = false; }, []);
  function stop(reset = false) {
    ++epoch.current;
    window.clearTimeout(timer.current);
    busy.current = false;
    setRunning(false);
    setActive(null);
    if (reset) setActor(initialActor(world));
  }
  function reset(nextWorld: World = world) {
    stop();
    setActor(initialActor(nextWorld));
  }
  function start(blocks: Block[]) {
    if (busy.current) return;
    const result = runProgram(blocks, world);
    const token = ++epoch.current;
    busy.current = true;
    setRunning(true);
    setActor(initialActor(world));
    setActive(null);
    let cursor = 0;
    function tick() {
      if (token !== epoch.current) return;
      if (cursor === result.steps.length) {
        busy.current = false;
        setRunning(false);
        const last = result.steps.at(-1);
        setActive(last?.blocked ? last : null);
        onEnd(result);
        return;
      }
      const step = result.steps[cursor++];
      setActor(step.actor);
      setActive(step);
      timer.current = window.setTimeout(tick, 540);
    }
    timer.current = window.setTimeout(tick, 180);
  }
  return { actor, running, active, start, stop, reset };
}

function Stage({ world, actor, active }: { world: World; actor: Actor; active: TraceStep | null }) {
  const colors = ['#d4eee5', '#f3cce3', '#fff1b3'];
  return <div className="code-stage" style={{ gridTemplateColumns: `repeat(${world.size}, 1fr)` }} role="img" aria-label={`Mapa de ${world.size} por ${world.size}. Techy: columna ${actor.x + 1}, fila ${actor.y + 1}.${world.goal ? ` Estrella: columna ${world.goal.x + 1}, fila ${world.goal.y + 1}.` : ''}`}>
    {Array.from({ length: world.size * world.size }, (_, index) => {
      const point = { x: index % world.size, y: Math.floor(index / world.size) };
      const wall = world.walls.some(item => samePoint(point, item));
      const goal = world.goal && samePoint(world.goal, point);
      const corner=(x:number,y:number)=>point.x===x&&point.y===y?'17px':'0';
      return <div className={`code-cell${wall ? ' is-wall' : ''}${goal ? ' is-goal' : ''}`} style={{borderRadius:`${corner(0,0)} ${corner(world.size-1,0)} ${corner(world.size-1,world.size-1)} ${corner(0,world.size-1)}`}} key={index} aria-hidden="true">
        {wall ? <StoneArt /> : goal ? <GoalArt /> : samePoint(world.start, point) ? <span className="code-start-dot" /> : null}
      </div>;
    })}
    <div className={`code-robot${active?.action === 'jump' ? ' is-jumping' : ''}${active?.blocked ? ' is-blocked' : ''}`} style={{ left: `${actor.x / world.size * 100}%`, top: `${actor.y / world.size * 100}%`, width: `${100 / world.size}%`, height: `${100 / world.size}%` }} aria-hidden="true">
      <span className="code-robot-glow" style={{ background: colors[actor.color] }} />
      <TechyMascot key={actor.jumps} size={78} mood={actor.bubble ? 'cheer' : 'happy'} />
      {actor.bubble && <span className="code-speech">¡Hola!</span>}
    </div>
  </div>;
}

function RunButtons({ running, canStart, onStart, onStop, onReset }: { running: boolean; canStart: boolean; onStart: () => void; onStop: () => void; onReset: () => void }) {
  return <div className="code-run-buttons">
    <button className="btn btn-leaf" disabled={!canStart || running} onClick={onStart}><Icon name="play" size={21} /> Iniciar</button>
    <button className="btn btn-ghost" disabled={!running} onClick={onStop}><Icon name="stop" size={21} /> Detener</button>
    <button className="btn btn-sky" onClick={onReset}><Icon name="replay" size={21} /> Volver al inicio</button>
  </div>;
}

export function PuzzleGame({ mode, onFinish, tier=1 }: { mode: Mode; onFinish: GameFinish; tier?:Tier }) {
  const puzzles = puzzlesForTier(mode,tier);
  const [round, setRound] = useState(0);
  const world = puzzles[round];
  const [blocks, setBlocks] = useState<Block[]>(() => initialBlocks(world));
  const [message, setMessage] = useState('Prepara tus bloques y presiona Iniciar.');
  const [solved, setSolved] = useState(false);
  const [errorCount,setErrorCount]=useState(0);
  const errors = useRef(0), completed = useRef(false), roundWon = useRef(false);
  const runner = useProgramRunner(world, result => {
    if (completed.current || roundWon.current) return;
    const needsLoop = mode === 'repetir' && !blocks.some(block => block.kind === 'repeat');
    if (result.status === 'ok' && result.atGoal && !needsLoop) {
      roundWon.current = true;
      setSolved(true);
      setMessage('¡Llegaste! Tu programa funciona.');
      speak('¡Llegaste! Tu programa funciona.');
    } else {
      if (result.status !== 'empty') {++errors.current;setErrorCount(errors.current);}
      const text = result.status === 'edge' ? 'Techy llegó al borde. Revisa la flecha iluminada y prueba otro camino.'
        : result.status === 'wall' ? 'Hay una piedra en el camino. Cambia el orden de las flechas.'
          : needsLoop && result.atGoal ? '¡Llegaste! Ahora intenta hacerlo con un bloque Repetir.'
            : needsLoop ? 'Usa un bloque Repetir y prepara el camino hasta la estrella.'
            : result.status === 'limit' ? 'Tu programa es muy largo. Quita algunos bloques e inténtalo de nuevo.'
              : 'Aún falta llegar a la estrella. Puedes cambiar tus bloques y probar otra vez.';
      setMessage(text);
      speak(text);
    }
  });
  useEffect(() => { speak(world.instruction); }, [world]);
  function next() {
    if (!roundWon.current || completed.current) return;
    if (round + 1 === puzzles.length) {
      completed.current = true;
      onFinish(errors.current, puzzles.length);
      return;
    }
    const upcoming = puzzles[round + 1];
    runner.reset(upcoming);
    roundWon.current = false;
    setSolved(false);
    setRound(value => value + 1);
    setBlocks(initialBlocks(upcoming));
    setMessage('Prepara tus bloques y presiona Iniciar.');
  }
  return <div className="code-game">
    <header className="code-game-heading"><div><small>Nivel {tier} · Mapa {round + 1} de {puzzles.length} · {Math.max(0,3-errorCount)} de 3 estrellas</small><h3>{world.instruction}</h3></div><button className="btn btn-ghost" aria-label="Escuchar la misión" onClick={() => speak(world.instruction, { force: true })}><Icon name="speaker" /></button></header>
    <div className="code-workspace">
      <div className="code-scene-column">
        <Stage world={world} actor={runner.actor} active={runner.active} />
        {!solved && <RunButtons running={runner.running} canStart={blocks.length > 0} onStart={() => { setMessage('Sigue las instrucciones con Techy.'); runner.start(blocks); }} onStop={() => { runner.stop(); setMessage('Pausa. Puedes cambiar tus bloques.'); }} onReset={() => { runner.reset(); setMessage('Techy está en su punto de partida. Tus bloques siguen aquí.'); }} />}
        <p className={`code-feedback${solved ? ' is-success' : ''}`} role="status">{message}</p>
        {solved ? <button className="btn btn-leaf btn-big" onClick={next}>{round + 1 === puzzles.length ? 'Guardar mis estrellas' : 'Siguiente mapa'} <Icon name="next" size={23} /></button>
          : <button className="btn btn-ghost" disabled={runner.running} onClick={() => { setMessage(world.hint); speak(world.hint, { force: true }); }}><Icon name="info" size={22} /> Una pista</button>}
        <small className="code-note">Puedes editar y pedir pistas. Solo cuenta como intento un programa que ejecutas.</small>
      </div>
      <BlockEditor blocks={blocks} setBlocks={setBlocks} disabled={runner.running || solved} repeats={mode === 'repetir'} activeId={runner.active?.blockId} iteration={runner.active?.iteration} />
    </div>
  </div>;
}

const FREE_WORLD: World = { size: 5, start: { x: 2, y: 2 }, walls: [] };
function FreeWorkshop() {
  const [blocks, setBlocks] = useState<Block[]>([{ id: 'free-start-jump', kind: 'jump' }, { id: 'free-start-say', kind: 'say' }]);
  const [message, setMessage] = useState('¡Haz que Techy se mueva, salte y salude!');
  const runner = useProgramRunner(FREE_WORLD, result => {
    setMessage(result.status === 'edge' ? 'Techy llegó al borde. Prueba otra dirección.' : result.status === 'limit' ? 'Hay demasiadas instrucciones. Quita algunos bloques.' : '¡Tu programa terminó! ¿Qué más puede hacer Techy?');
  });
  return <div className="code-game">
    <header className="code-game-heading"><div><small>Exploración libre</small><h3>Mi pequeño estudio de animación</h3></div><button className="btn btn-ghost" aria-label="Escuchar cómo jugar" onClick={() => speak('Usa bloques para mover a Techy, saltar, saludar o cambiar el color de su luz. Presiona Iniciar para ver tu programa.', { force: true })}><Icon name="speaker" /></button></header>
    <div className="code-workspace">
      <div className="code-scene-column">
        <Stage world={FREE_WORLD} actor={runner.actor} active={runner.active} />
        <RunButtons running={runner.running} canStart={blocks.length > 0} onStart={() => { setMessage('¡Acción!'); runner.start(blocks); }} onStop={() => { runner.stop(); setMessage('Detenido. Tú decides qué pasa después.'); }} onReset={() => { runner.reset(); setMessage('La escena volvió al inicio.'); }} />
        <p className="code-feedback" role="status">{message}</p>
        <button className="btn btn-ghost" disabled={runner.running || blocks.length === 0} onClick={() => { runner.reset(); setBlocks([]); setMessage('Un programa nuevo. Elige tu primer bloque.'); }}><Icon name="trash" size={21} /> Vaciar bloques</button>
        <small className="code-note">Aquí puedes experimentar sin puntos ni errores. El taller comienza de nuevo al salir.</small>
      </div>
      <BlockEditor blocks={blocks} setBlocks={setBlocks} disabled={runner.running} repeats creative activeId={runner.active?.blockId} iteration={runner.active?.iteration} />
    </div>
  </div>;
}

const sections: PracticeSection[] = [
  { title: 'Programa con Techy', games: [
    { id: 'flechas', title: 'Mis primeras instrucciones', icon: 'robot', Art: props => <CodeTileArt {...props} kind="arrows" />, description: 'Ordena flechas para llevar a Techy hasta una estrella.', levelDescriptions:PROGRAM_LEVEL_DESCRIPTIONS.flechas, Game: props => <PuzzleGame {...props} mode="flechas" /> },
    { id: 'caminos', title: 'Busco un camino', icon: 'puzzle-piece', Art: props => <CodeTileArt {...props} kind="path" />, description: 'Planea un camino y rodea las piedras.', levelDescriptions:PROGRAM_LEVEL_DESCRIPTIONS.caminos, Game: props => <PuzzleGame {...props} mode="caminos" /> },
    { id: 'repetir', title: 'Una y otra vez', icon: 'light-bulb', Art: props => <CodeTileArt {...props} kind="repeat" />, description: 'Usa un bloque Repetir para hacer un grupo de instrucciones dos o tres veces.', levelDescriptions:PROGRAM_LEVEL_DESCRIPTIONS.repetir, Game: props => <PuzzleGame {...props} mode="repetir" /> },
    { id: 'depurar', title: 'Arregla el programa', icon: 'keyboard', Art: props => <CodeTileArt {...props} kind="repair" />, description: 'Descubre qué flecha necesita cambiar o moverse.', levelDescriptions:PROGRAM_LEVEL_DESCRIPTIONS.depurar, Game: props => <PuzzleGame {...props} mode="depurar" /> },
  ] },
  { title: 'Crea a tu ritmo', games: [
    { id: 'estudio', title: 'Mi estudio de historias', icon: 'robot', Art: props => <CodeTileArt {...props} kind="studio" />, description: 'Crea historias con personajes, escenarios y bloques. Guarda tu proyecto y vuelve a jugarlo.', Game: StudioApp, free: true },
    { id: 'taller', title: 'Mi taller libre', icon: 'robot', Art: props => <CodeTileArt {...props} kind="studio" />, description: 'Inventa una animación con movimientos, saltos, saludos y colores.', Game: FreeWorkshop, free: true },
  ] },
];

export default function ProgramacionApp() {
  return <PracticeHub appId="programacion" title="Lógica de programación" sections={sections} />;
}
