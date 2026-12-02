import type { Profile } from './profile';

export type SubjectId = 'area-espanol' | 'area-matematica' | 'area-arte' | 'area-logica' | 'area-computacion' | 'area-naturales' | 'area-sociales';
export interface Subject {
  id: SubjectId;
  name: string;
  description: string;
  concept: string;
  apps: readonly string[];
  color: string;
  dark: string;
  mouseStep?: string;
}

/** Stable application/level IDs keep earlier saves compatible. Only the navigation changes. */
export const SUBJECTS: readonly Subject[] = [
  { id: 'area-espanol', name: 'Español', description: 'Letras, palabras, lecturas e historias.', concept: 'Las palabras nos ayudan a expresar ideas. Podemos escuchar, leer, escribir y crear historias.', apps: ['lenguaje', 'writer'], color: '#d291ba', dark: '#a66396', mouseStep: 'ballons' },
  { id: 'area-matematica', name: 'Matemática', description: 'Cuenta, compara, ordena y descubre.', concept: 'La matemática nos ayuda a contar objetos, comparar cantidades, reconocer formas y resolver pequeños problemas.', apps: ['matematica'], color: '#e6ba6b', dark: '#bc8a37', mouseStep: 'geschenke' },
  { id: 'area-arte', name: 'Arte y Música', description: 'Dibuja, pinta, crea píxeles y ritmos.', concept: 'El arte y la música nos permiten crear con colores, formas y sonidos. ¡Prueba tus propias ideas!', apps: ['malkasten', 'pixelart', 'musica'], color: '#b09bd9', dark: '#7d64ad', mouseStep: 'fuettern' },
  { id: 'area-logica', name: 'Lógica y programación', description: 'Observa, resuelve y programa con bloques.', concept: 'Un algoritmo es una serie de pasos para lograr algo. Programar es ordenar instrucciones para que la computadora las siga.', apps: ['programacion', 'extras'], color: '#8bbfb9', dark: '#4e9290', mouseStep: 'weg' },
  { id: 'area-naturales', name: 'Ciencias naturales', description: 'Plantas, animales y fenómenos de la naturaleza.', concept: 'Las ciencias naturales nos ayudan a observar los seres vivos y comprender cómo cambia el mundo que nos rodea.', apps: ['naturales'], color: '#91c99b', dark: '#579863', mouseStep: 'fuettern' },
  { id: 'area-sociales', name: 'Ciencias sociales', description: 'Lecturas, comunidad, mapas y convivencia.', concept: 'Las ciencias sociales nos ayudan a conocer a las personas, los lugares y la vida en comunidad. Aprendemos a colaborar y a respetarnos.', apps: ['sociales'], color: '#e6ac83', dark: '#b97850', mouseStep: 'ballons' },
  { id: 'area-computacion', name: 'Computación', description: 'Mouse, teclado, archivos e internet.', concept: 'La computadora es una herramienta para aprender y crear. El mouse mueve el puntero; el teclado nos permite escribir y dar instrucciones.', apps: ['maus', 'tastatur', 'typing', 'dateien', 'browser', 'internet'], color: '#81b8e8', dark: '#4c83bb' },
];

export const MOUSE_STEPS = [
  { id: 'taschenlampe', title: 'Linterna', skill: 'Mueve el mouse' },
  { id: 'ballons', title: 'Globos', skill: 'Haz clic izquierdo' },
  { id: 'geschenke', title: 'Regalos', skill: 'Practica el doble clic' },
  { id: 'fuettern', title: 'Alimenta animales', skill: 'Arrastra y suelta' },
  { id: 'weg', title: 'Camino de la abeja', skill: 'Sigue un camino con precisión' },
  { id: 'farben', title: 'Colores mágicos', skill: 'Explora el clic derecho' },
  { id: 'tauchgang', title: 'Bajo el mar', skill: 'Sube y baja con la rueda' },
  { id: 'fenster', title: 'Ventanas', skill: 'Mueve y controla ventanas' },
] as const;

