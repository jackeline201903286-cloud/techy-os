import { describe, expect, it } from 'vitest';
import { comparisonAnswer, makeCompareQuestions, makeNumberQuestions, makeSortRounds, NUMBER_MAX, sortKey, sortBinLabel, type NumberKind } from './model';
import type { Tier } from '../shared/levelTypes';

function seeded(seed: number): () => number {
  let value = seed >>> 0;
  return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
}

describe('Retos visuales de Matemática', () => {
  it('mantiene cantidades de prepa y opciones únicas con una respuesta válida', () => {
    for (const kind of ['count', 'sequence', 'add', 'take'] as NumberKind[]) {
      for (let seed = 1; seed <= 120; seed++) {
        const questions = makeNumberQuestions(kind, seeded(seed));
        expect(questions).toHaveLength(5);
        for (const question of questions) {
          expect(question.first).toBeGreaterThanOrEqual(1);
          expect(question.first).toBeLessThanOrEqual(10);
          expect(question.answer).toBeGreaterThanOrEqual(kind === 'take' ? 0 : 1);
          expect(question.answer).toBeLessThanOrEqual(10);
          expect(new Set(question.choices).size).toBe(3);
          expect(question.choices.filter(n => n === question.answer)).toHaveLength(1);
          expect(question.choices.every(n => Number.isInteger(n) && n >= (kind === 'take' ? 0 : 1) && n <= 10)).toBe(true);
          if (kind === 'add') {
            expect(question.answer).toBe(question.first + question.second);
            expect(question.second).toBeGreaterThanOrEqual(1);
          }
          if (kind === 'take') {
            expect(question.answer).toBe(question.first - question.second);
            expect(question.second).toBeGreaterThanOrEqual(1);
            expect(question.second).toBeLessThanOrEqual(question.first);
          }
          if (kind === 'sequence') {
            expect(question.sequence!.filter(n => n === null)).toHaveLength(1);
            const full = question.sequence!.map(n => n ?? question.answer);
            expect(full).toEqual([full[0], full[0] + 1, full[0] + 2, full[0] + 3]);
          }
        }
        if (kind === 'take') expect(questions.at(-1)!.answer).toBe(0);
      }
    }
  });

  it('termina y conserva opciones válidas incluso con azar constante en sus extremos', () => {
    for (const value of [0, 0.999999, 1]) {
      for (const kind of ['count', 'sequence', 'add', 'take'] as NumberKind[]) {
        for (const q of makeNumberQuestions(kind, () => value)) {
          expect(q.choices).toContain(q.answer);
          expect(new Set(q.choices).size).toBe(3);
          expect(q.answer).toBeGreaterThanOrEqual(0);
          expect(q.answer).toBeLessThanOrEqual(10);
        }
      }
    }
  });

  it('distingue más, menos e igual sin depender del lado de la pantalla', () => {
    expect(comparisonAnswer(8, 2, 'more')).toBe('left');
    expect(comparisonAnswer(8, 2, 'less')).toBe('right');
    expect(comparisonAnswer(2, 8, 'more')).toBe('right');
    expect(comparisonAnswer(2, 8, 'less')).toBe('left');
    expect(comparisonAnswer(5, 5, 'more')).toBe('equal');
    expect(comparisonAnswer(5, 5, 'less')).toBe('equal');
    for (let seed = 0; seed < 50; seed++) {
      const questions = makeCompareQuestions(seeded(seed));
      expect(questions.some(q => q.answer === 'equal')).toBe(true);
      expect(questions.some(q => q.seek === 'less')).toBe(true);
      expect(questions.some(q => q.seek === 'more')).toBe(true);
      for (const q of questions) {
        expect(q.left).toBeGreaterThanOrEqual(1);
        expect(q.right).toBeGreaterThanOrEqual(1);
        expect(q.left).toBeLessThanOrEqual(8);
        expect(q.right).toBeLessThanOrEqual(8);
        if (q.left === q.right) expect(q.answer).toBe('equal');
        else {
          const target = q.answer === 'left' ? q.left : q.right;
          expect(target).toBe(q.seek === 'more' ? Math.max(q.left, q.right) : Math.min(q.left, q.right));
        }
      }
    }
  });

  it('cada figura tiene exactamente una caja y todas las cajas se usan', () => {
    for (let seed = 1; seed < 50; seed++) {
      const rounds = makeSortRounds(seeded(seed));
      expect(new Set(rounds.map(r => r.rule))).toEqual(new Set(['shape', 'color', 'size']));
      const ids = rounds.flatMap(r => r.pieces.map(p => p.id));
      expect(new Set(ids).size).toBe(ids.length);
      for (const round of rounds) {
        for (const piece of round.pieces) expect(round.bins.filter(bin => bin === sortKey(piece, round.rule))).toHaveLength(1);
        for (const bin of round.bins) expect(round.pieces.filter(p => sortKey(p, round.rule) === bin).length).toBeGreaterThan(0);
      }
    }
  });
});

describe('seis niveles de matemática',()=>{
  it('mantiene soluciones y distractores correctos con rangos crecientes y secuencias descendentes',()=>{
    for(const tier of [1,2,3,4,5,6] as Tier[])for(const kind of ['count','sequence','add','take'] as NumberKind[])for(const edge of [0,.25,.75,1]){
      const questions=makeNumberQuestions(kind,()=>edge,tier);
      for(const q of questions){expect(new Set(q.choices).size).toBe(3);expect(q.choices).toContain(q.answer);expect(q.answer).toBeGreaterThanOrEqual(0);if(kind==='sequence'){const full=q.sequence!.map(n=>n??q.answer);const step=full[1]-full[0];expect(step).not.toBe(0);expect(full.every((n,i)=>i===0||n-full[i-1]===step)).toBe(true);if(tier===5)expect(step).toBe(-1);}else expect(q.answer).toBeLessThanOrEqual(NUMBER_MAX[tier]);if(kind==='add')expect(q.first+q.second).toBe(q.answer);if(kind==='take')expect(q.first-q.second).toBe(q.answer);}
    }
  });
  it('cada nivel ofrece una experiencia distinta usando el mismo azar',()=>{
    for(const kind of ['count','sequence','add','take'] as NumberKind[])expect(new Set(([1,2,3,4,5,6] as Tier[]).map(t=>JSON.stringify(makeNumberQuestions(kind,seeded(7),t)))).size).toBe(6);
    expect(new Set(([1,2,3,4,5,6] as Tier[]).map(t=>JSON.stringify(makeCompareQuestions(seeded(7),t)))).size).toBe(6);
  });
  it('las clasificaciones dobles y triples conservan una única caja válida por figura',()=>{
    for(const tier of [1,2,3,4,5,6] as Tier[])for(const round of makeSortRounds(seeded(23),tier)){
      expect(new Set(round.bins).size).toBe(round.bins.length);
      for(const piece of round.pieces)expect(round.bins.filter(bin=>bin===sortKey(piece,round.rule))).toHaveLength(1);
      for(const bin of round.bins){expect(round.pieces.some(p=>sortKey(p,round.rule)===bin)).toBe(true);expect(sortBinLabel(bin,round.rule)).not.toContain('undefined');}
      if(tier>=4)expect(round.rule).toContain('-');
      if(tier===6)expect(round.rule).toBe('shape-color-size');
    }
  });
});
