import { describe, expect, it } from 'vitest';
import { defaultMusic, sampleMusic, sanitizeMusic, setBeat } from './model';
describe('music projects', () => {
  it('toggles independent beats without mutating the saved project', () => { const p = defaultMusic(), q = setBeat(p, 2, 7, true); expect(q.steps[2][7]).toBe(true); expect(p.steps[2][7]).toBe(false); expect(q.steps[0].some(Boolean)).toBe(false); });
  it('keeps imported tempo, instruments and notes bounded', () => { const p = sanitizeMusic({ tempo: Infinity, instrument: 'unknown', melody: [-1, 0, 7, 8, 1.5, '2'], steps: [[true, false, 'true']] })!; expect(p.tempo).toBe(100); expect(p.instrument).toBe('piano'); expect(p.melody).toEqual([0, 7]); expect(p.steps[0]).toEqual([true, false, false, false, false, false, false, false]); });
  it('caps recording length and supports backup round trips', () => { const p = { ...sampleMusic(), melody: Array<number>(80).fill(3) }; const q = sanitizeMusic(JSON.parse(JSON.stringify(p)))!; expect(q.melody).toHaveLength(32); expect(q.steps).toEqual(p.steps); });
  it('ignores dragging outside the sequencer', () => { const p = defaultMusic(); expect(setBeat(p, -1, 3, true)).toBe(p); expect(setBeat(p, 1, 8, true)).toBe(p); });
});
