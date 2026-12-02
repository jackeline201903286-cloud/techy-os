import { useRef, useState } from 'react';
import { emojiUrl, type EmojiName } from '../../core/emoji';
import { useAfterSpeech, useTimeouts } from '../../core/hooks';
import { sfx } from '../../core/sound';
import type { LevelProps } from '../shared/levelTypes';
import { GERMAN_CITIES, GERMANY } from './content';
import { allConnected, bridges, hasLink, linkId, reachable, type Link, type Pt } from './net';
import { cable, useTravel, type MapEdge, type MapNode } from './map';
import { NetMap, Story } from './ui';

const W = 1000;
const H = 560;

/** Kapitel 1: Was ist das Internet? Ein Netz aus verbundenen Geräten. */
export function Netz({ tier, onDone }: LevelProps) {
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
  if (tier === 1) return <Zuhause onDone={finish} onError={onError} />;
  if (tier === 2) return <ZuOma onDone={finish} onError={onError} />;
  return <Robust onDone={finish} onError={onError} />;
}

type ExerciseProps = { onDone: () => void; onError: () => void };

// ---------------------------------------------------------------------------
// Stufe 1: Alle Geräte am Router einstecken
// ---------------------------------------------------------------------------

const DEVICES: { id: string; icon: EmojiName; label: string; x: number; y: number; funk?: boolean }[] = [
  { id: 'laptop', icon: 'laptop', label: 'Laptop', x: 205, y: 225 },
  { id: 'pc', icon: 'desktop-computer', label: 'Computadora', x: 795, y: 225 },
  { id: 'handy', icon: 'mobile-phone', label: 'Teléfono', x: 215, y: 455, funk: true },
  { id: 'tv', icon: 'television', label: 'Televisor', x: 785, y: 455 },
];

