import { useEffect, useRef, useState } from 'react';
import { emojiUrl, type EmojiName } from '../../core/emoji';
import { useAfterSpeech } from '../../core/hooks';
import { sfx } from '../../core/sound';
import { Emoji } from '../../os/Emoji';
import type { LevelProps } from '../shared/levelTypes';
import { ProgressDots } from '../shared/LevelUi';
import {
  ACCIDENT, CONTINENTS, PING_TARGETS, RACE_ROUNDS, REROUTE_ROUNDS, type Place, type Route,
} from './content';
import { earthKm, pingMs, pointAt, project, slicePolyline, smooth, travelMs, VACUUM_KM_PER_S, type Pt } from './net';
import { useTravel, type MapEdge, type MapNode } from './map';
import { NetMap, Story } from './ui';

const W = 1000;
const H = 500;

/** Kapitel 3: Kabel im Meer – viele Wege um die Welt, und wie schnell Licht ist. */
export function Meer({ tier, onDone }: LevelProps) {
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
  if (tier === 1) return <Umweg onDone={finish} onError={onError} />;
  if (tier === 2) return <Rennen onDone={finish} onError={onError} />;
  return <Ping onDone={finish} onError={onError} />;
}

type ExerciseProps = { onDone: () => void; onError: () => void };

const pp = (p: Place): Pt => project(p.lon, p.lat, W, H);
const routePoints = (r: Route) => smooth(r.via.map(pp), 10);
const routeKm = (r: Route) => r.via.slice(1).reduce((sum, p, i) => sum + earthKm(r.via[i], p), 0);
const num = new Intl.NumberFormat('es-GT', { maximumFractionDigits: 0 });
const num1 = new Intl.NumberFormat('es-GT', { maximumFractionDigits: 1 });

const CONTINENT_PATHS = CONTINENTS.map(
  (shape) => shape.map(([lon, lat], i) => `${i === 0 ? 'M' : 'L'}${pp({ name: '', lon, lat }).x.toFixed(1)} ${pp({ name: '', lon, lat }).y.toFixed(1)}`).join('') + 'Z',
);

function WorldMap() {
  return (
    <g className="nm-world">
      <rect x="0" y="0" width={W} height={H} rx="22" className="nm-ocean" />
      {CONTINENT_PATHS.map((d, i) => (
        <path key={i} d={d} className="nm-land" />
      ))}
    </g>
  );
}

const FRIENDS: Record<string, { emoji: EmojiName; who: string }> = {
  'Nueva York': { emoji: 'boy', who: 'Leo en Nueva York' },
  'Río de Janeiro': { emoji: 'soccer-ball', who: 'tus amigos futbolistas de Río' },
  'Ciudad del Cabo': { emoji: 'penguin', who: 'los pingüinos de Ciudad del Cabo' },
  Tokio: { emoji: 'robot', who: 'una escuela de robots en Tokio' },
  'Sídney': { emoji: 'koala', who: 'los koalas de Sídney' },
};

function cityNodes(to: Place, tone: MapNode['tone'] = 'plain'): MapNode[] {
  const friend = FRIENDS[to.name];
  return [
    { id: 'start', icon: 'house', label: 'Tú', ...pp({ name: '', lon: 13.4, lat: 52.52 }), size: 48, tone: 'on' },
    { id: 'ziel', icon: friend?.emoji ?? 'house', label: to.name, ...pp(to), size: 54, tone },
  ];
}

// ---------------------------------------------------------------------------
// Stufe 1: Kabel kaputt – anderer Weg
// ---------------------------------------------------------------------------

const BREAK_AT = 0.55;

