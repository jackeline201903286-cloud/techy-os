export const RUNNER_WIDTH=720, RUNNER_HEIGHT=280, RUNNER_GROUND=224, RUNNER_X=102;
export const RUNNER_STEP_MS=40;
export type RunnerObstacle={id:number;x:number;width:number;height:number;passed:boolean};
export type RunnerState={height:number;velocity:number;distance:number;cleared:number;jumps:number;spawnIn:number;seed:number;nextId:number;obstacles:RunnerObstacle[];over:boolean};
const randomSeed=(seed:number)=>(Math.imul(seed,1664525)+1013904223)>>>0;
export function makeRunner(seed:number):RunnerState {
  return {height:0,velocity:0,distance:0,cleared:0,jumps:0,spawnIn:.8,seed:seed>>>0,nextId:1,obstacles:[],over:false};
}
export function runnerJump(state:RunnerState):RunnerState {
  if(state.over||state.height>.1||state.velocity!==0)return state;
  return {...state,velocity:425,jumps:state.jumps+1};
}
export function runnerScore(state:RunnerState):number {return state.cleared*10;}
export function runnerCanFinish(state:RunnerState):boolean {return state.jumps>0&&state.cleared>0;}
export function runnerStep(state:RunnerState,ms=RUNNER_STEP_MS):RunnerState {
  if(state.over||!Number.isFinite(ms)||ms<=0)return state;
  // Bound the integration step, so a delayed frame never teleports through a stump.
  const dt=Math.min(50,ms)/1000,speed=Math.min(300,174+state.cleared*5);
  const velocity=state.velocity-1050*dt;
  const height=Math.max(0,state.height+state.velocity*dt-525*dt*dt);
  const nextVelocity=height===0?0:velocity;
  let seed=state.seed,nextId=state.nextId,spawnIn=state.spawnIn-dt;
  let obstacles=state.obstacles.map(obstacle=>({...obstacle,x:obstacle.x-speed*dt}));
  if(spawnIn<=0) {
    seed=randomSeed(seed);
    obstacles.push({id:nextId++,x:RUNNER_WIDTH+26,width:28+seed%13,height:27+(seed>>>8)%18,passed:false});
    spawnIn=1.65+((seed>>>16)%80)/100;
  }
  const player={left:RUNNER_X+10,right:RUNNER_X+43,top:RUNNER_GROUND-height-49,bottom:RUNNER_GROUND-height-4};
  const hit=obstacles.some(obstacle=>player.right>obstacle.x+5&&player.left<obstacle.x+obstacle.width-4&&player.bottom>RUNNER_GROUND-obstacle.height+4&&player.top<RUNNER_GROUND-2);
  if(hit)return {...state,height,velocity:nextVelocity,distance:state.distance+speed*dt,obstacles,seed,nextId,spawnIn,over:true};
  let cleared=state.cleared;
  obstacles=obstacles.map(obstacle=>{
    if(!obstacle.passed&&obstacle.x+obstacle.width<RUNNER_X+8){cleared++;return {...obstacle,passed:true};}
    return obstacle;
  }).filter(obstacle=>obstacle.x+obstacle.width>-30);
  return {...state,height,velocity:nextVelocity,distance:state.distance+speed*dt,cleared,obstacles,seed,nextId,spawnIn};
}
