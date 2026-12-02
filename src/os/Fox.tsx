import { TechyMascot } from './TechyArt';

// Compatibility name retained so old profiles and every mascot location use Techy.
export type FoxMood = 'happy' | 'cheer' | 'wink';

export function Fox({ size = 96, mood = 'happy', className }: { size?: number; mood?: FoxMood; className?: string }) {
  return <TechyMascot size={size} mood={mood} className={`fox techy-face mood-${mood}${className ? ` ${className}` : ''}`} />;
}
