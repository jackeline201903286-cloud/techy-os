import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AVATARS, WALLPAPERS } from '../../core/catalog';
import { formatBytes } from '../../core/bytes';
import { createDoubleClick } from '../../core/dblclick';
import { downloadText } from '../../core/download';
import { isInside, TRASH } from '../../core/files';
import { promptInstall, useInstallState } from '../../core/install';
import { picturesForExport, storeImportedPictures } from '../../core/pictures';
import type { EmojiName } from '../../core/emoji';
import {
  CURSOR_SIZES, FEATURES, MAX_BYTES, MAX_NAME, rankFor, wallpaperPicture, withAge, withAllOpen, withBytes,
  type CursorSize, type Feature, type ProfileSettings,
} from '../../core/profile';
import { useSave } from '../../core/saveContext';
import { sfx } from '../../core/sound';
import { speak, speechAvailable, spanishVoices, selectedVoiceId, selectSpanishVoice } from '../../core/speech';
import { exportSave, parseSaveFile, picturesInSave } from '../../core/storage';
import { Avatar } from '../../os/Avatar';
import { CURSOR_SKINS, cursorPreview } from '../../os/cursors';
import { Emoji } from '../../os/Emoji';
import { Fox } from '../../os/Fox';
import { Icon } from '../../os/Icon';
import { useOs, useWindow } from '../../os/osContext';
import { ParentGate } from '../../os/ParentGate';
import { TeacherRecoverySetup, TeacherRecoveryGate, hasTeacherRecovery } from '../../os/TeacherRecovery';
import { PinSetup } from '../../os/PinPad';
import { PictureWallpaper, Wallpaper } from '../../os/Wallpaper';

type Tab = 'hintergrund' | 'ton' | 'maus' | 'ich' | 'info' | 'erwachsene';

const TABS: { id: Tab; name: string; icon: EmojiName }[] = [
  { id: 'hintergrund', name: 'Fondo', icon: 'artist-palette' },
  { id: 'ton', name: 'Sonido y voz', icon: 'speaker-high-volume' },
  { id: 'maus', name: 'Mouse', icon: 'computer-mouse' },
  { id: 'ich', name: 'Mi perfil', icon: 'waving-hand' },
  { id: 'info', name: 'Acerca de y créditos', icon: 'light-bulb' },
  { id: 'erwachsene', name: 'Para adultos', icon: 'locked' },
];

const asTab = (t: string | undefined): Tab | undefined => TABS.find((x) => x.id === t)?.id;

const CURSOR_LABEL: Record<CursorSize, string> = { normal: 'Normal', gross: 'Grande', riesig: 'Muy grande' };
const FEATURE_LABEL: Record<Feature, string> = {
  doubleClick: 'Abrir iconos con doble clic',
  moveWindows: 'Mover ventanas',
  rightClick: 'Menú de clic derecho',
  windowControls: 'Botones y tamaño de ventanas',
};
const AGES = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const REPO = 'https://github.com/TechnikWeber/Computerfuchs';

/** „0.2.0 · Stand 1a2b3c4 vom 25.10.2026, 14:03" – daran sieht man, ob ein Update schon da ist. */
function buildLabel(): string {
  const built = new Date(__APP_BUILT__);
  const when = Number.isNaN(built.getTime())
    ? ''
    : built.toLocaleString('es-GT', { dateStyle: 'medium', timeStyle: 'short' });
  const stand = [__APP_COMMIT__ && `Compilación ${__APP_COMMIT__}`, when && `del ${when}`].filter(Boolean).join(' ');
  return stand ? `${__APP_VERSION__} · ${stand}` : __APP_VERSION__;
}

