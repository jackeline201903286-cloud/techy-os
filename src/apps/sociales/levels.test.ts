import { describe, expect, it } from 'vitest';
import { PLACES } from './model';
import { ALL_SEQUENCES, FAMILY_READINGS, PARK_READINGS, canPlaceCard, coexistenceQuestions, isSequenceComplete, mapStops, placeQuestions, readingForTier, sequencesForTier } from './levels';
import { TIERS } from '../shared/levelTypes';
describe('Ciencias sociales: seis niveles con contenido verificable',()=>{
 it('cada pregunta tiene una única respuesta alcanzable y opciones distintas',()=>{
  for(const tier of TIERS){for(const q of [...placeQuestions(tier),...coexistenceQuestions(tier),...readingForTier('park',tier).questions,...readingForTier('family',tier).questions]){expect(q.prompt.trim().length).toBeGreaterThan(8);expect(q.explanation.trim().length).toBeGreaterThan(8);expect(q.choices.length).toBeGreaterThanOrEqual(2);expect(new Set(q.choices.map(c=>c.id)).size).toBe(q.choices.length);expect(q.choices.filter(c=>c.id===q.answer)).toHaveLength(1);}}
 });
 it('hay doce lecturas propias y una variante real por nivel en las seis rutas',()=>{
  expect(new Set([...PARK_READINGS,...FAMILY_READINGS].map(s=>s.title)).size).toBe(12);
  for(const stories of [PARK_READINGS,FAMILY_READINGS])for(const story of stories){expect(story.pages).toHaveLength(3);expect(story.questions).toHaveLength(2);expect(story.pages.every(p=>p.trim().length>10)).toBe(true);}
  for(const getter of [placeQuestions,coexistenceQuestions,mapStops,sequencesForTier])expect(new Set(TIERS.map(t=>JSON.stringify(getter(t)))).size).toBe(6);
  expect(PARK_READINGS[0].pages.join(' ').length).toBeLessThan(PARK_READINGS[5].pages.join(' ').length);
 });
 it('el plano tiene nueve celdas distintas y todos los destinos existen',()=>{
  expect(PLACES).toHaveLength(9);expect(new Set(PLACES.map(p=>`${p.row}:${p.column}`)).size).toBe(9);
  for(const tier of TIERS)for(const stop of mapStops(tier))expect(PLACES.some(p=>p.id===stop.answer)).toBe(true);
  const locations=Object.fromEntries(PLACES.map(p=>[p.id,p]));
  expect(locations.park.row).toBe(locations.plaza.row-1);expect(locations.workshop.column).toBe(locations.plaza.column+1);expect(locations.garden.row).toBe(locations.plaza.row+1);
 });
 it('las rutas complejas y la pregunta sobre el origen corresponden a las coordenadas',()=>{
  function walk(start:string,moves:readonly [number,number][]){let {row,column}=PLACES.find(p=>p.id===start)!;for(const [dy,dx] of moves){row+=dy;column+=dx;}return PLACES.find(p=>p.row===row&&p.column===column)!.id;}
  const six=mapStops(6);expect(six[0].answer).toBe(walk('home',[[-1,0],[-1,0],[0,1]]));expect(six[1].answer).toBe(walk('park',[[0,1],[1,0],[1,0]]));expect(six[2].answer).toBe(walk('community',[[0,-1],[0,-1],[-1,0]]));expect(walk(six[4].answer,[[0,1]])).toBe('workshop');expect(six[5].answer).toBe(walk('plaza',[[1,0],[0,1],[-1,0],[-1,0]]));
 });
 it('las secuencias aceptan el paso correcto y rechazan engaños o datos inválidos',()=>{
  for(const seq of ALL_SEQUENCES){let placed:(string|null)[]=seq.cards.map(()=>null);expect(isSequenceComplete(seq,placed)).toBe(false);expect(canPlaceCard(seq,placed,'inventada',0)).toBe(false);expect(canPlaceCard(seq,placed,seq.cards[0].id,-1)).toBe(false);expect(canPlaceCard(seq,placed,seq.cards[0].id,.5)).toBe(false);expect(canPlaceCard(seq,placed,seq.cards[1].id,0)).toBe(false);
   for(let i=0;i<seq.cards.length;i++){expect(canPlaceCard(seq,placed,seq.cards[i].id,i)).toBe(true);placed=[...placed];placed[i]=seq.cards[i].id;expect(canPlaceCard(seq,placed,seq.cards[i].id,i)).toBe(false);}expect(isSequenceComplete(seq,placed)).toBe(true);expect(isSequenceComplete(seq,placed.slice(1))).toBe(false);expect(isSequenceComplete(seq,[...placed,'extra'])).toBe(false);
  }
  expect(sequencesForTier(1)[0].cards).toHaveLength(3);expect(sequencesForTier(6).every(s=>s.cards.length===6)).toBe(true);
 });
});
