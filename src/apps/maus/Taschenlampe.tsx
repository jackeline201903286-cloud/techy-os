import { useRef, useState, type PointerEvent } from 'react';
import type { EmojiName } from '../../core/emoji';
import type { Pt } from '../../core/geometry';
import { useElementSize, useInterval, useTimeouts } from '../../core/hooks';
import { defaultRng, sample, shuffle } from '../../core/random';
import { sfx } from '../../core/sound';
import { speak } from '../../core/speech';
import { Emoji } from '../../os/Emoji';
import { Icon } from '../../os/Icon';
import type { LevelProps } from '../shared/levelTypes';
import { LAMP_LEVELS, lampHit, lampLayout } from './lampModel';
import './lamp050.css';

const FRIENDS: { emoji: EmojiName; name: string }[] = [
  { emoji: 'owl', name: 'el búho' }, { emoji: 'bat', name: 'el murciélago' },
  { emoji: 'hedgehog', name: 'el erizo' }, { emoji: 'raccoon', name: 'el mapache' },
  { emoji: 'mouse-face', name: 'el ratón' }, { emoji: 'badger', name: 'el tejón' },
  { emoji: 'cat-face', name: 'el gato' }, { emoji: 'fox', name: 'el zorro' },
  { emoji: 'teddy-bear', name: 'el osito' }, { emoji: 'ghost', name: 'el fantasma' },
];
const MOON = { emoji: 'crescent-moon' as const, name: 'la luna' };
const STEP = 50;

export function Taschenlampe({ tier, onDone }: LevelProps) {
  const cfg = LAMP_LEVELS[tier];
  const field = useRef<HTMLDivElement>(null), dark = useRef<HTMLDivElement>(null);
  const targets = useRef<(HTMLButtonElement | null)[]>([]);
  const { width, height } = useElementSize(field);
  const [friends] = useState(() => shuffle(defaultRng, [...sample(defaultRng, FRIENDS, cfg.count - 1), MOON]));
  const [jitter] = useState(() => friends.map(() => ({ x: defaultRng(), y: defaultRng() })));
  const spots = lampLayout(width, height, cfg.count, cfg.size, jitter);
  const [found, setFound] = useState<boolean[]>(() => friends.map(() => false));
  const foundRef = useRef(found);
  const pointer = useRef<Pt | null>(null), dwell = useRef<number[]>(friends.map(() => 0));
  const finished = useRef(false), later = useTimeouts();
  const [hint, setHint] = useState<number | null>(null);

  function markFound(index: number) {
    if (finished.current || foundRef.current[index]) return;
    const next = foundRef.current.map((v, i) => v || i === index);
    foundRef.current = next; setFound(next); setHint(null);
    sfx.found(); speak(`¡Encontraste ${friends[index].name}!`);
    if (next.every(Boolean)) { finished.current = true; later(onDone, 1200); }
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: e.clientX, y: e.clientY };
    dark.current?.style.setProperty('--x', `${e.clientX - r.left}px`);
    dark.current?.style.setProperty('--y', `${e.clientY - r.top}px`);
    dark.current?.style.setProperty('--r', `${cfg.light}px`);
  }
  useInterval(() => {
    if (finished.current) return;
    let next = -1;
    targets.current.forEach((el, i) => {
      if (!el || foundRef.current[i]) return;
      const hit = lampHit(pointer.current, el.getBoundingClientRect());
      dwell.current[i] = hit ? dwell.current[i] + STEP : 0;
      if (next < 0 && dwell.current[i] >= cfg.dwell) next = i;
    });
    if (next >= 0) markFound(next);
  }, STEP);

  return <div className="lamp-field lamp-v050">
    <header className="lamp-guide">
      <div><strong>Encuentra la luna y sus amigos</strong><span aria-live="polite">{found.filter(Boolean).length} de {friends.length} encontrados</span></div>
      <div className="lamp-targets" aria-label="Objetivos de la linterna">
        {friends.map((f, i) => <span key={f.emoji} className={`lamp-check${found[i] ? ' is-found' : ''}`} title={`${f.name}: ${found[i] ? 'encontrado' : 'pendiente'}`}>
          <Emoji name={f.emoji} size={34}/><span className="sr-only">{f.name}: {found[i] ? 'encontrado' : 'pendiente'}</span>
          {found[i] && <Icon name="check" size={15}/>}
        </span>)}
      </div>
      <button className="btn btn-ghost btn-small" disabled={found.every(Boolean)} onClick={() => {
        const i = found.findIndex(v => !v); setHint(i); speak(`Busca ${friends[i].name}, en el círculo de luz.`);
      }}>Mostrar pista</button>
    </header>
    <div ref={field} className="lamp-search-area" onPointerMove={move} onPointerEnter={move} onPointerDown={move}
      onPointerLeave={() => { pointer.current = null; dark.current?.style.setProperty('--r', '0px'); }}>
      {spots.map((spot, i) => <button key={friends[i].emoji} ref={el => { targets.current[i] = el; }} type="button"
        data-lamp-target={friends[i].emoji} data-found={found[i]} tabIndex={found[i] ? -1 : 0}
        aria-label={`${friends[i].name}${found[i] ? ', encontrado' : ', iluminar'}`}
        className={`lamp-friend${found[i] ? ' is-found' : ''}${hint === i ? ' lamp-hinted' : ''}`}
        style={{ left: spot.x, top: spot.y, width: spot.size, height: spot.size }}
        onClick={e => { if (e.detail === 0) markFound(i); }} onPointerUp={e => { if (e.pointerType === 'touch') markFound(i); }}>
        <Emoji name={friends[i].emoji} size={spot.size}/>
      </button>)}
      <div ref={dark} className="lamp-dark"/>
    </div>
    <p className="lamp-footnote">Mueve el mouse y mantén la luz un instante sobre cada dibujo. Las pistas no quitan estrellas.</p>
  </div>;
}
