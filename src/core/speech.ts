/*
 * Vorlesen über die Sprachausgabe des Browsers. Kinder, die noch nicht lesen,
 * hören so jede Anleitung. Die Qualität hängt vom Gerät ab: Edge bringt sehr
 * natürliche Stimmen mit, Chrome eine Google-Stimme, Linux oft nur eine einfache.
 */

import { RECORDINGS } from './recordings';
let audio: HTMLAudioElement | null = null;
let enabled = true;
let voice: SpeechSynthesisVoice | null = null;
let preferred = '';
const VOICE_KEY = 'techy.voice.es';
try { preferred = localStorage.getItem(VOICE_KEY) ?? ''; } catch { /* private mode */ }
let listening = false;
let speechRate = 1.06, speechPitch = 1.14, speechPause = 180;
let speechRun = 0, breathTimer: ReturnType<typeof setTimeout> | null = null;
export function setSpeechPreferences(options: { rate?: number; pitch?: number; pause?: number }): void {
  speechRate = Math.min(1.3, Math.max(.75, options.rate ?? 1.06));
  speechPitch = Math.min(1.5, Math.max(.85, options.pitch ?? 1.14));
  speechPause = Math.min(600, Math.max(80, options.pause ?? 180));
}
/*
 * Die laufenden Sätze. Chrome räumt Sprach-Objekte sonst manchmal zu früh weg –
 * dann bricht die Ansage mitten im Satz ab.
 */
let queue: SpeechSynthesisUtterance[] = [];
/** Wann zuletzt etwas gesagt werden sollte – und ob die Stimme wirklich angefangen hat. */
let askedAt = 0;
let started = false;
/** So lange darf eine Ansage brauchen, bis sie hörbar anfängt. Sonst ist die Sprachausgabe stumm. */
const START_GRACE_MS = 2000;

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
}

