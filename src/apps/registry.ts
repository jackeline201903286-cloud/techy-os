import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { EmojiName } from '../core/emoji';
import type { AppParams } from '../os/osContext';
import { SUBJECTS } from '../core/learningPath';
import { DESKTOP_TOOLS } from '../core/desktopLayout';

export type AppCategory = 'computer' | 'schule' | 'kreativ' | 'system';

export interface AppDef {
  id: string;
  name: string;
  icon: EmojiName;
  color: string;
  colorDark: string;
  category: AppCategory;
  /** Bevorzugte Fenstergröße */
  size: { w: number; h: number };
  /** Liegt als Symbol auf dem Desktop */
  desktop?: boolean;
  component?: LazyExoticComponent<ComponentType>;
  /** Verknüpfung: öffnet eine andere App, z. B. Papierkorb → Dateien */
  opens?: { app: string; params: AppParams };
  /** Nicht im Start-Menü (z. B. die Anzeige, die Dateien öffnet) */
  hidden?: boolean;
  /** Noch in Arbeit – das sagt Flinn dazu. */
  soon?: string;
}

export const CATEGORIES: { id: AppCategory; name: string }[] = [
  { id: 'computer', name: 'Computadora' },
  { id: 'schule', name: 'Aprender y jugar' },
  { id: 'kreativ', name: 'Crear' },
  { id: 'system', name: 'Sistema' },
];

