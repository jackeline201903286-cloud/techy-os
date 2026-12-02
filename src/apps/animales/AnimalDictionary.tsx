import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { addFile, folderName, isInside } from '../../core/files';
import { speak, stopSpeaking } from '../../core/speech';
import { Icon } from '../../os/Icon';
import { useOs } from '../../os/osContext';
import { AnimalArt } from './AnimalArt';
import { ANIMALS, ANIMAL_DIETS, ANIMAL_GROUPS, animalFichaText, searchAnimals, type AnimalDiet, type AnimalEntry, type AnimalGroup } from './model';
import './animales.css';

const INTRO = 'Un buscador encuentra información a partir de las palabras que escribes. Un diccionario reúne fichas para conocer mejor un tema. Aquí puedes buscar un animal, mirar su dibujo y descubrir cómo vive. También puedes escuchar y guardar su ficha.';
const upperFirst = (word: string) => word.charAt(0).toLocaleUpperCase('es') + word.slice(1);
const fileIdFor = (animal: AnimalEntry) => `animal-ficha-${animal.id}`;

function spokenEntry(animal: AnimalEntry) {
  return `${animal.name}. ${animal.summary} Grupo: ${animal.group}. ${animal.vertebrate ? 'Es vertebrado: tiene columna vertebral.' : 'Es invertebrado: no tiene columna vertebral.'} Alimentación: ${animal.diet}. ${animal.dietDetail} Dónde vive: ${animal.habitat} Dos curiosidades. ${animal.curiosities.join(' ')}`;
}

