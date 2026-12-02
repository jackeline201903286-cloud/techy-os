import { describe, expect, it } from 'vitest';
import { ALPHABET, WORDS, LITTLE_STORY, SHORT_READINGS, STORY_CARDS, STORY_ROLES, letterRounds, wordRounds, assemblyWords, letterTiles, validLetterDrop, defaultStory, sanitizeStory, placeStoryCard, storyLines, type StoryProject } from './model';

function random(seed: number) { let n = seed; return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; }; }

describe('Lenguaje: letras y palabras sin respuestas ambiguas', () => {
  it('incluye Ñ/ñ y combina ambas direcciones de mayúscula y minúscula', () => {
    expect(ALPHABET).toContain('Ñ');
    for (let seed = 1; seed <= 20; seed++) {
      const rounds = letterRounds(random(seed));
      expect(rounds).toHaveLength(5);
      expect(rounds.some(r => r.prompt === 'Ñ' && r.answer === 'ñ')).toBe(true);
      expect(rounds.some(r => r.upper)).toBe(true);
      expect(rounds.some(r => !r.upper)).toBe(true);
      for (const q of rounds) {
        expect(q.answer).toBe(q.upper ? q.prompt.toLowerCase() : q.prompt.toUpperCase());
        expect(q.choices.filter(c => c === q.answer)).toHaveLength(1);
        expect(new Set(q.choices).size).toBe(3);
        expect(q.choices.every(c => c === (q.upper ? c.toLowerCase() : c.toUpperCase()))).toBe(true);
      }
    }
  });
  it('nombra cada ilustración y ofrece una sola respuesta correcta', () => {
    for (const kind of ['initial', 'word'] as const) {
      for (let seed = 0; seed < 20; seed++) {
        const rounds = wordRounds(kind, random(seed));
        expect(rounds).toHaveLength(5);
        expect(new Set(rounds.map(r => r.word.id)).size).toBe(5);
        expect(rounds.some(r => r.word.id === 'gnu' && r.word.text === 'ÑU')).toBe(true);
        for (const q of rounds) {
          expect(WORDS).toContainEqual(q.word);
          expect(q.answer).toBe(kind === 'initial' ? q.word.text[0] : q.word.text);
          expect(q.choices.filter(c => c === q.answer)).toHaveLength(1);
          expect(new Set(q.choices).size).toBe(3);
          expect(q.word.text.toLowerCase()).toBe(q.word.spoken);
        }
      }
    }
  });
  it('permite palabras cortas, letras repetidas y Ñ sin reutilizar fichas', () => {
    const words = assemblyWords(random(3));
    expect(words).toHaveLength(4);
    expect(words.some(w => w.text === 'NIÑO')).toBe(true);
    for (const word of words) {
      expect(word.text.length).toBeGreaterThanOrEqual(3);
      expect(word.text.length).toBeLessThanOrEqual(5);
      const tiles = letterTiles(word, random(5));
      expect(new Set(tiles.map(t => t.id)).size).toBe(word.text.length);
      const slots: (string | null)[] = Array(word.text.length).fill(null);
      for (let i = 0; i < word.text.length; i++) {
        const tile = tiles.find(t => t.letter === word.text[i] && !slots.includes(t.id))!;
        expect(validLetterDrop(word.text, slots, tiles, tile.id, i)).toBe(true);
        slots[i] = tile.id;
        expect(validLetterDrop(word.text, slots, tiles, tile.id, i)).toBe(false);
      }
      expect(slots.every(Boolean)).toBe(true);
      expect(validLetterDrop(word.text, slots, tiles, 'unknown', 0)).toBe(false);
      expect(validLetterDrop(word.text, slots, tiles, tiles[0].id, -1)).toBe(false);
    }
  });
  it('rechaza una letra incorrecta, un espacio ocupado y un índice inválido', () => {
    const word = WORDS.find(w => w.text === 'CASA')!;
    const tiles = letterTiles(word, random(5));
    const a = tiles.find(t => t.letter === 'A')!;
    expect(validLetterDrop(word.text, [null,null,null,null], tiles, a.id, 0)).toBe(false);
    expect(validLetterDrop(word.text, [null,null,null,null], tiles, a.id, 1.2)).toBe(false);
    expect(validLetterDrop(word.text, [null,a.id,null,null], tiles, a.id, 3)).toBe(false);
  });
  it('ofrece un cuento original breve y dos preguntas literales con respuesta única', () => {
    const text = LITTLE_STORY.pages.map(p => p.text).join(' ');
    expect(LITTLE_STORY.pages).toHaveLength(3);
    expect(text.split(/\s+/).length).toBeGreaterThanOrEqual(30);
    expect(text.split(/\s+/).length).toBeLessThanOrEqual(60);
    expect(LITTLE_STORY.questions).toHaveLength(2);
    for (const q of LITTLE_STORY.questions) {
      expect(q.choices.filter(c => c === q.answer)).toHaveLength(1);
      expect(text.toLowerCase()).toContain(q.answer.toLowerCase());
    }
  });
});

