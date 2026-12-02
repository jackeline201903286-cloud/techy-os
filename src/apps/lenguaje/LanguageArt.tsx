import { TechyMascot } from '../../os/TechyArt';
import type { PictureId, ReadingTheme, StoryProject } from './model';
export function WordPicture({id,size=100}:{id:PictureId;size?:number}){
 return <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" fill="none" className="language-picture">
  <g strokeLinecap="round" strokeLinejoin="round">
   {id==='sun'&&<><g stroke="#e2af4b" strokeWidth="6">{Array.from({length:8},(_,i)=><path key={i} d="M60 8v12" transform={`rotate(${i*45} 60 60)`}/>)}</g><circle cx="60" cy="60" r="29" fill="#ffe28b" stroke="#d7a449" strokeWidth="3"/><circle cx="50" cy="55" r="3" fill="#7a6546"/><circle cx="70" cy="55" r="3" fill="#7a6546"/><path d="M49 69q11 11 22 0" stroke="#7a6546" strokeWidth="3"/></>}
   {id==='moon'&&<><path d="M76 15a43 43 0 1 0 28 66C66 97 39 48 76 15Z" fill="#f8df95" stroke="#bd9b59" strokeWidth="3"/><path d="m91 14 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#c1b3e7"/><path d="M51 65q7 7 14 0" stroke="#9d8151" strokeWidth="3"/></>}
   {id==='cat'&&<><path d="m27 52-2-32 26 17m18 0 26-17-2 32" fill="#c9b3e9" stroke="#766594" strokeWidth="3"/><ellipse cx="60" cy="69" rx="42" ry="34" fill="#c9b3e9" stroke="#766594" strokeWidth="3"/><path d="m33 39-1-10 11 9m34 0 11-9-1 10" fill="#f2b4cc"/><ellipse cx="45" cy="65" rx="4" ry="6" fill="#4c5274"/><ellipse cx="76" cy="65" rx="4" ry="6" fill="#4c5274"/><path d="m56 77 4 4 4-4m-4 4v5m-28-8-19-3m19 10-19 4m75-11 19-3m-19 10 19 4" stroke="#6c5b88" strokeWidth="3"/></>}
   {id==='fish'&&<><path d="m82 59 28-25v51L82 67" fill="#a9cce9" stroke="#648eaf" strokeWidth="3"/><ellipse cx="52" cy="62" rx="39" ry="27" fill="#a9cce9" stroke="#648eaf" strokeWidth="3"/><path d="M49 35q14 24 0 54" stroke="#6e9cb9" strokeWidth="3"/><circle cx="30" cy="57" r="4" fill="#405b78"/><path d="M25 70q5 6 10 0" stroke="#405b78" strokeWidth="3"/><circle cx="17" cy="25" r="7" stroke="#b6d9e9" strokeWidth="3"/></>}
   {id==='frog'&&<><ellipse cx="60" cy="74" rx="41" ry="29" fill="#99d4b6" stroke="#51977f" strokeWidth="3"/><circle cx="35" cy="43" r="17" fill="#99d4b6" stroke="#51977f" strokeWidth="3"/><circle cx="84" cy="43" r="17" fill="#99d4b6" stroke="#51977f" strokeWidth="3"/><circle cx="35" cy="44" r="8" fill="white"/><circle cx="84" cy="44" r="8" fill="white"/><circle cx="35" cy="44" r="4" fill="#42665e"/><circle cx="84" cy="44" r="4" fill="#42665e"/><path d="M39 75q21 21 42 0" stroke="#42665e" strokeWidth="4"/></>}
   {id==='house'&&<><path d="M23 50h74v57H23Z" fill="#e5c0de" stroke="#8c7399" strokeWidth="3"/><path d="m12 51 48-40 48 40Z" fill="#a7cee9" stroke="#6886a5" strokeWidth="3"/><rect x="50" y="74" width="22" height="33" rx="3" fill="#a2d2b8" stroke="#5c9983" strokeWidth="3"/><rect x="31" y="61" width="15" height="16" rx="3" fill="#fff5c9"/><rect x="77" y="61" width="15" height="16" rx="3" fill="#fff5c9"/></>}
   {id==='child'&&<><path d="M26 109c0-34 68-34 68 0" fill="#9bbfe5" stroke="#6689b4" strokeWidth="3"/><circle cx="60" cy="52" r="33" fill="#dfad88" stroke="#a67458" strokeWidth="3"/><path d="M26 51q-5-44 38-41 37 2 30 45L78 28c-8 12-26 14-41 9Z" fill="#625477"/><circle cx="48" cy="54" r="3" fill="#4b4364"/><circle cx="73" cy="54" r="3" fill="#4b4364"/><path d="M48 69q12 10 24 0" stroke="#9c6558" strokeWidth="3"/></>}
   {id==='gnu'&&<><path d="M34 43Q6 35 18 16q-1 20 26 16m32 11q29-8 17-27 1 20-26 16" fill="#d3c5a7" stroke="#8e8168" strokeWidth="3"/><path d="M35 38 20 47l20 8m45-17 15 9-20 8" fill="#aaa5b5" stroke="#716b83" strokeWidth="3"/><path d="M36 32h47l-6 50q-17 28-36 0Z" fill="#aaa5b5" stroke="#716b83" strokeWidth="3"/><path d="M45 32q13-23 27 0" fill="#70677f"/><ellipse cx="58" cy="84" rx="23" ry="14" fill="#d4c9ce"/><circle cx="46" cy="55" r="4" fill="#544e68"/><circle cx="73" cy="55" r="4" fill="#544e68"/><path d="M52 85h2m12 0h2" stroke="#716b83" strokeWidth="4"/></>}
   {id==='tree'&&<><path d="M59 105V48" stroke="#a38362" strokeWidth="12"/><path d="M23 67C4 45 24 18 45 28 64 1 99 24 89 45c26 29-8 49-27 31-16 15-40 7-39-9Z" fill="#a4cfad" stroke="#609574" strokeWidth="3"/></>}
   {id==='flower'&&<><path d="M60 106V56m0 27Q28 55 24 80q6 17 36 9" stroke="#609574" strokeWidth="4" fill="#a4cfad"/><g fill="#e9b3cf" stroke="#b37c9d" strokeWidth="2">{[0,72,144,216,288].map(a=><ellipse key={a} cx="60" cy="30" rx="13" ry="22" transform={`rotate(${a} 60 49)`}/>)}</g><circle cx="60" cy="49" r="14" fill="#f7d784"/></>}
   {id==='book'&&<><path d="M60 29Q31 11 10 26v72q22-10 50 4 28-14 50-4V26Q89 11 60 29Z" fill="#fff0ce" stroke="#ad956d" strokeWidth="3"/><path d="M60 29v73M23 44h22M23 59h22M75 44h22M75 59h22M23 74h22M75 74h22" stroke="#a3bcc9" strokeWidth="4"/></>}
   {id==='turtle'&&<><ellipse cx="25" cy="86" rx="10" ry="9" fill="#9ecaac"/><ellipse cx="76" cy="86" rx="10" ry="9" fill="#9ecaac"/><ellipse cx="97" cy="64" rx="18" ry="16" fill="#b4d5a2" stroke="#658d70" strokeWidth="3"/><path d="M13 79C5 27 85 17 87 79Z" fill="#a4c4b2" stroke="#658d70" strokeWidth="3"/><path d="m38 40 24-1 12 20-13 20H36L23 59Z" fill="#cce0b7" stroke="#658d70" strokeWidth="3"/><circle cx="102" cy="60" r="3" fill="#4c5a75"/></>}
   {id==='butterfly'&&<><path d="M59 56C18 0 0 39 32 63C4 74 8 103 33 99C53 96 58 77 59 56Z" fill="#d5b7e4" stroke="#9576aa" strokeWidth="3"/><path d="M61 56c41-56 63-17 27 7 8 20 4 40-25 39-17 1-24-31-2-42Z" fill="#e8b5cf" stroke="#9576aa" strokeWidth="3"/><path d="M60 45v54m-2-52-9-17m13 17 9-17" stroke="#766185" strokeWidth="6"/><circle cx="60" cy="44" r="7" fill="#a4c6d9"/></>}
   {id==='keyboard'&&<><rect x="8" y="25" width="104" height="70" rx="13" fill="#dce8ee" stroke="#7895ad" strokeWidth="3"/>{Array.from({length:18},(_,i)=><rect key={i} x={18+i%6*14} y={36+Math.floor(i/6)*15} width="10" height="10" rx="2" fill="#fff" stroke="#aac0ce" strokeWidth="2"/>)}<rect x="35" y="81" width="50" height="7" rx="3" fill="#b7a9d2"/></>}
  </g>
 </svg>;
}
export function LetterArt({size=70}:{size?:number}){return <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true"><rect x="7" y="12" width="86" height="78" rx="20" fill="#e9e0f6"/><text x="50" y="69" textAnchor="middle" fontFamily="sans-serif" fontSize="48" fontWeight="700" fill="#796192">Ññ</text></svg>;}
export function BookArt({size=70}:{size?:number}){return <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true"><path d="M50 24Q25 12 8 24v61q21-11 42 0 21-11 42 0V24Q72 12 50 24Z" fill="#fff3ce" stroke="#a48a67" strokeWidth="3"/><path d="M50 24v61M21 38h15m-15 13h15m29-13h15m-15 13h15" stroke="#ba9e76" strokeWidth="3" strokeLinecap="round"/><path d="m61 65 8-9 9 9-9 10Z" fill="#e7b1cb"/></svg>;}
export function StoryCardArt({id,size=78}:{id:string;size?:number}){
 if(id==='techy')return <TechyMascot size={size}/>;
 if(id==='cat'||id==='frog')return <WordPicture id={id} size={size}/>;
 if(id==='home')return <WordPicture id="house" size={size}/>;
 return <svg width={size} height={size} viewBox="0 0 120 100" aria-hidden="true" fill="none">
  {id==='garden'&&<><rect x="5" y="5" width="110" height="90" rx="15" fill="#d8f0e3"/><path d="M15 75q30-30 90 0v20H15Z" fill="#a6d2ad"/><path d="M61 70V36m0 26q-21-20-23-7 3 13 23 7" stroke="#599c76" strokeWidth="4"/><g fill="#edb6d4">{[0,72,144,216,288].map(a=><ellipse key={a} cx="60" cy="25" rx="8" ry="12" transform={`rotate(${a} 60 36)`}/>)}</g><circle cx="60" cy="36" r="8" fill="#f7d66e"/></>}
  {id==='beach'&&<><rect x="5" y="5" width="110" height="90" rx="15" fill="#bde2ec"/><path d="M5 65q50-20 110 0v30H5Z" fill="#f1d7a2"/><path d="M5 58q10-9 20 0t20 0 20 0 20 0 20 0" stroke="white" strokeWidth="4"/><circle cx="88" cy="25" r="12" fill="#ffe08c"/></>}
  {id==='space'&&<><rect x="5" y="5" width="110" height="90" rx="15" fill="#bdb2df"/><circle cx="61" cy="52" r="24" fill="#f2c5d8"/><ellipse cx="61" cy="52" rx="43" ry="9" stroke="#8177b3" strokeWidth="6" transform="rotate(-18 61 52)"/><path d="M23 20v9m-4-4h8m66 49v10m-5-5h10" stroke="white" strokeWidth="3"/></>}
  {id==='ball'&&<><circle cx="60" cy="52" r="35" fill="#add7d3" stroke="#5d9d99" strokeWidth="3"/><path d="M25 52h70M60 17q-25 35 0 70m0-70q25 35 0 70" stroke="#fff6d5" strokeWidth="5"/></>}
  {(id==='draw'||id==='remember')&&<><rect x="20" y="10" width="67" height="80" rx="9" fill="#fff7db" stroke="#baa77d" strokeWidth="3"/><path d="m60 74 31-40 9 7-31 40-15 5Z" fill="#e6b1ce" stroke="#946d90" strokeWidth="2"/><path d="M36 30h29m-29 12h18M36 55h15" stroke="#adc5d5" strokeWidth="4"/></>}
  {(id==='meet'||id==='friends')&&<><circle cx="35" cy="32" r="16" fill="#dac2e9" stroke="#927ca5" strokeWidth="3"/><circle cx="85" cy="32" r="16" fill="#abd7bd" stroke="#679d80" strokeWidth="3"/><path d="M13 88V66q22-27 44 0v22M63 88V66q22-27 44 0v22" fill="#d7e4f4" stroke="#7c9aba" strokeWidth="3"/><path d="m55 58 5 5 5-5" stroke="#e195b5" strokeWidth="6" strokeLinecap="round"/></>}
 </svg>;
}
export function StoryScene({page,size=340}:{page:number;size?:number}){
 return <svg className="language-story-scene" width={size} height={size*.55} viewBox="0 0 400 220" aria-hidden="true">
  <rect width="400" height="220" rx="22" fill="#dff1ed"/><path d="M0 165q210-45 400 0v55H0Z" fill="#b3d7b8"/>
  <circle cx="347" cy="45" r="24" fill="#ffe39c"/><path d="M290 75q-6-18 13-20 13-24 31-3 25-3 24 23Z" fill="white"/>
  <g transform="translate(40 72)"><WordPicture id="cat" size={125}/></g>
  {page===0&&<><ellipse cx="233" cy="175" rx="12" ry="8" fill="#a78063"/><path d="M235 162q8-16 15-8" stroke="#80b391" strokeWidth="4" fill="none"/></>}
  {page===1&&<><ellipse cx="250" cy="179" rx="33" ry="10" fill="#b39476"/><path d="M250 174v-22m0 13q-16-13-20-4m20 0q14-12 20-5" stroke="#64a882" strokeWidth="4" fill="none"/><path d="m190 127 43 8-7 32-39-10Z" fill="#9ec8e1" stroke="#688da8" strokeWidth="3"/><path d="m229 138 23-9" stroke="#688da8" strokeWidth="5"/><path d="m251 142 0 8m7-5 1 8" stroke="#82b8d7" strokeWidth="3"/></>}
  {page===2&&<><g transform="translate(180 65)"><StoryCardArt id="garden" size={135}/></g><g transform="translate(285 103)"><TechyMascot size={105}/></g></>}
 </svg>;
}

/** One shared viewBox keeps every card illustration inside its panel. */
export function StoryPanelArt({project,step}:{project:StoryProject;step:number}) {
 const character=project.panels[0]??'techy';
 const place=step>0?project.panels[1]:null;
 const detail=step===2?project.panels[2]:step===3?project.panels[3]:null;
 return <svg className="language-panel-art" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <rect width="360" height="200" rx="18" fill={place==='space'?'#ded6ef':place==='beach'?'#d4edf4':'#e7f4ed'}/>
  {place==='space'?<><circle cx="285" cy="50" r="27" fill="#ecc3d7"/><ellipse cx="285" cy="50" rx="41" ry="8" fill="none" stroke="#aba0d2" strokeWidth="5" transform="rotate(-18 285 50)"/><g fill="#fff6c7">{[[35,35],[190,32],[225,72],[323,115],[153,59]].map(([x,y],i)=><path key={i} d={`m${x} ${y-5} 2 4 5 1-5 2-2 5-2-5-5-2 5-1Z`}/>)}</g><path d="M0 175q180-60 360 0v25H0Z" fill="#c1b7dc"/></>:<><circle cx="304" cy="39" r="21" fill="#ffe1a3"/><path d="M177 43q0-17 17-16 12-20 29-2 23-2 22 18Z" fill="#fff"/>{place==='beach'?<><path d="M0 105q70-10 180 0t180 0v95H0Z" fill="#9dd4e4"/><path d="M0 153q160-36 360 10v37H0Z" fill="#eddaad"/><path d="M0 137q30-11 60 0t60 0 60 0 60 0 60 0 60 0" fill="none" stroke="#fff" strokeWidth="4"/></>:<><path d="M0 146q160-36 360 0v54H0Z" fill="#b7d9b6"/><path d="M271 164v-36m0 15-14-11m14 7 12-12" stroke="#6d9c78" strokeWidth="4"/><circle cx="271" cy="119" r="12" fill="#edb4d0"/><circle cx="271" cy="119" r="5" fill="#f9db7e"/></>}</>}
  <ellipse cx="112" cy="174" rx="53" ry="9" fill="#5d7395" opacity=".12"/>
  <g transform="translate(49 52)"><StoryCardArt id={character} size={125}/></g>
  {detail&&<g transform="translate(209 82)"><StoryCardArt id={detail} size={101}/></g>}
  {!detail&&step===0&&<><path d="M226 105h65m-65 15h44" stroke="#9fbdc5" strokeWidth="5" strokeLinecap="round"/><path d="m226 84 9-9 9 9-9 10Z" fill="#e8b3cc"/></>}
 </svg>;
}

export function ReadingScene({theme,page}:{theme:ReadingTheme;page:number}) {
 if(theme==='seed')return <StoryScene page={page} size={560}/>;
 const beach=theme==='beach';
 const person=theme==='music'||theme==='note';
 return <svg className="language-story-scene" viewBox="0 0 560 250" width="560" height="250" aria-hidden="true">
  <rect width="560" height="250" rx="22" fill={beach?'#d5eef5':theme==='music'?'#eee4f2':'#e3f1e8'}/>
  <path d="M0 188q260-52 560 0v62H0Z" fill={beach?'#f0dcad':theme==='music'?'#d5c4e2':'#bcdcb8'}/>
  <circle cx="493" cy="42" r="23" fill="#ffe39c"/>
  {theme==='bridge'&&<><ellipse cx="308" cy="198" rx="78" ry="22" fill="#a5d4e5"/>{page>0&&<path d="m241 176 136-5" stroke="#ae855f" strokeWidth="13" strokeLinecap="round"/>}<g transform="translate(402 93)"><TechyMascot size={119}/></g></>}
  {theme==='beach'&&<><path d="M0 153q35-14 70 0t70 0 70 0 70 0 70 0 70 0 70 0 70 0" fill="none" stroke="#a7d7e5" strokeWidth="5"/><g fill="#c4b58f">{[0,1,2].map(i=><ellipse key={i} cx={237+i*28} cy={198-i*7} rx="7" ry="4" transform={`rotate(-18 ${237+i*28} ${198-i*7})`}/>)}</g><path d="M410 190q-20-58 31-55 49 2 34 55Z" fill="#c1c8ce"/><g stroke="#cf7968" strokeWidth="4" strokeLinecap="round"><ellipse cx="364" cy="193" rx="23" ry="14" fill="#eda28f"/><path d="m344 193-12-10m13 19-14 4m51-13 12-10m-12 19 14 4m-41-23-5-9m20 9 4-9"/></g><circle cx="349" cy="178" r="3" fill="#704d4d"/><circle cx="377" cy="178" r="3" fill="#704d4d"/>{page>0&&<path d="m456 219-24-26q22-26 44 0Z" fill="#f1b8ca" stroke="#b689a5" strokeWidth="3"/>}</>}
  {theme==='music'&&<><path d="M240 169h157v14H240Zm16 15v48m127-48v48" stroke="#ab8b6f" strokeWidth="7" fill="#e3c5a2"/><path d="M272 125h93v45h-93Z" fill="#dfb07b" stroke="#ac7d53" strokeWidth="3"/><ellipse cx="318" cy="125" rx="47" ry="14" fill="#fae0b3" stroke="#ac7d53" strokeWidth="3"/><path d="M423 91V49l28-6v42" fill="none" stroke="#9c85b6" strokeWidth="6"/><ellipse cx="413" cy="94" rx="11" ry="8" fill="#9c85b6"/><ellipse cx="441" cy="88" rx="11" ry="8" fill="#9c85b6"/></>}
  {theme==='note'&&<>{page<2?<><rect x="266" y="57" width="140" height="120" rx="12" fill="#fff9dd" stroke="#c4ae83" strokeWidth="3"/><path d="M287 84h94m-94 22h72m-72 22h94" stroke="#9fbdc5" strokeWidth="5" strokeLinecap="round"/><g transform="translate(411 130)"><BookArt size={93}/></g></>:<><path d="M353 193V78" stroke="#a88565" strokeWidth="16"/><circle cx="353" cy="75" r="55" fill="#9fc99b"/><g transform="translate(254 123)"><BookArt size={102}/></g><g transform="translate(402 105)"><WordPicture id="child" size={121}/></g></>}</>}
  {theme==='space'&&<><g transform="translate(408 99)"><TechyMascot size={116}/></g><path d="M219 57h185" stroke="#a8a2be" strokeWidth="3"/><path d="m311 61 15 29 33 5-24 23 6 33-30-16-30 16 6-33-24-23 33-5Z" fill="#f7d67e" stroke="#c6a158" strokeWidth="3"/>{page>0&&<path d="m288 107-36-49m84 49 36-49" stroke="#dda7bc" strokeWidth="4"/>}</>}
  <g transform="translate(55 73)">{person?<WordPicture id="child" size={140}/>:theme==='bridge'?<WordPicture id="frog" size={140}/>:<WordPicture id="cat" size={140}/>}</g>
 </svg>;
}
