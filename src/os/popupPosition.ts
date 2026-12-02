/** Clamp a measured popup to the viewport. Oversized menus scroll inside this box. */
export function fitPopup(x: number, y: number, width: number, height: number, viewportWidth: number, viewportHeight: number) {
  const margin = 8;
  const maxWidth = Math.max(1, viewportWidth - margin * 2);
  const maxHeight = Math.max(1, viewportHeight - margin * 2);
  return {
    left: Math.max(margin, Math.min(x, viewportWidth - Math.min(width, maxWidth) - margin)),
    top: Math.max(margin, Math.min(y, viewportHeight - Math.min(height, maxHeight) - margin)),
    maxWidth,
    maxHeight,
  };
}
