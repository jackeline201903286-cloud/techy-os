import { EMOJI, type EmojiName } from './emoji';
import { activeCareTick, caredNeeds, sanitizeNeeds, type CareAction, type PetNeeds } from './pet-care';
export type PetKind = 'cat' | 'dog' | 'capybara' | 'snake' | 'rooster';
export type PetItem = { id: string; name: string; emoji: EmojiName; price: number; slot?: 'head' | 'body' | 'toy'; symbol?: string };
export const PETS: readonly PetItem[] = [
 {id:'pet-gato',name:'Michi',emoji:'cat-face',price:0},
 {id:'pet-perro',name:'Cachorro',emoji:'dog-face',price:80},
 {id:'pet-conejo',name:'Conejito',emoji:'rabbit-face',price:80},
 {id:'pet-panda',name:'Panda',emoji:'panda',price:100},
 {id:'pet-dino',name:'Dino',emoji:'t-rex',price:120},
 {id:'pet-robot',name:'Robotito',emoji:'robot',price:120},
 {id:'pet-unicornio',name:'Unicornio',emoji:'unicorn',price:140},
 {id:'pet-tigre',name:'Tigrito',emoji:'tiger-face',price:100},
 {id:'pet-hamster',name:'Hámster',emoji:'hamster',price:90},
 {id:'pet-pinguino',name:'Pingüino',emoji:'penguin',price:100},
 {id:'pet-capibara',name:'Capibara',emoji:'red-heart',price:120},
 {id:'pet-serpiente',name:'Serpiente',emoji:'red-heart',price:100},
 {id:'pet-gallo',name:'Gallo',emoji:'red-heart',price:90},
];
export const ACCESSORIES: readonly PetItem[] = [
 {id:'acc-corona',name:'Corona de cuento',emoji:'crown',price:45,slot:'head'},
 {id:'acc-estrella',name:'Diadema estelar',emoji:'glowing-star',price:40,slot:'head'},
 {id:'acc-arcoiris',name:'Collar arcoíris',emoji:'rainbow',price:45,slot:'body'},
 {id:'acc-corazon',name:'Medalla corazón',emoji:'red-heart',price:30,slot:'body'},
 {id:'acc-futbol',name:'Balón de campeón',emoji:'soccer-ball',price:35,slot:'toy'},
 {id:'acc-trofeo',name:'Trofeo dorado',emoji:'trophy',price:55,slot:'toy'},
 {id:'acc-microfono',name:'Micrófono de estrella',emoji:'musical-notes',price:60,slot:'toy',symbol:'🎤'},
 {id:'acc-pop',name:'Lazo de estrella pop',emoji:'sparkles',price:55,slot:'head',symbol:'🎀'},
 {id:'acc-cubos',name:'Cubo de aventura',emoji:'gem-stone',price:45,slot:'toy',symbol:'🧊'},
 {id:'acc-autos',name:'Auto de carreras',emoji:'joystick',price:50,slot:'toy',symbol:'🏎️'},
 {id:'acc-casco',name:'Casco veloz',emoji:'shield',price:50,slot:'head',symbol:'🧢'},
 {id:'acc-gema',name:'Collar de cristal',emoji:'gem-stone',price:45,slot:'body'},
 {id:'acc-luna',name:'Luna mágica',emoji:'crescent-moon',price:40,slot:'head'},
 {id:'acc-robot',name:'Rayo brillante',emoji:'high-voltage',price:40,slot:'body'},
 {id:'acc-cohete',name:'Cohete de juguete',emoji:'rocket',price:50,slot:'toy'},
 {id:'acc-flor',name:'Flor de jardín',emoji:'hibiscus',price:30,slot:'head'},
 {id:'acc-oso',name:'Osito de peluche',emoji:'teddy-bear',price:35,slot:'toy'},
 {id:'acc-helado',name:'Helado de juguete',emoji:'soft-ice-cream',price:30,slot:'toy'},
];
export const ROOM_STICKERS: readonly EmojiName[]=['star','red-heart','rainbow','butterfly','sunflower','rocket','soccer-ball','glowing-star','teddy-bear','gem-stone','musical-notes','t-rex','cat-face','dog-face','crown','ringed-planet','strawberry'];
export type BoardPiece = {id:string; text:string; x:number; y:number; emoji?:EmojiName};
export type PetRoom = {pet:string; name:string; color:string; equipped:Partial<Record<'head'|'body'|'toy',string>>; board:BoardPiece[]; care:number; petNeeds?: Record<string,PetNeeds>; petNames?: Record<string,string>};
export const ROOM_COLORS=['#ffe3f0','#e2f1ff','#ddf5e5','#fff0bc','#e7dfff'] as const;
export const ROOM_COLOR_ITEMS = [
 { id:'room-color-rosa', name:'Rosa suave', color:ROOM_COLORS[0], price:0 },
 { id:'room-color-cielo', name:'Cielo azul', color:ROOM_COLORS[1], price:20 },
 { id:'room-color-menta', name:'Jardín de menta', color:ROOM_COLORS[2], price:20 },
 { id:'room-color-sol', name:'Rayo de sol', color:ROOM_COLORS[3], price:25 },
 { id:'room-color-lavanda', name:'Nube lavanda', color:ROOM_COLORS[4], price:25 },
] as const;
export function canUseRoomColor(color: string, owned: readonly string[]): boolean {
 return ROOM_COLOR_ITEMS.some(item => item.color === color && (item.price === 0 || owned.includes(item.id)));
}
/** Called only for pre-economy profiles: keep the color that was already in use. */
export function migrateLegacyRoomColorOwnership(rawRoom: unknown, owned: readonly string[]): string[] {
 const color = rawRoom && typeof rawRoom === 'object' && !Array.isArray(rawRoom) ? (rawRoom as Record<string, unknown>).color : undefined;
 const item = ROOM_COLOR_ITEMS.find(value => value.color === color && value.price > 0);
 return item && !owned.includes(item.id) ? [...owned, item.id] : [...owned];
}
export function defaultRoom():PetRoom{return {pet:'pet-gato',name:'Michi',color:ROOM_COLORS[0],equipped:{},board:[],care:0};}
export function canUsePet(id:string,owned:readonly string[]):boolean{return PETS.some(p=>p.id===id&&(p.price===0||owned.includes(id)));}

