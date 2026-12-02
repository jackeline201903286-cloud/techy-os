import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useMeasured, useTimeouts } from '../../core/hooks';
import { sfx } from '../../core/sound';
import { speak } from '../../core/speech';
import { Emoji } from '../../os/Emoji';
import { Icon } from '../../os/Icon';
import type { LevelProps, Tier } from '../shared/levelTypes';
import { LevelHint } from '../shared/LevelUi';
import { useHint } from '../shared/useHint';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

type Mode = 'normal' | 'min' | 'max' | 'closed';
type Step = 'min' | 'restore' | 'max' | 'normal' | 'close';
type Control = 'min' | 'max' | 'close' | 'task';

const STEPS: Step[] = ['min', 'restore', 'max', 'close'];
const ADVANCED_STEPS: Step[] = ['max','normal','min','restore','max','close'];
const STEP_TEXT: Record<Step, string> = {
  min: 'Minimiza la ventana: haz clic en el botón amarillo.',
  restore: 'La ventana está en la barra de tareas. Haz clic para volver a verla.',
  max: 'Maximiza la ventana con el botón verde.',
  normal: 'Restaura su tamaño: haz clic otra vez en el botón verde.',
  close: 'Ahora cierra la ventana con el botón rojo.',
};
const EXPECTED: Record<Step, Control> = { min: 'min', restore: 'task', max: 'max', normal: 'max', close: 'close' };
const WHERE: Record<Control, string> = {
  min: 'el botón amarillo',
  max: 'el botón verde',
  close: 'el botón rojo',
  task: 'la ventana en la barra de tareas',
};
const BAR_H = 64;
const TOLERANCE = 30;
const MIN = { w: 200, h: 150 };

interface Drag {
  kind: 'move' | 'resize';
  sx: number;
  sy: number;
  start: Rect;
}

/** Start-Anordnung: Fenster links oben, Rahmen rechts unten (Stufe 2: größer). */
function initialLayout(tier: Tier, width: number, areaH: number): { win: Rect; target: Rect | null } {
  const w = Math.round(Math.min(width * .88, 380, Math.max(260, width * 0.36)));
  const h = Math.round(Math.min(areaH * .8, 280, Math.max(190, areaH * 0.42)));
  if (tier === 1 || tier === 4) {
    return {
      win: { x: Math.round(width * 0.06), y: Math.round(areaH * 0.08), w, h },
      target: { x: Math.round(tier === 4 ? width * .09 : width - w - width * .07), y: Math.round(tier === 4 ? Math.min(areaH * .48, areaH - h) : areaH - h - areaH * .08), w, h },
    };
  }
  if (tier === 2 || tier === 5) {
    const tw = Math.round(Math.min(width * 0.62, w * (tier === 5 ? 1.1 : 1.4)));
    const th = Math.round(Math.min(areaH * 0.8, h * (tier === 5 ? 1.6 : 1.35)));
    return {
      win: { x: Math.round(width * 0.05), y: Math.round(areaH * 0.06), w, h },
      target: { x: Math.round(width - tw - width * 0.06), y: Math.round(areaH - th - areaH * 0.06), w: tw, h: th },
    };
  }
  return { win: { x: Math.round((width - w) / 2), y: Math.round((areaH - h) / 2), w, h }, target: null };
}

