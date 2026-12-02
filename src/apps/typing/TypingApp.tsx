import { useEffect, useRef, useState } from 'react';
import { useOs, type CompleteResult } from '../../os/osContext';
import { Icon, StarIcon } from '../../os/Icon';
import { LearningIcon } from '../../os/TechyArt';
import { speak, stopSpeaking } from '../../core/speech';
import { sfx } from '../../core/sound';
import { insertedMistakes, typingPrompts, typingResult, typingTierOpen, TYPING_LESSONS, type TypingMode, type TypingTier } from './model';
import './typing.css';
import { TIERS } from '../shared/levelTypes';

interface Session { mode: TypingMode; tier: TypingTier; prompts: string[]; index: number; typed: string; mistakes: number }
interface Result { reward: CompleteResult; accuracy: number; wordsPerMinute: number; mistakes: number; mode: TypingMode; tier: TypingTier }
const MODES = [
  { id:'letters' as const, title:'Encuentra y escribe', subtitle:'Letras, mayúsculas, ñ y tildes.', sample:'Aa Ññ' },
  { id:'words' as const, title:'Palabra por palabra', subtitle:'Palabras cortas y otras más largas.', sample:'niño' },
  { id:'sentences' as const, title:'Pequeñas frases', subtitle:'Espacios, mayúsculas y signos.', sample:'¡Hola!' },
];
const TITLES: Record<TypingMode,string> = { letters:'Letras', words:'Palabras', sentences:'Frases', challenge:'Reto de precisión' };