function Umweg({ onDone, onError }: ExerciseProps) {
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<'start' | 'unterwegs' | 'kaputt' | 'umweg' | 'da'>('start');
  const stage = useRef<typeof phase>('start');
  const missed = useRef(false);
  const [results, setResults] = useState<('ok' | 'miss')[]>([]);
  const r = REROUTE_ROUNDS[round];
  const friend = FRIENDS[r.to.name];
  const [story, setStory] = useState(`Envía una foto a ${friend.who}. Haz clic en «Enviar». El paquete viajará por un cable bajo el mar.`);
  const travel = useTravel();
  const later = useAfterSpeech();
  const accident = ACCIDENT[r.accident];
  const broken = r.routes[0];
  const brokenPts = routePoints(broken);
  const breakPt = pointAt(brokenPts, BREAK_AT);

  const nodes = cityNodes(r.to, phase === 'da' ? 'on' : 'goal');
  const edges: MapEdge[] = r.routes.map((route, i) => ({
    id: route.id,
    points: routePoints(route),
    kind: 'meer',
    tone: i === 0 && phase !== 'start' && phase !== 'unterwegs' ? 'broken' : phase === 'kaputt' && i > 0 ? 'pick' : 'plain',
    label: phase === 'kaputt' && i > 0 ? route.name : undefined,
    // Über dem heilen Kabel verläuft oft das kaputte – die Beschriftung gehört darunter.
    labelBelow: true,
  }));

  const go = () => {
    if (stage.current !== 'start') return;
    stage.current = 'unterwegs';
    sfx.tap();
    setPhase('unterwegs');
    setStory('El paquete está viajando…');
    travel.send({
      id: 'paket',
      icon: 'envelope',
      size: 38,
      points: slicePolyline(brokenPts, BREAK_AT),
      ms: 2200,
      onArrive: () => {
        if (stage.current !== 'unterwegs') return;
        stage.current = 'kaputt';
        sfx.boing();
        setPhase('kaputt');
        setStory(`${accident.text} El paquete no puede avanzar. Busca otro camino: ¡haz clic en un cable que funcione!`);
      },
    });
  };

  const pick = (id: string) => {
    if (stage.current !== 'kaputt') return;
    const route = r.routes.find((x) => x.id === id);
    if (!route) return;
    if (id === broken.id) {
      onError();
      missed.current = true;
      sfx.wrong();
      setStory('Ese cable está roto. Busca el otro camino para que el paquete pueda llegar.');
      return;
    }
    stage.current = 'umweg';
    sfx.click();
    setPhase('umweg');
    setStory(`¡Buena idea! Vamos ${route.name}.`);
    travel.send({
      id: 'paket',
      icon: 'envelope',
      size: 38,
      points: routePoints(route),
      ms: 3000,
      onArrive: () => {
        if (stage.current !== 'umweg') return;
        stage.current = 'da';
        sfx.success();
        setPhase('da');
        const nextResults: ('ok' | 'miss')[] = [...results, missed.current ? 'miss' : 'ok'];
        setResults(nextResults);
        setStory(`¡Llegó! ${accident.fact}`);
        later(() => {
          if (round + 1 >= REROUTE_ROUNDS.length) {
            setStory('¡Muy bien! Internet tiene muchos caminos. Si un cable se rompe, los paquetes pueden buscar otra ruta disponible.');
            later(onDone, 3000);
            return;
          }
          const next = REROUTE_ROUNDS[round + 1];
          stage.current = 'start';
          missed.current = false;
          setRound(round + 1);
          setPhase('start');
          travel.clear();
          setStory(`Ahora envía una foto a ${FRIENDS[next.to.name].who}. ¡Haz clic en «Enviar»!`);
        }, 3600);
      },
    });
  };

  return (
    <div className="net-level">
      <Story text={story} mood={phase === 'da' ? 'cheer' : phase === 'kaputt' ? 'wink' : 'happy'} />
      <div className="net-stage">
        <NetMap
          width={W}
          height={H}
          label="Mapa del mundo con cables bajo el mar"
          nodes={nodes}
          edges={edges}
          packets={travel.packets}
          background={<WorldMap />}
          overlay={
            phase !== 'start' && phase !== 'unterwegs' && (
              <image href={emojiUrl(accident.emoji)} x={breakPt.x - 30} y={breakPt.y - 70} width="60" height="60" className="nm-accident" />
            )
          }
          onEdgeClick={phase === 'kaputt' ? pick : undefined}
        />
      </div>
      <div className="net-controls">
        <ProgressDots states={REROUTE_ROUNDS.map((_, i) => results[i] ?? (i === round ? 'now' : 'todo'))} />
        <button type="button" className="btn btn-leaf" onClick={go} disabled={phase !== 'start'}>
          <Emoji name="envelope-with-arrow" size={28} /> Enviar
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Stufe 2: Welcher Weg ist schneller?
// ---------------------------------------------------------------------------

/** So viel länger läuft die Animation als die echte Zeit – sonst sähe man nichts. */
const SLOW_MOTION = 28;

function Rennen({ onDone, onError }: ExerciseProps) {
  const [round, setRound] = useState(0);
  const [guess, setGuess] = useState<string | null>(null);
  const [finished, setFinished] = useState<string[]>([]);
  const picked = useRef(false);
  const arrivals = useRef(new Set<string>());
  const [results, setResults] = useState<('ok' | 'miss')[]>([]);
  const r = RACE_ROUNDS[round];
  const [story, setStory] = useState(
    `Hay dos caminos hacia ${r.to.name}. En esta actividad, la luz recorre unos 200 000 kilómetros por segundo en la fibra óptica. ¿Qué paquete llegará primero? ¡Elige un camino!`,
  );
  const travel = useTravel();
  const later = useAfterSpeech();
  const info = r.routes.map((route) => ({ route, km: routeKm(route), ms: travelMs(routeKm(route)) }));
  const fastest = info[0].km <= info[1].km ? info[0].route.id : info[1].route.id;
  const racing = guess !== null && finished.length < 2;

  const nodes = cityNodes(r.to, finished.length === 2 ? 'on' : 'goal');
  const edges: MapEdge[] = info.map(({ route }, i) => ({
    id: route.id,
    points: routePoints(route),
    kind: 'meer',
    tone: i === 0 ? 'route-a' : 'route-b',
  }));

  const start = (id: string) => {
    if (picked.current || !info.some(({ route }) => route.id === id)) return;
    picked.current = true;
    if (id !== fastest) onError();
    sfx.tap();
    setGuess(id);
    setStory('¡Preparados, listos, ya!');
    info.forEach(({ route, ms }, i) => {
      travel.send({
        id: route.id,
        icon: 'envelope',
        label: i === 0 ? 'A' : 'B',
        size: 38,
        points: routePoints(route),
        ms: ms * SLOW_MOTION,
        onArrive: () => {
          if (arrivals.current.has(route.id)) return;
          arrivals.current.add(route.id);
          setFinished((f) => [...f, route.id]);
          if (route.id !== fastest) return;
          const right = id === fastest;
          if (right) sfx.success();
          else sfx.wrong();
          const win = info.find((x) => x.route.id === fastest)!;
          setResults((rs) => [...rs, right ? 'ok' : 'miss']);
          setStory(
            `${right ? '¡Correcto!' : '¡Casi!'} La ruta ${win.route.name} es más corta: ${num.format(win.km)} km, en ${num1.format(win.ms)} milisegundos. En esta carrera, el camino más corto llega antes.`,
          );
        },
      });
    });
  };

  const next = () => {
    if (!picked.current || arrivals.current.size !== info.length) return;
    arrivals.current.clear();
    if (round + 1 >= RACE_ROUNDS.length) {
      sfx.fanfare();
      setStory('La luz viaja muy rápido, pero necesita tiempo para recorrer una distancia. Por eso, tener un servidor cerca puede ayudar a que la información llegue antes.');
      later(onDone, 2600);
      return;
    }
    const n = RACE_ROUNDS[round + 1];
    picked.current = false;
    setRound(round + 1);
    setGuess(null);
    setFinished([]);
    travel.clear();
    setStory(`Ahora vamos hacia ${n.to.name}. ¿Qué camino es más rápido?`);
  };

  return (
    <div className="net-level">
      <Story text={story} mood={finished.length === 2 ? 'cheer' : 'happy'} />
      <div className="net-stage">
        <NetMap
          width={W}
          height={H}
          label="Carrera entre dos rutas del mundo"
          nodes={nodes}
          edges={edges}
          packets={travel.packets}
          background={<WorldMap />}
          onEdgeClick={guess ? undefined : start}
        />
      </div>
      <div className="net-controls">
        <ProgressDots states={RACE_ROUNDS.map((_, i) => results[i] ?? (i === round ? 'now' : 'todo'))} />
        {info.map(({ route, km, ms }, i) => (
          <button
            key={route.id}
            type="button"
            className={['race-pick', i === 0 ? 'is-a' : 'is-b', guess === route.id ? 'is-guess' : ''].filter(Boolean).join(' ')}
            onClick={() => start(route.id)}
            disabled={guess !== null}
          >
            <b>{i === 0 ? 'A' : 'B'}</b> {route.name}
            {finished.includes(route.id) && (
              <small>
                {num.format(km)} km · {num1.format(ms)} ms
              </small>
            )}
          </button>
        ))}
        {finished.length === 2 && !racing && (
          <button type="button" className="btn btn-leaf" onClick={next}>
            {round + 1 >= RACE_ROUNDS.length ? 'Terminar' : 'Siguiente carrera'}
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Stufe 3: Ein echter Ping
// ---------------------------------------------------------------------------

/** Ein winziges Paket zum eigenen Server und zurück – die Zeit dafür ist der Ping. */
async function pingOnce(): Promise<number | null> {
  const t0 = performance.now();
  try {
    const res = await fetch(`./favicon.svg?ping=${Date.now().toString(36)}`, { cache: 'no-store' });
    await res.arrayBuffer();
    return res.ok ? performance.now() - t0 : null;
  } catch {
    return null;
  }
}

const MOON = PING_TARGETS.find((target) => target.space)!.name;
const QUIZ = [PING_TARGETS[0].name, PING_TARGETS[1].name, MOON];

function Ping({ onDone, onError }: ExerciseProps) {
  const [pings, setPings] = useState<(number | null)[]>([]);
  const [running, setRunning] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const measuring = useRef(false);
  const solved = useRef(false);
  const session = useRef(0);
  useEffect(() => () => { session.current++; }, []);
  const [story, setStory] = useState(
    'Un ping sirve para observar cuánto tarda una respuesta en ir y volver. Haz clic en «Enviar ping» para hacer una pequeña prueba con esta página.',
  );
  const later = useAfterSpeech();
  const done = pings.length === 5;
  const good = pings.filter((p): p is number => p !== null);
  const avg = good.length ? good.reduce((a, b) => a + b, 0) / good.length : null;

  const run = async () => {
    if (measuring.current || solved.current) return;
    measuring.current = true;
    const currentSession = session.current;
    setRunning(true);
    setPings([]);
    sfx.tap();
    const out: (number | null)[] = [];
    for (let i = 0; i < 5; i++) {
      const ms = await pingOnce();
      if (currentSession !== session.current || solved.current) return;
      out.push(ms);
      setPings([...out]);
      if (ms !== null) sfx.click();
      await new Promise((r) => window.setTimeout(r, 350));
      if (currentSession !== session.current || solved.current) return;
    }
    measuring.current = false;
    setRunning(false);
    const ok = out.filter((p): p is number => p !== null);
    if (ok.length === 0) {
      setStory('No llegó ninguna respuesta. Puedes volver a intentarlo. La tabla muestra los tiempos mínimos del ejemplo.');
    } else {
      const mean = ok.reduce((a, b) => a + b, 0) / ok.length;
      setStory(
        `La respuesta tardó, en promedio, ${num.format(mean)} milisegundos. Esta prueba mide el tiempo de respuesta de esta página. Ahora observa la tabla: ¿a qué destino tarda más en ir y volver?`,
      );
    }
  };

  const choose = (target: string) => {
    if (solved.current || !QUIZ.includes(target)) return;
    setAnswer(target);
    const row = PING_TARGETS.find((t) => t.name === target)!;
    const ms = pingMs(row.km, row.space ? VACUUM_KM_PER_S : undefined);
    if (target === MOON) {
      solved.current = true;
      measuring.current = false;
      setRunning(false);
      sfx.fanfare();
      setStory('¡Correcto! La luz tarda más de dos segundos y medio en ir a la Luna y volver. Las distancias de esta tabla se miden en kilómetros; los tiempos, en milisegundos o segundos.');
      later(onDone, 3200);
    } else {
      onError();
      sfx.wrong();
      setStory(`Todavía no: en este ejemplo, ir ${target} y volver tarda al menos ${num1.format(ms)} milisegundos. Mira la tabla: ¿qué lugar está más lejos?`);
    }
  };

  return (
    <div className="net-level">
      <Story text={story} mood={answer === MOON ? 'cheer' : 'happy'} />
      <div className="ping-grid">
        <section className="ping-card">
          <button type="button" className="btn btn-sky btn-big ping-btn" onClick={() => void run()} disabled={running || answer === MOON}>
            <Emoji name="stopwatch" size={34} /> {running ? 'Midiendo…' : pings.length ? 'Medir otra vez' : 'Enviar ping'}
          </button>
          <ol className="ping-list">
            {Array.from({ length: 5 }, (_, i) => {
              const p = pings[i];
              return (
                <li key={i} className={p === null ? 'is-lost' : undefined}>
                  <span>Ping {i + 1}</span>
                  <span className="ping-bar">
                    {p !== undefined && p !== null && <span style={{ width: `${Math.min(100, (p / 200) * 100)}%` }} />}
                  </span>
                  <b>{p === undefined ? '' : p === null ? 'Sin respuesta' : `${num.format(p)} ms`}</b>
                </li>
              );
            })}
          </ol>
          {done && avg !== null && (
            <p className="ping-avg">
              En promedio: <b>{num.format(avg)} ms</b>
            </p>
          )}
        </section>
        <section className="ping-card">
          <h3>Tiempo mínimo del ejemplo</h3>
          <table className="ping-table">
            <tbody>
              {PING_TARGETS.map((t) => (
                <tr key={t.name}>
                  <td>{t.name}</td>
                  <td>{num.format(t.km)} km</td>
                  <td>
                    <b>
                      {t.space
                        ? `${num1.format(pingMs(t.km, VACUUM_KM_PER_S) / 1000)} s`
                        : `${num1.format(pingMs(t.km))} ms`}
                    </b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="ping-note">Tiempo de ida y vuelta: por fibra óptica entre ciudades y por ondas de radio hasta la Luna.</p>
        </section>
      </div>
      {(done || answer) && (
        <div className="net-controls">
          <span className="net-question">¿A qué destino tarda más en ir y volver?</span>
          {QUIZ.map((q) => (
            <button
              key={q}
              type="button"
              className={['btn', 'btn-small', answer === q ? (q === MOON ? 'btn-leaf' : 'btn-berry') : 'btn-ghost'].join(' ')}
              onClick={() => choose(q)}
              disabled={answer === MOON}
            >
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
