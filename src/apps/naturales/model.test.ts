import { describe, expect, it } from 'vitest';
import { ACTIVITIES, ANIMALS, buildQuestions, defaultGarden, orderedOptions, plantSeed, sanitizeGarden, tendGarden } from './model';
import type { Tier } from '../shared/levelTypes';

describe('persistent classroom garden',()=>{
  it('sanitizes hostile or old data to four safe pots without arbitrary strings',()=>{
    expect(sanitizeGarden(null)).toBeUndefined();
    expect(sanitizeGarden({pots:'bad'})).toBeUndefined();
    expect(sanitizeGarden({pots:[{seed:'frijol',stage:99,moist:'true',light:true},{seed:'unknown'},null,{seed:'rabano',stage:NaN},'extra']})).toEqual({version:1,pots:[{seed:'frijol',stage:3,moist:false,light:true},null,null,{seed:'rabano',stage:0,moist:false,light:false}]});
  });
  it('needs moisture, lets roots germinate without sunlight, then requires light for leaves',()=>{
    let garden=plantSeed(defaultGarden(),0,'frijol');
    expect(tendGarden(garden,0,'observe').garden.pots[0]?.stage).toBe(0);
    garden=tendGarden(garden,0,'water').garden;
    garden=tendGarden(garden,0,'observe').garden;
    expect(garden.pots[0]).toMatchObject({stage:1,light:false,moist:false});
    garden=tendGarden(garden,0,'water').garden;
    garden=tendGarden(garden,0,'observe').garden;
    expect(garden.pots[0]?.stage).toBe(2);
    garden=tendGarden(garden,0,'water').garden;
    expect(tendGarden(garden,0,'observe').garden.pots[0]?.stage).toBe(2);
    garden=tendGarden(garden,0,'light').garden;
    garden=tendGarden(garden,0,'observe').garden;
    expect(garden.pots[0]?.stage).toBe(3);
    expect(tendGarden(garden,0,'observe').garden.pots[0]?.stage).toBe(3);
    expect(sanitizeGarden(JSON.parse(JSON.stringify(garden)))).toEqual(garden);
  });
  it('does not overwrite occupied plots and isolates care to the selected pot',()=>{
    const empty=defaultGarden();const planted=plantSeed(empty,1,'girasol');
    expect(empty.pots.every(p=>p===null)).toBe(true);
    expect(plantSeed(planted,1,'frijol')).toBe(planted);
    expect(plantSeed(planted,-1,'frijol')).toBe(planted);
    expect(tendGarden(planted,0,'water').garden).toBe(planted);
    const cared=tendGarden(planted,1,'water').garden;
    expect(cared.pots[1]?.moist).toBe(true);expect(planted.pots[1]?.moist).toBe(false);
    expect(tendGarden(cared,1,'clear').garden).toEqual(defaultGarden());
  });
});
describe('six natural science levels',()=>{
  it.each(ACTIVITIES.map(a=>[a.id]))('%s has six distinct answerable sets',activity=>{
    const sets=[1,2,3,4,5,6].map(tier=>buildQuestions(activity as typeof ACTIVITIES[number]['id'],tier as Tier));
    expect(new Set(sets.map(set=>JSON.stringify(set))).size).toBe(6);
    for(const set of sets){expect(set.length).toBeGreaterThanOrEqual(3);expect(new Set(set.map(q=>q.id)).size).toBe(set.length);for(const q of set){expect(q.options.filter(o=>o.id===q.answer)).toHaveLength(1);expect(new Set(q.options.map(o=>o.id)).size).toBe(q.options.length);expect(q.explanation.length).toBeGreaterThan(15);}}
  });
  it('keeps a stable answer when alternatives rotate between attempts',()=>{
    const q=buildQuestions('huesos',6)[2];
    const rotated=orderedOptions(q,1,3);
    expect(rotated.map(o=>o.id).sort()).toEqual(q.options.map(o=>o.id).sort());
    expect(rotated.some(o=>o.id===q.answer)).toBe(true);
  });
  it('does not confuse legs, shells or food sources with having a backbone',()=>{
    expect(ANIMALS.find(a=>a.id==='snake')).toMatchObject({vertebrate:true,diet:'carnivore'});
    expect(ANIMALS.find(a=>a.id==='snail')?.vertebrate).toBe(false);
    expect(ANIMALS.find(a=>a.id==='capibara')?.diet).toBe('herbivore');
    expect(ANIMALS.find(a=>a.id==='rooster')?.diet).toBe('omnivore');
    expect(ANIMALS.find(a=>a.id==='bear')?.diet).toBe('omnivore');
  });
});
