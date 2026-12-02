export interface DragPoint { x: number; y: number }
export interface DragBounds { left: number; right: number; top: number; bottom: number }

export const DRAG_THRESHOLD = 12;

export function unit(value: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
}

/** Values are normalized to the available travel, not the whole container. */
export function moveFromPointer(start: DragPoint, delta: DragPoint, travel: DragPoint, reverseX = false): DragPoint {
  return {
    x: travel.x > 0 ? unit(start.x + delta.x / travel.x * (reverseX ? -1 : 1)) : start.x,
    y: travel.y > 0 ? unit(start.y + delta.y / travel.y) : start.y,
  };
}

export function closeToTarget(point: DragPoint, target: DragPoint, tolerance = .12): boolean {
  return Math.abs(point.x - target.x) <= tolerance && Math.abs(point.y - target.y) <= tolerance;
}

export function insideDropZone(point: DragPoint, bounds: DragBounds): boolean {
  return point.x >= bounds.left && point.x <= bounds.right && point.y >= bounds.top && point.y <= bounds.bottom;
}

export function pageOrderDrop(page: number, slot: number, placed: readonly number[], count: number): boolean {
  return Number.isInteger(page) && page >= 1 && page <= count && slot === page && !placed.includes(page);
}
