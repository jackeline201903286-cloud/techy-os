import { describe, expect, it } from 'vitest';
import { createProfile } from './profile';
import { PET_FOODS, feedPet, foodCount, sanitizePetPantry, MAX_FOOD_PORTIONS } from './food';
import { buy, SHOP_IDS, shopItem } from './shop';
import { canUseRoomColor, defaultRoom, needsForPet, ROOM_COLOR_ITEMS, sanitizePetRoom } from './pets';
import { exportSave, parseSaveFile, emptySave, sanitizeProfile } from './storage';

const now = '2026-12-02T15:00:00Z';
const make = () => ({...createProfile({name:'Lucía',avatar:'techy',age:5},'food-test',now),bytes:100,bytesEarned:160});

describe('Despensa comprada con Bytes', () => {
  it('comienza sin raciones gratis y una compra añade solo una ración', () => {
    const before = make();
    expect(before.petPantry).toEqual({});
    const result = buy(before, shopItem('food-croquetas')!, 'unused', now);
    if (!result.ok) throw Error('compra');
    expect(result.profile.petPantry).toEqual({'food-croquetas':1});
    expect(result.profile.bytes).toBe(94);
    expect(result.profile.bytesEarned).toBe(160);
    expect(result.profile.owned).toEqual(before.owned);
    expect(result.profile.files).toBe(before.files);
    expect(before.bytes).toBe(100);
    expect(before.petPantry).toEqual({});
    expect(SHOP_IDS).not.toContain('food-croquetas');
  });
  it('cobra cada recompra y nunca permite saldo negativo al ejecutar compras seguidas', () => {
    const item = shopItem('food-croquetas')!;
    const first = buy({...make(),bytes:12},item,'a',now);
    if (!first.ok) throw Error('first');
    const second = buy(first.profile,item,'b',now);
    if (!second.ok) throw Error('second');
    expect(second.again).toBe(false);
    expect(second.profile.bytes).toBe(0);
    expect(foodCount(second.profile.petPantry,item.id)).toBe(2);
    expect(buy(second.profile,item,'c',now)).toEqual({ok:false,missing:6});
  });
  it('respeta la capacidad de la despensa y no cobra cuando está llena', () => {
    const p = {...make(),petPantry:{'food-pate':MAX_FOOD_PORTIONS}};
    expect(buy(p,shopItem('food-pate')!,'x',now)).toEqual({ok:false,missing:0,reason:'pantry-full'});
    expect(p.bytes).toBe(100);
  });
  it('consume una ración y aumenta solo las necesidades de la mascota elegida', () => {
    const room = {...defaultRoom(),pet:'pet-perro',name:'Nube',board:[{id:'n',text:'Ñ',x:.3,y:.4}],petNeeds:{'pet-gato':{food:40,clean:60,energy:80,joy:50},'pet-perro':{food:40,clean:60,energy:80,joy:50}}};
    const p = {...make(),owned:['pet-perro','acc-corona'],petRoom:room,petPantry:{'food-pate':1}};
    const result = feedPet(p,'food-pate');
    if (!result.ok) throw Error('feed');
    expect(result.profile.petPantry).toEqual({});
    expect(result.profile.petRoom?.petNeeds?.['pet-perro']).toEqual({food:75,clean:60,energy:80,joy:54});
    expect(result.profile.petRoom?.petNeeds?.['pet-gato']).toEqual(room.petNeeds['pet-gato']);
    expect(result.profile.petRoom?.board).toBe(room.board);
    expect(result.profile.petRoom?.care).toBe(1);
    expect(result.profile.bytes).toBe(p.bytes);
    expect(p.petPantry).toEqual({'food-pate':1});
    expect(feedPet(result.profile,'food-pate')).toEqual({ok:false,reason:'empty'});
  });
  it('no consume comida si está satisfecho y limita las barras a100', () => {
    const p = {...make(),petPantry:{'food-galleta':2},petRoom:{...defaultRoom(),petNeeds:{'pet-gato':{food:98,clean:80,energy:80,joy:99}}}};
    const result = feedPet(p,'food-galleta');
    if (!result.ok) throw Error('feed');
    expect(needsForPet(result.profile.petRoom!).food).toBe(100);
    expect(needsForPet(result.profile.petRoom!).joy).toBe(100);
    expect(result.profile.petPantry).toEqual({'food-galleta':1});
    expect(feedPet(result.profile,'food-galleta')).toEqual({ok:false,reason:'full'});
    expect(feedPet(result.profile,'food-no-existe')).toEqual({ok:false,reason:'unknown'});
  });
  it('depura cantidades y claves inválidas al importar', () => {
    expect(sanitizePetPantry({'food-croquetas':4.8,'food-pate':400,'food-galleta':-2,'hack':999})).toEqual({'food-croquetas':4,'food-pate':99});
    expect(sanitizePetPantry({'food-croquetas':NaN,'food-pate':Infinity,'food-galleta':'20'})).toEqual({});
    for (const raw of [null,undefined,[],12,'food']) expect(sanitizePetPantry(raw)).toEqual({});
  });
  it('guarda, exporta e importa raciones restantes sin alterar el saldo ni el inventario', () => {
    let p = make();
    for (const food of PET_FOODS) {
      const result = buy(p,shopItem(food.id)!,'unused',now);
      if (!result.ok) throw Error('buy');
      p = result.profile;
    }
    const save = {...emptySave(),profiles:[p],lastProfileId:p.id};
    const parsed = parseSaveFile(exportSave(save,new Date(now)).text);
    if (!parsed.ok) throw Error('load');
    expect(parsed.data.profiles[0]).toEqual(p);
  });
});

describe('Colores permanentes del rincón', () => {
  it('permite el color base, exige comprar los demás y solo cobra una vez', () => {
    for (const color of ROOM_COLOR_ITEMS) expect(canUseRoomColor(color.color,[])).toBe(color.price === 0);
    const color = ROOM_COLOR_ITEMS[1];
    const before = make();
    const first = buy(before,shopItem(color.id)!,'a',now);
    if (!first.ok) throw Error('color');
    expect(first.profile.bytes).toBe(80);
    expect(canUseRoomColor(color.color,first.profile.owned)).toBe(true);
    expect(first.profile.files).toBe(before.files);
    const second = buy({...first.profile,bytes:0},shopItem(color.id)!,'b',now);
    if (!second.ok) throw Error('repeat');
    expect(second.profile.bytes).toBe(0);
    expect(second.profile.owned.filter(id=>id === color.id)).toHaveLength(1);
    expect(sanitizePetRoom({...defaultRoom(),color:color.color},[])?.color).toBe(ROOM_COLOR_ITEMS[0].color);
    expect(sanitizePetRoom({...defaultRoom(),color:color.color},[color.id])?.color).toBe(color.color);
  });
  it('migra solo el color que ya usaba un perfil antiguo y conserva compras anteriores', () => {
    const old = {...make(),petPantry:undefined,owned:['pet-perro','acc-corona','sticker-einhorn'],petRoom:{...defaultRoom(),color:ROOM_COLOR_ITEMS[3].color}};
    const loaded = sanitizeProfile(old)!;
    expect(loaded.owned).toEqual([...old.owned,ROOM_COLOR_ITEMS[3].id]);
    expect(loaded.petRoom?.color).toBe(old.petRoom.color);
    expect(loaded.petPantry).toEqual({});
    expect(loaded.bytes).toBe(old.bytes);
    expect(sanitizeProfile(loaded)).toEqual(loaded);
    expect(sanitizeProfile({...old,petPantry:{}})?.owned).toEqual(old.owned);
  });
});
