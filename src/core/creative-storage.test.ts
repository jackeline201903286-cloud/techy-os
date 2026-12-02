import { describe, expect, it } from 'vitest';
import { createProfile } from './profile';
import { defaultRoom, careForPet } from './pets';
import { defaultStudio } from '../apps/programacion/studio/model';
import { defaultStory } from '../apps/lenguaje/model';
import { techyPixels } from '../apps/pixelart/model';
import { sampleMusic } from '../apps/musica/model';
import { exportSave, parseSaveFile, sanitizeProfile, type SaveData } from './storage';

describe('0.3 creative projects and older profiles', () => {
  const base = () => createProfile({ name: 'Niña', avatar: 'fox', age: 5 }, 'child-1', '2026-12-02T00:00:00Z');
  it('preserves every creative draft and both pets in a backup round trip', () => {
    const p = { ...base(), owned: ['pet-perro', 'pet-panda', 'acc-corona'], studio: defaultStudio(), story: defaultStory(), pixelArt: { ...techyPixels(), grid: false }, music: { ...sampleMusic(), melody: [0, 2, 4, 7] }, petRoom: careForPet(defaultRoom(), 'eat') };
    const save: SaveData = { format: 'computerfuchs', version: 1, profiles: [p], lastProfileId: p.id };
    const file = exportSave(save, new Date('2026-12-02T00:00:00Z'));
    const parsed = parseSaveFile(file.text);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) throw new Error(parsed.reason);
    const q = parsed.data.profiles[0];
    expect(q.studio).toEqual(p.studio); expect(q.story).toEqual(p.story); expect(q.pixelArt).toEqual(p.pixelArt); expect(q.music).toEqual(p.music);
    expect(q.petRoom).toEqual(p.petRoom); expect(q.owned).toEqual(p.owned); expect(q.id).toBe(p.id);
  });
  it('does not require new fields or unlock window controls on old profiles', () => {
    const p = sanitizeProfile(base())!;
    expect(p.studio).toBeUndefined(); expect(p.story).toBeUndefined(); expect(p.pixelArt).toBeUndefined(); expect(p.music).toBeUndefined();
    expect(p.features).not.toContain('windowControls');
  });
  it('repairs damaged new fields without losing earlier progress or purchases', () => {
    const p = sanitizeProfile({ ...base(), bytes: 99, owned: ['pet-perro', 'pet-dino'], progress: { maus: { ballons: { stars: 3, plays: 2 } } }, studio: 'bad', story: null, pixelArt: { size: 1e9, pixels: ['url(evil)'] }, music: { tempo: -100, melody: Array(90).fill(100) } })!;
    expect(p.bytes).toBe(99); expect(p.progress.maus.ballons.stars).toBe(3); expect(p.owned).toContain('pet-dino');
    expect(p.studio).toBeUndefined(); expect(p.pixelArt?.pixels).toHaveLength(256); expect(p.music?.tempo).toBe(60); expect(p.music?.melody).toEqual([]);
  });
});
