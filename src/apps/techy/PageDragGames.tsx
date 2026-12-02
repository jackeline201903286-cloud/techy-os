import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { speak } from '../../core/speech';
import { Icon } from '../../os/Icon';
import { TechyMascot } from '../../os/TechyArt';
import type { Tier } from '../shared/levelTypes';
import type { GameFinish } from './MouseGames';
import { closeToTarget, DRAG_THRESHOLD, insideDropZone, moveFromPointer, pageOrderDrop, unit, type DragPoint } from './pageDrag';
import './PageDragGames.css';

type PracticeProps = { onFinish: GameFinish; tier: Tier };
type DragSession = { pointerId: number; startPointer: DragPoint; startValue: DragPoint; moved: number };

function useRoundProgress(onFinish: GameFinish, count: number) {
  const [round, setRound] = useState(0);
  const [passed, setPassed] = useState(false);
  const [message, setMessage] = useState('');
  const [errorCount,setErrorCount]=useState(0);
  const errors = useRef(0), won = useRef(false), finished = useRef(false);
  function success() {
    if (won.current || finished.current) return;
    won.current = true;
    setPassed(true);
    setMessage('¡Lo hiciste! Mantener, mover y soltar.');
  }
  function retry(text: string, countError = true) {
    if (won.current || finished.current) return;
    if (countError) {errors.current++;setErrorCount(errors.current);}
    setMessage(text);
  }
  function next() {
    if (!won.current || finished.current) return;
    if (round + 1 === count) {
      finished.current = true;
      onFinish(errors.current, count);
    } else {
      won.current = false;
      setPassed(false);
      setMessage('');
      setRound(value => value + 1);
    }
  }
  return { round, passed, message, success, retry, next, count, errors:errorCount };
}
type RoundProgress = ReturnType<typeof useRoundProgress>;

/** Pointer capture keeps the held item attached even outside its visible handle. */
function useHeldDrag({ value, setValue, travel, onDrop, disabled = false, reverseX = false, axis = 'both' }: {
  value: DragPoint;
  setValue: (value: DragPoint) => void;
  travel: () => DragPoint;
  onDrop: (value: DragPoint, moved: boolean) => void;
  disabled?: boolean;
  reverseX?: boolean;
  axis?: 'both' | 'x' | 'y';
}) {
  const current = useRef(value);
  useLayoutEffect(() => { current.current = value; }, [value]);
  const session = useRef<DragSession | null>(null);
  const keyboardStart = useRef<DragPoint | null>(null);
  const keyboardMoved = useRef(false);
  const [held, setHeld] = useState(false);
  function update(point: DragPoint) { current.current = point; setValue(point); }
  function cancel() {
    const original = session.current?.startValue ?? keyboardStart.current;
    session.current = null;
    keyboardStart.current = null;
    keyboardMoved.current = false;
    if (original) update(original);
    setHeld(false);
  }
  useEffect(() => {
    // Browser focus changes must not leave a simulated mouse button held down.
    const loseFocus = () => {
      const original = session.current?.startValue ?? keyboardStart.current;
      session.current = null;
      keyboardStart.current = null;
      keyboardMoved.current = false;
      if (original) { current.current = original; setValue(original); }
      setHeld(false);
    };
    window.addEventListener('blur', loseFocus);
    return () => window.removeEventListener('blur', loseFocus);
  }, [setValue]);
  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (disabled || event.button !== 0 || session.current) return;
    event.preventDefault();
    event.currentTarget.focus();
    keyboardStart.current = null;
    session.current = { pointerId: event.pointerId, startPointer: { x: event.clientX, y: event.clientY }, startValue: { ...current.current }, moved: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    setHeld(true);
  }
  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const drag = session.current;
    if (!drag || drag.pointerId !== event.pointerId || disabled) return;
    const delta = { x: event.clientX - drag.startPointer.x, y: event.clientY - drag.startPointer.y };
    drag.moved = Math.max(drag.moved, Math.hypot(axis === 'y' ? 0 : delta.x, axis === 'x' ? 0 : delta.y));
    const available = travel();
    update(moveFromPointer(drag.startValue, delta, { x: axis === 'y' ? 0 : available.x, y: axis === 'x' ? 0 : available.y }, reverseX));
  }
  function onPointerUp(event: PointerEvent<HTMLElement>) {
    const drag = session.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    onPointerMove(event);
    session.current = null;
    setHeld(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!disabled) onDrop(current.current, drag.moved >= DRAG_THRESHOLD);
  }
  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (disabled || session.current) return;
    if (event.key === 'Escape') { event.preventDefault(); cancel(); return; }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (event.repeat) return;
      if (!keyboardStart.current) {
        keyboardStart.current = { ...current.current };
        keyboardMoved.current = false;
        setHeld(true);
      } else {
        keyboardStart.current = null;
        setHeld(false);
        onDrop(current.current, keyboardMoved.current);
      }
      return;
    }
    if (!keyboardStart.current || !event.key.startsWith('Arrow')) return;
    event.preventDefault();
    const point = { ...current.current };
    const horizontal = axis !== 'y', vertical = axis !== 'x';
    if (event.key === 'ArrowLeft' && horizontal) point.x = unit(point.x - .05);
    if (event.key === 'ArrowRight' && horizontal) point.x = unit(point.x + .05);
    if (event.key === 'ArrowUp' && vertical) point.y = unit(point.y - .05);
    if (event.key === 'ArrowDown' && vertical) point.y = unit(point.y + .05);
    if (point.x !== current.current.x || point.y !== current.current.y) keyboardMoved.current = true;
    update(point);
  }
  return {
    held,
    handlers: {
      onPointerDown, onPointerMove, onPointerUp,
      onPointerCancel: (event: PointerEvent<HTMLElement>) => { if (session.current?.pointerId === event.pointerId) cancel(); },
      onLostPointerCapture: (event: PointerEvent<HTMLElement>) => { if (session.current?.pointerId === event.pointerId) cancel(); },
      onKeyDown,
      onBlur: () => { if (keyboardStart.current) cancel(); },
      onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
    },
  };
}

