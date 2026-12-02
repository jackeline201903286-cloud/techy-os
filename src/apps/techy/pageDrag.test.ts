import { describe, expect, it } from 'vitest';
import { closeToTarget, insideDropZone, moveFromPointer, pageOrderDrop, unit } from './pageDrag';

describe('páginas y ventanas: coordenadas de arrastre', () => {
  it('normaliza por el espacio disponible y mantiene la ventana dentro del área', () => {
    const moved = moveFromPointer({ x: .2, y: .1 }, { x: 120, y: 40 }, { x: 300, y: 200 });
    expect(moved.x).toBeCloseTo(.6);
    expect(moved.y).toBeCloseTo(.3);
    expect(moveFromPointer({ x: .5, y: .5 }, { x: 2000, y: -1000 }, { x: 300, y: 200 })).toEqual({ x: 1, y: 0 });
  });
  it('conserva ejes inmóviles y evita divisiones por cero', () => {
    expect(moveFromPointer({ x: .5, y: .2 }, { x: 100, y: 30 }, { x: 0, y: 100 })).toEqual({ x: .5, y: .5 });
    expect(moveFromPointer({ x: .5, y: .2 }, { x: 100, y: 30 }, { x: 0, y: 0 })).toEqual({ x: .5, y: .2 });
  });
  it('el mapa avanza a la derecha al arrastrar su contenido a la izquierda', () => {
    expect(moveFromPointer({ x: .2, y: 0 }, { x: -100, y: 60 }, { x: 500, y: 0 }, true)).toEqual({ x: .4, y: 0 });
  });
  it('no acepta estar cerca en un solo eje', () => {
    expect(closeToTarget({ x: .9, y: .9 }, { x: 1, y: 1 })).toBe(true);
    expect(closeToTarget({ x: .9, y: .5 }, { x: 1, y: 1 })).toBe(false);
    expect(unit(Infinity)).toBe(0);
  });
  it('solo coloca páginas válidas, en su espacio y una sola vez', () => {
    expect(pageOrderDrop(2, 2, [1], 3)).toBe(true);
    expect(pageOrderDrop(2, 1, [1], 3)).toBe(false);
    expect(pageOrderDrop(2, 2, [1, 2], 3)).toBe(false);
    expect(pageOrderDrop(4, 4, [], 3)).toBe(false);
    expect(pageOrderDrop(1.5, 1.5, [], 3)).toBe(false);
    expect(insideDropZone({ x: 40, y: 50 }, { left: 10, right: 60, top: 30, bottom: 90 })).toBe(true);
    expect(insideDropZone({ x: 9, y: 50 }, { left: 10, right: 60, top: 30, bottom: 90 })).toBe(false);
  });
});
