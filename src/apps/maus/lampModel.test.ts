import { describe, expect, it } from 'vitest';
import { LAMP_LEVELS, lampHit, lampLayout } from './lampModel';
import { TIERS } from '../shared/levelTypes';
describe('Linterna: reachable targets', () => {
  it('keeps six levels inside small, tall and maximized areas without overlap', () => {
    for (const tier of TIERS) for (const [w,h] of [[320,170],[600,320],[1600,760],[280,650]]) {
      const cfg = LAMP_LEVELS[tier], spots = lampLayout(w,h,cfg.count,cfg.size);
      expect(spots).toHaveLength(cfg.count);
      for (const s of spots) {
        expect(s.x-s.size/2).toBeGreaterThanOrEqual(0); expect(s.y-s.size/2).toBeGreaterThanOrEqual(0);
        expect(s.x+s.size/2).toBeLessThanOrEqual(w); expect(s.y+s.size/2).toBeLessThanOrEqual(h);
      }
      spots.forEach((a,i) => spots.slice(i+1).forEach(b => expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeGreaterThan(a.size)));
    }
  });
  it('uses the displayed rectangle after moving/maximizing', () => {
    expect(lampHit({x:1880,y:230},{left:1830,top:180,width:100,height:100})).toBe(true);
    expect(lampHit({x:1880,y:230},{left:20,top:20,width:100,height:100})).toBe(false);
    expect(lampHit(null,{left:0,top:0,width:100,height:100})).toBe(false);
    expect(lampLayout(0,0,4,120)).toEqual([]);
  });
});
