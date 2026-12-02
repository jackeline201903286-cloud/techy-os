import { describe, expect, it } from 'vitest';
import { createProfile, applyLevelResult, withAllOpen, type Profile } from './profile';
import { activityAccess, completed, MOUSE_STEPS, needsIntroduction, newlyOpenedSubjects, nextMouseStep, SUBJECTS, subjectAccess } from './learningPath';
import { moveDesktopIcon, normalizeDesktopOrder } from './desktopLayout';
import { sanitizeProfile, emptySave, exportSave, parseSaveFile } from './storage';
import { ROOM_COLOR_ITEMS } from './pets';

const base = (age = 5) => createProfile({name:'Niña',avatar:'techy',age},'p','2026-12-02');
const finish = (profile: Profile, id: string, app = 'maus') => applyLevelResult(profile, app, id, 1, '2026-12-02').profile;

describe('Seven folders and progressive access', () => {
  it('starts new profiles of every supported age with computing and the mouse', () => {
    for (const age of [4,5,8,12,13,30]) {
      const p = base(age);
      expect(needsIntroduction(p)).toBe(true);
      expect(p.features).toEqual([]);
      expect(SUBJECTS.filter(s => subjectAccess(p,s).open).map(s=>s.id)).toEqual(['area-computacion']);
      expect(activityAccess(p,'maus').open).toBe(true);
      expect(activityAccess(p,'typing').open).toBe(false);
      expect(nextMouseStep(p)?.id).toBe('taschenlampe');
    }
  });
  it('unlocks each subject with one star, leaving window controls independent', () => {
    let p = base();
    const expected: Record<string,string[]> = {taschenlampe:[],ballons:['area-espanol','area-sociales'],geschenke:['area-matematica'],fuettern:['area-arte','area-naturales'],weg:['area-logica'],farben:[],tauchgang:[],fenster:[]};
    for (const step of MOUSE_STEPS) {
      const next = finish(p,step.id);
      expect(newlyOpenedSubjects(p,next).map(s=>s.id)).toEqual(expected[step.id]);
      p = next;
    }
    expect(nextMouseStep(p)).toBeUndefined();
    expect(SUBJECTS.every(s=>subjectAccess(p,s).open)).toBe(true);
    expect(p.features).toEqual([]); // Feature grants belong to the original activity results.
  });
  it('blocks underlying applications and shortcuts until the same prerequisites are met', () => {
    const p = base();
    for (const id of ['lenguaje','writer','matematica','malkasten','pixelart','musica','programacion','extras','tastatur','typing','dateien','papierkorb','internet','browser','subir','descargas','naturales','sociales']) {
      expect(activityAccess(p,id).open,id).toBe(false);
      expect(activityAccess(p,id).reason,id).toContain('Mouse');
    }
    for(const id of ['rincon','laden','ruta','einstellungen']) expect(activityAccess(p,id).open).toBe(true);
    const clicked=finish(p,'ballons');
    expect(activityAccess(clicked,'typing').open).toBe(true);
    expect(activityAccess(clicked,'dateien').open).toBe(false);
    const dragged=finish(clicked,'fuettern');
    expect(activityAccess(dragged,'dateien').open).toBe(true);
    expect(activityAccess(dragged,'papierkorb').open).toBe(true);
    expect(activityAccess(dragged,'internet').open).toBe(false);
  });
  it('does not turn a failed attempt into an unlock or repeat the welcome', () => {
    const p=applyLevelResult(base(),'maus','ballons',0,'now').profile;
    expect(completed(p,'maus','ballons')).toBe(false);
    expect(activityAccess(p,'area-espanol').open).toBe(false);
    expect(needsIntroduction({...p,seen:['welcome']})).toBe(false);
  });
  it('preserves previous subject work and adult overrides without awarding stars', () => {
    const p=finish(base(),'first','lenguaje');
    expect(activityAccess(p,'area-espanol').open).toBe(true);
    expect(needsIntroduction(p)).toBe(false);
    expect(activityAccess(p,'area-logica').open).toBe(false);
    const open=withAllOpen(base(),true);
    expect(SUBJECTS.every(s=>subjectAccess(open,s).open)).toBe(true);
    expect(open.progress).toEqual({});
    expect(open.bytes).toBe(0);
  });
});

describe('Desktop arrangement and saved profiles', () => {
  it('reorders folders and tools safely and retains them exactly once', () => {
    const initial=normalizeDesktopOrder(undefined);
    const moved=moveDesktopIcon(initial,initial[4],initial[0]);
    expect(moved).toEqual([initial[4],...initial.filter(id=>id!==initial[4])]);
    expect(moveDesktopIcon(initial,'unknown',initial[0])).toEqual(initial);
    expect(normalizeDesktopOrder(['unknown',initial[3],initial[3],7])).toEqual([initial[3],...initial.filter(x=>x!==initial[3])]);
    expect(new Set(moved).size).toBe(12);
  });
  it('round-trips food, purchased room colors and desktop order along with old progress', () => {
    const p={...finish(base(),'ballons'),owned:['room-color-menta','acc-corona','pet-perro'],petPantry:{'food-croquetas':3},desktopOrder:normalizeDesktopOrder(['area-computacion'])};
    const file=exportSave({...emptySave(),profiles:[p]},new Date('2026-12-02'));
    const saved=parseSaveFile(file.text);
    expect(saved.ok).toBe(true);
    if(saved.ok) expect(saved.data.profiles[0]).toEqual(p);
  });
  it('migrates the active legacy room color without charging or providing free food', () => {
    const p=base();
    const {petPantry:_pantry,...legacy}=p;
    const mint=ROOM_COLOR_ITEMS.find(c=>c.id==='room-color-menta')!;
    const saved=sanitizeProfile({...legacy,bytes:72,petRoom:{pet:'pet-gato',name:'Michi',color:mint.color,equipped:{},board:[],care:0}})!;
    expect(saved.bytes).toBe(72);
    expect(saved.petPantry).toEqual({});
    expect(saved.petRoom?.color).toBe(mint.color);
    expect(saved.owned).toContain('room-color-menta');
  });
});
