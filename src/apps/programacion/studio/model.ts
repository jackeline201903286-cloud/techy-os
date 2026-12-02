export type StudioCharacter = 'techy' | 'gato' | 'estrella';
export type StudioBackground = 'garden' | 'space' | 'room';
export type StudioEvent = 'flag' | 'tap';
export type StudioActionKind = 'right' | 'left' | 'up' | 'down' | 'jump' | 'say' | 'hide' | 'show' | 'grow' | 'shrink' | 'wait';
export type StudioAction = { kind: StudioActionKind; text?: string; amount?: number };
export type StudioBlock = (StudioAction & { id: string }) | { id: string; kind: 'repeat'; times: 2 | 3; body: StudioAction[] };
export type StudioActor = { id: string; name: string; character: StudioCharacter; x: number; y: number; programs: Record<StudioEvent, StudioBlock[]> };
export type StudioProject = { version: 1; title: string; background: StudioBackground; actors: StudioActor[] };
export type StudioRuntime = { x: number; y: number; scale: number; visible: boolean; bubble: string; jumps: number };
export type StudioStep = { blockId: string; action: StudioAction; iteration?: number; duration: number };
export const MAX_ACTORS = 3;
export const MAX_BLOCKS = 12;
export const MAX_STEPS = 72;
export const ACTION_KINDS: readonly StudioActionKind[] = ['right', 'left', 'up', 'down', 'jump', 'say', 'hide', 'show', 'grow', 'shrink', 'wait'];
export const CHARACTER_LABELS: Record<StudioCharacter, string> = { techy: 'Techy', gato: 'Michi', estrella: 'Luci' };
export const BACKGROUND_LABELS: Record<StudioBackground, string> = { garden: 'Jardín', space: 'Espacio', room: 'Mi habitación' };
export const ACTION_LABELS: Record<StudioActionKind | 'repeat', string> = { right: 'Derecha', left: 'Izquierda', up: 'Arriba', down: 'Abajo', jump: 'Saltar', say: 'Decir', hide: 'Esconder', show: 'Aparecer', grow: 'Crecer', shrink: 'Encoger', wait: 'Esperar', repeat: 'Repetir' };
const characters: readonly StudioCharacter[] = ['techy', 'gato', 'estrella'];
const backgrounds: readonly StudioBackground[] = ['garden', 'space', 'room'];
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const number = (value: unknown, fallback: number, min: number, max: number) => typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
const label = (value: unknown, fallback: string, max: number) => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) || fallback : fallback;
export function clampPosition(x: number, y: number) { return { x: number(x, 50, 12, 88), y: number(y, 58, 18, 80) }; }
export function initialRuntime(actor: StudioActor): StudioRuntime { return { x: actor.x, y: actor.y, scale: 1, visible: true, bubble: '', jumps: 0 }; }
export function initialRuntimes(project: StudioProject): Record<string, StudioRuntime> { return Object.fromEntries(project.actors.map(actor => [actor.id, initialRuntime(actor)])); }

