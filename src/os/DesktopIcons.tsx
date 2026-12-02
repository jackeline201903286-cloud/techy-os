import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import type { AppDef } from '../apps/registry';
import { createDoubleClick } from '../core/dblclick';
import type { LearningAccess } from '../core/learningPath';
import { sfx } from '../core/sound';
import { AppIcon } from './AppIcon';
import { Icon } from './Icon';

interface Props {
  apps: AppDef[];
  selected: string | null;
  doubleClick: boolean;
  doubleClickMs: number;
  big: boolean;
  canArrange?: boolean;
  highlight?: string | null;
  access?: (id: string) => LearningAccess;
  onSelect: (id: string | null) => void;
  onOpen: (app: AppDef) => void;
  onMove?: (id: string, target: string) => void;
}
interface Gesture { id: string; pointer: number; x: number; y: number; moved: boolean; target: string | null }

export function DesktopIcons({ apps, selected, doubleClick, doubleClickMs, big, canArrange, highlight, access, onSelect, onOpen, onMove }: Props) {
  const detect = useMemo(() => createDoubleClick(doubleClickMs, 18), [doubleClickMs]);
  const [hint, setHint] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; target: string | null } | null>(null);
  const timers = useRef<number[]>([]);
  const hintsShown = useRef(0);
  const gesture = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);
  const lastOpen = useRef<{ id: string; t: number } | null>(null);
  useEffect(() => () => { for (const id of timers.current) window.clearTimeout(id); }, []);

  const targetAt = (e: PointerEvent<HTMLButtonElement>) => {
    const node = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('.desk-icon[data-app]');
    const id = node?.dataset.app;
    if (apps.some((a) => a.id === id)) return id!;
    const g = gesture.current;
    if (g && Math.hypot(e.clientX-g.x,e.clientY-g.y) < 30) return g.id;
    // Dropping over empty space also works: choose the nearest visible grid slot.
    let nearest: string | null = null, distance = Infinity;
    for (const button of document.querySelectorAll<HTMLElement>('.subject-desktop .desk-icon[data-app]')) {
      if (button.dataset.app === g?.id) continue;
      const r = button.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const d = Math.hypot(e.clientX-r.left-r.width/2, e.clientY-r.top-r.height/2);
      if (d < distance) { distance=d; nearest=button.dataset.app??null; }
    }
    return nearest;
  };

  return <div className={`desk-icons subject-desktop${big ? ' is-big' : ''}`} aria-label="Carpetas y herramientas del escritorio">
    {apps.map((app, index) => {
      const status = access?.(app.id);
      const locked = status?.open === false;
      const dragging = drag?.id === app.id;
      return <button
        key={app.id} type="button" data-app={app.id} data-locked={locked || undefined}
        className={['desk-icon', selected === app.id ? 'is-selected' : '', highlight === app.id ? 'is-highlight' : '', locked ? 'is-locked' : '', dragging ? 'is-dragging' : '', drag?.target === app.id && !dragging ? 'is-drop-target' : ''].filter(Boolean).join(' ')}
        style={{ '--app': app.color, '--app-dark': app.colorDark, ...(dragging ? { transform: `translate(${drag.x}px,${drag.y}px)`, pointerEvents: 'none' } : {}) } as CSSProperties}
        title={locked ? status.reason : canArrange ? 'Mantén presionado y arrastra para ordenar. También puedes usar Alt + flecha.' : undefined}
        aria-label={`${app.name}${locked ? '. Por desbloquear. ' + status.reason : doubleClick ? '. Abrir con doble clic.' : ''}`}
        onPointerDown={(e) => {
          e.stopPropagation();
          if (e.button !== 0) return;
          gesture.current = { id: app.id, pointer: e.pointerId, x: e.clientX, y: e.clientY, moved: false, target: null };
          suppressClick.current = false;
          onSelect(app.id);
          if (canArrange) e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          const g = gesture.current;
          if (!g || g.id !== app.id || g.pointer !== e.pointerId || !canArrange || !onMove) return;
          const x = e.clientX - g.x, y = e.clientY - g.y;
          if (!g.moved && Math.hypot(x, y) < 9) return;
          if (!g.moved) {
            // A drag interrupts a click pair, even when the pointer returns to its start.
            detect({ target: '__drag__', x: e.clientX, y: e.clientY, t: e.timeStamp });
            lastOpen.current = null;
          }
          g.moved = true;
          const grid = e.currentTarget.closest<HTMLElement>('.subject-desktop');
          if (grid) { const bounds=grid.getBoundingClientRect(); if(e.clientY<bounds.top+30) grid.scrollTop-=16; else if(e.clientY>bounds.bottom-30) grid.scrollTop+=16; }
          g.target = targetAt(e);
          suppressClick.current = true;
          for (const id of timers.current) window.clearTimeout(id);
          setHint(null);
          setDrag({ id: app.id, x, y, target: g.target });
        }}
        onPointerUp={(e) => {
          const g = gesture.current;
          gesture.current = null;
          if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
          setDrag(null);
          if (!g || g.pointer !== e.pointerId) return;
          if (g.moved) {
            if (g.target && g.target !== app.id) { onMove?.(app.id, g.target); sfx.tap(); }
            lastOpen.current = null;
            return;
          }
          if (!doubleClick) return;
          if (lastOpen.current?.id === app.id && e.timeStamp - lastOpen.current.t < 900) return;
          if (detect({ x: e.clientX, y: e.clientY, t: e.timeStamp, target: app.id })) {
            for (const id of timers.current) window.clearTimeout(id);
            setHint(null);
            lastOpen.current = { id: app.id, t: e.timeStamp };
            onOpen(app);
          } else if (hintsShown.current < 3) {
            const id = window.setTimeout(() => {
              hintsShown.current++;
              setHint(app.id);
              timers.current.push(window.setTimeout(() => setHint(null), 2600));
            }, doubleClickMs + 150);
            timers.current.push(id);
          }
        }}
        onPointerCancel={(e) => {
          detect({ target: '__drag__', x: e.clientX, y: e.clientY, t: e.timeStamp });
          gesture.current = null; lastOpen.current = null; suppressClick.current = true; setDrag(null);
        }}
        onClick={(e) => {
          // A cancelled pointer gesture emits no click; keyboard activation must still work.
          if (suppressClick.current && e.detail > 0) { suppressClick.current = false; return; }
          suppressClick.current = false;
          if (!doubleClick || e.detail === 0) onOpen(app);
        }}
        onKeyDown={(e) => {
          if (!canArrange || !onMove || !e.altKey || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
          e.preventDefault();
          const target = apps[index + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1)];
          if (target) onMove(app.id, target.id);
        }}
      >
        <span className="app-tile"><AppIcon app={app} size={big ? 88 : 74}/>{locked && <span className="desktop-lock"><Icon name="lock" size={18}/></span>}</span>
        <span className="desk-label">{app.name}</span>
        {locked && <span className="desk-state">Por desbloquear</span>}
        {hint === app.id && <span className="desk-hint">¡Haz dos clics seguidos!</span>}
      </button>;
    })}
  </div>;
}
