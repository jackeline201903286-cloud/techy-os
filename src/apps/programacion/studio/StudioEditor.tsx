import { useRef, useState, type DragEvent } from 'react';
import { StudioActionArt } from './StudioArt';
import { ACTION_KINDS, ACTION_LABELS, MAX_BLOCKS, newAction, reorderStudioBlock, type StudioAction, type StudioActionKind, type StudioActor, type StudioBlock, type StudioEvent } from './model';

const MIME = 'application/x-techy-studio';
type Props = { actor: StudioActor; event: StudioEvent; change: (fn: (old: StudioBlock[]) => StudioBlock[]) => void; disabled: boolean; active?: { blockId: string; iteration?: number } };
function ActionFields({ action, onChange, label }: { action: StudioAction; onChange: (next: StudioAction) => void; label: string }) {
  return <>
    {action.kind === 'say' && <label className="studio-field">¿Qué dice?<input value={action.text ?? ''} maxLength={48} aria-label={`Texto de ${label}`} onChange={e => onChange({ ...action, text: e.target.value })}/></label>}
    {action.kind === 'wait' && <label className="studio-field">Tiempo<select value={action.amount ?? 1} aria-label={`Tiempo de ${label}`} onChange={e => onChange({ ...action, amount: Number(e.target.value) })}>{[1,2,3].map(n => <option key={n} value={n}>{n} {n===1?'pulso':'pulsos'}</option>)}</select></label>}
  </>;
}
export default function StudioEditor({ actor, event, change, disabled, active }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const serial = useRef(0);
  const blocks = actor.programs[event];
  const selectedBlock = blocks.find(block => block.id === selected);
  const allowed = [...ACTION_KINDS, 'repeat' as const];
  function add(kind: StudioActionKind | 'repeat', at = blocks.length) {
    if (disabled || !allowed.includes(kind) || blocks.length >= MAX_BLOCKS) return;
    let id = `block-${++serial.current}`;
    while (blocks.some(block => block.id === id)) id = `block-${++serial.current}`;
    const block: StudioBlock = kind === 'repeat' ? { id, kind, times: 2, body: [{ kind: 'jump' }] } : { id, ...newAction(kind) };
    change(old => old.length >= MAX_BLOCKS ? old : [...old.slice(0, at), block, ...old.slice(at)]);
    setSelected(id);
  }
  function update(fn: (block: StudioBlock) => StudioBlock) { if (!disabled) change(old => old.map(b => b.id === selected ? fn(b) : b)); }
  function allow(e: DragEvent) { if (!disabled && e.dataTransfer.types.includes(MIME)) e.preventDefault(); }
  function drop(e: DragEvent, at: number) {
    e.preventDefault(); e.stopPropagation(); if (disabled) return;
    try {
      const p = JSON.parse(e.dataTransfer.getData(MIME));
      if (p.source === 'palette' && allowed.includes(p.kind)) add(p.kind, at);
      else if (p.source === 'program' && p.actor === actor.id && p.event === event && typeof p.id === 'string') change(old => reorderStudioBlock(old, p.id, at));
    } catch { /* Unrelated dropped files are not executable code. */ }
  }
  function move(id: string, direction: -1 | 1) { if (!disabled) change(old => { const from = old.findIndex(b => b.id === id); return reorderStudioBlock(old, id, from + (direction > 0 ? 2 : -1)); }); }
  return <section className="studio-editor" aria-label={`Programa de ${actor.name}`}>
    <h4>Elige tus bloques</h4>
    <div className="studio-palette">{allowed.map(kind => <button key={kind} className={`studio-palette-item kind-${kind}`} disabled={disabled || blocks.length >= MAX_BLOCKS} draggable={!disabled && blocks.length < MAX_BLOCKS} onClick={() => add(kind)} onDragStart={e => { e.dataTransfer.effectAllowed = 'copy'; e.dataTransfer.setData(MIME, JSON.stringify({source:'palette', kind})); }} aria-label={`Añadir ${ACTION_LABELS[kind]}`}>
      <StudioActionArt kind={kind}/><span>{ACTION_LABELS[kind]}</span>
    </button>)}</div>
    <p className="studio-small">Haz clic o arrastra. Los bloques se leen de arriba hacia abajo.</p>
    <div className="studio-program" onDragOver={allow} onDrop={e => drop(e, blocks.length)}>
      <div className="studio-event-start"><StudioActionArt kind={event}/><strong>{event==='flag'?'Al presionar la bandera':'Al tocar este personaje'}</strong></div>
      <ol className="studio-blocks">{blocks.map((block,index) => <li key={block.id} className={`studio-block kind-${block.kind}${selected===block.id?' selected':''}${active?.blockId===block.id?' active':''}`} draggable={!disabled}
        onDragStart={e => { e.dataTransfer.effectAllowed='move';e.dataTransfer.setData(MIME,JSON.stringify({source:'program',actor:actor.id,event,id:block.id})); }} onDragOver={allow} onDrop={e => drop(e,index)}>
        <span className="studio-block-index">{index+1}</span>
        <button disabled={disabled} className="studio-block-select" aria-label={`Editar bloque ${index+1}: ${ACTION_LABELS[block.kind]}`} aria-pressed={selected===block.id} onClick={() => setSelected(block.id)}>
          <StudioActionArt kind={block.kind} size={24}/><span>{ACTION_LABELS[block.kind]}{block.kind==='repeat'?` ${block.times} veces`:block.kind==='say'?` «${block.text ?? '¡Hola!'}»`:''}</span>
          {block.kind==='repeat'&&<span className="studio-loop-preview">{block.body.map((action,i)=><StudioActionArt key={i} kind={action.kind} size={19}/>)}</span>}
        </button>
        {active?.blockId===block.id&&active.iteration&&<small className="studio-iteration">Vuelta {active.iteration}</small>}
        <div className="studio-block-tools"><button disabled={disabled||index===0} aria-label={`Mover bloque ${index+1} antes`} onClick={()=>move(block.id,-1)}>↑</button><button disabled={disabled||index===blocks.length-1} aria-label={`Mover bloque ${index+1} después`} onClick={()=>move(block.id,1)}>↓</button><button disabled={disabled} aria-label={`Quitar bloque ${index+1}`} onClick={()=>change(old=>old.filter(b=>b.id!==block.id))}>×</button></div>
      </li>)}</ol>
      <div className="studio-drop-end" onDragOver={allow} onDrop={e=>drop(e,blocks.length)}>{blocks.length?'Añade otro bloque aquí':'Coloca tu primera instrucción aquí'}</div>
      <small>{blocks.length} / {MAX_BLOCKS} bloques</small>
    </div>
    {selectedBlock&&!disabled&&<div className="studio-inspector">
      <strong>Tu bloque: {ACTION_LABELS[selectedBlock.kind]}</strong>
      {selectedBlock.kind==='repeat'?<>
        <div className="studio-repeat-choices">{([2,3] as const).map(times=><button key={times} aria-pressed={selectedBlock.times===times} onClick={()=>update(b=>b.kind==='repeat'?{...b,times}:b)}>{times} veces</button>)}</div>
        <p className="studio-small">Se repite todo este grupo.</p>
        {selectedBlock.body.map((action,index)=><div className="studio-loop-action" key={index}>
          <div className="studio-loop-row"><span>{index+1}.</span><select value={action.kind} aria-label={`Instrucción ${index+1} dentro de Repetir`} onChange={e=>update(b=>b.kind==='repeat'?{...b,body:b.body.map((a,i)=>i===index?newAction(e.target.value as StudioActionKind):a)}:b)}>{ACTION_KINDS.map(kind=><option key={kind} value={kind}>{ACTION_LABELS[kind]}</option>)}</select><button disabled={selectedBlock.body.length===1} aria-label={`Quitar instrucción ${index+1} del grupo`} onClick={()=>update(b=>b.kind==='repeat'?{...b,body:b.body.filter((_,i)=>i!==index)}:b)}>×</button></div>
          <ActionFields action={action} label={`instrucción ${index+1} del grupo`} onChange={next=>update(b=>b.kind==='repeat'?{...b,body:b.body.map((a,i)=>i===index?next:a)}:b)}/>
        </div>)}
        <button className="btn btn-ghost" disabled={selectedBlock.body.length>=4} onClick={()=>update(b=>b.kind==='repeat'?{...b,body:[...b.body,{kind:'jump'}]}:b)}>+ Instrucción en el grupo</button>
      </>:<>
        <label className="studio-field">Cambiar instrucción<select aria-label="Cambiar tipo de bloque" value={selectedBlock.kind} onChange={e=>update(b=>({id:b.id,...newAction(e.target.value as StudioActionKind)}))}>{ACTION_KINDS.map(kind=><option key={kind} value={kind}>{ACTION_LABELS[kind]}</option>)}</select></label>
        <ActionFields action={selectedBlock} label="bloque" onChange={action=>update(b=>({id:b.id,...action}))}/>
      </>}
    </div>}
  </section>;
}
