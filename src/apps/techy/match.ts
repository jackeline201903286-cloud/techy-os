export const SIDE=6;
export const KINDS=5;
export type Board=number[];
export const neighbor=(a:number,b:number)=>a!==b&&a>=0&&b>=0&&a<SIDE*SIDE&&b<SIDE*SIDE&&Math.abs(a%SIDE-b%SIDE)+Math.abs(Math.floor(a/SIDE)-Math.floor(b/SIDE))===1;
export function matches(board:Board):number[]{
 const found=new Set<number>();
 for(let r=0;r<SIDE;r++)for(let c=0;c<SIDE;c++){
  const i=r*SIDE+c,v=board[i];
  if(c+2<SIDE&&v===board[i+1]&&v===board[i+2]){found.add(i);found.add(i+1);found.add(i+2);}
  if(r+2<SIDE&&v===board[i+SIDE]&&v===board[i+2*SIDE]){found.add(i);found.add(i+SIDE);found.add(i+2*SIDE);}
 }
 return [...found];
}
export function swap(board:Board,a:number,b:number):Board{const next=[...board];[next[a],next[b]]=[next[b],next[a]];return next;}
export function hint(board:Board):[number,number]|null{for(let i=0;i<board.length;i++)for(const j of [i+1,i+SIDE])if(neighbor(i,j)&&matches(swap(board,i,j)).length)return[i,j];return null;}
const randomKind=()=>Math.floor(Math.random()*KINDS);
export function makeBoard():Board{
 for(let attempt=0;attempt<100;attempt++){
  const board:Board=[];for(let i=0;i<SIDE*SIDE;i++){
   const options=Array.from({length:KINDS},(_,k)=>k).filter(v=>!(i%SIDE>=2&&board[i-1]===v&&board[i-2]===v)&&!(i>=2*SIDE&&board[i-SIDE]===v&&board[i-2*SIDE]===v));
   board.push(options[Math.floor(Math.random()*options.length)]);
  }
  if(hint(board))return board;
 }
 return [0,1,0,2,3,4,1,0,1,3,4,0,2,3,4,0,1,2,3,4,0,1,2,3,4,0,1,2,3,4,0,1,2,3,4,0];
}
export function settle(board:Board):{board:Board;points:number}{
 let next=[...board],points=0;
 for(let cascade=0;cascade<50;cascade++){
  const hit=matches(next);if(!hit.length)return {board:hint(next)?next:makeBoard(),points};
  points+=hit.length*10;const removed=new Set(hit);
  for(let c=0;c<SIDE;c++){
   const col:number[]=[];for(let r=SIDE-1;r>=0;r--){const i=r*SIDE+c;if(!removed.has(i))col.push(next[i]);}
   while(col.length<SIDE)col.push(randomKind());for(let r=SIDE-1;r>=0;r--)next[r*SIDE+c]=col[SIDE-1-r];
  }
 }
 return {board:makeBoard(),points};
}
