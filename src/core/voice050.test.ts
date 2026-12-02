import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { speak, stopSpeaking, spanishVoices, selectSpanishVoice, setVoiceEnabled, setSpeechPreferences, speechChunks } from './speech';
class Utterance {text:string;lang='';voice:unknown;rate=1;pitch=1;onstart?:()=>void;onend?:()=>void;onerror?:()=>void;constructor(text:string){this.text=text;}}
const es={name:'Voz natural española',lang:'es-GT',voiceURI:'es-gt',localService:true};
const de={name:'Deutsch',lang:'de-DE',voiceURI:'de',localService:true};
let voices:unknown[],spoken:Utterance[],cancel:ReturnType<typeof vi.fn>;
beforeEach(()=>{vi.useFakeTimers();voices=[de,es];spoken=[];cancel=vi.fn();vi.stubGlobal('SpeechSynthesisUtterance',Utterance);vi.stubGlobal('window',{speechSynthesis:{getVoices:()=>voices,cancel,speak:(u:Utterance)=>spoken.push(u),speaking:false,pending:false}});setVoiceEnabled(true);selectSpanishVoice('');setSpeechPreferences({});});
afterEach(()=>{stopSpeaking();vi.useRealTimers();vi.unstubAllGlobals();});
describe('Voz española con pausas y tono alegre',()=>{
 it('nunca usa la voz alemana y aplica tono/velocidad',()=>{expect(spanishVoices()).toEqual([es]);speak('¡Hola!');expect(spoken).toHaveLength(1);expect(spoken[0].lang).toBe('es-GT');expect(spoken[0].rate).toBe(1.06);expect(spoken[0].pitch).toBe(1.14);voices=[de];speak('Hola');expect(spoken).toHaveLength(1);});
 it('respira entre frases, avanza una sola vez y cancela pendientes al cambiar de actividad',()=>{
  speak('Hola. Mira la luna.');expect(spoken).toHaveLength(1);spoken[0].onstart?.();spoken[0].onend?.();spoken[0].onend?.();
  vi.advanceTimersByTime(179);expect(spoken).toHaveLength(1);vi.advanceTimersByTime(1);expect(spoken).toHaveLength(2);expect(spoken[1].text).toBe('Mira la luna.');
  speak('Primero. Segundo.');spoken[2].onend?.();stopSpeaking();vi.advanceTimersByTime(1000);expect(spoken).toHaveLength(3);
 });
 it('permite ajustar la voz y usa otra voz española si la anterior dejó de existir',()=>{selectSpanishVoice('not-installed');setSpeechPreferences({rate:1.12,pitch:1.25,pause:240});speak('Una frase. Otra frase.');expect(spoken[0].voice).toBe(es);expect(spoken[0].rate).toBe(1.12);expect(spoken[0].pitch).toBe(1.25);spoken[0].onend?.();vi.advanceTimersByTime(239);expect(spoken).toHaveLength(1);vi.advanceTimersByTime(1);expect(spoken).toHaveLength(2);});
 it('respeta apagar voz, permite escuchar manualmente y divide lecturas largas',()=>{setVoiceEnabled(false);speak('Silencio');expect(spoken).toHaveLength(0);speak('Leer',{force:true});expect(spoken).toHaveLength(1);const text='Una lectura con palabras '.repeat(30).trim();const chunks=speechChunks(text,100);expect(chunks.every(c=>c.length<=100)).toBe(true);expect(chunks.join(' ')).toBe(text);});
});
