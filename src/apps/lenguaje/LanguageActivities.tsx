import { useEffect, useRef, useState } from 'react';
import { speak } from '../../core/speech';
import { Icon } from '../../os/Icon';
import type { GameFinish } from '../techy/MouseGames';
import type { Tier } from '../shared/levelTypes';
import { readingAtTier } from './readingLevels';
import { letterRounds, wordRounds, assemblyWords, letterTiles, validLetterDrop } from './model';
import { ReadingScene, WordPicture } from './LanguageArt';
import './lenguaje.css';

type Props={onFinish:GameFinish;tier:Tier};
function useRounds(total:number,onFinish:GameFinish){
 const [round,setRound]=useState(0),[solved,setSolved]=useState(false),[message,setMessage]=useState('');
 const errors=useRef(0),won=useRef(false),done=useRef(false);
 function answer(_key:string,correct:boolean,hint='Mira con calma y prueba otra vez.'){
  if(won.current||done.current)return;
  if(!correct){errors.current++;setMessage(hint);speak(hint);return;}
  won.current=true;setSolved(true);setMessage('¡Muy bien!');speak('¡Muy bien!');
 }
 function mistake(_key:string,hint:string){if(won.current||done.current)return;errors.current++;setMessage(hint);}
 function next(){if(!won.current||done.current)return;if(round+1===total){done.current=true;onFinish(errors.current,total);}else{won.current=false;setSolved(false);setMessage('');setRound(r=>r+1);}}
 return {round,solved,message,answer,mistake,next,total};
}
type Rounds=ReturnType<typeof useRounds>;
function Progress({rounds}:{rounds:Rounds}){return <div className="language-progress" aria-label={`Ronda ${rounds.round+1} de ${rounds.total}`}>{Array.from({length:rounds.total},(_,i)=><span key={i} className={i===rounds.round?'active':i<rounds.round?'done':''}>{i<rounds.round?<Icon name="check" size={16}/>:i+1}</span>)}</div>;}
function Finish({rounds}:{rounds:Rounds}){return <div className="language-feedback"><p role="status">{rounds.message||'Sin prisa. Tú puedes.'}</p>{rounds.solved&&<button className="btn btn-leaf" onClick={rounds.next}>{rounds.round+1===rounds.total?'Ver mis estrellas':'Siguiente'}<Icon name="next" size={21}/></button>}</div>;}
export function LetterPairs({onFinish,tier}:Props){
 const [questions]=useState(()=>letterRounds(Math.random,tier));const rounds=useRounds(questions.length,onFinish);const q=questions[rounds.round];
 const instruction=q.upper?`Busca ${tier>=5?'la palabra':'la letra'} en minúscula.`:`Busca ${tier>=5?'la palabra':'la letra'} en mayúscula.`;
 useEffect(()=>{speak(instruction);},[instruction,rounds.round]);
 return <section className="language-activity"><Progress rounds={rounds}/><h3>{instruction}</h3><p className="language-concept">A y a son la misma letra. Una es mayúscula y otra, minúscula. Ñ también tiene su pareja: ñ.</p><div className="language-letter-model" aria-label={`Modelo: ${q.prompt}`}>{q.prompt}</div><div className="language-options">{q.choices.map(letter=><button key={letter} className="language-letter-choice" disabled={rounds.solved} onClick={()=>rounds.answer(letter,letter===q.answer,'Busca su pareja. Puedes mirar las formas de las letras.')}>{letter}</button>)}</div><Finish rounds={rounds}/></section>;
}
export function WordChoices({kind,onFinish,tier}:{kind:'initial'|'word'}&Props){
 const [questions]=useState(()=>wordRounds(kind,Math.random,tier));const rounds=useRounds(questions.length,onFinish);const q=questions[rounds.round];
 const instruction=q.instruction;
 useEffect(()=>{speak(`${q.word.spoken}. ${instruction}`);},[q,instruction]);
 return <section className="language-activity"><Progress rounds={rounds}/><h3>{instruction}</h3><p className="language-concept">{kind==='initial'?'Escucha la palabra y encuentra la letra indicada.':'Las letras se unen para formar palabras. Cada palabra nos dice algo.'}</p><div className="language-picture-card"><span role="img" aria-label={`Dibujo: ${q.word.spoken}`}><WordPicture id={q.word.id} size={142}/></span><button className="btn btn-ghost" onClick={()=>speak(q.word.spoken,{force:true})}><Icon name="speaker" size={21}/>Escuchar palabra</button></div>{kind==='initial'&&tier>=3&&<p className="language-word-model">{q.word.text}</p>}{q.word.id==='gnu'&&<small>Este animal se llama ñu. Su nombre empieza con ñ.</small>}<div className="language-options">{q.choices.map(choice=><button key={choice} className={`language-word-choice ${kind==='initial'?'letter':''}`} disabled={rounds.solved} onClick={()=>rounds.answer(choice,choice===q.answer,'Escucha la palabra otra vez y vuelve a intentar.')}>{choice}</button>)}</div><Finish rounds={rounds}/></section>;
}
const letterFormat='application/x-techy-letter';
export function BuildWords({onFinish,tier}:Props){
 const [words]=useState(()=>assemblyWords(Math.random,tier));const rounds=useRounds(words.length,onFinish);const word=words[rounds.round];
 return <WordAssembly key={rounds.round} word={word} rounds={rounds}/>;
}
function WordAssembly({word,rounds}:{word:ReturnType<typeof assemblyWords>[number];rounds:Rounds}){
 const [tiles]=useState(()=>letterTiles(word));const [slots,setSlots]=useState<(string|null)[]>(()=>Array(word.text.length).fill(null));const placed=useRef<(string|null)[]>(slots);
 const [selected,setSelected]=useState<string|null>(null),[showModel,setShowModel]=useState(true);
 useEffect(()=>{speak(`Forma la palabra ${word.spoken}. Arrastra cada letra a su lugar.`);},[word]);
 function place(id:string,slot:number){if(rounds.solved||placed.current.includes(id))return;if(!validLetterDrop(word.text,placed.current,tiles,id,slot)){rounds.mistake(`${id}:${slot}`,'Esa letra va en otro lugar. Mira el modelo si necesitas.');return;}
  const next=[...placed.current];next[slot]=id;placed.current=next;setSlots(next);setSelected(null);if(next.every(Boolean))rounds.answer('complete',true);
 }
 return <section className="language-activity"><Progress rounds={rounds}/><h3>Construye la palabra</h3><div className="language-picture-card"><span role="img" aria-label={`Dibujo: ${word.spoken}`}><WordPicture id={word.id} size={112}/></span><button className="btn btn-ghost" onClick={()=>speak(word.spoken,{force:true})}><Icon name="speaker" size={22}/>Escuchar</button></div><p className="language-concept">Arrastra una letra. También puedes elegirla y tocar su espacio.</p><button className="btn btn-ghost" aria-pressed={showModel} onClick={()=>setShowModel(v=>!v)}>{showModel?'Ocultar modelo':'Ver modelo'}</button>{showModel&&<p className="language-word-model" aria-label={`Modelo: ${word.text}`}>{word.text}</p>}<div className="language-word-slots">{slots.map((tileId,index)=><button key={index} className={`language-word-slot${tileId?' filled':''}`} disabled={!!tileId||rounds.solved} aria-label={`Espacio ${index+1}${tileId?': '+tiles.find(t=>t.id===tileId)?.letter:''}`} onClick={()=>{if(selected)place(selected,index);}} onDragOver={event=>{if(event.dataTransfer.types.includes(letterFormat))event.preventDefault();}} onDrop={event=>{event.preventDefault();place(event.dataTransfer.getData(letterFormat),index);}}>{tileId?tiles.find(t=>t.id===tileId)?.letter:<span aria-hidden="true">{index+1}</span>}</button>)}</div><div className="language-letter-bank">{tiles.filter(t=>!slots.includes(t.id)).map(tile=><button key={tile.id} className={`language-letter-tile${selected===tile.id?' selected':''}`} draggable disabled={rounds.solved} aria-label={`Letra ${tile.letter}`} aria-pressed={selected===tile.id} onClick={()=>setSelected(tile.id)} onDragStart={event=>{event.dataTransfer.setData(letterFormat,tile.id);event.dataTransfer.effectAllowed='move';setSelected(tile.id);}}>{tile.letter}</button>)}</div><Finish rounds={rounds}/></section>;
}
export function ReadStory({onFinish,tier,storyId='cuento-semilla'}:Props&{storyId?:string}){
 const story=readingAtTier(storyId,tier);
 const [page,setPage]=useState(0),[reading,setReading]=useState(true);const rounds=useRounds(story.questions.length,onFinish);const q=story.questions[rounds.round];
 const last=story.pages.length-1;
 if(reading)return <section className="language-activity language-reader"><span className="language-kicker">CUENTO CORTO · {page+1} de {story.pages.length}</span><h3>{story.title}</h3><span className="language-reading-level">{story.level}</span><ReadingScene theme={story.theme} page={page}/><p className="language-story-text">{story.pages[page].text}</p><div className="language-reading-buttons"><button className="btn btn-ghost" disabled={page===0} onClick={()=>setPage(p=>p-1)}><Icon name="back" size={20}/>Anterior</button><button className="btn btn-sky" onClick={()=>speak(story.pages[page].text,{force:true})}><Icon name="speaker" size={22}/>Escuchar página</button><button className="btn btn-leaf" onClick={()=>page===last?setReading(false):setPage(p=>p+1)}>{page===last?'Jugar con el cuento':'Siguiente página'}<Icon name="next" size={20}/></button></div><p className="language-concept">Puedes leer el cuento con alguien o escucharlo. Luego recordaremos lo que pasó.</p></section>;
 return <section className="language-activity language-reader"><Progress rounds={rounds}/><h3>{q.prompt}</h3><ReadingScene theme={story.theme} page={rounds.round===0?0:last}/><button className="btn btn-ghost" onClick={()=>speak(q.prompt,{force:true})}><Icon name="speaker" size={20}/>Escuchar pregunta</button><div className="language-options">{q.choices.map(choice=><button className="language-word-choice" data-answer={choice} key={choice} disabled={rounds.solved} onClick={()=>rounds.answer(choice,choice===q.answer,'Puedes volver al cuento y buscar lo que pasó.')}>{choice}</button>)}</div><button className="btn btn-ghost" onClick={()=>{setPage(0);setReading(true);}}>Volver a leer</button><Finish rounds={rounds}/></section>;
}
