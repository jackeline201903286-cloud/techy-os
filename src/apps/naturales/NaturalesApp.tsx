import { useEffect, useMemo, useRef, useState } from 'react';
import { useOs } from '../../os/osContext';
import type { CompleteResult } from '../../os/osContext';
import type { Stars } from '../../core/profile';
import { speak, stopSpeaking } from '../../core/speech';
import type { Tier } from '../shared/levelTypes';
import { ACTIVITIES, buildQuestions, orderedOptions } from './model';
import type { ActivityId, NatureActivity } from './model';
import { NatureArt } from './NatureArt';
import Garden from './Garden';
import './naturales.css';

const LEVELS: Tier[] = [1,2,3,4,5,6];
export function NatureStars({ value }: { value: number }) {
  return <span className="nature-stars" aria-label={`${value} de 3 estrellas`}>{[1,2,3].map(n=><svg key={n} viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.3 7 .9-5.1 4.9 1.3 6.9-6.2-3.3L5.8 21l1.3-6.9L2 9.2l7-.9Z" fill={n<=value?'#f4bf53':'#e2e7eb'} stroke={n<=value?'#c18c31':'#b9c4cb'} strokeWidth="1.4" /></svg>)}</span>;
}
function Lesson({ activity }: { activity: NatureActivity }) {
  return <details className="nature-lesson"><summary>Antes de explorar: {activity.title.toLowerCase()}</summary>{activity.lesson.map(line=><p key={line}>{line}</p>)}<button className="nature-link" onClick={()=>speak(activity.lesson.join(' '),{force:true})}>Escuchar esta explicación</button></details>;
}
function Quiz({ activity, tier, attempt, onFinish }: { activity: NatureActivity; tier: Tier; attempt: number; onFinish: (errors: number, score: number)=>void }) {
  const questions = useMemo(()=>buildQuestions(activity.id,tier),[activity.id,tier]);
  const [index,setIndex]=useState(0);
  const [errors,setErrors]=useState(0);
  const [correct,setCorrect]=useState(false);
  const [feedback,setFeedback]=useState('');
  const errorsRef=useRef(0), correctRef=useRef(false),finished=useRef(false);
  const question=questions[index];
  function answer(id: string) {
    if(correctRef.current||finished.current)return;
    if(id===question.answer){correctRef.current=true;setCorrect(true);setFeedback(`¡Bien observado! ${question.explanation}`);}
    else {errorsRef.current++;setErrors(errorsRef.current);setFeedback(`Probemos de nuevo. ${question.explanation}`);}
  }
  function next() {
    if(!correctRef.current||finished.current)return;
    if(index===questions.length-1){finished.current=true;onFinish(errorsRef.current,Math.max(0,questions.length-errorsRef.current));return;}
    correctRef.current=false;setCorrect(false);setFeedback('');setIndex(index+1);
  }
  return <section className="nature-quiz" aria-label={`${activity.title}, nivel ${tier}`}>
    <div className="nature-quiz-progress"><span>Exploración {index+1} de {questions.length}</span><NatureStars value={Math.max(0,3-errors)} /><button className="nature-link" onClick={()=>speak(`${question.prompt} ${question.clue??''}`,{force:true})}>Escuchar</button></div>
    <progress value={index+(correct?1:0)} max={questions.length} aria-label="Avance del reto" />
    <h2>{question.prompt}</h2>
    <div className="nature-question-card" draggable={!correct} onDragStart={event=>{event.dataTransfer.setData('application/x-techy-nature',question.id);event.dataTransfer.effectAllowed='move';}}><NatureArt kind={question.art} size={150} />{question.clue&&<p className="nature-clue">{question.clue}</p>}</div>
    <p className="nature-hint">Pulsa una respuesta. También puedes arrastrar la tarjeta hasta ella.</p>
    <div className="nature-options">{orderedOptions(question,index,attempt).map(option=><button type="button" key={option.id} data-answer={option.id} className={`nature-option ${correct&&option.id===question.answer?'is-correct':''}`} disabled={correct} onClick={()=>answer(option.id)} onDragOver={event=>{if(event.dataTransfer.types.includes('application/x-techy-nature'))event.preventDefault();}} onDrop={event=>{event.preventDefault();if(event.dataTransfer.getData('application/x-techy-nature')===question.id)answer(option.id);}}>{option.art&&<NatureArt kind={option.art} size={54} />}<span>{option.label}</span></button>)}</div>
    <div className={`nature-answer-feedback ${correct?'correct':''}`} aria-live="polite"><p>{feedback||'Observa con calma. El tiempo no resta estrellas.'}</p>{correct&&<button type="button" className="nature-choice primary" onClick={next}>{index===questions.length-1?'Ver mi resultado':'Siguiente exploración'}</button>}</div>
    <small className="nature-score-rule">Cada equivocación resta una estrella de este intento. Tus mejores resultados se conservan.</small>
  </section>;
}
export default function NaturalesApp() {
  const os=useOs();
  const [activityId,setActivityId]=useState<ActivityId|null>(null);
  const [mode,setMode]=useState<'hub'|'levels'|'quiz'|'garden'>('hub');
  const [tier,setTier]=useState<Tier>(1);
  const [attempt,setAttempt]=useState(0);
  const [result,setResult]=useState<{stars:Stars;outcome:CompleteResult}|null>(null);
  const finished=useRef(false);
  const activity=ACTIVITIES.find(a=>a.id===activityId);
  useEffect(()=>()=>stopSpeaking(),[mode,activityId,attempt]);
  function choose(id: ActivityId) {setActivityId(id);setMode('levels');setResult(null);}
  function begin(level: Tier) {finished.current=false;setTier(level);setAttempt(n=>n+1);setResult(null);setMode('quiz');}
  function complete(errors: number,score: number) {
    if(finished.current||!activity)return;
    finished.current=true;
    const stars=Math.max(0,3-errors) as Stars;
    const outcome=os.completeLevel('naturales',`${activity.id}-${tier}`,stars,undefined,score,tier);
    setResult({stars,outcome});if(stars>0)os.celebrate();
  }
  function back() {setResult(null);setMode(mode==='quiz'?'levels':'hub');}
  return <div className="naturales-app">
    <header className="nature-header"><button className="nature-choice" onClick={back} disabled={mode==='hub'}>{mode==='quiz'?'Volver a niveles':'Ciencias naturales'}</button><span>{mode==='garden'?'Mi jardín':mode==='quiz'?`${activity?.title} · Nivel ${tier}`:'Observar · Preguntar · Descubrir'}</span></header>
    <main className="nature-content">
      {mode==='hub'&&<>
        <div className="nature-welcome"><NatureArt kind="sprout" size={110} /><div><span className="nature-eyebrow">CIENCIAS NATURALES</span><h1>Un mundo por descubrir</h1><p>Cuida un jardín, conoce a los animales y descubre qué ocurre a tu alrededor.</p></div></div>
        <button className="nature-garden-entry" onClick={()=>setMode('garden')} data-nature="garden"><NatureArt kind="garden" size={86} /><span><strong>Mi pequeño jardín</strong><small>Siembra, cuida y observa. Se guarda automáticamente.</small></span><span className="nature-tag">Exploración libre</span></button>
        <h2 className="nature-section-title">Mis rutas de exploración</h2><div className="nature-activities">{ACTIVITIES.map(item=>{const passed=LEVELS.filter(level=>(os.profile.progress.naturales?.[`${item.id}-${level}`]?.stars??0)>0).length;return <button className="nature-activity" key={item.id} data-nature={item.id} onClick={()=>choose(item.id)}><NatureArt kind={item.art} size={76} /><strong>{item.title}</strong><span>{item.subtitle}</span><small>{passed} de 6 niveles completados</small></button>;})}</div>
        <p className="nature-note">Las explicaciones son opcionales. Completa un nivel con al menos una estrella para abrir el siguiente. Puedes repetir para mejorar tu récord y conseguir Bytes.</p>
      </>}
      {mode==='garden'&&<Garden />}
      {mode==='levels'&&activity&&<>
        <div className="nature-welcome"><NatureArt kind={activity.art} size={100}/><div><span className="nature-eyebrow">RUTA DE EXPLORACIÓN</span><h1>{activity.title}</h1><p>{activity.subtitle}</p></div></div>
        <Lesson activity={activity}/>
        <div className="nature-levels">{LEVELS.map(level=>{const record=os.profile.progress.naturales?.[`${activity.id}-${level}`];const open=os.allOpen||level===1||(os.profile.progress.naturales?.[`${activity.id}-${level-1}`]?.stars??0)>0;return <button type="button" className="nature-level" key={level} data-level={level} disabled={!open} onClick={()=>begin(level)}><span className="nature-level-number">{level}</span><strong>{activity.levels[level-1]}</strong><NatureStars value={record?.stars??0}/><small>{open?(record?.stars?'Repetir y practicar':'Comenzar'):'Consigue una estrella en el nivel anterior'}</small></button>;})}</div>
        <p className="nature-note">Comienzas cada intento con tres estrellas. Cada error resta una; con tres errores puedes terminar de practicar y volver a intentarlo. El mejor resultado queda guardado.</p>
      </>}
      {mode==='quiz'&&activity&&!result&&<Quiz key={`${activity.id}-${tier}-${attempt}`} activity={activity} tier={tier} attempt={attempt} onFinish={complete}/>}
      {mode==='quiz'&&activity&&result&&<section className="nature-result" aria-label="Resultado del reto"><NatureArt kind={result.stars?'plant':'sprout'} size={145}/><h1>{result.stars?'¡Exploración completada!':'Has terminado de practicar'}</h1><h2>{activity.title} · Nivel {tier}</h2><NatureStars value={result.stars}/><p>{result.stars?`Ganaste ${result.outcome.bytes} Bytes en este intento.`:'En este intento obtuviste 0 estrellas y 0 Bytes. Puedes volver a intentarlo con lo que descubriste.'}</p><p>Tu mejor resultado guardado: {os.profile.progress.naturales?.[`${activity.id}-${tier}`]?.stars??0} de 3 estrellas.</p><div className="nature-actions"><button className="nature-choice primary" onClick={()=>begin(tier)}>Repetir este nivel</button>{result.stars>0&&tier<6&&<button className="nature-choice" onClick={()=>begin((tier+1) as Tier)}>Siguiente nivel</button>}<button className="nature-choice" onClick={()=>{setResult(null);setMode('levels');}}>Elegir otro nivel</button></div></section>}
    </main>
  </div>;
}