function Header({ title, instruction, progress }: { title: string; instruction: string; progress: RoundProgress }) {
  return <div className="pd-heading">
    <span className="pd-round">Reto {progress.round + 1} de {progress.count}</span><small role="status">{Math.max(0,3-progress.errors)} de 3 estrellas en este intento</small>
    <h3>{title}</h3><p>{instruction}</p>
    <button className="btn btn-ghost" onClick={() => speak(instruction, { force: true })}><Icon name="speaker" size={21} /> Escuchar</button>
  </div>;
}

function Footer({ progress, keyboard = 'Usa Tab para llegar al objeto. Pulsa Espacio para tomarlo, las flechas para moverlo y Enter para soltar. Escape cancela.' }: { progress: RoundProgress; keyboard?: string }) {
  return <div className="pd-footer">
    <p className={`pd-feedback${progress.passed ? ' complete' : ''}`} aria-live="polite">{progress.message || 'Sin prisa. Puedes volver a intentarlo.'}</p>
    {progress.passed && <button className="btn btn-leaf btn-big" onClick={progress.next}>{progress.round + 1 === progress.count ? 'Ver mis estrellas' : 'Siguiente reto'} <Icon name="next" size={20} /></button>}
    <details className="pd-keyboard"><summary>También puedes usar el teclado</summary><p>{keyboard}</p></details>
  </div>;
}

