import { useEffect, useRef, useState } from 'react';
import { speak } from '../../core/speech';
import { Icon } from '../../os/Icon';
import type { GameFinish } from '../techy/MouseGames';
import type { Tier } from '../shared/levelTypes';
import { CountObject, ShapeArt } from './MathArt';
import { COLORS, COLOR_LABELS, SHAPE_LABELS, SIZE_LABELS, SORT_RULE_LABELS, makeCompareQuestions, makeNumberQuestions, makeSortRounds, sortKey, sortBinLabel, sortBinPiece, type NumberKind, type NumberQuestion, type ObjectKind, type SortPiece, type SortRule } from './model';
import './matematica.css';

function useAnswerRounds(total: number, onFinish: GameFinish) {
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [message, setMessage] = useState('');
  const [wrong, setWrong] = useState<string[]>([]);
  const [errorCount,setErrorCount]=useState(0);
  const errors = useRef(0);
  const accepted = useRef(false);
  const finished = useRef(false);
  const attempted = useRef(new Set<string>());
  function answer(key: string, correct: boolean, hint: string) {
    if (accepted.current || finished.current || attempted.current.has(key)) return;
    if (!correct) {
      attempted.current.add(key);
      errors.current += 1;
      setErrorCount(errors.current);
      setWrong([...attempted.current]);
      setMessage(hint);
      speak(hint);
      return;
    }
    accepted.current = true;
    setSolved(true);
    setMessage('¡Muy bien!');
    speak('¡Muy bien!');
  }
  function next() {
    if (!accepted.current || finished.current) return;
    if (index + 1 === total) {
      finished.current = true;
      onFinish(errors.current, total);
      return;
    }
    accepted.current = false;
    attempted.current.clear();
    setWrong([]);
    setSolved(false);
    setMessage('');
    setIndex(n => n + 1);
  }
  return { index, solved, message, wrong, answer, next, errors:errorCount };
}

function ActivityHeader({ instruction, index, total }: { instruction: string; index: number; total: number }) {
  useEffect(() => { speak(instruction); }, [instruction, index]);
  return <header className="math-activity-header">
    <div className="math-progress" aria-label={`Reto ${index + 1} de ${total}`}>
      {Array.from({ length: total }, (_, i) => <span key={i} className={i < index ? 'complete' : i === index ? 'current' : ''} aria-hidden="true">{i < index ? <Icon name="check" size={16}/> : i + 1}</span>)}
    </div>
    <div className="math-instruction"><h3>{instruction}</h3><button className="btn btn-ghost" aria-label="Escuchar la consigna" onClick={() => speak(instruction, { force: true })}><Icon name="speaker" size={24}/></button></div>
  </header>;
}
function NextRound({ solved, last, onNext, message }: { solved: boolean; last: boolean; onNext: () => void; message: string }) {
  return <div className="math-feedback"><p role="status" className={solved ? 'success' : ''}>{message || '\u00a0'}</p>{solved && <button className="btn btn-leaf math-next" onClick={onNext}>{last ? 'Ver mis estrellas' : 'Siguiente'}<Icon name="next" size={20}/></button>}</div>;
}

function ObjectGroup({ count, kind, label, taken = 0, marked, onMark, id }: { count: number; kind: ObjectKind; label?: string; taken?: number; marked: string[]; onMark: (id: string) => void; id: string }) {
  return <div className="math-group">
    {label && <span className="math-group-label">{label}</span>}
    <div className="math-object-grid">
      {Array.from({ length: count }, (_, i) => {
        const key = `${id}-${i}`;
        const removed = i >= count - taken;
        return <button key={key} className={`math-count-object${marked.includes(key) ? ' marked' : ''}`} disabled={removed} onClick={() => onMark(key)} aria-label={removed ? 'Objeto que guardamos' : `Objeto ${i + 1}: ${marked.includes(key) ? 'quitar marca' : 'marcar al contar'}`} aria-pressed={marked.includes(key)}><CountObject kind={kind} marked={marked.includes(key)} taken={removed}/></button>;
      })}
    </div>
  </div>;
}

