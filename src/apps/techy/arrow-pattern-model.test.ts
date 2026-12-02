import {describe,expect,it} from 'vitest';
import {ARROW_DIRECTIONS,answerArrow,arrowCanFinish,makeArrowPattern,nextArrowRound,recallArrows} from './arrow-pattern-model';
describe('Memoria de flechas',()=>{
 it('does not accept inputs or reward points while showing a sequence',()=>{
  const state=makeArrowPattern(8);
  expect(answerArrow(state,state.sequence[0])).toBe(state);expect(arrowCanFinish(state)).toBe(false);expect(nextArrowRound(state)).toBe(state);
 });
 it('grows the same sequence by one direction after each completed round',()=>{
  let state=makeArrowPattern(2026);
  const directions=new Set();
  for(let round=1;round<=30;round++){
   const previous=[...state.sequence];state=recallArrows(state);
   for(const direction of state.sequence){directions.add(direction);state=answerArrow(state,direction);}
   expect(state.phase).toBe('success');expect(state.errors).toBe(0);expect(state.score).toBe(5*round*(round+1)/2);
   expect(arrowCanFinish(state)).toBe(true);state=nextArrowRound(state);
   expect(state.sequence.slice(0,-1)).toEqual(previous);expect(state.sequence).toHaveLength(round+1);
  }
  expect(directions.size).toBe(4);
 });
 it('replays after a mistake, awards only full sequences, and ends at three errors',()=>{
  let state=recallArrows(makeArrowPattern(2));
  state=answerArrow(state,state.sequence[0]);state=recallArrows(nextArrowRound(state));
  const points=state.score;
  state=answerArrow(state,state.sequence[0]);expect(state.score).toBe(points);
  const wrong=ARROW_DIRECTIONS.find(d=>d!==state.sequence[state.index])!;
  state=answerArrow(state,wrong);expect(state.phase).toBe('watch');expect(state.index).toBe(0);expect(state.score).toBe(points);
  const sequence=[...state.sequence];
  for(let error=2;error<=3;error++){
   state=recallArrows(state);state=answerArrow(state,ARROW_DIRECTIONS.find(d=>d!==state.sequence[0])!);
   expect(state.errors).toBe(error);expect(state.sequence).toEqual(sequence);
  }
  expect(state.phase).toBe('over');expect(answerArrow(state,'up')).toBe(state);expect(recallArrows(state)).toBe(state);
 });
 it('cannot collect points by only making mistakes',()=>{
  let state=makeArrowPattern(7);
  for(let i=0;i<3;i++){state=recallArrows(state);state=answerArrow(state,ARROW_DIRECTIONS.find(d=>d!==state.sequence[0])!);}
  expect(state.actions).toBe(3);expect(state.score).toBe(0);expect(arrowCanFinish(state)).toBe(false);
 });
});
