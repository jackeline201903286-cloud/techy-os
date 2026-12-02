import { useEffect, useRef, useState, type ComponentType } from 'react';
import type { Feature, Stars } from '../../core/profile';
import type { EmojiName } from '../../core/emoji';
import { speak, stopSpeaking } from '../../core/speech';
import { Emoji } from '../../os/Emoji';
import { ByteIcon, Icon, StarIcon } from '../../os/Icon';
import { useOs } from '../../os/osContext';
import { starsForMistakes, TIERS, MAX_TIER, type Tier } from '../shared/levelTypes';
import { Fox } from '../../os/Fox';
import { ConceptCard } from '../shared/ConceptCard';
import type { GameFinish } from './MouseGames';
import { practiceLevelId, practiceTierOpen, suggestedPracticeTier } from './practiceProgress';
import './techy.css';
import './practice050.css';

export interface PracticeGameProps { onFinish: GameFinish; tier: Tier }
export type PracticeGame = {
  id: string; title: string; icon: EmojiName; description: string;
  Game: ComponentType<PracticeGameProps>;
  Art?: ComponentType<{ size?: number }>;
  levelDescriptions?: readonly string[];
  arcade?: boolean; free?: boolean; unlocks?: Feature;
};
export type PracticeSection = { title: string; games: readonly PracticeGame[] };
function StarsRow({ stars, big = false }: { stars: number; big?: boolean }) {
  return <span className={`practice-stars${big ? ' is-large' : ''}`} role="img" aria-label={`${stars} de 3 estrellas`}>
    {[1, 2, 3].map(n => <StarIcon key={n} filled={stars >= n} size={big ? 58 : 25}/>)}
  </span>;
}
export function PracticeHub({ appId, title, sections, onBack }: {
  appId: string; title: string; sections: readonly PracticeSection[]; onBack?: () => void;
}) {
  const os = useOs();
  const [game,setGame] = useState<PracticeGame|null>(null), [tier,setTier] = useState<Tier>(1), [run,setRun] = useState(0);
  const [result,setResult] = useState<{stars:Stars;bytes:number;errors:number;score?:number}|null>(null);
  const completed = useRef(false), progress = os.profile.progress[appId] ?? {};
  useEffect(() => () => stopSpeaking(), []);
  function start(g:PracticeGame, level?:Tier) {
    const nextTier = g.free || g.arcade ? 1 : level ?? suggestedPracticeTier(os.profile,appId,g.id);
    if (!g.free && !g.arcade && !practiceTierOpen(os.profile,appId,g.id,nextTier)) return;
    stopSpeaking(); completed.current=false; setResult(null); setGame(g); setTier(nextTier); setRun(n=>n+1);
    speak(`${g.description} ${g.levelDescriptions?.[nextTier-1] ?? ''}`);
  }
  function back() { stopSpeaking(); setGame(null); setResult(null); }
  function finish(errors:number,score?:number) {
    if (!game || game.free || completed.current) return;
    completed.current=true;
    const stars=starsForMistakes(errors), id=game.arcade?game.id:practiceLevelId(game.id,tier);
    const r=os.completeLevel(appId,id,stars,game.unlocks,score,tier);
    setResult({stars,bytes:r.bytes,errors,score}); if(stars>0)os.celebrate();
    speak(stars>0?`¡Muy bien! Ganaste ${r.bytes} Bytes.`:'Practicar te ayuda. Vuelve a intentarlo para conseguir estrellas.');
  }
  if (!game) return <div className="techy-page app-scroll practice-hub">
    {onBack&&<button className="btn btn-ghost" onClick={onBack}><Icon name="back" size={20}/> Ruta principal</button>}
    <header className="practice-welcome"><Fox size={102}/><div><span className="practice-eyebrow">APRENDE CON TECHY</span><h2>{title}</h2><p>Seis niveles por reto. Cada error resta una estrella del intento; tu récord se conserva.</p></div>
      <button className="btn btn-sky" onClick={()=>speak('Elige un reto. Cada actividad tiene seis niveles. Empiezas con tres estrellas y cada error quita una. Puedes repetir para mejorar. Los talleres libres y los juegos infinitos se exploran a tu ritmo.',{force:true})}><Icon name="speaker" size={21}/> Escuchar</button>
    </header><ConceptCard appId={appId}/>
    {sections.map(section=><section key={section.title}><h3 className="techy-category">{section.title}</h3><div className="techy-grid">{section.games.map((g,i)=>{
      const rec=progress[g.id],open=os.allOpen||g.arcade||g.free||i===0||!!rec?.stars||!!progress[section.games[i-1].id]?.stars,Art=g.Art;
      const completedLevels=TIERS.filter(t=>(progress[practiceLevelId(g.id,t)]?.stars??0)>0).length;
      return <button className="techy-tile" key={g.id} data-game={g.id} disabled={!open} onClick={()=>start(g)}>
        <span className="practice-art">{Art?<Art size={76}/>:<Emoji name={g.icon} size={68}/>}</span><strong>{g.title}</strong><small>{g.description}</small>
        {g.free?<span className="practice-free">Explora sin puntos</span>:open?<StarsRow stars={rec?.stars??0}/>:<Icon name="lock" size={24}/>}
        {!g.free&&<small>{!open?'Completa el reto anterior':g.arcade?`Sin límite${rec?.best?` · Récord: ${rec.best}`:''}`:`${completedLevels} de 6 niveles · ${rec?.plays?'Volver a practicar':'¡Vamos!'}`}</small>}
      </button>;
    })}</div></section>)}
  </div>;
  const Game=game.Game,section=sections.find(s=>s.games.some(g=>g.id===game.id));
  const next=section?.games[(section.games.findIndex(g=>g.id===game.id)??-1)+1];
  const id=game.arcade?game.id:practiceLevelId(game.id,tier);
  return <div className="techy-page app-scroll techy-center" data-active-game={game.id} data-tier={tier}>
    <div className="techy-gamebar"><button className="btn btn-ghost" onClick={back}><Icon name="back" size={20}/> Juegos</button><strong>{game.title}{!game.free&&!game.arcade?` · Nivel ${tier}`:''}</strong><button className="btn btn-sky" aria-label="Escuchar instrucciones" onClick={()=>speak(`${game.description} ${game.levelDescriptions?.[tier-1]??''}`,{force:true})}><Icon name="speaker" size={22}/> Escuchar</button></div>
    {!game.free&&!game.arcade&&<div className="practice-levels" role="group" aria-label="Seis niveles">{TIERS.map(t=><button key={t} className={`practice-level${t===tier?' is-current':''}`} aria-pressed={t===tier} disabled={!practiceTierOpen(os.profile,appId,game.id,t)} onClick={()=>start(game,t)}>Nivel {t}<StarsRow stars={progress[practiceLevelId(game.id,t)]?.stars??0}/></button>)}</div>}
    {!game.free&&!game.arcade&&game.levelDescriptions?.[tier-1]&&<p className="practice-level-hint">{game.levelDescriptions[tier-1]}</p>}
    {result?<div className="practice-result" role="region" aria-label="Resultado de la actividad"><Fox size={140} mood={result.stars>0?'cheer':'happy'}/><h2>{result.stars>0?'¡Lo lograste!':'¡Sigamos practicando!'}</h2>
      <StarsRow stars={result.stars} big/><p>{result.errors} {result.errors===1?'error':'errores'} · {result.stars} de 3 estrellas</p><h3 className="practice-reward"><ByteIcon size={32}/> +{result.bytes} Bytes</h3>
      {game.arcade&&result.score!==undefined&&<p>Puntos: {result.score} · Récord: {Math.max(progress[id]?.best??0,result.score)}</p>}
      <p>{result.stars===0?'Repite este nivel para conseguir una estrella y avanzar.':'Tu mejor resultado queda guardado. ¡Puedes volver a practicar!'}</p>
      <div className="practice-actions"><button className="btn btn-leaf btn-big" onClick={()=>start(game,tier)}><Icon name="replay" size={22}/> Repetir</button>
        {result.stars>0&&!game.arcade&&tier<MAX_TIER?<button className="btn btn-sky" onClick={()=>start(game,(tier+1)as Tier)}>Nivel {tier+1} <Icon name="next" size={20}/></button>:result.stars>0&&next?<button className="btn btn-sky" onClick={()=>start(next)}>Siguiente reto <Icon name="next" size={20}/></button>:null}
        <button className="btn btn-ghost" onClick={back}>Elegir otro reto</button></div>
    </div>:<Game key={run} onFinish={finish} tier={tier}/>}
  </div>;
}
