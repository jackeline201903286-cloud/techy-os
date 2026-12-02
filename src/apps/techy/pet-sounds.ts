import type { CareAction } from '../../core/pet-care';
import type { PetKind } from '../../core/pets';

/** Short, original synthetic animal calls. No speech engine, recordings or network. */
let context: AudioContext | null = null;
let stopPlaying: (() => void) | null = null;

export function stopPetSound(): void {
  stopPlaying?.();
  stopPlaying = null;
}

export function playPetSound(kind: PetKind, action: CareAction, settings: {sound: boolean; volume: number}): () => void {
  stopPetSound();
  if (!settings.sound || settings.volume <= 0 || typeof window === 'undefined') return () => {};
  try {
    const Ctor = window.AudioContext ?? (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!Ctor) return () => {};
    if (!context || context.state === 'closed') context = new Ctor();
    const ctx = context;
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
    const volume = Math.min(1, Math.max(0, Number.isFinite(settings.volume) ? settings.volume : .7));
    const bus = ctx.createGain();
    bus.gain.value = volume * .55;
    bus.connect(ctx.destination);
    const sources: AudioScheduledSourceNode[] = [];
    const nodes: AudioNode[] = [bus];
    let ended = false;
    const stop = () => {
      if (ended) return;
      ended = true;
      for (const source of sources) { try { source.stop(); } catch { /* Already ended. */ } }
      for (const node of nodes) { try { node.disconnect(); } catch { /* Already disconnected. */ } }
      if (stopPlaying === stop) stopPlaying = null;
    };
    stopPlaying = stop;
    const start = ctx.currentTime + .008;
    const resting = action === 'rest';
    const duration = resting ? .65 : kind === 'cat' ? .62 : .44;

    const vocal = (at: number, length: number, frequency: number, end: number, gain: number, type: OscillatorType) => {
      const osc = ctx.createOscillator();
      const envelope = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, at);
      osc.frequency.exponentialRampToValueAtTime(kind === 'cat' && !resting ? frequency * 1.43 : kind === 'capybara' ? frequency * 1.16 : frequency * .89, at + length * .27);
      osc.frequency.exponentialRampToValueAtTime(end, at + length);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(kind === 'cat' ? 1500 : kind === 'dog' ? 760 : 2400, at);
      filter.frequency.exponentialRampToValueAtTime(resting ? 500 : kind === 'cat' ? 600 : kind === 'dog' ? 290 : 1300, at + length);
      filter.Q.value = .9;
      envelope.gain.setValueAtTime(.0001, at);
      envelope.gain.exponentialRampToValueAtTime(gain, at + .025);
      envelope.gain.exponentialRampToValueAtTime(gain * .7, at + length * .42);
      envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
      osc.connect(filter); filter.connect(envelope); envelope.connect(bus);
      sources.push(osc); nodes.push(osc,filter,envelope);
      osc.start(at); osc.stop(at + length + .02);
      return osc;
    };

    const breath = (at: number, length: number, gain: number, frequency: number) => {
      const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / data.length);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass'; filter.frequency.value = frequency; filter.Q.value = .7;
      const envelope = ctx.createGain(); envelope.gain.value = gain;
      source.connect(filter); filter.connect(envelope); envelope.connect(bus);
      sources.push(source); nodes.push(source,filter,envelope);
      source.start(at); source.stop(at + length + .01);
      return source;
    };

    let last: AudioScheduledSourceNode;
    if (kind === 'snake') {
      // A rounded breath of filtered noise; no voice and no startling attack.
      last = breath(start, resting ? .25 : .46, resting ? .035 : .09, 2000);
    } else if (kind === 'capybara') {
      // Original soft, short chirps for this cartoon companion.
      last = vocal(start, .21, resting ? 650 : 950, resting ? 520 : 1120, .065, 'sine');
      if (!resting) last = vocal(start + .26, .19, 1100, 810, .055, 'sine');
    } else if (kind === 'rooster') {
      // Four gentle syllables suggest a crow; resting uses a quiet little cluck.
      if (resting) last = vocal(start, .18, 390, 230, .045, 'triangle');
      else {
        vocal(start, .1, 470, 510, .075, 'triangle');
        vocal(start + .13, .1, 580, 620, .08, 'triangle');
        vocal(start + .26, .12, 710, 760, .085, 'triangle');
        last = vocal(start + .41, .28, 610, 390, .075, 'triangle');
      }
    } else if (resting || (kind === 'cat' && action === 'pet')) {
      // Soft pulsed purr / sleepy snuffle, quieter than a greeting.
      last = vocal(start, duration, kind === 'cat' ? 90 : 110, kind === 'cat' ? 65 : 75, .06, 'triangle');
      const pulse = ctx.createOscillator();
      const depth = ctx.createGain();
      pulse.frequency.value = kind === 'cat' ? 27 : 9;
      depth.gain.value = volume * .12;
      pulse.connect(depth); depth.connect(bus.gain);
      sources.push(pulse); nodes.push(pulse,depth);
      pulse.start(start); pulse.stop(start + duration + .02);
    } else if (kind === 'cat') {
      // Two gently gliding harmonics give the meow an animal vowel contour.
      last = vocal(start, duration, 430, 300, .13, 'triangle');
      vocal(start, duration * .95, 860, 510, .03, 'sine');
    } else {
      // Two rounded woofs. A short noisy breath makes the attack less tonal.
      vocal(start, .17, 175, 95, .17, 'sawtooth');
      last = vocal(start + .23, .2, 155, 82, .15, 'sawtooth');
      breath(start, .12, .065, 550);
    }
    last.onended = stop;
    return stop;
  } catch {
    stopPetSound();
    return () => {};
  }
}
