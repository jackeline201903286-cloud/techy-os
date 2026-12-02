import { Suspense, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { appById, type AppDef } from '../apps/registry';
import { formatBytes } from '../core/bytes';
import { isKiosk } from '../core/fullscreen';
import { prefersReducedMotion, useElementSize, useLatest } from '../core/hooks';
import {
  ageGroup, applyLevelResult, hasFeature, markSeen, nextRank, wallpaperPicture, withFeature,
  type Feature, type Profile, type Stars, type CompletedTier,
} from '../core/profile';
import { useSave } from '../core/saveContext';
import { setSoundEnabled, setSoundVolume, sfx } from '../core/sound';
import { setVoiceEnabled, setSpeechPreferences } from '../core/speech';
import { Confetti } from './Confetti';
import { makeConfetti, type ConfettiBit } from './confettiBits';
import { ContextMenu, type MenuItem } from './ContextMenu';
import { cursorCss } from './cursors';
import { DesktopIcons } from './DesktopIcons';
import { DesktopStickers } from './DesktopStickers';
import { FEATURE_INFO } from './features';
import { Fox } from './Fox';
import { FoxSays } from './FoxSays';
import { Modal } from './Modal';
import { OsContext, type AppParams, type CompleteResult, type OsApi, type ToastInput } from './osContext';
import { StartMenu } from './StartMenu';
import { Taskbar } from './Taskbar';
import { Toasts, type Toast } from './Toasts';
import { PictureWallpaper, Wallpaper } from './Wallpaper';
import { WindowFrame } from './WindowFrame';
import { clampRect, initialWm, wmReducer, type Win } from './windows';
import { activityAccess, needsIntroduction, newlyOpenedSubjects } from '../core/learningPath';
import { moveDesktopIcon, normalizeDesktopOrder } from '../core/desktopLayout';
import { AppIcon } from './AppIcon';

type Notice =
  | { kind: 'welcome' }
  | { kind: 'locked'; app: AppDef; reason: string }
  | { kind: 'soon'; app: AppDef }
  | { kind: 'unlock'; feature: Feature }
  | { kind: 'rank'; name: string; next: string | null }
  | { kind: 'nosave' };

interface Props {
  profile: Profile;
  onLogout: () => void;
  onShutdown: () => void;
}

const NO_PARAMS = { nonce: 0 };

export function Desktop({ profile, onLogout, onShutdown }: Props) {
  const save = useSave();
  const kiosk = isKiosk();
  const group = ageGroup(profile.age);
  const profileRef = useLatest(profile);

  const [wm, dispatch] = useReducer(wmReducer, initialWm);
  const [selected, setSelected] = useState<string | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number; items: MenuItem[] } | null>(null);
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);
  // Begrüßung beim ersten Mal, Warnung wenn der Browser nichts speichert.
  const [notices, setNotices] = useState<Notice[]>(() => [
    ...(needsIntroduction(profile) ? [{ kind: 'welcome' } as const] : []),
    ...(save.persistOk ? [] : [{ kind: 'nosave' } as const]),
  ]);
  const [confetti, setConfetti] = useState<{ key: number; bits: ConfettiBit[] } | null>(null);
  const [params, setParams] = useState<Record<string, AppParams & { nonce: number }>>({});
  const toastId = useRef(0);

  const areaRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(areaRef);
  const area = useMemo(() => ({ w: size.width, h: size.height }), [size.width, size.height]);

  const canDouble = hasFeature(profile, 'doubleClick');
  const canMove = hasFeature(profile, 'moveWindows');
  const canRight = hasFeature(profile, 'rightClick');
  const canControl = hasFeature(profile, 'windowControls');

  // Ton- und Vorlese-Ajustes des Profils gelten für den ganzen Computer.
  useEffect(() => {
    setSoundEnabled(profile.settings.sound);
    setSoundVolume(profile.settings.volume);
    setVoiceEnabled(profile.settings.voice);
    setSpeechPreferences({rate:profile.settings.voiceRate,pitch:profile.settings.voicePitch,pause:profile.settings.voicePause});
  }, [profile.settings.sound, profile.settings.volume, profile.settings.voice, profile.settings.voiceRate, profile.settings.voicePitch, profile.settings.voicePause]);

  const update = useCallback((change: (p: Profile) => Profile) => save.updateProfile(profile.id, change), [save, profile.id]);

  const pushNotice = useCallback((n: Notice) => setNotices((list) => [...list, n]), []);

  const noticesRef = useLatest(notices);
  const winsRef = useLatest(wm.wins);
  const closeNotice = useCallback(() => {
    const first = noticesRef.current[0];
    if (first?.kind === 'welcome') update((p) => markSeen(p, 'welcome'));
    // „¡Probar!": Große Fenster werden normal, damit man sie gleich verschieben kann.
    if (first?.kind === 'unlock' && first.feature === 'moveWindows') {
      for (const w of winsRef.current) if (w.mode === 'max') dispatch({ type: 'toggleMax', id: w.id });
    }
    setNotices((list) => list.slice(1));
  }, [noticesRef, winsRef, update]);

  const toast = useCallback((t: ToastInput) => {
    const id = ++toastId.current;
    setToasts((list) => [...list.slice(-3), { ...t, id }]);
    window.setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 3800);
  }, []);

  const celebrate = useCallback(() => {
    if (prefersReducedMotion()) return;
    const key = Date.now();
    setConfetti({ key, bits: makeConfetti() });
    window.setTimeout(() => setConfetti((c) => (c?.key === key ? null : c)), 3600);
  }, []);

  const openApp = useCallback(
    (appId: string, p?: AppParams) => {
      let app = appById(appId);
      let appParams = p;
      // Verknüpfungen wie der Papierkorb öffnen eine andere App an der richtigen Stelle.
      if (app?.opens) {
        appParams = { ...app.opens.params, ...p };
        app = appById(app.opens.app);
      }
      setStartOpen(false);
      setMenu(null);
      if (!app) return;
      const access = activityAccess(profileRef.current, app.id);
      if (!access.open) {
        sfx.tap();
        pushNotice({ kind: 'locked', app, reason: access.reason });
        return;
      }
      if (!app.component) {
        sfx.tap();
        pushNotice({ kind: 'soon', app });
        return;
      }
      const id = app.id;
      const small = area.w < 900 || area.h < 560;
      dispatch({ type: 'open', appId: id, w: app.size.w, h: app.size.h, area, max: !canMove || small });
      // Immer neu setzen: Wer die App ohne Ziel öffnet, soll nicht im Ordner vom letzten Mal landen.
      const next = appParams ?? {};
      setParams((all) => ({ ...all, [id]: { ...next, nonce: (all[id]?.nonce ?? 0) + 1 } }));
      sfx.open();
    },
    [area, canMove, pushNotice, profileRef],
  );

  const completeLevel = useCallback(
    (appId: string, levelId: string, stars: Stars, unlocks?: Feature, score?: number, completedTier?: CompletedTier): CompleteResult => {
      const now = new Date().toISOString();
      const before = profileRef.current;
      const { outcome, profile: after } = applyLevelResult(before, appId, levelId, stars, now, score, completedTier);
      const unlocked = stars > 0 && unlocks && !hasFeature(before, unlocks) ? unlocks : null;
      // Die Änderung selbst läuft über den neuesten Stand – so geht nichts verloren.
      update((p) => {
        const next = applyLevelResult(p, appId, levelId, stars, now, score, completedTier).profile;
        return stars > 0 && unlocks ? withFeature(next, unlocks) : next;
      });
      if (outcome.bytes > 0) {
        sfx.coin();
        toast({
          title: `+${formatBytes(outcome.bytes)}`,
          text: outcome.improved ? '¡Por tu nueva estrella!' : 'Por practicar',
          bytes: true,
        });
      }
      // Kurz nach dem Ergebnis, damit man erst die Sterne sieht – aber bevor jemand schon weiterspielt.
      if (outcome.rankUp) {
        const next = nextRank(before.bytesEarned + outcome.bytes);
        window.setTimeout(() => {
          pushNotice({ kind: 'rank', name: outcome.rankAfter.name, next: next?.name ?? null });
          celebrate();
        }, 700);
      }
      if (unlocked) window.setTimeout(() => pushNotice({ kind: 'unlock', feature: unlocked }), 700);
      for (const subject of newlyOpenedSubjects(before, after)) {
        window.setTimeout(() => toast({ title: `¡Abriste ${subject.name}!`, text: 'Tu nueva carpeta ya está en el escritorio.', icon: 'file-folder' }), 1100);
      }
      return { ...outcome, unlocked };
    },
    [profileRef, update, toast, pushNotice, celebrate],
  );

  const api = useMemo<OsApi>(
    () => ({ profile, group, allOpen: profile.allOpen === true, kiosk, update, completeLevel, toast, openApp, celebrate }),
    [profile, group, kiosk, update, completeLevel, toast, openApp, celebrate],
  );

  const onTask = (w: Win) => {
    if (w.mode === 'min') dispatch({ type: 'restore', id: w.id });
    else if (wm.focused === w.id) {
      if (canControl) dispatch({ type: 'minimize', id: w.id });
    } else dispatch({ type: 'focus', id: w.id });
  };

  const desktopApps = normalizeDesktopOrder(profile.desktopOrder).map((id) => appById(id)).filter((app): app is AppDef => !!app && !!app.desktop);
  const paintedWallpaper = wallpaperPicture(profile);
  const notice = notices[0];

  const desktopMenu: MenuItem[] = [
    { label: 'Cambiar fondo…', icon: 'artist-palette', onSelect: () => openApp('einstellungen', { tab: 'hintergrund' }) },
    { label: 'Abrir archivos', icon: 'file-folder', onSelect: () => openApp('dateien') },
    { label: 'Ajustes', icon: 'gear', onSelect: () => openApp('einstellungen', { tab: 'ton' }) },
  ];

  const removeSticker = (id: string) => {
    sfx.whoosh();
    update((p) => ({ ...p, stickers: p.stickers.filter((s) => s.id !== id) }));
    toast({ title: 'Sticker quitado', text: 'El archivo sigue en Descargas.', icon: 'wastebasket' });
  };

  return (
    <OsContext.Provider value={api}>
      <div className={`desktop group-${group}${paintedWallpaper ? ' has-painting' : ''}`}>
        <style>{cursorCss(profile.settings.cursor, profile.settings.cursorSkin)}</style>
        <Wallpaper id={profile.settings.wallpaper} />
        {paintedWallpaper && <PictureWallpaper picture={paintedWallpaper} />}

        <div
          ref={areaRef}
          className="desk-area"
          onPointerDown={() => {
            setSelected(null);
            setStartOpen(false);
            setMenu(null);
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            if (e.target !== e.currentTarget && !(e.target as HTMLElement).closest('.desk-icons')) return;
            if (!canRight) return;
            setStartOpen(false);
            setMenu({ x: e.clientX, y: e.clientY, items: desktopMenu });
          }}
        >
          <DesktopStickers
            stickers={profile.stickers}
            areaRef={areaRef}
            onMove={(id, x, y) => update((p) => ({ ...p, stickers: p.stickers.map((s) => (s.id === id ? { ...s, x, y } : s)) }))}
            onRemove={removeSticker}
            onMenu={(id, x, y) => {
              if (!canRight) return;
              setMenu({ x, y, items: [{ label: 'Quitar sticker', icon: 'wastebasket', onSelect: () => removeSticker(id) }] });
            }}
          />
          <DesktopIcons
            apps={desktopApps}
            selected={selected}
            doubleClick={canDouble}
            doubleClickMs={profile.settings.doubleClickMs}
            big={group === 'klein'}
            canArrange={true}
            access={(id) => activityAccess(profile, id)}
            highlight={notice?.kind === 'welcome' || !profile.progress.maus ? 'area-computacion' : null}
            onSelect={setSelected}
            onOpen={(app) => openApp(app.id)}
            onMove={(id, target) => update((p) => ({ ...p, desktopOrder: moveDesktopIcon(p.desktopOrder, id, target) }))}
          />

          <div className="desk-tools" aria-label="Mi espacio" onPointerDown={(e) => e.stopPropagation()}>
            {['ruta', 'rincon', 'laden', 'einstellungen'].map((id) => {
              const app = appById(id)!;
              return <button key={id} type="button" onClick={() => openApp(id)}><AppIcon app={app} size={34}/><span>{app.name}</span></button>;
            })}
            <span className="desk-arrange-help">Mantén presionado y arrastra los iconos para ordenarlos</span><button className="desk-reset-order" onClick={()=>update(p=>({...p,desktopOrder:normalizeDesktopOrder(undefined)}))}>Restablecer orden</button>
          </div>

          {wm.wins.map((w) => {
            const app = appById(w.appId);
            const Comp = app?.component;
            if (!app || !Comp) return null;
            return (
              <WindowFrame
                key={w.id}
                // Wird der Bildschirm kleiner, rücken Fenster beim Zeichnen ins Bild.
                win={area.w > 0 && area.h > 0 ? clampRect(w, area) : w}
                app={app}
                focused={wm.focused === w.id}
                canMove={canMove}
                canControl={canControl}
                area={area}
                params={params[w.appId] ?? NO_PARAMS}
                title={titles[w.id]}
                onTitle={(t) =>
                  setTitles((all) => {
                    if ((all[w.id] ?? null) === t) return all;
                    const next = { ...all };
                    if (t) next[w.id] = t;
                    else delete next[w.id];
                    return next;
                  })
                }
                dispatch={dispatch}
              >
                <Suspense
                  fallback={
                    <div className="win-loading">
                      <Fox size={90} mood="wink" />
                    </div>
                  }
                >
                  <Comp />
                </Suspense>
              </WindowFrame>
            );
          })}
        </div>

        <Taskbar
          profile={profile}
          wins={wm.wins}
          focused={wm.focused}
          startOpen={startOpen}
          kiosk={kiosk}
          onStart={() => {
            sfx.tap();
            setMenu(null);
            setStartOpen((o) => !o);
          }}
          onTask={onTask}
          onToggleSound={() =>
            update((p) => ({ ...p, settings: { ...p.settings, sound: !p.settings.sound } }))
          }
        />

        {startOpen && (
          <StartMenu
            profile={profile}
            onOpen={(app) => openApp(app.id)}
            onLogout={() => {
              sfx.close();
              onLogout();
            }}
            onShutdown={onShutdown}
            onClose={() => setStartOpen(false)}
          />
        )}

        {menu && <ContextMenu x={menu.x} y={menu.y} onClose={() => setMenu(null)} items={menu.items} />}

        <Toasts toasts={toasts} />

        {notice && <NoticeView notice={notice} profile={profile} onClose={closeNotice} onContinue={() => {
          closeNotice();
          if (notice.kind === 'welcome') {
            openApp('area-computacion');
            openApp('maus', { tab: 'primer-paso' });
          } else if (notice.kind === 'locked') openApp('maus');
        }} />}
        {confetti && <Confetti key={confetti.key} bits={confetti.bits} />}
      </div>
    </OsContext.Provider>
  );
}

