import { useRef, useState, type ComponentType } from 'react';
import { sfx } from '../../core/sound';
import { stopSpeaking } from '../../core/speech';
import { Emoji } from '../../os/Emoji';
import { useOs, type CompleteResult } from '../../os/osContext';
import { starsForMistakes, type LevelProps, type Tier } from '../shared/levelTypes';
import { LevelIntro, LevelMap, LevelTop, ResultScreen } from '../shared/LevelUi';
import { BilderPost } from './BilderPost';
import { CHAPTERS, TIER_AGES, tierForAge, type InternetChapter, type InternetChapterId } from './chapters';
import { Meer } from './Meer';
import { Netz } from './Netz';
import { Schloss } from './Schloss';
import { Telefonbuch } from './Telefonbuch';
import { InternetAdvanced } from './AdvancedChallenges';
import { NatureArt } from '../naturales/NatureArt';
import { Icon } from '../../os/Icon';
import '../animales/searchIntegration.css';

const GAMES: Record<InternetChapterId, ComponentType<LevelProps>> = {
  netz: Netz,
  post: BilderPost,
  meer: Meer,
  telefonbuch: Telefonbuch,
  schloss: Schloss,
};

type View =
  | { name: 'map' }
  | { name: 'intro'; level: InternetChapter; tier: Tier }
  | { name: 'play'; level: InternetChapter; tier: Tier; run: number }
  | { name: 'result'; level: InternetChapter; tier: Tier; mistakes: number; result: CompleteResult };

export default function InternetApp() {
  const os = useOs();
  const progress = os.profile.progress.internet ?? {};
  const [view, setView] = useState<View>({ name: 'map' });
  const finished = useRef(false), runNumber = useRef(0);
  const ageTier = tierForAge(os.profile.age);

  const starsOf = (id: string) => progress[id]?.stars ?? 0;
  const isUnlocked = (i: number) => os.allOpen || os.group === 'gross' || i === 0 || starsOf(CHAPTERS[i - 1].id) > 0;
  const completedTier = (id: string) => progress[id]?.completedTier ?? starsOf(id);
  const maxTier = (level: InternetChapter): Tier => Math.min(6, Math.max(completedTier(level.id) + 1, ageTier)) as Tier;
  const openTiers = (level: InternetChapter): Tier => (os.allOpen ? 6 : maxTier(level));
  const play = (level: InternetChapter, tier: Tier) => {
    stopSpeaking();
    finished.current = false;
    setView({ name: 'play', level, tier, run: ++runNumber.current });
  };

  const openIntro = (level: InternetChapter) => {
    sfx.tap();
    setView({ name: 'intro', level, tier: maxTier(level) });
  };

  const toMap = () => {
    stopSpeaking();
    setView({ name: 'map' });
  };

  if (view.name === 'map') {
    return (
      <div className="app-scroll">
        <section className="internet-dictionary-link"><NatureArt kind="capibara" size={80}/><div><h3>Explora el diccionario de animales</h3><p>Practica una búsqueda, abre una ficha y guarda lo que descubriste en Descargas.</p></div><button className="btn btn-leaf" onClick={()=>os.openApp('browser',{tab:'animales'})}><Icon name="search" size={22}/> Buscar animales</button></section>
        <LevelMap
          title="¿Qué es Internet?"
          intro="Viaja desde el router por todo el mundo. Cada reto tiene seis niveles; cada error resta una estrella del intento. Las direcciones de las páginas son inventadas para practicar."
          levels={CHAPTERS}
          progress={progress}
          isUnlocked={isUnlocked}
          onPick={(l) => openIntro(l as InternetChapter)}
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
        illustration={<Emoji name={level.icon} size={112} />}
        tiers={{ hints: level.tiers, maxTier: openTiers(level), stars: starsOf(level.id), completedTier: completedTier(level.id), notes: TIER_AGES }}
        tier={tier}
        onTier={(t) => setView({ name: 'intro', level, tier: t })}
        onStart={() => play(level, tier)}
        onBack={toMap}
      />
    );
  }

  if (view.name === 'play') {
    const { level, tier, run } = view;
    const Game = GAMES[level.id];
    const finish = (mistakes = 0) => {
      if (finished.current) return;
      finished.current = true;
      const stars = starsForMistakes(mistakes);
      const result = os.completeLevel('internet', level.id, stars, undefined, undefined, tier);
      if (stars > 0) sfx.success();
      setView({ name: 'result', level, tier, result, mistakes });
    };
    return (
      <div className="level-play">
        <LevelTop level={level} tier={tier} speakText={`${level.intro} Nivel ${tier}: ${level.tiers[tier - 1]}`} onBack={toMap} />
        <div className="level-stage">
          {tier > 3
            ? <InternetAdvanced key={run} chapter={level.id} tier={tier} onDone={finish}/>
            : <Game key={run} tier={tier} onDone={finish}/>}
        </div>
      </div>
    );
  }

  const { level, tier, result, mistakes } = view;
  const index = CHAPTERS.findIndex((l) => l.id === level.id);
  const nextLevel = CHAPTERS[index + 1];
  const next =
    tier < 6
      ? { label: `Nivel ${tier + 1}`, onClick: () => play(level, (tier + 1) as Tier) }
      : nextLevel
        ? { label: nextLevel.title, onClick: () => openIntro(nextLevel) }
        : undefined;

  return (
    <div className="app-scroll">
      <ResultScreen
        level={level}
        result={result}
        mistakes={mistakes}
        detail={level.lessons[tier - 1]}
        next={next}
        onReplay={() => play(level, tier)}
        onMap={toMap}
      />
    </div>
  );
}
