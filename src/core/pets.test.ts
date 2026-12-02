import {describe, it, expect} from 'vitest';
import { defaultRoom, PETS, ACCESSORIES, FEATURED_PETS, petArtKind, canUsePet, sanitizePetRoom, needsForPet, careForPet, tickRoomCare, choosePet, renamePet } from './pets';
import { DEFAULT_NEEDS, CARE_TICK_MS, activeCareTick, caredNeeds, sanitizeNeeds, type CareAction } from './pet-care';
import {createProfile} from './profile';
import {sanitizeProfile} from './storage';
import {buy, shopItem, SHOP_CATEGORIES} from './shop';
const now = '2026-12-02T00:00:00Z';
const p = {...createProfile({name: 'Prueba', avatar: 'techy', age: 5}, 'p', now), bytes: 200};

describe('Mi rincón: inventario y migración', () => {
  it('compra una mascota una sola vez, sin crear archivos, y conserva el rincón anterior al cargar', () => {
    const item = shopItem('pet-perro')!;
    const first = buy(p, item, 'file', now);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.profile.bytes).toBe(120);
    expect(first.profile.files).toEqual(p.files);
    const again = buy(first.profile, item, 'other', now);
    if (!again.ok) throw Error('repeat');
    expect(again.profile.bytes).toBe(120);
    const petRoom = {...defaultRoom(), pet: 'pet-perro', name: 'Nube', board: [{id: 'a', text: 'A', x: .5, y: .6}]};
    expect(sanitizeProfile({...again.profile, petRoom})?.petRoom).toEqual(petRoom);
  });
  it('destaca cinco mascotas y preserva los diez IDs y dieciocho accesorios anteriores', () => {
    expect(FEATURED_PETS.map(pet => pet.id)).toEqual(['pet-gato', 'pet-perro', 'pet-capibara', 'pet-serpiente', 'pet-gallo']);
    expect(PETS.map(pet => pet.id)).toEqual(expect.arrayContaining(['pet-gato','pet-perro','pet-conejo','pet-panda','pet-dino','pet-robot','pet-unicornio','pet-tigre','pet-hamster','pet-pinguino']));
    expect(PETS).toHaveLength(13);
    expect(new Set(PETS.map(pet => pet.id)).size).toBe(13);
    expect(FEATURED_PETS.map(pet => petArtKind(pet.id))).toEqual(['cat','dog','capybara','snake','rooster']);
    expect(petArtKind('pet-panda')).toBeUndefined();
    expect(ACCESSORIES).toHaveLength(18);
    expect(canUsePet('pet-gato', [])).toBe(true);
    expect(canUsePet('pet-perro', [])).toBe(false);
    expect(canUsePet('pet-panda', ['pet-panda'])).toBe(true);
  });
  it.each(['pet-capibara','pet-serpiente','pet-gallo'])('compra, cuida y vuelve a cargar %s con nombre y accesorios', id => {
    const item = shopItem(id)!;
    expect(choosePet(defaultRoom(),id,[]).pet).toBe('pet-gato');
    const poor = buy({...p,bytes:item.price-1},item,'pet-file',now);
    expect(poor.ok).toBe(false);
    const bought = buy(p,item,'pet-file',now);
    if (!bought.ok) throw Error('La mascota no se pudo comprar');
    expect(bought.profile.bytes).toBe(p.bytes-item.price);
    expect(bought.profile.owned).toContain(id);
    expect(bought.profile.files).toEqual(p.files);
    const again = buy(bought.profile,item,'second-file',now);
    if (!again.ok) throw Error('La compra anterior no se conserva');
    expect(again.profile.bytes).toBe(bought.profile.bytes);
    const owned = [...bought.profile.owned,'acc-corona','acc-corazon','acc-futbol'];
    let room = choosePet({...defaultRoom(),equipped:{head:'acc-corona',body:'acc-corazon',toy:'acc-futbol'},board:[{id:'n',text:'Ñ',x:.4,y:.5}]},id,owned);
    room = careForPet(renamePet(room,'Nube Ñ'),'pet');
    const saved = room;
    room = choosePet(choosePet(room,'pet-gato',owned),id,owned);
    expect(room.name).toBe('Nube Ñ');
    expect(needsForPet(room)).toEqual(needsForPet(saved));
    expect(room.equipped).toEqual({head:'acc-corona',body:'acc-corazon',toy:'acc-futbol'});
    expect(sanitizeProfile({...bought.profile,owned,petRoom:room})?.petRoom).toEqual(room);
  });
  it('oculta stickers de la tienda sin eliminar compras anteriores', () => {
    expect(SHOP_CATEGORIES.some(category => category.id === 'sticker')).toBe(false);
    expect(sanitizeProfile({...p, owned: ['sticker-einhorn']})?.owned).toContain('sticker-einhorn');
  });
  it('migra sin modificar el pizarrón ni equipos comprados y conserva las mascotas anteriores', () => {
    const oldRoom = {...defaultRoom(), pet: 'pet-panda', name: 'Ñoño', care: 15, equipped: {head: 'acc-corona'}, board: [{id: 'a', text: 'Ñ', x: .5, y: .6}]};
    const loaded = sanitizePetRoom(oldRoom, ['pet-panda', 'acc-corona']);
    expect(loaded).toEqual(oldRoom);
    expect(needsForPet(loaded!)).toEqual(DEFAULT_NEEDS);
    expect(loaded?.petNeeds).toBeUndefined();
  });
  it('rechaza mascotas no compradas y depura necesidades, nombres, equipos y piezas dañadas', () => {
    const loaded = sanitizePetRoom({
      pet: 'pet-perro', name: '  Mi   mascota  ', care: Infinity, color: '#bad', equipped: {head: 'acc-futbol', toy: 'acc-futbol'},
      petNeeds: {'pet-perro': {food: 100}, 'pet-gato': {food: 999, clean: -5, energy: NaN, joy: 73.5}},
      petNames: {'pet-perro': 'No comprado', 'pet-gato': '  Nube  '},
      board: [{id: 'a', text: 'Ñandú', x: -9, y: Infinity}, {id: 'a', text: 'duplicado', x: 0, y: 0}, {text: 'sin id'}, {id: 'b', text: 'B', x: 9, y: .2, emoji: 'no-existe'}],
    }, ['acc-futbol']);
    expect(loaded?.pet).toBe('pet-gato');
    expect(loaded?.name).toBe('Mi mascota');
    expect(loaded?.care).toBe(0);
    expect(loaded?.color).toBe(defaultRoom().color);
    expect(loaded?.equipped).toEqual({toy: 'acc-futbol'});
    expect(loaded?.petNeeds).toEqual({'pet-gato': {food: 100, clean: 0, energy: 82, joy: 74}});
    expect(loaded?.petNames).toEqual({'pet-gato': 'Nube'});
    expect(loaded?.board).toEqual([{id: 'a', text: 'Ñandú', x: .05, y: .5}, {id: 'b', text: 'B', x: .95, y: .2}]);
    expect(sanitizePetRoom(null, [])).toBeUndefined();
    expect(sanitizePetRoom([], [])).toBeUndefined();
  });
  it('guarda las necesidades y los nombres por mascota sin afectar las piezas del pizarrón', () => {
    const board = [{id: 'n', text: 'Ñ', x: .2, y: .8}];
    let room = {...defaultRoom(), board};
    room = renamePet(room, 'Luna');
    room = careForPet(room, 'eat');
    const catNeeds = needsForPet(room);
    room = choosePet(room, 'pet-perro', ['pet-perro']);
    expect(needsForPet(room)).toEqual(DEFAULT_NEEDS);
    room = renamePet(room, 'Nube');
    room = careForPet(room, 'bath');
    room = choosePet(room, 'pet-gato', ['pet-perro']);
    expect(room.name).toBe('Luna');
    expect(needsForPet(room)).toEqual(catNeeds);
    expect(room.board).toBe(board);
    room = choosePet(room, 'pet-perro', ['pet-perro']);
    expect(room.name).toBe('Nube');
    expect(needsForPet(room).clean).toBe(100);
    expect(sanitizeProfile({...p, owned: ['pet-perro'], petRoom: room})?.petRoom).toEqual(room);
    expect(choosePet(room, 'pet-panda', ['pet-perro'])).toBe(room);
  });
});

