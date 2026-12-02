import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { fitPopup } from './popupPosition';
import { useLatest } from '../core/hooks';

/** Body portal: a window's overflow must not hide a color or a submenu. */
export function FloatingMenu({ x, y, contentKey, onClose, children, className = '', boundary }: {
  x: number; y: number; contentKey: string; onClose: () => void; children: ReactNode; className?: string; boundary?: RefObject<HTMLElement | null>;
}) {
  const menu = useRef<HTMLDivElement>(null);
  const close = useLatest(onClose);
  const [compact, setCompact] = useState(false);
  const [position, setPosition] = useState(() => fitPopup(x, y, 0, 0, window.innerWidth, window.innerHeight));
  useLayoutEffect(() => {
    const place = () => {
      const rect = menu.current?.getBoundingClientRect();
      if (rect) {
        // offset dimensions exclude the opening scale animation; measuring its
        // smaller first frame would place the finished menu past the edge.
        const width = menu.current?.offsetWidth || rect.width;
        const height = menu.current?.offsetHeight || rect.height;
        const bounds = boundary?.current?.getBoundingClientRect();
        const left = bounds ? Math.max(0, bounds.left) : 0, top = bounds ? Math.max(0, bounds.top) : 0;
        const right = bounds ? Math.min(window.innerWidth, bounds.right) : window.innerWidth;
        const bottom = bounds ? Math.min(window.innerHeight, bounds.bottom) : window.innerHeight;
        if (x + width > right - 8 || y + height > bottom - 8) setCompact(true);
        const fitted = fitPopup(x - left, y - top, width, height, right - left, bottom - top);
        const next = { ...fitted, left: fitted.left + left, top: fitted.top + top };
        setPosition(previous => Object.keys(next).every(k => previous[k as keyof typeof next] === next[k as keyof typeof next]) ? previous : next);
      }
    };
    place();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place);
    if (menu.current) observer?.observe(menu.current);
    window.addEventListener('resize', place);
    return () => { observer?.disconnect(); window.removeEventListener('resize', place); };
  }, [x, y, contentKey, compact, boundary]);
  useEffect(() => {
    const outside = (e: globalThis.PointerEvent) => {
      if (menu.current && !menu.current.contains(e.target as Node)) close.current();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close.current(); }
    };
    const blur = () => close.current();
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', key, true);
    window.addEventListener('blur', blur);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', key, true);
      window.removeEventListener('blur', blur);
    };
  }, [close]);
  return createPortal(<div ref={menu} className={`ctx-menu ${className}${compact ? ' popup-compact' : ''}`} role="menu" aria-label="Elegir color"
    style={{ ...position, position: 'fixed', zIndex: 20000, overflow: 'auto' }}
    onPointerDown={(e) => e.stopPropagation()} onContextMenu={(e) => e.preventDefault()}>{children}</div>, document.body);
}