export default function SettingsApp() {
  const os = useOs();
  const win = useWindow();
  const [tab, setTab] = useState<Tab>(asTab(win.params.tab) ?? 'hintergrund');
  const [grown, setGrown] = useState(false);

  // Öffnet jemand die Einstellungen erneut mit einem Bereich (z. B. per Rechtsklick „Hintergrund ändern"), dorthin wechseln.
  const [seenNonce, setSeenNonce] = useState(win.params.nonce);
  if (seenNonce !== win.params.nonce) {
    setSeenNonce(win.params.nonce);
    const t = asTab(win.params.tab);
    if (t) setTab(t);
  }

  const set = (patch: Partial<ProfileSettings>) =>
    os.update((p) => ({ ...p, settings: { ...p.settings, ...patch } }));

  return (
    <div className="settings">
      <nav className="settings-nav" aria-label="Secciones">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={t.id === tab ? 'settings-tab is-active' : 'settings-tab'}
            onClick={() => {
              sfx.tap();
              setTab(t.id);
            }}
            aria-current={t.id === tab}
          >
            <Emoji name={t.icon} size={32} />
            <span>{t.name}</span>
          </button>
        ))}
      </nav>
      <div className="settings-page">
        {tab === 'hintergrund' && (
          <WallpaperPage
            onPick={(wallpaper) => set({ wallpaper, wallpaperFile: undefined })}
            onPickPainting={(wallpaperFile) => set({ wallpaperFile })}
          />
        )}
        {tab === 'ton' && <SoundPage set={set} />}
        {tab === 'maus' && <MousePage set={set} />}
        {tab === 'ich' && <MePage />}
        {tab === 'info' && <InfoPage />}
        {tab === 'erwachsene' && (grown ? <GrownUpPage /> : (hasTeacherRecovery() ? <TeacherRecoveryGate onPass={() => setGrown(true)}/> : <ParentGate onPass={() => setGrown(true)} />))}
      </div>
    </div>
  );
}

function Page({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="settings-section">
      <h2>{title}</h2>
      {intro && <p className="settings-intro">{intro}</p>}
      {children}
    </section>
  );
}

function Toggle({ label, desc, checked, onChange }: { label: string; desc?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={checked ? 'toggle is-on' : 'toggle'}
      onClick={() => {
        sfx.tap();
        onChange(!checked);
      }}
    >
      <span className="toggle-text">
        <strong>{label}</strong>
        {desc && <span>{desc}</span>}
      </span>
      <span className="toggle-switch" aria-hidden="true">
        <span />
      </span>
    </button>
  );
}

function WallpaperPage({
  onPick,
  onPickPainting,
}: {
  onPick: (id: ProfileSettings['wallpaper']) => void;
  onPickPainting: (fileId: string) => void;
}) {
  const { profile, openApp } = useOs();
  const mine = WALLPAPERS.filter((w) => !w.shop || profile.owned.includes(`hg-${w.id}`));
  const more = WALLPAPERS.length - mine.length;
  const painted = wallpaperPicture(profile) !== null;
  const paintings = profile.files.filter(
    (n) => n.content?.type === 'gemalt' && n.parent !== TRASH && !isInside(profile.files, n.id, TRASH),
  );
  return (
    <Page title="Fondo" intro="Elige un fondo para tu escritorio.">
      {more > 0 && (
        <button type="button" className="shop-teaser" onClick={() => openApp('laden')}>
          <Emoji name="shopping-bags" size={40} />
          <span>
            <strong>{more} fondos más</strong> disponibles en la tienda de Bytes.
          </span>
        </button>
      )}
      <div className="wall-grid">
        {mine.map((w) => (
          <button
            key={w.id}
            type="button"
            className={!painted && profile.settings.wallpaper === w.id ? 'wall-pick is-active' : 'wall-pick'}
            onClick={() => {
              sfx.tap();
              onPick(w.id);
            }}
          >
            <span className="wall-preview">
              <Wallpaper id={w.id} />
            </span>
            <span className="wall-name">{w.name}</span>
          </button>
        ))}
      </div>
      <h3>Mis dibujos</h3>
      {paintings.length === 0 ? (
        <button type="button" className="shop-teaser" onClick={() => openApp('malkasten')}>
          <Emoji name="artist-palette" size={40} />
          <span>
            <strong>Dibuja tu propio fondo</strong> en Paint.
          </span>
        </button>
      ) : (
        <div className="wall-grid">
          {paintings.map((n) => (
            <button
              key={n.id}
              type="button"
              className={profile.settings.wallpaperFile === n.id ? 'wall-pick is-active' : 'wall-pick'}
              onClick={() => {
                sfx.tap();
                onPickPainting(n.id);
              }}
            >
              <span className="wall-preview">
                {n.content?.type === 'gemalt' && <PictureWallpaper picture={n.content.picture} />}
              </span>
              <span className="wall-name">{n.name}</span>
            </button>
          ))}
        </div>
      )}
    </Page>
  );
}

