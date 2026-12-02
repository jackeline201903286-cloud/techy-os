import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useOs, useWindow } from '../../os/osContext';
import { LearningIcon } from '../../os/TechyArt';
import { useLatest } from '../../core/hooks';
import { useSavedProject } from '../shared/useSavedProject';
import { createMusicAudio } from './audio';
import { MusicArt } from './MusicArt';
import { defaultMusic, NOTE_KEYS, NOTE_NAMES, sampleMusic, sanitizeMusic, setBeat, TRACK_NAMES, type MusicProject } from './model';
import './musica.css';

export default function MusicaApp() {
  const os = useOs(), win = useWindow();
  const [project, setProject] = useState(() => sanitizeMusic(os.profile.music) ?? defaultMusic());
  const live = useRef(project);
  useLayoutEffect(() => { live.current = project; }, [project]);
  const [running, setRunning] = useState(false), [step, setStep] = useState(-1);
  const [recording, setRecording] = useState(false), [playing, setPlaying] = useState(false);
  const [pressed, setPressed] = useState<number[]>([]), [message, setMessage] = useState('Toca las teclas o dibuja un ritmo. Tu creación se guarda en este perfil.');
  const engine = useRef<ReturnType<typeof createMusicAudio> | null>(null);
  const keys = useRef(new Map<string, { index: number; stop: () => void }>());
  const drawing = useRef<{ pointer: number; value: boolean } | null>(null);
  const playback = useRef<number[]>([]), recordingRef = useRef(recording);
  useLayoutEffect(() => { recordingRef.current = recording; }, [recording]);
  const put = (p: MusicProject) => { live.current = p; setProject(p); };
  useSavedProject('music', project);
  const audio = () => {
    engine.current ??= createMusicAudio();
    engine.current.configure(os.profile.settings.sound, os.profile.settings.volume);
    return engine.current;
  };
  const recordNote = (index: number) => {
    if (!recordingRef.current) return;
    if (live.current.melody.length < 32) put({ ...live.current, melody: [...live.current.melody, index] });
    if (live.current.melody.length >= 32) { recordingRef.current = false; setRecording(false); setMessage('Guardaste 32 notas. Puedes escucharlas o crear otra melodía.'); }
  };
  const release = (id: string) => {
    keys.current.get(id)?.stop(); keys.current.delete(id);
    setPressed([...new Set([...keys.current.values()].map(x => x.index))]);
  };
  const press = (index: number, id: string) => {
    if (keys.current.has(id)) return;
    const stop = audio().note(index, live.current.instrument);
    keys.current.set(id, { index, stop }); setPressed([...new Set([...keys.current.values()].map(x => x.index))]);
    recordNote(index);
  };
  const stopMelody = () => { for (const t of playback.current) window.clearTimeout(t); playback.current = []; setPlaying(false); engine.current?.stopAll(); keys.current.clear(); setPressed([]); };
  const stopEverything = () => { stopMelody(); setRunning(false); setStep(-1); setRecording(false); recordingRef.current = false; drawing.current = null; };
  const latest = useLatest({ press, release, stopEverything });
  useEffect(() => {
    engine.current?.configure(os.profile.settings.sound, os.profile.settings.volume);
    if (!os.profile.settings.sound) latest.current.stopEverything();
  }, [os.profile.settings.sound, os.profile.settings.volume, latest]);
  useEffect(() => { if (!win.focused) latest.current.stopEverything(); }, [win.focused, latest]);
  useEffect(() => {
    const hidden = () => { if (document.hidden) latest.current.stopEverything(); };
    const blur = () => latest.current.stopEverything();
    const up = (e: PointerEvent) => { drawing.current = null; latest.current.release(`pointer-${e.pointerId}`); };
    document.addEventListener('visibilitychange', hidden); window.addEventListener('blur', blur); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return () => { document.removeEventListener('visibilitychange', hidden); window.removeEventListener('blur', blur); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); for (const t of playback.current) window.clearTimeout(t); engine.current?.dispose(); engine.current = null; };
  }, [latest]);
  useEffect(() => {
    if (!win.focused) return;
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || (e.target as HTMLElement | null)?.closest?.('input,textarea,select,[contenteditable="true"]')) return;
      const index = (NOTE_KEYS as readonly string[]).indexOf(e.key.toLowerCase());
      if (index >= 0) { e.preventDefault(); latest.current.press(index, `key-${e.code || e.key.toLowerCase()}`); }
    };
    const up = (e: KeyboardEvent) => latest.current.release(`key-${e.code || e.key.toLowerCase()}`);
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [win.focused, latest]);
  useEffect(() => {
    if (!running || !win.focused || !os.profile.settings.sound) return;
    let current = 0;
    const tick = () => { setStep(current); live.current.steps.forEach((row, r) => { if (row[current]) engine.current?.drum(r); }); current = (current + 1) % 8; };
    tick(); const timer = window.setInterval(tick, 60000 / project.tempo / 2);
    return () => window.clearInterval(timer);
  }, [running, project.tempo, win.focused, os.profile.settings.sound]);
  const playMelody = () => {
    stopMelody(); setRecording(false); recordingRef.current = false;
    const a = audio(), notes = [...live.current.melody], delay = 60000 / live.current.tempo / 2;
    setPlaying(true); setRunning(false); setStep(-1);
    notes.forEach((note, i) => {
      playback.current.push(window.setTimeout(() => { setPressed([note]); const stop = a.note(note, live.current.instrument); playback.current.push(window.setTimeout(stop, delay * .85)); }, i * delay));
    });
    playback.current.push(window.setTimeout(() => { setPlaying(false); setPressed([]); playback.current = []; }, notes.length * delay));
  };
  const mark = (row: number, col: number, active: boolean) => put(setBeat(live.current, row, col, active));
  const disabled = !os.profile.settings.sound;
  return <div className="music-app app-scroll">
    <header className="music-heading"><LearningIcon kind="music" size={68} /><div><h2>Mi pequeño estudio de música</h2><p>El ritmo es un patrón de sonidos y silencios. ¡Dibújalo y escúchalo!</p></div></header>
    {disabled && <div className="music-notice">El sonido está apagado. <button className="btn btn-sky" onClick={() => os.update(p => ({ ...p, settings: { ...p.settings, sound: true } }))}>Activar sonido</button></div>}
    <section className="music-card"><div className="music-section-title"><h3>1. Toca una melodía</h3><div className="music-instruments">{(['piano', 'trumpet'] as const).map(id => <button key={id} className={`btn ${project.instrument === id ? 'btn-sky' : 'btn-ghost'}`} aria-pressed={project.instrument === id} onClick={() => { engine.current?.stopAll(); put({ ...live.current, instrument: id }); }}><MusicArt kind={id} size={34} />{id === 'piano' ? 'Piano' : 'Trompeta'}</button>)}</div></div>
      <p>Haz clic en una tecla o usa A S D F G H J K. Los instrumentos tienen sonidos sintetizados.</p>
      <div className="music-piano">{NOTE_NAMES.map((name, i) => <button key={name} data-note={i} className={`music-key ${pressed.includes(i) ? 'pressed' : ''}`} style={{ '--note-color': ['#f0afbe', '#f2bc85', '#efd47d', '#a4d6ae', '#99d3d8', '#a2bde6', '#c9b2e3', '#edb6db'][i] } as CSSProperties} aria-label={`${name}, tecla ${NOTE_KEYS[i].toUpperCase()}`} onPointerDown={e => { if (e.button !== 0) return; e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); press(i, `pointer-${e.pointerId}`); }} onPointerUp={e => release(`pointer-${e.pointerId}`)} onPointerCancel={e => release(`pointer-${e.pointerId}`)} onClick={e => { if (e.detail === 0) { audio().note(i, live.current.instrument); recordNote(i); } }}><span>{name}</span><kbd>{NOTE_KEYS[i].toUpperCase()}</kbd></button>)}</div>
      <div className="music-actions"><button className={`btn ${recording ? 'btn-rose' : 'btn-ghost'}`} aria-pressed={recording} onClick={() => { stopMelody(); setRunning(false); setStep(-1); if (!recording) { put({ ...live.current, melody: [] }); setMessage('Grabando las notas que toques, hasta 32. Cada nota tendrá un pulso al reproducir.'); } setRecording(!recording); }}>{recording ? 'Terminar grabación' : 'Grabar nueva melodía'}</button><button className="btn btn-leaf" disabled={!project.melody.length || disabled} onClick={playing ? stopMelody : playMelody}>{playing ? 'Detener melodía' : 'Escuchar mi melodía'}</button><span>{project.melody.length} / 32 notas</span></div>
      {project.melody.length > 0 && <div className="music-note-strip" aria-label="Notas guardadas">{project.melody.map((n, i) => <span key={i}>{NOTE_NAMES[n]}</span>)}</div>}
    </section>
    <section className="music-card"><div className="music-section-title"><h3>2. Dibuja tu ritmo</h3><label className="music-tempo">Velocidad <input type="range" min="60" max="160" step="5" value={project.tempo} onChange={e => put({ ...live.current, tempo: Number(e.target.value) })} />{project.tempo}</label></div><p>Marca dibujos para que suenen. Vuelve a tocarlos para borrarlos. Puedes mantener y arrastrar.</p>
      <div className="music-grid-scroll"><div className="music-beats" onPointerMove={e => { if (!drawing.current || drawing.current.pointer !== e.pointerId) return; const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-beat]'); if (el && e.currentTarget.contains(el)) { const [r, c] = el.dataset.beat!.split('-').map(Number); mark(r, c, drawing.current.value); } }}>
        <span />{Array.from({ length: 8 }, (_, i) => <span className={`music-count ${step === i ? 'current' : ''}`} key={i}>{i + 1}</span>)}
        {TRACK_NAMES.map((name, row) => <div className="music-track" key={name}><span className="music-track-name"><MusicArt kind={row} size={36} />{name}</span>{project.steps[row].map((on, col) => <button key={col} data-beat={`${row}-${col}`} className={`music-beat ${on ? 'on' : ''} ${step === col ? 'current' : ''}`} aria-label={`${name}, pulso ${col + 1}`} aria-pressed={on} onPointerDown={e => { if (e.button !== 0) return; e.preventDefault(); drawing.current = { pointer: e.pointerId, value: !on }; mark(row, col, !on); if (!on && !running) audio().drum(row); }} onPointerEnter={e => { if (drawing.current?.pointer === e.pointerId) mark(row, col, drawing.current.value); }} onClick={e => { if (e.detail === 0) { mark(row, col, !on); if (!on && !running) audio().drum(row); } }}>{on ? <MusicArt kind={row} size={36} /> : <span className="music-empty-dot" />}</button>)}</div>)}
      </div></div>
      <div className="music-actions"><button className="btn btn-leaf" disabled={disabled} onClick={() => { stopMelody(); audio(); setRunning(!running); if (running) setStep(-1); }}>{running ? 'Pausar ritmo' : 'Escuchar ritmo'}</button><button className="btn btn-ghost" onClick={() => { stopEverything(); put({ ...sampleMusic(), instrument: live.current.instrument, melody: live.current.melody, tempo: live.current.tempo }); }}>Probar un ejemplo</button><button className="btn btn-ghost" onClick={() => { stopEverything(); put({ ...live.current, steps: defaultMusic().steps }); }}>Borrar ritmo</button></div>
    </section><p className="music-status" role="status">{message}</p>
  </div>;
}