export const APPS: AppDef[] = [
  ...SUBJECTS.map((s): AppDef => ({ id: s.id, name: s.name, icon: 'file-folder', color: s.color, colorDark: s.dark, category: 'schule', size: { w: 1080, h: 750 }, desktop: true, component: lazy(() => import('./learning/LearningFolderApp')) })),
  { id:'naturales',name:'Explora la naturaleza',icon:'seedling',color:'#91c99b',colorDark:'#579863',category:'schule',size:{w:1100,h:760},component:lazy(()=>import('./naturales/NaturalesApp')) },
  { id:'sociales',name:'Mi comunidad',icon:'house-with-garden',color:'#e6ac83',colorDark:'#b97850',category:'schule',size:{w:1100,h:760},component:lazy(()=>import('./sociales/SocialesApp')) },
  { id:'descargas',name:'Descargas',icon:'file-folder',color:'#bd9bd6',colorDark:'#8b6ca4',category:'computer',size:{w:1000,h:660},opens:{app:'dateien',params:{folder:'downloads'}} },
  { id:'subir',name:'Subir archivo',icon:'file-folder',color:'#91cbbb',colorDark:'#5d9c88',category:'computer',size:{w:950,h:650},opens:{app:'browser',params:{tab:'subir'}} },
  { id:'typing', name:'Typing · Escritura', icon:'keyboard', color:'#7fb7c5', colorDark:'#4e8799', category:'computer', size:{w:1060,h:740}, component:lazy(()=>import('./typing/TypingApp')) },
  {id:'lenguaje',name:'Lenguaje',icon:'open-book',color:'#d291ba',colorDark:'#a66396',category:'schule',size:{w:1060,h:740},desktop:true,component:lazy(()=>import('./lenguaje/LenguajeApp'))},
  {id:'musica',name:'Música',icon:'musical-notes',color:'#9e8bc9',colorDark:'#7663a7',category:'kreativ',size:{w:1080,h:760},desktop:true,component:lazy(()=>import('./musica/MusicaApp'))},
  {id:'pixelart',name:'Pixel art',icon:'artist-palette',color:'#e29ac4',colorDark:'#b76f9b',category:'kreativ',size:{w:1040,h:760},component:lazy(()=>import('./pixelart/PixelArtApp'))},
  {id:'matematica',name:'Matemática',icon:'input-numbers',color:'#e6ba6b',colorDark:'#c39549',category:'schule',size:{w:1030,h:740},desktop:true,component:lazy(()=>import('./matematica/MatematicaApp'))},
  {id:'programacion',name:'Lógica de programación',icon:'robot',color:'#8bbfb9',colorDark:'#609a99',category:'schule',size:{w:1100,h:760},desktop:true,component:lazy(()=>import('./programacion/ProgramacionApp'))},
  {id:'rincon',name:'Mi rincón',icon:'house-with-garden',color:'#e66da4',colorDark:'#b84b85',category:'kreativ',size:{w:1030,h:720},desktop:true,component:lazy(()=>import('./techy/RoomApp'))},
  { id: 'ruta', name: 'Mi ruta', icon: 'glowing-star', color: '#8a6bff', colorDark: '#6646e0', category: 'computer', size: { w: 900, h: 650 }, desktop: true, component: lazy(() => import('./techy/RouteApp')) },
  { id: 'writer', name: 'Escribir', icon: 'memo', color: '#4674d8', colorDark: '#294a9d', category: 'kreativ', size: { w: 950, h: 650 }, desktop: true, component: lazy(() => import('./techy/WriterApp')) },
  { id: 'browser', name: 'Buscar', icon: 'magnifying-glass-tilted-left', color: '#14b0d4', colorDark: '#0c8aa8', category: 'computer', size: { w: 950, h: 650 }, desktop: true, component: lazy(() => import('./techy/BrowserApp')) },
  {
    id: 'maus',
    name: 'Mouse',
    icon: 'computer-mouse',
    color: '#2f9bff',
    colorDark: '#1673d6',
    category: 'computer',
    size: { w: 1060, h: 720 },
    desktop: true,
    component: lazy(() => import('./maus/MausApp')),
  },
  {
    id: 'tastatur',
    name: 'Teclado',
    icon: 'keyboard',
    color: '#ff7a2f',
    colorDark: '#d95a10',
    category: 'computer',
    size: { w: 1060, h: 720 },
    desktop: true,
    component: lazy(() => import('./tastatur/TastaturApp')),
  },
  {
    id: 'internet',
    name: 'Internet',
    icon: 'globe-with-meridians',
    color: '#14b0d4',
    colorDark: '#0c8aa8',
    category: 'computer',
    size: { w: 1060, h: 720 },
    desktop: true,
    component: lazy(() => import('./internet/InternetApp')),
  },
  {
    id: 'extras',
    name: 'Extras',
    icon: 'puzzle-piece',
    color: '#8a6bff',
    colorDark: '#6646e0',
    category: 'schule',
    size: { w: 980, h: 700 },
    desktop: true,
    component: lazy(() => import('./techy/ExtrasApp')),
  },
  {
    id: 'malkasten',
    name: 'Paint',
    icon: 'artist-palette',
    color: '#ff4f87',
    colorDark: '#d42c63',
    category: 'kreativ',
    size: { w: 1180, h: 760 },
    desktop: true,
    component: lazy(() => import('./malkasten/MalkastenApp')),
  },
  {
    id: 'dateien',
    name: 'Archivos',
    icon: 'file-folder',
    color: '#f5a524',
    colorDark: '#cc8400',
    category: 'computer',
    size: { w: 1000, h: 660 },
    desktop: true,
    component: lazy(() => import('./dateien/DateienApp')),
  },
  {
    id: 'laden',
    name: 'Tienda',
    icon: 'shopping-bags',
    color: '#ff9f1c',
    colorDark: '#d97f00',
    category: 'system',
    size: { w: 980, h: 680 },
    desktop: true,
    component: lazy(() => import('./laden/LadenApp')),
  },
  {
    id: 'einstellungen',
    name: 'Ajustes',
    icon: 'gear',
    color: '#69728f',
    colorDark: '#4b526b',
    category: 'system',
    size: { w: 920, h: 660 },
    desktop: true,
    component: lazy(() => import('./einstellungen/SettingsApp')),
  },
  {
    id: 'papierkorb',
    name: 'Papelera',
    icon: 'wastebasket',
    color: '#22b8a0',
    colorDark: '#13907c',
    category: 'system',
    size: { w: 1000, h: 660 },
    desktop: true,
    opens: { app: 'dateien', params: { folder: 'trash' } },
  },
  {
    id: 'anzeige',
    name: 'Visor',
    icon: 'open-book',
    color: '#5b6cff',
    colorDark: '#3d4de0',
    category: 'system',
    size: { w: 760, h: 600 },
    hidden: true,
    component: lazy(() => import('./anzeige/AnzeigeApp')),
  },

];

// Subject folders and practical computer shortcuts share a movable desktop.
for (const app of APPS) app.desktop = SUBJECTS.some(s=>s.id===app.id) || (DESKTOP_TOOLS as readonly string[]).includes(app.id);

export function appById(id: string): AppDef | undefined {
  return APPS.find((a) => a.id === id);
}
