import { describe, expect, it } from 'vitest';
import { applyLevelResult, createProfile, REPLAY_REWARD } from './profile';
import { defaultRoom } from './pets';
import { sanitizeProfile } from './storage';

const now = '2026-12-02T00:00:00Z';
describe('0.2.4: progreso nuevo junto a perfiles anteriores', () => {
  it('conserva compras, mascota, pizarrón y logros al guardar los nuevos retos', () => {
    const legacy = {
      ...createProfile({name:'Techy',age:5,avatar:'techy'},'existing-profile',now),
      bytes:240, bytesEarned:500,
      owned:['pet-perro','acc-corona','hg-cubos','sticker-einhorn'],
      progress:{maus:{ballons:{stars:3 as const,plays:4,completedTier:2 as const}},extras:{dulces:{stars:2 as const,plays:3,best:310}}},
      petRoom:{...defaultRoom(),pet:'pet-perro',name:'Nube',equipped:{head:'acc-corona'},board:[{id:'note',text:'TECHY',x:.3,y:.7}]},
    };
    let next = applyLevelResult(legacy,'matematica','contar',3,now,5).profile;
    next = applyLevelResult(next,'programacion','repetir',3,now,3).profile;
    next = applyLevelResult(next,'maus','practica-barra-desplazamiento',3,now,4).profile;
    const saved = sanitizeProfile(JSON.parse(JSON.stringify(next)))!;
    expect(saved.id).toBe(legacy.id);
    expect(saved.owned).toEqual(legacy.owned);
    expect(saved.files).toEqual(legacy.files);
    expect(saved.petRoom).toEqual(legacy.petRoom);
    expect(saved.progress.maus.ballons).toEqual(legacy.progress.maus.ballons);
    expect(saved.progress.extras).toEqual(legacy.progress.extras);
    expect(saved.progress.matematica.contar).toMatchObject({stars:3,plays:1,best:5});
    expect(saved.progress.programacion.repetir).toMatchObject({stars:3,plays:1,best:3});
    expect(saved.progress.maus['practica-barra-desplazamiento']).toMatchObject({stars:3,plays:1});
    expect(saved.bytes).toBe(legacy.bytes + 3 * 112);
  });
  it('repetir nunca quita las estrellas previas ni vuelve a pagar el primer premio', () => {
    const original = createProfile({name:'Prueba',age:5,avatar:'techy'},'repeat',now);
    for (const [app,level] of [['matematica','juntar'],['programacion','flechas'],['maus','practica-ordenar-paginas']]) {
      const won = applyLevelResult(original,app,level,3,now).profile;
      const replay = applyLevelResult(won,app,level,1,now);
      expect(replay.outcome.bytes).toBe(REPLAY_REWARD);
      expect(replay.profile.progress[app][level]).toMatchObject({stars:3,plays:2});
      expect(replay.profile.bytes).toBe(116);
    }
  });
});
