import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PetKind } from '../../core/pets';

type MockParam = {value:number;setValueAtTime:ReturnType<typeof vi.fn>;exponentialRampToValueAtTime:ReturnType<typeof vi.fn>};
type MockNode = {
  gain:MockParam;frequency:MockParam;Q:MockParam;type:string;buffer:unknown;
  connect:ReturnType<typeof vi.fn>;disconnect:ReturnType<typeof vi.fn>;
  start:ReturnType<typeof vi.fn>;stop:ReturnType<typeof vi.fn>;onended:(()=>void)|null;
};
const param = ():MockParam => ({value:0,setValueAtTime:vi.fn(),exponentialRampToValueAtTime:vi.fn()});
let nodes:MockNode[];
let oscillators:MockNode[];
let buffers:MockNode[];
let constructions:number;
function node():MockNode {
  const value = {gain:param(),frequency:param(),Q:param(),type:'',buffer:null,connect:vi.fn(),disconnect:vi.fn(),start:vi.fn(),stop:vi.fn(),onended:null};
  nodes.push(value);return value;
}
class AudioMock {
  state='running';currentTime=0;sampleRate=8000;destination={};
  constructor(){constructions++;}
  createGain(){return node();}
  createBiquadFilter(){return node();}
  createOscillator(){const result=node();oscillators.push(result);return result;}
  createBufferSource(){const result=node();buffers.push(result);return result;}
  createBuffer(_channels:number,length:number){return {getChannelData:()=>new Float32Array(length)};}
  resume(){return Promise.resolve();}
}
beforeEach(()=>{
  vi.resetModules();nodes=[];oscillators=[];buffers=[];constructions=0;
  vi.stubGlobal('window',{AudioContext:AudioMock});
});
afterEach(()=>vi.unstubAllGlobals());

describe('pet animal sounds',()=>{
  it('does not initialize audio while muted or at zero volume',async()=>{
    const {playPetSound}=await import('./pet-sounds');
    for (const kind of ['cat','dog','capybara','snake','rooster'] as const) {
      playPetSound(kind,'play',{sound:false,volume:.7});
      playPetSound(kind,'play',{sound:true,volume:0});
    }
    expect(constructions).toBe(0);
  });
  it('synthesizes a short meow and disconnects every node when stopped',async()=>{
    const {playPetSound}=await import('./pet-sounds');
    const stop=playPetSound('cat','play',{sound:true,volume:.4});
    expect(oscillators).toHaveLength(2);
    expect(nodes[0].gain.value).toBeCloseTo(.22);
    for(const source of oscillators) expect(source.start).toHaveBeenCalledOnce();
    stop();stop();
    for(const created of nodes) expect(created.disconnect).toHaveBeenCalledOnce();
  });
  it('cancels the previous animal call before starting another',async()=>{
    const {playPetSound}=await import('./pet-sounds');
    playPetSound('cat','eat',{sound:true,volume:.7});
    const previous=[...nodes];
    playPetSound('dog','play',{sound:true,volume:.7});
    for(const created of previous) expect(created.disconnect).toHaveBeenCalledOnce();
    expect(constructions).toBe(1);
    expect(buffers).toHaveLength(1);
  });
  it('uses a low pulsed purr for stroking the cat',async()=>{
    const {playPetSound}=await import('./pet-sounds');
    playPetSound('cat','pet',{sound:true,volume:.7});
    expect(oscillators).toHaveLength(2);
    expect(oscillators[1].frequency.value).toBe(27);
    expect(buffers).toHaveLength(0);
  });
  it('releases sources automatically at the end of a call',async()=>{
    const {playPetSound,stopPetSound}=await import('./pet-sounds');
    playPetSound('dog','bath',{sound:true,volume:.7});
    oscillators[1].onended?.();
    stopPetSound();
    for(const created of nodes) expect(created.disconnect).toHaveBeenCalledOnce();
  });
  it('also stops an existing call when the next request is muted',async()=>{
    const {playPetSound}=await import('./pet-sounds');
    playPetSound('cat','play',{sound:true,volume:.7});
    playPetSound('cat','play',{sound:false,volume:.7});
    expect(oscillators).toHaveLength(2);
    for(const created of nodes) expect(created.disconnect).toHaveBeenCalledOnce();
  });
  it('does not throw without Web Audio support',async()=>{
    vi.stubGlobal('window',{});
    const {playPetSound}=await import('./pet-sounds');
    expect(()=>playPetSound('dog','rest',{sound:true,volume:.7})).not.toThrow();
    expect(constructions).toBe(0);
  });
  it.each<PetKind>(['capybara','snake','rooster'])('plays and releases %s without using human speech',async kind=>{
    const humanVoice = vi.fn();
    vi.stubGlobal('speechSynthesis',{speak:humanVoice});
    const {playPetSound,stopPetSound}=await import('./pet-sounds');
    playPetSound(kind,'play',{sound:true,volume:.3});
    const sources = [...oscillators,...buffers];
    expect(sources.length).toBeGreaterThan(0);
    expect(humanVoice).not.toHaveBeenCalled();
    expect(nodes[0].gain.value).toBeCloseTo(.165);
    for (const source of sources) {
      expect(source.start).toHaveBeenCalledOnce();
      expect(source.stop.mock.calls[0][0]).toBeLessThan(1);
    }
    const finalSource = sources.find(source=>source.onended);
    expect(finalSource).toBeDefined();
    finalSource!.onended?.();
    stopPetSound();
    for(const created of nodes) expect(created.disconnect).toHaveBeenCalledOnce();
  });
  it('uses a soft breath for the snake instead of a tonal voice',async()=>{
    const {playPetSound}=await import('./pet-sounds');
    playPetSound('snake','pet',{sound:true,volume:.5});
    expect(buffers).toHaveLength(1);
    expect(oscillators).toHaveLength(0);
    expect(buffers[0].buffer).toBeDefined();
  });
});
