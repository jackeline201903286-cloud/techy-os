import type { Tier } from '../shared/levelTypes';
export const LAMP_LEVELS: Record<Tier, { count: number; size: number; light: number; dwell: number }> = {
  1: { count: 4, size: 116, light: 185, dwell: 250 },
  2: { count: 5, size: 106, light: 170, dwell: 275 },
  3: { count: 6, size: 96, light: 155, dwell: 300 },
  4: { count: 7, size: 86, light: 140, dwell: 300 },
  5: { count: 8, size: 76, light: 125, dwell: 325 },
  6: { count: 10, size: 68, light: 110, dwell: 350 },
};
export interface LampSpot { x: number; y: number; size: number }
/** Each target owns a cell in the measured play area, clear of the HUD. */
export function lampLayout(width: number, height: number, count: number, wantedSize: number, jitter: readonly { x: number; y: number }[] = []): LampSpot[] {
  if (width <= 0 || height <= 0 || count <= 0) return [];
  const cols = Math.min(count, Math.max(1, Math.ceil(Math.sqrt(count * width / height))));
  const rows = Math.ceil(count / cols);
  const cellW = width / cols, cellH = height / rows;
  const size = Math.min(wantedSize, cellW * .68, cellH * .68);
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / cols), inRow = Math.min(cols, count - row * cols);
    const offset = (cols - inRow) * cellW / 2;
    const j = jitter[i] ?? { x: .5, y: .5 };
    return {
      x: offset + (i % cols + .5) * cellW + (Math.min(1, Math.max(0, j.x)) - .5) * (cellW - size) * .45,
      y: (row + .5) * cellH + (Math.min(1, Math.max(0, j.y)) - .5) * (cellH - size) * .45,
      size,
    };
  });
}
export function lampHit(pointer: { x: number; y: number } | null, rect: { left: number; top: number; width: number; height: number }): boolean {
  if (!pointer || rect.width <= 0 || rect.height <= 0) return false;
  return Math.hypot(pointer.x - rect.left - rect.width / 2, pointer.y - rect.top - rect.height / 2) <= Math.max(rect.width, rect.height) * .6;
}
