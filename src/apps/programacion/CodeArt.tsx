import type { Action } from './model';

export function ActionArt({ action, size = 30 }: { action: Action | 'repeat'; size?: number }) {
  const rotation = { right: 0, down: 90, left: 180, up: 270 };
  return <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {action in rotation ? <path d="M8 20h24M23 10l10 10-10 10" transform={`rotate(${rotation[action as keyof typeof rotation]} 20 20)`} />
      : action === 'repeat' ? <><path d="M10 14a12 12 0 0 1 20-2l3 4M33 7v9h-9M30 26a12 12 0 0 1-20 2l-3-4M7 33v-9h9" /></>
        : action === 'jump' ? <><path d="M7 31h26M12 24Q20 1 28 24M14 13l6-6 6 6" /></>
          : action === 'say' ? <><path d="M6 7h28v21H19l-9 7v-7H6z" /><circle cx="14" cy="17" r="1" /><circle cx="20" cy="17" r="1" /><circle cx="26" cy="17" r="1" /></>
            : <><circle cx="20" cy="20" r="14" fill="#f7b0d1" stroke="#34477d" /><path d="M20 6a14 14 0 0 1 12 21H20z" fill="#94d6cb" stroke="none" /><path d="M20 20v14A14 14 0 0 1 7 26z" fill="#ffdb7d" stroke="none" /></>}
  </svg>;
}

export function GoalArt({ size = 44 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true"><path d="m32 7 8 16 18 3-13 13 3 18-16-9-16 9 3-18L6 26l18-3z" fill="#ffdc74" stroke="#cf9226" strokeWidth="3" strokeLinejoin="round" /><path d="m24 23 8-16 5 12" stroke="#fff3bb" strokeWidth="4" strokeLinecap="round" fill="none" /></svg>;
}

export function StoneArt() {
  return <svg width="60" height="60" viewBox="0 0 64 64" aria-hidden="true"><path d="m8 42 8-24 21-6 19 18-5 21H15z" fill="#aab8d0" stroke="#7087ad" strokeWidth="3" strokeLinejoin="round" /><path d="m16 19 21-6 10 14-20 5z" fill="#cfd9e9" /><path d="m15 49 12-17 20-5 5 23" fill="#93a6c2" /></svg>;
}

export function CodeTileArt({ kind, size = 64 }: { kind: 'arrows' | 'path' | 'repeat' | 'repair' | 'studio'; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 88 88" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="6" width="80" height="76" rx="23" fill={kind === 'repeat' ? '#fff0c4' : kind === 'repair' ? '#ffe4ed' : '#dff4ee'} />
    {kind === 'arrows' || kind === 'path' ? <><path d="M19 61h23V31h27" stroke="#65a89c" strokeWidth="15" /><path d="M20 61h21V31h25m-6-8 9 8-9 8" stroke="#26467b" strokeWidth="5" />{kind === 'path' && <path d="m17 26 10-9 12 10-4 14H18z" fill="#b2c1d7" stroke="#6b83ac" strokeWidth="3" />}</>
      : kind === 'repeat' ? <><path d="M24 31a22 22 0 0 1 39 2m-1-14 3 16-16-2M64 56a22 22 0 0 1-39-2m1 14-3-16 16 2" stroke="#a97827" strokeWidth="6" /><text x="44" y="53" fill="#815f28" textAnchor="middle" fontSize="26" fontFamily="sans-serif" fontWeight="800" stroke="none">2</text></>
        : kind === 'repair' ? <><rect x="15" y="20" width="25" height="21" rx="5" fill="#8ecfc9" stroke="#4a918e" strokeWidth="2" /><rect x="45" y="20" width="25" height="21" rx="5" fill="#ed96b7" stroke="#b8598a" strokeWidth="2" /><path d="m22 30 6-5v10m24-5h11m-5-5 5 5-5 5M27 61l10 9 23-22" stroke="#34557a" strokeWidth="5" /></>
          : <><rect x="18" y="17" width="52" height="36" rx="9" fill="#f8fbff" stroke="#476592" strokeWidth="3" /><path d="m33 27 17 8-17 9z" fill="#70c7ab" stroke="#428f7b" strokeWidth="2" /><path d="M25 66h38M36 54v11m17-11v11" stroke="#476592" strokeWidth="4" /><circle cx="67" cy="23" r="9" fill="#ffc978" /></>}
  </svg>;
}
