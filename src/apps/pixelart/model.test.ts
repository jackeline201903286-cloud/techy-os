import { describe, expect, it } from 'vitest';
import { defaultPixelArt, floodPixel, paintLine, sanitizePixelArt, techyPixels } from './model';
describe('pixel art', () => {
  it('draws a fast continuous stroke without holes', () => { const p = paintLine(defaultPixelArt(), 0, 255, '#233f78'); expect(p.pixels.filter(c => c === '#233f78')).toHaveLength(16); });
  it('fills only the connected color without crossing a line', () => { const p = paintLine(defaultPixelArt(), 8, 248, '#233f78'); const fill = floodPixel(p, 0, '#f28abc'); expect(fill.pixels[7]).toBe('#f28abc'); expect(fill.pixels[8]).toBe('#233f78'); expect(fill.pixels[9]).toBe('#ffffff'); });
  it('does not wrap a fill from one row to the next', () => { const p = defaultPixelArt(); p.pixels.fill('#233f78'); p.pixels[15] = p.pixels[16] = '#ffffff'; expect(floodPixel(p, 15, '#f28abc').pixels[16]).toBe('#ffffff'); });
  it('leaves the undo snapshot intact', () => { const p = defaultPixelArt(); paintLine(p, 0, 15, '#233f78'); expect(p.pixels.every(c => c === '#ffffff')).toBe(true); });
  it('retains the hidden grid and repairs imported data', () => { const p = sanitizePixelArt({ size: 999, grid: false, pixels: ['red', '#ABCDEF'], name: 'Ñandú' })!; expect(p.grid).toBe(false); expect(p.size).toBe(16); expect(p.pixels.slice(0, 2)).toEqual(['#ffffff', '#abcdef']); expect(p.pixels).toHaveLength(256); });
  it('provides a complete editable Techy template', () => { const p = techyPixels(); expect(p.pixels).toHaveLength(256); expect(p.pixels.every(c => /^#[a-f0-9]{6}$/.test(c))).toBe(true); });
});
