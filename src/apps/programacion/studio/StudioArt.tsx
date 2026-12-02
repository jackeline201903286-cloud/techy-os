import { TechyMascot } from '../../../os/TechyArt';
import { ActionArt } from '../CodeArt';
import type { StudioActionKind, StudioBackground, StudioCharacter } from './model';

export function StudioCharacterArt({ character, size = 84 }: { character: StudioCharacter; size?: number }) {
  if (character === 'techy') return <TechyMascot size={size}/>;
  return <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" className={`studio-character-art art-${character}`}>
    {character === 'gato' ? <>
      <ellipse cx="60" cy="110" rx="33" ry="6" fill="#577e8c" opacity=".17"/>
      <path d="M77 98c35 3 29-29 17-21" fill="none" stroke="#d7a4bf" strokeWidth="12" strokeLinecap="round"/>
      <ellipse cx="59" cy="86" rx="26" ry="25" fill="#e8bed0" stroke="#8d6382" strokeWidth="3"/>
      <path d="m25 47 2-34 27 19m11 0 27-19 2 34" fill="#e8bed0" stroke="#8d6382" strokeWidth="3" strokeLinejoin="round"/>
      <path d="m32 32 1-12 12 12m30 0 11-12 1 14" fill="#f7dce4"/>
      <rect x="21" y="30" width="78" height="58" rx="28" fill="#e8bed0" stroke="#8d6382" strokeWidth="3"/>
      <ellipse cx="43" cy="53" rx="4" ry="6" fill="#3e4667"/><ellipse cx="77" cy="53" rx="4" ry="6" fill="#3e4667"/>
      <path d="m55 61 5 5 5-5Z" fill="#b16c91"/><path d="M60 66q-6 10-12 3m12-3q6 10 12 3" fill="none" stroke="#8d6382" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="m30 62-17-4m17 10-17 3m77-9 17-4M90 68l17 3" stroke="#8d6382" strokeWidth="2" strokeLinecap="round"/>
      <ellipse cx="45" cy="102" rx="13" ry="7" fill="#f0cfde"/><ellipse cx="72" cy="102" rx="13" ry="7" fill="#f0cfde"/>
    </> : <>
      <ellipse cx="60" cy="110" rx="33" ry="6" fill="#577e8c" opacity=".17"/>
      <path d="m60 7 16 30 33 6-23 25 4 35-30-15-30 15 4-35L11 43l33-6Z" fill="#ffdc83" stroke="#c79a48" strokeWidth="3.5" strokeLinejoin="round"/>
      <path d="m51 28 9-16 10 20" fill="none" stroke="#fff0bb" strokeWidth="5" strokeLinecap="round"/>
      <ellipse cx="45" cy="55" rx="4" ry="6" fill="#655372"/><ellipse cx="75" cy="55" rx="4" ry="6" fill="#655372"/>
      <path d="M48 69q12 14 24 0" stroke="#b27c58" strokeWidth="4" fill="none" strokeLinecap="round"/>
      <ellipse cx="35" cy="68" rx="8" ry="4" fill="#f7af9f"/><ellipse cx="85" cy="68" rx="8" ry="4" fill="#f7af9f"/>
    </>}
  </svg>;
}

