import type { EmojiName } from './emoji';
import { addFile, type FileContent } from './files';
import type { Profile } from './profile';
import { PETS, ACCESSORIES, ROOM_COLOR_ITEMS } from './pets';
import { PET_FOODS, foodById, foodCount, MAX_FOOD_PORTIONS, sanitizePetPantry } from './food';
import { RUNNER_SKINS, runnerSkin } from './runner';

/*
 * Der App-Laden: Hier geben Kinder ihre Bytes aus. Was sie holen, landet als
 * Datei im Ordner „Downloads“ – öffnen, verschieben und als Hintergrund
 * festlegen üben sie so ganz nebenbei.
 */

export type ShopKind = 'hintergrund' | 'zeiger' | 'sticker' | 'lied' | 'mascota' | 'accesorio' | 'comida' | 'color' | 'jugable';

export interface ShopItem {
  id: string;
  kind: ShopKind;
  name: string;
  price: number;
  icon: EmojiName;
  /** Dateiname ohne Endung */
  fileName: string;
  content: FileContent;
  text: string;
}

export const SHOP_CATEGORIES: { id: ShopKind; name: string; icon: EmojiName }[] = [
  { id: 'hintergrund', name: 'Fondos', icon: 'rainbow' },
  { id: 'zeiger', name: 'Cursores', icon: 'computer-mouse' },
  { id: 'mascota', name: 'Mascotas', icon: 'cat-face' },
  { id: 'comida', name: 'Comida', icon: 'cat-face' },
  { id: 'accesorio', name: 'Accesorios', icon: 'crown' },
  { id: 'color', name: 'Colores del rincón', icon: 'artist-palette' },
  { id: 'jugable', name: 'Dibujitos para jugar', icon: 'joystick' },
  { id: 'lied', name: 'Canciones', icon: 'musical-notes' },
];

const sticker = (id: string, name: string, emoji: EmojiName): ShopItem => ({
  id: `sticker-${id}`,
  kind: 'sticker',
  name,
  price: 30,
  icon: emoji,
  fileName: `Sticker ${name}`,
  content: { type: 'sticker', emoji },
  text: '¡Colócalo en tu escritorio!',
});

