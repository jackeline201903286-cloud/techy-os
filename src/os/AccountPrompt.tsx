import { useRef, useState } from 'react';
import { checkAccount, createAccount, validPracticePassword, type PracticeAccount } from '../core/credentials';
import type { Profile } from '../core/profile';
import { Avatar } from './Avatar';
import { ParentGate } from './ParentGate';
import { sfx } from '../core/sound';
import './accounts050.css';
export function AccountPrompt({profile,onSuccess,onCancel,onReset}:{profile:Profile;onSuccess:()=>void;onCancel:()=>void;onReset:(account:PracticeAccount)=>void}){
 const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[parent,setParent]=useState(false),[reset,setReset]=useState(false),[repeat,setRepeat]=useState(''),[show,setShow]=useState(false);const pending=useRef(false);
 async function enter(){
  if(pending.current)return;pending.current=true;setBusy(true);setMessage('');
  try{if(reset){if(!validPracticePassword(password)||password.normalize('NFC')!==repeat.normalize('NFC')){setMessage('Usa al menos cuatro caracteres y repite la misma contraseña.');return;}onReset(await createAccount(profile.account!.username,password));setReset(false);setPassword('');setRepeat('');setMessage('Contraseña cambiada. Ahora practica la entrada.');}
  else if(await checkAccount(profile.account!,username,password)){sfx.success();onSuccess();}
  else{setMessage('El usuario o la contraseña no coincide. Inténtalo otra vez.');sfx.wrong();}}
  catch{setMessage('No se pudo comprobar la contraseña. Vuelve a intentarlo en localhost o HTTPS.');}
  finally{pending.current=false;setBusy(false);}
 }
 return <section className="account-prompt" aria-label="Entrar con usuario y contraseña"><Avatar id={profile.avatar} size={76}/><h2>{reset?'Nueva contraseña de práctica':'Escribe tus datos para entrar'}</h2>
  {parent?<><ParentGate onPass={()=>{setParent(false);setReset(true);setPassword('');setMessage('');}}/><button className="btn btn-ghost" onClick={()=>setParent(false)}>Atrás</button></>:<>
  <form className="account-form" onSubmit={e=>{e.preventDefault();void enter();}}>
   {reset?<p>Usuario: <strong>{profile.account!.username}</strong></p>:<label>Usuario<input value={username} onChange={e=>setUsername(e.target.value)} maxLength={16} required autoFocus autoComplete="off" autoCapitalize="none" spellCheck={false}/></label>}
   <label>{reset?'Nueva contraseña':'Contraseña'}<input type={show?'text':'password'} value={password} maxLength={32} onChange={e=>setPassword(e.target.value)} required autoComplete="off"/></label>
   {reset&&<label>Repite la contraseña<input type={show?'text':'password'} value={repeat} maxLength={32} onChange={e=>setRepeat(e.target.value)} required autoComplete="new-password"/></label>}
   <label className="account-show"><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/> Mostrar contraseña</label>
   <button className="btn btn-leaf btn-big" type="submit" disabled={busy}>{busy?'Comprobando…':reset?'Guardar contraseña':'Entrar'}</button>
  </form><button className="btn btn-ghost btn-small" onClick={()=>{setParent(true);setMessage('');}}>¿Olvidaste tus datos? Ayuda de un adulto</button>
  </>}{message&&<p role="status" className="account-message">{message}</p>}<button className="btn btn-ghost" onClick={onCancel}>Otro usuario</button>
 </section>;
}
