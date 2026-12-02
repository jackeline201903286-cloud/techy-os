export type PetNeeds = { food: number; clean: number; energy: number; joy: number };
export type CareAction = 'eat' | 'play' | 'bath' | 'rest' | 'pet';
export const PET_NEED_KEYS = ['food', 'clean', 'energy', 'joy'] as const;
export const CARE_TICK_MS = 60_000;
export const CARE_ANIMATION_MS = 1800;
export const DEFAULT_NEEDS: Readonly<PetNeeds> = { food: 82, clean: 88, energy: 82, joy: 88 };
export const CARE_MESSAGES: Record<CareAction, string> = {
  eat: '¡Qué rica merienda! Gracias por darme de comer.',
  play: '¡Salto, salto! Me encanta jugar contigo.',
  bath: '¡Burbujas! Ya estoy limpio y fresquito.',
  rest: 'Un pequeño descanso… ¡Ahora tengo más energía!',
  pet: '¡Gracias por tu cariño!',
};

export function sanitizeNeeds(raw: unknown): PetNeeds {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
  return Object.fromEntries(PET_NEED_KEYS.map(key => {
    const value = source[key];
    return [key, typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : DEFAULT_NEEDS[key]];
  })) as PetNeeds;
}

/** No timestamp is stored: closed, hidden or unfocused time cannot cause deterioration. */
export function activeCareTick(needs: PetNeeds): PetNeeds {
  const safe = sanitizeNeeds(needs);
  return {
    food: Math.max(40, safe.food - 1),
    clean: Math.max(40, safe.clean - 1),
    energy: Math.max(40, safe.energy - 1),
    joy: Math.max(40, safe.joy - 1),
  };
}

export function caredNeeds(needs: PetNeeds, action: CareAction): PetNeeds {
  const delta: Record<CareAction, PetNeeds> = {
    eat: { food: 24, clean: -2, energy: 0, joy: 4 },
    play: { food: -3, clean: -3, energy: -5, joy: 28 },
    bath: { food: 0, clean: 32, energy: -1, joy: 5 },
    rest: { food: 0, clean: 0, energy: 30, joy: 4 },
    pet: { food: 0, clean: 0, energy: 0, joy: 9 },
  };
  const safe = sanitizeNeeds(needs);
  return Object.fromEntries(PET_NEED_KEYS.map(key => [key, Math.max(40, Math.min(100, safe[key] + delta[action][key]))])) as PetNeeds;
}

export function careSuggestion(needs: PetNeeds): string {
  if (needs.food < 58) return '¿Compartimos una merienda?';
  if (needs.energy < 58) return 'Me vendría bien un pequeño descanso.';
  if (needs.clean < 58) return '¿Hacemos burbujas en el baño?';
  if (needs.joy < 64) return '¡Tengo ganas de jugar contigo!';
  return '¡Estoy contento de verte!';
}