const SCENES = ['Sol', 'Flor', 'Cometa', 'Casa', 'Estrella'] as const;
function SceneArt({ scene, size = 96 }: { scene: number; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" className="pd-scene-art">
    {scene === 0 && <><g stroke="#efb34c" strokeWidth="7" strokeLinecap="round">{Array.from({ length: 8 }, (_, i) => <path key={i} d="M60 12v10" transform={`rotate(${i * 45} 60 60)`} />)}</g><circle cx="60" cy="60" r="29" fill="#ffe595" stroke="#efb34c" strokeWidth="4" /><path d="M48 67q12 13 24 0" fill="none" stroke="#b78748" strokeWidth="4" strokeLinecap="round" /><circle cx="49" cy="53" r="3" fill="#775a50" /><circle cx="71" cy="53" r="3" fill="#775a50" /></>}
    {scene === 1 && <><path d="M60 64v42M59 87Q30 63 32 89q10 14 28 8M62 80q28-25 27-4-5 17-27 15" fill="#92d5b1" stroke="#398d76" strokeWidth="4" strokeLinejoin="round" /><g fill="#f7a8ce" stroke="#cc6a9a" strokeWidth="3">{[0, 72, 144, 216, 288].map(angle => <ellipse key={angle} cx="60" cy="31" rx="13" ry="19" transform={`rotate(${angle} 60 52)`} />)}</g><circle cx="60" cy="52" r="15" fill="#ffe393" stroke="#d7a557" strokeWidth="3" /></>}
    {scene === 2 && <><path d="m60 10 34 34-34 44-34-44z" fill="#a3dcee" stroke="#4b8fae" strokeWidth="4" strokeLinejoin="round" /><path d="m60 10 0 78M26 44h68" stroke="#4b8fae" strokeWidth="3" /><path d="M60 89q-22 14 0 25" fill="none" stroke="#526c92" strokeWidth="3" /><path d="m41 98 12-6-2 12zm20 7 11-3-1 12z" fill="#f5a6c6" /></>}
    {scene === 3 && <><rect x="27" y="51" width="68" height="55" rx="6" fill="#ffdf96" stroke="#c99a57" strokeWidth="4" /><path d="m17 54 43-38 43 38z" fill="#f3a7c9" stroke="#b77399" strokeWidth="4" strokeLinejoin="round" /><rect x="50" y="73" width="22" height="33" rx="4" fill="#88c9c5" stroke="#438f94" strokeWidth="3" /><rect x="33" y="62" width="14" height="14" rx="3" fill="#f9fcff" /><rect x="76" y="62" width="14" height="14" rx="3" fill="#f9fcff" /><circle cx="66" cy="91" r="2" fill="#fdfbf5" /></>}
    {scene === 4 && <><path d="m60 10 15 29 33 5-24 24 6 33-30-16-30 16 6-33L12 44l33-5z" fill="#ffe18b" stroke="#d2a054" strokeWidth="4" strokeLinejoin="round" /><circle cx="48" cy="56" r="3" fill="#876444" /><circle cx="72" cy="56" r="3" fill="#876444" /><path d="M49 69q11 11 22 0" fill="none" stroke="#876444" strokeWidth="4" strokeLinecap="round" /></>}
  </svg>;
}

function windowGoals(tier:Tier):DragPoint[]{return Array.from({length:2+tier},(_,i)=>{const k=(i+tier)%6;return [{x:1,y:0},{x:0,y:1},{x:1,y:1},{x:.5,y:0},{x:0,y:.5},{x:.5,y:1}][k];});}

function WindowRound({ target, disabled, success, retry }: {
  target: DragPoint; disabled: boolean; success: () => void; retry: RoundProgress['retry'];
}) {
  const surface = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<DragPoint>({ x: target.x ? 0 : 1, y: target.y ? 0 : 1 });
  const drag = useHeldDrag({ value: position, setValue: setPosition, disabled,
    travel: () => ({ x: (surface.current?.clientWidth ?? 1) * .59, y: (surface.current?.clientHeight ?? 1) * .47 }),
    onDrop: (point, moved) => {
      if (!moved) { retry('Toma la barra azul de arriba, mueve la ventana y suelta.', false); return; }
      if (closeToTarget(point, target, .14)) { setPosition(target); success(); }
      else retry('Acerca la ventana al marco punteado y suelta dentro.');
    },
  });
  const style = (point: DragPoint) => ({ left: `${point.x * 59 + 2}%`, top: `${point.y * 47 + 3}%` });
  return <div className="pd-window-field" ref={surface}>
    <div className="pd-desktop-lines" aria-hidden="true"><span /><span /><span /></div>
    <div className={`pd-window-target${disabled ? ' filled' : ''}`} style={style(target)} aria-hidden="true"><span>Aquí</span></div>
    <div className={`pd-miniwindow${drag.held ? ' held' : ''}`} style={style(position)}>
      <button className="pd-titlebar" aria-label="Tomar la ventana por su barra de título" aria-pressed={drag.held} disabled={disabled} {...drag.handlers}>
        <span className="pd-grip" aria-hidden="true">⠿</span><span>Mi página</span><span className="pd-title-dot" aria-hidden="true" />
      </button>
      <div className="pd-window-paper"><TechyMascot size={90} /><div className="pd-paper-lines" aria-hidden="true"><i /><i /></div></div>
    </div>
  </div>;
}

export function MoveWindowGame({ onFinish, tier }: PracticeProps) {
  const goals=windowGoals(tier);
  const progress = useRoundProgress(onFinish, goals.length);
  return <div className="pd-game">
    <Header title="Lleva la ventana a su lugar" instruction="Mantén presionada la barra azul de arriba. Arrastra la ventana hasta el marco punteado y suelta." progress={progress} />
    <WindowRound key={progress.round} target={goals[progress.round]} disabled={progress.passed} success={progress.success} retry={progress.retry} />
    <Footer progress={progress} />
  </div>;
}

function ScrollRound({ target, start, disabled, success, retry }: {
  target: number; start: number; disabled: boolean; success: () => void; retry: RoundProgress['retry'];
}) {
  const track = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: start / 4 });
  const drag = useHeldDrag({ value: position, setValue: setPosition, disabled, axis: 'y',
    travel: () => ({ x: 0, y: (track.current?.clientHeight ?? 1) * .78 }),
    onDrop: (point, moved) => {
      if (!moved) { retry('Toma la barra rosa, muévela hacia arriba o abajo y suelta.', false); return; }
      if (Math.abs(point.y - target / 4) <= .065) { setPosition({ x: 0, y: target / 4 }); success(); }
      else retry('Mueve un poquito más la barra hasta que se vea el dibujo completo.', false);
    },
  });
  return <>
    <div className="pd-search-target">Busca esta página: <SceneArt scene={target} size={58} /><strong>{SCENES[target]}</strong></div>
    <div className="pd-scroll-layout">
      <div className="pd-document-window" aria-label="Documento de cinco páginas">
        <div className="pd-document-pages" style={{ transform: `translateY(-${position.y * 80}%)` }}>
          {SCENES.map((name, index) => <div className="pd-document-page" key={name} aria-hidden={Math.abs(position.y * 4 - index) > .55}>
            <span className="pd-page-heading">Mi libro de dibujos</span><SceneArt scene={index} size={140} /><strong>{name}</strong><span>Página {index + 1}</span>
          </div>)}
        </div>
      </div>
      <div className="pd-scroll-track" ref={track}>
        <span className="pd-track-arrow up" aria-hidden="true">↑</span><span className="pd-track-arrow down" aria-hidden="true">↓</span>
        <button className={`pd-scroll-thumb${drag.held ? ' held' : ''}`} style={{ top: `${position.y * 78}%` }}
          aria-label={`Barra de desplazamiento. Página visible ${Math.round(position.y * 4) + 1} de 5. Espacio para tomar, flechas arriba y abajo para mover, Enter para soltar.`}
          aria-pressed={drag.held} disabled={disabled} {...drag.handlers}>
          <svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true"><path d="M5 8h14M5 14h14M5 20h14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
        </button>
      </div>
    </div>
    <span className="pd-small-note">En este reto usamos la barra de desplazamiento.</span>
  </>;
}

