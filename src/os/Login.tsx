import { useRef, useState, type DragEvent } from 'react';
import { useNow } from '../core/hooks';
import { storeImportedPictures } from '../core/pictures';
import { rankFor, wallpaperPicture } from '../core/profile';
import { useSave } from '../core/saveContext';
import { sfx } from '../core/sound';
import { parseSaveFile } from '../core/storage';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import { PinPrompt } from './PinPad';
import { AccountPrompt } from './AccountPrompt';
import { ProfileWizard } from './ProfileWizard';
import { PictureWallpaper, Wallpaper } from './Wallpaper';

const timeFmt = new Intl.DateTimeFormat('es-GT', { hour: '2-digit', minute: '2-digit' });
const dateFmt = new Intl.DateTimeFormat('es-GT', { weekday: 'long', day: 'numeric', month: 'long' });

/** Anmeldebildschirm: ¿Quién eres? – die erste Lektion über Benutzerkonten. */
export function Login({ onLogin, onShutdown }: { onLogin: (id: string) => void; onShutdown: () => void }) {
  const save = useSave();
  const profiles = save.data.profiles;
  const [creating, setCreating] = useState(profiles.length === 0);
  const [asking, setAsking] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const askingProfile = asking ? profiles.find((p) => p.id === asking) : undefined;
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const now = useNow();

  const last = profiles.find((p) => p.id === save.data.lastProfileId) ?? profiles[0];
  const lastPicture = last ? wallpaperPicture(last) : null;

  const loadFile = async (file: File) => {
    const result = parseSaveFile(await file.text());
    if (!result.ok) {
      sfx.wrong();
      setMessage({ text: result.reason, ok: false });
      return;
    }
    await storeImportedPictures(result.pictures);
    const { added, replaced } = save.importSave(result.data);
    const count = added + replaced;
    sfx.success();
    setMessage({ text: count === 1 ? 'Perfil cargado.' : `${count} perfiles cargados.`, ok: true });
    setCreating(false);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) void loadFile(file);
  };

  return (
    <div
      className={askingProfile ? 'login is-asking' : 'login'}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
          setDragging(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragging(false);
      }}
      onDrop={onDrop}
    >
      <Wallpaper id={last?.settings.wallpaper ?? 'wiese'} className="login-wallpaper" />
      {lastPicture && <PictureWallpaper picture={lastPicture} className="login-wallpaper" />}
      <div className="login-shade" />

      <div className="login-clock" aria-hidden="true">
        <span className="login-time">{timeFmt.format(now)}</span>
        <span className="login-date">{dateFmt.format(now)}</span>
      </div>

      <main className="login-panel">
        {creating ? (
          <ProfileWizard
            onDone={(p) => onLogin(p.id)}
            onCancel={profiles.length > 0 ? () => setCreating(false) : undefined}
          />
        ) : askingProfile?.account ? (
          <AccountPrompt key={askingProfile.id} profile={askingProfile} onSuccess={() => onLogin(askingProfile.id)} onCancel={() => setAsking(null)} onReset={account => save.updateProfile(askingProfile.id,p=>({...p,account}))}/>
        ) : askingProfile ? (
          <PinPrompt
            profile={askingProfile}
            onSuccess={() => onLogin(askingProfile.id)}
            onReset={() => {
              save.updateProfile(askingProfile.id, (p) => {
                const next = { ...p };
                delete next.pin;
                return next;
              });
              onLogin(askingProfile.id);
            }}
            onCancel={() => setAsking(null)}
          />
        ) : (
          <>
            <h1 className="login-title">¿Quién eres?</h1>
            <div className="profile-grid">
              {profiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="profile-card"
                  onClick={() => {
                    sfx.tap();
                    if (p.pin || p.account) setAsking(p.id);
                    else onLogin(p.id);
                  }}
                >
                  <Avatar id={p.avatar} size={104} />
                  <span className="profile-name">{p.name}</span>
                  <span className="profile-rank">{rankFor(p.bytesEarned).name}</span>
                  {(p.pin || p.account) && (
                    <span className="profile-lock" title="Con clave">
                      <Icon name="lock" size={18} stroke={3} />
                    </span>
                  )}
                </button>
              ))}
              <button type="button" className="profile-card profile-new" onClick={() => setCreating(true)}>
                <span className="profile-plus">
                  <Icon name="plus" size={52} stroke={3.4} />
                </span>
                <span className="profile-name">Nuevo</span>
                <span className="profile-rank">Crear usuario</span>
              </button>
            </div>
          </>
        )}
      </main>

      <footer className="login-foot">
        <button type="button" className="btn btn-ghost btn-small" onClick={() => fileInput.current?.click()}>
          <Icon name="upload" size={20} /> Cargar progreso
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void loadFile(file);
          }}
        />
        <button type="button" className="login-power" onClick={onShutdown} aria-label="Apagar" title="Apagar">
          <Icon name="power" size={30} />
        </button>
      </footer>

      {message && (
        <div className={message.ok ? 'login-message' : 'login-message is-error'} role="status" onClick={() => setMessage(null)}>
          {message.text}
        </div>
      )}
      {dragging && <div className="drop-overlay">Suelta aquí tu archivo de progreso</div>}
    </div>
  );
}
