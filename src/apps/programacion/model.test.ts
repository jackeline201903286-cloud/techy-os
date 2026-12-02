import { describe, expect, it } from 'vitest';
import { initialActor, initialBlocks, MAX_ACTIONS, MAX_BLOCKS, PUZZLES, PUZZLE_LEVELS, puzzlesForTier, reorderBlock, runProgram, type Block, type Mode, type World } from './model';
import type { Tier } from '../shared/levelTypes';

const world: World = { size: 5, start: { x: 0, y: 4 }, goal: { x: 3, y: 1 }, walls: [] };
const action = (kind: 'right' | 'left' | 'up' | 'down', id: string = kind): Block => ({ kind, id });

describe('the finite programming language', () => {
  it('repeats the whole group, in order, and reports the parent block and iteration', () => {
    const result = runProgram([{ id: 'stairs', kind: 'repeat', times: 3, body: ['right', 'up'] }], world);
    expect(result.status).toBe('ok');
    expect(result.atGoal).toBe(true);
    expect(result.steps.map(step => step.action)).toEqual(['right', 'up', 'right', 'up', 'right', 'up']);
    expect(result.steps.map(step => step.iteration)).toEqual([1, 1, 2, 2, 3, 3]);
    expect(result.steps.every(step => step.blockId === 'stairs')).toBe(true);
  });

  it('stops at the boundary, never runs later instructions and preserves the previous position', () => {
    const result = runProgram([action('left'), action('right')], world);
    expect(result.status).toBe('edge');
    expect(result.steps).toHaveLength(1);
    expect(result.steps[0].blocked).toBe('edge');
    expect(result.actor).toEqual(initialActor(world));
  });

  it('stops in front of a wall rather than moving through it', () => {
    const result = runProgram([action('right'), action('up')], { ...world, walls: [{ x: 1, y: 4 }] });
    expect(result.status).toBe('wall');
    expect(result.steps).toHaveLength(1);
    expect(result.actor.x).toBe(0);
    expect(result.actor.y).toBe(4);
  });

  it('requires ending at the goal, rather than merely passing over it', () => {
    const result = runProgram([action('right', 'a'), action('right', 'b')], { ...world, goal: { x: 1, y: 4 } });
    expect(result.status).toBe('ok');
    expect(result.atGoal).toBe(false);
  });

  it('can animate a loop without moving and does not leak state between runs', () => {
    const program: Block[] = [{ id: 'dance', kind: 'repeat', times: 3, body: ['jump', 'color', 'say'] }];
    const before = JSON.stringify({ world, program });
    const first = runProgram(program, world);
    expect(first.actor).toEqual({ ...world.start, jumps: 3, color: 0, bubble: true });
    expect(runProgram(program, world)).toEqual(first);
    expect(runProgram([action('right')], world).actor).toEqual({ x: 1, y: 4, jumps: 0, color: 0, bubble: false });
    expect(JSON.stringify({ world, program })).toBe(before);
  });

  it('rejects empty programs and excessive expansion before taking any step', () => {
    expect(runProgram([], world).status).toBe('empty');
    const overBlocks = Array.from({ length: MAX_BLOCKS + 1 }, (_, i): Block => ({ kind: 'jump', id: String(i) }));
    expect(runProgram(overBlocks, world)).toMatchObject({ status: 'limit', steps: [] });
    const overActions = Array.from({ length: 5 }, (_, i): Block => ({ id: String(i), kind: 'repeat', times: 3, body: ['jump', 'jump', 'jump', 'jump'] }));
    expect(MAX_ACTIONS).toBeLessThan(60);
    expect(runProgram(overActions, world)).toMatchObject({ status: 'limit', steps: [] });
  });

  it('rejects malformed repeats, including nested loops, instead of hanging', () => {
    for (const block of [
      { id: 'bad', kind: 'repeat', times: 0, body: ['up'] },
      { id: 'bad', kind: 'repeat', times: 3, body: [] },
      { id: 'bad', kind: 'repeat', times: 3, body: ['repeat'] },
    ]) expect(runProgram([block as Block], world)).toMatchObject({ status: 'invalid', steps: [] });
  });
});