const SCROLL_TARGETS = [3,1,4,0,2,4,1,3];
export function ScrollbarGame({ onFinish, tier }: PracticeProps) {
  const targets=SCROLL_TARGETS.slice(0,2+tier).map(n=>(n+tier-1)%5);
  const progress = useRoundProgress(onFinish, targets.length);
  return <div className="pd-game">
    <Header title="Encuentra la página" instruction="Toma la barra rosa del lado derecho. Arrástrala arriba o abajo hasta ver la página que buscamos. Después, suelta." progress={progress} />
    <ScrollRound key={progress.round} target={targets[progress.round]} start={progress.round ? targets[progress.round-1] : (targets[0]+2)%5}
      disabled={progress.passed} success={progress.success} retry={progress.retry} />
    <Footer progress={progress} />
  </div>;
}

function PanRound({ target, start, disabled, success, retry, tier }: {
  tier: Tier; target: number; start: number; disabled: boolean; success: () => void; retry: RoundProgress['retry'];
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: start / 2, y: 0 });
  const drag = useHeldDrag({ value: position, setValue: setPosition, disabled, axis: 'x', reverseX: true,
    travel: () => ({ x: (viewport.current?.clientWidth ?? 1) * 2, y: 0 }),
    onDrop: (point, moved) => {
      if (!moved) { retry('Mantén presionado el mapa, muévelo hacia un lado y suelta.', false); return; }
      if (Math.abs(point.x - target / 2) <= .06) { setPosition({ x: target / 2, y: 0 }); success(); }
      else retry('Sigue deslizando hasta colocar el dibujo en el centro. Puedes soltar y volver a tomar el mapa.', false);
    },
  });
  const mapScenes = [3, 1, 2].map(n=>(n+tier-1)%5);
  return <>
    <div className="pd-search-target">Lleva al centro: <SceneArt scene={mapScenes[target]} size={58} /><strong>{SCENES[mapScenes[target]]}</strong></div>
    <div ref={viewport} className={`pd-map-viewport${drag.held ? ' held' : ''}`} tabIndex={disabled ? -1 : 0} role="button"
      aria-label="Mapa para arrastrar. Espacio para tomar, flechas izquierda y derecha para explorar, Enter para soltar." aria-pressed={drag.held} aria-disabled={disabled}
      {...drag.handlers}>
      <div className="pd-map-world" style={{ transform: `translateX(-${position.x * 200 / 3}%)` }}>
        {mapScenes.map((scene, index) => <div className={`pd-map-place place-${index}`} key={scene}>
          <svg className="pd-map-cloud" width="110" height="40" viewBox="0 0 110 40" aria-hidden="true"><path d="M15 35A14 14 0 0 1 15 7a22 22 0 0 1 41 0 17 17 0 0 1 31 7 11 11 0 0 1 4 21Z" fill="#fff" /></svg>
          <SceneArt scene={scene} size={150} /><strong>{SCENES[scene]}</strong>
          <span className="pd-map-path" aria-hidden="true" />
        </div>)}
      </div>
      <div className="pd-map-frame" aria-hidden="true"><span>Centro</span></div>
      <span className="pd-map-edge left" aria-hidden="true">←</span><span className="pd-map-edge right" aria-hidden="true">→</span>
    </div>
    <span className="pd-small-note">Arrastra el dibujo hacia el centro. Si necesitas, suelta y vuelve a arrastrar.</span>
  </>;
}

