import {useEffect} from 'react';
import {useLatest} from '../../core/hooks';

/** Keep Tab, Enter, and Space on buttons available for ordinary keyboard navigation. */
export function useArcadeKeys(keys:readonly string[],handler:(event:KeyboardEvent)=>void,active:boolean):void {
  const latest=useLatest(handler);
  useEffect(()=>{
    if(!active)return;
    const down=(event:KeyboardEvent)=>{
      if(!keys.includes(event.key)||event.ctrlKey||event.altKey||event.metaKey)return;
      const target=event.target instanceof HTMLElement?event.target:null;
      if(target?.closest('input,textarea,select,[contenteditable="true"]'))return;
      if(event.key===' '&&target?.closest('button,a'))return;
      event.preventDefault();latest.current(event);
    };
    window.addEventListener('keydown',down);
    return()=>window.removeEventListener('keydown',down);
  },[keys,latest,active]);
}
