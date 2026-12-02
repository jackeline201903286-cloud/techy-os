import{describe,it,expect}from'vitest';
import{TIERS}from'../shared/levelTypes';
import{TASTATUR_LEVELS}from'./levels';
import{DRILLS}from'./content';
import{zooChallenge}from'./challenges';
import{keyPracticeTasks,fallingWordTasks,practiceKeyMatches}from'./practiceContent';
import{startTyping,typeKey}from'./typing';
const rng=()=>.3;
describe('Teclado: seis niveles en todo el recorrido',()=>{
 it('cada reto tiene seis consignas y las secuencias de dedos cambian',()=>{for(const level of TASTATUR_LEVELS){expect(level.tiers).toHaveLength(6);expect(new Set(level.tiers).size).toBe(6);}expect(new Set(TIERS.map(t=>JSON.stringify(DRILLS[t]))).size).toBe(6);});
 it('cambia las letras iniciales, finales e interiores y exige la forma solicitada',()=>{expect(zooChallenge('niño',1).key).toBe('n');expect(zooChallenge('niño',4).key).toBe('N');expect(zooChallenge('niño',5).key).toBe('o');expect(zooChallenge('niño',6,1)).toMatchObject({key:'Ñ',index:2,exact:true});expect(zooChallenge('búho',6,0).key).toBe('ú');});
 it('los cinco extras tienen seis variantes con entradas terminables',()=>{for(const mode of ['letras','imagen','especiales','palabras']as const){expect(new Set(TIERS.map(t=>JSON.stringify(keyPracticeTasks(mode,t,rng)))).size).toBe(6);for(const tier of TIERS)for(const task of keyPracticeTasks(mode,tier,rng)){expect(task.strokes.length).toBeGreaterThan(0);expect(task.label).not.toContain('undefined');for(const key of task.strokes)expect(practiceKeyMatches(key,key,tier,mode==='especiales')).toBe(true);}}expect(new Set(TIERS.map(t=>JSON.stringify(fallingWordTasks(t,rng)))).size).toBe(6);});
 it('conserva ñ y tildes en NFC sin contar teclas muertas como errores',()=>{const options={caseSensitive:true,insertWrong:true};let state=startTyping('Ñá');expect(typeKey(state,'Dead',options).result).toBe('ignored');state=typeKey(state,'N\u0303',options).state;expect(state.errors).toBe(0);const result=typeKey(state,'a\u0301',options);expect(result.result).toBe('done');expect(result.state.errors).toBe(0);expect(practiceKeyMatches('n\u0303','ñ',5)).toBe(true);expect(practiceKeyMatches('ñ','Ñ',5)).toBe(false);});
});