function SoundPage({ set }: { set: (p: Partial<ProfileSettings>) => void }) {
  const { profile } = useOs();
  const s = profile.settings;
  const [voices,setVoices] = useState(spanishVoices);
  const [voiceId,setVoiceId] = useState(selectedVoiceId);
  useEffect(()=>{ const synth=window.speechSynthesis; if(!synth)return; const refresh=()=>setVoices(spanishVoices()); refresh(); synth.addEventListener('voiceschanged',refresh); return ()=>synth.removeEventListener('voiceschanged',refresh); },[]);
  return (
    <Page title="Sonido y voz">
      <div className="settings-stack">
        <Toggle label="Sonidos" desc="Clics, efectos y felicitaciones" checked={s.sound} onChange={(sound) => set({ sound })} />
        <label className="slider-row">
          <span className="slider-label">Volumen</span>
          <span className="slider-end">Bajo</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(s.volume * 100)}
            onChange={(e) => set({ volume: Number(e.target.value) / 100 })}
            onPointerUp={() => sfx.coin()}
            onKeyUp={() => sfx.coin()}
          />
          <span className="slider-end">Alto</span>
        </label>
        <Toggle label="Leer en voz alta" desc="Techy lee las instrucciones en voz alta." checked={s.voice} onChange={(voice) => set({ voice })} />
        <div>
          <label htmlFor="techy-voice"><strong>Voz de Techy (español)</strong></label><br/>
          <select id="techy-voice" className="techy-input" value={voices.some(v=>v.voiceURI===voiceId)?voiceId:''} onChange={e=>{setVoiceId(e.target.value);selectSpanishVoice(e.target.value);speak('¡Hola! Soy Techy. Vamos a aprender juntos.',{force:true});}}>
            <option value="">Automática (preferir voces naturales)</option>{voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name} · {v.lang}{v.localService?' · Local':' · Servicio del navegador'}</option>)}
          </select>
          <label className="slider-row"><span className="slider-label">Velocidad</span><input type="range" min="0.75" max="1.3" step="0.01" value={s.voiceRate} onChange={e=>set({voiceRate:Number(e.target.value)})}/><span>{s.voiceRate.toFixed(2)}×</span></label>
          <label className="slider-row"><span className="slider-label">Tono</span><span>Grave</span><input type="range" min="0.85" max="1.5" step="0.01" value={s.voicePitch} onChange={e=>set({voicePitch:Number(e.target.value)})}/><span>Agudo</span></label>
          <label className="slider-row"><span className="slider-label">Pausa entre frases</span><input type="range" min="80" max="600" step="20" value={s.voicePause} onChange={e=>set({voicePause:Number(e.target.value)})}/><span>{s.voicePause} ms</span></label>
          <button type="button" className="btn btn-ghost" onClick={()=>set({voiceRate:1.06,voicePitch:1.14,voicePause:180})}>Usar voz alegre de Techy</button>
          <p className="settings-note">Prueba las voces disponibles. Si ninguna te gusta, prueba otro navegador o instala una voz en español en Windows. Algunas voces necesitan Internet.</p>
          <button type="button" className="btn btn-sky" onClick={() => speak('¡Hola! Soy Techy. Vamos a aprender juntos.', { force: true })}>
            <Icon name="speaker" size={22} /> Probar voz
          </button>
          {!speechAvailable() && <p className="settings-note">Este navegador no tiene una voz en español disponible.</p>}
        </div>
      </div>
    </Page>
  );
}

