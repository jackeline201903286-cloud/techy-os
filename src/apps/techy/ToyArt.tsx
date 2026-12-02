import type { CSSProperties } from 'react';
import { TechyMascot } from '../../os/TechyArt';
import { FACE_POS, type FaceSlot, type ProductId } from './toys';
const navy='#344669';
function SceneDrawing({scene}:{scene:number}){
 const tree=(x:number,y:number)=><g transform={`translate(${x} ${y})`}><rect x="-8" y="0" width="16" height="70" rx="5" fill="#bc926b"/><circle cy="-6" r="34" fill="#8bc8a9" stroke={navy} strokeWidth="3"/><circle cx="-18" cy="11" r="25" fill="#a8d7af"/><circle cx="20" cy="10" r="23" fill="#b9dfb2"/></g>;
 return <><rect width="300" height="240" fill={scene===1?'#384a7b':scene===3?'#b3e2eb':'#d8edf0'}/>
 {scene!==1&&scene!==3&&<><path d="M0 168q80-37 150 2t150-8v78H0Z" fill="#b7d7aa"/><circle cx="249" cy="41" r="23" fill="#f6d67b"/><path d="M17 45q8-14 23-7 13-21 27-2 16-5 20 11Z" fill="#fff"/></>}
 {scene===0&&<>{tree(235,117)}<path d="M54 117 114 67l60 50" fill="#d69bb9" stroke={navy} strokeWidth="4"/><path d="M64 117h101v72H64Z" fill="#ffe8b4" stroke={navy} strokeWidth="4"/><rect x="103" y="142" width="25" height="47" rx="6" fill="#9cbcd8"/><rect x="76" y="132" width="20" height="20" rx="4" fill="#fbfcff" stroke={navy} strokeWidth="3"/>{[32,195,271].map(x=><g key={x}><path d={`M${x} 210v-25`} stroke="#739b72" strokeWidth="4"/><circle cx={x} cy="181" r="11" fill="#dca5c5"/><circle cx={x} cy="181" r="5" fill="#ffe0a0"/></g>)}</>}
 {scene===1&&<>{[[28,35],[86,27],[257,108],[43,161],[225,205],[188,33]].map(([x,y])=><path key={x} d={`M${x} ${y-7}l3 5 6 2-6 2-3 5-2-5-6-2 6-2Z`} fill="#f6dfa6"/>)}<circle cx="239" cy="51" r="25" fill="#c4b2e1"/><ellipse cx="239" cy="51" rx="39" ry="8" fill="none" stroke="#efc2d6" strokeWidth="6" transform="rotate(-25 239 51)"/><g transform="rotate(22 148 131)"><path d="M127 166q-25-50 23-105 47 55 22 105Z" fill="#f4f6fb" stroke={navy} strokeWidth="4"/><circle cx="150" cy="113" r="16" fill="#acdbe4" stroke={navy} strokeWidth="4"/><path d="m129 141-24 27 25-7m40-20 25 27-26-7" fill="#db9abc" stroke={navy} strokeWidth="3"/><path d="M137 171q13 47 26 0" fill="#f7cd7f"/></g></>}
 {scene===2&&<>{tree(41,98)}<path d="M0 206h300m-300 12h300" stroke="#b98c6b" strokeWidth="5"/>{[20,42,64,86,108,130,152,174,196,218,240,262,284].map(x=><path key={x} d={`M${x} 203v20`} stroke={navy} strokeWidth="3"/>)}{[65,130,195].map((x,i)=><g key={x}><rect x={x} y={i===2?120:137} width="58" height={i===2?70:53} rx="10" fill={['#d6add5','#f0cf87','#8ec8c2'][i]} stroke={navy} strokeWidth="3"/><rect x={x+9} y={i===2?131:145} width="32" height="24" rx="5" fill="#f7fcff"/>{[12,45].map(n=><circle key={n} cx={x+n} cy="190" r="11" fill="#708eae" stroke={navy} strokeWidth="3"/>)}</g>)}</>}
 {scene===3&&<><path d="M0 213q70-23 134 0t166-2v29H0Z" fill="#e6d5a8"/>{[31,72,253].map(x=><path key={x} d={`M${x} 223q-18-42 0-73m0 52q24-17 22-40`} stroke="#78bda3" strokeWidth="10" fill="none" strokeLinecap="round"/>)}{[[83,67,'#eaa6bf'],[187,124,'#f3cc7f'],[106,160,'#9eacd9']].map(([x,y,c])=><g key={x} transform={`translate(${x} ${y})`}><path d="M-24 0-47-18v36Z" fill={c as string} stroke={navy} strokeWidth="3"/><ellipse rx="36" ry="25" fill={c as string} stroke={navy} strokeWidth="3"/><circle cx="16" cy="-4" r="4" fill={navy}/><path d="m12 9 7 3 6-3" fill="none" stroke={navy} strokeWidth="2"/></g>)}{[25,145,235,275].map((x,i)=><circle key={x} cx={x} cy={38+i*14} r="6" fill="none" stroke="#fff" strokeWidth="3"/>)}</>}
 {scene===4&&<>{['#e8acc6','#efcd8e','#a9d4b2','#a8cbdc'].map((c,i)=><path key={c} d={`M${30+i*10} 143a${120-i*10} ${108-i*10} 0 0 1 ${240-i*20} 0`} fill="none" stroke={c} strokeWidth="11"/>)}{tree(55,148)}{tree(245,151)}<path d="M134 193q-21-36 8-42 26 2 18 29l12 16Z" fill="#c8a683" stroke={navy} strokeWidth="3"/><circle cx="146" cy="160" r="3" fill={navy}/><ellipse cx="160" cy="197" rx="28" ry="14" fill="#d2b48e"/></>}
 {scene===5&&<><g transform="translate(69 13)"><TechyMascot size={168}/></g><circle cx="39" cy="184" r="24" fill="#ddb796" stroke={navy} strokeWidth="3"/><path d="m19 169-3-20 18 16m17 0 14-16-1 23" fill="#ddb796" stroke={navy} strokeWidth="3"/><circle cx="32" cy="182" r="3" fill={navy}/><circle cx="47" cy="182" r="3" fill={navy}/><path d="M248 177q22-28 37 5t-30 23q-15-7-7-28Z" fill="#a6cda9" stroke={navy} strokeWidth="3"/><circle cx="260" cy="178" r="3" fill={navy}/></>}
 </>;
}
export function PuzzlePicture({scene=0,size=80,piece,cols=2,rows=2}:{scene?:number;size?:number;piece?:number;cols?:number;rows?:number}){
 const view=piece===undefined?'0 0 300 240':`${piece%cols*300/cols} ${Math.floor(piece/cols)*240/rows} ${300/cols} ${240/rows}`;
 return <svg viewBox={view} width={size} height={piece===undefined?size*.8:size} preserveAspectRatio="none" aria-hidden="true"><SceneDrawing scene={scene}/></svg>;
}
export function ProductArt({id,size=64}:{id:ProductId;size?:number}){
 return <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true"><g stroke={navy} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
 {id==='apple'&&<><path d="M50 32C20 16 11 48 26 74q13 19 24 10 17 11 29-14 15-38-14-41Z" fill="#e9a1ad"/><path d="m50 32 4-17m1 11q17-17 27-10-7 17-27 10" fill="#97cdb1"/><path d="M31 42q-9 9-5 20" stroke="#ffe9ef" strokeWidth="6"/></>}
 {id==='water'&&<><rect x="31" y="25" width="38" height="62" rx="12" fill="#afdce9"/><rect x="39" y="13" width="22" height="14" rx="4" fill="#8daed2"/><path d="M31 50h38v21H31Z" fill="#f3fbff"/><path d="M50 53q-15 17 0 17t0-17" fill="#9ac9e0"/></>}
 {id==='pencil'&&<g transform="rotate(28 50 50)"><path d="M39 20h22v55L50 90 39 75Z" fill="#f1d18b"/><path d="m39 75 11 15 11-15Z" fill="#e6ba9b"/><path d="m45 84 5 6 5-6" fill={navy}/><path d="M39 20v-9h22v9" fill="#d8a3c4"/><path d="M50 25v44" stroke="#fff1c6"/></g>}
 {id==='ball'&&<><circle cx="50" cy="51" r="35" fill="#e7b2cf"/><path d="M19 39q30 19 61-2M24 74q22-25 49 0M48 17q-7 19-29 22m34-22q-6 17 27 20" fill="#a8d5cc"/><path d="M50 50v35" fill="none"/></>}
 {id==='book'&&<><rect x="22" y="15" width="57" height="72" rx="7" fill="#b5abe1"/><path d="M31 15v72m0-12h48" fill="none"/><rect x="41" y="27" width="25" height="22" rx="4" fill="#fff0c7"/><path d="M41 61h24"/></>}
 {id==='juice'&&<><path d="M30 29h40l-5 57H35Z" fill="#f1ca8c"/><path d="m45 29 8-17h20" fill="none" stroke="#9baccd" strokeWidth="6"/><path d="M29 30h42" strokeWidth="6"/><circle cx="50" cy="57" r="14" fill="#e8a9ac"/><path d="m51 43 5-5"/></>}
 </g></svg>;
}
export function FacePart({id}:{id:string}){
 return <g stroke={navy} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
 {id==='ojos-redondos'&&<>{[30,70].map(x=><g key={x}><ellipse cx={x} cy="50" rx="13" ry="18" fill="#fff"/><ellipse cx={x+3} cy="53" rx="5" ry="8" fill={navy}/></g>)}</>}
 {id==='ojos-felices'&&<><path d="M17 57q13-25 26 0m14 0q13-25 26 0" fill="none" strokeWidth="6"/></>}
 {id==='gafas'&&<><circle cx="28" cy="51" r="21" fill="#c6e9ed"/><circle cx="73" cy="51" r="21" fill="#c6e9ed"/><path d="M49 51h3M5 46H0m96 0h4"/><circle cx="29" cy="54" r="5" fill={navy}/><circle cx="73" cy="54" r="5" fill={navy}/></>}
 {id==='nariz-redonda'&&<ellipse cx="50" cy="50" rx="23" ry="18" fill="#e9a9b8"/>}
 {id==='nariz-triangular'&&<path d="m50 30 24 38H26Z" fill="#f2bf8d"/>}
 {id==='sonrisa'&&<path d="M19 36q30 43 62 0Z" fill="#d991b0"/>}
 {id==='sorpresa'&&<ellipse cx="50" cy="51" rx="18" ry="27" fill="#c987a4"/>}
 {id==='sombrero'&&<><path d="M26 60V21h48v39" fill="#aeaddd"/><path d="M24 48h52v13H24Z" fill="#dfb7d0"/><path d="M10 62h80" strokeWidth="9"/></>}
 {id==='gorra'&&<><path d="M17 61q0-49 57-28 17 8 13 28Z" fill="#94cbbb"/><path d="M48 61h49" stroke="#6da899" strokeWidth="10"/></>}
 {(id==='zapatos'||id==='botas')&&<>{[12,58].map(x=><path key={x} d={id==='botas'?`M${x} 20h24v36q15 0 16 20H${x}Z`:`M${x} 45h20q20 5 19 30H${x}Z`} fill={id==='botas'?'#99bcd6':'#d6aad0'}/>)}</>}
 {(id==='brazos'||id==='guantes')&&<><path d="M10 35q22 8 28 31m24 0q6-23 28-31" stroke="#c79e79" strokeWidth="11" fill="none"/>{id==='guantes'&&<><circle cx="10" cy="34" r="9" fill="#f3f3ff"/><circle cx="90" cy="34" r="9" fill="#f3f3ff"/></>}</>}
 </g>;
}
export function FacePicture({parts,size=270,tier=1,slots=false}:{parts:Partial<Record<FaceSlot,string>>;size?:number;tier?:number;slots?:boolean}){
 const drawPart=(slot:FaceSlot,id:string)=>{const p=FACE_POS[slot];return <svg key={slot} x={p.x} y={p.y} width={p.w} height={p.h} viewBox="0 0 100 100" preserveAspectRatio="none"><FacePart id={id}/></svg>;};
 return <svg viewBox="0 0 300 300" width={size} height={size} style={{maxWidth:'100%',height:'auto'} as CSSProperties} aria-hidden="true">
  <ellipse cx="150" cy="282" rx="92" ry="11" fill="#b3c8c1" opacity=".3"/>
  {parts.arms&&drawPart('arms',parts.arms)}
  <path d="M68 139q0-86 81-86t83 86q21 110-80 113Q53 249 68 139Z" fill={['#e2c29e','#c9d6a5','#e5bccd','#c8bce0','#bed5d4','#e8cc99'][tier-1]} stroke={navy} strokeWidth="4"/>
  {slots&&<path d="M96 82h108v56H96Zm28 52h52v39h-52Zm-10 45h72v34h-72Z" fill="none" stroke="#fff" strokeDasharray="6 5" strokeWidth="3"/>}
  {(Object.entries(parts)as[FaceSlot,string][]).filter(([slot])=>slot!=='arms').map(([slot,id])=>drawPart(slot,id))}
 </svg>;
}
