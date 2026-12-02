import { useState } from 'react';
import { enterFullscreen, hasFinePointer } from '../core/fullscreen';
import { prefersReducedMotion, useTimeouts } from '../core/hooks';
import { sfx, unlockAudio } from '../core/sound';
import { initSpeech } from '../core/speech';
import { Fox } from './Fox';
import { Icon } from './Icon';

const TIPS = ['Despertando…', 'Contando Bytes…', 'Preparando ventanas…'];

/** Der ausgeschaltete Computer. Der Einschaltknopf zeigt das echte Power-Symbol. */
export function Boot({ onStarted }: { onStarted: () => void }) {
  const [starting, setStarting] = useState(false);
  const [tip, setTip] = useState(0);
  const later = useTimeouts();

  const start = () => {
    if (starting) return;
    // Ton, Sprache und Vollbild brauchen eine Nutzeraktion – der Klick hier ist sie.
    unlockAudio();
    initSpeech();
    void enterFullscreen();
    sfx.boot();
    setStarting(true);
    const total = prefersReducedMotion() ? 700 : 2600;
    later(() => setTip(1), total * 0.35);
    later(() => setTip(2), total * 0.68);
    later(onStarted, total);
  };

  return (
    <div className={starting ? 'boot is-starting' : 'boot'}>
      {starting ? (
        <div className="boot-splash" role="status">
          <Fox size={150} mood="wink" className="boot-fox" />
          <h1>Techy OS</h1>
          <div className="boot-bar">
            <span />
          </div>
          <p className="boot-tip">{TIPS[tip]}</p>
        </div>
      ) : (
        <>
          <div className="boot-brand">
            <Fox size={56} />
            <span>Techy OS</span>
          </div>
          <button type="button" className="power-btn" onClick={start} aria-label="Encender computadora" autoFocus>
            <Icon name="power" size={86} stroke={3.2} />
          </button>
          <p className="boot-label">Encender</p>
          {!hasFinePointer() && (
            <p className="boot-note">Usa una computadora con mouse y teclado.</p>
          )}
          <p className="boot-foot">Sin anuncios · tu progreso se guarda en este equipo</p>
        </>
      )}
    </div>
  );
}