function MousePage({ set }: { set: (p: Partial<ProfileSettings>) => void }) {
  const { profile, openApp } = useOs();
  const ms = profile.settings.doubleClickMs;
  return (
    <Page title="Mouse" intro="Personaliza tu mouse como en una computadora real.">
      <h3>Tamaño del cursor</h3>
      <div className="cursor-picks">
        {CURSOR_SIZES.map((c) => (
          <button
            key={c}
            type="button"
            className={profile.settings.cursor === c ? 'cursor-pick is-active' : 'cursor-pick'}
            onClick={() => {
              sfx.tap();
              set({ cursor: c });
            }}
          >
            <svg viewBox="0 0 32 32" width={c === 'normal' ? 28 : c === 'gross' ? 44 : 62} height={c === 'normal' ? 28 : c === 'gross' ? 44 : 62} aria-hidden="true">
              <path d="M3 2.5v21.5l5.6-5.3 3.9 9.2 4.1-1.7-3.9-9h8z" fill="#fff" stroke="#23263b" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
            <span>{CURSOR_LABEL[c]}</span>
          </button>
        ))}
      </div>
      <h3>Color del cursor</h3>
      <div className="cursor-picks">
        {CURSOR_SKINS.filter((s) => s.id === 'standard' || profile.owned.includes(`zeiger-${s.id}`)).map((s) => (
          <button
            key={s.id}
            type="button"
            className={profile.settings.cursorSkin === s.id ? 'cursor-pick is-active' : 'cursor-pick'}
            onClick={() => {
              sfx.tap();
              set({ cursorSkin: s.id });
            }}
          >
            <img src={cursorPreview(s.id, 44)} width={44} height={44} alt="" />
            <span>{s.name}</span>
          </button>
        ))}
        {CURSOR_SKINS.some((s) => s.id !== 'standard' && !profile.owned.includes(`zeiger-${s.id}`)) && (
          <button type="button" className="cursor-pick is-shop" onClick={() => openApp('laden')}>
            <Emoji name="shopping-bags" size={40} />
            <span>Más cursores en la tienda</span>
          </button>
        )}
      </div>
      <h3>Velocidad del doble clic</h3>
      <p className="settings-intro">Practica qué tan rápido debes hacer los dos clics. Prueba con el regalo.</p>
      <div className="dbl-row">
        <label className="slider-row">
          <span className="slider-end">Lento</span>
          <input
            type="range"
            min={300}
            max={1100}
            step={50}
            value={1400 - ms}
            onChange={(e) => set({ doubleClickMs: 1400 - Number(e.target.value) })}
            aria-label="Velocidad del doble clic"
          />
          <span className="slider-end">Rápido</span>
        </label>
        <DoubleClickTest ms={ms} />
      </div>
    </Page>
  );
}

function DoubleClickTest({ ms }: { ms: number }) {
  const detect = useMemo(() => createDoubleClick(ms, 20), [ms]);
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className={open ? 'dbl-test is-open' : 'dbl-test'}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        if (detect({ x: e.clientX, y: e.clientY, t: e.timeStamp, target: 'test' })) {
          sfx.found();
          setOpen(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setOpen(false), 1400);
        } else sfx.click();
      }}
      aria-label="Prueba de doble clic"
    >
      <Emoji name={open ? 'party-popper' : 'wrapped-gift'} size={72} />
      <span>{open ? '¡Lo lograste!' : 'Haz doble clic aquí'}</span>
    </button>
  );
}

