import type { EmojiName } from './emoji';

export interface AvatarDef {
  id: string;
  emoji: EmojiName;
  name: string;
  /** Hintergrundfarbe hinter dem Tier. */
  bg: string;
}

export const AVATARS = [
  { id: 'techy', emoji: 'robot', name: 'Techy', bg: '#d8f5f4' },
  { id: 'fox', emoji: 'fox', name: 'Zorro', bg: '#ffd9bf' },
  { id: 'cat', emoji: 'cat-face', name: 'Gato', bg: '#ffe9a8' },
  { id: 'dog', emoji: 'dog-face', name: 'Perro', bg: '#eedcc8' },
  { id: 'panda', emoji: 'panda', name: 'Panda', bg: '#dfe7f2' },
  { id: 'frog', emoji: 'frog', name: 'Rana', bg: '#cdf3d5' },
  { id: 'owl', emoji: 'owl', name: 'Búho', bg: '#ecdcc8' },
  { id: 'rabbit', emoji: 'rabbit-face', name: 'Conejo', bg: '#ffd9e8' },
  { id: 'unicorn', emoji: 'unicorn', name: 'Unicornio', bg: '#eadcff' },
  { id: 'lion', emoji: 'lion', name: 'León', bg: '#ffe2a3' },
  { id: 'koala', emoji: 'koala', name: 'Koala', bg: '#dde3ea' },
  { id: 'trex', emoji: 't-rex', name: 'Dino', bg: '#d3f0c2' },
  { id: 'robot', emoji: 'robot', name: 'Robot', bg: '#d6e9ff' },
  { id: 'tiger', emoji: 'tiger-face', name: 'Tigre', bg: '#ffdcb8' },
  { id: 'penguin', emoji: 'penguin', name: 'Pingüino', bg: '#d9ecf7' },
  { id: 'hamster', emoji: 'hamster', name: 'Hamster', bg: '#f8e1c8' },
  { id: 'monkey', emoji: 'monkey-face', name: 'Mono', bg: '#ecd6c0' },
] as const satisfies readonly AvatarDef[];

export type AvatarId = (typeof AVATARS)[number]['id'];

export function avatarById(id: string): AvatarDef {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
}

/** `shop`: gibt es nur im App-Laden. */
export const WALLPAPERS = [
  { id: 'wiese', name: 'Pradera soleada', shop: false },
  { id: 'nacht', name: 'Noche estrellada', shop: false },
  { id: 'meer', name: 'Bajo el mar', shop: false },
  { id: 'weltall', name: 'Espacio', shop: false },
  { id: 'berge', name: 'Atardecer', shop: false },
  { id: 'bonbon', name: 'Dulces', shop: false },
  { id: 'regenbogen', name: 'País del arcoíris', shop: true },
  { id: 'polarlicht', name: 'Aurora boreal', shop: true },
  { id: 'kirschbluete', name: 'Flores de cerezo', shop: true },
  { id: 'pixel', name: 'Mundo de píxeles', shop: true },
  { id: 'dinos', name: 'Isla de dinosaurios', shop: true },
  { id: 'galaxia', name: 'Galaxia de colores', shop: true },
  { id: 'bosque', name: 'Bosque encantado', shop: true },
  { id: 'granja', name: 'Granja feliz', shop: true },
  { id: 'ocemar', name: 'Océano mágico', shop: true },
  { id: 'nubes', name: 'Entre las nubes', shop: true },
  { id: 'ciudad', name: 'Ciudad de colores', shop: true },
  { id: 'dulceria', name: 'Fiesta de dulces', shop: true },
  { id: 'teclab', name: 'Laboratorio Techy', shop: true },
  { id: 'jardin', name: 'Jardín de mariposas', shop: true },
  { id: 'luna', name: 'Viaje a la Luna', shop: true },
  { id: 'cubos', name: 'Aventura de cubos', shop: true },
  { id: 'pop', name: 'Estrellas del pop', shop: true },
  { id: 'futbol', name: 'Estadio de campeones', shop: true },
  { id: 'castillo', name: 'Reino de cristal', shop: true },
  { id: 'carrera', name: 'Pista veloz', shop: true },

] as const;

export type WallpaperId = (typeof WALLPAPERS)[number]['id'];
