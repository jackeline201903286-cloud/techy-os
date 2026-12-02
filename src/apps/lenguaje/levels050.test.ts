import { describe,expect,it } from 'vitest';
import { TIERS } from '../shared/levelTypes';
import { letterRounds,wordRounds,assemblyWords,letterTiles,validLetterDrop,SHORT_READINGS } from './model';
import { readingAtTier } from './readingLevels';
const rng=()=>.37;
describe('Español: seis niveles reales',()=>{
 it('ofrece variantes, opciones únicas y una respuesta para cada letra o palabra',()=>{
  expect(new Set(TIERS.map(t=>JSON.stringify(letterRounds(rng,t)))).size).toBe(6);
  for(const tier of TIERS){for(const question of letterRounds(rng,tier)){expect(new Set(question.choices).size).toBe(question.choices.length);expect(question.choices.filter(c=>c===question.answer)).toHaveLength(1);expect(question.answer).toBe(question.upper?question.prompt.toLowerCase():question.prompt.toUpperCase());}for(const kind of ['initial','word']as const){for(const question of wordRounds(kind,rng,tier)){expect(new Set(question.choices).size).toBe(question.choices.length);expect(question.choices.filter(c=>c===question.answer)).toHaveLength(1);if(kind==='initial')expect(question.word.text[question.letterIndex].toLowerCase()).toBe(question.answer.toLowerCase());}}}
 });
 it('cada palabra larga, minúscula o con tilde se construye sin reutilizar piezas',()=>{
  expect(new Set(TIERS.map(t=>JSON.stringify(assemblyWords(rng,t)))).size).toBe(6);
  for(const tier of TIERS)for(const word of assemblyWords(rng,tier)){const tiles=letterTiles(word,rng),slots:(string|null)[]=tiles.map(()=>null);for(let i=0;i<word.text.length;i++){const tile=tiles.find(t=>t.letter===word.text[i]&&!slots.includes(t.id))!;expect(validLetterDrop(word.text,slots,tiles,tile.id,i)).toBe(true);slots[i]=tile.id;}expect(slots.every(Boolean)).toBe(true);}
 });
 it('las seis lecturas tienen seis pares distintos de comprensión y conservan el texto disponible',()=>{
  for(const story of SHORT_READINGS){const variants=TIERS.map(t=>readingAtTier(story.id,t));expect(new Set(variants.map(v=>JSON.stringify(v.questions))).size).toBe(6);for(const reading of variants){expect(reading.pages).toEqual(story.pages);expect(reading.questions).toHaveLength(2);for(const question of reading.questions){expect(question.choices).toHaveLength(3);expect(new Set(question.choices).size).toBe(3);expect(question.choices.filter(c=>c===question.answer)).toHaveLength(1);}}}
 });
});
