import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { formatBytes } from '../../core/bytes';
import type { LevelRecord } from '../../core/profile';
import { speak } from '../../core/speech';
import { Emoji } from '../../os/Emoji';
import { FEATURE_INFO } from '../../os/features';
import { Fox } from '../../os/Fox';
import { FoxSays } from '../../os/FoxSays';
import { ByteIcon, Icon, Stars } from '../../os/Icon';
import { MouseHint, type MouseAction } from '../../os/MouseHint';
import type { CompleteResult } from '../../os/osContext';
import { TIERS, type MapLevel, type Tier } from './levelTypes';

// ---------------------------------------------------------------------------
// Level-Ruta
// ---------------------------------------------------------------------------

interface MapProps {
  title: string;
  intro: string;
  levels: MapLevel[];
  progress: Record<string, LevelRecord>;
  isUnlocked: (index: number) => boolean;
  onPick: (level: MapLevel) => void;
  /** Zusatz unter dem Titel, z. B. „ab 6" */
  badge?: (level: MapLevel) => string | undefined;
}

export function LevelMap({ title, intro, levels, progress, isUnlocked, onPick, badge }: MapProps) {
  const nextIndex = levels.findIndex((l, i) => isUnlocked(i) && (progress[l.id]?.stars ?? 0) === 0);
  return (
    <div className="level-map">
      <div className="level-map-head">
        <Fox size={84} />
        <div>
          <h2>{title}</h2>
          <p>{intro}</p>
        </div>
      </div>
      <ol className="level-grid">
        {levels.map((level, i) => {
          const unlocked = isUnlocked(i);
          const stars = progress[level.id]?.stars ?? 0;
          const extra = badge?.(level);
          return (
            <li key={level.id}>
              <button
                type="button"
                className={['level-card', unlocked ? '' : 'is-locked', i === nextIndex ? 'is-next' : ''].filter(Boolean).join(' ')}
                style={{ '--lvl': level.color } as CSSProperties}
                onClick={() => unlocked && onPick(level)}
                aria-disabled={!unlocked}
                aria-label={unlocked ? `${level.title}: ${level.skill}` : `${level.title} – bloqueado`}
              >
                <span className="level-num">{i + 1}</span>
                <span className="level-icon">
                  <Emoji name={level.icon} size={64} />
                  {!unlocked && (
                    <span className="level-lock">
                      <Icon name="lock" size={26} stroke={3} />
                    </span>
                  )}
                </span>
                <span className="level-title">{level.title}</span>
                <span className="level-skill">{level.skill}</span>
                {extra && <span className="level-badge">{extra}</span>}
                <Stars count={stars} size={24} />
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Einleitung eines Levels
// ---------------------------------------------------------------------------

interface IntroProps {
  level: MapLevel;
  text: string;
  mouse?: MouseAction;
  /** Eigenes Bild statt der Maus, z. B. Tasten */
  illustration?: ReactNode;
  /** Stufen-Auswahl: höchste freie Stufe und Hinweise je Stufe */
  tiers?: { hints: readonly string[]; maxTier: Tier; stars: number; completedTier?: number; notes?: readonly string[] };
  tier?: Tier;
  onTier?: (t: Tier) => void;
  onStart: () => void;
  onBack: () => void;
}

export function LevelIntro({ level, text, mouse, illustration, tiers, tier = 1, onTier, onStart, onBack }: IntroProps) {
  const hint = tiers ? tiers.hints[tier - 1] : undefined;
  return (
    <div className="level-intro" style={{ '--lvl': level.color } as CSSProperties}>
      <button type="button" className="btn btn-ghost btn-small level-back" onClick={onBack}>
        <Icon name="back" size={20} /> Ruta
      </button>
      <div className="level-intro-main">
        <FoxSays title={level.title} text={hint ? `${text} ${tiers && tiers.maxTier > 1 ? `Nivel ${tier}: ${hint}` : ''}` : text} foxSize={120}>
          <button type="button" className="btn btn-leaf btn-big" onClick={onStart} autoFocus>
            <Icon name="play" size={26} /> ¡Vamos!
          </button>
        </FoxSays>
        {(illustration || mouse) && (
          <div className="level-intro-mouse">{illustration ?? (mouse && <MouseHint action={mouse} size={104} />)}</div>
        )}
      </div>
      {tiers && (
        <div className="tier-pick" role="group" aria-label="Elegir nivel">
          {TIERS.map((t) => {
            const open = t <= tiers.maxTier;
            return (
              <button
                key={t}
                type="button"
                className={['tier-chip', t === tier ? 'is-current' : '', open ? '' : 'is-locked'].filter(Boolean).join(' ')}
                onClick={() => open && onTier?.(t)}
                aria-disabled={!open}
                aria-pressed={t === tier}
              >
                <span>Nivel {t}</span>
                {tiers.notes && <small className="tier-note">{tiers.notes[t - 1]}</small>}
                {open ? (tiers.completedTier !== undefined ? <span>{tiers.completedTier >= t ? "✓ Superado" : "¡Vamos!"}</span> : <Stars count={tiers.stars >= t ? t : 0} max={t} size={18} />) : <Icon name="lock" size={18} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Leiste über dem laufenden Level
// ---------------------------------------------------------------------------

interface TopProps {
  level: MapLevel;
  tier?: Tier;
  speakText: string;
  onBack: () => void;
  children?: ReactNode;
}

export function LevelTop({ level, tier, speakText, onBack, children }: TopProps) {
  return (
    <div className="level-top" style={{ '--lvl': level.color } as CSSProperties}>
      <button type="button" className="btn btn-ghost btn-small" onClick={onBack} aria-label="Volver a la ruta">
        <Icon name="back" size={20} /> Ruta
      </button>
      <span className="level-top-title">
        <Emoji name={level.icon} size={32} />
        {level.title}
        {tier && <span className="chip">Nivel {tier}</span>}
      </span>
      <div className="level-top-extra">{children}</div>
      <button
        type="button"
        className="icon-btn speak-btn"
        onClick={() => speak(speakText, { force: true })}
        aria-label="Escuchar instrucciones"
        title="Escuchar instrucciones"
      >
        <Icon name="speaker" size={26} />
      </button>
    </div>
  );
}

/** Fortschritt als Reihe von Punkten. */
export function ProgressDots({ states }: { states: ('todo' | 'ok' | 'miss' | 'now')[] }) {
  return (
    <span className="progress-dots" aria-label={`${states.filter((s) => s === 'ok' || s === 'miss').length} de ${states.length}`}>
      {states.map((s, i) => (
        <span key={i} className={`dot dot-${s}`} />
      ))}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Ergebnis
// ---------------------------------------------------------------------------

interface ResultProps {
  level: MapLevel;
  result: CompleteResult;
  /** z. B. „8 von 10 richtig" */
  detail?: string;
  mistakes?: number;
  next?: { label: string; onClick: () => void };
  onReplay: () => void;
  onMap: () => void;
}

const PRAISE = ['¡Súper!', '¡Genial!', '¡Bien hecho!', '¡Excelente!', 'Wow!', '¡Muy bien!'];

export function ResultScreen({ level, result, detail, mistakes, next, onReplay, onMap }: ResultProps) {
  const praise = result.stars === 0 ? '¡Sigamos practicando!' : PRAISE[(level.title.length + result.best) % PRAISE.length];
  useEffect(() => {
    speak(`${praise} ${detail ?? ''} Ganaste ${formatBytes(result.bytes)}.`);
  }, [praise, detail, result.bytes]);

  return (
    <div className="result" style={{ '--lvl': level.color } as CSSProperties}>
      <Fox size={130} mood="cheer" className="result-fox" />
      <h2>{praise}</h2>
      {detail && <p className="result-detail">{detail}</p>}
      <div className="result-stars">
        <Stars count={result.stars} size={64} />
      </div>
      {mistakes !== undefined && <p className="result-detail">{mistakes} {mistakes === 1 ? "error" : "errores"} · {mistakes === 0 ? "¡Muy cuidadoso!" : "¡Sigue practicando! Puedes mejorar tus estrellas."} {result.stars} de 3 estrellas{result.best > result.stars ? ` · Récord: ${result.best}` : ""}</p>}
      <div className="result-bytes">
        <ByteIcon size={46} />
        <span>+{formatBytes(result.bytes)}</span>
      </div>
      {result.unlocked && (
        <p className="result-unlock">
          <Emoji name={FEATURE_INFO[result.unlocked].icon} size={36} />
          {FEATURE_INFO[result.unlocked].title}
        </p>
      )}
      <div className="result-actions">
        {next && result.stars > 0 && (
          <button type="button" className="btn btn-leaf btn-big" onClick={next.onClick} autoFocus>
            {next.label} <Icon name="next" size={26} />
          </button>
        )}
        <button type="button" className="btn btn-sky" onClick={onReplay}>
          <Icon name="replay" size={22} /> Repetir
        </button>
        <button type="button" className="btn btn-ghost" onClick={onMap}>
          <Icon name="grid" size={22} /> Ruta
        </button>
      </div>
    </div>
  );
}

/** Kurzer Hinweis oben im Level, z. B. „Nimm die linke Maustaste!" */
export function LevelHint({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <div className="level-hint" role="status" key={text}>
      {text}
    </div>
  );
}