/** A free reference book: reading, listening and saving never award Bytes. */
export default function AnimalDictionary({ initialQuery = '', initialAnimalId }: { initialQuery?: string; initialAnimalId?: string }) {
  const os = useOs();
  const searchId = useId();
  const [query, setQuery] = useState(initialQuery);
  const [group, setGroup] = useState<AnimalGroup | 'all'>('all');
  const [diet, setDiet] = useState<AnimalDiet | 'all'>('all');
  const [bones, setBones] = useState<'all' | 'yes' | 'no'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(() => ANIMALS.some(a => a.id === initialAnimalId) ? initialAnimalId! : null);
  const [notice, setNotice] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const cardRefs = useRef(new Map<string, HTMLButtonElement>());
  const lastOpened = useRef<string | null>(initialAnimalId ?? null);
  const listScroll = useRef(0);
  const pendingDownloads = useRef(new Set<string>());
  const selected = ANIMALS.find(animal => animal.id === selectedId);
  const matches = useMemo(() => searchAnimals(query, { group, diet, vertebrate: bones === 'all' ? undefined : bones === 'yes' }), [query, group, diet, bones]);
  const hasFilters = !!query.trim() || group !== 'all' || diet !== 'all' || bones !== 'all';
  const storedFile = selected ? os.profile.files.find(file => file.id === fileIdFor(selected)) : undefined;
  const isSaved = !!storedFile && !isInside(os.profile.files, storedFile.id, 'trash');
  const related = selected ? ANIMALS.filter(animal => animal.id !== selected.id && animal.group === selected.group).slice(0, 3) : [];

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    if (selectedId) {
      const scroller = rootRef.current?.closest('.app-scroll');
      if (scroller) scroller.scrollTop = 0;
      detailHeading.current?.focus({ preventScroll: true });
    }
    else if (lastOpened.current) {
      const scroller = rootRef.current?.closest('.app-scroll');
      if (scroller) scroller.scrollTop = listScroll.current;
      (cardRefs.current.get(lastOpened.current) ?? searchInput.current)?.focus({ preventScroll: true });
    }
  }, [selectedId]);
  useEffect(() => {
    for (const id of pendingDownloads.current) {
      if (os.profile.files.some(file => file.id === id)) pendingDownloads.current.delete(id);
    }
  }, [os.profile.files]);

  function openAnimal(animal: AnimalEntry) {
    stopSpeaking();
    if (!selected) {
      listScroll.current = rootRef.current?.closest('.app-scroll')?.scrollTop ?? 0;
      lastOpened.current = animal.id;
    }
    setNotice('');
    setSelectedId(animal.id);
  }
  function backToResults() {
    stopSpeaking();
    setSelectedId(null);
    setNotice('');
  }
  function clearFilters() {
    setQuery(''); setGroup('all'); setDiet('all'); setBones('all');
    searchInput.current?.focus();
  }
  function download(animal: AnimalEntry) {
    const id = fileIdFor(animal);
    if (pendingDownloads.current.has(id)) return;
    const existing = os.profile.files.find(file => file.id === id);
    if (existing && !isInside(os.profile.files, id, 'trash')) {
      setNotice(`La ficha ya está guardada en ${folderName(os.profile.files, existing.parent)}.`);
      return;
    }
    const name = `Ficha - ${animal.name}`;
    const content = { type: 'text' as const, text: animalFichaText(animal) };
    const now = new Date().toISOString();
    const candidate = addFile(os.profile.files, 'downloads', name, content, id, now);
    if (!candidate.ok) { setNotice('No se pudo guardar la ficha. Intenta de nuevo.'); return; }
    pendingDownloads.current.add(id);
    os.update(profile => {
      const found = profile.files.find(file => file.id === id);
      if (found) {
        if (!isInside(profile.files, id, 'trash')) return profile;
        // Downloading a trashed reference restores the same file, without duplicating its ID.
        return { ...profile, files: profile.files.map(file => file.id === id ? { id, name: file.name, parent: 'downloads', content: file.content, created: file.created } : file) };
      }
      const next = addFile(profile.files, 'downloads', name, content, id, now);
      return next.ok ? { ...profile, files: next.files } : profile;
    });
    setNotice('Ficha guardada en Descargas. Puedes abrirla en Archivos o practicar cómo subirla.');
  }

  return <div className="animal-dictionary" ref={rootRef}>
    {selected ? <article className="animal-detail" data-animal-detail={selected.id}>
      <div className="animal-detail-topbar"><button type="button" className="btn btn-ghost" data-animal-back onClick={backToResults}><Icon name="back" size={21} /> Volver al diccionario</button><span className="animal-eyebrow">FICHA DE ANIMAL</span></div>
      <div className="animal-detail-hero">
        <figure className="animal-portrait"><AnimalArt animal={selected} size={280} /><figcaption>Ilustración simplificada</figcaption></figure>
        <div className="animal-detail-intro"><span className="animal-tag">{upperFirst(selected.group)}</span><h3 tabIndex={-1} ref={detailHeading}>{selected.name}</h3><p className="animal-scientific"><span>Nombre científico</span> <i lang="la">{selected.scientificName}</i></p><p className="animal-summary">{selected.summary}</p>
          <div className="animal-actions"><button type="button" className="btn btn-sky" onClick={() => speak(spokenEntry(selected), { force: true })}><Icon name="speaker" size={21} /> Escuchar ficha</button><button type="button" className="btn btn-ghost" onClick={stopSpeaking}><Icon name="stop" size={19} /> Detener voz</button></div>
        </div>
      </div>
      <div className="animal-facts">
        <section><span className="animal-fact-number" aria-hidden="true">01</span><h4>¿Cómo es su cuerpo?</h4><strong>{selected.vertebrate ? 'Vertebrado' : 'Invertebrado'}</strong><p>{selected.vertebrate ? 'Tiene columna vertebral.' : 'No tiene columna vertebral.'}</p><span className="animal-fact-foot">Grupo: {selected.group}</span></section>
        <section><span className="animal-fact-number" aria-hidden="true">02</span><h4>¿Qué come?</h4><strong>{upperFirst(selected.diet)}</strong><p>{selected.dietDetail}</p></section>
        <section><span className="animal-fact-number" aria-hidden="true">03</span><h4>¿Dónde vive?</h4><p>{selected.habitat}</p></section>
      </div>
      <section className="animal-curiosities"><div><span className="animal-eyebrow">OBSERVA Y DESCUBRE</span><h4>Dos cosas para recordar</h4></div><ol>{selected.curiosities.map(fact => <li key={fact}>{fact}</li>)}</ol></section>
      <section className="animal-download-panel" aria-label="Guardar esta ficha"><div><h4>Mi colección de animales</h4><p>Guarda esta ficha de texto en tu computadora virtual. El archivo termina en <strong>.txt</strong>.</p></div><div className="animal-actions"><button type="button" className={`btn ${isSaved ? 'btn-ghost' : 'btn-leaf'}`} data-animal-download disabled={isSaved} onClick={() => download(selected)}><Icon name={isSaved ? 'check' : 'download'} size={21} /> {isSaved ? 'Ficha guardada' : 'Descargar ficha .txt'}</button>{isSaved && storedFile && <button type="button" className="btn btn-sky" data-animal-open-file onClick={() => os.openApp('dateien', { folder: storedFile.parent })}>Ver en {folderName(os.profile.files, storedFile.parent)} <Icon name="next" size={20} /></button>}</div><p className="animal-notice" role="status">{notice}</p></section>
      {related.length > 0 && <section className="animal-related"><h4>Más {selected.group} para conocer</h4><div>{related.map(animal => <button type="button" className="animal-related-card" key={animal.id} onClick={() => openAnimal(animal)}><AnimalArt id={animal.id} size={70} /><span>{animal.name}</span><Icon name="next" size={19} /></button>)}</div></section>}
      <details className="animal-sources"><summary>De dónde viene la información</summary><p>Textos adaptados para aprender. Puedes consultar estas fuentes científicas con una persona adulta.</p><ul>{selected.sources.map(source => <li key={source.url}>{os.kiosk ? <span>{source.institution} — {source.title}</span> : <a href={source.url} target="_blank" rel="noreferrer">{source.institution} — {source.title}<span className="animal-external-label"> (abre otra pestaña)</span></a>}</li>)}</ul></details>
    </article> : <>
      <header className="animal-dictionary-header"><div><span className="animal-eyebrow">EXPLORA CON TECHY</span><h3>Diccionario de animales</h3><p>Un mundo para mirar, escuchar y descubrir.</p><span className="animal-entry-count">{ANIMALS.length} fichas ilustradas</span></div><AnimalArt id="capibara" size={150} /></header>
      <details className="animal-search-help"><summary><Icon name="info" size={20} /> ¿Qué hacen un buscador y un diccionario?</summary><p>{INTRO}</p><button type="button" className="btn btn-ghost" onClick={() => speak(INTRO, { force: true })}><Icon name="speaker" size={20} /> Escuchar explicación</button><button type="button" className="btn btn-ghost" onClick={stopSpeaking}><Icon name="stop" size={18} /> Detener voz</button></details>
      <form className="animal-search-form" onSubmit={event => { event.preventDefault(); resultsHeading.current?.focus(); }}><label htmlFor={searchId}>Buscar animales</label><div className="animal-search-input-wrap"><Icon name="search" size={22} /><input id={searchId} ref={searchInput} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Por ejemplo: capibara, bosque o aves" autoComplete="off" maxLength={120} /><button type="submit" className="btn btn-sky">Buscar</button></div><p>Escribe un nombre, su alimento o el lugar donde vive. Las fichas cambian mientras escribes.</p></form>
      <div className="animal-filters"><label>Grupo<select value={group} onChange={event => setGroup(event.target.value as AnimalGroup | 'all')}><option value="all">Todos los grupos</option>{ANIMAL_GROUPS.map(value => <option value={value} key={value}>{upperFirst(value)}</option>)}</select></label><label>Alimentación<select value={diet} onChange={event => setDiet(event.target.value as AnimalDiet | 'all')}><option value="all">Todos los alimentos</option>{ANIMAL_DIETS.map(value => <option value={value} key={value}>{upperFirst(value)}</option>)}</select></label><label>Columna vertebral<select value={bones} onChange={event => setBones(event.target.value as typeof bones)}><option value="all">Todos los animales</option><option value="yes">Vertebrados</option><option value="no">Invertebrados</option></select></label></div>
      <div className="animal-results-heading"><h4 ref={resultsHeading} tabIndex={-1} aria-live="polite">{matches.length} {matches.length === 1 ? 'ficha para descubrir' : 'fichas para descubrir'}</h4>{hasFilters && <button type="button" className="btn btn-ghost" onClick={clearFilters}>Limpiar búsqueda y filtros</button>}</div>
      {matches.length > 0 ? <div className="animal-card-grid">{matches.map(animal => <button type="button" className="animal-card" key={animal.id} data-animal-card={animal.id} ref={element => { if (element) cardRefs.current.set(animal.id, element); else cardRefs.current.delete(animal.id); }} onClick={() => openAnimal(animal)} aria-label={`Abrir ficha: ${animal.name}`}><AnimalArt animal={animal} size={150} /><span className="animal-card-group">{upperFirst(animal.group)}</span><strong>{animal.name}</strong><span className="animal-card-diet">{upperFirst(animal.diet)}</span><span className="animal-card-open">Conocer más <Icon name="next" size={18} /></span></button>)}</div> : <div className="animal-empty" role="status"><Icon name="search" size={44} /><h4>No encontramos una ficha con esa combinación</h4><p>Prueba una palabra más corta o cambia los filtros. El diccionario tiene {ANIMALS.length} animales para explorar.</p><button type="button" className="btn btn-leaf" onClick={clearFilters}>Ver todos los animales</button></div>}
      <p className="animal-library-note">Puedes volver a las fichas cuantas veces quieras. Elige un dibujo para comenzar.</p>
    </>}
  </div>;
}
