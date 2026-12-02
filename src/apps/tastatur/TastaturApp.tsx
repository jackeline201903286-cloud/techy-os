import { PracticeHub } from '../techy/PracticeHub';
import { KEYBOARD_PRACTICE } from '../techy/PracticeGames';
import { useEffect, useState, type ComponentType } from 'react';
import { starsForMistakes } from '../shared/levelTypes';
import { ScoredGame } from '../shared/ScoredGame';
import { sfx } from '../../core/sound';
import { stopSpeaking } from '../../core/speech';
import { useOs, type CompleteResult } from '../../os/osContext';
import type { LevelProps, Tier } from '../shared/levelTypes';
import { LevelIntro, LevelMap, LevelTop, ResultScreen } from '../shared/LevelUi';
import { Huepfhase } from './Huepfhase';
import { KeyCaps } from './Keyboard';
import { detectLayout } from './layout';
import { TASTATUR_LEVELS, type TastaturLevel, type TastaturLevelId } from './levels';
import { Pfeilweg } from './Pfeilweg';
import { Sternenregen } from './Sternenregen';
import { Tastenzoo } from './Tastenzoo';
import { Tippprofi } from './Tippprofi';
import { Woerter } from './Woerter';
import { Zehnfinger } from './Zehnfinger';
import { ConceptCard } from '../shared/ConceptCard';
import { Icon } from '../../os/Icon';

const GAMES: Record<TastaturLevelId, ComponentType<LevelProps>> = {
  tastenzoo: Tastenzoo,
  huepfhase: Huepfhase,
  pfeilweg: Pfeilweg,
  sternenregen: Sternenregen,
  woerter: Woerter,
  zehnfinger: Zehnfinger,
  tippprofi: Tippprofi,
};

type View =
  | { name: 'map' }
  | { name: 'intro'; level: TastaturLevel; tier: Tier }
  | { name: 'play'; level: TastaturLevel; tier: Tier; run: number }
  | { name: 'result'; level: TastaturLevel; tier: Tier; mistakes: number; result: CompleteResult; score?: number };

export default function TastaturApp() {
  const os = useOs();
  const progress = os.profile.progress.tastatur ?? {};
  const [view, setView] = useState<View>({ name: 'map' });
  const [practice,setPractice]=useState(false);
  const [layout, setLayout] = useState<'de' | 'other' | 'unknown'>('unknown');

  useEffect(() => {
    let alive = true;
    void detectLayout().then((l) => {
      if (alive) setLayout(l);
    });
    return () => {
      alive = false;
    };
  }, []);

  const starsOf = (id: string) => progress[id]?.stars ?? 0;
  const isUnlocked = (i: number) => os.allOpen || i === 0 || starsOf(TASTATUR_LEVELS[i - 1].id) > 0;
  const completedTier = (id: string) => progress[id]?.completedTier ?? starsOf(id);
  const maxTier = (level: TastaturLevel): Tier => Math.min(6, completedTier(level.id) + 1) as Tier;
  const openTiers = (level: TastaturLevel): Tier => (os.allOpen ? 6 : maxTier(level));

  const openIntro = (level: TastaturLevel) => {
    sfx.tap();
    setView({ name: 'intro', level, tier: maxTier(level) });
  };

  const toMap = () => {
    stopSpeaking();
    setView({ name: 'map' });
  };

  if (practice) return <PracticeHub appId="tastatur" title="Más retos de teclado" sections={KEYBOARD_PRACTICE} onBack={()=>setPractice(false)}/>;

  if (view.name === 'map') {
    const best = progress.tippprofi?.best;
    return (
      <div className="app-scroll">
        <ConceptCard appId="tastatur" />
        <div className="techy-practice-link"><button className="btn btn-sky btn-big" onClick={()=>{stopSpeaking();setPractice(true)}}><Icon name="plus" size={24}/> Más retos de teclado</button></div>
        <LevelMap
          title="Teclado"
          intro="Encuentra letras, usa las flechas y escribe palabras. ¡Avanza a tu ritmo!"
          levels={TASTATUR_LEVELS}
          progress={progress}
          isUnlocked={isUnlocked}
          onPick={(l) => openIntro(l as TastaturLevel)}
          badge={(l) => (l.id === 'tippprofi' && best ? `Récord: ${best} por minuto` : undefined)}
        />
        {layout === 'other' && (
          <p className="kb-layout-note">
            Nota para adultos: verifica que el teclado esté configurado en español latinoamericano.
          </p>
        )}
      </div>
    );
  }

  if (view.name === 'intro') {
    const { level, tier } = view;
    return (
      <LevelIntro
        level={level}
        text={level.intro}
        illustration={<KeyCaps codes={level.keys} />}
        tiers={{ hints: level.tiers, maxTier: openTiers(level), stars: starsOf(level.id), completedTier: completedTier(level.id) }}
        tier={tier}
        onTier={(t) => setView({ name: 'intro', level, tier: t })}
        onStart={() => {
          stopSpeaking();
          setView({ name: 'play', level, tier, run: Date.now() });
        }}
        onBack={toMap}
      />
    );
  }

  if (view.name === 'play') {
    const { level, tier, run } = view;
    const Game = GAMES[level.id];
    return (
      <div className="level-play">
        <LevelTop level={level} tier={tier} speakText={`${level.intro} Nivel ${tier}: ${level.tiers[tier - 1]}`} onBack={toMap} />
        <div className="level-stage">
          <ScoredGame
            key={run}
            Game={Game}
            tier={tier}
            onDone={(score, mistakes) => {
              const result = os.completeLevel('tastatur', level.id, starsForMistakes(mistakes), undefined, score, tier);
              sfx.success();
              setView({ name: 'result', level, tier, result, score, mistakes });
            }}
          />
        </div>
      </div>
    );
  }

  const { level, tier, result, score, mistakes } = view;
  const index = TASTATUR_LEVELS.findIndex((l) => l.id === level.id);
  const nextLevel = TASTATUR_LEVELS[index + 1];
  const next =
    result.stars===0?undefined:tier < 6
      ? { label: `Nivel ${tier + 1}`, onClick: () => setView({ name: 'play', level, tier: (tier + 1) as Tier, run: Date.now() }) }
      : nextLevel
        ? { label: nextLevel.title, onClick: () => openIntro(nextLevel) }
        : undefined;

  return (
    <div className="app-scroll">
      <ResultScreen
        level={level}
        result={result}
        mistakes={mistakes}
        detail={score ? `¡${score} teclas por minuto!` : `¡Nivel ${tier} completado!`}
        next={next}
        onReplay={() => setView({ name: 'play', level, tier, run: Date.now() })}
        onMap={toMap}
      />
    </div>
  );
}
