import type { EmojiName } from '../../core/emoji';
import type { AgeGroup } from '../../core/profile';

/*
 * Was der Malkasten kann – wie der Desktop wächst er mit: Kleine bekommen
 * Pinsel, Farbeimer, Stempel und Radierer, Größere dazu Formen, die Großen
 * noch Pipette und eigene Farben.
 */

export type ToolId = 'pinsel' | 'radierer' | 'eimer' | 'stempel' | 'linie' | 'rechteck' | 'kreis' | 'pipette';

export const TOOL_NAMES: Record<ToolId, string> = {
  pinsel: 'Pincel',
  radierer: 'Borrador',
  eimer: 'Relleno',
  stempel: 'Sellos',
  linie: 'Línea',
  rechteck: 'Rectángulo',
  kreis: 'Círculo',
  pipette: 'Cuentagotas',
};

/** Was Flinn zum Werkzeug sagt, wenn man es wählt */
export const TOOL_HINTS: Record<ToolId, string> = {
  pinsel: 'Mantén presionado el botón izquierdo y dibuja.',
  radierer: 'Usa el borrador para borrar tus trazos.',
  eimer: 'Haz clic en un espacio para llenarlo de color.',
  stempel: 'Elige un sello abajo y haz clic en tu dibujo.',
  linie: 'Mantén presionado, arrastra y suelta para dibujar una línea.',
  rechteck: 'Arrastra el mouse sin soltar el botón para hacer un rectángulo.',
  kreis: 'Arrastra sin soltar el botón para hacer un círculo.',
  pipette: 'Haz clic en un color de tu dibujo para elegirlo.',
};

export function toolsFor(group: AgeGroup): ToolId[] {
  if (group === 'klein') return ['pinsel', 'eimer', 'stempel', 'radierer'];
  if (group === 'mittel') return ['pinsel', 'eimer', 'stempel', 'radierer', 'linie', 'rechteck', 'kreis'];
  return ['pinsel', 'eimer', 'stempel', 'radierer', 'linie', 'rechteck', 'kreis', 'pipette'];
}

export const isShape = (t: ToolId): t is 'linie' | 'rechteck' | 'kreis' => t === 'linie' || t === 'rechteck' || t === 'kreis';

export interface PaintColor {
  hex: string;
  name: string;
}

export const COLORS: PaintColor[] = [
  { hex: '#ff4d5e', name: 'Rojo' },
  { hex: '#ff8a3d', name: 'Naranja' },
  { hex: '#ffd43b', name: 'Amarillo' },
  { hex: '#9be15d', name: 'Verde claro' },
  { hex: '#2fbf62', name: 'Verde' },
  { hex: '#14b0d4', name: 'Turquesa' },
  { hex: '#7cc8ff', name: 'Celeste' },
  { hex: '#2f6bff', name: 'Azul' },
  { hex: '#8a6bff', name: 'Morado' },
  { hex: '#ff6fae', name: 'Rosado' },
  { hex: '#ffc2d9', name: 'Rosado claro' },
  { hex: '#f5c79b', name: 'Durazno' },
  { hex: '#8b5a2b', name: 'Café' },
  { hex: '#8a8fa8', name: 'Gris' },
  { hex: '#23263b', name: 'Negro' },
  { hex: '#ffffff', name: 'Blanco' },
];

export const colorName = (hex: string) => COLORS.find((c) => c.hex === hex.toLowerCase())?.name ?? 'Tu color';

/** Pinselgrößen in Pixeln der Zeichenfläche (1440 breit) */
export function sizesFor(group: AgeGroup): number[] {
  return group === 'klein' ? [18, 36, 64] : [8, 18, 36, 64];
}

export const SIZE_NAMES = ['Delgado', 'Mediano', 'Grueso', 'Muy grueso'];

export const STAMPS: EmojiName[] = [
  'star', 'red-heart', 'sparkles', 'sunflower', 'tulip', 'butterfly', 'lady-beetle', 'rainbow',
  'sun-behind-small-cloud', 'rocket', 'ringed-planet', 'cat-face', 'dog-face', 'tropical-fish', 'unicorn', 't-rex',
];

export const STAMP_SIZES = [100, 170, 260];
export const STAMP_SIZE_NAMES = ['Pequeño', 'Mediano', 'Grande'];

export interface PaintMission {
  id: string;
  text: string;
}

/** Flinns Aufgaben – jede bringt einmal Bytes, wie in der Dateien-App. */
export const PAINT_MISSIONS: PaintMission[] = [
  { id: 'strich', text: 'Dibuja una línea con el pincel.' },
  { id: 'farbe', text: 'Elige otro color abajo y sigue dibujando.' },
  { id: 'eimer', text: 'Elige el bote de pintura y haz clic para rellenar un espacio. Prueba con un dibujo para colorear.' },
  { id: 'zurueck', text: '¡Ups! Usa la flecha de arriba para deshacer un paso.' },
  { id: 'speichern', text: 'Guarda tu dibujo. Aparecerá en la carpeta Imágenes.' },
  { id: 'hintergrund', text: 'Usa tu dibujo como fondo de pantalla.' },
];