const PAN_TARGETS = [1,0,2,0,1,2,1,0];
export function PanPageGame({ onFinish, tier }: PracticeProps) {
  const targets=PAN_TARGETS.slice(0,2+tier).map(n=>(n+tier-1)%3);
  const progress = useRoundProgress(onFinish, targets.length);
  return <div className="pd-game">
    <Header title="Explora una página grande" instruction="Mantén presionado el mapa y arrástralo hacia un lado. Lleva el dibujo al centro y suelta." progress={progress} />
    <PanRound key={progress.round} tier={tier} target={targets[progress.round]} start={progress.round ? targets[progress.round-1] : (targets[0]+1)%3}
      disabled={progress.passed} success={progress.success} retry={progress.retry} />
    <Footer progress={progress} keyboard="Usa Tab para llegar al mapa. Pulsa Espacio para tomarlo. Con flecha derecha exploras lo que hay más a la derecha; con izquierda vuelves. Enter suelta y Escape cancela." />
  </div>;
}

type CardDrag = { page: number; pointerId: number; start: DragPoint; moved: boolean };
function PageCard({ page, round, small = false }: { page: number; round: number; small?: boolean }) {
  return <span className={`pd-page-card${small ? ' small' : ''}`}><span className="pd-page-number">{page}</span><SceneArt scene={(page + round) % SCENES.length} size={small ? 56 : 78} /><span className="pd-card-lines" aria-hidden="true"><i /><i /></span></span>;
}