export const SHOP: ShopItem[] = [
  {
    id: 'hg-regenbogen',
    kind: 'hintergrund',
    name: 'País del arcoíris',
    price: 120,
    icon: 'rainbow',
    fileName: 'País del arcoíris',
    content: { type: 'hintergrund', wallpaper: 'regenbogen' },
    text: 'Un arcoíris sobre colinas de colores.',
  },
  {
    id: 'hg-polarlicht',
    kind: 'hintergrund',
    name: 'Aurora boreal',
    price: 150,
    icon: 'glowing-star',
    fileName: 'Aurora boreal',
    content: { type: 'hintergrund', wallpaper: 'polarlicht' },
    text: 'Luces verdes en el cielo nocturno.',
  },
  {
    id: 'hg-kirschbluete',
    kind: 'hintergrund',
    name: 'Flores de cerezo',
    price: 150,
    icon: 'blossom',
    fileName: 'Flores de cerezo',
    content: { type: 'hintergrund', wallpaper: 'kirschbluete' },
    text: 'Flores rosadas que flotan suavemente.',
  },
  {
    id: 'hg-pixel',
    kind: 'hintergrund',
    name: 'Mundo de píxeles',
    price: 200,
    icon: 'joystick',
    fileName: 'Mundo de píxeles',
    content: { type: 'hintergrund', wallpaper: 'pixel' },
    text: 'Un mundo de cuadritos de colores.',
  },
  {
    id: 'zeiger-orange',
    kind: 'zeiger',
    name: 'Naranja',
    price: 60,
    icon: 'fox',
    fileName: 'Naranja',
    content: { type: 'zeiger', cursor: 'orange' },
    text: 'Un cursor de color naranja.',
  },
  {
    id: 'zeiger-regenbogen',
    kind: 'zeiger',
    name: 'Arcoíris',
    price: 100,
    icon: 'rainbow',
    fileName: 'Cursor arcoíris',
    content: { type: 'zeiger', cursor: 'regenbogen' },
    text: 'Un cursor de muchos colores.',
  },
  {
    id: 'zeiger-lila',
    kind: 'zeiger',
    name: 'Morado galáctico',
    price: 60,
    icon: 'ringed-planet',
    fileName: 'Cursor galaxia',
    content: { type: 'zeiger', cursor: 'lila' },
    text: 'Morado como el espacio.',
  },
  {
    id: 'zeiger-gruen',
    kind: 'zeiger',
    name: 'Verde dino',
    price: 60,
    icon: 't-rex',
    fileName: 'Cursor dino',
    content: { type: 'zeiger', cursor: 'gruen' },
    text: 'Verde como un dinosaurio.',
  },
  {id:'hg-dinos',kind:'hintergrund',name:'Isla de dinosaurios',price:100,icon:'t-rex',fileName:'Isla de dinosaurios',content:{type:'hintergrund',wallpaper:'dinos'},text:'Explora una isla prehistórica.'},
  {id:'hg-galaxia',kind:'hintergrund',name:'Galaxia de colores',price:120,icon:'ringed-planet',fileName:'Galaxia de colores',content:{type:'hintergrund',wallpaper:'galaxia'},text:'Viaja entre estrellas y planetas.'},
  {id:'hg-bosque',kind:'hintergrund',name:'Bosque encantado',price:90,icon:'butterfly',fileName:'Bosque encantado',content:{type:'hintergrund',wallpaper:'bosque'},text:'Un jardín con animales y flores.'},
  {id:'hg-granja',kind:'hintergrund',name:'Granja feliz',price:80,icon:'tractor',fileName:'Granja feliz',content:{type:'hintergrund',wallpaper:'granja'},text:'Animales y campos verdes.'},
  {id:'hg-ocemar',kind:'hintergrund',name:'Océano mágico',price:85,icon:'tropical-fish',fileName:'Océano mágico',content:{type:'hintergrund',wallpaper:'ocemar'},text:'Peces, corales y burbujas.'},
  {id:'hg-nubes',kind:'hintergrund',name:'Entre las nubes',price:90,icon:'cloud',fileName:'Entre las nubes',content:{type:'hintergrund',wallpaper:'nubes'},text:'Nubes suaves y estrellas.'},
  {id:'hg-ciudad',kind:'hintergrund',name:'Ciudad de colores',price:100,icon:'house',fileName:'Ciudad de colores',content:{type:'hintergrund',wallpaper:'ciudad'},text:'Casitas y calles alegres.'},
  {id:'hg-dulceria',kind:'hintergrund',name:'Fiesta de dulces',price:100,icon:'cupcake',fileName:'Fiesta de dulces',content:{type:'hintergrund',wallpaper:'dulceria'},text:'Un mundo de helados y caramelos.'},
  {id:'hg-teclab',kind:'hintergrund',name:'Laboratorio Techy',price:120,icon:'robot',fileName:'Laboratorio Techy',content:{type:'hintergrund',wallpaper:'teclab'},text:'El mundo digital de Techy.'},
  {id:'hg-jardin',kind:'hintergrund',name:'Jardín de mariposas',price:85,icon:'butterfly',fileName:'Jardín de mariposas',content:{type:'hintergrund',wallpaper:'jardin'},text:'Flores y mariposas de colores.'},
  {id:'hg-luna',kind:'hintergrund',name:'Viaje a la Luna',price:110,icon:'crescent-moon',fileName:'Viaje a la Luna',content:{type:'hintergrund',wallpaper:'luna'},text:'Una aventura en el espacio.'},
  {id:'zeiger-celeste',kind:'zeiger',name:'Cielo azul',price:55,icon:'computer-mouse',fileName:'Cursor Cielo azul',content:{type:'zeiger',cursor:'celeste'},text:'¡Personaliza tu mouse!'},
  {id:'zeiger-rosa',kind:'zeiger',name:'Corazón rosa',price:65,icon:'computer-mouse',fileName:'Cursor Corazón rosa',content:{type:'zeiger',cursor:'rosa'},text:'¡Personaliza tu mouse!'},
  {id:'zeiger-dorado',kind:'zeiger',name:'Estrella dorada',price:75,icon:'computer-mouse',fileName:'Cursor Estrella dorada',content:{type:'zeiger',cursor:'dorado'},text:'¡Personaliza tu mouse!'},
  {id:'zeiger-menta',kind:'zeiger',name:'Menta',price:85,icon:'computer-mouse',fileName:'Cursor Menta',content:{type:'zeiger',cursor:'menta'},text:'¡Personaliza tu mouse!'},
  {id:'zeiger-rojo',kind:'zeiger',name:'Cohete rojo',price:55,icon:'computer-mouse',fileName:'Cursor Cohete rojo',content:{type:'zeiger',cursor:'rojo'},text:'¡Personaliza tu mouse!'},
  {id:'zeiger-oceano',kind:'zeiger',name:'Océano',price:65,icon:'computer-mouse',fileName:'Cursor Océano',content:{type:'zeiger',cursor:'oceano'},text:'¡Personaliza tu mouse!'},
  {id:'zeiger-noche',kind:'zeiger',name:'Luna violeta',price:75,icon:'computer-mouse',fileName:'Cursor Luna violeta',content:{type:'zeiger',cursor:'noche'},text:'¡Personaliza tu mouse!'},
  {id:'zeiger-techy',kind:'zeiger',name:'Techy',price:85,icon:'computer-mouse',fileName:'Cursor Techy',content:{type:'zeiger',cursor:'techy'},text:'¡Personaliza tu mouse!'},
  {id:'hg-cubos',kind:'hintergrund',name:'Aventura de cubos',price:140,icon:'gem-stone',fileName:'Aventura de cubos',content:{type:'hintergrund',wallpaper:'cubos'},text:'Construye un mundo de bloques.'},
  {id:'hg-pop',kind:'hintergrund',name:'Estrellas del pop',price:150,icon:'musical-notes',fileName:'Estrellas del pop',content:{type:'hintergrund',wallpaper:'pop'},text:'Un escenario de música y luces.'},
  {id:'hg-futbol',kind:'hintergrund',name:'Estadio de campeones',price:130,icon:'soccer-ball',fileName:'Estadio de campeones',content:{type:'hintergrund',wallpaper:'futbol'},text:'Juega en un campo de colores.'},
  {id:'hg-castillo',kind:'hintergrund',name:'Reino de cristal',price:150,icon:'crown',fileName:'Reino de cristal',content:{type:'hintergrund',wallpaper:'castillo'},text:'Un castillo de cuento y estrellas.'},
  {id:'hg-carrera',kind:'hintergrund',name:'Pista veloz',price:140,icon:'trophy',fileName:'Pista veloz',content:{type:'hintergrund',wallpaper:'carrera'},text:'Una pista con autos de colores.'},
  ...PETS.filter(p=>p.price>0).map((p):ShopItem=>({id:p.id,kind:'mascota',name:p.name,price:p.price,icon:p.emoji,fileName:p.name,content:{type:'sticker',emoji:p.emoji},text:'¡Un nuevo compañero para tu rincón!'})),
  ...ACCESSORIES.map((p):ShopItem=>({id:p.id,kind:'accesorio',name:p.name,price:p.price,icon:p.emoji,fileName:p.name,content:{type:'sticker',emoji:p.emoji},text:'Decora a tu mascota.'})),
  ...PET_FOODS.map((food):ShopItem=>({id:food.id,kind:'comida',name:food.name,price:food.price,icon:'cat-face',fileName:food.name,content:{type:'sticker',emoji:'cat-face'},text:`Una ración. Alimentación +${food.foodGain} · Alegría +${food.joyGain}.`})),
  ...ROOM_COLOR_ITEMS.filter(color=>color.price>0).map((color):ShopItem=>({id:color.id,kind:'color',name:color.name,price:color.price,icon:'artist-palette',fileName:color.name,content:{type:'sticker',emoji:'artist-palette'},text:'Un nuevo color para tu rincón. Compra una vez y úsalo cuando quieras.'})),
  ...RUNNER_SKINS.filter(skin=>skin.price>0).map((skin):ShopItem=>({id:skin.id,kind:'jugable',name:skin.name,price:skin.price,icon:'joystick',fileName:skin.name,content:{type:'sticker',emoji:'joystick'},text:'Un nuevo dibujo para Dino a la carrera, en Extras. Todos saltan igual.'})),
  sticker('einhorn', 'Unicornio', 'unicorn'),
  sticker('dino', 'Dino', 't-rex'),
  sticker('rakete', 'Cohete', 'rocket'),
  sticker('regenbogen', 'Arcoíris', 'rainbow'),
  sticker('krone', 'Corona', 'crown'),
  sticker('roboter', 'Robot', 'robot'),
  sticker('schmetterling', 'Mariposa', 'butterfly'),
  sticker('stern', 'Estrella', 'glowing-star'),
  sticker('gato', 'Gatito', 'cat-face'),
  sticker('perro', 'Perrito', 'dog-face'),
  sticker('panda', 'Panda', 'panda'),
  sticker('tigre', 'Tigre', 'tiger-face'),
  sticker('rana', 'Ranita', 'frog'),
  sticker('tortuga', 'Tortuga', 'turtle'),
  sticker('ballena', 'Ballena', 'spouting-whale'),
  sticker('pulpo', 'Pulpo', 'octopus'),
  sticker('abeja', 'Abeja', 'honeybee'),
  sticker('delfin', 'Delfín', 'dolphin'),
  sticker('luna', 'Luna', 'crescent-moon'),
  sticker('planeta', 'Planeta', 'ringed-planet'),
  sticker('corazon', 'Corazón', 'red-heart'),
  sticker('flor', 'Girasol', 'sunflower'),
  sticker('helado', 'Helado', 'soft-ice-cream'),
  sticker('fresa', 'Fresa', 'strawberry'),
  sticker('pelota', 'Pelota', 'soccer-ball'),
  sticker('trofeo', 'Trofeo', 'trophy'),
  sticker('diamante', 'Diamante', 'gem-stone'),
  sticker('arcoiris-dulce', 'Paleta', 'lollipop'),
  {
    id: 'lied-jakob',
    kind: 'lied',
    name: 'Fray Santiago',
    price: 40,
    icon: 'musical-notes',
    fileName: 'Fray Santiago',
    content: { type: 'musik', song: 'jakob' },
    text: 'Una canción para cantar.',
  },
  {
    id: 'lied-morgen',
    kind: 'lied',
    name: 'Estrellita',
    price: 40,
    icon: 'musical-notes',
    fileName: 'Estrellita',
    content: { type: 'musik', song: 'morgen' },
    text: 'Una melodía que puedes escuchar y cantar.',
  },
  {
    id: 'lied-geburtstag',
    kind: 'lied',
    name: 'Feliz cumpleaños',
    price: 60,
    icon: 'party-popper',
    fileName: 'Feliz cumpleaños',
    content: { type: 'musik', song: 'geburtstag' },
    text: 'Una melodía para celebrar.',
  },
];

