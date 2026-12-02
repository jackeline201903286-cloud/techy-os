export type Cell = {x:number;y:number};
export const BLOCK_W=8, BLOCK_H=12;
const SHAPES:Cell[][]=[ [{x:0,y:0},{x:1,y:0},{x:0,y:1},{x:1,y:1}], [{x:0,y:0},{x:1,y:0},{x:2,y:0}], [{x:0,y:0},{x:0,y:1},{x:1,y:1}], [{x:0,y:0},{x:1,y:0},{x:2,y:0},{x:1,y:1}], [{x:0,y:0},{x:1,y:0}] ];
export type Blocks={board:number[][];shape:Cell[];color:number;x:number;y:number;seed:number;pieces:number;lines:number;over:boolean};
export function spawn(s:Blocks):Blocks {const seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;const index=seed%SHAPES.length;const n={...s,seed,shape:SHAPES[index],color:index+1,x:Math.floor(BLOCK_W/2)-1,y:0};return {...n,over:!fits(n,n.shape,n.x,n.y)};}
export function makeBlocks(seed:number):Blocks{return spawn({board:Array.from({length:BLOCK_H},()=>Array<number>(BLOCK_W).fill(0)),shape:[],color:1,x:0,y:0,seed,pieces:0,lines:0,over:false});}
export function fits(s:Blocks,shape:Cell[],x:number,y:number){return shape.every(p=>p.x+x>=0&&p.x+x<BLOCK_W&&p.y+y>=0&&p.y+y<BLOCK_H&&!s.board[p.y+y][p.x+x]);}
export function blockAction(s:Blocks,action:'left'|'right'|'rotate'|'down'|'drop'):Blocks{
 if(s.over)return s;
 if(action==='left'||action==='right'){const x=s.x+(action==='left'?-1:1);return fits(s,s.shape,x,s.y)?{...s,x}:s;}
 if(action==='rotate'){const rotated=s.shape.map(p=>({x:-p.y,y:p.x}));const minX=Math.min(...rotated.map(p=>p.x)),minY=Math.min(...rotated.map(p=>p.y));const shape=rotated.map(p=>({x:p.x-minX,y:p.y-minY}));for(const shift of [0,-1,1,-2,2])if(fits(s,shape,s.x+shift,s.y))return {...s,shape,x:s.x+shift};return s;}
 let y=s.y;if(action==='down'&&fits(s,s.shape,s.x,y+1))return {...s,y:y+1};if(action==='drop')while(fits(s,s.shape,s.x,y+1))y++;
 const board=s.board.map(r=>[...r]);for(const p of s.shape)board[p.y+y][p.x+s.x]=s.color;const keep=board.filter(row=>row.some(v=>v===0));const cleared=BLOCK_H-keep.length;return spawn({...s,board:[...Array.from({length:cleared},()=>Array<number>(BLOCK_W).fill(0)),...keep],lines:s.lines+cleared,pieces:s.pieces+1});
}
export const SNAKE_W=10,SNAKE_H=8;
export type Snake={body:Cell[];dir:Cell;food:Cell;seed:number;score:number;over:boolean;reason?:'edge'|'body'|'full'};
function foodAt(body:Cell[],seed:number):Cell {const empty=Array.from({length:SNAKE_W*SNAKE_H},(_,i)=>({x:i%SNAKE_W,y:Math.floor(i/SNAKE_W)})).filter(p=>!body.some(q=>q.x===p.x&&q.y===p.y));return empty[seed%empty.length]??{x:-1,y:-1};}
export function makeSnake(seed:number):Snake{const body=[{x:3,y:4},{x:2,y:4},{x:1,y:4}];return {body,dir:{x:1,y:0},food:foodAt(body,seed>>>0),seed:seed>>>0,score:0,over:false};}
export function snakeStep(s:Snake,dir=s.dir):Snake {
 if(s.over)return s;
 const cardinal=Number.isInteger(dir.x)&&Number.isInteger(dir.y)&&Math.abs(dir.x)+Math.abs(dir.y)===1;
 const reverse=dir.x===-s.dir.x&&dir.y===-s.dir.y;
 const d=cardinal&&!reverse?dir:s.dir;
 const head={x:s.body[0].x+d.x,y:s.body[0].y+d.y};
 if(head.x<0||head.y<0||head.x>=SNAKE_W||head.y>=SNAKE_H)return {...s,dir:d,over:true,reason:'edge'};
 const eat=head.x===s.food.x&&head.y===s.food.y,rest=eat?s.body:s.body.slice(0,-1);
 if(rest.some(p=>p.x===head.x&&p.y===head.y))return {...s,dir:d,over:true,reason:'body'};
 const body=[head,...rest],seed=(Math.imul(s.seed,1664525)+1013904223)>>>0,full=body.length===SNAKE_W*SNAKE_H;
 return {...s,dir:d,body,score:s.score+Number(eat),seed,food:eat?foodAt(body,seed):s.food,over:full,...(full?{reason:'full' as const}:{})};
}
