import type { CSSProperties } from 'react';
import { foodById } from '../../core/food';

/** Original SVG portions, shared by the shop and the pantry. */
export function FoodArt({id, size=64}: {id:string; size?:number}) {
  const food = foodById(id);
  return <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true" focusable="false" fill="none" stroke="#435779" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="40" cy="68" rx="28" ry="5" fill="#354365" opacity=".08" stroke="none" />
    {food?.shape === 'tin' ? <>
      <path d="M18 22h44v38c0 13-44 13-44 0Z" fill="#b9dacc" />
      <ellipse cx="40" cy="22" rx="22" ry="9" fill="#e8f3ee" />
      <ellipse cx="40" cy="21" rx="7" ry="3" fill="#8fb8ab" />
      <path d="M19 33q21 8 42 0v19q-21 8-42 0Z" fill="#fff5dd" stroke="none" />
      <path d="M40 51c-17-11-8-21 0-13 8-8 17 2 0 13Z" fill="#efafbf" strokeWidth="2" />
    </> : food?.shape === 'treat' ? <>
      <path d="M31 23c-4-12-21-7-17 5-10 4-5 20 7 16l28 14c3 12 21 8 17-5 10-3 6-20-7-16Z" fill="#eac58d" />
      <path d="m30 32 18 10m-20-2 9 4" stroke="#c6915d" strokeWidth="4" />
      <path d="m59 12 1 5 5 1m-48 41-4 4" stroke="#e7ad78" />
    </> : <>
      <path d="M10 38h60l-7 25H17Z" fill="#efaec6" />
      <ellipse cx="40" cy="38" rx="30" ry="10" fill="#fff1d7" />
      <g fill="#b78357" stroke="#8d6448" strokeWidth="1.5">
        <circle cx="24" cy="36" r="5" /><circle cx="35" cy="32" r="5" /><circle cx="46" cy="34" r="5" /><circle cx="57" cy="37" r="5" /><circle cx="36" cy="41" r="5" /><circle cx="48" cy="42" r="5" />
      </g>
      <path d="M30 55h20" stroke="white" strokeWidth="5" />
    </>}
  </svg>;
}

export function RoomColorArt({color, size=80}: {color:string;size?:number}) {
  return <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true" focusable="false" style={{'--room-color-preview':color} as CSSProperties}>
    <rect x="6" y="6" width="68" height="68" rx="17" fill={color} stroke="#435779" strokeWidth="3" />
    <path d="M7 57h66" stroke="#435779" strokeWidth="2" opacity=".25" />
    <rect x="17" y="18" width="22" height="23" rx="4" fill="white" stroke="#435779" strokeWidth="2" />
    <path d="M28 19v21m-10-11h20" stroke="#435779" strokeWidth="1.5" />
    <ellipse cx="44" cy="61" rx="19" ry="5" fill="#435779" opacity=".12" />
    <path d="M32 58h25l-4-12H36Z" fill="#efaec6" stroke="#435779" strokeWidth="2" />
    <ellipse cx="44.5" cy="46" rx="8.5" ry="3" fill="white" stroke="#435779" strokeWidth="1.5" />
  </svg>;
}
