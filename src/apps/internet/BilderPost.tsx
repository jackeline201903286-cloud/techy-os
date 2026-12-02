import { useEffect, useRef, useState } from 'react';
import { emojiUrl, type EmojiName } from '../../core/emoji';
import { useAfterSpeech, useTimeouts } from '../../core/hooks';
import { sfx } from '../../core/sound';
import { Emoji } from '../../os/Emoji';
import type { LevelProps } from '../shared/levelTypes';
import { ProgressDots } from '../shared/LevelUi';
import { nextHop, type Link, type Pt } from './net';
import { cable, useTravel, type MapEdge, type MapNode } from './map';
import { NetMap, Story } from './ui';

const W = 1000;
const H = 560;

/** Capítulo 2: paquetes de datos; cómo llega una foto a la abuela. */
export function BilderPost({ tier, onDone }: LevelProps) {
  const result = useRef({ tier, errors: 0, finished: false });
  const onError = () => {
    if (result.current.tier !== tier) result.current = { tier, errors: 0, finished: false };
    if (!result.current.finished) result.current.errors++;
  };
  const finish = () => {
    if (result.current.tier !== tier) result.current = { tier, errors: 0, finished: false };
    if (result.current.finished) return;
    result.current.finished = true;
    onDone(result.current.errors);
  };
  if (tier === 1) return <Puzzle onDone={finish} />;
  if (tier === 2) return <Wegweiser onDone={finish} onError={onError} />;
  return <Reihenfolge onDone={finish} onError={onError} />;
}

type ExerciseProps = { onDone: () => void; onError: () => void };

const at = (nodes: MapNode[], ...ids: string[]): Pt[] => ids.map((id) => nodes.find((n) => n.id === id)!);

// ---------------------------------------------------------------------------
// Nivel 1: una foto en cuatro paquetes
// ---------------------------------------------------------------------------

const QUARTERS = [
  { x: 0, y: 0 },
  { x: 60, y: 0 },
  { x: 0, y: 60 },
  { x: 60, y: 60 },
];

function Photo({ x, y, pieces, cut }: { x: number; y: number; pieces: number[]; cut?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} className="nm-photo">
      <defs>
        {QUARTERS.map((q, i) => (
          <clipPath key={i} id={`q-${x}-${i}`}>
            <rect x={q.x} y={q.y} width="60" height="60" />
          </clipPath>
        ))}
      </defs>
      <rect x="-8" y="-8" width="136" height="136" rx="14" className="nm-photo-frame" />
      {pieces.map((i) => (
        <image key={i} href={emojiUrl('cat-face')} width="120" height="120" clipPath={`url(#q-${x}-${i})`} />
      ))}
      {cut && <path d="M60 -4v128M-4 60h128" className="nm-photo-cut" />}
    </g>
  );
}

const POST_NODES: MapNode[] = [
  { id: 'laptop', icon: 'laptop', label: 'Tu computadora', x: 110, y: 300, size: 96 },
  { id: 'r1', icon: 'router', label: 'Router', x: 310, y: 170, size: 84 },
  { id: 'r2', icon: 'router', label: 'Router', x: 500, y: 390, size: 84 },
  { id: 'r3', icon: 'router', label: 'Router', x: 690, y: 170, size: 84 },
  { id: 'oma', icon: 'old-woman', label: 'Abuela', x: 890, y: 300, size: 96 },
];