function NoticeView({ notice, profile, onClose, onContinue }: { notice: Notice; profile: Profile; onClose: () => void; onContinue: () => void }) {
  let title: string;
  let text: string;
  let button = '¡Entendido!';
  let mood: 'happy' | 'cheer' | 'wink' = 'happy';

  switch (notice.kind) {
    case 'welcome':
      title = `¡Hola, ${profile.name}!`;
      text = 'Soy Techy. Primero practicaremos maximizar, minimizar y cerrar una ventana. Después empezará la lección de mouse en Computación. Cada reto abrirá nuevas carpetas. Puedes repetir, ganar estrellas y comprar premios con tus Bytes. ¡Vamos paso a paso!';
      button = 'Empezar con las ventanas';
      break;
    case 'locked':
      title = `${notice.app.name}: tu próximo descubrimiento`;
      text = notice.reason;
      button = 'Ir al mouse';
      mood = 'wink';
      break;
    case 'soon':
      title = notice.app.name;
      text = `${notice.app.soon ?? ''} ¡Pronto tendremos más actividades!`;
      mood = 'wink';
      break;
    case 'unlock':
      title = FEATURE_INFO[notice.feature].title;
      text = FEATURE_INFO[notice.feature].text;
      button = '¡Probar!';
      mood = 'cheer';
      break;
    case 'rank':
      title = '¡Nuevo rango!';
      text = `¡Ahora eres ${notice.name}!${notice.next ? ` Sigue ganando Bytes para llegar a ${notice.next}.` : ' ¡Llegaste al rango más alto!'}`;
      button = '¡Genial!';
      mood = 'cheer';
      break;
    case 'nosave':
      title = '¡Atención, adultos!';
      text =
        'Este navegador no está guardando el progreso. Guarda una copia en Ajustes, Para adultos.';
      mood = 'wink';
      break;
  }

  return (
    <Modal label={title} onClose={notice.kind === 'welcome' ? onContinue : onClose} className="notice">
      <FoxSays title={title} text={text} mood={mood} foxSize={120}>
        {notice.kind === 'locked' && <button type="button" className="btn btn-ghost" onClick={onClose}>Volver</button>}
        <button type="button" className="btn btn-leaf" onClick={onContinue} autoFocus>
          {button}
        </button>
      </FoxSays>
    </Modal>
  );
}