const PET_ART_KINDS: Readonly<Record<string, PetKind>> = {
  'pet-gato': 'cat', 'pet-perro': 'dog', 'pet-capibara': 'capybara',
  'pet-serpiente': 'snake', 'pet-gallo': 'rooster',
};
/** The same species is used by the shop, room, animation and animal sound. */
export function petArtKind(id: string): PetKind | undefined { return PET_ART_KINDS[id]; }
/** Five vector companions are offered to new learners. All old purchases remain usable. */
export const FEATURED_PETS = PETS.filter(pet => !!petArtKind(pet.id));
export function isFeaturedPet(id: string): boolean { return FEATURED_PETS.some(pet => pet.id === id); }
export function needsForPet(room: PetRoom): PetNeeds { return sanitizeNeeds(room.petNeeds?.[room.pet]); }
export function careForPet(room: PetRoom, action: CareAction): PetRoom {
  return {...room,care:Math.min(9999,room.care+1),petNeeds:{...room.petNeeds,[room.pet]:caredNeeds(needsForPet(room),action)}};
}
export function tickRoomCare(room: PetRoom): PetRoom {
  return {...room,petNeeds:{...room.petNeeds,[room.pet]:activeCareTick(needsForPet(room))}};
}
export function choosePet(room: PetRoom, pet: string, owned: readonly string[]): PetRoom {
  if (!canUsePet(pet,owned) || pet === room.pet) return room;
  const previousName = room.name.trim() || PETS.find(item=>item.id===room.pet)?.name || 'Michi';
  const names = {...room.petNames,[room.pet]:previousName};
  return {...room,pet,name:names[pet] || PETS.find(item=>item.id===pet)!.name,petNames:names};
}
export function renamePet(room: PetRoom, name: string): PetRoom {
  const clean = name.slice(0,16);
  return {...room,name:clean,petNames:{...room.petNames,[room.pet]:clean}};
}

const record = (value: unknown): value is Record<string,unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const emojiSet = new Set<string>(EMOJI);
const finite = (value: unknown, fallback: number, minimum: number, maximum: number) => typeof value === 'number' && Number.isFinite(value) ? Math.max(minimum,Math.min(maximum,value)) : fallback;
/** Accepts both old rooms and the new per-companion care state; never changes ownership. */
export function sanitizePetRoom(raw: unknown, owned: readonly string[]): PetRoom | undefined {
  if (!record(raw)) return undefined;
  const base=defaultRoom();
  const room:PetRoom={...base,
    pet:typeof raw.pet==='string' && canUsePet(raw.pet,owned) ? raw.pet : base.pet,
    name:typeof raw.name==='string' ? raw.name.replace(/\s+/g,' ').trim().slice(0,16) || base.name : base.name,
    color:typeof raw.color==='string' && canUseRoomColor(raw.color, owned) ? raw.color : base.color,
    care:Math.round(finite(raw.care,0,0,9999)),
  };
  const equipment=record(raw.equipped)?raw.equipped:{};
  for(const slot of ['head','body','toy'] as const){
    const id=equipment[slot];
    if(typeof id==='string' && owned.includes(id) && ACCESSORIES.some(a=>a.id===id&&a.slot===slot)) room.equipped[slot]=id;
  }
  const ids=new Set<string>();
  if(Array.isArray(raw.board)) for(const piece of raw.board.slice(0,40)){
    if(!record(piece)||typeof piece.id!=='string'||!piece.id||piece.id.length>64||ids.has(piece.id)||typeof piece.text!=='string')continue;
    ids.add(piece.id);
    room.board.push({id:piece.id,text:piece.text.slice(0,12),x:finite(piece.x,.5,.05,.95),y:finite(piece.y,.5,.05,.95),...(typeof piece.emoji==='string'&&emojiSet.has(piece.emoji)?{emoji:piece.emoji as EmojiName}:{})});
  }
  if(record(raw.petNeeds)) {
    const needs:Record<string,PetNeeds>={};
    for(const pet of PETS) if(canUsePet(pet.id,owned) && record(raw.petNeeds[pet.id])) needs[pet.id]=sanitizeNeeds(raw.petNeeds[pet.id]);
    if(Object.keys(needs).length)room.petNeeds=needs;
  }
  if(record(raw.petNames)) {
    const names:Record<string,string>={};
    for(const pet of PETS){const value=raw.petNames[pet.id];if(canUsePet(pet.id,owned)&&typeof value==='string'&&value.trim()) names[pet.id]=value.replace(/\s+/g,' ').trim().slice(0,16);}
    if(Object.keys(names).length)room.petNames=names;
  }
  return room;
}