describe('Lecturas cortas 0.4: contenido y comprensión', () => {
  it('conserva el primer cuento y suma cinco lecturas con IDs distintos', () => {
    expect(SHORT_READINGS).toHaveLength(6);
    expect(new Set(SHORT_READINGS.map(story => story.id)).size).toBe(6);
    expect(SHORT_READINGS[0].id).toBe('cuento-semilla');
    expect(SHORT_READINGS[0].pages).toEqual(LITTLE_STORY.pages);
    expect(SHORT_READINGS[0].questions).toEqual(LITTLE_STORY.questions);
    expect(SHORT_READINGS.some(story => story.title.includes('Iñaki'))).toBe(true);
    expect(new Set(SHORT_READINGS.map(story => story.level)).size).toBe(3);
  });
  it('presenta cada cuento en tres páginas de lectura breve, sin saltos vacíos', () => {
    for (const story of SHORT_READINGS) {
      const words = story.pages.map(page => page.text).join(' ').split(/\s+/);
      expect(words.length, story.title).toBeGreaterThanOrEqual(30);
      expect(words.length, story.title).toBeLessThanOrEqual(80);
      expect(story.pages, story.title).toHaveLength(3);
      expect(story.pages.map(page => page.scene)).toEqual([0, 1, 2]);
      for (const page of story.pages) {
        expect(page.text.length).toBeGreaterThan(30);
        expect(page.text.endsWith('.')).toBe(true);
      }
    }
  });
  it('incluye dos preguntas literales con tres opciones y una respuesta en el relato', () => {
    for (const story of SHORT_READINGS) {
      const text = story.pages.map(page => page.text).join(' ').toLocaleLowerCase('es');
      expect(story.questions).toHaveLength(2);
      for (const question of story.questions) {
        expect(question.choices).toHaveLength(3);
        expect(new Set(question.choices).size).toBe(3);
        expect(question.choices.filter(choice => choice === question.answer)).toHaveLength(1);
        expect(text, `${story.title}: ${question.prompt}`).toContain(question.answer.toLocaleLowerCase('es'));
      }
    }
  });
});

describe('Libro de historias: guardado acotado y secuencia coherente', () => {
  it('restaura un borrador y mantiene exactamente cuatro viñetas por función', () => {
    const project: StoryProject = { title:'La aventura de Techy',paper:'mint',panels:['techy','garden','draw','home'] };
    expect(sanitizeStory(JSON.parse(JSON.stringify(project)))).toEqual(project);
    expect(sanitizeStory(defaultStory())).toEqual(defaultStory());
    expect(storyLines(project)).toEqual([
      'Techy salió a explorar.', 'Llegó a un jardín lleno de colores.',
      'Allí dibujó una flor para sus amigos.', 'Al final, volvió a casa con una gran sonrisa.',
    ]);
  });
  it('no acepta personajes como finales ni tarjetas desconocidas de datos importados', () => {
    const raw = { title:'\u0000\u0001'+'L'.repeat(100),paper:'other',panels:['garden','techy','external-card','cat','extra'] };
    const clean = sanitizeStory(raw)!;
    expect(clean.title).toBe('L'.repeat(40));
    expect(clean.paper).toBe('cream');
    expect(clean.panels).toEqual([null,null,null,null]);
    expect(sanitizeStory(null)).toBeUndefined();
    expect(sanitizeStory([])).toBeUndefined();
    expect(sanitizeStory('text')).toBeUndefined();
    expect(sanitizeStory({ title:' ',panels:[{},44,false,null] })).toEqual(defaultStory());
  });
  it('coloca sin mutar el borrador y solo acepta el rol de la viñeta', () => {
    const draft = defaultStory();
    const result = placeStoryCard(draft, 'cat', 0)!;
    expect(result.panels[0]).toBe('cat');
    expect(draft.panels[0]).toBeNull();
    expect(placeStoryCard(draft,'cat',3)).toBeNull();
    expect(placeStoryCard(draft,'unknown',0)).toBeNull();
    expect(placeStoryCard(draft,'cat',99)).toBeNull();
    expect(placeStoryCard(draft,'cat',.5)).toBeNull();
  });
  it('todas las tarjetas tienen rol, frase y continuación; nunca produce undefined', () => {
    expect(new Set(STORY_CARDS.map(c => c.id)).size).toBe(STORY_CARDS.length);
    for (const role of STORY_ROLES) {
      const cards = STORY_CARDS.filter(c => c.role === role);
      expect(cards).toHaveLength(3);
      expect(cards.every(c => c.label && c.line.endsWith('.'))).toBe(true);
    }
    for (const character of STORY_CARDS.filter(c => c.role === 'character')) {
      for (const place of STORY_CARDS.filter(c => c.role === 'place')) {
        for (const action of STORY_CARDS.filter(c => c.role === 'action')) {
          for (const ending of STORY_CARDS.filter(c => c.role === 'ending')) {
            const project:StoryProject = { ...defaultStory(),panels:[character.id,place.id,action.id,ending.id] };
            expect(storyLines(project).every(line => line.length > 10 && !line.includes('undefined'))).toBe(true);
            expect(sanitizeStory(project)).toEqual(project);
          }
        }
      }
    }
  });
});
