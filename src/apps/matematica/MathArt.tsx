import type { ObjectKind, ShapeName } from './model';

export function CountObject({ kind, size = 54, marked = false, taken = false }: { kind: ObjectKind; size?: number; marked?: boolean; taken?: boolean }) {
  return <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" className={`math-object${taken ? ' taken' : ''}`}>
    <g opacity={taken ? 0.25 : 1} strokeLinecap="round" strokeLinejoin="round">
      {kind === 'flower' && <><path d="M32 40v19m0-8c-10 0-15-5-15-10 10-1 15 4 15 10m0 3c10 0 15-5 15-10-10-1-15 4-15 10" stroke="#459c86" strokeWidth="4"/><path d="M25 14c0-12 14-12 14 0 10-8 19 4 10 12 12 2 9 16-3 16 1 12-13 16-17 5-7 10-20 1-13-9-12-4-8-18 4-16-3-4-1-7 5-8" fill="#f3a4c5" stroke="#c86c9a" strokeWidth="2.5"/><circle cx="32" cy="29" r="10" fill="#ffe393" stroke="#d3ab52" strokeWidth="2.5"/></>}
      {kind === 'gem' && <><path d="m7 22 12-13h26l12 13-25 33Z" fill="#9ac9ec" stroke="#5783b4" strokeWidth="3"/><path d="M7 22h50M19 9l3 13L32 55 42 22l3-13M22 22 32 9l10 13" stroke="#5783b4" strokeWidth="2"/><path d="m14 20 7-7h8l-8 7Z" fill="#e2f5ff" stroke="none"/></>}
      {kind === 'berry' && <><path d="M12 20c-5 12 8 35 20 36 12-1 25-24 20-36-7-9-33-9-40 0Z" fill="#f394a9" stroke="#ba657d" strokeWidth="3"/><path d="m13 15 12 1-2-8 10 7 8-8-1 10 12-2-9 11-11-7-11 7Z" fill="#8acbb0" stroke="#4e9a7d" strokeWidth="2"/><path d="m22 31 1 2m15-3 1 2m-8 7 1 2m13-3 1 2m-11 8 1 2" stroke="#fff4d2" strokeWidth="3"/></>}
      {kind === 'leaf' && <><path d="M50 9C20 6 7 18 12 36c5 19 37 20 38-27Z" fill="#98d3aa" stroke="#4e9a7d" strokeWidth="3"/><path d="M12 55 43 18M27 36l-9-8m17-3 1-10m-8 19 13 1" stroke="#4e9a7d" strokeWidth="3"/></>}
    </g>
    {marked && !taken && <g><circle cx="50" cy="49" r="11" fill="#246d65" stroke="white" strokeWidth="2"/><path d="m45 49 4 4 6-7" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></g>}
    {taken && <path d="m15 51 35-38" stroke="#a65774" strokeWidth="3" strokeLinecap="round"/>}
  </svg>;
}

export function ShapeArt({ shape, color = '#9ac9ec', size = 64, small = false }: { shape: ShapeName; color?: string; size?: number; small?: boolean }) {
  return <svg width={size} height={size} viewBox="0 0 72 72" aria-hidden="true" fill="none">
    <g transform={small ? 'translate(16 16) scale(.56)' : undefined} fill={color} stroke="#4b557d" strokeWidth="3.5" strokeLinejoin="round">
      {shape === 'circle' ? <circle cx="36" cy="36" r="25"/> : shape === 'square' ? <rect x="11" y="11" width="50" height="50" rx="7"/> : <path d="M36 9 65 61H7Z"/>}
    </g>
  </svg>;
}

export function CountArt({ size = 64 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true"><rect x="6" y="8" width="68" height="64" rx="18" fill="#e5f6f0"/><path d="M18 19v43m44-43v43M18 31h44M18 49h44" stroke="#5c7e8d" strokeWidth="4" strokeLinecap="round"/>{[27,38,49].map(x => <rect key={x} x={x-4} y="23" width="8" height="16" rx="4" fill="#ed95b4" stroke="#b75f8c" strokeWidth="1.5"/>)}{[37,48].map(x => <rect key={x} x={x-4} y="41" width="8" height="16" rx="4" fill="#91cbb4" stroke="#4c9781" strokeWidth="1.5"/>)}</svg>;
}
export function SequenceArt({ size = 64 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true"><rect x="4" y="20" width="72" height="41" rx="15" fill="#e7e4fa"/>{[14,39,64].map((x,i) => <g key={x}><rect x={x-9} y="27" width="18" height="27" rx="5" fill={i===1?'#fff1c1':'white'} stroke="#8c80bb" strokeWidth="2"/><text x={x} y="47" textAnchor="middle" fill="#52557c" fontSize="20" fontFamily="sans-serif" fontWeight="700">{['1','?','3'][i]}</text></g>)}</svg>;
}
export function CompareArt({ size = 64 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true"><rect x="5" y="8" width="70" height="64" rx="18" fill="#e3effb"/><path d="M40 21v42M20 63h40M15 31h50m-44 0-9 20h18ZM59 31l-9 20h18Z" stroke="#688aa7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><circle cx="21" cy="26" r="7" fill="#f0a5bb"/><circle cx="55" cy="25" r="5" fill="#a497d7"/><circle cx="65" cy="25" r="5" fill="#a497d7"/></svg>;
}
export function SortArt({ size = 64 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true"><rect x="5" y="8" width="70" height="64" rx="18" fill="#fff1d2"/><circle cx="25" cy="30" r="11" fill="#eda0b6" stroke="#b86488" strokeWidth="2"/><rect x="45" y="19" width="22" height="22" rx="5" fill="#96ceb2" stroke="#518f7c" strokeWidth="2"/><path d="m40 43 15 23H25Z" fill="#b5a4e3" stroke="#8170b4" strokeWidth="2" strokeLinejoin="round"/></svg>;
}
export function AddArt({ size = 64 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true"><rect x="5" y="8" width="70" height="64" rx="18" fill="#e4f4eb"/><circle cx="22" cy="40" r="10" fill="#f1a4b5" stroke="#bf7893" strokeWidth="2"/><circle cx="60" cy="40" r="10" fill="#f1a4b5" stroke="#bf7893" strokeWidth="2"/><path d="M35 40h12m-6-6v12" stroke="#496b7a" strokeWidth="4" strokeLinecap="round"/></svg>;
}
export function TakeArt({ size = 64 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true"><rect x="5" y="8" width="70" height="64" rx="18" fill="#f8e7ef"/><circle cx="22" cy="40" r="10" fill="#a9ccec" stroke="#6c9abb" strokeWidth="2"/><circle cx="60" cy="40" r="10" fill="#e9e2ef" stroke="#ae9ab5" strokeWidth="2"/><path d="M35 40h12m6 9 15-18" stroke="#8c678e" strokeWidth="4" strokeLinecap="round"/></svg>;
}
