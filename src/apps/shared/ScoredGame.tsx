import { useRef, type ComponentType } from 'react';
import type { LevelProps, Tier } from './levelTypes';

/** A new keyed instance starts a fresh attempt. Protect against duplicate finish events. */
export function ScoredGame({ Game, tier, onDone }: { Game: ComponentType<LevelProps>; tier: Tier; onDone: (score: number | undefined, mistakes: number) => void }) {
  const mistakes = useRef(0);
  const finished = useRef(false);
  return <Game tier={tier} onMistake={() => { if (!finished.current) mistakes.current++; }} onDone={(score) => {
    if (finished.current) return;
    finished.current = true;
    onDone(score, mistakes.current);
  }} />;
}
