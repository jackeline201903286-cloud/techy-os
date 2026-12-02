import type { EmojiName } from '../../core/emoji';

export type Tier = 1 | 2 | 3 | 4 | 5 | 6;
export const TIERS: readonly Tier[] = [1, 2, 3, 4, 5, 6];
export const MAX_TIER: Tier = 6;

/** Was jedes Spiel-Level bekommt. */
export interface LevelProps {
  tier: Tier;
  /** score: Bestwert, z. B. Anschläge pro Minute */
  onDone: (score?: number) => void;
  /** Report an actual incorrect action, never a neutral instruction. */
  onMistake?: () => void;
}

/** Ein Eintrag auf der Level-Karte. */
export interface MapLevel {
  id: string;
  title: string;
  /** Was man dabei lernt, z. B. „Doppelklick" */
  skill: string;
  icon: EmojiName;
  color: string;
}

/** One star per incorrect action; waiting and hints cost nothing. */
export function starsForMistakes(mistakes: number): 0 | 1 | 2 | 3 {
  const errors = Number.isFinite(mistakes) ? Math.max(0, Math.floor(mistakes)) : 3;
  return Math.max(0, 3 - errors) as 0 | 1 | 2 | 3;
}
export function starsForScore(correct: number, total: number): 0 | 1 | 2 | 3 {
  return total > 0 ? starsForMistakes(Math.max(0, total - correct)) : 0;
}
