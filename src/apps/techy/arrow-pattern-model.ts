export const ARROW_DIRECTIONS=['up','right','down','left'] as const;
export type ArrowDirection=(typeof ARROW_DIRECTIONS)[number];
export type ArrowPattern={sequence:ArrowDirection[];index:number;round:number;score:number;errors:number;actions:number;seed:number;phase:'watch'|'input'|'success'|'over'};
const nextSeed=(seed:number)=>(Math.imul(seed,1664525)+1013904223)>>>0;
export function makeArrowPattern(seed:number):ArrowPattern {
  const next=nextSeed(seed);
  return {sequence:[ARROW_DIRECTIONS[(next>>>16)%4]],index:0,round:1,score:0,errors:0,actions:0,seed:next,phase:'watch'};
}
export function recallArrows(state:ArrowPattern):ArrowPattern {return state.phase==='watch'?{...state,index:0,phase:'input'}:state;}
export function answerArrow(state:ArrowPattern,direction:ArrowDirection):ArrowPattern {
  if(state.phase!=='input')return state;
  const actions=state.actions+1;
  if(state.sequence[state.index]!==direction){const errors=state.errors+1;return {...state,index:0,errors,actions,phase:errors>=3?'over':'watch'};}
  const index=state.index+1;
  return {...state,index,actions,phase:index===state.sequence.length?'success':'input',score:state.score+(index===state.sequence.length?state.sequence.length*5:0)};
}
export function nextArrowRound(state:ArrowPattern):ArrowPattern {
  if(state.phase!=='success')return state;
  const seed=nextSeed(state.seed);
  return {...state,index:0,round:state.round+1,seed,sequence:[...state.sequence,ARROW_DIRECTIONS[(seed>>>16)%4]],phase:'watch'};
}
export function arrowCanFinish(state:ArrowPattern):boolean {return state.score>0&&state.actions>0;}