/** Level 8: Fenster bedienen – verschieben, Cambiar tamaño und die drei Knöpfe. */
export function FensterProfi({ tier, onDone, onMistake }: LevelProps) {
  const modeTier = ((tier - 1) % 3) + 1;
  const steps = tier === 6 ? ADVANCED_STEPS : STEPS;
  const field = useRef<HTMLDivElement>(null);
  const {
    size: { width, height },
    layout: start,
  } = useMeasured(field, (s) => initialLayout(tier, s.width, Math.max(0, s.height - BAR_H)));
  const [moved, setMoved] = useState<Rect | null>(null);
  const [mode, setMode] = useState<Mode>('normal');
  const [step, setStep] = useState(0);
  const [snapped, setSnapped] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [done, setDone] = useState(false);
  const finished=useRef(false);
  const drag = useRef<Drag | null>(null);
  const later = useTimeouts();
  const [hint, showHint] = useHint(2600);

  const areaH = Math.max(0, height - BAR_H);
  const current = moved ?? start?.win ?? null;
  const win = current ? { ...current,
    w: Math.min(current.w,width), h: Math.min(current.h,areaH),
    x: Math.max(0,Math.min(current.x,width-Math.min(current.w,width))),
    y: Math.max(0,Math.min(current.y,areaH-Math.min(current.h,areaH))),
  } : null;
  // The target must remain reachable when this app window is resized.
  const target = width>0&&areaH>0 ? initialLayout(tier,width,areaH).target : null;

  useEffect(() => {
    if (modeTier === 3 && !done) speak(STEP_TEXT[steps[step]]);
  }, [tier, modeTier, step, done, steps]);

  const succeed = () => {
    if (finished.current) return;
    finished.current=true;
    setDone(true);
    sfx.success();
    later(onDone, 1100);
  };

  const begin = (kind: Drag['kind'], e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || !win || mode !== 'normal' || modeTier === 3 || finished.current) return;
    if ((e.target as HTMLElement).closest('.win-controls')) return;
    if (kind === 'resize' && modeTier === 1) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { kind, sx: e.clientX, sy: e.clientY, start: win };
    setDragging(true);
  };

  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (d.kind === 'move') {
      setMoved({
        ...d.start,
        x: Math.min(Math.max(d.start.x + dx, -d.start.w + 80), width - 80),
        y: Math.min(Math.max(d.start.y + dy, 0), areaH - 50),
      });
    } else {
      setMoved({
        ...d.start,
        w: Math.min(Math.max(Math.min(MIN.w,width*.62), d.start.w + dx), width - d.start.x),
        h: Math.min(Math.max(Math.min(MIN.h,areaH*.8), d.start.h + dy), areaH - d.start.y),
      });
    }
  };

  const end = () => {
    const wasDragging = drag.current !== null;
    drag.current = null;
    setDragging(false);
    if (!wasDragging || !win || !target) return;
    const near = (a: number, b: number) => Math.abs(a - b) <= TOLERANCE;
    const posOk = near(win.x, target.x) && near(win.y, target.y);
    const sizeOk = near(win.w, target.w) && near(win.h, target.h);
    if (posOk && (modeTier === 1 || sizeOk)) {
      setMoved(target);
      setSnapped(true);
      succeed();
    } else if (modeTier === 2 && posOk && !sizeOk) {
      showHint('¡Bien! Arrastra la esquina inferior derecha hasta llenar el marco.');
    }
  };

  const press = (control: Control) => {
    if (finished.current) return;
    if (modeTier < 3) {
      if (control !== 'task') showHint('Ahora mueve la ventana hasta el marco.');
      return;
    }
    const expected = EXPECTED[steps[step]];
    if (control !== expected) {
      onMistake?.();
      sfx.boing();
      showHint(`¡Casi! Busca ${WHERE[expected]}.`);
      return;
    }
    sfx.tap();
    if (control === 'close') {
      setMode('closed');
      succeed();
      return;
    }
    setMode(control === 'min' ? 'min' : control === 'max' ? (mode === 'max' ? 'normal' : 'max') : 'normal');
    setStep((s) => s + 1);
  };

  const expected = modeTier === 3 && !done ? EXPECTED[steps[step]] : null;
  const rect = mode === 'max' ? { x: 0, y: 0, w: width, h: areaH } : win;
  const ctl = (c: Control, base: string) => (expected === c ? `${base} is-expected` : base);

  return (
    <div ref={field} className="winpro-field">
      <div className="winpro-desk" style={{ height: areaH }}>
        {target && (
          <div className={snapped ? 'winpro-target is-hit' : 'winpro-target'} style={{ left: target.x, top: target.y, width: target.w, height: target.h }}>
            {!snapped && <span>¡Colócala aquí!</span>}
          </div>
        )}
        {rect && mode !== 'closed' && (
          <section
            className={`winpro-win is-${mode}${dragging ? ' is-dragging' : ''}`}
            style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
            aria-label="Ventana de práctica"
          >
            <header
              className={modeTier < 3 ? 'win-title winpro-title can-drag' : 'win-title winpro-title'}
              onPointerDown={(e) => begin('move', e)}
              onPointerMove={move}
              onPointerUp={end}
              onPointerCancel={end}
            >
              <Emoji name="sunflower" size={30} />
              <h3 className="win-name">Mi ventana</h3>
              <div className="win-controls">
                <button type="button" className={ctl('min', 'win-btn win-btn-min')} onClick={() => press('min')} aria-label="Minimizar">
                  <Icon name="minimize" size={20} stroke={3.2} />
                </button>
                <button type="button" className={ctl('max', 'win-btn win-btn-max')} onClick={() => press('max')} aria-label={mode === 'max' ? 'Restaurar tamaño' : 'Maximizar'}>
                  <Icon name={mode === 'max' ? 'restore' : 'maximize'} size={18} stroke={3} />
                </button>
                <button type="button" className={ctl('close', 'win-btn win-btn-close')} onClick={() => press('close')} aria-label="Cerrar">
                  <Icon name="close" size={20} stroke={3.4} />
                </button>
              </div>
            </header>
            <div className="winpro-body">
              <Emoji name="rainbow" size={Math.min(96, rect.h * 0.4)} />
              <p>{modeTier === 3 ? '¡Soy una ventana!' : '¡Muéveme al marco!'}</p>
            </div>
            {modeTier === 2 && mode === 'normal' && (
              <span
                className="winpro-grip"
                onPointerDown={(e) => begin('resize', e)}
                onPointerMove={move}
                onPointerUp={end}
                onPointerCancel={end}
                aria-label="Cambiar tamaño"
              />
            )}
          </section>
        )}
      </div>
      <div className="winpro-bar" style={{ height: BAR_H }}>
        <span className="winpro-start">
          <Icon name="grid" size={26} />
        </span>
        {mode !== 'closed' && (
          <button
            type="button"
            className={ctl('task', mode !== 'min' ? 'task is-active' : 'task')}
            onClick={() => press('task')}
          >
            <Emoji name="sunflower" size={28} />
            <span>Mi ventana</span>
          </button>
        )}
      </div>
      {modeTier === 3 && !done && <div className="winpro-step">{STEP_TEXT[steps[step]]}</div>}
      <LevelHint text={hint} />
    </div>
  );
}
