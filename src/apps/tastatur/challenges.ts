import type { Tier } from '../shared/levelTypes';
/** The displayed word and the expected key always use the same normalized letters. */
export function zooChallenge(word:string,tier:Tier,round=0){
 const letters=[...word.normalize('NFC')];
 const index=tier===5?letters.length-1:tier===6?Math.min(letters.length-1,1+round%Math.max(1,letters.length-1)):0;
 const capital=tier===4||(tier===6&&round%2===1);
 const key=capital?letters[index].toLocaleUpperCase('es'):letters[index].toLocaleLowerCase('es');
 const instruction=tier===4?`Escribe la primera letra de ${word} en mayúscula.`:tier===5?`Escribe la última letra de ${word} en minúscula.`:tier===6?`En ${word}, busca la letra número ${index+1}. Escríbela en ${capital?'mayúscula':'minúscula'}.`:tier===3?`${word}. ¿Con qué letra empieza ${word}?`:`${key.toLocaleUpperCase('es')} de ${word}.`;
 return{key,index,exact:tier>=4,instruction};
}
