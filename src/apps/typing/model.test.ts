import { describe, expect, it } from 'vitest';
import { insertedMistakes, typingPrompts, typingResult, typingTierOpen, TYPING_LESSONS, type TypingTier } from './model';

describe('Typing: ejercicios en español', () => {
  it('ofrece letras, palabras, frases y ocho pasos mixtos en los seis niveles', () => {
    for (const tier of [1,2,3,4,5,6] as TypingTier[]) {
      const letters = typingPrompts('letters',tier);
      const words = typingPrompts('words',tier);
      const sentences = typingPrompts('sentences',tier);
      expect(letters).toHaveLength(8);
      expect(letters.every(text => [...text].length === 1)).toBe(true);
      expect(words.length).toBeGreaterThanOrEqual(5);
      expect(sentences.every(text => text.includes(' '))).toBe(true);
      expect(typingPrompts('challenge',tier)).toEqual([...letters.slice(0,3),...words.slice(0,3),...sentences.slice(0,2)]);
      expect(typingPrompts('challenge',tier)).toHaveLength(8);
    }
  });
  it('incluye ñ, mayúsculas, vocales con tilde, diéresis y puntuación española', () => {
    expect(typingPrompts('letters',1)).toContain('ñ');
    expect(typingPrompts('letters',2)).toContain('Ñ');
    expect(typingPrompts('letters',3)).toEqual(['á','é','í','ó','ú','ü','ñ','Ñ']);
    expect(typingPrompts('sentences',3).some(text => text.startsWith('¿'))).toBe(true);
    expect(typingPrompts('sentences',3).some(text => text.startsWith('¡'))).toBe(true);
    expect(TYPING_LESSONS).toHaveLength(4);
  });
  it('cada sesión recibe su lista propia', () => {
    const prompts = typingPrompts('words',1);
    prompts.splice(0,1,'alterado');
    expect(typingPrompts('words',1)[0]).toBe('sol');
  });
});

describe('Typing: errores de inserción y texto compuesto', () => {
  it('no cuenta una letra correcta ni su variante Unicode compuesta como error', () => {
    expect(insertedMistakes('','ñ','ñ')).toBe(0);
    expect(insertedMistakes('','n\u0303','ñ')).toBe(0);
    expect(insertedMistakes('','a\u0301','á')).toBe(0);
    expect(insertedMistakes('n','niño','niño')).toBe(0);
    expect(insertedMistakes('á','a\u0301','á')).toBe(0);
  });
  it('cuenta las letras nuevas equivocadas, incluyendo mayúsculas y signos', () => {
    expect(insertedMistakes('','N','ñ')).toBe(1);
    expect(insertedMistakes('','SOL','sol')).toBe(3);
    expect(insertedMistakes('ni','nix','niño')).toBe(1);
    expect(insertedMistakes('Hola','Hola!','Hola.')).toBe(1);
    expect(insertedMistakes('sol','solx','sol')).toBe(1);
  });
  it('borrar al final o en medio no suma errores; corregir tampoco vuelve a penalizar', () => {
    expect(insertedMistakes('niñox','niño','niño')).toBe(0);
    expect(insertedMistakes('luna','lna','luna')).toBe(0);
    expect(insertedMistakes('lna','luna','luna')).toBe(0);
    expect(insertedMistakes('nixo','niño','niño')).toBe(0);
    expect(insertedMistakes('nixo','nixo','niño')).toBe(0);
    expect(insertedMistakes('nixo','nizo','niño')).toBe(1);
  });
  it('las estrellas premian la precisión y no cambian por tardar más', () => {
    expect(typingResult(0,0,60)).toEqual({accuracy:0,stars:0,wordsPerMinute:0});
    expect(typingResult(50,0,60)).toEqual({accuracy:100,stars:3,wordsPerMinute:10});
    expect(typingResult(50,0,600).stars).toBe(3);
    expect(typingResult(50,1,60).stars).toBe(2);
    expect(typingResult(50,2,60).stars).toBe(1);
    expect(typingResult(50,6,60)).toMatchObject({accuracy:89,stars:0});
    expect(typingResult(50,20,60)).toMatchObject({accuracy:71,stars:0});
  });
});

describe('Typing: desbloqueos por ejercicio',()=>{it('requiere una estrella en el nivel anterior y conserva acceso a niveles ya logrados',()=>{expect(typingTierOpen(undefined,'letters',1)).toBe(true);expect(typingTierOpen(undefined,'letters',6)).toBe(false);expect(typingTierOpen({'letters-5':{stars:0}},'letters',6)).toBe(false);expect(typingTierOpen({'letters-5':{stars:1}},'letters',6)).toBe(true);expect(typingTierOpen({'letters-6':{stars:3}},'letters',6)).toBe(true);expect(typingTierOpen({'words-5':{stars:3}},'letters',6)).toBe(false);expect(typingTierOpen(undefined,'letters',6,true)).toBe(true);});});