describe('guided programming scenes', () => {
  it('provides 12 solvable maps within both code limits', () => {
    const maps = Object.values(PUZZLES).flat();
    expect(maps).toHaveLength(12);
    for (const map of maps) {
      const result = runProgram(map.solution, map);
      expect(result.status, map.instruction).toBe('ok');
      expect(result.atGoal, map.instruction).toBe(true);
      expect(result.steps.length).toBeLessThanOrEqual(MAX_ACTIONS);
      expect(map.solution.length).toBeLessThanOrEqual(MAX_BLOCKS);
    }
  });

  it('starts every repair puzzle with a program that needs changing', () => {
    for (const map of PUZZLES.depurar) {
      const result = runProgram(initialBlocks(map), map);
      expect(result.status === 'ok' && result.atGoal, map.instruction).toBe(false);
    }
  });

  it('starts other guided maps empty and uses real repeat solutions for the repetition lesson', () => {
    for (const mode of ['flechas', 'caminos', 'repetir'] as Mode[]) {
      for (const map of PUZZLES[mode]) expect(initialBlocks(map)).toEqual([]);
    }
    expect(PUZZLES.repetir.every(map => map.solution.some(block => block.kind === 'repeat'))).toBe(true);
  });
});

describe('dragging code blocks', () => {
  const blocks = [action('right', 'a'), action('up', 'b'), action('left', 'c')];
  it('moves an existing block before the drop boundary or to the end without duplication', () => {
    expect(reorderBlock(blocks, 'c', 0).map(block => block.id)).toEqual(['c', 'a', 'b']);
    expect(reorderBlock(blocks, 'a', 3).map(block => block.id)).toEqual(['b', 'c', 'a']);
    expect(reorderBlock(blocks, 'a', 2).map(block => block.id)).toEqual(['b', 'a', 'c']);
    expect(blocks.map(block => block.id)).toEqual(['a', 'b', 'c']);
  });
  it('ignores unknown blocks and keeps adjacent self drops stable', () => {
    expect(reorderBlock(blocks, 'missing', 0)).toEqual(blocks);
    expect(reorderBlock(blocks, 'b', 1)).toEqual(blocks);
    expect(reorderBlock(blocks, 'b', 2)).toEqual(blocks);
  });
});

describe('six programming tiers',()=>{
  it('all 72 maps have legal solutions, valid bounds and unique instruction IDs',()=>{
    const maps=Object.values(PUZZLE_LEVELS).flatMap(levels=>Object.values(levels).flat());
    expect(maps).toHaveLength(72);
    for(const map of maps){const result=runProgram(map.solution,map);expect(result.status,map.instruction).toBe('ok');expect(result.atGoal,map.instruction).toBe(true);expect(map.solution.length).toBeLessThanOrEqual(MAX_BLOCKS);expect(result.steps.length).toBeLessThanOrEqual(MAX_ACTIONS);expect(new Set(map.solution.map(b=>b.id)).size).toBe(map.solution.length);expect(map.walls.some(w=>w.x===map.start.x&&w.y===map.start.y)).toBe(false);expect(map.walls.some(w=>w.x===map.goal?.x&&w.y===map.goal?.y)).toBe(false);}
  });
  it('repair tasks are actually broken and repetition tasks use real repeated groups at every tier',()=>{
    for(const tier of [1,2,3,4,5,6] as Tier[]){for(const map of puzzlesForTier('depurar',tier)){const result=runProgram(initialBlocks(map),map);expect(result.status==='ok'&&result.atGoal).toBe(false);}for(const map of puzzlesForTier('repetir',tier))expect(map.solution.some(b=>b.kind==='repeat')).toBe(true);}
  });
  it('preserves the original first tier and supplies six different collections for each mode',()=>{
    for(const mode of ['flechas','caminos','repetir','depurar'] as Mode[]){expect(puzzlesForTier(mode,1)).toBe(PUZZLES[mode]);expect(new Set(([1,2,3,4,5,6] as Tier[]).map(t=>JSON.stringify(puzzlesForTier(mode,t)))).size).toBe(6);}
  });
});
