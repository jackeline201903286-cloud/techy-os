import {describe,expect,it} from 'vitest';
import {makeRunner,runnerJump,runnerStep,runnerScore,runnerCanFinish,RUNNER_X} from './runner-model';
describe('Dino a la carrera',()=>{
 it('starts with no points and cannot reward a run without an obstacle or a jump',()=>{
  let state=makeRunner(1);
  expect(runnerCanFinish(state)).toBe(false);
  for(let frame=0;frame<250&&!state.over;frame++)state=runnerStep(state);
  expect(state.over).toBe(true);expect(state.jumps).toBe(0);expect(runnerScore(state)).toBe(0);expect(runnerCanFinish(state)).toBe(false);
 });
 it('accepts one grounded jump, rejects repeated airborne jumps and lands gently',()=>{
  let state=runnerJump(makeRunner(3));
  expect(state.jumps).toBe(1);expect(runnerJump(state)).toBe(state);
  for(let i=0;i<24;i++)state=runnerStep({...state,spawnIn:10});
  expect(state.height).toBe(0);expect(state.velocity).toBe(0);
  expect(runnerJump(state).jumps).toBe(2);
 });
 it('clears an obstacle by jumping and scores it once',()=>{
  let state=makeRunner(3);
  state={...state,spawnIn:10,obstacles:[{id:1,x:RUNNER_X+85,width:32,height:36,passed:false}]};
  state=runnerJump(state);
  for(let i=0;i<25&&!state.over;i++)state=runnerStep(state);
  expect(state.over).toBe(false);expect(state.cleared).toBe(1);expect(runnerScore(state)).toBe(10);expect(runnerCanFinish(state)).toBe(true);
  for(let i=0;i<20;i++)state=runnerStep({...state,spawnIn:10});
  expect(state.cleared).toBe(1);
 });
 it('detects a stump collision and freezes a finished run',()=>{
  const state={...makeRunner(2),obstacles:[{id:1,x:RUNNER_X+30,width:32,height:36,passed:false}]};
  const crashed=runnerStep(state);
  expect(crashed.over).toBe(true);expect(runnerStep(crashed)).toBe(crashed);expect(runnerJump(crashed)).toBe(crashed);
 });
 it('keeps generated obstacles beatable even after reaching the maximum speed',()=>{
  let state=makeRunner(2026);
  for(let frame=0;frame<15000&&!state.over&&state.cleared<40;frame++){
    const next=state.obstacles.find(o=>!o.passed&&o.x+o.width>RUNNER_X);
    if(next&&next.x-(RUNNER_X+43)<40&&next.x>RUNNER_X)state=runnerJump(state);
    state=runnerStep(state);
  }
  expect(state.over).toBe(false);expect(state.cleared).toBe(40);expect(state.jumps).toBeGreaterThanOrEqual(40);
 });
 it('is deterministic and ignores invalid or negative elapsed times',()=>{
  const original=makeRunner(71);
  expect(runnerStep(original,NaN)).toBe(original);expect(runnerStep(original,-1)).toBe(original);
  let a=original,b=makeRunner(71);
  for(let i=0;i<25;i++){a=runnerStep(a);b=runnerStep(b);}
  expect(a).toEqual(b);expect(original.obstacles).toEqual([]);
  expect(runnerStep(original,500)).toEqual(runnerStep(original,50));
 });
});
