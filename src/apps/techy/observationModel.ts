import type { Tier } from '../shared/levelTypes';
export type ObservationRandom = () => number;
function shuffle<T>(items: readonly T[], rng: ObservationRandom): T[] {
  const values = [...items];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.max(0, Math.floor(rng() * (i + 1))));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
export const DIFFERENCE_REGIONS = [
  { id: 'cloud', label: 'Nube', x: 126, y: 22, w: 102, h: 67 },
  { id: 'roof', label: 'Tejado', x: 23, y: 102, w: 125, h: 60 },
  { id: 'window', label: 'Ventana', x: 42, y: 166, w: 44, h: 47 },
  { id: 'tree', label: 'Árbol', x: 272, y: 94, w: 103, h: 118 },
  { id: 'flower', label: 'Flor', x: 146, y: 180, w: 44, h: 71 },
  { id: 'ball', label: 'Pelota', x: 197, y: 236, w: 49, h: 49 },
  { id: 'kite', label: 'Cometa', x: 284, y: 8, w: 81, h: 78 },
  { id: 'bird', label: 'Pájaro', x: 191, y: 116, w: 64, h: 47 },
] as const;
export type DifferenceId = typeof DIFFERENCE_REGIONS[number]['id'];
export type SceneDetails = Record<DifferenceId, 0 | 1>;
export type DifferenceRound = { original: SceneDetails; changed: SceneDetails; differences: DifferenceId[] };
export function differenceRounds(rng: ObservationRandom = Math.random, tier: Tier = 3): DifferenceRound[] {
  const count=tier+1, pool=shuffle(DIFFERENCE_REGIONS.map(r=>r.id),rng);
  return Array.from({length:2+Math.floor((tier-1)/2)},(_,round)=>{
    const ids=Array.from({length:count},(_,i)=>pool[(round*count+i)%pool.length]);
    const original=Object.fromEntries(DIFFERENCE_REGIONS.map(region=>[region.id,rng()<.5?0:1]))as SceneDetails;
    const changed={...original};for(const id of ids)changed[id]=changed[id]===0?1:0;
    return{original,changed,differences:ids};
  });
}

export const TOKEN_SHAPES = ['arrow', 'flag', 'fish', 'key'] as const;
export type TokenShape = typeof TOKEN_SHAPES[number];
export type Token = { shape: TokenShape; turn: 0 | 1 | 2 | 3; pattern: 'spots' | 'stripe' };
export function tokenKey(token: Token): string { return `${token.shape}:${token.turn}:${token.pattern}`; }
export type MatchRound = { model: Token; choices: Token[]; answer: string };
export function matchingRounds(rng: ObservationRandom = Math.random, tier: Tier = 3): MatchRound[] {
  return shuffle(TOKEN_SHAPES, rng).map((shape, i) => {
    const model: Token = { shape, turn: Math.min(3, Math.max(0, Math.floor(rng() * 4))) as Token['turn'], pattern: i % 2 === 0 ? 'spots' : 'stripe' };
    const otherShape = TOKEN_SHAPES[(TOKEN_SHAPES.indexOf(shape) + 1) % TOKEN_SHAPES.length];
    const wrong:Token[]=[
      {...model,turn:((model.turn+1)%4)as Token['turn']},
      {...model,pattern:model.pattern==='spots'?'stripe':'spots'},
      {...model,shape:otherShape},
      {...model,turn:((model.turn+2)%4)as Token['turn']},
      {...model,shape:TOKEN_SHAPES[(TOKEN_SHAPES.indexOf(shape)+2)%4]},
      {...model,shape:otherShape,pattern:model.pattern==='spots'?'stripe':'spots'},
    ];
    const choices:Token[]=[model,...wrong.slice(0,tier)];
    return { model, choices: shuffle(choices, rng), answer: tokenKey(model) };
  });
}
export function describeToken(token: Token): string {
  const shape = { arrow: 'Flecha', flag: 'Bandera', fish: 'Pez', key: 'Llave' }[token.shape];
  return `${shape}, ${token.pattern === 'spots' ? 'con puntos' : 'con rayas'}, girada ${token.turn * 90} grados`;
}
export type SizeRound = { shape: 'flower' | 'leaf' | 'star' | 'ball'; sizes: number[]; answer: number };
export function sizeRounds(kind: 'biggest' | 'smallest', rng: ObservationRandom = Math.random, tier: Tier = 3): SizeRound[] {
  return shuffle(['flower', 'leaf', 'star', 'ball'] as const, rng).map(shape => {
    const count=[2,3,4,4,5,6][tier-1];
    const gap=tier<=2?80/(count-1):tier===4?20:tier===5?12:9;
    const values=tier===3?[46,70,98,126]:Array.from({length:count},(_,i)=>Math.round(126-i*gap));
    const sizes=shuffle(values,rng);
    return { shape, sizes, answer: kind === 'biggest' ? Math.max(...sizes) : Math.min(...sizes) };
  });
}