function Puzzle({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<'foto' | 'pakete' | 'fertig'>('foto');
  const [waiting, setWaiting] = useState([0, 1, 2, 3]);
  const [arrived, setArrived] = useState<number[]>([]);
  const [story, setStory] = useState('Esta es tu foto de un gato. Para enviarla, la computadora divide sus datos en cuatro pequeños paquetes…');
  const travel = useTravel();
  const later = useAfterSpeech();
  const sent = useRef(new Set<number>());
  const received = useRef(new Set<number>());

  useEffect(() => {
    later(() => {
      sfx.whoosh();
      setPhase('pakete');
      setStory('¡Haz clic en un paquete! Viajará de un router a otro hasta llegar a la abuela.');
    }, 2600);
  }, [later]);

  const nodes: MapNode[] = [
    ...POST_NODES.map((n): MapNode => ({
      ...n,
      tone: n.id === 'oma' && phase === 'fertig' ? 'on' : n.id.startsWith('r') && travel.moving ? 'on' : 'plain',
      badge: n.id === 'oma' && phase === 'fertig' ? 'waving-hand' : undefined,
    })),
    ...(phase === 'pakete' ? waiting : []).map((i): MapNode => ({
      id: `paket-${i}`,
      icon: 'envelope',
      label: String(i + 1),
      x: 52 + i * 78,
      y: 445,
      size: 62,
      tone: 'pick',
    })),
  ];
  const edges: MapEdge[] = [
    cable(nodes, 'laptop', 'r1', { tone: travel.moving ? 'active' : 'plain' }),
    cable(nodes, 'r1', 'r2', { tone: travel.moving ? 'active' : 'plain' }),
    cable(nodes, 'r2', 'r3', { tone: travel.moving ? 'active' : 'plain' }),
    cable(nodes, 'r3', 'oma', { tone: travel.moving ? 'active' : 'plain' }),
  ];

  const send = (id: string) => {
    if (!id.startsWith('paket-')) return;
    const i = Number(id.slice(6));
    if (phase !== 'pakete' || !waiting.includes(i) || sent.current.has(i)) return;
    sent.current.add(i);
    sfx.tap();
    setWaiting((w) => w.filter((x) => x !== i));
    travel.send({
      id,
      icon: 'envelope',
      label: String(i + 1),
      points: at(POST_NODES, 'laptop', 'r1', 'r2', 'r3', 'oma'),
      ms: 2800,
      onArrive: () => {
        if (received.current.has(i)) return;
        received.current.add(i);
        sfx.pop();
        setArrived((a) => [...a, i]);
        const total = received.current.size;
        if (total === 4) {
          sfx.success();
          setPhase('fertig');
          setStory('¡Llegaron todos los paquetes! La tableta de la abuela los junta para mostrar la foto completa.');
          later(onDone, 2800);
        } else {
          setStory(`El paquete ${i + 1} llegó a la abuela. ${4 - total === 1 ? '¡Falta uno!' : `Faltan ${4 - total}.`}`);
        }
      },
    });
  };

  return (
    <div className="net-level">
      <Story text={story} mood={phase === 'fertig' ? 'cheer' : 'happy'} />
      <div className="net-stage">
        <NetMap
          width={W}
          height={H}
          label="Tu computadora, tres routers y la abuela"
          nodes={nodes}
          edges={edges}
          packets={travel.packets}
          overlay={
            <>
              <Photo x={46} y={60} pieces={phase === 'foto' ? [0, 1, 2, 3] : waiting} cut />
              <Photo x={830} y={392} pieces={arrived} />
            </>
          }
          onNodeClick={send}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Nivel 2: los routers leen la dirección
// ---------------------------------------------------------------------------

const ROUTER_NODES: MapNode[] = [
  { id: 'laptop', icon: 'laptop', label: 'Tú', x: 62, y: 280, size: 76 },
  { id: 'A', icon: 'router', label: 'Router A', x: 185, y: 280, size: 80 },
  { id: 'B', icon: 'router', label: 'Router B', x: 345, y: 128, size: 80 },
  { id: 'C', icon: 'router', label: 'Router C', x: 345, y: 432, size: 80 },
  { id: 'D', icon: 'router', label: 'Router D', x: 520, y: 280, size: 80 },
  { id: 'E', icon: 'router', label: 'Router E', x: 690, y: 128, size: 80 },
  { id: 'F', icon: 'router', label: 'Router F', x: 690, y: 432, size: 80 },
  { id: 'G', icon: 'router', label: 'Router G', x: 800, y: 280, size: 80 },
  { id: 'oma', icon: 'old-woman', label: 'Abuela', x: 925, y: 118, size: 76 },
  { id: 'zoo', icon: 'lion', label: 'Servidor del zoológico', x: 925, y: 280, size: 76 },
  { id: 'schule', icon: 'school', label: 'Escuela', x: 925, y: 442, size: 76 },
];

const ROUTER_LINKS: Link[] = [
  { a: 'laptop', b: 'A' }, { a: 'A', b: 'B' }, { a: 'A', b: 'C' }, { a: 'B', b: 'D' }, { a: 'C', b: 'D' },
  { a: 'B', b: 'E' }, { a: 'D', b: 'E' }, { a: 'D', b: 'F' }, { a: 'C', b: 'F' }, { a: 'E', b: 'G' },
  { a: 'F', b: 'G' }, { a: 'D', b: 'G' }, { a: 'E', b: 'oma' }, { a: 'G', b: 'zoo' }, { a: 'F', b: 'schule' },
];

const ROUTER_POINTS = Object.fromEntries(ROUTER_NODES.map((n) => [n.id, { x: n.x, y: n.y }]));

const DESTINATIONS: { id: string; name: string; ip: string; prefix: string; emoji: EmojiName; color: string }[] = [
  { id: 'oma', name: 'Abuela', ip: '203.0.113.7', prefix: '203.0.113.', emoji: 'old-woman', color: '#ff7a2f' },
  { id: 'zoo', name: 'Zoológico', ip: '192.0.2.44', prefix: '192.0.2.', emoji: 'lion', color: '#2fbf62' },
  { id: 'schule', name: 'Escuela', ip: '198.51.100.20', prefix: '198.51.100.', emoji: 'school', color: '#8a6bff' },
];

const nameOf = (id: string) => ROUTER_NODES.find((n) => n.id === id)?.label ?? id;

function Wegweiser({ onDone, onError }: ExerciseProps) {
  const [round, setRound] = useState(0);
  const [here, setHere] = useState('A');
  const [hint, setHint] = useState(false);
  const missed = useRef(false);
  const blocked = useRef(false);
  const [results, setResults] = useState<('ok' | 'miss')[]>([]);
  const dest = DESTINATIONS[round];
  const [story, setStory] = useState(
    `Este paquete va a ${dest.name}: ${dest.ip}. Está en el router A. Mira la guía de rutas: ¿cuál es el siguiente router?`,
  );
  const travel = useTravel();
  const later = useAfterSpeech();
  const finished = results.length === DESTINATIONS.length;
  const moving = travel.moving;

  const neighbors = ROUTER_LINKS.filter((l) => l.a === here || l.b === here).map((l) => (l.a === here ? l.b : l.a));
  const nodes: MapNode[] = ROUTER_NODES.map((n) => ({
    ...n,
    tone: n.id === here ? 'on' : !moving && !finished && neighbors.includes(n.id) && n.id !== 'laptop' ? 'pick' : n.id === dest.id ? 'goal' : 'plain',
  }));
  const edges: MapEdge[] = ROUTER_LINKS.map((l) => cable(nodes, l.a, l.b));
  const packets = moving
    ? travel.packets
    : [{ id: 'paket', at: ROUTER_POINTS[here], icon: 'envelope' as EmojiName, size: 40 }];

  const pick = (id: string) => {
    if (blocked.current || finished || !neighbors.includes(id) || id === 'laptop') return;
    const right = nextHop(ROUTER_POINTS, ROUTER_LINKS, here, dest.id);
    if (id !== right) {
      onError();
      sfx.wrong();
      setHint(true);
      missed.current = true;
      setStory(`¡Casi! La guía de ${nameOf(here)} dice: ${dest.prefix}… va hacia ${right === dest.id ? dest.name : nameOf(right ?? '')}.`);
      return;
    }
    blocked.current = true;
    sfx.click();
    setHint(false);
    travel.send({
      id: `hop-${here}-${id}`,
      icon: 'envelope',
      size: 40,
      points: [ROUTER_POINTS[here], ROUTER_POINTS[id]],
      ms: 850,
      onArrive: () => {
        setHere(id);
        if (id !== dest.id) {
          blocked.current = false;
          setStory(`El paquete está en ${nameOf(id)}. ¿Qué dice la guía para llegar a ${dest.ip}?`);
          return;
        }
        sfx.success();
        const nextResults: ('ok' | 'miss')[] = [...results, missed.current ? 'miss' : 'ok'];
        setResults(nextResults);
        if (nextResults.length === DESTINATIONS.length) {
          setStory('¡Llegaron los tres paquetes! Los routers leen la dirección de cada paquete y lo envían al siguiente lugar, paso a paso.');
          later(onDone, 3000);
          return;
        }
        setStory(`¡Llegamos a ${dest.name}! Pronto viene otro paquete…`);
        later(() => {
          const next = DESTINATIONS[round + 1];
          setRound(round + 1);
          setHere('A');
          missed.current = false;
          blocked.current = false;
          setStory(`Otro paquete para ${next.name}: ${next.ip}. ¿Hacia dónde lo envía el router A?`);
        }, 1800);
      },
    });
  };

  const table = here.length === 1 && !finished
    ? DESTINATIONS.map((d) => {
        const hop = nextHop(ROUTER_POINTS, ROUTER_LINKS, here, d.id);
        return { ...d, to: hop === d.id ? `directo a ${d.name}` : nameOf(hop ?? '') };
      })
    : [];

  return (
    <div className="net-level">
      <Story text={story} mood={finished ? 'cheer' : 'happy'} />
      <div className="net-stage">
        <NetMap
          width={W}
          height={H}
          label="Una red con siete routers"
          nodes={nodes}
          edges={edges}
          packets={packets}
          onNodeClick={pick}
        />
        {table.length > 0 && (
          <aside className="net-sign" aria-label={`Guía de rutas de ${nameOf(here)}`}>
            <div className="net-sign-head">Guía de rutas de {nameOf(here)}</div>
            {table.map((row) => (
              <div key={row.id} className={['net-sign-row', row.id === dest.id ? 'is-current' : '', row.id === dest.id && hint ? 'is-hint' : ''].filter(Boolean).join(' ')}>
                <Emoji name={row.emoji} size={22} />
                <span className="net-ip">{row.prefix}…</span>
                <span className="net-arrow">→</span>
                <b>{row.to}</b>
              </div>
            ))}
          </aside>
        )}
        <div className="net-label-chip">
          <Emoji name={dest.emoji} size={26} />
          Para: <b>{dest.ip}</b> ({dest.name})
        </div>
      </div>
      <div className="net-controls">
        <ProgressDots states={DESTINATIONS.map((_, i) => results[i] ?? (i === round ? 'now' : 'todo'))} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Nivel 3: ordenar los números y pedir el paquete que falta
// ---------------------------------------------------------------------------

const LETTERS = 'HOLAABUE'.split('');
const LOST = 7;

const TCP_NODES: MapNode[] = [
  { id: 'du', icon: 'laptop', label: 'Tú', x: 90, y: 250, size: 90 },
  { id: 't1', icon: 'router', label: 'Router', x: 330, y: 105, size: 72 },
  { id: 't2', icon: 'router', label: 'Router', x: 670, y: 105, size: 72 },
  { id: 'b1', icon: 'router', label: 'Router', x: 300, y: 395, size: 72 },
  { id: 'b2', icon: 'router', label: 'Router', x: 500, y: 430, size: 72 },
  { id: 'b3', icon: 'router', label: 'Router', x: 700, y: 395, size: 72 },
  { id: 'oma', icon: 'old-woman', label: 'Abuela', x: 910, y: 250, size: 90 },
];
const TOP = ['du', 't1', 't2', 'oma'];
const BOTTOM = ['du', 'b1', 'b2', 'b3', 'oma'];
/** Ruta de cada paquete: la de arriba es más corta y rápida. */
const PLAN: ('top' | 'bottom')[] = ['top', 'bottom', 'top', 'bottom', 'bottom', 'top', 'bottom', 'top'];

function Reihenfolge({ onDone, onError }: ExerciseProps) {
  const [phase, setPhase] = useState<'reise' | 'ordnen'>('reise');
  const [tray, setTray] = useState<number[]>([]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [jam, setJam] = useState(false);
  const [asked, setAsked] = useState(false);
  const [story, setStory] = useState('Tu mensaje para la abuela está dividido en 8 paquetes. Cada uno tiene un número. Ahora viajarán por distintos caminos.');
  const travel = useTravel();
  const later = useAfterSpeech();
  const tick = useTimeouts();
  const received = useRef(new Set<number>());
  const placedNumbers = useRef<number[]>([]);
  const requested = useRef(false);
  const nextNeeded = placed.length + 1;
  const done = placed.length === LETTERS.length;
  const { send } = travel;

  useEffect(() => {
    PLAN.forEach((way, i) => {
      const n = i + 1;
      tick(() => {
        const lost = n === LOST;
        const ids = way === 'top' ? TOP : BOTTOM;
        send({
          id: `p${n}`,
          icon: 'envelope',
          label: String(n),
          size: 42,
          points: at(TCP_NODES, ...(lost ? ['du', 'b1', 'b2'] : ids)),
          ms: lost ? 1500 : way === 'top' ? 1900 : 3100,
          onArrive: () => {
            if (lost) {
              sfx.boing();
              setJam(true);
              tick(() => setJam(false), 1800);
              return;
            }
            if (received.current.has(n)) return;
            received.current.add(n);
            sfx.pop();
            setTray((t) => [...t, n]);
            if (received.current.size === LETTERS.length - 1) {
              setPhase('ordnen');
              setStory('¡Los paquetes llegaron en distinto orden! Ordénalos: haz clic primero en el paquete 1, después en el 2 y así hasta terminar.');
            }
          },
        });
      }, 900 + i * 380);
    });
  }, [tick, send]);

  const place = (n: number) => {
    if (!received.current.has(n) || placedNumbers.current.includes(n)) return;
    const needed = placedNumbers.current.length + 1;
    if (n !== needed) {
      onError();
      sfx.wrong();
      setStory(`¡Primero va el paquete ${needed}!`);
      return;
    }
    sfx.click();
    const next = [...placedNumbers.current, n];
    placedNumbers.current = next;
    setPlaced(next);
    setTray((t) => t.filter((x) => x !== n));
    if (next.length === LETTERS.length) {
      sfx.fanfare();
      setStory('«HOLA ABUE»: ¡llegó el mensaje completo! Los números ayudan a la computadora de la abuela a ordenar los paquetes y saber si falta alguno.');
      later(onDone, 3200);
    } else if (next.length + 1 === LOST && !asked) {
      setStory(`¡Falta el paquete ${LOST}! Se perdió en el camino. ¿Qué hace la computadora de la abuela? Pide que lo envíen otra vez.`);
    } else {
      setStory(`¡Bien! Ahora va el paquete ${next.length + 1}.`);
    }
  };

  const ask = () => {
    if (requested.current || placedNumbers.current.length + 1 !== LOST) return;
    requested.current = true;
    setAsked(true);
    sfx.tap();
    setStory(`«¡Envíen otra vez el paquete ${LOST}, por favor!». Ya viene de camino.`);
    travel.send({
      id: 'frage',
      icon: 'speech-balloon',
      size: 38,
      points: at(TCP_NODES, 'oma', 't2', 't1', 'du'),
      ms: 1300,
      onArrive: () =>
        travel.send({
          id: `p${LOST}`,
          icon: 'envelope',
          label: String(LOST),
          size: 42,
          points: at(TCP_NODES, ...TOP),
          ms: 1500,
          onArrive: () => {
            if (received.current.has(LOST)) return;
            received.current.add(LOST);
            sfx.pop();
            setTray((t) => [...t, LOST]);
            setStory(`¡Aquí está el paquete ${LOST}! Ponlo en su lugar.`);
          },
        }),
    });
  };

  const nodes: MapNode[] = TCP_NODES.map((n) => ({ ...n, tone: n.id === 'b2' && jam ? 'warn' : n.id === 'oma' && done ? 'on' : 'plain' }));
  const edges: MapEdge[] = [
    ...TOP.slice(1).map((id, i) => cable(nodes, TOP[i], id, { tone: 'route-a' })),
    ...BOTTOM.slice(1).map((id, i) => cable(nodes, BOTTOM[i], id, { tone: 'route-b' })),
  ];
  const b2 = TCP_NODES.find((n) => n.id === 'b2')!;

  return (
    <div className="net-level">
      <Story text={story} mood={done ? 'cheer' : 'happy'} />
      <div className="net-stage net-stage-short">
        <NetMap
          width={W}
          height={500}
          label="Dos caminos para llegar a la abuela"
          nodes={nodes}
          edges={edges}
          packets={travel.packets}
          overlay={jam && <image href={emojiUrl('cloud-with-lightning')} x={b2.x - 34} y={b2.y - 96} width="68" height="68" className="nm-accident" />}
        />
      </div>
      <div className="tcp-panel">
        <div className="tcp-message" aria-label="Mensaje">
          {LETTERS.map((ch, i) => (
            <span key={i} className={['tcp-slot', placed.includes(i + 1) ? 'is-filled' : '', i === 4 ? 'is-gap' : ''].filter(Boolean).join(' ')}>
              <small>{i + 1}</small>
              {placed.includes(i + 1) ? ch : ''}
            </span>
          ))}
        </div>
        <div className="tcp-tray" aria-label="Paquetes que llegaron">
          {tray.map((n) => (
            <button key={n} type="button" className="tcp-packet" onClick={() => place(n)} disabled={done}>
              <Emoji name="envelope" size={34} />
              <b>{n}</b>
            </button>
          ))}
          {phase === 'ordnen' && nextNeeded === LOST && !asked && (
            <button type="button" className="btn btn-sky btn-small" onClick={ask}>
              Pedir otra vez el paquete {LOST}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
