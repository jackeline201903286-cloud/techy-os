import { useEffect, useRef, useState } from 'react';
import { speak } from '../../core/speech';
import { Emoji } from '../../os/Emoji';
import { Icon } from '../../os/Icon';
import { useWindow } from '../../os/osContext';
import { useKeys } from '../tastatur/useKeys';
import { fallingWordTasks, keyPracticeTasks, practiceKeyMatches, SPECIAL_LABELS, type KeyMode } from '../tastatur/practiceContent';
import type { PracticeGameProps } from './PracticeHub';

export function KeyPractice({mode,onFinish,tier}:PracticeGameProps&{mode:KeyMode}){
 const [tasks]=useState(()=>keyPracticeTasks(mode,tier));
 const [step,setStep]=useState(0),[typed,setTyped]=useState(0),[message,setMessage]=useState(''),[errors,setErrors]=useState(0);const done=useRef(false),errorCount=useRef(0);
 const t=tasks[step];
 const instruction=mode==='imagen'?(tier===6?'Mira el dibujo y escribe las dos primeras letras.':'Mira el dibujo y presiona su primera letra.'):mode==='palabras'?'Escribe la palabra o frase del dibujo.':mode==='especiales'?(tier>=4?'Presiona estas teclas en el orden indicado.':'Encuentra esta tecla.'):'Busca la letra, el número o el signo que ves.';
 const caseHint=tier>=3&&mode!=='especiales'?'Respeta las mayúsculas, minúsculas y tildes del modelo.':'';
 useEffect(()=>{speak(instruction+' '+caseHint);},[instruction,caseHint]);
 useKeys(e=>{if(done.current||e.repeat||['Shift','Alt','Control','CapsLock','AltGraph','Dead','Process','Tab'].includes(e.key))return;const expected=t.strokes[typed];if(e.key.length>1&&mode!=='especiales')return;if(!practiceKeyMatches(e.key,expected,tier,mode==='especiales')){errorCount.current++;setErrors(errorCount.current);setMessage('Busca la tecla indicada y vuelve a intentarlo.');return;}if(typed+1<t.strokes.length){setTyped(n=>n+1);setMessage('¡Bien! Sigue con la tecla marcada.');return;}setTyped(0);setMessage('¡Muy bien!');if(step===tasks.length-1){done.current=true;onFinish(errorCount.current,tasks.length);}else setStep(n=>n+1);});
 return <><h3>{instruction}</h3><p>{step+1} de {tasks.length} · {Math.max(0,3-errors)} de 3 estrellas</p>{caseHint&&<p>{caseHint}</p>}{t.pic&&<Emoji name={t.pic} size={120} alt={t.label}/>}<div className="techy-keydisplay" aria-label={`Modelo: ${t.label}`}>{t.strokes.map((key,i)=><span key={i} className={i<typed?'done':i===typed?'current':''}>{SPECIAL_LABELS[key]??key}</span>)}</div>{mode==='imagen'&&<h3>{t.label}</h3>}<button className="btn btn-ghost" onClick={()=>speak(t.label,{force:true})}><Icon name="speaker" size={21}/>Escuchar</button><p aria-live="polite">{message||'Usa tu teclado de verdad. Tab permite ir a los botones.'}</p></>;
}
export function FallingWords({onFinish,tier}:PracticeGameProps){
 const [list]=useState(()=>fallingWordTasks(tier));const [step,setStep]=useState(0),[typed,setTyped]=useState(''),[position,setPosition]=useState(0),[errors,setErrors]=useState(0),[message,setMessage]=useState('');const done=useRef(false),errorCount=useRef(0);const win=useWindow(),{emoji:pic,word}=list[step];
 useEffect(()=>{if(!win.focused)return;const id=window.setInterval(()=>setPosition(p=>p+1),200-tier*15);return()=>window.clearInterval(id);},[win.focused,tier]);
 useEffect(()=>{if(position<100||done.current)return;setPosition(0);setMessage('La palabra vuelve a subir. Puedes continuar donde ibas.');},[position]);
 useKeys(e=>{if(done.current||e.repeat||[...e.key].length!==1)return;if(!practiceKeyMatches(e.key,word[typed.length],tier)){errorCount.current++;setErrors(errorCount.current);setMessage('Busca la letra marcada.');return;}if(typed.length+1===word.length){setTyped('');setPosition(0);setMessage('¡Palabra atrapada!');if(step===list.length-1){done.current=true;onFinish(errorCount.current,list.length);}else setStep(n=>n+1);}else setTyped(typed+word[typed.length]);});
 return <><h3>¡Atrapa la palabra con tu teclado!</h3><p>{step+1} de {list.length} · {Math.max(0,3-errors)} de 3 estrellas</p>{tier>=3&&<p>Respeta las mayúsculas, tildes y signos. El tiempo no resta estrellas.</p>}<div className="techy-falling"><div className="techy-falling-word" style={{top:`${Math.min(76,position*.76)}%`}}><Emoji name={pic} size={60} alt={word}/><div className="techy-keydisplay" aria-label={`Modelo: ${word}`} style={{fontSize:tier===6?'clamp(18px,2vw,30px)':undefined,flexWrap:'wrap'}}>{[...word].map((c,i)=><span key={i} className={i<typed.length?'done':i===typed.length?'current':''}>{c===' '?'\u00a0':c}</span>)}</div></div></div><button className="btn btn-ghost" onClick={()=>speak(word,{force:true})}><Icon name="speaker" size={21}/>Escuchar palabra</button><p aria-live="polite">{message||'Presiona las letras en orden.'}</p></>;
}