function MePage() {
  const os = useOs();
  const p = os.profile;
  const [name, setName] = useState(p.name);
  const commit = () => {
    const clean = name.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
    if (clean && clean !== p.name) {
      os.update((q) => ({ ...q, name: clean }));
      sfx.correct();
    } else setName(p.name);
  };
  const stars = (app: string) => Object.values(p.progress[app] ?? {}).reduce((sum, r) => sum + r.stars, 0);

  return (
    <Page title="Mi perfil">
      <div className="me-card">
        <Avatar id={p.avatar} size={96} />
        <div className="me-facts">
          <strong>{p.name}</strong>
          <span>{rankFor(p.bytesEarned).name}</span>
          <span>
            {formatBytes(p.bytes)} · {stars('maus')} estrellas Mouse · {stars('tastatur')} estrellas Teclado · {stars('extras')} estrellas Extras
          </span>
        </div>
      </div>
      <h3>Nombre en el escritorio</h3>
      <form
        className="me-name"
        onSubmit={(e) => {
          e.preventDefault();
          commit();
        }}
      >
        <input value={name} maxLength={MAX_NAME} onChange={(e) => setName(e.target.value)} onBlur={commit} aria-label="Nombre" />
        <button type="submit" className="btn btn-leaf btn-small">
          Guardar
        </button>
      </form>
      <h3>Tu avatar</h3>
      <div className="me-avatars">
        {AVATARS.map((a) => (
          <button
            key={a.id}
            type="button"
            className={p.avatar === a.id ? 'avatar-pick is-picked' : 'avatar-pick'}
            onClick={() => {
              sfx.tap();
              os.update((q) => ({ ...q, avatar: a.id }));
            }}
            aria-label={a.name}
            title={a.name}
          >
            <Avatar id={a.id} size={56} />
          </button>
        ))}
      </div>
      {p.account ? <>
        <h3>Cuenta de práctica</h3>
        <p>Tu usuario para entrar es <strong>{p.account.username}</strong>.</p>
        <p className="settings-note">Cambiar el nombre del escritorio no cambia tu usuario. Para cambiar una contraseña olvidada, vuelve a la pantalla de entrada y elige «¿Olvidaste tus datos? Ayuda de un adulto».</p>
      </> : <>
      <h3>Clave de práctica</h3>
      <PinSetup
        profile={p}
        onSave={(pin) =>
          os.update((q) => {
            const next = { ...q };
            if (pin) next.pin = pin;
            else delete next.pin;
            return next;
          })
        }
      />
      </>}
    </Page>
  );
}

function InfoPage() {
  const { kiosk } = useOs();
  return (
    <Page title="Acerca de Techy OS">
      <div className="info-card">
        <Fox size={110} mood="wink" />
        <div>
          <strong className="info-name">Techy OS {__APP_VERSION__}</strong>
          <p>Una computadora educativa sin anuncios.</p>
          <p>Tu progreso permanece en este dispositivo.</p>
          <p>Adaptación educativa de Computerfuchs, creado por Philipp Weber.</p>
        </div>
      </div>
      <ul className="info-list">
        <li>
          <strong>Versión:</strong> <span className="info-version">{buildLabel()}</span>
        </li>
        <li>
          <strong>Dirección del proyecto, diseño pedagógico y adaptación:</strong> Jackeline Canel.
        </li>
        <li>
          <strong>Desarrollo y ampliación:</strong> Jackeline Canel, con asistencia de inteligencia artificial de ChatGPT (OpenAI).
        </li>
        <li>
          <strong>Computerfuchs · © 2026 Philipp Weber:</strong>{' '}
          {kiosk ? (
            <span>{REPO.replace('https://', '')}</span>
          ) : (
            <a href={REPO} target="_blank" rel="noreferrer">
              {REPO.replace('https://', '')}
            </a>
          )}
        </li>
        <li>
          <strong>Esta adaptación:</strong> nuevas actividades de Techy, talleres de creación y textos en español. Personaje basado en la referencia proporcionada para el proyecto.
        </li>
        <li>
          <strong>Programación por bloques:</strong> editor propio inspirado en entornos educativos. No incluye el programa, personajes ni logotipos de ScratchJr.
        </li>
        <li>
          <strong>Imágenes:</strong> Fluent Emoji de Microsoft (licencia MIT)
        </li>
        <li>
          <strong>Fuentes:</strong> Nunito y Fredoka (SIL Open Font License)
        </li>
        <li>
          <strong>Licencia del código original:</strong> MIT. Se conservan el texto completo en LICENSE y los avisos de terceros en THIRD_PARTY_NOTICES.md.
        </li>
      </ul>
    </Page>
  );
}