function Zuhause({ onDone, onError }: ExerciseProps) {
  const [plugged, setPlugged] = useState<string[]>([]);
  const connected = useRef(new Set<string>());
  const [online, setOnline] = useState(false);
  const [story, setStory] = useState(
    'Aquí hay cuatro dispositivos. Mantén presionado el mouse y arrastra un cable al router que está en el centro.',
  );
  const travel = useTravel();
  const later = useAfterSpeech();

  const nodes: MapNode[] = [
    { id: 'internet', icon: 'cloud', label: 'Internet', x: 500, y: 62, size: 92, tone: online ? 'on' : 'plain' },
    { id: 'router', icon: 'router', label: 'Router', x: 500, y: 345, size: 116, tone: plugged.length > 0 ? 'on' : 'plain' },
    ...DEVICES.map((d): MapNode => ({
      id: d.id,
      x: d.x,
      y: d.y,
      icon: d.icon,
      label: d.label,
      size: 100,
      tone: plugged.includes(d.id) ? 'on' : 'pick',
    })),
  ];

  const firstOpen = DEVICES.find((d) => !plugged.includes(d.id));
  const edges: MapEdge[] = [
    cable(nodes, 'router', 'internet', { tone: online ? 'active' : 'plain' }),
    ...DEVICES.filter((d) => plugged.includes(d.id)).map((d) =>
      cable(nodes, 'router', d.id, { kind: d.funk ? 'funk' : 'kabel', tone: online ? 'active' : 'plain' }),
    ),
    // Am Anfang zeigt eine blasse Linie, was zu tun ist.
    ...(plugged.length === 0 && firstOpen ? [cable(nodes, firstOpen.id, 'router', { tone: 'faint' })] : []),
  ];

  const connect = (a: string, b: string) => {
    if (connected.current.size === DEVICES.length || a === b) return;
    const device = DEVICES.find((d) => d.id === a || d.id === b);
    const other = device ? (device.id === a ? b : a) : null;
    if (!device || other !== 'router') {
      onError();
      sfx.boing();
      setStory(
        a === 'internet' || b === 'internet'
          ? 'Internet llega a casa por el router. Conecta los dispositivos al router.'
          : 'Conecta cada dispositivo al router.',
      );
      return;
    }
    if (connected.current.has(device.id)) return;
    connected.current.add(device.id);
    sfx.pop();
    const next = [...connected.current];
    setPlugged(next);
    const left = DEVICES.length - next.length;
    if (device.funk) setStory('El teléfono puede conectarse al router sin cable. ¡Eso es Wi-Fi!');
    else setStory(left > 0 ? `¡Conectado! Faltan ${left} dispositivos.` : '¡Conectado!');
    if (left > 0) return;
    later(() => {
      setOnline(true);
      sfx.success();
      setStory('¡Genial! Todos los dispositivos están conectados al router.');
      const cloud = nodes[0];
      const router = nodes[1];
      DEVICES.forEach((d, i) => {
        travel.send({ id: `herz-${d.id}`, icon: 'red-heart', size: 40, points: [cloud, router, d], ms: 1600 + i * 250 });
      });
      later(onDone, 3800);
    }, 700);
  };

  return (
    <div className="net-level">
      <Story text={story} mood={online ? 'cheer' : 'happy'} />
      <div className="net-stage">
        <NetMap
          width={W}
          height={H}
          label="Un router y cuatro dispositivos"
          nodes={nodes}
          edges={edges}
          packets={travel.packets}
          background={<rect x="40" y="142" width="920" height="408" rx="36" className="nm-room" />}
          connectFrom={(id) => !online && (id === 'router' || (DEVICES.some((d) => d.id === id) && !plugged.includes(id)))}
          onConnect={connect}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Stufe 2: Von deinem Haus bis zu Oma
// ---------------------------------------------------------------------------

const OMA_NODES: MapNode[] = [
  { id: 'laptop', icon: 'laptop', label: 'Tu laptop', x: 105, y: 440, size: 88 },
  { id: 'routerA', icon: 'router', label: 'Tu router', x: 250, y: 440, size: 96 },
  { id: 'provA', icon: 'office-building', label: 'Tu proveedor', x: 300, y: 235, size: 92 },
  { id: 'internet', icon: 'cloud', label: 'Internet', x: 500, y: 100, size: 104 },
  { id: 'provB', icon: 'office-building', label: 'Proveedor de la abuela', x: 700, y: 235, size: 92 },
  { id: 'routerB', icon: 'router', label: 'Router de la abuela', x: 750, y: 440, size: 96 },
  { id: 'oma', icon: 'old-woman', label: 'Abuela', x: 895, y: 440, size: 88 },
];

const OMA_LINKS: { a: string; b: string; text: string }[] = [
  { a: 'routerA', b: 'provA', text: '¡Bien! Tu router se conecta con el proveedor que lleva Internet a tu casa.' },
  { a: 'provA', b: 'internet', text: 'Tu proveedor se conecta con muchas otras redes.' },
  { a: 'internet', b: 'provB', text: 'El proveedor de tu abuela también se conecta a Internet.' },
  { a: 'provB', b: 'routerB', text: 'El proveedor de la abuela se conecta con su router.' },
];

function ZuOma({ onDone, onError }: ExerciseProps) {
  const [links, setLinks] = useState<Link[]>([]);
  const currentLinks = useRef<Link[]>([]);
  const [arrived, setArrived] = useState(false);
  const [story, setStory] = useState(
    '¡Envía un mensaje a tu abuela! Une tu router con su router. Arrastra los cables pasando por los proveedores e Internet.',
  );
  const travel = useTravel();
  const later = useAfterSpeech();
  const done = links.length === OMA_LINKS.length;

  const nodes = OMA_NODES.map((n): MapNode => ({
    ...n,
    tone: n.id === 'oma' && arrived ? 'on' : n.id === 'oma' || n.id === 'laptop' ? 'plain' : 'pick',
    badge: n.id === 'oma' && arrived ? 'waving-hand' : undefined,
  }));
  const edges: MapEdge[] = [
    cable(nodes, 'laptop', 'routerA'),
    cable(nodes, 'routerB', 'oma'),
    ...links.map((l) => cable(nodes, l.a, l.b, { tone: done ? 'active' : 'new' })),
  ];

  const connect = (a: string, b: string) => {
    if (currentLinks.current.length === OMA_LINKS.length || a === b || hasLink(currentLinks.current, a, b)) return;
    const right = OMA_LINKS.find((l) => linkId(l.a, l.b) === linkId(a, b));
    if (!right) {
      onError();
      sfx.boing();
      const pair = linkId(a, b);
      if (pair === linkId('routerA', 'routerB')) setStory('Primero conecta tu router con tu proveedor. El mensaje pasará por varias redes.');
      else if (pair === linkId('routerA', 'internet') || pair === linkId('routerB', 'internet'))
        setStory('¡Casi! Primero conecta el proveedor de Internet.');
      else if (pair === linkId('provA', 'provB')) setStory('Los dos proveedores se conectan por Internet.');
      else setStory('Prueba así: router, proveedor, Internet, proveedor, router.');
      return;
    }
    sfx.pop();
    const next = [...currentLinks.current, { a, b }];
    currentLinks.current = next;
    setLinks(next);
    setStory(right.text);
    if (next.length < OMA_LINKS.length) return;
    later(() => {
      setStory('¡El camino está listo! Tu mensaje empieza a viajar…');
      const pts = ['laptop', 'routerA', 'provA', 'internet', 'provB', 'routerB', 'oma'].map((id) => nodes.find((n) => n.id === id)!);
      travel.send({
        id: 'brief',
        icon: 'envelope',
        points: pts,
        ms: 4200,
        onArrive: () => {
          setArrived(true);
          sfx.success();
          setStory('¡Llegó! Tu mensaje viajó por cables y computadoras hasta tu abuela.');
          later(onDone, 2800);
        },
      });
    }, 900);
  };

  return (
    <div className="net-level">
      <Story text={story} mood={arrived ? 'cheer' : 'happy'} />
      <div className="net-stage">
        <NetMap
          width={W}
          height={H}
          label="Conecta tu casa y la de tu abuela"
          nodes={nodes}
          edges={edges}
          packets={travel.packets}
          background={
            <>
              <rect x="30" y="345" width="300" height="190" rx="28" className="nm-room" />
              <rect x="670" y="345" width="300" height="190" rx="28" className="nm-room" />
              <text x="180" y="380" className="nm-area-label">Tu casa</text>
              <text x="820" y="380" className="nm-area-label">Casa de la abuela</text>
            </>
          }
          connectFrom={(id) => !done && id !== 'laptop' && id !== 'oma'}
          onConnect={connect}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Stufe 3: Ein Netz, das hält
// ---------------------------------------------------------------------------

const BUDGET = 7;

/** Deutschland, längentreu genug für ein Spiel. */
function de(lon: number, lat: number): Pt {
  // Etwas in die Breite gezogen, damit die Städte Platz haben.
  return { x: 500 + (lon - 10.45) * 52, y: 38 + (55.1 - lat) * 61 };
}

const CITY_NODES = GERMAN_CITIES.map((c) => ({ ...c, ...de(c.lon, c.lat) }));
const CITY_IDS = CITY_NODES.map((c) => c.id);
const GERMANY_PATH = GERMANY.map(([lon, lat], i) => {
  const p = de(lon, lat);
  return `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
}).join('') + 'Z';

const cityName = (id: string) => CITY_NODES.find((c) => c.id === id)?.name ?? id;
const listNames = (ids: string[]) =>
  ids.length <= 1 ? ids.map(cityName).join('') : `${ids.slice(0, -1).map(cityName).join(', ')} y ${cityName(ids[ids.length - 1])}`;

function Robust({ onDone, onError }: ExerciseProps) {
  const [links, setLinks] = useState<Link[]>([]);
  const currentLinks = useRef<Link[]>([]);
  const blocked = useRef(false);
  const [checking, setChecking] = useState<{ cut: string | null; cutOff: string[] } | null>(null);
  const [won, setWon] = useState(false);
  const [story, setStory] = useState(
    'Conecta las seis ciudades con siete cables. Haz clic en un cable para quitarlo. Crea más de un camino.',
  );
  const later = useAfterSpeech();
  const tick = useTimeouts();
  const busy = checking !== null || won;

  const nodes: MapNode[] = CITY_NODES.map((c) => ({
    id: c.id,
    x: c.x,
    y: c.y,
    icon: 'office-building',
    label: c.name,
    // Direkt unter Berlin liegt Dresden.
    labelAbove: c.id === 'berlin',
    size: 58,
    tone: checking?.cutOff.includes(c.id) ? 'warn' : won ? 'on' : 'plain',
  }));
  const edges: MapEdge[] = links.map((l) =>
    cable(nodes, l.a, l.b, { tone: checking?.cut === linkId(l.a, l.b) ? 'broken' : won ? 'active' : 'plain' }),
  );
  const cutEdge = checking?.cut ? edges.find((e) => e.id === checking.cut) : undefined;
  const cutAt = cutEdge ? { x: (cutEdge.points[0].x + cutEdge.points[1].x) / 2, y: (cutEdge.points[0].y + cutEdge.points[1].y) / 2 } : null;

  const connect = (a: string, b: string) => {
    if (blocked.current || a === b || hasLink(currentLinks.current, a, b)) return;
    if (currentLinks.current.length >= BUDGET) {
      sfx.boing();
      setStory('Ya usaste los siete cables. Haz clic en uno para quitarlo.');
      return;
    }
    sfx.pop();
    currentLinks.current = [...currentLinks.current, { a, b }];
    setLinks(currentLinks.current);
  };

  const removeLink = (id: string) => {
    if (blocked.current) return;
    sfx.tap();
    currentLinks.current = currentLinks.current.filter((l) => linkId(l.a, l.b) !== id);
    setLinks(currentLinks.current);
  };

  const clearLinks = () => {
    if (blocked.current) return;
    currentLinks.current = [];
    setLinks([]);
  };

  const check = () => {
    if (blocked.current || currentLinks.current.length < 2) return;
    const submitted = [...currentLinks.current];
    if (!allConnected(submitted, CITY_IDS)) {
      onError();
      sfx.boing();
      const seen = reachable(submitted, CITY_IDS[0]);
      const alone = CITY_IDS.filter((id) => !seen.has(id));
      setStory(`Aún faltan ciudades por conectar: ${listNames(alone)}.`);
      return;
    }
    blocked.current = true;
    const weak = new Set(bridges(submitted));
    const order = submitted;
    const step = (i: number) => {
      if (i >= order.length) {
        setChecking(null);
        setWon(true);
        sfx.fanfare();
        setStory('¡Tu red funciona! Cada ciudad tiene más de un camino.');
        later(onDone, 3200);
        return;
      }
      const id = linkId(order[i].a, order[i].b);
      if (weak.has(id)) {
        const seen = reachable(submitted, CITY_IDS[0], new Set([id]));
        let cutOff = CITY_IDS.filter((c) => !seen.has(c));
        if (cutOff.length > CITY_IDS.length / 2) cutOff = CITY_IDS.filter((c) => seen.has(c));
        onError();
        sfx.wrong();
        setChecking({ cut: id, cutOff });
        setStory(`Si este cable se rompe, ${listNames(cutOff)} pierde la conexión. ${cutOff.length === 1 ? 'Esta ciudad necesita' : 'Estas ciudades necesitan'} otro camino.`);
        later(() => { blocked.current = false; setChecking(null); }, 3200);
        return;
      }
      sfx.click();
      setChecking({ cut: id, cutOff: [] });
      tick(() => step(i + 1), 650);
    };
    setStory('El tractor prueba cada cable. ¿Funciona tu red?');
    step(0);
  };

  return (
    <div className="net-level">
      <Story text={story} mood={won ? 'cheer' : 'happy'} />
      <div className="net-stage">
        <NetMap
          width={W}
          height={H}
          label="Mapa de seis ciudades"
          nodes={nodes}
          edges={edges}
          background={<path d={GERMANY_PATH} className="nm-land" />}
          overlay={
            cutAt && (
              <image href={emojiUrl('tractor')} x={cutAt.x - 30} y={cutAt.y - 58} width="60" height="60" className="nm-accident" />
            )
          }
          connectFrom={() => !busy}
          onConnect={connect}
          onEdgeClick={busy ? undefined : removeLink}
        />
      </div>
      <div className="net-controls">
        <span className="net-budget">
          Cables: <b>{links.length}</b> de {BUDGET}
        </span>
        <button type="button" className="btn btn-leaf" onClick={check} disabled={busy || links.length < 2}>
          Probar la red
        </button>
        <button type="button" className="btn btn-ghost btn-small" onClick={clearLinks} disabled={busy || links.length === 0}>
          Quitar cables
        </button>
      </div>
    </div>
  );
}
