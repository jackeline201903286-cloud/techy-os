import type { Profile } from '../../core/profile';
import { MAX_TIER, TIERS, type Tier } from '../shared/levelTypes';
export function practiceLevelId(id: string, tier: Tier): string { return tier === 1 ? id : `${id}-nivel-${tier}`; }
export function practiceTierOpen(profile: Profile, appId: string, id: string, tier: Tier): boolean {
  const progress = profile.progress[appId] ?? {};
  return !!profile.allOpen || tier === 1 || (progress[practiceLevelId(id,tier)]?.stars ?? 0) > 0 || (progress[practiceLevelId(id,(tier-1) as Tier)]?.stars ?? 0) > 0;
}
export function suggestedPracticeTier(profile: Profile, appId: string, id: string): Tier {
  return TIERS.find(t => practiceTierOpen(profile,appId,id,t) && !(profile.progress[appId]?.[practiceLevelId(id,t)]?.stars)) ?? MAX_TIER;
}