export const ACTIVITY_DESCRIPTIONS: Record<string, string> = {
  naturales: 'Germina semillas, cuida un jardín y descubre animales, fenómenos y el ciclo del agua.',
  sociales: 'Lee historias, recorre mapas, ordena hechos y descubre cómo convivir en comunidad.',
  lenguaje: 'Une letras, lee cuentos y crea una historia arrastrando personajes.',
  writer: 'Escribe tu nombre, frases o un cuento y guarda tu documento.',
  matematica: 'Cantidades, tamaños, formas, series y pequeños problemas.',
  malkasten: 'Dibuja libremente, elige colores y guarda tu obra.',
  pixelart: 'Pinta con píxeles. Puedes mostrar u ocultar la cuadrícula.',
  musica: 'Toca el piano y la trompeta, dibuja ritmos y guarda tu música.',
  programacion: 'Aprende secuencias y repeticiones; crea escenas con bloques.',
  extras: 'Diferencias, semejanzas, sombras, rompecabezas y juegos sin fin.',
  maus: 'Empieza aquí: mover, hacer clic, arrastrar, soltar y usar ventanas.',
  tastatur: 'Ubica las letras, usa las flechas y juega con palabras que caen.',
  typing: 'Practica escritura: letras, palabras y frases. Lecciones opcionales.',
  dateien: 'Explora carpetas, organiza archivos y encuentra tus creaciones.',
  browser: 'Practica búsquedas, descargas y subir archivos en un entorno de juego.',
  internet: 'Descubre cómo viajan los mensajes y cómo cuidar tus datos.',
};

export function subjectById(id: string): Subject | undefined {
  return SUBJECTS.find((s) => s.id === id);
}

export function subjectForApp(appId: string): Subject | undefined {
  return SUBJECTS.find((s) => s.id === appId || s.apps.includes(appId));
}

export function completed(profile: Profile, appId: string, levelId: string): boolean {
  return (profile.progress[appId]?.[levelId]?.stars ?? 0) > 0;
}

function hasWork(profile: Profile, appId: string): boolean {
  if (Object.values(profile.progress[appId] ?? {}).some((r) => r.stars > 0)) return true;
  switch (appId) {
    case 'programacion': return !!profile.studio;
    case 'lenguaje': return !!profile.story;
    case 'pixelart': return !!profile.pixelArt;
    case 'musica': return !!profile.music;
    case 'naturales': return !!profile.garden;
    case 'malkasten': return profile.files.some((f) => f.content?.type === 'gemalt');
    case 'writer': return profile.files.some((f) => f.content?.type === 'text' && !f.id.startsWith('f-'));
    case 'dateien': return profile.files.some((f) => !f.id.startsWith('f-'));
    default: return false;
  }
}

export function hasLearningWork(profile: Profile): boolean {
  return SUBJECTS.some((s) => s.apps.some((app) => hasWork(profile, app)));
}

export interface LearningAccess { open: boolean; reason: string; step?: string }
const OPEN: LearningAccess = { open: true, reason: 'Disponible' };

function needsMouse(step: string): LearningAccess {
  const title = MOUSE_STEPS.find((s) => s.id === step)?.title ?? step;
  return { open: false, reason: `Completa «${title}» en Computación → Mouse. Basta una estrella.`, step };
}

export function subjectAccess(profile: Profile, subject: Subject): LearningAccess {
  if (profile.allOpen || !subject.mouseStep || completed(profile, 'maus', subject.mouseStep)) return OPEN;
  // Keep work and access already earned in previous versions.
  if (subject.apps.some((appId) => hasWork(profile, appId))) return OPEN;
  return needsMouse(subject.mouseStep);
}

const COMPUTER_PREREQUISITES: Record<string, string> = {
  tastatur: 'ballons', typing: 'ballons', dateien: 'fuettern', browser: 'fuettern', internet: 'tauchgang',
};

/** All launch paths (desktop, Start, route, shortcuts and app links) use this same rule. */
export function activityAccess(profile: Profile, appId: string): LearningAccess {
  if (profile.allOpen) return OPEN;
  const target = appId === 'papierkorb' || appId === 'descargas' ? 'dateien' : appId === 'subir' ? 'browser' : appId;
  const subject = subjectForApp(target);
  if (!subject) return OPEN; // Shop, pets, settings and the route are supporting tools.
  const access = subjectAccess(profile, subject);
  if (!access.open) return access;
  const step = COMPUTER_PREREQUISITES[target];
  if (step && !completed(profile, 'maus', step) && !hasWork(profile, target)) return needsMouse(step);
  return OPEN;
}

export function subjectStats(profile: Profile, subject: Subject): { completed: number; stars: number } {
  const records = subject.apps.flatMap((id) => Object.values(profile.progress[id] ?? {}));
  return { completed: records.filter((r) => r.stars > 0).length, stars: records.reduce((sum, r) => sum + r.stars, 0) };
}

export function nextMouseStep(profile: Profile) {
  return MOUSE_STEPS.find((step) => !completed(profile, 'maus', step.id));
}

export function newlyOpenedSubjects(before: Profile, after: Profile): Subject[] {
  return SUBJECTS.filter((s) => !subjectAccess(before, s).open && subjectAccess(after, s).open);
}

export function needsIntroduction(profile: Profile): boolean {
  return !profile.seen.includes('welcome') && !profile.allOpen && !hasLearningWork(profile);
}
