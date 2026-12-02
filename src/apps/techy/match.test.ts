import {describe,it,expect} from 'vitest';
import {makeBoard,hint,matches,neighbor,settle,swap} from './match';
describe('Dulces de colores',()=>{it('genera tableros jugables y resuelve combinaciones',()=>{for(let i=0;i<80;i++){const b=makeBoard();expect(matches(b)).toHaveLength(0);const h=hint(b)!;expect(h).not.toBeNull();expect(neighbor(...h)).toBe(true);const r=settle(swap(b,...h));expect(r.points).toBeGreaterThanOrEqual(30);expect(matches(r.board)).toHaveLength(0);expect(hint(r.board)).not.toBeNull();}});it('no conecta los extremos de dos filas',()=>expect(neighbor(5,6)).toBe(false));});
