import type { Stars } from '../../core/profile';
import { starsForMistakes, type Tier } from '../shared/levelTypes';
export type TypingMode = 'letters' | 'words' | 'sentences' | 'challenge';
export type TypingTier = Tier;
const LETTERS = [
  ['a','s','d','f','j','k','l','ñ'],
  ['A','S','Ñ','J','M','F','R','Z'],
  ['á','é','í','ó','ú','ü','ñ','Ñ'],
  ['1','2','3','4','5','6','7','8'],
  ['¿','?','¡','!',',','.',':',';'],
  ['Á','É','Í','Ó','Ú','Ü','Ñ','@'],
];
const WORDS = [
  ['sol','pan','oso','luna','casa','niño'],
  ['niña','árbol','música','pelota','conejo','ratón'],
  ['pingüino','computación','programación','tecnología','imaginación'],
  ['Techy','Guatemala','Iñaki','María','Jardín','Música'],
  ['cooperación','responsabilidad','naturaleza','experimento','biblioteca','comunidad'],
  ['¡Hola!','¿Quién?','pingüinos','¡Gracias!','¿Cuándo?','2026'],
];
const SENTENCES = [
  ['Mi gato salta.','La niña lee.','Techy juega.'],
  ['El pájaro canta en el árbol.','La música nos invita a bailar.','Uso el mouse para arrastrar.'],
  ['¿Dónde guardaste tu creación?','¡Programar es ordenar pasos!','Cada error me ayuda a aprender.'],
  ['El jardín tiene 4 flores y 2 árboles.','Guardé 3 dibujos en mi carpeta.','Mi reto tiene 6 pasos para practicar.'],
  ['Iñaki preguntó: ¿quién quiere leer?','Primero dibujo, después guardo y al final comparto.','¡Qué alegría! Mi pequeño jardín está creciendo.'],
  ['¿Cómo lo hiciste? Primero organicé las ideas y después escribí.','¡Techy y la niña construyeron una historia de cooperación!','Revisé la canción, corregí una nota y guardé mi creación.'],
];
export function typingPrompts(mode: TypingMode, tier: TypingTier): string[] {
  const i = tier - 1;
  return [...(mode === 'letters' ? LETTERS[i] : mode === 'words' ? WORDS[i] : mode === 'sentences' ? SENTENCES[i] : [...LETTERS[i].slice(0,3), ...WORDS[i].slice(0,3), ...SENTENCES[i].slice(0,2)])];
}
/** Count only newly inserted wrong characters, never deletion or an unchanged value. */
export function insertedMistakes(previous: string, next: string, target: string): number {
  const a = [...previous.normalize('NFC')], b = [...next.normalize('NFC')], goal = [...target.normalize('NFC')];
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length, endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA--; endB--; }
  return b.slice(start, endB).reduce((sum, c, i) => sum + (c === goal[start + i] ? 0 : 1), 0);
}
export function typingResult(characters: number, mistakes: number, seconds: number): { accuracy: number; stars: Stars; wordsPerMinute: number } {
  const count = Math.max(0, characters);
  const accuracy = count ? Math.round(count / (count + Math.max(0, mistakes)) * 100) : 0;
  return { accuracy, stars: count === 0 ? 0 : starsForMistakes(mistakes), wordsPerMinute: count ? Math.round(count / 5 / (Math.max(1, seconds) / 60)) : 0 };
}
export const TYPING_LESSONS = [
  { title:'Conoce tus teclas', text:'Busca las letras de tu nombre. La barra larga escribe un espacio. Enter sirve para confirmar o pasar a otra línea. Retroceso borra lo que está antes del cursor.', task:'Prueba primero un ejercicio de letras. No necesitas ir rápido.' },
  { title:'Manos y postura', text:'Siéntate con comodidad, apoya los pies y relaja los hombros. Las teclas F y J tienen pequeñas marcas que ayudan a ubicar los dedos. Usa ambas manos poco a poco.', task:'Haz una pausa cuando la necesites. La precisión se aprende practicando.' },
  { title:'Mayúsculas, ñ y tildes', text:'Mantén Shift mientras presionas una letra para escribirla en mayúscula. La ñ tiene su propia tecla. Para una vocal con tilde, presiona la tecla de tilde y después la vocal. La posición cambia según tu teclado.', task:'Si no aparece la ñ, pide ayuda para comprobar el idioma del teclado.' },
  { title:'Palabras y frases', text:'Escribe una letra a la vez y mira la palabra completa. Deja un espacio entre palabras. También cuentan las mayúsculas, los puntos y los signos de pregunta.', task:'Puedes corregir con Retroceso. Terminar con calma es más importante que la velocidad.' },
] as const;

export function typingTierOpen(progress:Record<string,{stars:number}>|undefined,mode:TypingMode,tier:TypingTier,allOpen=false):boolean{return allOpen||tier===1||(progress?.[`${mode}-${tier}`]?.stars??0)>0||(progress?.[`${mode}-${tier-1}`]?.stars??0)>0;}
