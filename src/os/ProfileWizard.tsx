import { useRef, useState } from 'react';
import { AVATARS, type AvatarId } from '../core/catalog';
import { MAX_NAME, type Profile } from '../core/profile';
import { useSave } from '../core/saveContext';
import { sfx } from '../core/sound';
import { createAccount, normalizeUsername, validUsername, validPracticePassword } from '../core/credentials';
import { Avatar } from './Avatar';
import { FoxSays } from './FoxSays';
import { Icon } from './Icon';
import './accounts050.css';
const AGES=[4,5,6,7,8,9,10,11,12,13];
export function ProfileWizard({onDone,onCancel}:{onDone:(p:Profile)=>void;onCancel?:()=>void}) {
 const save=useSave();
 const [step,setStep]=useState(0),[avatar,setAvatar]=useState<AvatarId>('techy'),[name,setName]=useState(''),[age,setAge]=useState(4);
 const [password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[show,setShow]=useState(false),[message,setMessage]=useState('');
 const [loginName,setLoginName]=useState(''),[loginPass,setLoginPass]=useState(''),[busy,setBusy]=useState(false);const saving=useRef(false);
 function nextName(){
  if(!validUsername(name)){setMessage('Escribe de 2 a 16 letras o números, sin espacios. También puedes usar punto, guion o guion bajo.');return;}
  if(save.data.profiles.some(p=>normalizeUsername(p.account?.username??p.name)===normalizeUsername(name))){setMessage('Ese usuario ya existe. Prueba otro nombre.');return;}
  setMessage('');setName(normalizeUsername(name));setStep(2);
 }
 async function finish(){
  if(saving.current)return;
  if(normalizeUsername(loginName)!==normalizeUsername(name)||loginPass.normalize('NFC')!==password.normalize('NFC')){setMessage('Todavía no coincide. Revisa tu usuario y contraseña. Puedes volver atrás para recordarlos.');return;}
  saving.current=true;setBusy(true);setMessage('');
  try{const account=await createAccount(name,password);const p=save.createProfile({name,avatar,age,account});setPassword('');setConfirm('');setLoginPass('');sfx.success();onDone(p);}
  catch{saving.current=false;setBusy(false);setMessage('No se pudo crear el perfil. Abre Techy desde localhost o una conexión HTTPS y vuelve a probar.');}
 }
 return <div className="wizard account-wizard"><div className="wizard-steps" aria-label={`Paso ${step+1} de 5`}>{[0,1,2,3,4].map(i=><span key={i} className={i<=step?'is-done':undefined}/>)}</div>
  {step===0&&<><FoxSays title="¡Hola!" text="Soy Techy. Primero elige tu avatar." foxSize={96}/><div className="avatar-grid">{AVATARS.map(a=><button type="button" key={a.id} className={`avatar-pick${a.id===avatar?' is-picked':''}`} aria-label={a.name} onClick={()=>{setAvatar(a.id);setStep(1);sfx.tap();}}><Avatar id={a.id} size={84}/></button>)}</div></>}
  {step===1&&<><FoxSays text="Crea un nombre de usuario. Lo escribirás cada vez que entres." foxSize={96}/><form className="account-form" onSubmit={e=>{e.preventDefault();nextName();}}><label>Nombre de usuario<input className="name-input" value={name} maxLength={MAX_NAME} onChange={e=>setName(e.target.value)} autoFocus autoComplete="off" autoCapitalize="none" spellCheck={false} required placeholder="Ejemplo: luna7"/></label><button className="btn btn-leaf" type="submit">Continuar <Icon name="next" size={22}/></button></form></>}
  {step===2&&<><FoxSays text="¿Cuántos años tienes?" foxSize={96}/><div className="age-grid">{AGES.map(n=><button type="button" key={n} className="age-pick" aria-label={n===13?'13 años o más':`${n} años`} onClick={()=>{setAge(n);setStep(3);}}>{n===13?'13+':n}</button>)}</div></>}
  {step===3&&<><FoxSays title="Tu contraseña de práctica" text="Elige al menos cuatro letras o números y repítelos. Esta contraseña será solo para Techy." foxSize={96}/><form className="account-form" onSubmit={e=>{e.preventDefault();if(!validPracticePassword(password)){setMessage('Usa entre 4 y 32 caracteres, sin espacios.');return;}if(password.normalize('NFC')!==confirm.normalize('NFC')){setMessage('Las contraseñas no coinciden. Escríbelas iguales.');return;}setMessage('');setLoginName('');setLoginPass('');setShow(false);setStep(4);}}>
   <label>Contraseña<input type={show?'text':'password'} value={password} maxLength={32} onChange={e=>setPassword(e.target.value)} autoComplete="new-password" required autoFocus/></label>
   <label>Repite la contraseña<input type={show?'text':'password'} value={confirm} maxLength={32} onChange={e=>setConfirm(e.target.value)} autoComplete="new-password" required/></label>
   <label className="account-show"><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/> Mostrar para memorizar</label>
   <p>Tu usuario: <strong>{name}</strong>. Recuerda también las mayúsculas de tu contraseña.</p><button className="btn btn-leaf" type="submit">Ya los recuerdo</button></form></>}
  {step===4&&<><FoxSays title="¡Practiquemos la entrada!" text="Escribe de memoria tu usuario y contraseña. Puedes pedir ayuda a tu docente." foxSize={96}/><form className="account-form" onSubmit={e=>{e.preventDefault();void finish();}}>
   <label>Usuario<input value={loginName} maxLength={16} onChange={e=>setLoginName(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} autoFocus required/></label>
   <label>Contraseña<input type="password" value={loginPass} maxLength={32} onChange={e=>setLoginPass(e.target.value)} autoComplete="off" required/></label>
   <button type="submit" className="btn btn-leaf btn-big" disabled={busy}>{busy?'Creando…':'Crear usuario y entrar'}</button></form></>}
  {message&&<p role="alert" className="account-message">{message}</p>}
  <div className="wizard-nav">{step>0?<button type="button" className="btn btn-ghost btn-small" disabled={busy} onClick={()=>{setStep(s=>s-1);setMessage('');}}><Icon name="back" size={20}/> Atrás</button>:onCancel&&<button type="button" className="btn btn-ghost btn-small" onClick={onCancel}>Cancelar</button>}</div>
 </div>;
}
