import { LearningIcon } from '../../os/TechyArt';
import type { PracticeSection } from './PracticeHub';
import { MoveWindowGame, ScrollbarGame, PanPageGame, OrderPagesGame } from './PageDragGames';

export const PAGE_DRAG_PRACTICE: PracticeSection[] = [{ title: 'Mis páginas y ventanas', games: [
  { id: 'practica-ventanas-arrastrar', title: 'Ventanas viajeras', icon: 'desktop-computer', Art: p => <LearningIcon {...p} kind="mouse"/>, description: 'Toma una ventana por la barra de arriba, arrástrala y suelta.', Game: MoveWindowGame, unlocks: 'moveWindows' },
  { id: 'practica-barra-desplazamiento', title: 'Encuentra la página', icon: 'memo', Art: p => <LearningIcon {...p} kind="pages"/>, description: 'Arrastra la barra del lado derecho para subir y bajar por un libro.', Game: ScrollbarGame },
  { id: 'practica-pagina-grande', title: 'El mapa de Techy', icon: 'globe-with-meridians', Art: p => <LearningIcon {...p} kind="pages"/>, description: 'Mantén presionado el mapa y arrástralo hacia los lados para explorar.', Game: PanPageGame },
  { id: 'practica-ordenar-paginas', title: 'Mi libro en orden', icon: 'books', Art: p => <LearningIcon {...p} kind="pages"/>, description: 'Arrastra las páginas hasta su lugar para ordenar un libro.', Game: OrderPagesGame },
] }];
