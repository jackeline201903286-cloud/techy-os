import { useEffect, useRef, useState } from 'react';
import { emojiUrl } from '../../core/emoji';
import { useAfterSpeech, useLatest } from '../../core/hooks';
import { sfx } from '../../core/sound';
import { Emoji } from '../../os/Emoji';
import { useWindow } from '../../os/osContext';
import type { LevelProps } from '../shared/levelTypes';
import { ProgressDots } from '../shared/LevelUi';
import { CIPHER_ROUNDS, CIPHER_SHIFT, LOGIN_ROUNDS, MESSAGES } from './content';
import { caesar, isHttps, ownerOf } from './net';
import { cable, useTravel, type MapNode } from './map';
import { Browser, NetMap, Story } from './ui';

/** Kapitel 5: Das Schloss – verschlüsselt verschicken, und woran man sichere Seiten erkennt. */
export function Schloss({ tier, onDone }: LevelProps) {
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
  if (tier === 1) return <Schatzkiste onDone={finish} onError={onError} />;
  if (tier === 2) return <Geheimschrift onDone={finish} onError={onError} />;
  return <Passwort onDone={finish} onError={onError} />;
}

type ExerciseProps = { onDone: () => void; onError: () => void };

// ---------------------------------------------------------------------------
// Stufe 1: Postkarte oder Schatzkiste?
// ---------------------------------------------------------------------------

const WAY_NODES: MapNode[] = [
  { id: 'du', icon: 'house', label: 'Tu casa', x: 110, y: 260, size: 104 },
  { id: 'waschbaer', icon: 'raccoon', label: 'Mapache curioso', x: 500, y: 300, size: 104 },
  { id: 'oma', icon: 'house-with-garden', label: 'Abuela', x: 890, y: 260, size: 104 },
];

