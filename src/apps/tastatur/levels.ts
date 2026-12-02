import type { MapLevel } from '../shared/levelTypes';

export type TastaturLevelId = 'tastenzoo' | 'huepfhase' | 'pfeilweg' | 'sternenregen' | 'woerter' | 'zehnfinger' | 'tippprofi';

export interface TastaturLevel extends MapLevel {
  id: TastaturLevelId;
  intro: string;
  tiers: [string, string, string, string, string, string];
  /** Tasten für das Bild in der Einleitung */
  keys: string[];
}

/*
 * Erst einzelne Tasten finden, dann die besonderen Tasten (Leertaste,
 * Pfeile), dann ganze Wörter – und am Ende das Zehn-Finger-Schreiben.
 */
export const TASTATUR_LEVELS: TastaturLevel[] = [
  {
    id: 'tastenzoo',
    title: "Zoo de letras",
    skill: "Encontrar letras",
    icon: 'monkey-face',
    color: '#ff7a2f',
    keys: ['KeyA', 'KeyF'],
    intro:
      "Mira el dibujo y presiona la primera letra de su nombre.",
    tiers: ["La tecla se ilumina.", "Busca la letra.", "Escucha la palabra.", "Primera letra en mayúscula.", "Última letra en minúscula.", "Ubica una letra dentro de la palabra."],
  },
  {
    id: 'huepfhase',
    title: "Conejo saltarín",
    skill: "Barra espaciadora",
    icon: 'rabbit-face',
    color: '#2fbf62',
    keys: ['Space'],
    intro:
      "Presiona la barra espaciadora para saltar.",
    tiers: ["Despacio.", "Más rápido.", "Dos obstáculos.", "Saltos con cambios de separación.", "Más parejas de obstáculos.", "Secuencia larga de saltos."],
  },
  {
    id: 'pfeilweg',
    title: "Laberinto",
    skill: "Flechas",
    icon: 'hamster',
    color: '#f5a524',
    keys: ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'],
    intro:
      "Usa las flechas para llevar al hámster a su comida.",
    tiers: ["Laberinto pequeño.", "Laberinto grande.", "Recoge las galletas.", "Más caminos y cuatro galletas.", "Rutas amplias y cinco galletas.", "Gran recorrido con seis galletas."],
  },
  {
    id: 'sternenregen',
    title: "Lluvia de estrellas",
    skill: "Letras y números",
    icon: 'glowing-star',
    color: '#5b6cff',
    keys: ['KeyS', 'KeyT'],
    intro:
      "Presiona la tecla de la estrella antes de que caiga.",
    tiers: ["Una estrella.", "Dos estrellas.", "Letras y números.", "Mayúsculas exactas.", "Tildes, diéresis y ñ.", "Mayúsculas, minúsculas y números."],
  },
  {
    id: 'woerter',
    title: "Palabras",
    skill: "Escribir palabras",
    icon: 'memo',
    color: '#ff4f87',
    keys: ['KeyH', 'KeyU', 'KeyN', 'KeyD'],
    intro: "Escribe la palabra del dibujo, letra por letra.",
    tiers: ["Palabras cortas.", "Palabras más largas.", "Mayúsculas y minúsculas.", "Palabras con ñ y tilde.", "Palabras largas y diéresis.", "Frases con espacios y signos."],
  },
  {
    id: 'zehnfinger',
    title: "Dedos en el teclado",
    skill: "Teclas F y J",
    icon: 'clapping-hands',
    color: '#14b0d4',
    keys: ['KeyF', 'KeyJ'],
    intro:
      "Coloca tus dedos en F y J. Busca las teclas iluminadas.",
    tiers: ["F y J.", "Fila central.", "Palabras.", "Fila superior y espacios.", "Fila inferior y ñ.", "Frases con mayúsculas y signos."],
  },
  {
    id: 'tippprofi',
    title: "Escritura",
    skill: "Mayúsculas y signos",
    icon: 'trophy',
    color: '#8a6bff',
    keys: ['ShiftLeft', 'AltRight', 'KeyQ'],
    intro:
      "Practica mayúsculas y signos cuando estés listo.",
    tiers: ["Mayúsculas.", "Signos.", "Reto de escritura.", "Frases con tildes y diéresis.", "Preguntas y exclamaciones.", "Reto de escritura con frases más largas."],
  },
];