describe('Cuidados tranquilos de la mascota', () => {
  it('cada acción tiene efectos propios, siempre limitados y sin modificar su entrada', () => {
    const original = {food: 70, clean: 70, energy: 70, joy: 70};
    expect(caredNeeds(original, 'eat')).toEqual({food: 94, clean: 68, energy: 70, joy: 74});
    expect(caredNeeds(original, 'play')).toEqual({food: 67, clean: 67, energy: 65, joy: 98});
    expect(caredNeeds(original, 'bath')).toEqual({food: 70, clean: 100, energy: 69, joy: 75});
    expect(caredNeeds(original, 'rest')).toEqual({food: 70, clean: 70, energy: 100, joy: 74});
    expect(caredNeeds(original, 'pet')).toEqual({food: 70, clean: 70, energy: 70, joy: 79});
    expect(original).toEqual({food: 70, clean: 70, energy: 70, joy: 70});
    for (const action of ['eat', 'play', 'bath', 'rest', 'pet'] as CareAction[]) {
      let needs = original;
      for (let i = 0; i < 150; i++) needs = caredNeeds(needs, action);
      expect(Object.values(needs).every(value => value >= 40 && value <= 100)).toBe(true);
    }
  });
  it('solo disminuye un punto por minuto de sesión activa, con un límite amable de 40', () => {
    expect(CARE_TICK_MS).toBe(60_000);
    expect(activeCareTick({...DEFAULT_NEEDS})).toEqual({food: 81, clean: 87, energy: 81, joy: 87});
    let room = defaultRoom();
    const board = room.board;
    for (let i = 0; i < 300; i++) room = tickRoomCare(room);
    expect(needsForPet(room)).toEqual({food: 40, clean: 40, energy: 40, joy: 40});
    expect(room.board).toBe(board);
    expect(room.care).toBe(0);
  });
  it('no descuenta necesidades al cargar, aunque haya pasado mucho tiempo o se cargue varias veces', () => {
    const saved = {...careForPet(defaultRoom(), 'play'), lastSeen: '2001-01-01T00:00:00Z'};
    const needs = needsForPet(saved);
    let loaded = sanitizePetRoom(saved, [])!;
    for (let i = 0; i < 100; i++) loaded = sanitizePetRoom(JSON.parse(JSON.stringify(loaded)), [])!;
    expect(needsForPet(loaded)).toEqual(needs);
    expect(loaded.care).toBe(1);
    expect('lastSeen' in loaded).toBe(false);
  });
  it('nunca comparte referencias mutables entre mascotas y limita los contadores', () => {
    const one = defaultRoom();
    const two = defaultRoom();
    one.board.push({id: 'x', text: 'X', x: .5, y: .5});
    one.equipped.toy = 'acc-futbol';
    expect(two.board).toEqual([]);
    expect(two.equipped).toEqual({});
    expect(careForPet({...one, care: 9999}, 'pet').care).toBe(9999);
    expect(sanitizeNeeds(undefined)).toEqual(DEFAULT_NEEDS);
    expect(sanitizeNeeds({food: Infinity, clean: '100', energy: -200, joy: 900})).toEqual({food: 82, clean: 88, energy: 0, joy: 100});
  });
});
