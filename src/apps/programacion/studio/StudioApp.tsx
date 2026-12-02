import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useOs } from '../../../os/osContext';
import { Icon } from '../../../os/Icon';
import { speak } from '../../../core/speech';
import { StudioActionArt, StudioBackgroundArt, StudioCharacterArt } from './StudioArt';
import StudioEditor from './StudioEditor';
import { applyStudioAction, BACKGROUND_LABELS, CHARACTER_LABELS, clampPosition, compileStudioScript, defaultStudio, emptyStudio, initialRuntime, initialRuntimes, MAX_ACTORS, sanitizeStudio, type StudioActionKind, type StudioActor, type StudioBackground, type StudioBlock, type StudioCharacter, type StudioEvent, type StudioProject, type StudioRuntime, type StudioStep } from './model';
import './studio.css';

type PlayingStep = { blockId: string; iteration?: number; event: StudioEvent; kind: StudioActionKind };
function useStudioRunner(initial: StudioProject) {
  const [runtimes, setRuntimes] = useState<Record<string, StudioRuntime>>(() => initialRuntimes(initial));
  const [active, setActive] = useState<Record<string, PlayingStep>>({});
  const [running, setRunning] = useState<string[]>([]);
  const timers = useRef(new Map<string, number>());
  const generations = useRef(new Map<string, number>());
  const epoch = useRef(0);
  useEffect(() => () => { ++epoch.current; for (const id of timers.current.values()) window.clearTimeout(id); timers.current.clear(); }, []);
  function stop(project?: StudioProject) {
    ++epoch.current;
    for (const id of timers.current.values()) window.clearTimeout(id);
    timers.current.clear();
    setActive({}); setRunning([]);
    if (project) setRuntimes(initialRuntimes(project));
  }
  function runActor(actor: StudioActor, event: StudioEvent, steps: StudioStep[]) {
    const prior = timers.current.get(actor.id);
    if (prior !== undefined) window.clearTimeout(prior);
    const generation = (generations.current.get(actor.id) ?? 0) + 1;
    generations.current.set(actor.id, generation);
    const token = epoch.current;
    setRunning(old => [...old.filter(id => id !== actor.id), ...(steps.length ? [actor.id] : [])]);
    setActive(old => { const next = { ...old }; delete next[actor.id]; return next; });
    let cursor = 0;
    function tick() {
      if (token !== epoch.current || generations.current.get(actor.id) !== generation) return;
      if (cursor >= steps.length) {
        timers.current.delete(actor.id);
        setRunning(old => old.filter(id => id !== actor.id));
        setActive(old => { const next = { ...old }; delete next[actor.id]; return next; });
        return;
      }
      const step = steps[cursor++];
      setRuntimes(old => ({ ...old, [actor.id]: applyStudioAction(old[actor.id] ?? initialRuntime(actor), step.action) }));
      setActive(old => ({ ...old, [actor.id]: { blockId: step.blockId, iteration: step.iteration, event, kind: step.action.kind } }));
      timers.current.set(actor.id, window.setTimeout(tick, step.duration));
    }
    if (steps.length) timers.current.set(actor.id, window.setTimeout(tick, 120));
    else timers.current.delete(actor.id);
  }
  function flag(project: StudioProject): string | undefined {
    const programs = project.actors.map(actor => ({ actor, ...compileStudioScript(actor.programs.flag) }));
    const invalid = programs.find(program => program.error);
    if (invalid) return `${invalid.actor.name}: ${invalid.error}`;
    stop(project);
    for (const program of programs) runActor(program.actor, 'flag', program.steps);
    return undefined;
  }
  function tap(actor: StudioActor): string | undefined {
    const program = compileStudioScript(actor.programs.tap);
    if (program.error) return `${actor.name}: ${program.error}`;
    runActor(actor, 'tap', program.steps);
    return undefined;
  }
  return { runtimes, active, running, stop, flag, tap };
}

const CONCEPT = 'Un algoritmo es una lista ordenada de pasos para hacer algo. Aquí cada bloque es una instrucción. Un evento, como tocar un personaje, le dice cuándo empezar. Repetir hace el mismo grupo de instrucciones varias veces.';
const BACKGROUNDS: StudioBackground[] = ['garden', 'space', 'room'];
const CHARACTERS: StudioCharacter[] = ['techy', 'gato', 'estrella'];

