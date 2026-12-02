import {useEffect,useState} from 'react';
import {useWindow} from '../../os/osContext';

/** Timers and keys run only while this game is actually visible and focused. */
export function useArcadeAvailable():boolean {
  const win=useWindow();
  const [visible,setVisible]=useState(()=>!document.hidden);
  const [focused,setFocused]=useState(()=>document.hasFocus());
  useEffect(()=>{
    const visibility=()=>setVisible(!document.hidden),focus=()=>setFocused(true),blur=()=>setFocused(false);
    document.addEventListener('visibilitychange',visibility);
    window.addEventListener('focus',focus);window.addEventListener('blur',blur);
    return()=>{document.removeEventListener('visibilitychange',visibility);window.removeEventListener('focus',focus);window.removeEventListener('blur',blur);};
  },[]);
  return win.focused&&visible&&focused;
}
