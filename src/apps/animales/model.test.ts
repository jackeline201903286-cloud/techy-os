import { describe, expect, it } from 'vitest';
import { ANIMALS, ANIMAL_DIETS, ANIMAL_GROUPS, animalFichaText, searchAnimals } from './model';

const ids = (query: string, filters?: Parameters<typeof searchAnimals>[1]) => searchAnimals(query, filters).map(animal => animal.id);

describe('diccionario de animales', () => {
  it('contiene las 19 especies, sin IDs ni nombres científicos duplicados', () => {
    expect(ANIMALS).toHaveLength(19);
    expect(new Set(ANIMALS.map(animal => animal.id)).size).toBe(ANIMALS.length);
    expect(new Set(ANIMALS.map(animal => animal.scientificName)).size).toBe(ANIMALS.length);
    for (const animal of ANIMALS) {
      expect(animal.id).toMatch(/^[a-z]+$/);
      expect(animal.scientificName).toMatch(/^[A-Z][a-z]+ [a-z]+(?: [a-z]+)?$/);
      expect(ANIMAL_GROUPS).toContain(animal.group);
      expect(ANIMAL_DIETS).toContain(animal.diet);
      expect(animal.curiosities).toHaveLength(2);
      expect(new Set(animal.curiosities).size).toBe(2);
      expect(animal.curiosities.every(fact => fact.length > 20)).toBe(true);
      expect(animal.habitat.length).toBeGreaterThan(20);
      expect(animal.sources.length).toBeGreaterThan(0);
      for (const source of animal.sources) {
        expect(new URL(source.url).protocol).toBe('https:');
        expect(source.title).toBeTruthy();
        expect(source.institution).toBeTruthy();
      }
    }
  });

  it('busca nombres con mayúsculas, tildes, diéresis y caracteres descompuestos', () => {
    expect(ids('LEON')[0]).toBe('leon');
    expect(ids('  DELFÍN  ')[0]).toBe('delfin');
    expect(ids('PINGUINO')[0]).toBe('pinguino');
    expect(ids('pingu\u0308ino')[0]).toBe('pinguino');
    expect(ids('CHIGUIRO')[0]).toBe('capibara');
  });

  it('mantiene la ñ diferente de n al buscar hábitats', () => {
    expect(ids('montañas')).toContain('oso');
    expect(ids('MONTAN\u0303AS')).toContain('oso');
    expect(ids('montanas')).not.toContain('oso');
    expect(ids('miñino')).not.toContain('gato');
    expect(ids('minino')[0]).toBe('gato');
  });

  it('reconoce alias y nombres científicos, y no inventa animales ausentes', () => {
    expect(ids('carpincho')[0]).toBe('capibara');
    expect(ids('capybara')[0]).toBe('capibara');
    expect(ids('gallina')[0]).toBe('gallo');
    expect(ids('delfín mular')[0]).toBe('delfin');
    expect(ids('Amphiprion ocellaris')).toEqual(['pez']);
    expect(ids('Pantherophis')).toEqual(['serpiente']);
    expect(ids('unicornio')).toEqual([]);
  });

  it('combina todos los términos y permite explorar grupos y dietas', () => {
    expect(ids('mamíferos carnívoros').sort()).toEqual(['delfin', 'gato', 'leon']);
    expect(ids('insectos', { group: 'insectos' }).sort()).toEqual(['abeja', 'mariposa']);
    expect(ids('invertebrados').sort()).toEqual(['abeja', 'caracol', 'lombriz', 'mariposa', 'pulpo', 'rana']);
    expect(ids('', { vertebrate: false }).sort()).toEqual(['abeja', 'caracol', 'lombriz', 'mariposa', 'pulpo']);
    expect(ids('vertebrados')).toHaveLength(14);
    expect(ids('gato herbívoro')).toEqual([]);
    expect(ids('pez, paya')).toEqual(['pez']);
  });

  it('encuentra alimentos concretos, explicaciones y curiosidades de la ficha', () => {
    expect(ids('peces').sort()).toEqual(['delfin', 'pez', 'pinguino']);
    expect(ids('hojas').sort()).toEqual(['caracol', 'conejo', 'elefante', 'lombriz', 'mariposa']);
    expect(ids('danza')).toEqual(['abeja']);
    expect(ids('columna', { vertebrate: false })).toHaveLength(5);
  });

  it('combina filtros de grupo, dieta y columna con la consulta', () => {
    expect(ids('', { group: 'aves' })).toEqual(['gallo', 'pinguino']);
    expect(ids('', { diet: 'herbívoro', vertebrate: true }).sort()).toEqual(['capibara', 'conejo', 'elefante', 'tortuga']);
    expect(ids('', { group: 'moluscos', diet: 'carnívoro', vertebrate: false })).toEqual(['pulpo']);
    expect(ids('gallo', { group: 'mamíferos' })).toEqual([]);
    expect(ids('rojos', { group: 'all', diet: 'all' })).toEqual(['rana']);
  });

  it('una consulta vacía permite explorar y una consulta solo de signos no devuelve coincidencias', () => {
    const result = searchAnimals('   ');
    expect(result).toEqual(ANIMALS);
    expect(result).not.toBe(ANIMALS);
    result.pop();
    expect(ANIMALS).toHaveLength(19);
    expect(searchAnimals('¿?!')).toEqual([]);
  });

  it('precisa las dietas de adultos y no generaliza a todos los peces o reptiles', () => {
    const turtle = ANIMALS.find(animal => animal.id === 'tortuga')!;
    const frog = ANIMALS.find(animal => animal.id === 'rana')!;
    expect(turtle.dietDetail).toMatch(/adulta/);
    expect(turtle.dietDetail).toMatch(/jóvenes/);
    expect(frog.dietDetail).toMatch(/adulta/);
    expect(ANIMALS.find(animal => animal.id === 'pez')?.scientificName).toBe('Amphiprion ocellaris');
    expect(ANIMALS.find(animal => animal.id === 'lombriz')?.diet).toBe('detritívoro');
  });

  it('genera fichas de texto con el contenido completo, dos curiosidades y fuentes', () => {
    for (const animal of ANIMALS) {
      const text = animalFichaText(animal);
      expect(text.startsWith('Techy OS — Diccionario de animales\n\n')).toBe(true);
      expect(text).toContain(`Nombre científico: ${animal.scientificName}`);
      expect(text).toContain(`Hábitat: ${animal.habitat}`);
      expect(text).toContain(animal.dietDetail);
      expect(text).toContain(`1. ${animal.curiosities[0]}\n2. ${animal.curiosities[1]}`);
      for (const source of animal.sources) expect(text).toContain(source.url);
      expect(text).toContain('Ficha revisada: 2026-12-02');
      expect(text.endsWith('\n')).toBe(true);
      expect(text).not.toContain('[object Object]');
      expect(new TextDecoder().decode(new TextEncoder().encode(text))).toBe(text);
    }
  });
});