function numberInstruction(q: NumberQuestion): string {
  if (q.kind === 'count') return '¿Cuántos dibujos hay?';
  if (q.kind === 'sequence') return '¿Qué número falta?';
  if (q.kind === 'add') return 'Junta los dos grupos. ¿Cuántos hay?';
  return `Había ${q.first}. Guardamos ${q.second}. ¿Cuántos quedan?`;
}
export function NumberActivity({ kind, onFinish, tier=1 }: { kind: NumberKind; onFinish: GameFinish; tier?: Tier }) {
  const [questions] = useState(() => makeNumberQuestions(kind,Math.random,tier));
  const round = useAnswerRounds(questions.length, onFinish);
  const [marked, setMarked] = useState<string[]>([]);
  const q = questions[round.index];
  const mark = (id: string) => setMarked(values => values.includes(id) ? values.filter(x => x !== id) : [...values, id]);
  const instruction = numberInstruction(q);
  return <section className="math-activity" aria-label={instruction}>
    <ActivityHeader instruction={instruction} index={round.index} total={questions.length}/>
    <small className="math-count-tip" role="status">Nivel {tier} · {Math.max(0,3-round.errors)} de 3 estrellas en este intento</small>
    <div className="math-scene">
      {kind === 'sequence' ? <div className="math-number-path" aria-label="Fila de números">
        {q.sequence!.map((value, i) => <div key={i} className={`math-path-step${value === null ? ' missing' : ''}`} aria-label={value === null ? 'Espacio vacío' : `Número ${value}`}>{value ?? '?'}</div>)}
      </div> : <>
        <div className={`math-groups ${kind === 'add' ? 'two' : ''}`}>
          <ObjectGroup count={q.first} kind={q.object} marked={marked} onMark={mark} id={`${round.index}-a`} taken={kind === 'take' ? q.second : 0}/>
          {kind === 'add' && <><span className="math-operation" aria-label="más">+</span><ObjectGroup count={q.second} kind={q.object} marked={marked} onMark={mark} id={`${round.index}-b`}/></>}
        </div>
        {kind !== 'count' && <div className="math-equation" aria-label={kind === 'add' ? `${q.first} más ${q.second}` : `${q.first} menos ${q.second}`}>{q.first}<span>{kind === 'add' ? '+' : '−'}</span>{q.second}<span>=</span><strong>?</strong></div>}
        <p className="math-count-tip">{kind === 'take' ? 'Los dibujos tachados ya están guardados.' : 'Puedes tocar cada dibujo para llevar la cuenta.'}</p>
      </>}
    </div>
    <div className="math-answers" aria-label="Elige un número">
      {q.choices.map(n => <button key={`${round.index}-${n}`} className={`math-answer${round.wrong.includes(String(n)) ? ' tried' : ''}${round.solved && n === q.answer ? ' correct' : ''}`} disabled={round.solved || round.wrong.includes(String(n))} onClick={() => round.answer(String(n), n === q.answer, kind === 'sequence' ? 'Mira los números de al lado y vuelve a intentar.' : 'Cuenta con calma y vuelve a intentar.')}>{n}</button>)}
    </div>
    <NextRound solved={round.solved} last={round.index + 1 === questions.length} onNext={round.next} message={round.message}/>
  </section>;
}

export function CompareActivity({ onFinish, tier=1 }: { onFinish: GameFinish; tier?: Tier }) {
  const [questions] = useState(()=>makeCompareQuestions(Math.random,tier));
  const round = useAnswerRounds(questions.length, onFinish);
  const [marked, setMarked] = useState<string[]>([]);
  const q = questions[round.index];
  const mark = (id: string) => setMarked(values => values.includes(id) ? values.filter(x => x !== id) : [...values, id]);
  const instruction = q.seek === 'more' ? '¿Dónde hay más dibujos?' : '¿Dónde hay menos dibujos?';
  const choices: { id: 'left' | 'equal' | 'right'; label: string; short: string }[] = [{ id: 'left', label: 'Grupo A', short: 'A' }, { id: 'equal', label: 'Hay igual', short: '=' }, { id: 'right', label: 'Grupo B', short: 'B' }];
  return <section className="math-activity" aria-label="Compara cantidades">
    <ActivityHeader instruction={instruction} index={round.index} total={questions.length}/>
    <small className="math-count-tip" role="status">Nivel {tier} · {Math.max(0,3-round.errors)} de 3 estrellas en este intento</small>
    <div className="math-comparison">
      <ObjectGroup count={q.left} kind={q.object} label="A" marked={marked} onMark={mark} id={`${round.index}-left`}/>
      <ObjectGroup count={q.right} kind={q.object} label="B" marked={marked} onMark={mark} id={`${round.index}-right`}/>
    </div>
    <p className="math-count-tip">Si tienen la misma cantidad, elige «Hay igual».</p>
    <div className="math-answers">
      {choices.map(c => <button key={c.id} className={`math-answer comparison${round.wrong.includes(c.id) ? ' tried' : ''}${round.solved && c.id === q.answer ? ' correct' : ''}`} disabled={round.solved || round.wrong.includes(c.id)} onClick={() => round.answer(c.id, c.id === q.answer, 'Cuenta los dibujos de cada grupo y prueba otra vez.')}><strong>{c.short}</strong><span>{c.label}</span></button>)}
    </div>
    <NextRound solved={round.solved} last={round.index + 1 === questions.length} onNext={round.next} message={round.message}/>
  </section>;
}

