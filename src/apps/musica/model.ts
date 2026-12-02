export const NOTE_NAMES = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do agudo'] as const;
export const NOTE_KEYS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k'] as const;
export const NOTE_FREQS = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25] as const;
export const TRACK_NAMES = ['Tambor', 'Palmas', 'Campana', 'Maraca'] as const;
export type Instrument = 'piano' | 'trumpet';
export interface MusicProject { tempo: number; instrument: Instrument; steps: boolean[][]; melody: number[] }
export function defaultMusic(): MusicProject { return { tempo: 100, instrument: 'piano', steps: Array.from({ length: 4 }, () => Array<boolean>(8).fill(false)), melody: [] }; }
export function sanitizeMusic(raw: unknown): MusicProject | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>, base = defaultMusic();
  return { tempo: typeof r.tempo === 'number' && Number.isFinite(r.tempo) ? Math.round(Math.max(60, Math.min(160, r.tempo))) : base.tempo,
    instrument: r.instrument === 'trumpet' ? 'trumpet' : 'piano',
    steps: base.steps.map((row, i) => row.map((_, j) => Array.isArray(r.steps) && Array.isArray(r.steps[i]) && r.steps[i][j] === true)),
    melody: Array.isArray(r.melody) ? r.melody.filter((n): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < 8).slice(0, 32) : [] };
}
export function setBeat(p: MusicProject, row: number, step: number, active: boolean): MusicProject {
  if (row < 0 || row > 3 || step < 0 || step > 7 || p.steps[row][step] === active) return p;
  return { ...p, steps: p.steps.map((r, i) => i === row ? r.map((v, j) => j === step ? active : v) : r) };
}
export function sampleMusic(): MusicProject {
  const p = defaultMusic();
  p.steps[0] = [true, false, false, false, true, false, false, false];
  p.steps[1] = [false, false, true, false, false, false, true, false];
  p.steps[2] = [true, false, false, false, false, false, false, false];
  p.steps[3] = [true, true, true, true, true, true, true, true];
  return p;
}
