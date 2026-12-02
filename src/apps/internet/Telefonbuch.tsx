import { useRef, useState } from 'react';
import { useAfterSpeech } from '../../core/hooks';
import { defaultRng, sample, shuffle } from '../../core/random';
import { sfx } from '../../core/sound';
import { Emoji } from '../../os/Emoji';
import type { LevelProps } from '../shared/levelTypes';
import { ProgressDots } from '../shared/LevelUi';
import { OWNER_ROUNDS, SITES, type Site } from './content';
import { hostOf, ownerOf } from './net';
import { cable, useTravel, type MapNode } from './map';
import { Browser, NetMap, Story } from './ui';

/** Capítulo 4: la guía de Internet convierte nombres en números (DNS). */
export function Telefonbuch({ tier, onDone }: LevelProps) {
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
  if (tier === 1) return <Bilderbuch onDone={finish} onError={onError} />;
  if (tier === 2) return <Eintippen onDone={finish} onError={onError} />;
  return <WemGehoert onDone={finish} onError={onError} />;
}

type ExerciseProps = { onDone: () => void; onError: () => void };

function SitePage({ site }: { site: Site }) {
  return (
    <div className="site-page" style={{ background: `linear-gradient(160deg, ${site.color}33, #fff 70%)` }}>
      <Emoji name={site.emoji} size={92} />
      <h3>{site.title}</h3>
      <p>{site.text}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Nivel 1: una guía con imágenes
// ---------------------------------------------------------------------------

function Bilderbuch({ onDone, onError }: ExerciseProps) {
  const [book] = useState(() => shuffle(defaultRng, SITES.slice(0, 6)));
  const [targets] = useState(() => sample(defaultRng, book, 4));
  const [round, setRound] = useState(0);
  const [found, setFound] = useState(false);
  const missed = useRef(false);
  const blocked = useRef(false);
  const [wrongPick, setWrongPick] = useState<string | null>(null);
  const [results, setResults] = useState<('ok' | 'miss')[]>([]);
  const target = targets[round];
  const [story, setStory] = useState(
    `Techy quiere ${target.to}. Para encontrar una página, la computadora busca su número. ¡Busca la imagen en la guía y haz clic!`,
  );
  const later = useAfterSpeech();

  const pick = (site: Site) => {
    if (blocked.current) return;
    if (site.name !== target.name) {
      onError();
      sfx.wrong();
      missed.current = true;
      setWrongPick(site.name);
      setStory('Esa es otra página. ¡Mira la imagen que busca Techy!');
      return;
    }
    blocked.current = true;
    sfx.success();
    setFound(true);
    setWrongPick(null);
    setResults((r) => [...r, missed.current ? 'miss' : 'ok']);
    setStory(`¡La encontraste! ${site.name} tiene el número ${site.ip}. La computadora ya sabe dónde buscar y aparece la página.`);
    later(() => {
      if (round + 1 >= targets.length) {
        setStory('¡Muy bien! La guía de Internet ayuda a la computadora a encontrar el número que corresponde a cada nombre.');
        later(onDone, 2600);
        return;
      }
      const next = targets[round + 1];
      setRound(round + 1);
      setFound(false);
      missed.current = false;
      blocked.current = false;
      setStory(`Ahora Techy quiere ${next.to}. ¡Busca la imagen!`);
    }, 3200);
  };

  return (
    <div className="net-level">
      <Story text={story} mood={found ? 'cheer' : 'happy'} />
      <div className="dns-layout">
        <section className="phonebook" aria-label="Guía de direcciones">
          <h3>
            <Emoji name="ledger" size={30} /> Guía de direcciones
          </h3>
          <div className="phonebook-grid">
            {book.map((site) => (
              <button
                key={site.name}
                type="button"
                className={['phonebook-entry', found && site.name === target.name ? 'is-found' : '', wrongPick === site.name ? 'is-wrong' : '']
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => pick(site)}
              >
                <Emoji name={site.emoji} size={52} />
                <span className="phonebook-name">{site.name}</span>
                <span className="phonebook-ip">{site.ip}</span>
              </button>
            ))}
          </div>
        </section>
        <Browser url={found ? `https://${target.name}` : 'https://'} className="dns-browser">
          {found ? (
            <SitePage site={target} />
          ) : (
            <div className="wish">
              <span>Busca:</span>
              <Emoji name={target.emoji} size={110} />
            </div>
          )}
        </Browser>
      </div>
      <div className="net-controls">
        <ProgressDots states={targets.map((_, i) => results[i] ?? (i === round ? 'now' : 'todo'))} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Nivel 2: escribir una dirección; primero la guía, después la página
// ---------------------------------------------------------------------------

const STRIP_NODES: MapNode[] = [
  { id: 'du', icon: 'laptop', label: 'Tu computadora', x: 120, y: 95, size: 84 },
  { id: 'dns', icon: 'server', label: 'Guía DNS', x: 500, y: 95, size: 84 },
  { id: 'web', icon: 'server', label: 'Servidor web', x: 880, y: 95, size: 84 },
];

const clean = (text: string) =>
  text.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '');

function Eintippen({ onDone, onError }: ExerciseProps) {
  const [targets] = useState(() => sample(defaultRng, SITES, 4));
  const [round, setRound] = useState(0);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState<Site | null>(null);
  const missed = useRef(false);
  const blocked = useRef(false);
  const [results, setResults] = useState<('ok' | 'miss')[]>([]);
  const [lit, setLit] = useState<string | null>(null);
  const target = targets[round];
  const [story, setStory] = useState(`Escribe esta dirección: ${target.name}. Después presiona la tecla Enter.`);
  const travel = useTravel();
  const later = useAfterSpeech();

  const nodes = STRIP_NODES.map((n): MapNode => ({ ...n, tone: lit === n.id ? 'on' : 'plain' }));
  const edges = [cable(nodes, 'du', 'dns', { tone: lit === 'dns' ? 'active' : 'plain' }), cable(nodes, 'dns', 'web', { tone: 'faint' })];
  const du = STRIP_NODES[0];
  const dns = STRIP_NODES[1];
  const web = STRIP_NODES[2];

  const submit = () => {
    if (blocked.current) return;
    const typed = clean(value);
    if (!typed) return;
    blocked.current = true;
    setBusy(true);
    setLit('dns');
    setStory(`La computadora pregunta a la guía: ¿cuál es el número de ${typed}?`);
    travel.send({
      id: 'frage',
      icon: 'speech-balloon',
      size: 38,
      points: [du, dns],
      ms: 1000,
      onArrive: () => later(() => {
        const site = SITES.find((s) => s.name === typed);
        if (!site) {
          onError();
          sfx.boing();
          missed.current = true;
          blocked.current = false;
          setBusy(false);
          setLit(null);
          setStory(`La guía no encuentra «${typed}». Revisa las letras e inténtalo otra vez: ${target.name}`);
          return;
        }
        if (site.name !== target.name) {
          onError();
          sfx.boing();
          missed.current = true;
          blocked.current = false;
          setBusy(false);
          setLit(null);
          setStory(`${site.name} sí existe. Ahora estamos buscando ${target.name}.`);
          return;
        }
        setStory(`La guía responde: ${site.name} tiene el número ${site.ip}.`);
        travel.send({
          id: 'antwort',
          icon: 'memo',
          label: '#',
          size: 38,
          points: [dns, du],
          ms: 1000,
          onArrive: () => later(() => {
            setLit('web');
            setStory(`Ahora la computadora pide la página al servidor ${site.ip}…`);
            travel.send({
              id: 'seite',
              icon: 'envelope',
              size: 38,
              points: [du, { x: 500, y: 40 }, web],
              ms: 1300,
              onArrive: () =>
                travel.send({
                  id: 'paket',
                  icon: 'package',
                  size: 40,
                  points: [web, { x: 500, y: 40 }, du],
                  ms: 1300,
                  onArrive: () => later(() => {
                    sfx.success();
                    setLit(null);
                    setBusy(false);
                    setPage(site);
                    setResults((r) => [...r, missed.current ? 'miss' : 'ok']);
                    setStory('¡Aquí está la página! Primero buscamos su número en la guía. Después, el servidor web nos envía la página.');
                    later(() => {
                      if (round + 1 >= targets.length) {
                        setStory('¡Genial! La guía de Internet se llama DNS. Convierte nombres como zoo.test en números que la computadora puede usar.');
                        later(onDone, 2800);
                        return;
                      }
                      const next = targets[round + 1];
                      setRound(round + 1);
                      setValue('');
                      setPage(null);
                      missed.current = false;
                      blocked.current = false;
                      travel.clear();
                      setStory(`Siguiente dirección: ${next.name}`);
                    }, 3000);
                  }),
                }),
            });
          }),
        });
      }),
    });
  };

  return (
    <div className="net-level">
      <Story text={story} mood={page ? 'cheer' : 'happy'} />
      <div className="dns-strip">
        <NetMap
          width={1000}
          height={190}
          label="Tu computadora, la guía de direcciones y el servidor web"
          nodes={nodes}
          edges={edges}
          packets={travel.packets}
          overlay={
            lit === 'web' && (
              <path d={`M${du.x} ${du.y}Q500 -10 ${web.x} ${web.y}`} className="nm-arc" />
            )
          }
        />
      </div>
      <div className="dns-typing">
        <div className="dns-target">
          <Emoji name={target.emoji} size={46} />
          <span>
            Busca: <b>{target.name}</b>
          </span>
        </div>
        <Browser
          url={page ? `https://${page.name}` : ''}
          input={page ? undefined : { value, onChange: setValue, onSubmit: submit, placeholder: 'Escribe la dirección…' }}
          className="dns-browser"
        >
          {page ? <SitePage site={page} /> : <p className="dns-wait">{busy ? 'Un momento…' : 'Aquí aparecerá la página.'}</p>}
        </Browser>
      </div>
      <div className="net-controls">
        <ProgressDots states={targets.map((_, i) => results[i] ?? (i === round ? 'now' : 'todo'))} />
        {!page && (
          <button type="button" className="btn btn-leaf" onClick={submit} disabled={busy || !value.trim()}>
            Ir (Enter)
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Nivel 3: ¿a qué dominio pertenece la dirección?
// ---------------------------------------------------------------------------

function WemGehoert({ onDone, onError }: ExerciseProps) {
  const [round, setRound] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const stage = useRef<'question' | 'answered' | 'finished'>('question');
  const [results, setResults] = useState<('ok' | 'miss')[]>([]);
  const [story, setStory] = useState(
    'Algunas direcciones pueden engañarte. Mira el nombre del sitio, antes de la primera barra de la ruta. En estos ejemplos, el dominio está al final. ¿A qué dominio pertenece esta dirección?',
  );
  const later = useAfterSpeech();
  const r = OWNER_ROUNDS[round];
  const owner = ownerOf(r.url);

  const choose = (option: string) => {
    if (stage.current !== 'question' || !r.options.includes(option)) return;
    stage.current = 'answered';
    setAnswer(option);
    const right = option === owner;
    if (right) sfx.correct();
    else { onError(); sfx.wrong(); }
    setResults((rs) => [...rs, right ? 'ok' : 'miss']);
    const host = hostOf(r.url);
    const front = host !== owner ? host.slice(0, host.length - owner.length - 1) : '';
    const disguise = front ? ` Lo que aparece antes («${front}») lo elige quien administra ${owner}.` : '';
    const trick =
      r.url.toLowerCase().includes('escuela.test') && owner !== 'escuela.test'
        ? ' «escuela.test» aparece en la dirección para parecer otro sitio.'
        : r.url.toLowerCase().includes('club.test') && owner !== 'club.test'
          ? ' «club.test» aparece al principio, pero quien crea la dirección puede escribir eso.'
          : '';
    setStory(`${right ? '¡Correcto!' : 'Casi.'} Esta dirección pertenece a ${owner}.${disguise}${trick}`);
  };

  const next = () => {
    if (stage.current !== 'answered') return;
    stage.current = round + 1 >= OWNER_ROUNDS.length ? 'finished' : 'question';
    if (round + 1 >= OWNER_ROUNDS.length) {
      sfx.fanfare();
      setStory('Recuerda: en estos ejemplos, el dominio está al final del nombre del sitio. Las palabras que aparecen antes pueden intentar confundirte.');
      later(onDone, 2800);
      return;
    }
    setRound(round + 1);
    setAnswer(null);
    setStory('¿A qué dominio pertenece esta otra dirección?');
  };

  return (
    <div className="net-level">
      <Story text={story} mood={answer === owner ? 'cheer' : 'happy'} />
      <div className="owner-layout">
        <Browser url={r.url} highlight={answer ? owner : undefined} className="owner-browser">
          <p className="owner-hint">¿A qué dominio pertenece esta página?</p>
        </Browser>
        <div className="owner-options">
          {r.options.map((o) => (
            <button
              key={o}
              type="button"
              className={['btn', answer ? (o === owner ? 'btn-leaf' : o === answer ? 'btn-berry' : 'btn-ghost') : 'btn-sky'].join(' ')}
              onClick={() => choose(o)}
              disabled={!!answer}
            >
              {o}
            </button>
          ))}
        </div>
      </div>
      <div className="net-controls">
        <ProgressDots states={OWNER_ROUNDS.map((_, i) => results[i] ?? (i === round ? 'now' : 'todo'))} />
        {answer && (
          <button type="button" className="btn btn-leaf" onClick={next}>
            {round + 1 >= OWNER_ROUNDS.length ? 'Terminar' : 'Siguiente'}
          </button>
        )}
      </div>
    </div>
  );
}