export default function StudioApp() {
  const os = useOs();
  const [project, setProject] = useState<StudioProject>(() => sanitizeStudio(os.profile.studio) ?? defaultStudio());
  const [actorId, setActorId] = useState(project.actors[0].id);
  const [event, setEvent] = useState<StudioEvent>('flag');
  const [playing, setPlaying] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState(os.profile.studio ? 'Abrimos tu historia guardada.' : 'Este ejemplo ya tiene bloques. Presiona la bandera y descubre qué pasa.');
  const serial = useRef(0);
  const stage = useRef<HTMLDivElement>(null);
  const dragging = useRef<{ id: string; pointer: number; clientX: number; clientY: number; x: number; y: number; width: number; height: number } | null>(null);
  const runner = useStudioRunner(project);
  const actor = project.actors.find(item => item.id === actorId) ?? project.actors[0];
  const busy = runner.running.length > 0;
  const saved = !!sanitizeStudio(os.profile.studio);
  function edit(change: (old: StudioProject) => StudioProject) { if (!playing) { setProject(change); setDirty(true); } }
  function changeActor(change: (old: StudioActor) => StudioActor) {
    edit(old => ({ ...old, actors: old.actors.map(item => item.id === actor.id ? change(item) : item) }));
  }
  function scripts(change: (old: StudioBlock[]) => StudioBlock[]) {
    changeActor(old => ({ ...old, programs: { ...old.programs, [event]: change(old.programs[event]) } }));
  }
  function replace(next: StudioProject, text: string, unsaved = true) {
    runner.stop(next); setPlaying(false); setProject(next); setActorId(next.actors[0].id); setEvent('flag'); setDirty(unsaved); setMessage(text);
  }
  function save() {
    const clean = sanitizeStudio(project);
    if (!clean) return;
    os.update(old => ({ ...old, studio: clean }));
    setProject(clean); setDirty(false); setMessage('¡Historia guardada! La encontrarás aquí al volver con tu perfil.');
  }
  function startFlag() {
    const error = runner.flag(project);
    if (error) { setMessage(error); return; }
    setPlaying(true);
    setMessage(project.actors.some(item => item.programs.flag.length) ? '¡Acción! Cada personaje sigue sus propios bloques. También puedes tocarlo.' : 'No hay bloques en la bandera todavía. Puedes probar los eventos al tocar o volver a Editar.');
  }
  function startTap(item: StudioActor) {
    const error = runner.tap(item);
    setMessage(error ?? (item.programs.tap.length ? `${item.name} sigue su programa «Al tocar».` : `${item.name} todavía no tiene bloques «Al tocar». Agrégalos en Editar.`));
  }
  function selectActor(id: string) { setActorId(id); }
  function addActor(character: StudioCharacter) {
    if (playing || project.actors.length >= MAX_ACTORS) return;
    const id = `actor-${character}-${++serial.current}`;
    let uniqueId = id;
    while (project.actors.some(item => item.id === uniqueId)) uniqueId = `${id}-${++serial.current}`;
    const next: StudioActor = { id: uniqueId, name: CHARACTER_LABELS[character], character, x: 25 + project.actors.length * 23, y: 63, programs: { flag: [], tap: [] } };
    edit(old => old.actors.length < MAX_ACTORS ? { ...old, actors: [...old.actors, next] } : old);
    setActorId(uniqueId); setMessage(`¡Bienvenido, ${next.name}! Elige sus primeros bloques.`);
  }
  function removeActor() {
    if (playing || project.actors.length < 2) return;
    const remaining = project.actors.filter(item => item.id !== actor.id);
    edit(old => ({ ...old, actors: old.actors.filter(item => item.id !== actor.id) }));
    setActorId(remaining[0].id);
  }
  function position(id: string, x: number, y: number) {
    edit(old => ({ ...old, actors: old.actors.map(item => item.id === id ? { ...item, ...clampPosition(x, y) } : item) }));
  }
  function pointerDown(e: PointerEvent<HTMLButtonElement>, item: StudioActor) {
    if (playing || e.button !== 0) return;
    const rect = stage.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    selectActor(item.id);
    dragging.current = { id: item.id, pointer: e.pointerId, clientX: e.clientX, clientY: e.clientY, x: item.x, y: item.y, width: rect.width, height: rect.height };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function pointerMove(e: PointerEvent<HTMLButtonElement>) {
    const drag = dragging.current;
    if (!drag || drag.pointer !== e.pointerId || playing) return;
    position(drag.id, drag.x + (e.clientX - drag.clientX) / drag.width * 100, drag.y + (e.clientY - drag.clientY) / drag.height * 100);
  }
  function pointerEnd(e: PointerEvent<HTMLButtonElement>) {
    if (dragging.current?.pointer !== e.pointerId) return;
    dragging.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  }
  return <div className="studio-app">
    <header className="studio-heading"><div><span className="studio-eyebrow">Exploración libre · sin puntos</span><h3>Mi estudio de historias</h3><p>Crea personajes que se muevan y cuenten algo tuyo.</p></div><button className="btn btn-ghost" aria-label="Escuchar qué es un algoritmo" onClick={() => speak(CONCEPT, { force: true })}><Icon name="speaker"/></button></header>
    <details className="studio-concept"><summary><Icon name="info" size={22}/> ¿Qué es un algoritmo?</summary><p>{CONCEPT}</p><p><strong>Ejemplo:</strong> salta, espera y di «hola». Si cambias el orden, cambia la historia.</p></details>
    <ol className="studio-tutorial"><li><span>1</span>Elige un personaje.</li><li><span>2</span>Prepara sus bloques.</li><li><span>3</span>Presiona la bandera.</li></ol>
    <div className="studio-project-bar"><label className="studio-title-field">Nombre de mi historia<input maxLength={32} value={project.title} disabled={playing} onChange={e=>edit(old=>({...old,title:e.target.value}))}/></label><button className="btn btn-leaf" onClick={save}><Icon name="check" size={20}/> Guardar historia</button><span className={`studio-save-state${dirty?' pending':''}`} role="status">{dirty?'Cambios sin guardar':saved?'Guardada en tu perfil':'Ejemplo para explorar'}</span></div>
    <div className="studio-layout">
      <section className="studio-scene-column" aria-label="Escenario de mi historia">
        <div className="studio-mode-row"><div className="studio-mode-switch"><button aria-pressed={!playing} onClick={()=>{runner.stop(project);setPlaying(false);setMessage('Edita los bloques o arrastra tus personajes a su posición de inicio.');}}>Editar</button><button aria-pressed={playing} onClick={()=>{runner.stop(project);setPlaying(true);setMessage('Toca un personaje para iniciar sus bloques «Al tocar».');}}>Jugar</button></div><span className="studio-mode-hint">{playing?'Toca un personaje':'Arrastra para colocarlo'}</span></div>
        <div ref={stage} className={`studio-stage${playing?' is-playing':''}`} data-testid="studio-stage" aria-label={`Escenario: ${BACKGROUND_LABELS[project.background]}`}>
          <StudioBackgroundArt kind={project.background}/>
          {project.actors.map(item=>{
            const runtime=playing?(runner.runtimes[item.id]??initialRuntime(item)):initialRuntime(item);
            const step=runner.active[item.id];
            return <button key={item.id} className={`studio-stage-actor${actor.id===item.id&&!playing?' selected':''}${step?' acting':''}`} data-actor-id={item.id} data-x={runtime.x} data-y={runtime.y} data-visible={runtime.visible} hidden={!runtime.visible} style={{left:`${runtime.x}%`,top:`${runtime.y}%`,transform:`translate(-50%, -50%) scale(${runtime.scale})`}} aria-label={playing?`Tocar a ${item.name}`:`Colocar a ${item.name}`} onClick={()=>playing?startTap(item):selectActor(item.id)} onPointerDown={e=>pointerDown(e,item)} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={()=>{dragging.current=null;}} onKeyDown={e=>{if(playing)return;const delta:{[key:string]:[number,number]}={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]};const d=delta[e.key];if(d){e.preventDefault();position(item.id,item.x+d[0],item.y+d[1]);}}}>
              <span key={runtime.jumps} className={`studio-character-drawing${step?.kind==='jump'?' is-jumping':''}`}><StudioCharacterArt character={item.character} size={84}/></span>
              {runtime.bubble&&<span className={`studio-bubble${runtime.y<40?' below':''}`} style={runtime.x<25?{left:0,transform:'none'}:runtime.x>75?{left:'auto',right:0,transform:'none'}:undefined}>{runtime.bubble}</span>}
              <span className="studio-character-name">{item.name}</span>
            </button>;
          })}
        </div>
        <div className="studio-run-row"><button className="btn btn-leaf" onClick={startFlag}><StudioActionArt kind="flag" size={24}/> Bandera</button><button className="btn btn-ghost" disabled={!busy} onClick={()=>{runner.stop();setMessage('Programa detenido. Puedes reiniciar o volver a Editar.');}}><Icon name="stop" size={21}/> Detener</button><button className="btn btn-sky" onClick={()=>{runner.stop(project);setMessage('Todo volvió a la posición de inicio. Tus bloques siguen aquí.');}}><Icon name="replay" size={21}/> Reiniciar escena</button></div>
        <p className="studio-message" role="status">{message}{playing&&!busy&&' Puedes seguir explorando.'}</p>
        <fieldset className="studio-backgrounds" disabled={playing}><legend>El fondo de tu historia</legend>{BACKGROUNDS.map(kind=><button key={kind} aria-pressed={project.background===kind} onClick={()=>edit(old=>({...old,background:kind}))}><span className="studio-background-thumb"><StudioBackgroundArt kind={kind}/></span>{BACKGROUND_LABELS[kind]}</button>)}</fieldset>
        <section className="studio-characters" aria-label="Mis personajes"><h4>Mis personajes <small>{project.actors.length} / {MAX_ACTORS}</small></h4><div className="studio-actor-tabs">{project.actors.map(item=><button key={item.id} className={runner.running.includes(item.id)?'acting':''} aria-label={`Elegir a ${item.name}`} aria-pressed={actor.id===item.id} onClick={()=>selectActor(item.id)}><StudioCharacterArt character={item.character} size={48}/><span>{item.name}</span>{runner.running.includes(item.id)&&<small>En acción</small>}</button>)}</div><div className="studio-add-actors">{CHARACTERS.map(character=><button key={character} disabled={playing||project.actors.length>=MAX_ACTORS} onClick={()=>addActor(character)} aria-label={`Añadir personaje ${CHARACTER_LABELS[character]}`}><Icon name="plus" size={16}/><StudioCharacterArt character={character} size={32}/>{CHARACTER_LABELS[character]}</button>)}</div></section>
        {!playing&&<div className="studio-actor-settings"><label className="studio-field">Nombre del personaje<input maxLength={16} value={actor.name} onChange={e=>changeActor(old=>({...old,name:e.target.value}))}/></label><div className="studio-position-tools"><span>Colocar a {actor.name}</span><div>{(['left','up','down','right'] as const).map(kind=><button key={kind} aria-label={`Colocar ${kind==='left'?'a la izquierda':kind==='right'?'a la derecha':kind==='up'?'más arriba':'más abajo'}`} onClick={()=>position(actor.id,actor.x+(kind==='left'?-3:kind==='right'?3:0),actor.y+(kind==='up'?-3:kind==='down'?3:0))}><StudioActionArt kind={kind} size={23}/></button>)}</div></div><button className="btn btn-ghost studio-remove-actor" disabled={project.actors.length<2} onClick={removeActor}><Icon name="trash" size={20}/> Quitar personaje</button></div>}
        <details className="studio-project-options"><summary>Mis proyectos</summary><p>Guarda tus cambios antes de abrir otra historia. Cada perfil conserva una historia.</p><div><button className="btn btn-ghost" disabled={!saved} onClick={()=>{const next=sanitizeStudio(os.profile.studio);if(next)replace(next,'Abrimos tu última historia guardada.',false);}}>Abrir mi historia guardada</button><button className="btn btn-sky" onClick={()=>replace(defaultStudio(),'Este es el ejemplo. Puedes cambiar todo lo que quieras.')}>Abrir ejemplo</button><button className="btn btn-ghost" onClick={()=>replace(emptyStudio(),'Una historia nueva. Elige tu primer bloque.')}>Historia nueva</button></div></details>
      </section>
      <section className="studio-code-column" aria-label="Bloques del personaje elegido"><header className="studio-selected-heading"><StudioCharacterArt character={actor.character} size={48}/><div><small>Estoy programando a</small><h4>{actor.name}</h4></div></header><div className="studio-event-tabs" role="group" aria-label="Cuándo empieza el programa"><button aria-pressed={event==='flag'} onClick={()=>setEvent('flag')}><StudioActionArt kind="flag" size={23}/> Al presionar bandera</button><button aria-pressed={event==='tap'} onClick={()=>setEvent('tap')}><StudioActionArt kind="tap" size={23}/> Al tocar personaje</button></div><p className="studio-small">{event==='flag'?'La bandera inicia a todos los personajes al mismo tiempo.':'Este programa empieza cuando tocas a este personaje en Jugar.'}</p>{playing&&<p className="studio-edit-notice">Estás en Jugar. Pulsa <strong>Editar</strong> para cambiar los bloques.</p>}<StudioEditor key={`${actor.id}-${event}`} actor={actor} event={event} change={scripts} disabled={playing} active={runner.active[actor.id]?.event===event?runner.active[actor.id]:undefined}/></section>
    </div>
  </div>;
}
