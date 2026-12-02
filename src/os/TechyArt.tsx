import type { ReactNode } from 'react';

/** Original code-native artwork based on the Techy reference supplied by the teacher. */
export function TechyMascot({ size = 96, mood = 'happy', className }: {
  size?: number; mood?: 'happy' | 'cheer' | 'wink'; className?: string;
}) {
  return <svg width={size} height={size} viewBox="0 0 220 220" className={className}
    role="img" aria-label="Techy" style={{ flexShrink: 0 }}>
    <ellipse cx="110" cy="204" rx="61" ry="9" fill="#70b5b4" opacity=".2" />
    <path d="M126 52 137 30" stroke="#263f78" strokeWidth="12" strokeLinecap="round" />
    <circle cx="143" cy="25" r="18" fill="#a1e7cc" stroke="#4bada6" strokeWidth="5" />
    <path d="M133 20a12 12 0 0 1 17-6" fill="none" stroke="#f3ffba" strokeWidth="7" strokeLinecap="round" />
    <rect x="31" y="47" width="158" height="145" rx="66" fill="#d4e3f8" stroke="#283f77" strokeWidth="5" />
    <rect x="32" y="47" width="155" height="135" rx="62" fill="#fffdfb" />
    <rect x="47" y="65" width="126" height="110" rx="47" fill="#233f78" stroke="#8faed2" strokeWidth="3" />
    <path d="M59 103c12-24 44-29 64-29" fill="none" stroke="#5078a4" strokeWidth="9" strokeLinecap="round" opacity=".4" />
    <path d="M49 135c38 16 83 13 121-6v12a35 35 0 0 1-35 34H86a38 38 0 0 1-37-40" fill="#1b356b" />
    <rect x="15" y="91" width="31" height="72" rx="16" fill="#f18ac2" stroke="#ad5597" strokeWidth="5" transform="rotate(-8 31 127)" />
    <path d="M28 101c8 12 9 35 5 49" fill="none" stroke="#ffd4e9" strokeWidth="6" strokeLinecap="round" />
    <rect x="174" y="91" width="31" height="72" rx="16" fill="#f18ac2" stroke="#ad5597" strokeWidth="5" transform="rotate(8 190 127)" />
    <path d="M187 100c7 13 8 35 3 48" fill="none" stroke="#ffd4e9" strokeWidth="6" strokeLinecap="round" />
    <ellipse cx="82" cy="116" rx="10" ry="16" fill="#fff" />
    {mood === 'wink' ? <path d="m130 116 10-5 10 5" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" /> : <ellipse cx="140" cy="116" rx="10" ry="16" fill="#fff" />}
    <path d={mood === 'cheer' ? 'M97 140q14 24 29 0Z' : 'M98 144q13 13 27-2'} stroke="#ffaeaa" strokeWidth="6" fill={mood === 'cheer' ? '#ffaeaa' : 'none'} strokeLinecap="round" strokeLinejoin="round" />
    <path d="m67 140-3 5m10-5-3 5m77-7-3 5m10-5-3 5" stroke="#f6a5b3" strokeWidth="4" strokeLinecap="round" />
    {mood === 'cheer' && <g fill="#ffcf64"><path d="m14 52 4 9 9 4-9 4-4 9-4-9-9-4 9-4Z" /><path d="m202 62 4 8 8 4-8 4-4 8-4-8-8-4 8-4Z" /></g>}
  </svg>;
}

export type LearningIconKind = 'math' | 'code' | 'mouse' | 'pages' | 'route' | 'keyboard' | 'paint' | 'writer' | 'browser' | 'files' | 'shop' | 'settings' | 'trash' | 'extras' | 'room' | 'book' | 'language' | 'music' | 'pixel' | 'nature' | 'community' | 'download' | 'upload';
const navy = '#2c4269';

export function LearningIcon({ kind, size = 64 }: { kind: LearningIconKind; size?: number }) {
  let art: ReactNode;
  switch (kind) {
    case 'nature':
      art=<><path d="M50 83V41" stroke="#4c8e72" strokeWidth="5" strokeLinecap="round"/><path d="M49 56C16 60 14 25 20 21c30-1 37 14 29 35Z" fill="#9ed4ae" stroke={navy} strokeWidth="3"/><path d="M51 44C48 21 72 12 85 16c4 25-12 36-34 28Z" fill="#bee59f" stroke={navy} strokeWidth="3"/><path d="m26 33 22 22m27-29L53 44" stroke="#5f9c76" strokeWidth="3"/><path d="M25 78h50l-7 15H32Z" fill="#dda57f" stroke={navy} strokeWidth="3"/></>;
      break;
    case 'community':
      art=<><path d="m12 42 24-22 24 22v36H12Z" fill="#ffe4b0" stroke={navy} strokeWidth="3"/><path d="m9 43 27-26 28 26" stroke={navy} strokeWidth="4" strokeLinejoin="round"/><rect x="27" y="52" width="16" height="26" rx="4" fill="#d79ec2"/><circle cx="71" cy="38" r="10" fill="#e9bd94" stroke={navy} strokeWidth="3"/><path d="M56 81V64a15 15 0 0 1 30 0v17" fill="#93cec3" stroke={navy} strokeWidth="3"/><path d="M10 87h80" stroke="#bbcfe1" strokeWidth="5" strokeLinecap="round"/></>;
      break;
    case 'download': case 'upload':
      art=<><rect x="18" y="18" width="64" height="72" rx="10" fill="#fff6df" stroke={navy} strokeWidth="3"/><path d="M29 72h42" stroke="#d4c3de" strokeWidth="5" strokeLinecap="round"/><g transform={kind==='upload'?'translate(0 92) scale(1 -1)':undefined}><path d="M50 29v32m-15-14 15 15 15-15" stroke="#6b9fbd" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/></g></>;
      break;
    case 'language':
      art = <><path d="M50 28Q29 13 10 23v57q22-9 40 4 18-13 40-4V23Q71 13 50 28Z" fill="#fff7e7" stroke={navy} strokeWidth="3" /><path d="M50 29v55" stroke="#b4c9da" strokeWidth="3" /><path d="m21 58 10-24 10 24m-17-7h14M61 41q7-7 14 0v17m0-9q-19-5-13 8 8 6 13-7" fill="none" stroke="#bf82aa" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><path d="M20 67h18m24 0h18" stroke="#a9d4c3" strokeWidth="4" strokeLinecap="round" /></>;
      break;
    case 'music':
      art = <><rect x="12" y="46" width="60" height="41" rx="7" fill="#fff8e8" stroke={navy} strokeWidth="3" /><path d="M27 47v38m15-38v38m15-38v38" stroke="#bac5d8" strokeWidth="3" /><path d="M24 46v22h6V46m9 0v22h6V46m9 0v22h6V46" fill={navy} /><path d="M64 44V17l24-6v26M64 24l24-6" stroke={navy} strokeWidth="4" strokeLinecap="round" /><ellipse cx="57" cy="46" rx="9" ry="6" fill="#d3a2cf" /><ellipse cx="81" cy="39" rx="9" ry="6" fill="#e4b965" /></>;
      break;
    case 'pixel':
      art = <><rect x="10" y="10" width="80" height="80" rx="10" fill="#fff8eb" stroke={navy} strokeWidth="3" />{[[4,1],[5,1],[3,2],[2,3],[3,3],[4,3],[5,3],[6,3],[1,4],[2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[1,5],[2,5],[4,5],[6,5],[7,5],[2,6],[3,6],[4,6],[5,6],[6,6],[3,7],[4,7],[5,7]].map(([x,y],i)=><rect key={i} x={10+x*9} y={10+y*9} width="9" height="9" fill={y<3?'#98d9c6':x===1||x===7?'#e793bb':y===7?'#c4d9ee':navy} />)}</>;
      break;
    case 'math':
      art = <><rect x="15" y="15" width="70" height="73" rx="13" fill="#fff7d8" /><path d="M25 26v48m50-48v48M25 39h50M25 60h50" stroke="#bb7c58" strokeWidth="5" />{[37,51,65].map(x => <rect key={x} x={x-5} y="31" width="10" height="16" rx="5" fill="#ef9cbf" />)}{[37,51].map(x => <rect key={x} x={x-5} y="52" width="10" height="16" rx="5" fill="#80cdbb" />)}<path d="M13 84h74" stroke="#bb7c58" strokeWidth="7" strokeLinecap="round" /></>;
      break;
    case 'code':
      art = <><path d="M15 15h27l4 6h13l4-6h22v25H15Z" fill="#f3c665" /><path d="M15 43h18l4 6h13l4-6h31v25H15Z" fill="#95d4c8" /><path d="M15 71h27l4 6h13l4-6h22v20H15Z" fill="#c0a8ec" /><path d="M28 28h19m-5-5 5 5-5 5M66 53v8m-4-4h8M28 81h10" stroke={navy} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><circle cx="64" cy="82" r="3" fill={navy} /></>;
      break;
    case 'mouse':
      art = <><path d="M50 26V14q0-9 17-9" stroke={navy} strokeWidth="4" fill="none" strokeLinecap="round" /><rect x="27" y="25" width="47" height="64" rx="24" fill="#b4dff1" stroke={navy} strokeWidth="3" /><path d="M50 25v28m-23 0h47" stroke={navy} strokeWidth="3" /><rect x="46" y="35" width="8" height="15" rx="4" fill="#fff" /><path d="M36 64q-3 12 8 16" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></>;
      break;
    case 'pages':
    case 'writer':
    case 'book':
      art = <><rect x="16" y="19" width="59" height="71" rx="9" fill="#afd9d1" /><rect x="25" y="10" width="60" height="70" rx="8" fill="#fff7e7" stroke={navy} strokeWidth="3" /><path d="M38 29h32M38 41h32M38 53h20" stroke="#8d9db6" strokeWidth="5" strokeLinecap="round" />{kind==='pages'?<path d="M44 72h26m-6-6 6 6-6 6m-14-12-6 6 6 6" stroke={navy} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />:<path d="m59 71 21-28 9 7-21 28-12 6Z" fill="#efb45b" stroke={navy} strokeWidth="2" />}</>;
      break;
    case 'route':
      art = <><path d="M22 78c0-35 52 6 52-24S35 42 35 17" stroke="#c6b1ec" strokeWidth="18" strokeLinecap="round" fill="none" /><path d="M22 78c0-35 52 6 52-24S35 42 35 17" stroke="#fff" strokeWidth="3" strokeDasharray="5 8" fill="none" /><circle cx="22" cy="79" r="10" fill="#94d3b7" /><path d="m35 6 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z" fill="#ffd576" stroke="#b38a47" strokeWidth="2" /></>;
      break;
    case 'keyboard':
      art = <><rect x="7" y="27" width="86" height="55" rx="12" fill="#f6ceb2" stroke={navy} strokeWidth="3" />{[0,1,2].flatMap(y=>[0,1,2,3,4,5].map(x=><rect key={`${x}-${y}`} x={17+x*12} y={37+y*11} width="8" height="7" rx="2" fill="#fff9ef" />))}<path d="M37 73h28" stroke={navy} strokeWidth="4" strokeLinecap="round" /></>;
      break;
    case 'paint':
      art = <><path d="M52 12C3 11 1 82 43 87c21 3 18-18 28-17 36 3 23-57-19-58Z" fill="#f8ddba" stroke={navy} strokeWidth="3" /><circle cx="29" cy="37" r="8" fill="#e58ead" /><circle cx="47" cy="26" r="8" fill="#ebc15e" /><circle cx="67" cy="35" r="8" fill="#80bfae" /><circle cx="73" cy="53" r="8" fill="#91b9e1" /><path d="m28 83 34-39" stroke={navy} strokeWidth="8" strokeLinecap="round" /><path d="m60 48 11-15" stroke="#c7a0d6" strokeWidth="10" strokeLinecap="round" /></>;
      break;
    case 'browser':
      art = <><circle cx="44" cy="42" r="29" fill="#acded7" stroke={navy} strokeWidth="4" /><ellipse cx="44" cy="42" rx="13" ry="29" fill="none" stroke="#fff" strokeWidth="3" /><path d="M16 42h55M22 27h44M22 57h44" stroke="#fff" strokeWidth="3" /><path d="m65 66 21 21" stroke={navy} strokeWidth="10" strokeLinecap="round" /></>;
      break;
    case 'files':
      art = <><path d="M10 27a8 8 0 0 1 8-8h24l10 11h32a8 8 0 0 1 8 8v43H10Z" fill="#e9b56a" stroke={navy} strokeWidth="3" /><path d="M10 43h82L84 86H18Z" fill="#ffe0a0" stroke={navy} strokeWidth="3" strokeLinejoin="round" /><path d="M29 58h31" stroke="#fff8e6" strokeWidth="6" strokeLinecap="round" /></>;
      break;
    case 'shop':
      art = <><path d="M21 36h58l7 51H14Z" fill="#f4c6d9" stroke={navy} strokeWidth="3" /><path d="M35 38V29a15 15 0 0 1 30 0v9" stroke={navy} strokeWidth="4" fill="none" strokeLinecap="round" /><path d="m50 48 5 10 11 1-8 8 2 12-10-5-10 5 2-12-8-8 11-1Z" fill="#fff8d6" stroke="#c29b57" strokeWidth="2" /></>;
      break;
    case 'settings':
      art = <><path d="M12 26h76M12 50h76M12 74h76" stroke="#617793" strokeWidth="7" strokeLinecap="round" /><rect x="25" y="16" width="16" height="20" rx="6" fill="#acd9d0" stroke={navy} strokeWidth="3" /><rect x="61" y="40" width="16" height="20" rx="6" fill="#eccf8c" stroke={navy} strokeWidth="3" /><rect x="36" y="64" width="16" height="20" rx="6" fill="#cbb3eb" stroke={navy} strokeWidth="3" /></>;
      break;
    case 'trash':
      art = <><path d="m25 32 5 55h40l5-55" fill="#b4dbcf" stroke={navy} strokeWidth="3" strokeLinejoin="round" /><path d="M21 28h58M39 19h22M40 42l2 31m18-31-2 31" stroke={navy} strokeWidth="5" strokeLinecap="round" /></>;
      break;
    case 'extras':
      art = <><path d="M13 36h17q-7-21 11-21t11 21h35v20q-22-8-22 11t22 11v10H53q8-20-10-20T31 88H13Z" fill="#c2b1ec" stroke={navy} strokeWidth="3" strokeLinejoin="round" /><circle cx="69" cy="25" r="6" fill="#ffda89" /></>;
      break;
    case 'room':
      art = <><path d="m11 44 39-32 39 32" stroke={navy} strokeWidth="6" fill="#f6c9d5" strokeLinecap="round" strokeLinejoin="round" /><path d="M20 40v47h60V40L50 17Z" fill="#f9e2d6" /><path d="m35 54-5-15 15 7m10 0 15-7-5 15" fill="#b5c7e5" stroke={navy} strokeWidth="2" /><ellipse cx="50" cy="63" rx="21" ry="19" fill="#b5c7e5" /><circle cx="42" cy="60" r="2.5" fill={navy} /><circle cx="58" cy="60" r="2.5" fill={navy} /><path d="m47 67 3 3 3-3m-3 3v4" stroke={navy} strokeWidth="2" fill="none" /></>;
      break;
  }
  return <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>{art}</svg>;
}
