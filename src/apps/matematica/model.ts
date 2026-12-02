import type { Tier } from '../shared/levelTypes';
export type Random = () => number;
export type ObjectKind = 'flower' | 'gem' | 'berry' | 'leaf';
export type NumberKind = 'count' | 'sequence' | 'add' | 'take';
export type NumberQuestion = {
  kind: NumberKind;
  answer: number;
  choices: number[];
  object: ObjectKind;
  first: number;
  second: number;
  sequence?: (number | null)[];
};
export type CompareQuestion = { left: number; right: number; seek: 'more' | 'less'; answer: 'left' | 'equal' | 'right'; object: ObjectKind };
export type ShapeName = 'circle' | 'square' | 'triangle';
export type ColorName = 'coral' | 'mint' | 'violet';
export type SortRule = 'shape' | 'color' | 'size' | 'shape-color' | 'shape-size' | 'color-size' | 'shape-color-size';
export type SortPiece = { id: string; shape: ShapeName; color: ColorName; size: 'small' | 'large' };
export type SortRound = { rule: SortRule; pieces: SortPiece[]; bins: string[] };

function randomIndex(length: number, random: Random): number {
  return Math.min(length - 1, Math.max(0, Math.floor(random() * length)));
}
function choose<T>(items: readonly T[], random: Random): T { return items[randomIndex(items.length, random)]; }
export function mix<T>(items: readonly T[], random: Random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1, random);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function integer(min: number, max: number, random: Random): number { return min + randomIndex(max - min + 1, random); }
const objects: ObjectKind[] = ['flower', 'gem', 'berry', 'leaf'];
export function numberChoices(answer: number, minimum = 0, maximum = 10, random: Random = Math.random): number[] {
  const alternatives = Array.from({ length: maximum - minimum + 1 }, (_, i) => minimum + i).filter(n => n !== answer);
  return mix([answer, ...mix(alternatives, random).slice(0, 2)], random);
}

export const NUMBER_MAX: Record<Tier, number> = { 1: 10, 2: 12, 3: 15, 4: 20, 5: 25, 6: 30 };
export function makeNumberQuestions(kind: NumberKind, random: Random = Math.random, tier: Tier = 1): NumberQuestion[] {
  const maximum=NUMBER_MAX[tier];
  return Array.from({ length: tier>=4?6:5 }, (_, round) => {
    const object = objects[round % objects.length];
    let first = integer(tier===1?1:Math.max(2,maximum-9), tier===1&&round<2?5:maximum, random);
    let second = 0;
    let sequence: (number | null)[] | undefined;
    let answer = first;
    if (kind === 'sequence') {
      const step=tier<=2?1:tier===3?2:tier===4?5:tier===5?-1:[2,-2,3,-3,5,-5][round];
      const length=tier>=5?5:4;
      const start=tier===1?integer(1,7,random):step<0?integer(Math.abs(step)*(length-1)+1,Math.abs(step)*(length-1)+20,random):integer(1,tier===2?16:20,random);
      const missing=integer(0,length-1,random);
      sequence=Array.from({length},(_,i)=>i===missing?null:start+i*step);
      first = start;
      answer = start + missing*step;
    } else if (kind === 'add') {
      first = integer(tier===1?1:Math.floor(maximum/3),tier===1?(round<2?3:7):maximum-2,random);
      second = integer(1, Math.min(tier===1?(round<2?3:5):maximum,maximum-first),random);
      answer = first + second;
    } else if (kind === 'take') {
      first = integer(tier===1?2:Math.floor(maximum/2),tier===1&&round<2?5:maximum,random);
      second = round === (tier>=4?5:4) ? first : integer(1, first - 1, random);
      answer = first - second;
    }
    return { kind, object, first, second, answer, sequence, choices: numberChoices(answer, kind === 'take' ? 0 : 1, kind==='sequence'&&tier>1?Math.max(maximum,answer+4,...(sequence??[]).filter((n):n is number=>n!==null)):maximum, random) };
  });
}