export function StudioBackgroundArt({ kind }: { kind: StudioBackground }) {
  return <svg viewBox="0 0 800 500" preserveAspectRatio="none" className="studio-backdrop-art" aria-hidden="true">
    {kind === 'garden' ? <>
      <rect width="800" height="500" fill="#d7f0f5"/><circle cx="680" cy="85" r="40" fill="#ffe193"/>
      <g fill="#fff" opacity=".85"><ellipse cx="170" cy="100" rx="70" ry="25"/><ellipse cx="145" cy="83" rx="34" ry="28"/><ellipse cx="390" cy="62" rx="65" ry="24"/></g>
      <path d="M0 335Q160 255 350 335T800 305V500H0Z" fill="#c0dfb6"/><path d="M0 390Q280 330 800 370V500H0Z" fill="#e0edc8"/>
      <path d="M710 340V210" stroke="#b68c68" strokeWidth="25" strokeLinecap="round"/><g fill="#8ec7a4"><circle cx="710" cy="180" r="57"/><circle cx="670" cy="217" r="40"/><circle cx="748" cy="216" r="43"/></g>
      {[70,140,570,630].map((x,i)=><g key={x} transform={`translate(${x},${415+i%2*25})`}><path d="M0 0v25" stroke="#6d9c78" strokeWidth="4"/><circle r="10" fill={i%2?'#dab5df':'#f3b5cd'}/><circle r="4" fill="#fff0b3"/></g>)}
    </> : kind === 'space' ? <>
      <rect width="800" height="500" fill="#3b416d"/><circle cx="700" cy="110" r="58" fill="#abb7e8"/><ellipse cx="700" cy="110" rx="90" ry="14" transform="rotate(-20 700 110)" fill="none" stroke="#d5bde9" strokeWidth="13"/>
      {[40,105,240,330,430,540,625,755].map((x,i)=><g key={x} fill="#fff0bc" transform={`translate(${x},${50+i%3*75})`}><path d="m0-7 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></g>)}
      <path d="M0 406Q380 285 800 410V500H0Z" fill="#8785b6"/><ellipse cx="140" cy="440" rx="65" ry="15" fill="#7774a5"/><ellipse cx="620" cy="451" rx="85" ry="19" fill="#7774a5"/>
    </> : <>
      <rect width="800" height="500" fill="#f4e6e1"/><path d="M0 350h800v150H0Z" fill="#d9c7b7"/><path d="M0 350h800" stroke="#bea695" strokeWidth="10"/>
      <rect x="70" y="50" width="160" height="165" rx="12" fill="#d3ebee" stroke="#fffaf2" strokeWidth="15"/><path d="M150 50v165M70 133h160" stroke="#fffaf2" strokeWidth="8"/>
      <rect x="540" y="80" width="145" height="115" rx="10" fill="#f6f1d9" stroke="#cbb49b" strokeWidth="10"/><path d="m570 159 30-43 29 25 24-11 13 37h-96Z" fill="#a7cebb"/><circle cx="650" cy="108" r="12" fill="#edc274"/>
      <ellipse cx="400" cy="414" rx="205" ry="50" fill="#e6b5cc"/><ellipse cx="400" cy="414" rx="175" ry="37" fill="none" stroke="#f2d6e2" strokeWidth="7"/>
    </>}
  </svg>;
}

export function StudioActionArt({ kind, size = 28 }: { kind: StudioActionKind | 'repeat' | 'flag' | 'tap'; size?: number }) {
  if (['right','left','up','down','jump','say','repeat'].includes(kind)) return <ActionArt action={kind as 'right' | 'left' | 'up' | 'down' | 'jump' | 'say' | 'repeat'} size={size}/>;
  return <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === 'flag' ? <><path d="M9 35V5m1 1h22l-6 9 6 8H10" fill="#8ed1a9" stroke="#2f7555"/></>
      : kind === 'tap' ? <><path d="M16 24V10a3 3 0 0 1 6 0v10l4-2 5 2 3 8-6 8H18L8 25a3 3 0 0 1 5-3l3 2"/><path d="M8 9 5 6m19-1 3-3M17 4V1"/></>
        : kind === 'wait' ? <><circle cx="20" cy="20" r="15"/><path d="M20 10v11l7 4"/></>
          : kind === 'grow' || kind === 'shrink' ? <><rect x="8" y="8" width="24" height="24" rx="7"/><path d="M13 20h14"/>{kind==='grow'&&<path d="M20 13v14"/>}</>
            : <><path d="M4 20Q20 1 36 20 20 39 4 20Z"/><circle cx="20" cy="20" r="6"/>{kind==='hide'&&<path d="m5 5 30 30" strokeWidth="4"/>}</>}
  </svg>;
}
