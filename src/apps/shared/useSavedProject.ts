import { useEffect } from 'react';
import { useLatest } from '../../core/hooks';
import type { Profile } from '../../core/profile';
import { useOs } from '../../os/osContext';

/** Keep small creative drafts in the same profile and exported backup as progress. */
export function useSavedProject<K extends 'pixelArt' | 'music' | 'story'>(field: K, value: NonNullable<Profile[K]>) {
  const { update } = useOs();
  const latest = useLatest({ value, update });
  useEffect(() => {
    const timer = window.setTimeout(() => latest.current.update(p => ({ ...p, [field]: latest.current.value })), 180);
    return () => window.clearTimeout(timer);
  }, [value, field, latest]);
  useEffect(() => () => latest.current.update(p => ({ ...p, [field]: latest.current.value })), [field, latest]);
}
