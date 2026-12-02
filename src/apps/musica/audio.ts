import { NOTE_FREQS, type Instrument } from './model';

/** Local synthesis. Context is created only after a user gesture, never while rendering. */
export function createMusicAudio() {
  let ctx: AudioContext | null = null, master: GainNode | null = null, enabled = true, volume = .7, disposed = false;
  const active = new Set<() => void>();
  const audio = () => {
    if (!enabled || disposed) return null;
    try {
      if (!ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return null;
        ctx = new Ctor(); master = ctx.createGain(); master.gain.value = volume * .5; master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
      return master ? { ctx, master } : null;
    } catch { return null; }
  };
  const stopAll = () => { for (const stop of [...active]) stop(); active.clear(); };
  const tone = (frequency: number, type: OscillatorType, duration: number, gain: number, slide?: number) => {
    const a = audio(); if (!a) return () => {};
    if (active.size >= 24) active.values().next().value?.();
    const osc = a.ctx.createOscillator(), env = a.ctx.createGain(), t = a.ctx.currentTime;
    osc.type = type; osc.frequency.setValueAtTime(frequency, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + duration);
    env.gain.setValueAtTime(.0001, t); env.gain.exponentialRampToValueAtTime(gain, t + .015);
    env.gain.exponentialRampToValueAtTime(.0001, t + duration);
    osc.connect(env); env.connect(a.master);
    let stopped = false;
    const stop = () => {
      if (stopped) return; stopped = true; active.delete(stop);
      try {
        const now = a.ctx.currentTime; env.gain.cancelScheduledValues(now); env.gain.setTargetAtTime(.0001, now, .015); osc.stop(now + .07);
      } catch { /* A finished note may already have stopped. */ }
    };
    osc.onended = () => { active.delete(stop); osc.disconnect(); env.disconnect(); };
    active.add(stop); osc.start(t); osc.stop(t + duration + .02);
    return stop;
  };
  return {
    configure(on: boolean, level: number) { enabled = on; volume = Math.max(0, Math.min(1, level)); if (master) master.gain.value = enabled ? volume * .5 : 0; if (!on) stopAll(); },
    note(index: number, instrument: Instrument) { return tone(NOTE_FREQS[index] ?? NOTE_FREQS[0], instrument === 'trumpet' ? 'sawtooth' : 'triangle', instrument === 'trumpet' ? 1.5 : 2, instrument === 'trumpet' ? .12 : .25); },
    drum(track: number) {
      if (track === 0) tone(150, 'sine', .24, .65, 45);
      else if (track === 1) { tone(480, 'triangle', .09, .18, 180); tone(710, 'square', .08, .045, 370); }
      else if (track === 2) { tone(880, 'sine', .45, .2); tone(1320, 'sine', .32, .08); }
      else { tone(3000, 'triangle', .045, .13, 1700); tone(4600, 'sine', .06, .06, 2100); }
    },
    stopAll,
    dispose() { disposed = true; stopAll(); if (ctx) void ctx.close().catch(() => {}); ctx = null; master = null; },
  };
}