function PageOrderRound({ count, round, disabled, success, retry }: {
  count: number; round: number; disabled: boolean; success: () => void; retry: RoundProgress['retry'];
}) {
  const order = Array.from({length:count},(_,i)=>(i+Math.ceil(count/2))%count+1).reverse();
  const [placed, setPlaced] = useState<number[]>([]);
  const placedRef = useRef<number[]>([]);
  const zones = useRef<(HTMLDivElement | null)[]>([]);
  const drag = useRef<CardDrag | null>(null);
  const [ghost, setGhost] = useState<{ page: number; x: number; y: number } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [keyboardSlot, setKeyboardSlot] = useState(1);
  const liveRound = useRef(true);
  useEffect(() => {
    liveRound.current = true;
    const cancel = () => { drag.current = null; setGhost(null); setSelected(null); };
    window.addEventListener('blur', cancel);
    return () => { liveRound.current = false; window.removeEventListener('blur', cancel); };
  }, []);

  function drop(page: number, slot: number) {
    if (disabled || placedRef.current.includes(page)) return;
    if (!pageOrderDrop(page, slot, placedRef.current, count)) { retry('Busca el espacio con el mismo número.'); return; }
    const next = [...placedRef.current, page];
    placedRef.current = next;
    setPlaced(next);
    if (next.length === count) success();
    else retry('¡Bien! Ahora coloca otra página.', false);
  }
  function start(event: PointerEvent<HTMLButtonElement>, page: number) {
    if (disabled || event.button !== 0 || drag.current || placedRef.current.includes(page)) return;
    event.preventDefault();
    event.currentTarget.focus();
    setSelected(null);
    drag.current = { page, pointerId: event.pointerId, start: { x: event.clientX, y: event.clientY }, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const held = drag.current;
    if (!held || held.pointerId !== event.pointerId || disabled) return;
    if (Math.hypot(event.clientX - held.start.x, event.clientY - held.start.y) >= DRAG_THRESHOLD) held.moved = true;
    if (held.moved) setGhost({ page: held.page, x: event.clientX, y: event.clientY });
  }
  function cancel() { drag.current = null; setGhost(null); }
  function end(event: PointerEvent<HTMLButtonElement>) {
    const held = drag.current;
    if (!held || held.pointerId !== event.pointerId || !liveRound.current) return;
    move(event);
    cancel();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!held.moved) { retry('Toma una página, muévela hasta su espacio y suelta.', false); return; }
    const point = { x: event.clientX, y: event.clientY };
    const slot = zones.current.findIndex(zone => zone && insideDropZone(point, zone.getBoundingClientRect())) + 1;
    if (slot < 1) { retry('Suelta la página dentro de un espacio punteado.', false); return; }
    drop(held.page, slot);
  }
  function key(event: KeyboardEvent<HTMLButtonElement>, page: number) {
    if (disabled) return;
    if (event.key === 'Escape') { event.preventDefault(); setSelected(null); return; }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (event.repeat) return;
      if (selected === page) { drop(page, keyboardSlot); setSelected(null); }
      else { setSelected(page); setKeyboardSlot(1); }
    } else if (selected === page && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      setKeyboardSlot(slot => Math.max(1, Math.min(count, slot + (event.key === 'ArrowLeft' ? -1 : 1))));
    }
  }
  return <>
    <div className="pd-page-slots" style={{ '--page-count': count } as CSSProperties}>
      {Array.from({ length: count }, (_, index) => index + 1).map(page => <div className={`pd-page-slot${placed.includes(page) ? ' filled' : ''}${selected !== null && keyboardSlot === page ? ' targeted' : ''}`}
        ref={node => { zones.current[page - 1] = node; }} key={page} aria-label={`Espacio para la página ${page}${placed.includes(page) ? ', colocado' : ''}`}>
        {placed.includes(page) ? <PageCard page={page} round={round} /> : <><span className="pd-slot-number">{page}</span><span>Página {page}</span></>}
      </div>)}
    </div>
    <div className="pd-page-bank" aria-label="Páginas por ordenar">
      {order.map(page => placed.includes(page) ? <span key={page} className="pd-bank-placeholder" aria-hidden="true" /> :
        <button key={page} className={`pd-draggable-card${ghost?.page === page ? ' dragging' : ''}${selected === page ? ' selected' : ''}`} disabled={disabled}
          aria-label={`Tomar página ${page}`} aria-pressed={selected === page} onPointerDown={event => start(event, page)} onPointerMove={move} onPointerUp={end}
          onPointerCancel={event => { if (drag.current?.pointerId === event.pointerId) cancel(); }}
          onLostPointerCapture={event => { if (drag.current?.pointerId === event.pointerId) cancel(); }} onKeyDown={event => key(event, page)}
          onContextMenu={event => event.preventDefault()} onBlur={() => { if (selected === page) setSelected(null); }}>
          <PageCard page={page} round={round} />
        </button>)}
    </div>
    {selected !== null && <p className="pd-small-note" aria-live="polite">Página {selected} tomada. Destino: espacio {keyboardSlot}. Usa las flechas y Enter.</p>}
    {ghost && createPortal(<div className="pd-page-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true"><PageCard page={ghost.page} round={round} small /></div>, document.body)}
  </>;
}

export function OrderPagesGame({ onFinish, tier }: PracticeProps) {
  const progress = useRoundProgress(onFinish, 2+Math.floor((tier-1)/2));
  return <div className="pd-game">
    <Header title="Ordena las páginas de mi libro" instruction="Toma una página de abajo. Arrástrala al espacio con el mismo número y suelta." progress={progress} />
    <PageOrderRound key={progress.round} round={progress.round} count={2+tier} disabled={progress.passed} success={progress.success} retry={progress.retry} />
    <Footer progress={progress} keyboard="Usa Tab para llegar a una página. Espacio la toma. Las flechas izquierda y derecha eligen un espacio. Enter coloca la página. Escape cancela." />
  </div>;
}

