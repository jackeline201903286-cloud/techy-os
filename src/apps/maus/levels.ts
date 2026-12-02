import type { Feature } from '../../core/profile';
import type { MouseAction } from '../../os/MouseHint';
import type { MapLevel } from '../shared/levelTypes';

export type MausLevelId =
  | 'taschenlampe' | 'ballons' | 'geschenke' | 'fuettern' | 'weg' | 'farben' | 'tauchgang' | 'fenster';

export interface MausLevel extends MapLevel {
  id: MausLevelId;
  mouse: MouseAction;
  intro: string;
  tiers: [string, string, string, string, string, string];
  /** Desktop-Funktion, die dieses Level freischaltet */
  unlocks?: Feature;
}

/*
 * Die Reihenfolge folgt dem, was man an einem echten Computer braucht:
 * bewegen, klicken, doppelklicken, ziehen, genau führen, Rechtsklick,
 * scrollen und am Ende Fenster bedienen.
 */
export const MAUS_LEVELS: MausLevel[] = [
  {
    id: 'taschenlampe',
    title: "Linterna",
    skill: "Mover el mouse",
    icon: 'crescent-moon',
    color: '#4b4fc4',
    mouse: 'move',
    intro:
      "Mueve el mouse para encontrar la luna y sus amigos. Mantén la luz un instante sobre cada dibujo.",
    tiers: ["La luna y tres amigos grandes.", "Cinco objetivos.", "Seis amigos de la noche.", "Siete objetivos en otros lugares.", "Ocho dibujos y menos luz.", "Diez objetivos con una linterna pequeña."],
  },
  {
    id: 'ballons',
    title: "Globos",
    skill: "Clic izquierdo",
    icon: 'balloon',
    color: '#ff4f87',
    mouse: 'left',
    intro:
      "Coloca el puntero sobre un globo y presiona una vez el botón izquierdo.",
    tiers: ["Globos grandes.", "Globos más rápidos.", "¡Solo los globos rojos!", "Ahora busca los azules.", "Explota solo los amarillos.", "El reto de los globos verdes."],
  },
  {
    id: 'geschenke',
    title: "Regalos",
    skill: "Doble clic",
    icon: 'wrapped-gift',
    color: '#8a6bff',
    mouse: 'double',
    unlocks: 'doubleClick',
    intro:
      "Abre los regalos con dos clics rápidos del botón izquierdo.",
    tiers: ["Cuatro regalos grandes.", "Seis regalos.", "Ocho regalos y doble clic ágil.", "Nueve sorpresas en tres filas.", "Diez regalos más pequeños.", "Doce sorpresas para abrir."],
  },
  {
    id: 'fuettern',
    title: "Alimenta animales",
    skill: "Arrastrar y soltar",
    icon: 'carrot',
    color: '#2fbf62',
    mouse: 'drag',
    unlocks: 'moveWindows',
    intro:
      "Mantén presionado el botón izquierdo y lleva la comida al animal correcto. Suelta el botón.",
    tiers: ["Dos animales.", "Tres animales.", "Cuatro animales.", "Cinco parejas de dibujos.", "Seis animales y piezas pequeñas.", "Siete parejas para arrastrar."],
  },
  {
    id: 'weg',
    title: "Camino de la abeja",
    skill: "Precisión",
    icon: 'honeybee',
    color: '#f5a524',
    mouse: 'move',
    intro:
      "Lleva la abeja por el camino hasta la flor.",
    tiers: ["Camino ancho.", "Camino curvo.", "Más curvas.", "Viaja de derecha a izquierda.", "Sigue un camino invertido.", "La ruta de los grandes giros."],
  },
  {
    id: 'farben',
    title: "Colores mágicos",
    skill: "Clic derecho",
    icon: 'artist-palette',
    color: '#ff7a2f',
    mouse: 'right',
    unlocks: 'rightClick',
    intro:
      "Haz clic derecho en una parte de la imagen y elige un color del menú.",
    tiers: ["Colorea libremente.", "Copia el modelo.", "Busca colores en el submenú.", "Una casa mirando al otro lado.", "Pinta también la nube.", "Completa la cerca y todos los detalles."],
  },
  {
    id: 'tauchgang',
    title: "Bajo el mar",
    skill: "Scroll",
    icon: 'tropical-fish',
    color: '#14b0d4',
    mouse: 'wheel',
    intro:
      "Gira la rueda del mouse para subir y bajar. Encuentra los animales del mar.",
    tiers: ["Tres animales.", "Cinco animales en orden.", "Siete animales.", "Ocho vecinos del mar.", "Diez búsquedas hacia arriba y abajo.", "Doce animales en el mar profundo."],
  },
  {
    id: 'fenster',
    title: "Ventanas",
    skill: "Mover y cerrar ventanas",
    icon: 'laptop',
    color: '#5b6cff',
    mouse: 'drag',
    unlocks: 'windowControls',
    intro:
      "Arrastra la barra de la ventana hasta el marco. Aprende a usar sus botones.",
    tiers: ["Mueve la ventana.", "Cambia su tamaño.", "Minimiza, restaura y cierra.", "Lleva la ventana a otro marco.", "Haz una ventana más alta.", "Combina maximizar, restaurar, minimizar y cerrar."],
  },
];
