import { describe, expect, it } from 'vitest';
import { applyStudioAction, compileStudioScript, defaultStudio, emptyStudio, initialRuntime, MAX_BLOCKS, previewActor, reorderStudioBlock, sanitizeStudio, type StudioBlock } from './model';

describe('estudio de historias: guardado y límites', () => {
  it('conserva los programas separados de bandera y tocar, textos y personajes', () => {
    const p = defaultStudio();
    expect(sanitizeStudio(JSON.parse(JSON.stringify(p)))).toEqual(p);
    expect(previewActor(p.actors[0], 'flag').final.bubble).toBe('¡Hola, Michi!');
    expect(previewActor(p.actors[0], 'tap').final.bubble).toBe('¡Hagamos una historia!');
  });
  it('limita personajes, tamaño de datos y valores sin introducir acciones desconocidas', () => {
    const p = defaultStudio();
    const bad = { ...p, title: 'A'.repeat(100), actors: Array.from({ length: 10 }, () => ({ ...p.actors[0], x: Infinity, y: -100, name: 'N'.repeat(99), programs: { flag: [{ id: 'bad', kind: 'eval', text: 'hack' }, ...Array.from({ length: 20 }, () => ({ id: 'same', kind: 'say', text: 'A'.repeat(200) }))], tap: [] } })) };
    const clean = sanitizeStudio(bad)!;
    expect(clean.title).toHaveLength(32);
    expect(clean.actors).toHaveLength(3);
    expect(new Set(clean.actors.map(a => a.id)).size).toBe(3);
    for (const actor of clean.actors) {
      expect(actor.name).toHaveLength(16);
      expect(actor.x).toBe(50); expect(actor.y).toBe(18);
      expect(actor.programs.flag.length).toBeLessThanOrEqual(MAX_BLOCKS);
      expect(new Set(actor.programs.flag.map(b => b.id)).size).toBe(actor.programs.flag.length);
      expect(actor.programs.flag.every(b => b.kind === 'say' && b.text!.length === 48)).toBe(true);
    }
  });
  it('rechaza esquemas desconocidos y conserva un proyecto vacío válido', () => {
    expect(sanitizeStudio({ version: 2, actors: [] })).toBeUndefined();
    expect(sanitizeStudio({ version: 1, actors: [{}] })).toBeUndefined();
    expect(sanitizeStudio(emptyStudio())).toEqual(emptyStudio());
  });
});

describe('estudio: pasos, repeticiones y actores independientes', () => {
  it('repite todo el grupo en orden con el bloque y vuelta originales', () => {
    const r = compileStudioScript([{ id: 'dance', kind: 'repeat', times: 3, body: [{ kind: 'right' }, { kind: 'jump' }] }]);
    expect(r.steps.map(s => s.action.kind)).toEqual(['right', 'jump', 'right', 'jump', 'right', 'jump']);
    expect(r.steps.map(s => s.iteration)).toEqual([1, 1, 2, 2, 3, 3]);
    expect(r.steps.every(s => s.blockId === 'dance')).toBe(true);
  });
  it('impide expansión excesiva y repeticiones malformadas', () => {
    const many: StudioBlock[] = Array.from({ length: 12 }, (_, i) => ({ id: `r${i}`, kind: 'repeat', times: 3, body: [{ kind: 'jump' }, { kind: 'jump' }, { kind: 'jump' }, { kind: 'jump' }] }));
    expect(compileStudioScript(many).error).toBeTruthy();
    expect(compileStudioScript(many).steps).toHaveLength(0);
    expect(compileStudioScript([{ id: 'bad', kind: 'repeat', times: 2, body: [] }]).error).toBeTruthy();
  });
  it('cada evento de cada actor comienza en su posición propia sin mutar el proyecto', () => {
    const p = defaultStudio(); const before = JSON.stringify(p);
    const first = previewActor(p.actors[0], 'flag');
    const second = previewActor(p.actors[1], 'flag');
    expect(first.final.x).toBe(48);
    expect(second.final.x).toBe(72);
    expect(JSON.stringify(p)).toBe(before);
    expect(previewActor(p.actors[0], 'flag')).toEqual(first);
    expect(second.frames[0].duration).toBe(1200);
  });
  it('mantiene el personaje en escena y permite ocultar, mostrar y cambiar tamaño', () => {
    const actor = emptyStudio().actors[0]; let state = initialRuntime(actor);
    for (let i = 0; i < 30; i++) state = applyStudioAction(state, { kind: 'right' });
    expect(state.x).toBe(88);
    state = applyStudioAction(state, { kind: 'hide' }); expect(state.visible).toBe(false);
    state = applyStudioAction(state, { kind: 'show' }); expect(state.visible).toBe(true);
    for (let i = 0; i < 10; i++) state = applyStudioAction(state, { kind: 'grow' });
    expect(state.scale).toBe(1.35);
    for (let i = 0; i < 20; i++) state = applyStudioAction(state, { kind: 'shrink' });
    expect(state.scale).toBe(.7);
  });
  it('mueve bloques sin duplicarlos y conserva el orden original al soltar sobre sí mismos', () => {
    const blocks: StudioBlock[] = [{ id: 'a', kind: 'right' }, { id: 'b', kind: 'jump' }, { id: 'c', kind: 'hide' }];
    expect(reorderStudioBlock(blocks, 'c', 0).map(b => b.id)).toEqual(['c', 'a', 'b']);
    expect(reorderStudioBlock(blocks, 'a', 3).map(b => b.id)).toEqual(['b', 'c', 'a']);
    expect(reorderStudioBlock(blocks, 'b', 2)).toEqual(blocks);
  });
});
