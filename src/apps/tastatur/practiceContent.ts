import type { EmojiName } from '../../core/emoji';
import type { Tier } from '../shared/levelTypes';
import { WORDS_SHORT, WORDS_LONG, WORDS_CASED, WORDS_ACCENTED, WORDS_ADVANCED, PICTURE_PHRASES, type PictureWord } from './content';
import { sample, type Rng } from '../../core/random';
export type KeyMode='letras'|'imagen'|'especiales'|'palabras';
export interface KeyTask {strokes:string[];label:string;pic?:EmojiName}
export const LETTER_BANKS:readonly string[]=['aeiouñm','bcdfghjklmnpqrstvwxyzñ','0123456789','ABCDEFGHIJKLMNÑOPQRSTUVWXYZ','áéíóúüñ','ÁÉÍÓÚÜÑ¿?¡!@'];
export const SPECIAL_LABELS:Record<string,string>={' ':'Espacio',Enter:'Enter',Backspace:'Borrar',ArrowUp:'Arriba',ArrowDown:'Abajo',ArrowLeft:'Izquierda',ArrowRight:'Derecha'};
const SPECIAL_LEVELS:readonly (readonly (readonly string[])[])[]=[
 [[' '],['Enter'],[' '],['Enter']],
 [['ArrowUp'],['ArrowRight'],['ArrowDown'],['ArrowLeft']],
 [['Backspace'],['Enter'],[' '],['ArrowLeft'],['ArrowRight'],['Backspace']],
 [['ArrowUp','ArrowRight'],['ArrowDown','ArrowLeft'],[' ','Enter'],['Backspace','Enter']],
 [['ArrowLeft','ArrowUp','ArrowRight'],['ArrowDown','ArrowRight','ArrowUp'],[' ','Backspace','Enter'],['ArrowRight','ArrowLeft','Enter']],
 [['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'],[' ','Backspace',' ','Enter'],['ArrowLeft','ArrowLeft','ArrowUp','Enter'],['ArrowDown','ArrowRight','ArrowUp','ArrowLeft']],
];
export const PICTURE_LEVELS:readonly PictureWord[][]=[WORDS_SHORT,WORDS_LONG,WORDS_CASED,WORDS_ACCENTED,WORDS_ADVANCED,PICTURE_PHRASES];
export function keyPracticeTasks(mode:KeyMode,tier:Tier,rng:Rng=Math.random):KeyTask[]{
 if(mode==='especiales')return sample(rng,SPECIAL_LEVELS[tier-1],SPECIAL_LEVELS[tier-1].length).map(strokes=>({strokes:[...strokes],label:strokes.map(k=>SPECIAL_LABELS[k]).join(' → ')}));
 if(mode==='letras')return sample(rng,[...LETTER_BANKS[tier-1]],Math.min(10,tier+6)).map(key=>({strokes:[key],label:key}));
 const pool=mode==='imagen'&&tier===6?WORDS_ADVANCED:PICTURE_LEVELS[tier-1];
 return sample(rng,pool,Math.min(pool.length,5+tier)).map(item=>({strokes:mode==='imagen'?[...item.word].slice(0,tier===6?2:1):[...item.word],label:item.word,pic:item.emoji}));
}
export function fallingWordTasks(tier:Tier,rng:Rng=Math.random){return sample(rng,PICTURE_LEVELS[tier-1],Math.min(PICTURE_LEVELS[tier-1].length,4+tier));}
export function practiceKeyMatches(pressed:string,expected:string,tier:Tier,special=false){return special||tier>=3?pressed.normalize('NFC')===expected:pressed.normalize('NFC').toLocaleUpperCase('es')===expected.toLocaleUpperCase('es');}
