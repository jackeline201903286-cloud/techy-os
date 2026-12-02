import { useEffect, useRef, useState } from 'react';
import { speak, stopSpeaking } from '../../core/speech';
import { Icon, StarIcon } from '../../os/Icon';
import { TechyMascot } from '../../os/TechyArt';
import type { LevelProps } from '../shared/levelTypes';
import type { InternetChapterId } from './chapters';
import { Browser } from './ui';
import { ADVANCED_LESSONS, advancedTasks, checkOrderPart, choiceOptions } from './advancedModel';
import type { AdvancedTask, InternetScene } from './advancedModel';
import './advancedChallenges.css';

const ink='#365477';
function NetworkPicture({broken=[]}:{broken?:string[]}){
  const nodes=[{id:'home',x:48,y:130,label:'Casa'},{id:'a',x:180,y:48,label:'Router A'},{id:'b',x:180,y:212,label:'Router B'},{id:'goal',x:350,y:130,label:'Destino'}];
  const edges=[['home','a'],['a','goal'],['a','b'],['b','goal']];
  return <svg viewBox="0 0 400 280" role="img" aria-label={`Red del ejemplo: Casa conecta con A; A con B y Destino; B con Destino.${broken.length?` Enlaces rotos: ${broken.map(id=>id.replace('home','Casa').replace('goal','Destino').replace('-',' a ')).join(', ')}.`:''}`}>
    <rect x="3" y="3" width="394" height="274" rx="24" fill="#edf6fc"/>
    {edges.map(([from,to])=>{const a=nodes.find(n=>n.id===from)!,b=nodes.find(n=>n.id===to)!,id=`${from}-${to}`,failed=broken.includes(id),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;return <g key={id}><path d={`M${a.x} ${a.y}L${b.x} ${b.y}`} stroke={failed?'#dc8e9d':'#8cbcc3'} strokeWidth="7" strokeDasharray={failed?'8 6':undefined} fill="none"/>{failed&&<g><circle cx={mx} cy={my} r="14" fill="#fff1f2"/><path d={`M${mx-6} ${my-6}l12 12m0-12-12 12`} stroke="#ba596f" strokeWidth="3"/></g>}</g>;})}
    {nodes.map(node=><g key={node.id} transform={`translate(${node.x} ${node.y})`}><circle r="29" fill="#fff" stroke="#83aac5" strokeWidth="3"/>{node.id==='home'?<><path d="m-18-3 18-17 18 17v24h-36Z" fill="#ffdca3" stroke={ink} strokeWidth="2.5"/><path d="M-5 19V5H7v14" fill="#9bc8c5" stroke={ink} strokeWidth="2"/></>:node.id==='goal'?<><rect x="-13" y="-21" width="26" height="42" rx="5" fill="#ccd5ef" stroke={ink} strokeWidth="2.5"/><path d="M-7-11h14M-7 0h14M-7 11h14" stroke={ink} strokeWidth="3"/></>:<><path d="M-12-7-17-20m30 13 4-13" stroke={ink} strokeWidth="3"/><rect x="-20" y="-6" width="40" height="23" rx="7" fill="#a8d8e2" stroke={ink} strokeWidth="2.5"/><path d="M-11 6h2m8 0h2m8 0h2" stroke={ink} strokeWidth="3" strokeLinecap="round"/></>}<text y="45" textAnchor="middle" fontSize="15" fontWeight="750" fill={ink} stroke="#edf6fc" strokeWidth="5" paintOrder="stroke">{node.label}</text></g>)}
  </svg>;
}
function TopicPicture({scene,broken}:{scene:InternetScene;broken?:string[]}){
  if(scene==='network')return <NetworkPicture broken={broken}/>;
  return <svg viewBox="0 0 400 240" aria-hidden="true"><rect x="4" y="4" width="392" height="232" rx="26" fill="#eff6fc"/>
    {scene==='packet'&&<><path d="M57 149H335" stroke="#b2c9dc" strokeWidth="7" strokeLinecap="round"/><path d="m323 138 13 11-13 11" fill="none" stroke="#88a9c4" strokeWidth="5" strokeLinecap="round"/>{[63,166,269].map((x,i)=><g key={x} transform={`translate(${x} ${65+i%2*12})`}><rect width="70" height="54" rx="10" fill={['#ffdab6','#c1dfd0','#d3c8ef'][i]} stroke={ink} strokeWidth="3"/><path d="m3 6 32 24L67 6" fill="none" stroke={ink} strokeWidth="3"/></g>)}<text x="200" y="202" textAnchor="middle" fill={ink} fontSize="18">Pequeñas partes de información</text></>}
    {scene==='cable'&&<><path d="M5 120q30-15 60 0t60 0t60 0t60 0t60 0t90 0v112H5Z" fill="#b3dcea"/><path d="M10 97h64l32 138H4m392-138h-68l-31 138h99" fill="#b6d4b1"/><path d="M47 75v65q0 56 60 56h185q60 0 60-56V75" fill="none" stroke={ink} strokeWidth="10"/><path d="M75 172q12 23 38 24h80" fill="none" stroke="#ffe499" strokeWidth="5" strokeLinecap="round"/><rect x="25" y="49" width="44" height="34" rx="7" fill="#ffdab4" stroke={ink} strokeWidth="3"/><rect x="330" y="49" width="44" height="34" rx="7" fill="#c9c4e9" stroke={ink} strokeWidth="3"/></>}
    {scene==='dns'&&<><rect x="31" y="69" width="139" height="94" rx="14" fill="#d5caed" stroke={ink} strokeWidth="3"/><rect x="232" y="69" width="139" height="94" rx="14" fill="#bfe0d0" stroke={ink} strokeWidth="3"/><text x="100" y="122" textAnchor="middle" fontSize="21" fill={ink}>Nombre</text><text x="301" y="122" textAnchor="middle" fontSize="21" fill={ink}>Dirección</text><path d="M184 116h34m-11-11 12 11-12 11" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></>}
    {scene==='shield'&&<><path d="M200 30q36 25 84 28v69q0 62-84 93-84-31-84-93V58q48-3 84-28Z" fill="#bcddcf" stroke={ink} strokeWidth="4"/><path d="M175 110V91c0-35 50-35 50 0v19" fill="none" stroke={ink} strokeWidth="9"/><rect x="158" y="108" width="84" height="64" rx="13" fill="#ffe2a7" stroke={ink} strokeWidth="4"/><circle cx="200" cy="136" r="8" fill={ink}/><path d="M200 140v15" stroke={ink} strokeWidth="7" strokeLinecap="round"/></>}
  </svg>;
}
const FORMAT='application/x-techy-internet';
function TaskContent({task,index,onSolved,onError,disabled}:{task:AdvancedTask;index:number;onSolved:()=>void;onError:()=>void;disabled:boolean}){
  const [placed,setPlaced]=useState<string[]>([]);
  const placedRef=useRef<string[]>([]),solved=useRef(false);
  function choose(id:string,slot=placedRef.current.length){
    if(disabled||solved.current)return;
    if(task.kind==='choice'){
      if(!task.options.some(o=>o.id===id))return;
      if(id!==task.answer[0]){onError();return;}
      solved.current=true;onSolved();return;
    }
    const result=checkOrderPart(task,placedRef.current,id,slot);
    if(result==='ignore')return;
    if(result==='wrong'){onError();return;}
    const next=[...placedRef.current,id];placedRef.current=next;setPlaced(next);
    if(next.length===task.answer.length){solved.current=true;onSolved();}
  }
  return <>
    {task.kind==='order'&&<><p className="ia-instruction">Pulsa las tarjetas en el orden correcto. También puedes arrastrarlas a sus espacios.</p><div className="ia-order-slots" aria-label="Pasos en orden">{task.answer.map((_,slot)=><div key={slot} className={`ia-order-slot ${placed[slot]?'filled':''}`} data-order-slot={slot} aria-label={`Paso ${slot+1}${placed[slot]?': colocado':''}`} onDragOver={event=>{if(event.dataTransfer.types.includes(FORMAT))event.preventDefault();}} onDrop={event=>{event.preventDefault();const payload=event.dataTransfer.getData(FORMAT);if(payload.startsWith(`${task.id}|`))choose(payload.slice(task.id.length+1),slot);}}><span>{slot+1}</span><strong>{placed[slot]?task.options.find(o=>o.id===placed[slot])!.label:'Coloca un paso'}</strong></div>)}</div></>}
    <div className={`ia-choices ${task.kind==='order'?'ia-card-bank':''}`}>{choiceOptions(task,index).filter(option=>!placed.includes(option.id)).map(option=><button type="button" className="btn btn-sky ia-choice" key={option.id} data-internet-option={option.id} disabled={disabled} draggable={task.kind==='order'&&!disabled} onDragStart={event=>{event.dataTransfer.effectAllowed='move';event.dataTransfer.setData(FORMAT,`${task.id}|${option.id}`);}} onClick={()=>choose(option.id)}>{option.label}</button>)}</div>
  </>;
}
function AdvancedRun({chapter,tier,onDone,onMistake}:LevelProps&{chapter:InternetChapterId}){
  const [tasks]=useState(()=>advancedTasks(chapter,tier));
  const [index,setIndex]=useState(0),[errors,setErrors]=useState(0),[accepted,setAccepted]=useState(false),[feedback,setFeedback]=useState('');
  const mistakes=useRef(0),won=useRef(false),finished=useRef(false);
  const task=tasks[index];
  const lesson=ADVANCED_LESSONS[chapter][Math.min(2,Math.max(0,tier-4))];
  useEffect(()=>()=>stopSpeaking(),[]);
  function wrong(){if(won.current||finished.current)return;mistakes.current++;setErrors(mistakes.current);setFeedback('Revisa los detalles y vuelve a intentarlo. Puedes abrir la explicación para ayudarte.');onMistake?.();}
  function correct(){if(won.current||finished.current)return;won.current=true;setAccepted(true);setFeedback(`¡Bien pensado! ${task.explanation}`);}
  function next(){
    if(!won.current||finished.current)return;
    if(index===tasks.length-1){finished.current=true;onDone(mistakes.current);return;}
    stopSpeaking();won.current=false;setAccepted(false);setFeedback('');setIndex(index+1);
  }
  return <section className="internet-advanced" aria-label={`Internet: nivel ${tier}`} data-internet-task={task.id}>
    <div className="ia-progress"><span>Exploración {index+1} de {tasks.length}</span><span className="ia-stars" aria-label={`${Math.max(0,3-errors)} de 3 estrellas`}>{[1,2,3].map(n=><StarIcon key={n} filled={n<=3-errors} size={25}/>)}</span><button className="btn btn-ghost" onClick={()=>speak(`${task.prompt} ${task.context??''}`,{force:true})}><Icon name="speaker" size={20}/> Escuchar</button></div>
    <progress max={tasks.length} value={index+(accepted?1:0)} aria-label="Avance de las exploraciones"/>
    <h3>{task.prompt}</h3>
    <div className="ia-context"><div className="ia-art"><TopicPicture scene={task.scene} broken={task.broken}/></div><div className="ia-context-data">
      {task.context&&<p className="ia-note">{task.context}</p>}
      {task.table&&<table><caption>Datos de este ejemplo</caption><thead><tr>{task.table.headings.map(heading=><th scope="col" key={heading}>{heading}</th>)}</tr></thead><tbody>{task.table.rows.map(([left,right])=><tr key={left}><th scope="row">{left}</th><td>{right}</td></tr>)}</tbody></table>}
      {task.address&&<Browser url={task.address}><p>Dirección de ejemplo. Esta pantalla no abre un sitio real.</p></Browser>}
    </div></div>
    <TaskContent key={task.id} task={task} index={index} disabled={accepted} onSolved={correct} onError={wrong}/>
    <div className={`ia-feedback ${accepted?'success':''}`} aria-live="polite"><p>{feedback||'Sin prisa. Esperar, escuchar y leer la explicación no restan estrellas.'}</p>{accepted&&<button type="button" className="btn btn-leaf" onClick={next}>{index===tasks.length-1?'Terminar nivel':'Siguiente exploración'}<Icon name="next" size={20}/></button>}</div>
    <details className="ia-lesson"><summary>Techy te cuenta: explicación opcional</summary><div><TechyMascot size={62}/><p>{lesson}</p></div><p>{task.explanation}</p><button className="btn btn-ghost" onClick={()=>speak(`${lesson} ${task.explanation}`,{force:true})}><Icon name="speaker" size={19}/> Escuchar la explicación</button></details>
  </section>;
}
export function InternetAdvanced(props:LevelProps&{chapter:InternetChapterId}){return <AdvancedRun key={`${props.chapter}-${props.tier}`} {...props}/>;}
