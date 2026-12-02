import { describe, expect, it } from 'vitest';
import { applyLevelResult, createProfile, REPLAY_REWARD } from './profile';
import { sanitizeProfile } from './storage';
import { SHOP, buy } from './shop';
import { starsForMistakes } from '../apps/shared/levelTypes';

const now = '2026-12-02T05:00:00Z';
const p = createProfile({name:'Prueba',avatar:'techy',age:5},'profile',now);

describe('Techy OS 0.2.2', () => {
  it('separa las estrellas de la dificultad', () => {
    expect([0,1,2,3,4].map(starsForMistakes)).toEqual([3,2,1,0,0]);
    const r = applyLevelResult(p,'maus','ballons',3,now,undefined,1);
    expect(r.profile.progress.maus.ballons).toMatchObject({stars:3,completedTier:1});
    const repeat = applyLevelResult(r.profile,'maus','ballons',1,now,undefined,2);
    expect(repeat.profile.progress.maus.ballons).toMatchObject({stars:3,completedTier:2});
    expect(repeat.outcome.bytes).toBe(REPLAY_REWARD);
    expect(sanitizeProfile(repeat.profile)?.progress.maus.ballons.completedTier).toBe(2);
  });
  it('conserva la dificultad desbloqueada de un perfil anterior', () => {
    const old = applyLevelResult(p,'maus','ballons',2,now).profile;
    const next = applyLevelResult(old,'maus','ballons',3,now,undefined,1).profile;
    expect(next.progress.maus.ballons.completedTier).toBe(2);
  });
  it('compra y conserva cada producto de la tienda', () => {
    expect(SHOP.some(item => item.kind === 'mascota')).toBe(true);
    expect(SHOP.some(item => item.kind === 'accesorio')).toBe(true);
    expect(new Set(SHOP.map(item=>item.id)).size).toBe(SHOP.length);
    for (const item of SHOP) {
      const result=buy({...p,bytes:1000},item,'f-test',now);
      expect(result.ok).toBe(true);
      if (!result.ok) throw new Error(item.id);
      expect(result.profile.bytes).toBe(1000-item.price);
      if (item.kind === 'mascota' || item.kind === 'accesorio' || item.kind === 'color' || item.kind === 'comida' || item.kind === 'jugable') {
        expect(result.profile.files).toEqual(p.files);
      } else {
        expect(result.profile.files.some(file=>file.id==='f-test'&&file.parent==='downloads')).toBe(true);
      }
      if (item.kind === 'comida') expect(sanitizeProfile(result.profile)?.petPantry).toHaveProperty(item.id,1);
      else expect(sanitizeProfile(result.profile)?.owned).toContain(item.id);
      expect(result.profile.bytesEarned).toBe(p.bytesEarned);
    }
  });
});
