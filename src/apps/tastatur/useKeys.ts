import { useEffect } from 'react';
import { useLatest } from '../../core/hooks';
import { useWindow } from '../../os/osContext';

/**
 * Tasten fürs Spiel – aber nur, solange dieses Fenster vorne ist.
 * Leertaste und Enter drücken dabei keine Knöpfe, die gerade den Fokus haben,
 * und Pfeiltasten scrollen nichts weg.
 */
export function useKeys(handler: (e: KeyboardEvent) => void, active = true): void {
  const win = useWindow();
  const latest = useLatest(handler);
  useEffect(() => {
    if (!active || !win.focused) return;
    let composing=false;
    const onCompositionStart=()=>{composing=true;};
    const onDown = (e: KeyboardEvent) => {
      // Das Ziel kann auch das Fenster selbst sein – dann gibt es kein closest().
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target?.closest('input, textarea, select, [contenteditable=true]')) return;
      if(composing||e.isComposing||e.key==='Process'||e.key==='Dead'||e.key==='Tab')return;
      if(e.repeat&&!e.key.startsWith('Arrow'))return;
      if((e.key===' '||e.key==='Enter')&&target?.closest('button, a, summary'))return;
      // Kürzel wie Strg+R bleiben beim Browser. AltGr ist unter Windows Strg+Alt – das brauchen wir fürs @.
      const altGr = e.getModifierState?.('AltGraph') || (e.ctrlKey && e.altKey);
      if ((e.ctrlKey || e.metaKey) && !altGr) return;
      if (e.key === ' ' || e.key === 'Enter' || e.key.startsWith('Arrow') || e.key === 'Backspace') {
        e.preventDefault();
        if (target && target !== document.body && target.closest('button, a')) target.blur();
      }
      latest.current(e);
    };
    // Die Leertaste löst Knöpfe erst beim Loslassen aus.
    const onUp = (e: KeyboardEvent) => {
      const target=e.target instanceof HTMLElement?e.target:null;
      if(e.key===' '&&!target?.closest('button, a, summary, input, textarea, select, [contenteditable=true]'))e.preventDefault();
    };
    const onComposition=(e:CompositionEvent)=>{
      composing=false;
      const target=e.target instanceof HTMLElement?e.target:null;
      if(target?.closest('input, textarea, select, [contenteditable=true]'))return;
      const text=e.data?.normalize('NFC')??'';
      if([...text].length===1)latest.current(new KeyboardEvent('keydown',{key:text,code:''}));
    };
    window.addEventListener('compositionstart',onCompositionStart);
    window.addEventListener('compositionend',onComposition);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('compositionstart',onCompositionStart);
      window.removeEventListener('compositionend',onComposition);
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [active, win.focused, latest]);
}