export default function TypingApp() {
  const os = useOs();
  const [tab,setTab] = useState<'practice'|'challenges'|'lessons'>('practice');
  const [tier,setTier] = useState<TypingTier>(1);
  const [session,setSession] = useState<Session|null>(null);
  const [result,setResult] = useState<Result|null>(null);
  const [hint,setHint] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const started = useRef<number|null>(null);
  const awarded = useRef(false);
  const composing = useRef(false);
  const previousInput = useRef('');
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => { input.current?.focus(); }, [session?.index]);

  const start = (mode: TypingMode, chosen = tier) => {
    if(!typingTierOpen(os.profile.progress.typing,mode,chosen,os.allOpen))return;
    setTier(chosen);
    stopSpeaking();
    started.current = null;
    awarded.current = false;
    composing.current = false;
    previousInput.current = '';
    setResult(null); setHint('');
    setSession({ mode, tier: chosen, prompts: typingPrompts(mode,chosen), index:0, typed:'', mistakes:0 });
  };
  const leave = () => { stopSpeaking(); composing.current = false; previousInput.current = ''; setSession(null); setResult(null); setHint(''); };
  const updateInput = (value: string) => {
    if (!session || awarded.current) return;
    if (started.current === null && value) started.current = performance.now();
    const next = value.normalize('NFC').slice(0, session.prompts[session.index].length + 8);
    const extra = insertedMistakes(previousInput.current, next, session.prompts[session.index]);
    previousInput.current = next;
    setSession((s) => s ? { ...s, typed:next, mistakes:s.mistakes + extra } : s);
    setHint(extra ? 'Mira la letra marcada. Puedes corregir con Retroceso.' : '');
  };
  const advance = () => {
    if (!session || composing.current || session.typed !== session.prompts[session.index] || awarded.current) return;
    if (session.index < session.prompts.length - 1) {
      sfx.tap(); previousInput.current = '';
      setSession({ ...session, index:session.index + 1, typed:'' });
      setHint('');
      return;
    }
    awarded.current = true;
    const seconds = (performance.now() - (started.current ?? performance.now())) / 1000;
    const metrics = typingResult(session.prompts.join('').length, session.mistakes, seconds);
    const reward = os.completeLevel('typing', `${session.mode}-${session.tier}`, metrics.stars, undefined, metrics.wordsPerMinute, session.tier);
    setResult({ ...metrics, reward, mistakes:session.mistakes, mode:session.mode, tier:session.tier });
    setSession(null); sfx.success();
  };

  if (result) return <div className="typing-page app-scroll"><section className="typing-result"><LearningIcon kind="keyboard" size={100}/><h1>{result.reward.stars>0?'¡Lo lograste!':'¡Sigamos practicando!'}</h1><div aria-label={`${result.reward.stars} estrellas`}>{[1,2,3].map(n => <StarIcon key={n} size={44} filled={result.reward.stars >= n}/>)}</div><p><strong>{result.accuracy}% de precisión</strong> · {result.mistakes} letras por corregir durante el reto</p><p>{result.wordsPerMinute} palabras por minuto · +{result.reward.bytes} Bytes</p><p>Cada equivocación resta una estrella del intento. Puedes repetir sin prisa.</p><div className="typing-actions"><button className="btn btn-leaf" onClick={() => start(result.mode,result.tier)}>Repetir</button>{result.reward.stars>0&&result.tier<6&&<button className="btn btn-sky" onClick={()=>start(result.mode,(result.tier+1)as TypingTier)}>Nivel {result.tier+1}</button>}<button className="btn btn-ghost" onClick={leave}>Elegir otro ejercicio</button></div></section></div>;

  if (session) {
    const target = session.prompts[session.index];
    const done = session.typed === target;
    return <div className="typing-page app-scroll"><header className="typing-head"><button className="btn btn-ghost" onClick={leave}><Icon name="back" size={22}/> Volver</button><div><h1>{TITLES[session.mode]} · nivel {session.tier}</h1><p>Ejercicio {session.index + 1} de {session.prompts.length} · {Math.max(0,3-session.mistakes)} de 3 estrellas</p></div></header>
      <div className="typing-progress" role="progressbar" aria-label="Progreso del ejercicio" aria-valuemin={0} aria-valuemax={session.prompts.length} aria-valuenow={session.index}><span style={{width:`${session.index/session.prompts.length*100}%`}}/></div>
      <section className="typing-work"><p className="typing-prompt-label">Escribe lo que ves. Puedes corregir y tomarte tu tiempo.</p>
        <div className="typing-target" aria-label={`Texto para escribir: ${target}`}>{[...target].map((c,i) => <span key={i} aria-hidden="true" className={i < session.typed.length ? session.typed[i] === c ? 'is-correct' : 'is-wrong' : i === session.typed.length ? 'is-current' : ''}>{c === ' ' ? '\u00a0' : c}</span>)}</div>
        <label className="typing-input-label" htmlFor="typing-entry">Escribe aquí</label><input ref={input} id="typing-entry" className="typing-entry" value={session.typed} autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false} aria-describedby="typing-feedback" onChange={e => { if (composing.current) setSession(s => s ? {...s,typed:e.target.value} : s); else updateInput(e.target.value); }} onCompositionStart={() => {composing.current=true;}} onCompositionEnd={e => {composing.current=false;updateInput(e.currentTarget.value);}} onPaste={e => {e.preventDefault();setHint('En este ejercicio escribimos con el teclado. Prueba letra por letra.');}} onDrop={e => e.preventDefault()} onKeyDown={e => {if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();advance();}}}/>
        <p id="typing-feedback" className={done?'typing-feedback is-done':'typing-feedback'} aria-live="polite">{done?'¡Bien escrito! Presiona Enter o continúa.':hint || 'La ñ, las tildes, los espacios y las mayúsculas también cuentan.'}</p>
        <div className="typing-actions"><button className="btn btn-leaf btn-big" disabled={!done} onClick={advance}>{session.index===session.prompts.length-1?'Terminar reto':'Continuar'} <Icon name="next" size={24}/></button><button className="btn btn-ghost" onClick={() => speak(target,{force:true})}><Icon name="speaker" size={20}/> Escuchar</button></div>
      </section></div>;
  }

  return <div className="typing-page app-scroll"><header className="typing-head"><LearningIcon kind="keyboard" size={86}/><div><span className="typing-eyebrow">ESCRIBE A TU RITMO</span><h1>Typing</h1><p>Practica, mejora tu precisión y gana Bytes.</p></div></header>
    <nav className="typing-tabs" aria-label="Secciones de typing">{[['practice','Ejercicios'],['challenges','Retos'],['lessons','Lecciones opcionales']].map(([id,label]) => <button key={id} className={tab===id?'is-active':''} onClick={()=>{stopSpeaking();setTab(id as typeof tab);}} aria-pressed={tab===id}>{label}</button>)}</nav>
    {tab!=='lessons' && <div className="typing-levels"><strong>Dificultad:</strong>{TIERS.map(n=><button key={n} className={tier===n?'btn btn-sky':'btn btn-ghost'} aria-pressed={tier===n} onClick={()=>setTier(n)}>Nivel {n}</button>)}<small>Completa cada nivel con al menos una estrella para abrir el siguiente.</small></div>}
    {tab==='practice' && <div className="typing-grid">{MODES.map(mode=><button key={mode.id} className="typing-card" data-mode={mode.id} disabled={!typingTierOpen(os.profile.progress.typing,mode.id,tier,os.allOpen)} onClick={()=>start(mode.id)}><span className="typing-sample" aria-hidden="true">{mode.sample}</span><strong>{mode.title}</strong><p>{mode.subtitle}</p><span>{typingTierOpen(os.profile.progress.typing,mode.id,tier,os.allOpen)?`Practicar · nivel ${tier}`:`Completa el nivel ${tier-1} de este ejercicio`}</span></button>)}</div>}
    {tab==='challenges' && <section className="typing-challenge"><LearningIcon kind="route" size={88}/><div><h2>Reto de precisión</h2><p>Combina letras, palabras y frases. Completa ocho pasos y supera tu mejor resultado. No hay límite de tiempo.</p><p>Tu mejor resultado: {os.profile.progress.typing?.[`challenge-${tier}`]?.best ?? 0} palabras por minuto.</p><button className="btn btn-leaf btn-big" disabled={!typingTierOpen(os.profile.progress.typing,'challenge',tier,os.allOpen)} onClick={()=>start('challenge')}>{typingTierOpen(os.profile.progress.typing,'challenge',tier,os.allOpen)?`Comenzar reto · nivel ${tier}`:`Completa el reto de nivel ${tier-1}`}</button></div></section>}
    {tab==='lessons' && <><p className="typing-optional">Estas lecciones son de apoyo. Puedes saltarlas y entrar directamente a Ejercicios o Retos.</p><div className="typing-lessons">{TYPING_LESSONS.map((lesson,i)=><details key={lesson.title}><summary>{i+1}. {lesson.title}</summary><p>{lesson.text}</p><p><strong>{lesson.task}</strong></p><button className="btn btn-ghost btn-small" onClick={()=>speak(`${lesson.title}. ${lesson.text} ${lesson.task}`,{force:true})}><Icon name="speaker" size={18}/> Escuchar</button></details>)}</div><button className="btn btn-leaf" onClick={()=>setTab('practice')}>Ir a practicar</button></>}
  </div>;
}
