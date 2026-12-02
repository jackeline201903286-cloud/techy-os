import { SUBJECTS } from './learningPath';
export const DESKTOP_TOOLS = ['internet', 'browser', 'descargas', 'dateien', 'subir'] as const;

export function normalizeDesktopOrder(raw: unknown): string[] {
  const allowed: string[] = [...SUBJECTS.map((s) => s.id), ...DESKTOP_TOOLS];
  const saved = Array.isArray(raw) ? raw.filter((id): id is string => typeof id === 'string' && allowed.includes(id)) : [];
  return [...new Set([...saved, ...allowed])];
}

export function moveDesktopIcon(raw: unknown, id: string, target: string): string[] {
  const order = normalizeDesktopOrder(raw);
  const from = order.indexOf(id);
  const to = order.indexOf(target);
  if (from < 0 || to < 0 || from === to) return order;
  order.splice(from, 1);
  order.splice(to, 0, id);
  return order;
}
