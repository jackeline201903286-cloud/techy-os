import { useState } from 'react';
import { useOs, useWindow } from '../../os/osContext';
import { addFile, isInside } from '../../core/files';
import { Emoji } from '../../os/Emoji';
import { Icon } from '../../os/Icon';
import type { EmojiName } from '../../core/emoji';
import { speak } from '../../core/speech';
import AnimalDictionary from '../animales/AnimalDictionary';
import { AnimalArt } from '../animales/AnimalArt';
import { ANIMALS, searchAnimals } from '../animales/model';
import './techy.css';
import '../animales/searchIntegration.css';
const resources:{name:string;icon:EmojiName;fact:string}[]=[
 {name:'Gato',icon:'cat-face',fact:'Los gatos tienen bigotes y patas suaves.'},
 {name:'Perro',icon:'dog-face',fact:'Los perros pueden aprender muchas señales.'},
 {name:'Dinosaurio',icon:'t-rex',fact:'Los dinosaurios vivieron hace mucho tiempo.'},
 {name:'Luna',icon:'crescent-moon',fact:'La Luna gira alrededor de la Tierra.'},
 {name:'Mariposa',icon:'butterfly',fact:'La mariposa tiene cuatro alas.'},
 {name:'Tortuga',icon:'turtle',fact:'Las tortugas tienen caparazón.'},
];
type BrowserTab = 'buscar' | 'subir' | 'animales';
const asTab = (tab: string | undefined): BrowserTab => tab === 'subir' || tab === 'animales' ? tab : 'buscar';
const fold = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
export default function BrowserApp(){
 const os=useOs(),win=useWindow();
 const [query,setQuery]=useState(win.params.query??''),[search,setSearch]=useState(win.params.query??''),[selected,setSelected]=useState(''),[notice,setNotice]=useState('');
 const [tab,setTab]=useState<BrowserTab>(()=>asTab(win.params.tab));
 const [dictionaryStart,setDictionaryStart]=useState({query:win.params.query??'',animalId:win.params.animal??'',run:0});
 const [seenNonce,setSeenNonce]=useState(win.params.nonce);
 if(seenNonce!==win.params.nonce){
  setSeenNonce(win.params.nonce);setTab(asTab(win.params.tab));setNotice('');
  setQuery(win.params.query??'');setSearch(win.params.query??'');
  setDictionaryStart(s=>({query:win.params.query??'',animalId:win.params.animal??'',run:s.run+1}));
 }
 function openDictionary(animalId='',fromQuery=''){
  setDictionaryStart(s=>({query:fromQuery,animalId,run:s.run+1}));setTab('animales');setNotice('');
 }
 function doSearch(value:string){setQuery(value);setSearch(value.trim());setNotice('');}
 function download(r:typeof resources[number]){
  const id=crypto.randomUUID(),now=new Date().toISOString();
  const candidate=addFile(os.profile.files,'downloads',r.name,{type:'bild',emoji:r.icon},id,now);
  if(!candidate.ok){setNotice('No se pudo guardar esta imagen. Revisa tus archivos.');return;}
  os.update(p=>{const next=addFile(p.files,'downloads',r.name,{type:'bild',emoji:r.icon},id,now);return next.ok?{...p,files:next.files}:p;});
  const reward=os.completeLevel('browser','descargar',3);setNotice(`¡Descargado en Descargas! +${reward.bytes} Bytes`);speak('Busca tu imagen en Descargas.');
 }
 function upload(){
  const file=os.profile.files.find(f=>f.id===selected&&!f.folder&&!isInside(os.profile.files,f.id,'trash'));
  if(!file)return;
  const r=os.completeLevel('browser','subir',3);setNotice(`¡Subiste ${file.name} en el simulador! +${r.bytes} Bytes`);setSelected('');speak('Muy bien. El archivo está en el espacio de práctica.');
 }
 const matches=resources.filter(r=>fold(r.name).includes(fold(search)));
 const animalMatches=searchAnimals(search),shownAnimals=search?animalMatches:animalMatches.slice(0,6);
 return <div className="techy-page app-scroll techy-browser"><h2>Techy Busca</h2><p>Aprende a buscar información, abrir resultados, descargar fichas y subir archivos de tu computadora virtual.</p>
  <nav className="techy-tools" aria-label="Secciones del navegador"><button className="btn btn-sky" aria-pressed={tab==='buscar'} onClick={()=>{setTab('buscar');setNotice('');}}><Icon name="search" size={20}/> Buscar</button><button className="btn btn-sky" aria-pressed={tab==='animales'} onClick={()=>openDictionary()}><AnimalArt id="capibara" size={28}/> Diccionario de animales</button><button className="btn btn-sky" aria-pressed={tab==='subir'} onClick={()=>{setTab('subir');setNotice('');}}><Icon name="upload" size={20}/> Subir archivo</button><button className="btn btn-ghost" onClick={()=>os.openApp('dateien',{folder:'downloads'})}><Icon name="download" size={20}/> Descargas</button></nav>
  {tab==='buscar'?<>
   <form className="techy-tools techy-search-form" onSubmit={e=>{e.preventDefault();doSearch(query);}}><label className="techy-search-label">¿Qué quieres descubrir?<input className="techy-input" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Prueba: capibara, aves, bosque…" aria-label="Buscar"/></label><button className="btn btn-leaf">Buscar</button><button type="button" className="btn btn-ghost" onClick={()=>doSearch('')}>Ver todo</button></form>
   <p className="techy-search-tip">Un buscador encuentra información a partir de palabras. Escribe una, pulsa Buscar y abre un resultado para leerlo.</p>
   <div className="techy-search-suggestions" aria-label="Ideas para buscar"><span>Prueba con:</span>{['Capibara','Aves','Herbívoros','Océano'].map(word=><button key={word} className="btn btn-ghost btn-small" onClick={()=>doSearch(word)}>{word}</button>)}</div>
   {!search&&<section className="techy-dictionary-banner"><AnimalArt id="capibara" size={105}/><div><span className="techy-search-eyebrow">PARA EXPLORAR CON TECHY</span><h3>Un mundo de animales</h3><p>{ANIMALS.length} fichas ilustradas: descubre dónde viven, qué comen y cómo son.</p><button className="btn btn-leaf" onClick={()=>openDictionary()}>Abrir el diccionario <Icon name="next" size={20}/></button></div></section>}
   <section aria-label="Resultados de animales"><h3>{search?`${animalMatches.length} ${animalMatches.length===1?'ficha de animal encontrada':'fichas de animales encontradas'}`:'Conoce algunos animales'}</h3><p>Resultados del diccionario de Techy.</p><div className="techy-animal-results">{shownAnimals.map(animal=><button key={animal.id} className="techy-animal-result" data-animal-result={animal.id} onClick={()=>openDictionary(animal.id,search)}><AnimalArt id={animal.id} size={90}/><span><small>Diccionario de animales</small><strong>{animal.name}</strong><span>{animal.summary}</span><b>Abrir ficha <Icon name="next" size={18}/></b></span></button>)}</div></section>
   {matches.length>0&&<section aria-label="Imágenes para descargar"><h3>Imágenes para practicar descargas</h3><p>Descarga una imagen, encuéntrala en Archivos y prueba a subirla.</p><div className="techy-grid">{matches.map(r=><section className="techy-tile" key={r.name}><Emoji name={r.icon} size={64}/><strong>{r.name}</strong><span>{r.fact}</span><button className="btn btn-ghost" onClick={()=>speak(r.fact,{force:true})}><Icon name="speaker" size={20}/> Escuchar</button><button className="btn btn-leaf" onClick={()=>download(r)}><Icon name="download" size={20}/> Descargar</button></section>)}</div></section>}
   {!matches.length&&!animalMatches.length&&<div className="techy-search-empty" role="status"><Icon name="search" size={42}/><h3>No encontramos esa palabra</h3><p>Prueba con un animal, su alimento o el lugar donde vive. También puedes recorrer todas las fichas.</p><button className="btn btn-leaf" onClick={()=>openDictionary()}>Explorar el diccionario</button></div>}
  </>:tab==='animales'?<AnimalDictionary key={dictionaryStart.run} initialQuery={dictionaryStart.query} initialAnimalId={dictionaryStart.animalId}/>:<div><h3>Elige un archivo de tu computadora virtual</h3><label>Archivo<select className="techy-input" value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Elige un archivo</option>{os.profile.files.filter(f=>!f.folder&&!isInside(os.profile.files,f.id,'trash')).map(f=><option value={f.id} key={f.id}>{f.name}</option>)}</select></label><button className="btn btn-leaf" disabled={!selected} onClick={upload}>Subir</button><p>La subida es una simulación: los archivos permanecen en este navegador.</p></div>}
  <p aria-live="polite">{notice}</p>
 </div>;
}
