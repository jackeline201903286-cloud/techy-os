import type { ReactNode } from 'react';
import { TechyMascot } from '../../os/TechyArt';
import type { SocialArt } from './model';
const ink='#405476';
function Person({x=0,y=0,shirt='#99cbc3',skin='#d6a982',hair='#66537a',scale=1}:{x?:number;y?:number;shirt?:string;skin?:string;hair?:string;scale?:number}){
 return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M7 62q0-21 23-21t23 21" fill={shirt} stroke={ink} strokeWidth="2.5"/><ellipse cx="30" cy="26" rx="20" ry="22" fill={skin} stroke={ink} strokeWidth="2.5"/><path d="M10 25Q5 0 30 2q23-1 20 23L37 15l-8 5-9-7Z" fill={hair}/><circle cx="23" cy="27" r="2" fill={ink}/><circle cx="37" cy="27" r="2" fill={ink}/><path d="M23 36q7 6 14 0" stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round"/></g>;
}
export function SocialIcon({kind,size=76}:{kind:SocialArt;size?:number}){
 let art:ReactNode;
 switch(kind){
 case 'library': art=<><path d="M13 34 50 13l37 21" fill="#a7c4e2"/><path d="M18 35h64v50H18Z" fill="#f7e7cb"/><path d="M14 86h72M24 39v37m52-37v37"/><rect x="32" y="43" width="36" height="34" rx="3" fill="#fff9ec"/><path d="M38 48v23m10-23v23m10-23v23" stroke="#b789bc" strokeWidth="6"/></>;break;
 case 'school': art=<><path d="m9 38 41-26 41 26" fill="#d9b0cc"/><rect x="18" y="37" width="64" height="49" rx="3" fill="#fff0c9"/><path d="M44 86V62h15v24" fill="#8eb6d8"/><rect x="27" y="47" width="11" height="12" rx="2" fill="#b7ddd6"/><rect x="62" y="47" width="11" height="12" rx="2" fill="#b7ddd6"/><circle cx="50" cy="28" r="6" fill="#fff"/><path d="M50 24v5h4"/></>;break;
 case 'market': art=<><rect x="14" y="39" width="72" height="44" rx="5" fill="#f6e5ce"/><path d="m12 39 9-20h58l9 20" fill="#a3d0bf"/><path d="M27 20v20m16-20v20m16-20v20m16-20v20" stroke="#fff5df" strokeWidth="7"/><path d="M12 40q7 12 15 0 8 12 16 0 8 12 16 0 8 12 16 0 8 12 13 0" fill="#a3d0bf"/><path d="M20 70h60v12H20Z" fill="#ddbb8c"/><circle cx="31" cy="61" r="8" fill="#e8a2a8"/><circle cx="49" cy="62" r="8" fill="#e6c36e"/><circle cx="67" cy="60" r="8" fill="#b1ce86"/><path d="m31 53 3-5m15 6 3-5m15 3 3-5"/></>;break;
 case 'park': art=<><path d="M6 85h88" stroke="#98bc90" strokeWidth="8"/><path d="M29 79V45" stroke="#b98d6b" strokeWidth="8"/><path d="M12 47C-1 25 23 14 31 22 43 9 63 32 48 47Z" fill="#a7d1aa"/><path d="M52 63h36m-32 8h28m-25-8v20m22-20v20" stroke="#ac8c71" strokeWidth="6"/><circle cx="73" cy="38" r="9" fill="#f4d47d"/></>;break;
 case 'plaza': art=<><ellipse cx="50" cy="79" rx="37" ry="10" fill="#c1d5e1"/><path d="M16 67h68q-6 17-34 17T16 67Z" fill="#a4c8d9"/><path d="M50 67V40M34 39h32q-4 11-16 11T34 39Z" fill="#c6e2ee"/><path d="M50 38q-21-23-27-5m27 5q21-23 27-5M50 38V16" stroke="#83b6d3" strokeWidth="4" fill="none"/><circle cx="50" cy="13" r="4" fill="#c0e2e8"/></>;break;
 case 'workshop': art=<><rect x="15" y="43" width="70" height="43" rx="7" fill="#dcb98f"/><path d="M34 43V30h32v13" fill="none" strokeWidth="6"/><path d="M15 60h70"/><path d="M44 53h12v15H44Z" fill="#fff0c3"/><path d="m63 19 9-9q7 16-5 21L46 51l-8-8 21-20q-5-12 4-16v12Z" fill="#a3c6d6"/></>;break;
 case 'home': art=<><path d="m10 44 40-31 40 31" fill="#b4b0d7"/><path d="M20 39v47h60V39L50 18Z" fill="#f4d5c9"/><path d="M44 86V63h15v23" fill="#a0c8c0"/><rect x="28" y="46" width="12" height="12" rx="2" fill="#fff2c5"/><rect x="61" y="46" width="12" height="12" rx="2" fill="#fff2c5"/></>;break;
 case 'garden': art=<><path d="M15 70h70L77 88H23Z" fill="#d9b08c"/><path d="M50 69V30" stroke="#70a487" strokeWidth="5"/><path d="M49 48Q17 50 19 24q25-2 30 24M51 41q26-21 31-7 3 20-31 17" fill="#9ecaac"/><circle cx="50" cy="23" r="11" fill="#e4aac4"/><circle cx="50" cy="23" r="4" fill="#f7da91"/></>;break;
 case 'community': art=<><path d="m7 35 43-24 43 24" fill="#a6c2db"/><rect x="14" y="35" width="72" height="52" rx="5" fill="#f8e7cf"/><Person x={19} y={43} scale={.6} skin="#b78a6d" shirt="#accda6"/><Person x={47} y={43} scale={.6} skin="#edc4a2" shirt="#c9acd9"/></>;break;
 case 'book': art=<><path d="M50 27Q29 12 10 24v56q20-9 40 4 20-13 40-4V24Q69 12 50 27Z" fill="#fff6df"/><path d="M50 27v57M22 38h17M22 49h17M62 38h16M62 49h16" stroke="#90b7c1" strokeWidth="3"/><path d="M21 65h18m23 0h17" stroke="#c59bbc" strokeWidth="4"/></>;break;
 case 'pencil': art=<><path d="m22 73 46-57 15 13-45 56-22 6Z" fill="#f1cc85"/><path d="m68 16 5-5q4-4 8 0l10 8q3 5 0 8l-8 2Z" fill="#e9aac1"/><path d="m22 73 16 12-22 6Z" fill="#f8e9ce"/><path d="m25 78 7 5-11 4Z" fill={ink}/></>;break;
 case 'basket': art=<><path d="M12 45h76L78 86H22Z" fill="#dfbb8d"/><path d="M30 46q0-43 40 0" fill="none" strokeWidth="5"/><path d="m30 55 4 24m16-24v24m19-24-4 24" stroke="#fff1d4" strokeWidth="4"/></>;break;
 case 'ball': art=<><circle cx="50" cy="50" r="35" fill="#f2d6c6"/><path d="M23 28q30 4 52 41M19 66q25-22 62-29" fill="none" stroke="#9abcca" strokeWidth="7"/><circle cx="50" cy="50" r="11" fill="#e9aac3"/></>;break;
 case 'hands': case 'share': art=<><Person x={3} y={24} scale={.8} skin="#bb8c6d" shirt="#a6cbc7"/><Person x={50} y={24} scale={.8} skin="#e7bf9c" shirt="#c0afd6"/><path d="M34 61h32v25H34Z" fill="#fff2cf"/><path d="M50 61v25" stroke="#c9a482"/><path d="m30 48 8-7m24 0 8 7" stroke="#c597b5" strokeWidth="3"/></>;break;
 case 'family': art=<><Person x={0} y={15} scale={.82} hair="#aca3aa" shirt="#acc9a6"/><Person x={48} y={16} scale={.82} shirt="#acbcdd" skin="#b99076"/><Person x={28} y={43} scale={.62} shirt="#e9b5c6" skin="#d9a67d"/></>;break;
 case 'listen': art=<><Person x={21} y={28} scale={.9}/><path d="M63 14h26v20H72l-9 9Z" fill="#e2d6ef"/><path d="M70 21h13m-13 7h9" stroke="#8d80ac"/><path d="M14 44q-12 11 0 22" stroke="#89b4c2" fill="none" strokeWidth="4"/></>;break;
 case 'ask': art=<><Person x={20} y={30} scale={.85}/><path d="M67 32q-8-12 3-19 18-5 18 8 0 7-12 12v7" fill="none" stroke="#ac8dc0" strokeWidth="6"/><circle cx="76" cy="48" r="3" fill="#ac8dc0"/></>;break;
 case 'ignore': art=<><Person x={19} y={25} shirt="#c5cad5"/><path d="M9 13h26v16H17l-8 6Z" fill="#e3e5eb"/><path d="M68 22h20m-6-6 6 6-6 6" stroke="#b7a5bb" strokeWidth="4" fill="none"/></>;break;
 case 'shout': art=<><Person x={18} y={25} shirt="#d6b3c7"/><path d="m72 36 15-8m-12 20h16m-17 8 13 9" stroke="#d59aa7" strokeWidth="4"/><ellipse cx="48" cy="62" rx="5" ry="6" fill="#c48c9d" stroke="none"/></>;break;
 case 'order': art=<><rect x="10" y="19" width="25" height="31" rx="6" fill="#b5d8c5"/><rect x="40" y="34" width="25" height="31" rx="6" fill="#ecd095"/><rect x="70" y="49" width="23" height="31" rx="6" fill="#c6b0d9"/><path d="M20 67h27m-6-6 6 6-6 6M55 84h20m-5-5 5 5-5 5" fill="none" strokeWidth="3"/><path d="M22 29v11m28 4h7l-7 11h7m22 4h7l-5 6 5 7h-7" strokeWidth="3" fill="none"/></>;break;
 case 'map': art=<><path d="m9 25 26-10 30 10 26-10v65L65 90 35 80 9 90Z" fill="#f3e8cb"/><path d="M35 15v65m30-55v65" stroke="#c4bba7"/><path d="M22 65q29-40 52-18" fill="none" stroke="#93b3c9" strokeWidth="7" strokeDasharray="4 6"/><path d="M81 39c0 10-12 20-12 20s-12-10-12-20a12 12 0 0 1 24 0Z" fill="#dfa3b9"/><circle cx="69" cy="39" r="4" fill="#fff"/></>;break;
 case 'paint': art=<><path d="M52 15C4 9 4 77 38 85c23 7 15-16 30-16 39 1 30-49-16-54Z" fill="#f0d7b6"/><circle cx="29" cy="38" r="7" fill="#dba7bc"/><circle cx="47" cy="28" r="7" fill="#e6c575"/><circle cx="67" cy="38" r="7" fill="#9ac7b4"/><path d="m36 82 27-32" strokeWidth="8"/><path d="m61 53 12-16" stroke="#b5a4d4" strokeWidth="10"/></>;break;
 case 'paper': art=<><path d="M24 12h39l15 15v61H24Z" fill="#fff5de"/><path d="M63 12v17h15" fill="#d8c8e5"/><path d="M35 41h31M35 52h31M35 63h22" stroke="#a4c2ce" strokeWidth="4"/></>;break;
 }
 return <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{flexShrink:0}}>{art}</svg>;
}
export function SocialScene({theme,page=0}:{theme:'park'|'family';page?:number}){
 return <svg className="social-scene" viewBox="0 0 640 290" role="img" aria-label={theme==='park'?'Un grupo comparte y cuida el parque.':'Personas de distintos hogares crean un mural juntas.'}>
  <rect width="640" height="290" rx="24" fill={theme==='park'?'#e0f1ec':'#eee7f2'}/>
  <path d="M0 219Q320 174 640 221v69H0Z" fill={theme==='park'?'#bfd9b5':'#d5c6df'}/>
  {theme==='park'?<><circle cx="555" cy="58" r="29" fill="#f6d791"/><rect x="73" y="88" width="18" height="143" rx="9" fill="#bc9a75"/><path d="M26 111C-4 66 34 31 70 54 107 9 160 52 136 91c30 38-30 75-52 49-25 21-56 1-58-29Z" fill="#99c7a1"/><path d="M200 173h141m-128 14h116m-113-15v55m106-55v55" stroke="#b7987b" strokeWidth="12" strokeLinecap="round"/></>:<><path d="M135 61h371v141H135Z" fill="#fff8e5" stroke="#c5b190" strokeWidth="5"/><path d="m147 188 62-71 68 58 67-78 78 80 66-46" fill="none" stroke="#a4c9b2" strokeWidth="9" strokeLinecap="round"/><circle cx="447" cy="99" r="20" fill="#efcf87"/></>}
  <Person x={165} y={138} skin="#bd9375" shirt="#abd3ca" scale={1.15}/>
  <Person x={340} y={143} skin="#e5ba9a" shirt="#d4aac2" scale={1.1}/>
  <Person x={253} y={143} skin="#cda88f" hair="#a7a1b0" shirt="#b5bfde" scale={1.1}/>
  <g transform="translate(475 141) scale(.58)"><TechyMascot size={180} mood={page===2?'cheer':'happy'}/></g>
  {theme==='park'&&<g transform={`translate(${page===0?375:page===1?228:420} 213) scale(.55)`}><SocialIcon kind={page===0?'ball':page===1?'book':'basket'} size={100}/></g>}
  {theme==='family'&&<g transform="translate(280 210) scale(.5)"><SocialIcon kind={page===1?'paint':'family'} size={100}/></g>}
 </svg>;
}
