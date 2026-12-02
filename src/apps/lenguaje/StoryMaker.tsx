import { useState } from 'react';
import { useOs } from '../../os/osContext';
import { Icon } from '../../os/Icon';
import { speak } from '../../core/speech';
import { useSavedProject } from '../shared/useSavedProject';
import { defaultStory, sanitizeStory, placeStoryCard, storyLines, STORY_CARDS, STORY_ROLES, STORY_ROLE_LABELS, type StoryProject } from './model';
import { StoryCardArt, StoryPanelArt } from './LanguageArt';
import './lenguaje.css';

const format = 'application/x-techy-story';
const stepNames = ['El personaje', 'El lugar', 'La aventura', 'El final'];

export default function StoryMaker() {
  const os = useOs();
  const [project, setProject] = useState<StoryProject>(() => sanitizeStory(os.profile.story) ?? defaultStory());
  const [role, setRole] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState('Elige quién empieza la aventura.');
  const [reading, setReading] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  useSavedProject('story', project);
  const lines = storyLines(project);
  const filled = lines.filter(Boolean).length;
  const complete = filled === STORY_ROLES.length;
  const dirty = JSON.stringify(os.profile.story) !== JSON.stringify(project);

  function place(id: string, index: number) {
    const next = placeStoryCard(project, id, index);
    if (!next) {
      setMessage('Esta tarjeta va en otra viñeta. Mira la pregunta que aparece arriba.');
      return;
    }
    setProject(next);
    setSelected(null);
    setMessage('¡Tu historia crece! Puedes cambiar las tarjetas cuando quieras.');
    const nextEmpty = next.panels.findIndex(card => !card);
    if (nextEmpty !== -1) setRole(nextEmpty);
  }
  function save() {
    os.update(p => ({ ...p, story: project }));
    setMessage('Historia guardada en tu perfil. Puedes seguir otro día.');
    os.toast({ title: 'Historia guardada', text: 'La encontrarás aquí cuando vuelvas.' });
  }
  function startNew() {
    setProject(defaultStory()); setRole(0); setSelected(null); setReading(false); setConfirmNew(false);
    setMessage('Un libro nuevo. Elige quién empieza la aventura.');
  }

  return <section className={`language-story-maker story-paper-${project.paper}`} aria-label="Creador de historias">
    <header className="language-story-heading">
      <span className="language-kicker">MI LIBRO DE HISTORIAS</span>
      <h3>{reading ? project.title || 'Mi historia' : 'Crea tu historia'}</h3>
      <p>{reading ? 'Una aventura inventada por ti.' : 'Elige un personaje, un lugar, una aventura y un final.'}</p>
    </header>
    <div className="language-story-tools">
      <label>Título de mi libro<input className="techy-input" maxLength={40} value={project.title} onChange={event => setProject({ ...project, title: event.target.value })} /></label>
      <div className="language-paper-choices" role="group" aria-label="Color del papel">
        {(['cream', 'mint', 'pink'] as const).map((paper, i) => <button key={paper} className={`story-paper-swatch story-paper-${paper}`} aria-label={`Papel ${['crema', 'verde', 'rosa'][i]}`} aria-pressed={project.paper === paper} onClick={() => setProject({ ...project, paper })} />)}
      </div>
      <button className="btn btn-leaf" onClick={save}><Icon name="check" size={21} />Guardar historia</button>
    </div>

    {reading ? <div className="language-story-readbook" aria-label="Mi libro para leer">
      {STORY_ROLES.map((current, index) => <article className="language-story-readpage" key={current}>
        <span className="language-readpage-number">{index + 1}</span>
        <StoryPanelArt project={project} step={index} />
        <p>{lines[index]}</p>
      </article>)}
    </div> : <>
      <div className="language-story-tabs" role="group" aria-label="Partes de la historia">
        {STORY_ROLES.map((current, index) => <button key={current} aria-pressed={role === index} onClick={() => { setRole(index); setSelected(null); }}>
          <span className="language-step-dot">{project.panels[index] ? <Icon name="check" size={16} /> : index + 1}</span>{stepNames[index]}
        </button>)}
      </div>
      <div className="language-story-workspace">
        <div className="language-story-panels" aria-label="Las cuatro viñetas de mi historia">
          {STORY_ROLES.map((current, index) => {
            const card = STORY_CARDS.find(item => item.id === project.panels[index]);
            const ready = selected !== null && STORY_CARDS.some(item => item.id === selected && item.role === current);
            return <div key={current} className={`language-story-panel${role === index ? ' active' : ''}${ready ? ' drop-ready' : ''}${card ? ' has-card' : ''}`}
              onDragOver={event => { if (event.dataTransfer.types.includes(format)) { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; } }}
              onDrop={event => { event.preventDefault(); place(event.dataTransfer.getData(format), index); }}>
              <button className="language-panel-main" aria-label={`Viñeta ${index + 1}: ${STORY_ROLE_LABELS[current]}`} aria-pressed={role === index}
                onClick={() => { if (selected) place(selected, index); else setRole(index); }}>
                <span className="language-panel-label"><span className="language-panel-number">{index + 1}</span><strong>{STORY_ROLE_LABELS[current]}</strong></span>
                {card ? <><StoryPanelArt project={project} step={index} /><span className="language-panel-line">{card.line}</span></> : <span className="language-panel-empty"><Icon name={ready ? 'check' : 'plus'} size={32} /><strong>{ready ? 'Coloca aquí tu tarjeta' : stepNames[index]}</strong><span>{ready ? 'Suelta o haz clic aquí' : 'Arrastra una tarjeta aquí'}</span></span>}
              </button>
              {card && <button className="language-panel-remove" aria-label={`Quitar tarjeta de la viñeta ${index + 1}`} onClick={() => {
                const panels = [...project.panels] as StoryProject['panels']; panels[index] = null;
                setProject({ ...project, panels }); setRole(index); setSelected(null);
                setMessage('Puedes elegir otra tarjeta para esta viñeta.');
              }}><Icon name="trash" size={17} /></button>}
            </div>;
          })}
        </div>
        <aside className="language-story-palette" aria-label={`Tarjetas: ${STORY_ROLE_LABELS[STORY_ROLES[role]]}`}>
          <h4>{STORY_ROLE_LABELS[STORY_ROLES[role]]}</h4>
          <p>Arrastra una tarjeta a la viñeta {role + 1}. También puedes elegirla y después tocar la viñeta.</p>
          <div className="language-story-bank">
            {STORY_CARDS.filter(card => card.role === STORY_ROLES[role]).map(card => <button className={`language-story-card${selected === card.id ? ' selected' : ''}`}
              key={card.id} draggable aria-pressed={selected === card.id}
              onClick={() => { setSelected(card.id); setMessage(`Elegiste ${card.label}. Ahora toca la viñeta ${role + 1}.`); }}
              onDragStart={event => { setSelected(card.id); event.dataTransfer.setData(format, card.id); event.dataTransfer.effectAllowed = 'copy'; }}
              onDragEnd={() => setSelected(null)}>
              <span className="language-card-art"><StoryCardArt id={card.id} size={76} /></span><span>{card.label}</span>
            </button>)}
          </div>
        </aside>
      </div>
    </>}

    <div className="language-story-bottom">
      <span className="language-story-completion">{filled} de 4 viñetas listas</span>
      <div className="language-reading-buttons">
        <button className="btn btn-sky" disabled={!complete} onClick={() => speak(`${project.title}. ${lines.join(' ')}`, { force: true })}><Icon name="speaker" size={22} />Escuchar mi historia</button>
        <button className="btn btn-leaf" disabled={!complete && !reading} onClick={() => setReading(value => !value)}>{reading ? 'Volver a crear' : 'Leer mi libro'}</button>
      </div>
    </div>
    <p className="language-save-state" role="status">{message}</p>
    <div className="language-story-savebar"><span><Icon name="check" size={17} />{dirty ? 'Guardando tu historia…' : 'Guardada automáticamente en este perfil'}</span><button className="btn btn-ghost" onClick={() => setConfirmNew(true)}>Nueva historia</button></div>
    {confirmNew && <div className="language-story-new" role="group" aria-label="Empezar otro libro"><p>Este perfil guarda un libro. ¿Quieres reemplazarlo por una historia nueva?</p><div className="language-reading-buttons"><button className="btn btn-ghost" onClick={() => setConfirmNew(false)}>Conservar mi libro</button><button className="btn btn-sky" onClick={startNew}>Crear libro vacío</button></div></div>}
    <small>También puedes usar Tab y Enter para elegir una tarjeta y colocarla. Tu libro se guarda al cambiarlo y al cerrar la ventana.</small>
  </section>;
}
