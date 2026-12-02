import { describe, expect, it } from 'vitest';
import { makeBlocks,blockAction,fits,BLOCK_H,BLOCK_W,makeSnake,snakeStep,SNAKE_W,SNAKE_H } from './arcade';
describe('Techy Arcade',()=>{
 it('limita piezas a la rejilla y mantiene el tablero',()=>{let s=makeBlocks(21);for(let i=0;i<100&&!s.over;i++){s=blockAction(s,'left');s=blockAction(s,'rotate');s=blockAction(s,'drop');expect(s.board.length).toBe(BLOCK_H);expect(s.board.every(r=>r.length===BLOCK_W)).toBe(true);if(!s.over)expect(fits(s,s.shape,s.x,s.y)).toBe(true);}});
 it('elimina filas completas',()=>{let s=makeBlocks(7);s={...s,shape:[{x:0,y:0},{x:1,y:0}],x:0,y:0,board:s.board.map((r,i)=>i===BLOCK_H-1?[0,0,...Array(BLOCK_W-2).fill(1)]:r)};s=blockAction(s,'drop');expect(s.lines).toBe(1);expect(s.pieces).toBe(1);expect(s.board.flat().every(v=>v===0)).toBe(true);});
 it('no permite invertir el movimiento de la serpiente',()=>{const s=makeSnake(10);const n=snakeStep({...s,food:{x:8,y:7}},{x:-1,y:0});expect(n.body[0]).toEqual({x:4,y:4});});
 it('suma puntos y aumenta la longitud al comer',()=>{const s=makeSnake(10);const n=snakeStep({...s,food:{x:4,y:4}});expect(n.score).toBe(1);expect(n.body.length).toBe(4);expect(n.body.some(p=>p.x===n.food.x&&p.y===n.food.y)).toBe(false);});
 it.each([{x:0,y:3,dx:-1,dy:0},{x:SNAKE_W-1,y:3,dx:1,dy:0},{x:4,y:0,dx:0,dy:-1},{x:4,y:SNAKE_H-1,dx:0,dy:1}])('termina al tocar el borde en $x,$y sin aparecer al otro lado',({x,y,dx,dy})=>{
  const state={...makeSnake(10),body:[{x,y},{x:x-dx,y:y-dy},{x:x-dx*2,y:y-dy*2}],dir:{x:dx,y:dy},food:{x:7,y:7}};
  const next=snakeStep(state);expect(next.over).toBe(true);expect(next.reason).toBe('edge');expect(next.body).toEqual(state.body);expect(next.score).toBe(0);expect(snakeStep(next)).toBe(next);
 });
 it('termina al tocar el cuerpo y permite entrar en la casilla que deja libre la cola',()=>{
  const body=[{x:3,y:3},{x:3,y:4},{x:4,y:4},{x:4,y:3},{x:5,y:3}];
  const state={...makeSnake(10),body,dir:{x:0,y:-1},food:{x:7,y:7}};
  expect(snakeStep(state,{x:1,y:0}).reason).toBe('body');
  const tail={...state,body:body.slice(0,-1)};
  expect(snakeStep(tail,{x:1,y:0}).over).toBe(false);
 });
 it('ignora direcciones diagonales o vacías',()=>{
  const state=makeSnake(10);
  expect(snakeStep(state,{x:1,y:1}).body[0]).toEqual({x:4,y:4});
  expect(snakeStep(state,{x:0,y:0}).body[0]).toEqual({x:4,y:4});
 });
});