function score(v: SpeechSynthesisVoice): number {
  const lang=v.lang.toLowerCase().replace('_','-');
  let s=v.localService?2:0;
  if (lang==='es-gt') s+=8;
  else if (lang==='es-mx'||lang==='es-us'||lang==='es-419') s+=6;
  else if (lang!=='es-es') s+=3;
  if (/natural|neural|premium|enhanced/i.test(v.name)) s+=24;
  else if (/google/i.test(v.name)) s+=12;
  return s;
}
export function spanishVoices(): SpeechSynthesisVoice[] {
  return (synth()?.getVoices() ?? []).filter(v=>/^es(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>score(b)-score(a));
}
export function selectedVoiceId(): string { return preferred; }
export function selectSpanishVoice(id: string): void {
  stopSpeaking(); preferred = id; voice = null;
  try { localStorage.setItem(VOICE_KEY,id); } catch { /* private mode */ }
  voice = chooseVoice();
}
function chooseVoice(): SpeechSynthesisVoice | null {
  const list=spanishVoices();
  return (preferred ? list.find(v=>v.voiceURI===preferred) : undefined) ?? list[0] ?? null;
}

export function initSpeech(): void {
  const s = synth();
  if (!s) return;
  voice = chooseVoice();
  if (!listening) {
    listening = true;
    s.addEventListener('voiceschanged', () => {
      voice = chooseVoice();
    });
  }
}

export function speechAvailable(): boolean {
  const s=synth();
  return !!s && chooseVoice()!==null;
}

export function setVoiceEnabled(on: boolean): void {
  enabled = on;
  if (!on) stopSpeaking();
}

const TLD = '(?:de|org|net|com|info|xyz|eu|at|ch|test|example)';
const IP = /\b(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\b/g;
const HOST = new RegExp(`\\b[a-zäöüß0-9-]+(?:\\.[a-zäöüß0-9-]+)*\\.${TLD}\\b`, 'gi');

/**
 * Was gelesen gut aussieht, klingt vorgelesen oft falsch: „203.0.113.42" wird
 * zu einer Zahl oder einem Datum. So spricht Flinn es wie ein Mensch.
 */
export function spokenText(text: string): string {
  return text
    .replace(IP, (_, a: string, b: string, c: string, d: string) => `${a} punto ${b} punto ${c} punto ${d}`)
    .replace(HOST, (host) => host.split('.').join(' punto '));
}

/**
 * Teilt langen Text in Sätze. Chrome bricht eine einzelne Ansage nach etwa
 * 15 Sekunden einfach ab – kurze Stücke nacheinander laufen bis zum Ende.
 */
export function speechChunks(text: string, max = 160): string[] {
  const words=text.trim().split(/\s+/).filter(Boolean),chunks:string[]=[];
  for(const word of words){
    const last=chunks.length-1;
    if(last>=0 && chunks[last].length+word.length+1<=max)chunks[last]+=' '+word;
    else chunks.push(word);
  }
  return chunks;
}

/** force: auch vorlesen, wenn Vorlesen ausgeschaltet ist – für den Lautsprecher-Knopf. */
export function speak(text: string, opts: { force?: boolean; rate?: number } = {}): void {
  const s = synth();
  if ((!enabled && !opts.force) || !text.trim()) return;
  stopSpeaking();
  const recording = RECORDINGS[text.trim()];
  if (recording) {
    const clip=new Audio(`${import.meta.env.BASE_URL}voice/${recording}`);audio=clip;askedAt=Date.now();started=true;
    const clear=()=>{if(audio===clip)audio=null;};clip.onended=clear;clip.onerror=clear;void clip.play().catch(clear);return;
  }
  if (!s) return;
  voice = chooseVoice();
  // A default voice can be German. Only explicitly Spanish voices are allowed.
  if (!voice) return;
  const currentVoice=voice, token=speechRun;
  const texts=speechChunks(spokenText(text),140).flatMap(part=>part.split(/(?<=[.!?…])\s+/).filter(Boolean));
  const parts=texts.map(part=>{
    const u=new SpeechSynthesisUtterance(part);u.lang=currentVoice.lang;u.voice=currentVoice;
    u.rate=opts.rate??speechRate;u.pitch=speechPitch;
    return u;
  });
  queue=parts;askedAt=Date.now();started=false;
  function play(index:number) {
    if(token!==speechRun || !parts[index])return;
    const u=parts[index];
    u.onstart=()=>{if(token===speechRun)started=true;};
    let ended=false;
    const next=()=>{
      if(token!==speechRun || ended)return;
      ended=true;
      queue=queue.filter(item=>item!==u);
      if(index+1<parts.length)breathTimer=setTimeout(()=>{breathTimer=null;play(index+1);},speechPause);
    };
    u.onend=next;u.onerror=next;s!.speak(u);
  }
  play(0);
}

export function stopSpeaking(): void {
  speechRun++;
  if(breathTimer!==null){clearTimeout(breathTimer);breathTimer=null;}
  if(audio){audio.pause();audio=null;}
  queue = [];
  askedAt = 0;
  synth()?.cancel();
}

/** Spricht Flinn gerade (oder wartet ein Satz noch)? */
export function isSpeaking(): boolean {
  const s = synth();
  if(audio&&!audio.paused&&!audio.ended)return true;
  if (!s) return false;
  // Manche Geräte haben keine Stimme oder keinen Ton: Dann fängt nie etwas an.
  if (!started && Date.now() - askedAt > START_GRACE_MS) return false;
  return s.speaking || s.pending || (started && queue.length > 0) || breathTimer !== null;
}

/**
 * Ruft `fn` auf, sobald Flinn ausgeredet hat – plus eine kleine Atempause.
 * Hängt die Sprachausgabe, geht es nach `maxMs` trotzdem weiter.
 * Gibt eine Funktion zum Abbrechen zurück.
 */
export function afterSpeech(fn: () => void, opts: { pauseMs?: number; maxMs?: number } = {}): () => void {
  const pauseMs = opts.pauseMs ?? 300;
  const deadline = Date.now() + (opts.maxMs ?? 20_000);
  let id = 0;
  let quietSince: number | null = null;
  const check = () => {
    const now = Date.now();
    if (isSpeaking() && now < deadline) quietSince = null;
    else quietSince ??= now;
    if (quietSince !== null && (now - quietSince >= pauseMs || now >= deadline)) {
      fn();
      return;
    }
    id = window.setTimeout(check, 100);
  };
  // Erst kurz warten: Eine eben gesetzte Ansage startet oft einen Moment später.
  id = window.setTimeout(check, 100);
  return () => window.clearTimeout(id);
}
