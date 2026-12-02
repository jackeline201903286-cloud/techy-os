import type { MapLevel, Tier } from '../shared/levelTypes';
import { ADVANCED_HINTS, ADVANCED_LESSONS } from './advancedModel';

export type InternetChapterId = 'netz' | 'post' | 'meer' | 'telefonbuch' | 'schloss';

export interface InternetChapter extends MapLevel {
  id: InternetChapterId;
  intro: string;
  tiers: readonly string[];
  /** Merksatz nach jeder Stufe */
  lessons: readonly string[];
}

/** Stufe 1 für 5 bis 7, Stufe 2 für 8 bis 10, Stufe 3 ab 11 Jahren. */
export const TIER_AGES = ['Descubre', 'Explora', 'Comprende', 'Practica', 'Conecta', 'Resuelve'] as const;

export function tierForAge(age: number): Tier {
  if (age <= 7) return 1;
  if (age <= 10) return 2;
  return 3;
}

/*
 * Eine Reise vom eigenen Router bis ans andere Ende der Welt: erst das Netz,
 * dann Pakete, Wege, Namen und zum Schluss die Sicherheit.
 */
const BASE_CHAPTERS: InternetChapter[] = [
  {
    id: 'netz',
    title: 'La red',
    skill: '¿Qué es Internet?',
    icon: 'globe-with-meridians',
    color: '#14b0d4',
    intro:
      'Internet es una gran red que conecta computadoras, tabletas y teléfonos. ¡Construye tu propia red!',
    tiers: ['Conecta los dispositivos al router.', 'Conecta tu casa con la de tu abuela.', 'Construye una red con más de un camino.'],
    lessons: [
      'El router conecta los dispositivos de casa a Internet.',
      'Tu proveedor de Internet conecta tu casa con el mundo.',
      'En Internet suele haber más de un camino. Si un cable falla, los datos pueden tomar otra ruta.',
    ],
  },
  {
    id: 'post',
    title: 'Correo de imágenes',
    skill: 'Paquetes de datos',
    icon: 'envelope-with-arrow',
    color: '#ff7a2f',
    intro:
      'Envía una foto a tu abuela. Viaja en pequeños paquetes de datos y los routers les muestran el camino.',
    tiers: ['Envía los paquetes.', 'Sigue las señales de los routers.', 'Ordena los paquetes y recupera el que falta.'],
    lessons: [
      'Los archivos grandes viajan en pequeños paquetes.',
      'Cada paquete lleva una dirección IP. Los routers usan esa dirección para enviarlo.',
      'Los paquetes tienen números. La computadora puede saber si falta alguno.',
    ],
  },
  {
    id: 'meer',
    title: 'Cables bajo el mar',
    skill: 'Caminos por el mundo',
    icon: 'globe-showing-europe-africa',
    color: '#2f9bff',
    intro:
      'Los paquetes pueden viajar por cables muy largos que están bajo el mar.',
    tiers: ['Un cable se rompió. Busca otro camino.', '¿Qué camino es más rápido?', 'Explora cuánto tarda un mensaje en viajar.'],
    lessons: [
      'Internet tiene muchos caminos. Si un cable se rompe, los paquetes pueden tomar otro.',
      'La luz viaja muy rápido por los cables de fibra óptica, pero los caminos largos tardan más.',
      'Un ping mide cuánto tarda un paquete en ir y regresar.',
    ],
  },
  {
    id: 'telefonbuch',
    title: 'Las direcciones',
    skill: 'Nombres y números',
    icon: 'ledger',
    color: '#8a6bff',
    intro:
      'La computadora busca el número que corresponde al nombre de una página. ¡Encuentra la dirección correcta!',
    tiers: ['Busca la página por su imagen.', 'Escribe la dirección.', '¿A quién pertenece la dirección?'],
    lessons: [
      'Cada nombre en Internet se relaciona con una dirección.',
      'El DNS traduce los nombres de las páginas a direcciones.',
      'Mira con cuidado el nombre de la página para saber si es la que buscas.',
    ],
  },
  {
    id: 'schloss',
    title: 'El candado',
    skill: 'Seguridad digital',
    icon: 'locked-with-key',
    color: '#2fbf62',
    intro:
      'Los mensajes viajan por muchas computadoras. Una conexión cifrada ayuda a proteger lo que enviamos.',
    tiers: ['¿Tarjeta o cofre del tesoro?', 'Descifra el mensaje secreto.', '¿Dónde es seguro escribir tu contraseña?'],
    lessons: [
      'Protege tu información privada y pide ayuda a un adulto.',
      'Cifrar ayuda a proteger un mensaje.',
      'El candado protege la conexión, pero no garantiza que la página sea confiable.',
    ],
  },
];

export const CHAPTERS: InternetChapter[] = BASE_CHAPTERS.map(chapter => ({
  ...chapter,
  tiers: [...chapter.tiers, ...ADVANCED_HINTS[chapter.id]],
  lessons: [...chapter.lessons, ...ADVANCED_LESSONS[chapter.id]],
}));
