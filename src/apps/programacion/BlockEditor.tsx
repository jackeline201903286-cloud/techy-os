import { useRef, useState, type Dispatch, type SetStateAction, type DragEvent } from 'react';
import { ACTIONS, ACTION_LABELS, DIRECTIONS, MAX_BLOCKS, reorderBlock, type Action, type Block } from './model';
import { ActionArt } from './CodeArt';

type Props = {
  blocks: Block[];
  setBlocks: Dispatch<SetStateAction<Block[]>>;
  repeats?: boolean;
  creative?: boolean;
  disabled: boolean;
  activeId?: string;
  iteration?: number;
};
const TRANSFER_TYPE = 'application/x-techy-code';
type DragPayload = { source: 'palette'; kind: Action | 'repeat' } | { source: 'program'; id: string };

export function BlockEditor({ blocks, setBlocks, repeats = false, creative = false, disabled, activeId, iteration }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const serial = useRef(0);
  const allowed: (Action | 'repeat')[] = [...(creative ? ACTIONS : DIRECTIONS), ...(repeats ? ['repeat' as const] : [])];
  const selectedBlock = blocks.find(block => block.id === selected);
  const canAdd = !disabled && blocks.length < MAX_BLOCKS;
  function create(kind: Action | 'repeat'): Block {
    const id = `palette-${++serial.current}`;
    return kind === 'repeat' ? { id, kind, times: 2, body: ['right'] } : { id, kind };
  }
  function add(kind: Action | 'repeat', at = blocks.length) {
    if (!canAdd || !allowed.includes(kind)) return;
    const block = create(kind);
    setBlocks(current => current.length >= MAX_BLOCKS ? current : [...current.slice(0, at), block, ...current.slice(at)]);
    setSelected(block.id);
  }
  function updateSelected(change: (block: Block) => Block) {
    if (disabled) return;
    setBlocks(current => current.map(block => block.id === selected ? change(block) : block));
  }
  function drag(event: DragEvent, payload: DragPayload) {
    if (disabled) { event.preventDefault(); return; }
    event.dataTransfer.effectAllowed = payload.source === 'palette' ? 'copy' : 'move';
    event.dataTransfer.setData(TRANSFER_TYPE, JSON.stringify(payload));
  }
  function drop(event: DragEvent, at: number) {
    event.preventDefault(); event.stopPropagation();
    if (disabled) return;
    try {
      const payload = JSON.parse(event.dataTransfer.getData(TRANSFER_TYPE)) as DragPayload;
      if (payload.source === 'palette' && allowed.includes(payload.kind)) add(payload.kind, at);
      else if (payload.source === 'program' && typeof payload.id === 'string') setBlocks(current => reorderBlock(current, payload.id, at));
    } catch { /* Unrelated files/text are not code blocks. */ }
  }
  function allow(event: DragEvent) {
    if (!disabled && event.dataTransfer.types.includes(TRANSFER_TYPE)) event.preventDefault();
  }
  function move(id: string, direction: -1 | 1) {
    setBlocks(current => {
      const from = current.findIndex(block => block.id === id);
      return reorderBlock(current, id, from + (direction > 0 ? 2 : -1));
    });
  }
  return <div className="code-editor">
    <div className="code-palette" aria-label="Bloques disponibles">
      {allowed.map(kind => <button key={kind} className={`code-palette-button code-kind-${kind}`} disabled={!canAdd} draggable={canAdd} onDragStart={event => drag(event, { source: 'palette', kind })} onClick={() => add(kind)} aria-label={`Añadir ${ACTION_LABELS[kind]}`}>
        <ActionArt action={kind} /><span>{ACTION_LABELS[kind]}</span>
      </button>)}
    </div>
    <p className="code-help">Haz clic o arrastra. Lee los bloques de arriba hacia abajo.</p>
    <div className="code-program" onDragOver={allow} onDrop={event => drop(event, blocks.length)} aria-label="Tu programa">
      <div className="code-program-start"><svg viewBox="0 0 32 32" width="25" height="25" aria-hidden="true"><path d="M8 28V4m1 1h16l-5 7 5 7H9" fill="#91d9ba" stroke="#276a53" strokeWidth="2.5" strokeLinejoin="round" /></svg><strong>Al presionar Iniciar</strong></div>
      {!blocks.length && <div className="code-empty">Coloca aquí tu primera instrucción.</div>}
      <ol className="code-block-list">
        {blocks.map((block, index) => <li key={block.id} className={`code-block code-kind-${block.kind}${selected === block.id ? ' is-selected' : ''}${activeId === block.id ? ' is-running' : ''}`} draggable={!disabled} onDragStart={event => drag(event, { source: 'program', id: block.id })} onDragOver={allow} onDrop={event => drop(event, index)}>
          <span className="code-block-number" aria-hidden="true">{index + 1}</span>
          <button className="code-block-select" disabled={disabled} onClick={() => setSelected(block.id)} aria-label={`Editar bloque ${index + 1}: ${ACTION_LABELS[block.kind]}`} aria-pressed={selected === block.id}>
            <ActionArt action={block.kind} size={27} />
            <span>{ACTION_LABELS[block.kind]}{block.kind === 'repeat' && <strong> {block.times} veces</strong>}</span>
            {block.kind === 'repeat' && <span className="code-loop-preview">{block.body.map((action, i) => <span key={i} title={ACTION_LABELS[action]}><ActionArt action={action} size={22} /></span>)}</span>}
          </button>
          {activeId === block.id && iteration && <span className="code-iteration">Vuelta {iteration}</span>}
          <div className="code-block-tools">
            <button type="button" disabled={disabled || index === 0} onClick={() => move(block.id, -1)} aria-label={`Mover bloque ${index + 1} antes`} title="Mover antes">↑</button>
            <button type="button" disabled={disabled || index === blocks.length - 1} onClick={() => move(block.id, 1)} aria-label={`Mover bloque ${index + 1} después`} title="Mover después">↓</button>
            <button type="button" disabled={disabled} onClick={() => setBlocks(current => current.filter(item => item.id !== block.id))} aria-label={`Quitar bloque ${index + 1}`} title="Quitar">×</button>
          </div>
        </li>)}
      </ol>
      <small>{blocks.length} / {MAX_BLOCKS} bloques</small>
    </div>
    {selectedBlock && !disabled && <div className="code-inspector">
      {selectedBlock.kind === 'repeat' ? <>
        <strong>Repetir todo este grupo</strong>
        <div className="code-repeat-times" aria-label="Número de repeticiones">{([2, 3] as const).map(times => <button key={times} className="code-small-button" aria-pressed={selectedBlock.times === times} onClick={() => updateSelected(block => block.kind === 'repeat' ? { ...block, times } : block)}>{times} veces</button>)}</div>
        <div className="code-loop-edit">{selectedBlock.body.map((action, index) => <button key={index} className="code-small-button" disabled={selectedBlock.body.length === 1} onClick={() => updateSelected(block => block.kind === 'repeat' ? { ...block, body: block.body.filter((_, i) => i !== index) } : block)} aria-label={`Quitar ${ACTION_LABELS[action]} del grupo`}><ActionArt action={action} size={25} /><span>×</span></button>)}</div>
        <small>Añade instrucciones dentro del grupo. Toca una para quitarla.</small>
        <div className="code-inline-actions">{(creative ? ACTIONS : DIRECTIONS).map(action => <button key={action} className="code-small-button" disabled={selectedBlock.body.length >= 4} onClick={() => updateSelected(block => block.kind === 'repeat' && block.body.length < 4 ? { ...block, body: [...block.body, action] } : block)} aria-label={`Añadir ${ACTION_LABELS[action]} dentro de Repetir`} title={ACTION_LABELS[action]}><ActionArt action={action} size={26} /><span>+</span></button>)}</div>
      </> : <>
        <strong>Cambiar esta instrucción</strong>
        <div className="code-inline-actions">{(creative ? ACTIONS : DIRECTIONS).map(action => <button key={action} className="code-small-button" aria-pressed={selectedBlock.kind === action} onClick={() => updateSelected(block => ({ id: block.id, kind: action }))} aria-label={`Cambiar por ${ACTION_LABELS[action]}`} title={ACTION_LABELS[action]}><ActionArt action={action} size={26} /></button>)}</div>
      </>}
    </div>}
  </div>;
}
