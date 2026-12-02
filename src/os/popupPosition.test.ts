import { describe, expect, it } from 'vitest';
import { fitPopup } from './popupPosition';
describe('color menu viewport bounds', () => {
  it('moves the full expanded submenu up and left near the bottom edge', () => {
    expect(fitPopup(1200, 750, 470, 500, 1280, 800)).toEqual({ left: 802, top: 292, maxWidth: 1264, maxHeight: 784 });
  });
  it('makes an oversized menu scrollable on a small screen', () => {
    expect(fitPopup(250, 200, 470, 500, 320, 240)).toEqual({ left: 8, top: 8, maxWidth: 304, maxHeight: 224 });
  });
  it('keeps enough room at the upper edge', () => {
    expect(fitPopup(-20, -10, 200, 200, 1024, 768).left).toBe(8);
  });
});
