import { describe, expect, it } from 'vitest';
import { DIFFERENCE_REGIONS, differenceRounds, matchingRounds, sizeRounds, tokenKey, describeToken } from './observationModel';
import type { Tier } from '../shared/levelTypes';
function random(seed: number) { let n = seed; return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; }; }

describe('Observación: diferencias, similitud y tamaño', () => {
  it('cada par de escenas contiene exactamente las cuatro diferencias declaradas', () => {
    for (let seed = 0; seed < 25; seed++) {
      const rounds = differenceRounds(random(seed));
      expect(rounds).toHaveLength(3);
      for (const round of rounds) {
        expect(round.differences).toHaveLength(4);
        expect(new Set(round.differences).size).toBe(4);
        const actual = DIFFERENCE_REGIONS.filter(r => round.original[r.id] !== round.changed[r.id]).map(r => r.id);
        expect(actual.sort()).toEqual([...round.differences].sort());
        for (const r of DIFFERENCE_REGIONS) {
          expect([0,1]).toContain(round.original[r.id]);
          expect([0,1]).toContain(round.changed[r.id]);
        }
      }
      expect(new Set(rounds.flatMap(r => r.differences)).size).toBe(DIFFERENCE_REGIONS.length);
    }
  });
  it('las zonas se mantienen dentro del dibujo y no se superponen', () => {
    for (let i = 0; i < DIFFERENCE_REGIONS.length; i++) {
      const a = DIFFERENCE_REGIONS[i];
      expect(a.x).toBeGreaterThanOrEqual(0);
      expect(a.y).toBeGreaterThanOrEqual(0);
      expect(a.x+a.w).toBeLessThanOrEqual(400);
      expect(a.y+a.h).toBeLessThanOrEqual(300);
      for (let j = i+1; j < DIFFERENCE_REGIONS.length; j++) {
        const b = DIFFERENCE_REGIONS[j];
        const overlaps = a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
        expect(overlaps, `${a.id}/${b.id}`).toBe(false);
      }
    }
  });
  it('igualdad requiere coincidir en forma, orientación y estampado, con respuesta única', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const rounds = matchingRounds(random(seed));
      expect(rounds).toHaveLength(4);
      expect(new Set(rounds.map(r => r.model.shape)).size).toBe(4);
      for (const round of rounds) {
        expect(round.choices).toHaveLength(4);
        expect(new Set(round.choices.map(tokenKey)).size).toBe(4);
        expect(round.answer).toBe(tokenKey(round.model));
        expect(round.choices.filter(t => tokenKey(t) === round.answer)).toHaveLength(1);
        expect(round.choices.some(t => t.shape === round.model.shape && t.pattern === round.model.pattern && t.turn !== round.model.turn)).toBe(true);
        expect(round.choices.some(t => t.shape === round.model.shape && t.turn === round.model.turn && t.pattern !== round.model.pattern)).toBe(true);
        expect(describeToken(round.model)).not.toContain('undefined');
      }
    }
  });
  it('compara cuatro tamaños reales separados, sin empates y con máximo y mínimo únicos', () => {
    for (const kind of ['biggest','smallest'] as const) {
      for (let seed = 1; seed <= 15; seed++) {
        const rounds = sizeRounds(kind,random(seed));
        expect(rounds).toHaveLength(4);
        expect(new Set(rounds.map(r => r.shape)).size).toBe(4);
        for (const round of rounds) {
          expect([...round.sizes].sort((a,b)=>a-b)).toEqual([46,70,98,126]);
          expect(round.answer).toBe(kind === 'biggest' ? 126 : 46);
          expect(round.sizes.filter(s => s === round.answer)).toHaveLength(1);
        }
      }
    }
  });
});

describe('six observation tiers',()=>{
  it('offers six different size challenges and unique matches at every level',()=>{
    const tiers=[1,2,3,4,5,6] as Tier[];
    expect(new Set(tiers.map(t=>JSON.stringify(sizeRounds('biggest',random(7),t)))).size).toBe(6);
    for(const tier of tiers){
      for(const round of matchingRounds(random(7),tier)){expect(round.choices).toHaveLength(tier+1);expect(new Set(round.choices.map(tokenKey)).size).toBe(tier+1);expect(round.choices.filter(t=>tokenKey(t)===round.answer)).toHaveLength(1);}
      for(const kind of ['biggest','smallest'] as const)for(const round of sizeRounds(kind,random(7),tier)){expect(new Set(round.sizes).size).toBe(round.sizes.length);expect(round.sizes.filter(s=>s===round.answer)).toHaveLength(1);}
    }
  });
  it('each tier changes exactly its announced difference count',()=>{
    for(const tier of [1,2,3,4,5,6] as Tier[])for(const round of differenceRounds(random(19),tier)){
      const actual=DIFFERENCE_REGIONS.filter(r=>round.original[r.id]!==round.changed[r.id]).map(r=>r.id);
      expect(actual).toHaveLength(tier+1);expect(actual.sort()).toEqual([...round.differences].sort());
    }
  });
});