function binName(bin: string, rule: SortRule): string {
  return sortBinLabel(bin,rule);
}
function SortBinArt({ bin, rule }: { bin: string; rule: SortRule }) {
  const piece=sortBinPiece(bin,rule);
  return <ShapeArt shape={piece.shape} color={rule.includes('color')?COLORS[piece.color]:'#d9dded'} small={rule.includes('size')&&piece.size==='small'} size={60}/>;
}
function pieceName(piece: SortPiece): string { return `${SHAPE_LABELS[piece.shape]}, ${COLOR_LABELS[piece.color].toLowerCase()}, ${SIZE_LABELS[piece.size].toLowerCase()}`; }
const dragFormat = 'application/x-techy-math';
export function SortActivity({ onFinish, tier=1 }: { onFinish: GameFinish; tier?: Tier }) {
  const [rounds] = useState(()=>makeSortRounds(Math.random,tier));
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [over, setOver] = useState<string | null>(null);
  const [errorCount,setErrorCount]=useState(0);
  const placedRef = useRef<Record<string, string>>({});
  const errors = useRef(0);
  const done = useRef(false);
  const q = rounds[index];
  const solved = q.pieces.every(p => placed[p.id] !== undefined);
  const ruleText = SORT_RULE_LABELS[q.rule];
  const instruction = `Ordena las figuras por ${ruleText}.`;
  function place(id: string, bin: string) {
    const piece = q.pieces.find(p => p.id === id);
    if (!piece || !q.bins.includes(bin) || placedRef.current[id] !== undefined || done.current) return;
    if (sortKey(piece, q.rule) !== bin) {
      errors.current += 1;
      setErrorCount(errors.current);
      setSelected(id);
      setMessage(`Mira ${ruleText} y prueba en otra caja.`);
      speak(`Mira ${ruleText} y prueba en otra caja.`);
      return;
    }
    const nextPlaced = { ...placedRef.current, [id]: bin };
    placedRef.current = nextPlaced;
    setPlaced(nextPlaced);
    setSelected(null);
    if (q.pieces.every(p => nextPlaced[p.id] !== undefined)) {
      setMessage('¡Todo en su lugar!');
      speak('¡Todo en su lugar!');
    } else setMessage('¡Bien! Busca el lugar de otra figura.');
  }
  function next() {
    if (!q.pieces.every(p => placedRef.current[p.id] !== undefined) || done.current) return;
    if (index === rounds.length - 1) { done.current = true; onFinish(errors.current, rounds.reduce((n, r) => n + r.pieces.length, 0)); return; }
    placedRef.current = {};
    setPlaced({}); setSelected(null); setMessage(''); setOver(null); setIndex(n => n + 1);
  }
  return <section className="math-activity math-sorting" aria-label="Clasifica figuras">
    <ActivityHeader instruction={instruction} index={index} total={rounds.length}/>
    <small className="math-count-tip" role="status">Nivel {tier} · {Math.max(0,3-errorCount)} de 3 estrellas en este intento</small>
    <p className="math-count-tip">Arrastra y suelta. También puedes elegir una figura y luego su caja.</p>
    <div className="math-piece-tray" aria-label="Figuras para ordenar">
      {q.pieces.filter(p => placed[p.id] === undefined).map(piece => <button key={piece.id} className={`math-sort-piece${selected === piece.id ? ' selected' : ''}`} draggable aria-label={pieceName(piece)} aria-pressed={selected === piece.id} onClick={() => setSelected(piece.id)} onDragStart={e => { setSelected(piece.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData(dragFormat, piece.id); }} onDragEnd={() => setOver(null)}><ShapeArt shape={piece.shape} color={COLORS[piece.color]} small={piece.size === 'small'} size={72}/></button>)}
      {solved && <span className="math-tray-done"><Icon name="check" size={30}/>¡Figuras ordenadas!</span>}
    </div>
    <div className="math-sort-bins">
      {q.bins.map(bin => <button key={bin} className={`math-sort-bin${over === bin ? ' drag-over' : ''}`} aria-label={`Caja: ${binName(bin, q.rule)}`} onClick={() => { if (selected) place(selected, bin); else setMessage('Primero elige una figura.'); }} onDragOver={e => { if (e.dataTransfer.types.includes(dragFormat)) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setOver(bin); } }} onDragLeave={() => setOver(null)} onDrop={e => { e.preventDefault(); e.stopPropagation(); const id = e.dataTransfer.getData(dragFormat); setOver(null); place(id, bin); }}>
        <div className="math-bin-heading"><SortBinArt bin={bin} rule={q.rule}/><strong>{binName(bin, q.rule)}</strong></div>
        <span className="math-bin-contents">{q.pieces.filter(p => placed[p.id] === bin).map(p => <ShapeArt key={p.id} shape={p.shape} color={COLORS[p.color]} small={p.size === 'small'} size={42}/>)}</span>
      </button>)}
    </div>
    <NextRound solved={solved} last={index === rounds.length - 1} onNext={next} message={message}/>
  </section>;
}