export function comparisonAnswer(left: number, right: number, seek: 'more' | 'less'): CompareQuestion['answer'] {
  if (left === right) return 'equal';
  return (seek === 'more' ? left > right : left < right) ? 'left' : 'right';
}
export function makeCompareQuestions(random: Random = Math.random, tier: Tier = 1): CompareQuestion[] {
  const maximum=[8,10,12,15,20,24][tier-1];
  const minimum=tier<3?1:Math.floor(maximum/2);
  return Array.from({ length: tier>=4?6:5 }, (_, i) => {
    const left = integer(minimum, maximum, random);
    const right = i === 2 ? left : choose(Array.from({ length: maximum-minimum+1 }, (_, j) => j+minimum).filter(n => n !== left), random);
    const seek = i % 2 === 0 ? 'more' : 'less';
    return { left, right, seek, answer: comparisonAnswer(left, right, seek), object: objects[i % objects.length] };
  });
}

export const SHAPE_LABELS: Record<ShapeName, string> = { circle: 'Círculo', square: 'Cuadrado', triangle: 'Triángulo' };
export const COLOR_LABELS: Record<ColorName, string> = { coral: 'Rosa', mint: 'Verde', violet: 'Morado' };
export const SIZE_LABELS = { small: 'Pequeño', large: 'Grande' };
export const COLORS: Record<ColorName, string> = { coral: '#f38eab', mint: '#73cdb9', violet: '#ad9de1' };
export const SORT_RULE_LABELS: Record<SortRule,string> = {shape:'su forma',color:'su color',size:'su tamaño','shape-color':'forma y color a la vez','shape-size':'forma y tamaño a la vez','color-size':'color y tamaño a la vez','shape-color-size':'forma, color y tamaño a la vez'};
export function sortKey(piece: SortPiece, rule: SortRule): string { return rule.split('-').map(key=>piece[key as 'shape'|'color'|'size']).join(':'); }
export function sortBinPiece(bin: string,rule: SortRule): SortPiece {
  const piece: SortPiece={id:'bin',shape:'circle',color:'mint',size:'large'};
  const keys=rule.split('-'),values=bin.split(':');
  keys.forEach((key,index)=>{if(key==='shape')piece.shape=values[index] as ShapeName;else if(key==='color')piece.color=values[index] as ColorName;else piece.size=values[index] as SortPiece['size'];});
  return piece;
}
export function sortBinLabel(bin:string,rule:SortRule):string {
  const piece=sortBinPiece(bin,rule);
  return rule.split('-').map(key=>key==='shape'?SHAPE_LABELS[piece.shape]:key==='color'?COLOR_LABELS[piece.color]:SIZE_LABELS[piece.size]).join(' · ');
}
export function makeSortRounds(random: Random = Math.random, tier: Tier = 1): SortRound[] {
  const shapes: ShapeName[] = ['circle', 'square', 'triangle'];
  const colors: ColorName[] = ['coral', 'mint', 'violet'];
  const sizes: SortPiece['size'][] = ['small', 'large'];
  const rules: SortRule[] = tier===1?['shape','color','size','shape']:tier===2?['color','size','shape','color']:tier===3?['size','shape','color','size','shape']:tier===4?['shape-color','shape-size','color-size']:tier===5?['shape-color','color-size','shape-size','shape-color']:['shape-color-size','shape-color-size','shape-color-size'];
  return rules.map((rule, round) => {
    const components=rule.split('-');
    const selectedShapes=tier===4||tier===6?shapes.slice(0,2):shapes;
    const selectedColors=tier===4||tier===6?colors.slice(round%2,(round%2)+2):colors;
    let bins:string[]=[''];
    for(const key of components){const values=key==='shape'?selectedShapes:key==='color'?selectedColors:sizes;bins=bins.flatMap(prefix=>values.map(value=>prefix?`${prefix}:${value}`:value));}
    const count=tier===1?(rule==='size'?4:6):tier===2?(rule==='size'?6:9):tier===3?(rule==='size'?8:12):bins.length+(tier>=5?2:0);
    const pieces = Array.from({ length: count }, (_, index): SortPiece => {
      const piece: SortPiece = { id: `sort-${round}-${index}`, shape: choose(shapes, random), color: choose(colors, random), size: choose(sizes, random) };
      const target=sortBinPiece(bins[index%bins.length],rule);
      if(components.includes('shape'))piece.shape=target.shape;
      if(components.includes('color'))piece.color=target.color;
      if(components.includes('size'))piece.size=target.size;
      return piece;
    });
    return { rule, bins, pieces: mix(pieces, random) };
  });
}
