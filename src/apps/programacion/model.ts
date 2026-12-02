import type { Tier } from '../shared/levelTypes';
/** Small, finite block language. Repeat blocks contain actions, never other loops. */
export type Direction = 'right' | 'down' | 'left' | 'up';
export type Action = Direction | 'jump' | 'say' | 'color';
export type Block = { id: string; kind: Action } | { id: string; kind: 'repeat'; times: 2 | 3; body: Action[] };
export type Point = { x: number; y: number };
export type World = { size: number; start: Point; goal?: Point; walls: Point[] };
export type Actor = Point & { color: number; bubble: boolean; jumps: number };
export type TraceStep = { blockId: string; action: Action; iteration?: number; actor: Actor; blocked?: 'edge' | 'wall' };
export type RunResult = { steps: TraceStep[]; actor: Actor; status: 'ok' | 'edge' | 'wall' | 'empty' | 'limit' | 'invalid'; atGoal: boolean };
export type Mode = 'flechas' | 'caminos' | 'repetir' | 'depurar';
export type Puzzle = World & { instruction: string; hint: string; initial?: Action[]; solution: Block[] };
export const MAX_BLOCKS = 12;
export const MAX_ACTIONS = 48;
export const DIRECTIONS: Direction[] = ['right', 'up', 'left', 'down'];
export const ACTIONS: Action[] = [...DIRECTIONS, 'jump', 'say', 'color'];
export const ACTION_LABELS: Record<Action | 'repeat', string> = {
  right: 'Derecha', down: 'Abajo', left: 'Izquierda', up: 'Arriba', jump: 'Saltar', say: 'Saludar', color: 'Cambiar color', repeat: 'Repetir',
};
const DELTAS: Record<Direction, Point> = { right: { x: 1, y: 0 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, up: { x: 0, y: -1 } };
export const samePoint = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
export const initialActor = (world: World): Actor => ({ ...world.start, color: 0, bubble: false, jumps: 0 });

export function runProgram(blocks: readonly Block[], world: World): RunResult {
  let actor = initialActor(world);
  const steps: TraceStep[] = [];
  const result = (status: RunResult['status']): RunResult => ({ steps, actor, status, atGoal: !!world.goal && samePoint(actor, world.goal) });
  if (!blocks.length) return result('empty');
  if (blocks.length > MAX_BLOCKS) return result('limit');
  const expanded: { blockId: string; action: Action; iteration?: number }[] = [];
  for (const block of blocks) {
    if (block.kind === 'repeat') {
      if (![2, 3].includes(block.times) || !block.body.length || block.body.length > 4 || block.body.some(action => !ACTIONS.includes(action))) return result('invalid');
      for (let i = 1; i <= block.times; i++) for (const action of block.body) expanded.push({ blockId: block.id, action, iteration: i });
    } else {
      if (!ACTIONS.includes(block.kind)) return result('invalid');
      expanded.push({ blockId: block.id, action: block.kind });
    }
  }
  if (expanded.length > MAX_ACTIONS) return result('limit');
  for (const step of expanded) {
    const delta = DELTAS[step.action as Direction];
    if (delta) {
      const next = { ...actor, x: actor.x + delta.x, y: actor.y + delta.y, bubble: false };
      const blocked = next.x < 0 || next.y < 0 || next.x >= world.size || next.y >= world.size ? 'edge' : world.walls.some(wall => samePoint(wall, next)) ? 'wall' : undefined;
      if (blocked) {
        steps.push({ ...step, actor: { ...actor }, blocked });
        return result(blocked);
      }
      actor = next;
    } else if (step.action === 'jump') actor = { ...actor, jumps: actor.jumps + 1, bubble: false };
    else if (step.action === 'say') actor = { ...actor, bubble: true };
    else if (step.action === 'color') actor = { ...actor, color: (actor.color + 1) % 3, bubble: false };
    steps.push({ ...step, actor: { ...actor } });
  }
  return result('ok');
}

/** target is the insertion boundary in the original list, as used by drop zones. */
export function reorderBlock(blocks: readonly Block[], id: string, target: number): Block[] {
  const from = blocks.findIndex(block => block.id === id);
  if (from < 0 || !Number.isInteger(target)) return [...blocks];
  const out = blocks.filter(block => block.id !== id);
  const to = Math.max(0, Math.min(out.length, target - (from < target ? 1 : 0)));
  out.splice(to, 0, blocks[from]);
  return out;
}

const sequence = (...actions: Action[]): Block[] => actions.map((kind, i) => ({ id: `solution-${i}`, kind }));
const loop = (times: 2 | 3, ...body: Action[]): Block[] => [{ id: 'solution-loop', kind: 'repeat', times, body }];
const puzzle = (start: Point, goal: Point, instruction: string, hint: string, solution: Block[], walls: Point[] = [], initial?: Action[]): Puzzle => ({ size: 5, start, goal, instruction, hint, solution, walls, initial });

export const PUZZLES: Record<Mode, Puzzle[]> = {
  flechas: [
    puzzle({ x: 0, y: 2 }, { x: 2, y: 2 }, 'Lleva a Techy hasta la estrella.', 'Cada flecha mueve a Techy un cuadro.', sequence('right', 'right')),
    puzzle({ x: 2, y: 4 }, { x: 2, y: 1 }, 'Ahora la estrella está arriba.', 'Cuenta los cuadros entre Techy y la estrella.', sequence('up', 'up', 'up')),
    puzzle({ x: 0, y: 4 }, { x: 2, y: 2 }, 'Combina dos tipos de flechas.', 'Puedes avanzar y después subir.', sequence('right', 'right', 'up', 'up')),
  ],
  caminos: [
    puzzle({ x: 0, y: 2 }, { x: 3, y: 2 }, 'Rodea las piedras para llegar.', 'Sube un cuadro, pasa sobre las piedras y vuelve a bajar.', sequence('up', 'right', 'right', 'right', 'down'), [{ x: 1, y: 2 }, { x: 2, y: 2 }]),
    puzzle({ x: 0, y: 4 }, { x: 4, y: 4 }, 'Busca un camino libre.', 'Hay espacio para caminar sobre las piedras.', sequence('up', 'right', 'right', 'right', 'right', 'down'), [{ x: 1, y: 4 }, { x: 2, y: 4 }, { x: 3, y: 4 }]),
    puzzle({ x: 0, y: 4 }, { x: 4, y: 1 }, 'Primero rodea la pared.', 'Avanza hacia la derecha antes de subir.', sequence('right', 'right', 'right', 'up', 'up', 'up', 'right'), [{ x: 0, y: 3 }, { x: 1, y: 3 }, { x: 2, y: 3 }]),
  ],
  repetir: [
    puzzle({ x: 0, y: 2 }, { x: 3, y: 2 }, 'Usa Repetir para dar tres pasos.', 'Dentro de Repetir coloca Derecha. Elige 3 veces.', loop(3, 'right')),
    puzzle({ x: 2, y: 4 }, { x: 2, y: 0 }, 'Repite un grupo de dos flechas.', 'Dos flechas Arriba repetidas 2 veces hacen cuatro pasos.', loop(2, 'up', 'up')),
    puzzle({ x: 0, y: 4 }, { x: 3, y: 1 }, 'Haz una escalera con Repetir.', 'Prueba Derecha y Arriba dentro de Repetir, 3 veces.', loop(3, 'right', 'up')),
  ],
  depurar: [
    puzzle({ x: 0, y: 3 }, { x: 2, y: 2 }, 'Hay una flecha equivocada. Cámbiala.', 'Selecciona una flecha para cambiarla. Techy necesita subir.', sequence('right', 'up', 'right'), [], ['right', 'down', 'right']),
    puzzle({ x: 0, y: 4 }, { x: 1, y: 1 }, 'El orden de los bloques importa.', 'Mueve Derecha al principio para rodear la piedra.', sequence('right', 'up', 'up', 'up'), [{ x: 0, y: 3 }], ['up', 'right', 'up', 'up']),
    puzzle({ x: 1, y: 4 }, { x: 4, y: 2 }, 'Repara el camino de Techy.', 'Necesitas subir antes de cruzar la pared.', sequence('up', 'up', 'right', 'right', 'right'), [{ x: 3, y: 4 }, { x: 3, y: 3 }], ['right', 'right', 'up', 'up', 'right']),
  ],
};

export function initialBlocks(puzzle: Puzzle): Block[] {
  return (puzzle.initial ?? []).map((kind, i) => ({ id: `initial-${i}`, kind }));
}

/** Rotate both the map and its instructions; the solution stays equivalent. */
function rotatePuzzle(source: Puzzle, turns: number): Puzzle {
  let result=source;
  const rotateAction: Record<Action,Action>={right:'down',down:'left',left:'up',up:'right',jump:'jump',say:'say',color:'color'};
  for(let i=0;i<turns;i++){
    const point=(p:Point):Point=>({x:result.size-1-p.y,y:p.x});
    result={...result,start:point(result.start),goal:result.goal?point(result.goal):undefined,walls:result.walls.map(point),initial:result.initial?.map(a=>rotateAction[a]),solution:result.solution.map(block=>block.kind==='repeat'?{...block,body:block.body.map(a=>rotateAction[a])}:{...block,kind:rotateAction[block.kind]})};
  }
  return result;
}
function corridor(size:number,start:Point,solution:Block[],instruction:string,hint:string,walls=true):Puzzle {
  const trace=runProgram(solution,{size,start,walls:[]});
  const visited=[start,...trace.steps.map(s=>s.actor)];
  return {size,start,goal:{x:trace.actor.x,y:trace.actor.y},solution,instruction,hint,walls:walls?Array.from({length:size*size},(_,i)=>({x:i%size,y:Math.floor(i/size)})).filter(p=>!visited.some(v=>samePoint(p,v))):[]};
}
const PATHS: Record<Exclude<Tier,1>,Action[]>={
  2:['up','right','right','up','right','right'],
  3:['up','up','right','right','down','right','right','up','up'],
  4:['up','right','right','up','right','right','up','up'],
  5:['right','right','up','up','right','up','up','right','right'],
  6:['right','right','up','up','left','up','up','right','right','right','right','up'],
};
function advancedPuzzles(mode:Mode,tier:Exclude<Tier,1>):Puzzle[] {
  const size=tier<=2?5:tier<=4?6:7,start={x:0,y:size-1};
  let base:Puzzle;
  if(mode==='flechas'){
    const across=tier===2?3:tier===3?4:tier===4?5:tier===5?5:6;
    const up=tier===2?3:tier===3?4:tier===4?5:6;
    const moves:Action[]=[...Array.from({length:across},()=>'right' as const),...Array.from({length:up},()=>'up' as const)];
    base=corridor(size,start,sequence(...moves),'Planea todas las flechas hasta la estrella.','Cuenta primero los cuadros horizontales y luego los verticales.',false);
  }else if(mode==='repetir'){
    const solutions:Record<Exclude<Tier,1>,Block[]>={
      2:loop(2,'right','right','up'),
      3:[...sequence('up'),{id:'loop-stairs',kind:'repeat',times:3,body:['right','up']},...sequence('right').map(b=>({...b,id:'last-right'}))],
      4:[{id:'loop-wide',kind:'repeat',times:2,body:['right','right','up']},{id:'loop-up',kind:'repeat',times:2,body:['up']}],
      5:loop(3,'right','right','up','up'),
      6:[{id:'loop-stairs',kind:'repeat',times:3,body:['right','up']},{id:'loop-across',kind:'repeat',times:2,body:['right']},{id:'loop-up',kind:'repeat',times:3,body:['up']}],
    };
    base=corridor(size,start,solutions[tier],tier>=4?'Combina grupos que se repiten para llegar.':'Busca el grupo de flechas que se repite.','Mira el camino por tramos. Repetir ejecuta todo el grupo, en el mismo orden.',true);
  }else{
    base=corridor(size,start,sequence(...PATHS[tier]),mode==='depurar'?'Encuentra y corrige el problema del programa.':'Sigue el corredor y rodea las piedras.','Revisa cada flecha en orden. Puedes detenerte, editar y volver a ejecutar.',true);
    if(mode==='depurar'){
      let initial=[...PATHS[tier]];
      if(tier===2)initial[2]='left';
      if(tier===3)initial.splice(3,1);
      if(tier===4)[initial[0],initial[1]]=[initial[1],initial[0]];
      if(tier===5){initial[2]='down';initial[5]='left';}
      if(tier===6){initial[4]='right';initial[7]='down';initial.splice(10,1);}
      base={...base,initial,hint:tier===3?'Al programa le falta una flecha. Observa dónde cambia de dirección.':tier>=5?'Hay más de una instrucción que reparar. Comprueba el recorrido paso a paso.':'Una instrucción está equivocada o en un lugar que no corresponde.'};
    }
  }
  return [0,1,2].map(turn=>({...rotatePuzzle(base,turn),instruction:`${base.instruction} Mapa ${turn+1}.`}));
}
export const PROGRAM_LEVEL_DESCRIPTIONS:Record<Mode,readonly string[]>={
  flechas:['Primeras flechas','Recorridos de seis pasos','Mapas más amplios','Diez instrucciones','Recorridos de once pasos','Un mapa de siete por siete'],
  caminos:['Rodea las piedras','Un corredor con giros','Una vuelta en el camino','Más cambios de dirección','Un corredor más largo','Planea doce instrucciones'],
  repetir:['Descubre Repetir','Grupos de tres flechas','Flechas antes y después del grupo','Combina dos repeticiones','Grupos de cuatro flechas','Combina tres repeticiones'],
  depurar:['Cambia una flecha','Encuentra una dirección equivocada','Recupera la flecha que falta','Reordena las instrucciones','Repara dos instrucciones','Encuentra varios problemas'],
};
export const PUZZLE_LEVELS:Record<Mode,Record<Tier,Puzzle[]>>=Object.fromEntries((['flechas','caminos','repetir','depurar'] as Mode[]).map(mode=>[mode,{1:PUZZLES[mode],2:advancedPuzzles(mode,2),3:advancedPuzzles(mode,3),4:advancedPuzzles(mode,4),5:advancedPuzzles(mode,5),6:advancedPuzzles(mode,6)}])) as Record<Mode,Record<Tier,Puzzle[]>>;
export function puzzlesForTier(mode:Mode,tier:Tier):Puzzle[]{return PUZZLE_LEVELS[mode][tier];}