function Schatzkiste({ onDone, onError }: ExerciseProps) {
  const [index, setIndex] = useState(0);
  const [moving, setMoving] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const missed = useRef(false);
  const blocked = useRef(false);
  const [results, setResults] = useState<('ok' | 'miss')[]>([]);
  const [story, setStory] = useState(
    // Die Nachricht steht mit im Text, damit sie auch vorgelesen wird.
    `En el camino hay un mapache curioso. ¡Lee todo lo que está abierto! ¿Cómo enviarías este mensaje: «${MESSAGES[0].text}»? ¿En una postal o en un cofre con candado?`,
  );
  const travel = useTravel();
  const later = useAfterSpeech();
  const msg = MESSAGES[index];
  const finished = results.length === MESSAGES.length;
  const [du, bear, oma] = WAY_NODES;

  const nextMessage = (ok: boolean) => {
    const nextResults: ('ok' | 'miss')[] = [...results, ok ? 'ok' : 'miss'];
    setResults(nextResults);
    later(() => {
      setBubble(null);
      if (nextResults.length >= MESSAGES.length) {
        sfx.fanfare();
        setStory('¡Muy bien! Los mensajes privados van en el cofre cerrado. En este navegador, el candado de la dirección representa esa protección: el mensaje viaja cifrado.');
        later(onDone, 3200);
        return;
      }
      setIndex(index + 1);
      missed.current = false;
      blocked.current = false;
      setMoving(false);
      setStory(`¿Y este mensaje: «${MESSAGES[index + 1].text}»? ¿Postal o cofre con candado?`);
    }, 3200);
  };

  const send = (box: boolean) => {
    if (blocked.current || finished) return;
    blocked.current = true;
    sfx.tap();
    setMoving(true);
    setBubble(null);
    travel.send({
      id: 'brief',
      icon: box ? 'locked-with-key' : 'memo',
      size: 56,
      points: [du, { x: bear.x, y: bear.y - 70 }],
      ms: 1500,
      onArrive: () => {
        if (!box) {
          setBubble(`«${msg.text}»`);
          if (msg.secret) {
            onError();
            sfx.wrong();
            missed.current = true;
            setStory(`El mapache lee en voz alta: «${msg.text}». Ahora conoce tu secreto. Los mensajes privados van en el cofre con candado. ¡Inténtalo otra vez!`);
            travel.clear();
            later(() => {
              blocked.current = false;
              setBubble(null);
              setMoving(false);
            }, 2600);
            return;
          }
          setStory(`El mapache lee: «${msg.text}». Este mensaje se puede compartir con todos.`);
        } else {
          setBubble('¡Está cerrado!');
        }
        travel.send({
          id: 'brief',
          icon: box ? 'locked-with-key' : 'memo',
          size: 56,
          points: [{ x: bear.x, y: bear.y - 70 }, oma],
          ms: 1300,
          onArrive: () => {
            sfx.success();
            if (box) {
              setStory(
                msg.secret
                  ? '¡Correcto! Solo la abuela tiene la llave. El mapache no pudo leer el mensaje.'
                  : '¡También está bien! El mensaje viaja protegido y solo la abuela tiene la llave.',
              );
            }
            nextMessage(!missed.current);
          },
        });
      },
    });
  };

  const nodes = WAY_NODES.map((n): MapNode => ({ ...n, tone: n.id === 'waschbaer' && bubble ? 'warn' : 'plain' }));
  const edges = [cable(nodes, 'du', 'waschbaer', { tone: moving ? 'active' : 'plain' }), cable(nodes, 'waschbaer', 'oma', { tone: moving ? 'active' : 'plain' })];

  return (
    <div className="net-level">
      <Story text={story} mood={finished ? 'cheer' : 'happy'} />
      <div className="net-stage net-stage-short">
        <NetMap
          width={1000}
          height={430}
          label="El camino a casa de la abuela, con un mapache curioso"
          nodes={nodes}
          edges={edges}
          packets={travel.packets}
          overlay={
            bubble && (
              <foreignObject x={bear.x - 190} y={bear.y - 210} width="380" height="110">
                <div className="raccoon-bubble">{bubble}</div>
              </foreignObject>
            )
          }
        />
      </div>
      {!finished && (
        <div className="message-card">
          <Emoji name={msg.emoji} size={58} />
          <p>{msg.text}</p>
          <div className="message-actions">
            <button type="button" className="btn btn-sun" onClick={() => send(false)} disabled={moving}>
              <Emoji name="memo" size={30} /> Postal
            </button>
            <button type="button" className="btn btn-leaf" onClick={() => send(true)} disabled={moving}>
              <Emoji name="locked-with-key" size={30} /> Cofre con candado
            </button>
          </div>
        </div>
      )}
      <div className="net-controls">
        <ProgressDots states={MESSAGES.map((_, i) => results[i] ?? (i === index ? 'now' : 'todo'))} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Stufe 2: Die Geheimschrift
// ---------------------------------------------------------------------------

const ABC = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

function Geheimschrift({ onDone, onError }: ExerciseProps) {
  const win = useWindow();
  const [round, setRound] = useState(0);
  const [pos, setPos] = useState(0);
  const position = useRef(0);
  const blocked = useRef(false);
  const [wrong, setWrong] = useState<string | null>(null);
  const [results, setResults] = useState<('ok' | 'miss')[]>([]);
  const missed = useRef(false);
  const r = CIPHER_ROUNDS[round];
  const decode = r.mode === 'entschluesseln';
  const plain = r.word;
  const secret = caesar(plain, CIPHER_SHIFT);
  // Gezeigt wird, was man hat; getippt wird, was man sucht.
  const shown = decode ? secret : plain;
  const wanted = decode ? plain : secret;
  const done = pos >= wanted.length;
  const [story, setStory] = useState(
    `Techy te envió un mensaje secreto: ${secret}. Cada letra avanzó ${CIPHER_SHIFT} lugares. Busca la letra secreta en la fila de abajo. Encima encontrarás la letra original. ¡Haz clic en ella!`,
  );
  const later = useAfterSpeech();

  const press = (letter: string) => {
    if (blocked.current || !ABC.includes(letter)) return;
    const index = position.current;
    if (letter !== wanted[index]) {
      onError();
      sfx.wrong();
      setWrong(letter);
      missed.current = true;
      setStory(
        decode
          ? `Busca ${shown[index]} en la fila de abajo. La letra que está justo encima es la original.`
          : `Busca ${shown[index]} en la fila de arriba. La letra que está justo debajo es la letra secreta.`,
      );
      return;
    }
    sfx.click();
    setWrong(null);
    const next = index + 1;
    position.current = next;
    setPos(next);
    if (next < wanted.length) return;
    blocked.current = true;
    sfx.success();
    setResults((rs) => [...rs, missed.current ? 'miss' : 'ok']);
    setStory(decode ? `¡Lo descifraste! El mensaje dice ${plain}.` : `¡Listo! ${plain} se escribe ${secret} en el código secreto. La clave es mover cada letra ${CIPHER_SHIFT} lugares.`);
    later(() => {
      if (round + 1 >= CIPHER_ROUNDS.length) {
        sfx.fanfare();
        setStory('¡Eso es cifrar! Convertimos un mensaje en un código. En Internet se usan métodos mucho más difíciles. La idea es proteger el mensaje con una clave.');
        later(onDone, 3200);
        return;
      }
      const n = CIPHER_ROUNDS[round + 1];
      setRound(round + 1);
      setPos(0);
      position.current = 0;
      missed.current = false;
      blocked.current = false;
      setStory(
        n.mode === 'entschluesseln'
          ? `Otro mensaje secreto: ${caesar(n.word, CIPHER_SHIFT)}. ¡Descífralo!`
          : `Ahora te toca: cifra ${n.word} para la abuela. Busca cada letra arriba. Debajo está su letra secreta. ¡Haz clic en la letra de abajo!`,
      );
    }, 2600);
  };

  const onKey = useLatest((e: KeyboardEvent) => {
    if (e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const target = e.target;
    if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    const k = e.key.toUpperCase();
    if (k.length === 1 && ABC.includes(k)) { e.preventDefault(); press(k); }
  });
  useEffect(() => {
    if (!win.focused) return;
    const handler = (e: KeyboardEvent) => onKey.current(e);
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [win.focused, onKey]);

  const findLetter = !done ? shown[pos] : null;

  return (
    <div className="net-level">
      <Story text={story} mood={done ? 'cheer' : 'happy'} />
      <div className="cipher">
        <div className="cipher-word">
          {[...shown].map((ch, i) => (
            <span key={i} className={['cipher-tile', i === pos && !done ? 'is-current' : '', i < pos ? 'is-done' : ''].filter(Boolean).join(' ')}>
              <small>{ch}</small>
              {i < pos ? wanted[i] : '?'}
            </span>
          ))}
        </div>
        <p className="cipher-key">
          <Emoji name="old-key" size={30} /> Clave: avanza {CIPHER_SHIFT} lugares por cada letra
        </p>
        <div className="cipher-strip" role="group" aria-label="Filas de letras para el código secreto">
          <div className="cipher-row is-plain">
            {ABC.map((ch) => (
              <button
                key={ch}
                type="button"
                className={['cipher-cell', !decode ? '' : 'is-pick', !decode && ch === findLetter ? 'is-find' : '', decode && wrong === ch ? 'is-wrong' : '']
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => decode && press(ch)}
                tabIndex={decode ? 0 : -1}
              >
                {ch}
              </button>
            ))}
          </div>
          <div className="cipher-row is-secret">
            {ABC.map((ch) => {
              const s = caesar(ch, CIPHER_SHIFT);
              return (
                <button
                  key={ch}
                  type="button"
                  className={['cipher-cell', decode ? '' : 'is-pick', decode && s === findLetter ? 'is-find' : '', !decode && wrong === s ? 'is-wrong' : '']
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => !decode && press(s)}
                  tabIndex={decode ? -1 : 0}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="net-controls">
        <ProgressDots states={CIPHER_ROUNDS.map((_, i) => results[i] ?? (i === round ? 'now' : 'todo'))} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Stufe 3: Wo darf das Passwort hin?
// ---------------------------------------------------------------------------

function Passwort({ onDone, onError }: ExerciseProps) {
  const [round, setRound] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const stage = useRef<'question' | 'answered' | 'finished'>('question');
  const [results, setResults] = useState<('ok' | 'miss')[]>([]);
  const [story, setStory] = useState(
    'Observa dos cosas: ¿aparece el candado en este navegador? ¿La dirección pertenece de verdad a la página que quieres visitar? ¿Escribirías aquí tu contraseña?',
  );
  const later = useAfterSpeech();
  const r = LOGIN_ROUNDS[round];

  const choose = (yes: boolean) => {
    if (stage.current !== 'question') return;
    stage.current = 'answered';
    setAnswer(yes);
    const right = yes === r.safe;
    if (right) sfx.correct();
    else { onError(); sfx.wrong(); }
    setResults((rs) => [...rs, right ? 'ok' : 'miss']);
    setStory(`${right ? '¡Correcto!' : '¡Observa con atención!'} ${r.why}`);
  };

  const next = () => {
    if (stage.current !== 'answered') return;
    stage.current = round + 1 >= LOGIN_ROUNDS.length ? 'finished' : 'question';
    if (round + 1 >= LOGIN_ROUNDS.length) {
      sfx.fanfare();
      setStory('Recuerda: el candado indica que la conexión está protegida. También hay que revisar la dirección para saber qué página visitas. Si tienes dudas, pide ayuda antes de escribir una contraseña.');
      later(onDone, 3400);
      return;
    }
    setRound(round + 1);
    setAnswer(null);
    setStory('¿Y aquí? ¿Escribirías tu contraseña?');
  };

  return (
    <div className="net-level">
      <Story text={story} mood={answer !== null && answer === r.safe ? 'cheer' : 'happy'} />
      <div className="owner-layout">
        <Browser url={r.url} highlight={answer !== null ? ownerOf(r.url) : undefined} className="owner-browser">
          <div className="fake-login" aria-hidden="true">
            <img src={emojiUrl(isHttps(r.url) ? 'locked' : 'unlocked')} width="54" height="54" alt="" />
            <div className="fake-field">Usuario</div>
            <div className="fake-field">Contraseña ••••••</div>
            <div className="fake-button">Entrar</div>
          </div>
        </Browser>
        <div className="owner-options">
          <button
            type="button"
            className={['btn', answer === null ? 'btn-leaf' : r.safe ? 'btn-leaf' : answer ? 'btn-berry' : 'btn-ghost'].join(' ')}
            onClick={() => choose(true)}
            disabled={answer !== null}
          >
            Sí, aquí sí
          </button>
          <button
            type="button"
            className={['btn', answer === null ? 'btn-berry' : !r.safe ? 'btn-leaf' : answer === false ? 'btn-berry' : 'btn-ghost'].join(' ')}
            onClick={() => choose(false)}
            disabled={answer !== null}
          >
            No, aquí no
          </button>
        </div>
      </div>
      <div className="net-controls">
        <ProgressDots states={LOGIN_ROUNDS.map((_, i) => results[i] ?? (i === round ? 'now' : 'todo'))} />
        {answer !== null && (
          <button type="button" className="btn btn-leaf" onClick={next}>
            {round + 1 >= LOGIN_ROUNDS.length ? 'Terminar' : 'Siguiente'}
          </button>
        )}
      </div>
    </div>
  );
}