const digits = (text: string) => text.replace(/\D/g, '').slice(0, 7);
const asBytes = (text: string) => Math.min(MAX_BYTES, Number(text || '0'));

function BytesForm() {
  const os = useOs();
  const p = os.profile;
  const [bytes, setBytes] = useState(String(p.bytes));
  const [earned, setEarned] = useState(String(p.bytesEarned));
  const [saved, setSaved] = useState<string | null>(null);
  return (
    <form
      className="bytes-form"
      onSubmit={(e) => {
        e.preventDefault();
        const b = asBytes(bytes);
        const total = asBytes(earned);
        os.update((q) => withBytes(q, b, total));
        setBytes(String(b));
        setEarned(String(total));
        sfx.coin();
        setSaved(`Guardado: ${formatBytes(b)} disponibles, rango ${rankFor(total).name}.`);
      }}
    >
      <label className="bytes-field">
        <span className="bytes-label">Saldo</span>
        <input
          inputMode="numeric"
          value={bytes}
          onChange={(e) => {
            setBytes(digits(e.target.value));
            setSaved(null);
          }}
          aria-label="Saldo en Bytes"
          autoComplete="off"
        />
        <span className="bytes-unit">Bytes</span>
      </label>
      <label className="bytes-field">
        <span className="bytes-label">Total ganado</span>
        <input
          inputMode="numeric"
          value={earned}
          onChange={(e) => {
            setEarned(digits(e.target.value));
            setSaved(null);
          }}
          aria-label="Total ganado en Bytes"
          autoComplete="off"
        />
        <span className="bytes-unit">Bytes · Rango: {rankFor(asBytes(earned)).name}</span>
      </label>
      <div className="settings-buttons">
        <button type="submit" className="btn btn-leaf btn-small">
          Guardar Bytes
        </button>
      </div>
      {saved && <p className="settings-note">{saved}</p>}
    </form>
  );
}