export function newAction(kind: StudioActionKind): StudioAction {
  return kind === 'say' ? { kind, text: '¡Hola!' } : kind === 'wait' ? { kind, amount: 1 } : { kind };
}
function sanitizeAction(raw: unknown): StudioAction | null {
  if (!record(raw) || !ACTION_KINDS.includes(raw.kind as StudioActionKind)) return null;
  const kind = raw.kind as StudioActionKind;
  return kind === 'say' ? { kind, text: label(raw.text, '¡Hola!', 48) } : kind === 'wait' ? { kind, amount: Math.round(number(raw.amount, 1, 1, 3)) } : { kind };
}
export function sanitizeScript(raw: unknown): StudioBlock[] {
  if (!Array.isArray(raw)) return [];
  const out: StudioBlock[] = [];
  const seen = new Set<string>();
  for (const entry of raw.slice(0, MAX_BLOCKS)) {
    if (!record(entry)) continue;
    let id = typeof entry.id === 'string' && /^[a-z0-9-]{1,50}$/.test(entry.id) ? entry.id : `block-${out.length}`;
    if (seen.has(id)) id = `block-${out.length}-${seen.size}`;
    while (seen.has(id)) id += '-x';
    if (entry.kind === 'repeat') {
      const body = Array.isArray(entry.body) ? entry.body.slice(0, 4).map(sanitizeAction).filter((action): action is StudioAction => !!action) : [];
      if (!body.length) continue;
      out.push({ id, kind: 'repeat', times: entry.times === 3 ? 3 : 2, body });
    } else {
      const action = sanitizeAction(entry);
      if (!action) continue;
      out.push({ id, ...action });
    }
    seen.add(id);
  }
  return out;
}
export function sanitizeStudio(raw: unknown): StudioProject | undefined {
  if (!record(raw) || raw.version !== 1 || !Array.isArray(raw.actors)) return undefined;
  const actors: StudioActor[] = [];
  const seen = new Set<string>();
  for (const entry of raw.actors.slice(0, MAX_ACTORS)) {
    if (!record(entry) || !characters.includes(entry.character as StudioCharacter)) continue;
    const character = entry.character as StudioCharacter;
    let id = typeof entry.id === 'string' && /^[a-z0-9-]{1,50}$/.test(entry.id) ? entry.id : `actor-${actors.length}`;
    while (seen.has(id)) id += '-x';
    const programs = record(entry.programs) ? entry.programs : {};
    actors.push({ id, name: label(entry.name, CHARACTER_LABELS[character], 16), character, ...clampPosition(number(entry.x, 50, 12, 88), number(entry.y, 58, 18, 80)), programs: { flag: sanitizeScript(programs.flag), tap: sanitizeScript(programs.tap) } });
    seen.add(id);
  }
  if (!actors.length) return undefined;
  return { version: 1, title: label(raw.title, 'Mi historia animada', 32), background: backgrounds.includes(raw.background as StudioBackground) ? raw.background as StudioBackground : 'garden', actors };
}
export function emptyStudio(): StudioProject {
  return { version: 1, title: 'Mi historia animada', background: 'garden', actors: [{ id: 'actor-techy', name: 'Techy', character: 'techy', x: 35, y: 60, programs: { flag: [], tap: [] } }] };
}
export function defaultStudio(): StudioProject {
  return { version: 1, title: '¡Hola, nuevo amigo!', background: 'garden', actors: [
    { id: 'actor-techy', name: 'Techy', character: 'techy', x: 28, y: 63, programs: { flag: [{ id: 'techy-walk', kind: 'repeat', times: 2, body: [{ kind: 'right' }] }, { id: 'techy-talk', kind: 'say', text: '¡Hola, Michi!' }], tap: [{ id: 'techy-tap', kind: 'jump' }, { id: 'techy-hi', kind: 'say', text: '¡Hagamos una historia!' }] } },
    { id: 'actor-gato', name: 'Michi', character: 'gato', x: 72, y: 63, programs: { flag: [{ id: 'michi-wait', kind: 'wait', amount: 2 }, { id: 'michi-talk', kind: 'say', text: '¡Hola, Techy!' }], tap: [{ id: 'michi-jump', kind: 'repeat', times: 3, body: [{ kind: 'jump' }, { kind: 'wait', amount: 1 }] }] } },
  ] };
}
export function compileStudioScript(blocks: readonly StudioBlock[]): { steps: StudioStep[]; error?: string } {
  if (blocks.length > MAX_BLOCKS) return { steps: [], error: 'Usa hasta 12 bloques por personaje y evento.' };
  const steps: StudioStep[] = [];
  const append = (action: StudioAction, blockId: string, iteration?: number) => {
    const clean = sanitizeAction(action);
    if (!clean) return false;
    steps.push({ blockId, action: clean, iteration, duration: clean.kind === 'wait' ? 600 * (clean.amount ?? 1) : clean.kind === 'say' ? 1100 : 520 });
    return true;
  };
  for (const block of blocks) {
    if (block.kind === 'repeat') {
      if (![2, 3].includes(block.times) || !block.body.length || block.body.length > 4) return { steps: [], error: 'Revisa el grupo Repetir.' };
      for (let i = 1; i <= block.times; i++) for (const action of block.body) if (!append(action, block.id, i)) return { steps: [], error: 'Hay una instrucción desconocida.' };
    } else if (!append(block, block.id)) return { steps: [], error: 'Hay una instrucción desconocida.' };
    if (steps.length > MAX_STEPS) return { steps: [], error: 'Hay demasiados pasos. Quita un bloque Repetir o una instrucción del grupo.' };
  }
  return { steps };
}
export function applyStudioAction(before: StudioRuntime, action: StudioAction): StudioRuntime {
  let next: StudioRuntime = { ...before, bubble: action.kind === 'wait' ? before.bubble : '' };
  if (action.kind === 'right') next.x += 10;
  if (action.kind === 'left') next.x -= 10;
  if (action.kind === 'up') next.y -= 10;
  if (action.kind === 'down') next.y += 10;
  if (action.kind === 'jump') next.jumps++;
  if (action.kind === 'say') next.bubble = action.text?.slice(0, 48) || '¡Hola!';
  if (action.kind === 'hide') next.visible = false;
  if (action.kind === 'show') next.visible = true;
  if (action.kind === 'grow') next.scale = Math.min(1.35, Math.round((next.scale + .15) * 100) / 100);
  if (action.kind === 'shrink') next.scale = Math.max(.7, Math.round((next.scale - .15) * 100) / 100);
  next = { ...next, ...clampPosition(next.x, next.y) };
  return next;
}
export function previewActor(actor: StudioActor, event: StudioEvent) {
  const program = compileStudioScript(actor.programs[event]);
  let current = initialRuntime(actor);
  const frames = program.steps.map(step => ({ ...step, state: current = applyStudioAction(current, step.action) }));
  return { ...program, frames, final: current };
}
export function reorderStudioBlock(blocks: readonly StudioBlock[], fromId: string, boundary: number): StudioBlock[] {
  const from = blocks.findIndex(block => block.id === fromId);
  if (from < 0 || !Number.isInteger(boundary)) return [...blocks];
  const next = blocks.filter(block => block.id !== fromId);
  next.splice(Math.max(0, Math.min(next.length, boundary - (from < boundary ? 1 : 0))), 0, blocks[from]);
  return next;
}