export const SHOP_IDS = SHOP.filter(i => i.kind !== 'comida').map((i) => i.id);

export function shopItem(id: string): ShopItem | undefined {
  return SHOP.find((i) => i.id === id);
}

export type BuyResult = { ok: true; profile: Profile; fileId: string; again: boolean } | { ok: false; missing: number; reason?: 'pantry-full' | 'unknown' };

/**
 * Kaufen: Bytes abziehen, merken, dass es dem Kind gehört, Datei nach
 * „Downloads“ legen. Wer etwas schon besitzt, lädt es kostenlos noch einmal –
 * so wie in echten App-Läden.
 */
export function buy(profile: Profile, item: ShopItem, fileId: string, now: string): BuyResult {
  if(item.kind==='jugable') {
    const skin=runnerSkin(item.id);
    if(!skin)return {ok:false,missing:0,reason:'unknown'};
    const again=skin.price===0||profile.owned.includes(skin.id);
    if(!again&&profile.bytes<skin.price)return {ok:false,missing:skin.price-profile.bytes};
    return {ok:true,again,fileId,profile:again?profile:{...profile,bytes:profile.bytes-skin.price,owned:[...profile.owned,skin.id]}};
  }
  if (item.kind === 'comida') {
    const food = foodById(item.id);
    if (!food) return { ok: false, missing: 0, reason: 'unknown' };
    const count = foodCount(profile.petPantry, food.id);
    if (count >= MAX_FOOD_PORTIONS) return { ok: false, missing: 0, reason: 'pantry-full' };
    if (profile.bytes < food.price) return { ok: false, missing: food.price - profile.bytes };
    return { ok: true, again: false, fileId, profile: {
      ...profile, bytes: profile.bytes - food.price,
      petPantry: { ...sanitizePetPantry(profile.petPantry), [food.id]: count + 1 },
    } };
  }
  const again = profile.owned.includes(item.id);
  if (!again && profile.bytes < item.price) return { ok: false, missing: item.price - profile.bytes };
  if(item.kind==='mascota'||item.kind==='accesorio'||item.kind==='color') return {ok:true,again,fileId,profile:{...profile,bytes:again?profile.bytes:profile.bytes-item.price,owned:again?profile.owned:[...profile.owned,item.id]}};
  const added = addFile(profile.files, 'downloads', item.fileName, item.content, fileId, now);
  if (!added.ok) return { ok: false, missing: 0 };
  return {
    ok: true,
    again,
    fileId,
    profile: {
      ...profile,
      bytes: again ? profile.bytes : profile.bytes - item.price,
      owned: again ? profile.owned : [...profile.owned, item.id],
      files: added.files,
    },
  };
}

/** Freie Hintergründe plus alles, was gekauft wurde. */
export function ownsWallpaper(profile: Profile, wallpaper: string, shopOnly: boolean): boolean {
  return !shopOnly || profile.owned.includes(`hg-${wallpaper}`);
}