function GrownUpPage() {
  const os = useOs();
  const save = useSave();
  const p = os.profile;
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const install = useInstallState();

  const load = async (file: File) => {
    const result = parseSaveFile(await file.text());
    if (!result.ok) {
      setMessage(result.reason);
      return;
    }
    await storeImportedPictures(result.pictures);
    const { added, replaced } = save.importSave(result.data);
    setMessage(`Importados: ${added} perfiles nuevos y ${replaced} actualizados.`);
  };

  return (
    <Page title="Para adultos">
      <TeacherRecoverySetup />
      <h3>Copias de seguridad</h3>
      <p className="settings-intro">
        El progreso se guarda en este navegador. Exporta una copia para recuperarlo o trasladarlo a otro dispositivo.
      </p>
      <div className="settings-buttons">
        <button
          type="button"
          className="btn btn-sky"
          onClick={async () => {
            // Gemalte Bilder reisen in der Datei mit.
            const pictures = await picturesForExport(picturesInSave(save.data));
            const file = exportSave(save.data, new Date(), pictures);
            downloadText(file.filename, file.text);
          }}
        >
          <Icon name="download" size={22} /> Exportar todos los perfiles
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => fileInput.current?.click()}>
          <Icon name="upload" size={22} /> Importar copia
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void load(file);
          }}
        />
      </div>
      {message && <p className="settings-note">{message}</p>}
      {!save.persistOk && (
        <p className="settings-warn">
          Atención: este navegador no guarda los datos de forma permanente. Exporta una copia.
        </p>
      )}

      <h3>Edad de {p.name}</h3>
      <p className="settings-intro">
        La edad determina algunas funciones iniciales y el tamaño de los iconos. Solo un adulto puede modificarla. Las habilidades ya desbloqueadas se conservan.
      </p>
      <div className="me-ages" role="group" aria-label={`Edad de ${p.name}`}>
        {AGES.map((age) => (
          <button
            key={age}
            type="button"
            className={p.age === age || (age === 13 && p.age > 13) ? 'me-age is-active' : 'me-age'}
            aria-pressed={p.age === age || (age === 13 && p.age > 13)}
            onClick={() => {
              sfx.tap();
              os.update((q) => withAge(q, age));
            }}
          >
            {age === 13 ? '13+' : age}
          </button>
        ))}
      </div>

      <h3>Funciones de {p.name}</h3>
      <p className="settings-intro">Normalmente se desbloquean con los retos de mouse.</p>
      <div className="settings-stack">
        {FEATURES.map((f) => (
          <Toggle
            key={f}
            label={FEATURE_LABEL[f]}
            checked={p.features.includes(f)}
            onChange={(on) =>
              os.update((q) => ({ ...q, features: on ? [...new Set([...q.features, f])] : q.features.filter((x) => x !== f) }))
            }
          />
        ))}
      </div>

      <h3>Desbloquear todo</h3>
      <p className="settings-intro">
        Para una clase o una prueba, abre todas las actividades y funciones del escritorio. {p.name} seguirá ganando las estrellas y Bytes jugando.
      </p>
      <div className="settings-stack">
        <Toggle
          label="Todos los niveles abiertos"
          desc={
            p.allOpen
              ? 'Al desactivar se vuelven a aplicar los desbloqueos. Las funciones del escritorio se conservan.'
              : 'También habilita las cuatro funciones del escritorio.'
          }
          checked={p.allOpen === true}
          onChange={(on) => os.update((q) => withAllOpen(q, on))}
        />
      </div>

      <h3>Bytes de {p.name}</h3>
      <p className="settings-intro">
        Puedes ajustar el saldo de {p.name} o premiar su esfuerzo. El total ganado determina su rango; regalar Bytes no necesita cambiar el rango.
      </p>
      <BytesForm key={p.id} />

      {p.pin && (
        <>
          <h3>Clave de práctica de {p.name}</h3>
          <p className="settings-intro">¿Olvidó la clave? Puedes quitarla para que {p.name} elija una nueva.</p>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() =>
              os.update((q) => {
                const next = { ...q };
                delete next.pin;
                return next;
              })
            }
          >
            <Icon name="lock" size={22} /> Quitar clave de práctica
          </button>
        </>
      )}

      <h3>Instalar como aplicación</h3>
      <p className="settings-intro">
        Instala Techy OS como una aplicación independiente, que también puede funcionar sin conexión después de cargar sus recursos.
      </p>
      {install === 'installed' && <p className="settings-note">Techy OS está instalado en este dispositivo.</p>}
      {install === 'possible' && (
        <div className="settings-buttons">
          <button type="button" className="btn btn-sky" onClick={() => void promptInstall()}>
            <Icon name="download" size={22} /> Instalar como aplicación
          </button>
        </div>
      )}
      {install === 'unavailable' && (
        <p className="settings-note">
          Usa el menú de instalación de aplicaciones de tu navegador, si está disponible.
        </p>
      )}

      <h3>Modo quiosco</h3>
      <p className="settings-intro">
        {os.kiosk
          ? 'El modo quiosco está activo: al apagar, vuelve al inicio.'
          : 'El parámetro ?kiosk permite usar el modo quiosco. Consulta docs/KIOSK.md para configurar el sistema operativo. No sustituye la supervisión adulta.'}
      </p>

      <h3>Eliminar perfil</h3>
      {confirmDelete ? (
        <div className="settings-buttons">
          <button type="button" className="btn btn-danger" onClick={() => save.deleteProfile(p.id)}>
            <Icon name="trash" size={22} /> Sí, eliminar a {p.name}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>
            Cancelar
          </button>
        </div>
      ) : (
        <button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(true)}>
          <Icon name="trash" size={22} /> Eliminar perfil de {p.name}…
        </button>
      )}
    </Page>
  );
}
