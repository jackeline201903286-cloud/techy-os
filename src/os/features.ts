import type { EmojiName } from '../core/emoji';
import type { Feature } from '../core/profile';

/** Was Flinn sagt, wenn der Desktop etwas Neues kann. */
export const FEATURE_INFO: Record<Feature, { title: string; text: string; icon: EmojiName }> = {
  doubleClick: {
    title: '¡Desbloqueaste el doble clic!',
    text: 'Ahora abre los iconos del escritorio con dos clics rápidos.',
    icon: 'wrapped-gift',
  },
  moveWindows: {
    title: '¡Puedes mover ventanas!',
    text: 'Arrastra la barra de arriba de una ventana para moverla. También puedes arrastrar las carpetas del escritorio para ordenarlas.',
    icon: 'computer-mouse',
  },
  rightClick: {
    title: '¡Desbloqueaste el clic derecho!',
    text: 'Haz clic derecho en el escritorio para abrir un menú.',
    icon: 'artist-palette',
  },
  windowControls: {
    title: '¡Puedes usar los botones de ventanas!',
    text: 'Usa los botones para minimizar, maximizar y cerrar ventanas.',
    icon: 'laptop',
  },
};
