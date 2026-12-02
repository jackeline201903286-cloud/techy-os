import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { addFile, FS_ERROR_TEXT } from '../../core/files';
import { newPictureId, savePicture } from '../../core/pictures';
import { newId } from '../../core/storage';
import { useLatest } from '../../core/hooks';
import { useOs } from '../../os/osContext';
import { LearningIcon } from '../../os/TechyArt';
import { useSavedProject } from '../shared/useSavedProject';
import { defaultPixelArt, floodPixel, paintLine, PIXEL_COLORS, PIXEL_SIZES, sanitizePixelArt, techyPixels, type PixelProject, type PixelSize } from './model';
import './pixelart.css';

type Tool = 'pencil' | 'eraser' | 'fill';
export default function PixelArtApp() {
  const os = useOs();
  const profile = useLatest(os.profile);
  const [project, setProject] = useState(() => sanitizePixelArt(os.profile.pixelArt) ?? defaultPixelArt());
  const live = useRef(project);
  useLayoutEffect(() => { live.current = project; }, [project]);
  const [color, setColor] = useState('#233f78'), [tool, setTool] = useState<Tool>('pencil');
  const [cursor, setCursor] = useState(0), [history, setHistory] = useState({ undo: 0, redo: 0 });
  const [pending, setPending] = useState<PixelSize | 'techy' | null>(null), [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('Tu dibujo se guarda automáticamente en este perfil.');
  const past = useRef<PixelProject[]>([]), future = useRef<PixelProject[]>([]);
  const drawing = useRef<{ pointer: number; from: number; before: PixelProject } | null>(null);
  const board = useRef<SVGSVGElement>(null), busy = useRef(false);
  useSavedProject('pixelArt', project);
  const put = (p: PixelProject) => { live.current = p; setProject(p); };
  const checkpoint = (before: PixelProject) => {
    past.current = [...past.current.slice(-29), before]; future.current = [];
    setHistory({ undo: past.current.length, redo: 0 });
  };
  const edit = (next: PixelProject) => { if (next !== live.current) { checkpoint(live.current); put(next); } };
  const ink = tool === 'eraser' ? '#ffffff' : color;
  const indexAt = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height || e.clientX < r.left || e.clientY < r.top || e.clientX >= r.right || e.clientY >= r.bottom) return -1;
    return Math.floor((e.clientY - r.top) / r.height * project.size) * project.size + Math.floor((e.clientX - r.left) / r.width * project.size);
  };
  const start = (e: PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 || drawing.current) return;
    e.preventDefault(); const i = indexAt(e); if (i < 0) return;
    setCursor(i); e.currentTarget.focus();
    if (tool === 'fill') { edit(floodPixel(live.current, i, ink)); return; }
    drawing.current = { pointer: e.pointerId, from: i, before: live.current };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    put(paintLine(live.current, i, i, ink));
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const d = drawing.current; if (!d || d.pointer !== e.pointerId) return;
    const i = indexAt(e); if (i < 0) return;
    put(paintLine(live.current, d.from, i, ink)); d.from = i; setCursor(i);
  };
  const end = () => {
    const d = drawing.current; drawing.current = null;
    if (d && d.before !== live.current) checkpoint(d.before);
  };
  // Undo changes artwork, while the current title and grid preference stay in place.
  const undo = () => {
    end(); const p = past.current.pop(); if (!p) return;
    future.current.push(live.current); put({ ...live.current, size: p.size, pixels: p.pixels }); setCursor(0); setHistory({ undo: past.current.length, redo: future.current.length });
  };
  const redo = () => {
    const p = future.current.pop(); if (!p) return;
    past.current.push(live.current); put({ ...live.current, size: p.size, pixels: p.pixels }); setCursor(0); setHistory({ undo: past.current.length, redo: future.current.length });
  };
  const key = (e: KeyboardEvent<SVGSVGElement>) => {
    const x = cursor % project.size, y = Math.floor(cursor / project.size);
    const next: Record<string, number> = { ArrowLeft: y * project.size + Math.max(0, x - 1), ArrowRight: y * project.size + Math.min(project.size - 1, x + 1), ArrowUp: Math.max(0, y - 1) * project.size + x, ArrowDown: Math.min(project.size - 1, y + 1) * project.size + x };
    if (e.key in next) { e.preventDefault(); setCursor(next[e.key]); }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); edit(tool === 'fill' ? floodPixel(live.current, cursor, ink) : paintLine(live.current, cursor, cursor, ink)); }
  };
  const png = async (): Promise<Blob> => {
    const p = live.current, canvas = document.createElement('canvas'); canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('No hay lienzo disponible.');
    const scale = 512 / p.size;
    p.pixels.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i % p.size * scale, Math.floor(i / p.size) * scale, Math.ceil(scale), Math.ceil(scale)); });
    return new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('No se pudo crear la imagen.')), 'image/png'));
  };
  const exportImage = async (download: boolean) => {
    if (busy.current) return; busy.current = true; setSaving(true);
    try {
      const blob = await png();
      if (download) {
        const url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = `${live.current.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'pixelart'}.png`;
        document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 2000);
        setMessage('Se preparó tu imagen PNG, sin cuadrícula.');
      } else {
        const id = newPictureId(), durable = await savePicture(id, blob);
        const fileId = newId(), now = new Date().toISOString(), name = live.current.name.trim() || 'Mi dibujo de píxeles';
        const check = addFile(profile.current.files, 'bilder', name, { type: 'gemalt', picture: id }, fileId, now);
        if (!check.ok) { setMessage(FS_ERROR_TEXT[check.error]); return; }
        os.update(p => {
          const result = addFile(p.files, 'bilder', name, { type: 'gemalt', picture: id }, fileId, now);
          return result.ok ? { ...p, files: result.files } : p;
        });
        setMessage(durable ? '¡Guardado en Mis archivos → Imágenes!' : 'Imagen guardada por esta sesión. Descarga el PNG para conservarla.');
      }
    } catch { setMessage('No se pudo crear el PNG. Tu dibujo editable sigue guardado en este perfil.'); }
    finally { busy.current = false; setSaving(false); }
  };
  return <div className="pixel-app app-scroll">
    <header className="pixel-heading"><LearningIcon kind="pixel" size={64} /><div><h2>Mi taller de píxeles</h2><p>Un píxel es un cuadrito de color. Juntos pueden formar un dibujo.</p></div></header>
    <div className="pixel-top"><label>Nombre <input aria-label="Nombre del dibujo" maxLength={40} value={project.name} onChange={e => put({ ...live.current, name: e.target.value })} /></label><span className="pixel-save">Guardado automático</span></div>
    <div className="pixel-workspace">
      <aside className="pixel-tools" aria-label="Herramientas de píxeles">
        <h3>1. Elige un color</h3><div className="pixel-palette">{PIXEL_COLORS.map(c => <button key={c} className={color === c && tool !== 'eraser' ? 'selected' : ''} style={{ background: c }} aria-label={`Color ${c}`} aria-pressed={color === c && tool !== 'eraser'} onClick={() => { setColor(c); if (tool === 'eraser') setTool('pencil'); }} />)}</div>
        <h3>2. Dibuja</h3><div className="pixel-tool-list">{([['pencil', 'Lápiz'], ['eraser', 'Borrador'], ['fill', 'Rellenar']] as const).map(([id, label]) => <button key={id} className={`btn ${tool === id ? 'btn-sky' : 'btn-ghost'}`} aria-pressed={tool === id} onClick={() => setTool(id)}>{label}</button>)}</div>
        <label className="pixel-grid-toggle"><input type="checkbox" checked={project.grid} onChange={e => put({ ...live.current, grid: e.target.checked })} /> Mostrar cuadrícula</label>
        <div className="pixel-tool-list"><button className="btn btn-ghost" disabled={!history.undo} onClick={undo}>Deshacer</button><button className="btn btn-ghost" disabled={!history.redo} onClick={redo}>Rehacer</button></div>
        <details><summary>Más opciones</summary><p>Nuevo dibujo:</p><div className="pixel-tool-list">{PIXEL_SIZES.map(n => <button key={n} className="btn btn-ghost" onClick={() => setPending(n)}>{n} × {n}</button>)}</div><button className="btn btn-ghost" onClick={() => setPending('techy')}>Modelo de Techy</button></details>
      </aside>
      <div className="pixel-board-wrap"><svg ref={board} className="pixel-board" viewBox={`0 0 ${project.size} ${project.size}`} tabIndex={0} role="grid" aria-label={`Dibujo de ${project.size} por ${project.size}. Flechas para moverte; espacio para pintar.`} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onKeyDown={key}>
        {project.pixels.map((c, i) => <rect key={i} data-pixel={i} x={i % project.size} y={Math.floor(i / project.size)} width="1" height="1" fill={c} />)}
        {project.grid && <path className="pixel-grid-lines" d={Array.from({ length: project.size - 1 }, (_, i) => `M${i + 1} 0V${project.size}M0 ${i + 1}H${project.size}`).join('')} fill="none" stroke="#728099" strokeOpacity=".35" strokeWidth=".035" pointerEvents="none" />}
        <rect className="pixel-cursor" x={cursor % project.size + .06} y={Math.floor(cursor / project.size) + .06} width=".88" height=".88" stroke="#233f78" fill="none" strokeWidth=".09" strokeDasharray=".16 .1" pointerEvents="none" />
      </svg><p>Mantén presionado el botón izquierdo y arrastra para pintar.</p></div>
    </div>
    {pending !== null && <div className="pixel-confirm" role="alert"><p>¿Empezar {pending === 'techy' ? 'el modelo de Techy' : `un dibujo de ${pending} × ${pending}`}? Puedes recuperar el anterior con Deshacer.</p><button className="btn btn-sky" onClick={() => { edit(pending === 'techy' ? techyPixels() : defaultPixelArt(pending)); setCursor(0); setPending(null); }}>Empezar</button><button className="btn btn-ghost" onClick={() => setPending(null)}>Seguir dibujando</button></div>}
    <footer className="pixel-footer"><button className="btn btn-leaf" disabled={saving} onClick={() => void exportImage(false)}>Guardar imagen</button><button className="btn btn-ghost" disabled={saving} onClick={() => void exportImage(true)}>Descargar PNG</button><p role="status">{message}</p></footer>
  </div>;
}
