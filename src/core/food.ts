import type { Profile } from './profile';
import { defaultRoom, needsForPet } from './pets';

/** Portions are consumable. Buying a food never adds a permanent owned item. */
export const PET_FOODS = [
  { id: 'food-croquetas', name: 'Cuenco de croquetas', price: 6, foodGain: 20, joyGain: 2, shape: 'bowl' },
  { id: 'food-pate', name: 'Comida especial', price: 10, foodGain: 35, joyGain: 4, shape: 'tin' },
  { id: 'food-galleta', name: 'Premio para mascotas', price: 4, foodGain: 10, joyGain: 6, shape: 'treat' },
] as const;
export type PetFood = (typeof PET_FOODS)[number];
export type PetFoodId = PetFood['id'];
export type PetPantry = Partial<Record<PetFoodId, number>>;
export const MAX_FOOD_PORTIONS = 99;

export function foodById(id: string): PetFood | undefined {
  return PET_FOODS.find(item => item.id === id);
}

export function foodCount(pantry: PetPantry | undefined, id: string): number {
  const food = foodById(id);
  const count = food ? pantry?.[food.id] : undefined;
  return typeof count === 'number' && Number.isFinite(count) ? Math.max(0, Math.min(MAX_FOOD_PORTIONS, Math.floor(count))) : 0;
}

export function sanitizePetPantry(raw: unknown): PetPantry {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const source = raw as Record<string, unknown>;
  const pantry: PetPantry = {};
  for (const food of PET_FOODS) {
    const count = source[food.id];
    if (typeof count === 'number' && Number.isFinite(count) && count > 0) {
      const safe = Math.min(MAX_FOOD_PORTIONS, Math.floor(count));
      if (safe > 0) pantry[food.id] = safe;
    }
  }
  return pantry;
}

export type FeedResult = { ok: true; profile: Profile; food: PetFood } | { ok: false; reason: 'empty' | 'full' | 'unknown' };

/** Consume and care in the same transaction, using the latest profile. */
export function feedPet(profile: Profile, id: string): FeedResult {
  const food = foodById(id);
  if (!food) return { ok: false, reason: 'unknown' };
  const count = foodCount(profile.petPantry, food.id);
  if (!count) return { ok: false, reason: 'empty' };
  const room = profile.petRoom ?? defaultRoom();
  const needs = needsForPet(room);
  if (needs.food >= 100) return { ok: false, reason: 'full' };
  const petPantry = { ...sanitizePetPantry(profile.petPantry), [food.id]: count - 1 };
  if (!petPantry[food.id]) delete petPantry[food.id];
  return {
    ok: true,
    food,
    profile: {
      ...profile,
      petPantry,
      petRoom: {
        ...room,
        care: Math.min(9999, room.care + 1),
        petNeeds: {
          ...room.petNeeds,
          [room.pet]: { ...needs, food: Math.min(100, needs.food + food.foodGain), joy: Math.min(100, needs.joy + food.joyGain) },
        },
      },
    },
  };
}
