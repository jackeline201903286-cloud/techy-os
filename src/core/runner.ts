export const RUNNER_SKINS = [
  {id:'runner-menta',name:'Dino Menta',price:0,coat:'#99d3ad',belly:'#e8f5ce',accent:'#69ad9d',detail:'leaf'},
  {id:'runner-nube',name:'Dino Nube',price:45,coat:'#9dc9e9',belly:'#edf8ff',accent:'#719dcc',detail:'cloud'},
  {id:'runner-sol',name:'Dino Sol',price:55,coat:'#f3d58f',belly:'#fff4d9',accent:'#d9a35d',detail:'sun'},
  {id:'runner-pop',name:'Dino Pop',price:65,coat:'#eeb1ce',belly:'#fff0f7',accent:'#be88ba',detail:'bow'},
  {id:'runner-cosmos',name:'Dino Cosmos',price:75,coat:'#bcaee4',belly:'#f1eaff',accent:'#8976bd',detail:'star'},
] as const;
export type RunnerSkin = (typeof RUNNER_SKINS)[number];
export type RunnerSkinId = RunnerSkin['id'];
export const DEFAULT_RUNNER_SKIN: RunnerSkinId = 'runner-menta';
export function runnerSkin(id: unknown): RunnerSkin | undefined { return RUNNER_SKINS.find(skin=>skin.id===id); }
export function canUseRunnerSkin(id: unknown, owned: readonly string[]): boolean {
  const skin=runnerSkin(id);
  return !!skin && (skin.price===0 || owned.includes(skin.id));
}
export function sanitizeRunnerSkin(raw: unknown, owned: readonly string[]): RunnerSkinId {
  return canUseRunnerSkin(raw,owned) ? raw as RunnerSkinId : DEFAULT_RUNNER_SKIN;
}
