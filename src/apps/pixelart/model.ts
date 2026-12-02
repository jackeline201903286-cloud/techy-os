export const PIXEL_SIZES = [16, 24, 32] as const;
export type PixelSize = typeof PIXEL_SIZES[number];
export interface PixelProject { size: PixelSize; pixels: string[]; grid: boolean; name: string }
export const PIXEL_COLORS = ['#ffffff', '#233f78', '#5685b5', '#c6ddf3', '#8ed5c2', '#53aa83', '#eabc61', '#ffe2a1', '#f28abc', '#b85892', '#b7a0dd', '#7756af', '#f28c80', '#b86d51', '#94a2b5', '#303447'];
export function defaultPixelArt(size: PixelSize = 16): PixelProject { return { size, pixels: Array<string>(size * size).fill('#ffffff'), grid: true, name: 'Mi dibujo de píxeles' }; }
export function sanitizePixelArt(raw: unknown): PixelProject | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  const size = PIXEL_SIZES.includes(r.size as PixelSize) ? r.size as PixelSize : 16;
  const base = defaultPixelArt(size);
  return { size, grid: r.grid !== false, name: typeof r.name === 'string' ? r.name.trim().slice(0, 40) || base.name : base.name,
    pixels: Array.from({ length: size * size }, (_, i) => {
      const c = Array.isArray(r.pixels) ? r.pixels[i] : undefined;
      return typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : '#ffffff';
    }) };
}
export function paintLine(p: PixelProject, from: number, to: number, color: string): PixelProject {
  if (from < 0 || to < 0 || from >= p.pixels.length || to >= p.pixels.length) return p;
  let x = from % p.size, y = Math.floor(from / p.size);
  const tx = to % p.size, ty = Math.floor(to / p.size), dx = Math.abs(tx - x), dy = -Math.abs(ty - y);
  const sx = x < tx ? 1 : -1, sy = y < ty ? 1 : -1;
  let error = dx + dy, changed = false;
  const pixels = [...p.pixels];
  for (;;) {
    const i = y * p.size + x;
    if (pixels[i] !== color) { pixels[i] = color; changed = true; }
    if (x === tx && y === ty) break;
    const twice = 2 * error;
    if (twice >= dy) { error += dy; x += sx; }
    if (twice <= dx) { error += dx; y += sy; }
  }
  return changed ? { ...p, pixels } : p;
}
export function floodPixel(p: PixelProject, start: number, color: string): PixelProject {
  const old = p.pixels[start];
  if (!old || old === color) return p;
  const pixels = [...p.pixels], stack = [start];
  pixels[start] = color;
  while (stack.length) {
    const i = stack.pop()!, x = i % p.size, y = Math.floor(i / p.size);
    const near = [x > 0 ? i - 1 : -1, x < p.size - 1 ? i + 1 : -1, y > 0 ? i - p.size : -1, y < p.size - 1 ? i + p.size : -1];
    for (const j of near) if (j >= 0 && pixels[j] === old) { pixels[j] = color; stack.push(j); }
  }
  return { ...p, pixels };
}
/** A small editable robot, original pixel artwork matching Techy's palette. */
export function techyPixels(): PixelProject {
  const p = defaultPixelArt();
  const rows = ['................','.........mm.....','.........mm.....','........nn......','....wwwwwwww....','...wwnnnnnnww...','..pwnnnnnnnnwp..','..pwnwnnnnwnwp..','..pwnwnnnnwnwp..','..pwnnnnnnnnwp..','..pwnnrrrnnnwp..','...wwnnnnnnww...','....wwwwwwww....','................','.....mmmmmm.....','................'];
  const colors: Record<string, string> = { '.': '#ffffff', m: '#8ed5c2', n: '#233f78', w: '#c6ddf3', p: '#f28abc', r: '#f28c80' };
  return { ...p, name: 'Techy de píxeles', pixels: rows.join('').split('').map(c => colors[c]) };
}
