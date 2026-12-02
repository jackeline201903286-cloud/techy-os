import { markSeen, withFeature } from '../../core/profile';
import { WindowBasics } from './WindowBasics';
import { Icon } from '../../os/Icon';
import { PracticeHub } from '../techy/PracticeHub';
import { MOUSE_PRACTICE } from '../techy/PracticeGames';
import { useState, type ComponentType } from 'react';
import { starsForMistakes } from '../shared/levelTypes';
import { ScoredGame } from '../shared/ScoredGame';
import { sfx } from '../../core/sound';
import { stopSpeaking } from '../../core/speech';
import { useOs, useWindow, type CompleteResult } from '../../os/osContext';
import type { LevelProps, Tier } from '../shared/levelTypes';
import { LevelIntro, LevelMap, LevelTop, ResultScreen } from '../shared/LevelUi';
import { Ballons } from './Ballons';
import { Bienenweg } from './Bienenweg';
import { FensterProfi } from './FensterProfi';
import { Farbenzauber } from './Farbenzauber';
import { Fuettern } from './Fuettern';
import { Geschenke } from './Geschenke';
import { MAUS_LEVELS, type MausLevel, type MausLevelId } from './levels';
import { Taschenlampe } from './Taschenlampe';
import { Tauchgang } from './Tauchgang';
import { ConceptCard } from '../shared/ConceptCard';

const GAMES: Record<MausLevelId, ComponentType<LevelProps>> = {
  taschenlampe: Taschenlampe,
  ballons: Ballons,
  geschenke: Geschenke,
  fuettern: Fuettern,
  weg: Bienenweg,
  farben: Farbenzauber,
  tauchgang: Tauchgang,
  fenster: FensterProfi,
};

type View =
  | { name: 'windows' }
  | { name: 'map' }
  | { name: 'intro'; level: MausLevel; tier: Tier }
  | { name: 'play'; level: MausLevel; tier: Tier; run: number }
  | { name: 'result'; level: MausLevel; tier: Tier; mistakes: number; result: CompleteResult };

export default function MausApp() {
  const os = useOs();
  const win = useWindow();
  const progress = os.profile.progress.maus ?? {};
  const [view, setView] = useState<View>(() => !os.allOpen && !os.profile.seen.includes('window-basics') && !os.profile.features.includes('windowControls')
    ? {name:'windows'} : win.params.tab === 'primer-paso' ? {name:'intro',level:MAUS_LEVELS[0],tier:1} : {name:'map'});
  const [practice,setPractice]=useState(false);

  const starsOf = (id: string) => progress[id]?.stars ?? 0;
  // Große Kinder dürfen springen; die Kleinen gehen Schritt für Schritt.
  const isUnlocked = (i: number) => os.allOpen || i === 0 || starsOf(MAUS_LEVELS[i - 1].id) > 0;
  const completedTier = (id: string) => progress[id]?.completedTier ?? starsOf(id);
  const maxTier = (level: MausLevel): Tier => Math.min(6, completedTier(level.id) + 1) as Tier;
  const openTiers = (level: MausLevel): Tier => (os.allOpen ? 6 : maxTier(level));

  const openIntro = (level: MausLevel) => {
    sfx.tap();
    setView({ name: 'intro', level, tier: maxTier(level) });
  };

  const toMap = () => {
    stopSpeaking();
    setView({ name: 'map' });
  };

  if (view.name === 'windows') return <WindowBasics onDone={() => { os.update(p=>markSeen(withFeature(p,'windowControls'),'window-basics')); setView({name:'intro',level:MAUS_LEVELS[0],tier:1}); }}/>;

  if (practice) return <PracticeHub appId="maus" title="Más retos de mouse" sections={MOUSE_PRACTICE} onBack={()=>setPractice(false)}/>;

  if (view.name === 'map') {
    return (
      <div className="app-scroll">
        <ConceptCard appId="maus" />
        <div className="techy-practice-link"><button className="btn btn-leaf" onClick={()=>{stopSpeaking();setView({name:'windows'});}}><Icon name="maximize" size={22}/> Primeros pasos: ventanas</button></div>
        <div className="techy-practice-link"><button className="btn btn-sky btn-big" onClick={()=>{stopSpeaking();setPractice(true)}}><Icon name="plus" size={24}/> Más retos de mouse</button></div>
        <LevelMap
          title="Mouse"
          intro="Aprende a mover el mouse, hacer clic y usar ventanas. ¡Completa y repite los retos!"
          levels={MAUS_LEVELS}
          progress={progress}
          isUnlocked={isUnlocked}
          onPick={(l) => openIntro(l as MausLevel)}
        />
      </div>
    );
  }

  if (view.name === 'intro') {
    const { level, tier } = view;
    return (
      <LevelIntro
        level={level}
        text={level.intro}
        mouse={level.mouse}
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
            onDone={(_score, mistakes) => {
              const result = os.completeLevel('maus', level.id, starsForMistakes(mistakes), level.unlocks, undefined, tier);
              sfx.success();
              setView({ name: 'result', level, tier, result, mistakes });
            }}
          />
        </div>
      </div>
    );
  }

  const { level, tier, result, mistakes } = view;
  const index = MAUS_LEVELS.findIndex((l) => l.id === level.id);
  const nextLevel = MAUS_LEVELS[index + 1];
  const next =
    tier < 6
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
        detail={`¡Nivel ${tier} completado!`}
        next={next}
        onReplay={() => setView({ name: 'play', level, tier, run: Date.now() })}
        onMap={toMap}
      />
    </div>
  );
}
