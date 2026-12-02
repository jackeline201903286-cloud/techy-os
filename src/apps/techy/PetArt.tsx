import type { CSSProperties, ReactNode } from 'react';
import type { CareAction } from '../../core/pet-care';
import type { PetKind } from '../../core/pets';

/** Original vector companions. Equipment shares the same coordinate system as the pet. */
export function PetArt({kind, action = null, size = 240, animated = true, equipped = {}, look = {x: 0, y: 0}}: {
  kind: PetKind; action?: CareAction | null; size?: number; animated?: boolean;
  equipped?: Partial<Record<'head' | 'body' | 'toy', string>>; look?: {x: number; y: number};
}) {
  const cat = kind === 'cat';
  const coat = cat ? '#fff3e6' : '#e9b87c';
  const cream = cat ? '#ffffff' : '#fff1d9';
  const headAccessory = equipped.head && <g className="pet-worn-accessory pet-worn-head" data-accessory={equipped.head} transform={equipped.head === 'acc-flor' ? 'translate(137 20) scale(.85)' : 'translate(80 0) scale(1.25)'}><AccessoryShape id={equipped.head} /></g>;
  const bodyAccessoryPosition = kind === 'snake' ? 'translate(91 147) scale(.9)' : 'translate(87 154) scale(1.03)';
  return <svg data-pet-kind={kind} className={`techy-pet-art pet-kind-${kind} ${animated ? 'pet-animated' : ''} ${action ? `pet-do-${action}` : ''}`} viewBox="-12 -12 264 272" width={size} height={size * 272 / 264} aria-hidden="true" focusable="false">
    <ellipse cx="120" cy="226" rx="70" ry="10" fill="#384c75" opacity=".12" />
    <g className="pet-actor" stroke="#354365" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      {(kind === 'cat' || kind === 'dog') && <>
      <g className="pet-tail">{cat
        ? <path d="M167 186c43 8 48-31 34-40-9-6-14 1-10 8 8 15-5 21-21 13" fill={coat} />
        : <path d="M169 185c40 7 47-20 29-31-6 17-19 17-30 14" fill={coat} />}</g>
      <path d="M78 147c-7 14-16 44-9 61 7 14 95 14 102 0 7-17-2-47-9-61Z" fill={coat} />
      <ellipse cx="120" cy="183" rx="28" ry="30" fill={cream} stroke="none" />
      <path d="M91 177v29m58-29v29" fill="none" />
      <ellipse cx="87" cy="211" rx="22" ry="12" fill={coat} />
      <ellipse cx="153" cy="211" rx="22" ry="12" fill={coat} />
      <g className="pet-face-group">
        {cat ? <>
          <path d="M61 99 57 37q1-14 14-6l39 28M130 59l39-28q13-8 14 6l-4 62" fill={coat} />
          <path d="m69 69-1-25 25 19m54 0 25-19-1 25" fill="#f4b5ca" stroke="none" />
        </> : <>
          <path d="M73 59c-25-12-43 11-46 44s13 43 31 27l19-43M167 59c25-12 43 11 46 44s-13 43-31 27l-19-43" fill="#a66d57" />
        </>}
        <path d="M120 51c-42 0-70 24-70 64 0 41 27 62 70 62s70-21 70-62c0-40-28-64-70-64Z" fill={coat} />
        {!cat && <path d="M120 53c-5 22-20 33-20 60h40c0-27-15-38-20-60Z" fill={cream} stroke="none" />}
        {cat && <path d="m110 57 10 15 10-15" fill="#edcfb2" stroke="none" />}
        <ellipse cx="76" cy="128" rx="14" ry="8" fill="#efb0bd" stroke="none" />
        <ellipse cx="164" cy="128" rx="14" ry="8" fill="#efb0bd" stroke="none" />
        <g className="pet-eyes">{action === 'rest' ? <>
          <path d="M83 113q10 10 20 0m34 0q10 10 20 0" fill="none" />
        </> : action === 'pet' ? <>
          <path d="M83 115q10-14 20 0m34 0q10-14 20 0" fill="none" />
        </> : <g className="pet-look" transform={`translate(${Math.max(-4,Math.min(4,look.x))} ${Math.max(-3,Math.min(3,look.y))})`}>
          <ellipse cx="93" cy="112" rx="7" ry="11" fill="#354365" stroke="none" />
          <ellipse cx="147" cy="112" rx="7" ry="11" fill="#354365" stroke="none" />
          <circle cx="91" cy="108" r="2.4" fill="white" stroke="none" />
          <circle cx="145" cy="108" r="2.4" fill="white" stroke="none" />
        </g>}</g>
        <ellipse cx="120" cy="140" rx="27" ry="19" fill={cream} stroke="none" />
        <path d="M113 130q7-5 14 0l-7 7Z" fill={cat ? '#dc8ba3' : '#5b4a50'} strokeWidth="2" />
        <path d="M120 138v4m0 0q-9 11-17 0m17 0q9 11 17 0" fill="none" strokeWidth="3" />
        {cat && <path d="m69 136 14 2m-15 9 14-3m75-6 14-2m-14 8 15 3" fill="none" strokeWidth="2.5" />}
        {!cat && (action === 'pet' || action === 'play') && <path d="M116 147h13v8q-7 12-13 0Z" fill="#f294b2" strokeWidth="2" />}
        {headAccessory}
      </g>
      </>}
      {kind === 'capybara' && <>
        <path d="M79 145c-14 10-21 33-16 53 5 19 22 23 57 23s52-4 57-23c5-20-2-43-16-53Z" fill="#c99b72" />
        <ellipse cx="120" cy="185" rx="33" ry="30" fill="#e8c9a5" stroke="none" />
        <path d="M89 179v24m62-24v24" fill="none" />
        <path d="M72 204q17-9 33 0v13H71Zm63 0q17-9 33 0v13h-34Z" fill="#c99b72" />
        <path d="M80 213v4m10-4v4m53-4v4m10-4v4" stroke="#866852" strokeWidth="2.5" />
        <g className="pet-face-group">
          <circle cx="71" cy="65" r="18" fill="#c99b72" /><circle cx="169" cy="65" r="18" fill="#c99b72" />
          <circle cx="71" cy="65" r="9" fill="#ac7c63" stroke="none" /><circle cx="169" cy="65" r="9" fill="#ac7c63" stroke="none" />
          <path d="M120 58c-52 0-74 19-74 57 0 39 26 59 74 59s74-20 74-59c0-38-22-57-74-57Z" fill="#c99b72" />
          <path d="m111 64 9 7 9-7" fill="none" stroke="#ac7c63" strokeWidth="3" />
          <ellipse cx="75" cy="130" rx="12" ry="7" fill="#e6a5a0" stroke="none" /><ellipse cx="165" cy="130" rx="12" ry="7" fill="#e6a5a0" stroke="none" />
          <PetEyes action={action} look={look} />
          <path d="M91 137q29-15 58 0v12q-29 18-58 0Z" fill="#e8c9a5" stroke="none" />
          <ellipse cx="120" cy="133" rx="15" ry="8" fill="#866852" stroke="none" />
          <path d="M114 133h1m10 0h1m-6 9v4m0 0q-8 7-15 0m15 0q8 7 15 0" fill="none" strokeWidth="2.7" />
          {headAccessory}
        </g>
      </>}
      {kind === 'snake' && <>
        <g className="pet-tail"><path d="M164 208q42 12 47-27c-9 13-21 13-38 12" fill="#91c8a2" /></g>
        <ellipse cx="118" cy="205" rx="73" ry="23" fill="#91c8a2" />
        <path d="M69 202q48 19 99-1" fill="none" stroke="#659a7e" strokeWidth="3" />
        <path d="M96 146c-4 14-13 27-5 43 8 17 43 19 57 6 12-11 4-29-5-49Z" fill="#91c8a2" />
        <path d="M112 148c-2 16-8 27 0 37 6 9 19 6 21 0 3-8-7-21-7-37Z" fill="#e1ecc1" stroke="none" />
        <path d="M111 165h15m-16 10h19m-16 10h18" stroke="#bbd09f" strokeWidth="2" />
        <g className="pet-face-group">
          <path d="M120 61c-39 0-64 18-64 49 0 33 28 51 64 51s64-18 64-51c0-31-25-49-64-49Z" fill="#91c8a2" />
          <path d="m109 68 11 13 11-13" fill="#6da486" stroke="none" />
          <ellipse cx="77" cy="131" rx="12" ry="7" fill="#eab0b6" stroke="none" /><ellipse cx="163" cy="131" rx="12" ry="7" fill="#eab0b6" stroke="none" />
          <PetEyes action={action} look={look} />
          <path d="m111 133 1 0m16 0h1m-23 8q14 13 28 0" fill="none" strokeWidth="3" />
          {(action === 'pet' || action === 'play') && <path className="pet-snake-tongue" d="M120 150v13m0 0-5 4m5-4 5 4" fill="none" stroke="#d583a0" strokeWidth="3" />}
          {headAccessory}
        </g>
      </>}
      {kind === 'rooster' && <>
        <g className="pet-tail">
          <path d="M155 190c5-32 27-53 50-55 8 16-1 39-20 49 17-5 29-4 34 5-11 22-42 26-64 14Z" fill="#79b4bb" />
          <path d="M160 190q29-41 37-44m-31 52 37-11" fill="none" stroke="#568b9e" strokeWidth="3" />
        </g>
        <path d="M101 204v17m41-17v17m-51 2 10-4 10 4m21 0 10-4 10 4" stroke="#cf944b" strokeWidth="5" fill="none" />
        <path d="M81 145c-15 14-24 44-7 59 19 17 72 18 92-2 18-17 4-43-13-57Z" fill="#fff0d3" />
        <path d="M72 161c-7 23 7 36 28 35 6-17-9-28-28-35Z" fill="#edbc79" />
        <path d="m82 179 12 8" fill="none" stroke="#ca965d" strokeWidth="2.5" />
        <g className="pet-face-group">
          <path d="M94 69c-15-14-9-29 4-24-1-20 21-22 27-3 15-14 32 1 19 19l-2 12Z" fill="#ee9d9e" />
          <path d="M120 60c-37 0-62 21-62 55 0 36 26 57 62 57s62-21 62-57c0-34-25-55-62-55Z" fill="#fff0d3" />
          <path d="M111 151c-3 18 3 24 9 24 8 0 14-9 8-24Z" fill="#ee9d9e" strokeWidth="2.5" />
          <ellipse cx="76" cy="133" rx="11" ry="7" fill="#efb0bd" stroke="none" /><ellipse cx="164" cy="133" rx="11" ry="7" fill="#efb0bd" stroke="none" />
          <PetEyes action={action} look={look} />
          <path d="M106 136q14-13 28 0l-14 16Z" fill="#ffd57a" strokeWidth="2.5" />
          <path d="M108 137h24" stroke="#ce9a51" strokeWidth="2" />
          {headAccessory}
        </g>
      </>}
      {equipped.body && <g className="pet-worn-accessory pet-worn-body" data-accessory={equipped.body} transform={bodyAccessoryPosition}><AccessoryShape id={equipped.body} /></g>}
    </g>
    {equipped.toy && action !== 'play' && <g className="pet-worn-accessory pet-worn-toy" data-accessory={equipped.toy} transform="translate(179 176) scale(.9)"><AccessoryShape id={equipped.toy} /></g>}
    {action === 'eat' && <g className="pet-care-prop" transform="translate(90 207)"><path d="M0 1h60l-7 25H7Z" fill="#ef8ab6" stroke="#354365" strokeWidth="3" /><ellipse cx="30" cy="1" rx="30" ry="7" fill="#ffc7d9" stroke="#354365" strokeWidth="3" /><circle cx="20" cy="-1" r="4" fill="#bf804c" /><circle cx="31" cy="-2" r="4" fill="#bf804c" /><circle cx="42" cy="0" r="4" fill="#bf804c" /><path d="M20 15h20" stroke="white" strokeWidth="4" strokeLinecap="round" /></g>}
    {action === 'play' && <g className="pet-play-ball">{equipped.toy ? <g className="pet-worn-accessory pet-worn-toy" data-accessory={equipped.toy} transform="translate(179 176) scale(.9)"><AccessoryShape id={equipped.toy} /></g> : <><circle cx="198" cy="212" r="18" fill="#ffd56a" stroke="#354365" strokeWidth="3" /><path d="M186 199q16 10 23 24m-28-7q12-8 31-9" fill="none" stroke="#e59583" strokeWidth="5" /></>}</g>}
    {action === 'bath' && <g className="pet-bubbles" stroke="#77b8db" strokeWidth="2" fill="#d9f7ff" fillOpacity=".85">{[[49,151,13],[180,115,14],[66,76,9],[195,69,8],[107,39,10],[33,109,7]].map(([cx,cy,r],i)=><g className="pet-bubble" key={i} style={{'--bubble-delay':`${i * .12}s`} as CSSProperties}><circle cx={cx} cy={cy} r={r}/><circle cx={cx-r/3} cy={cy-r/3} r={r/4} fill="white" stroke="none"/></g>)}</g>}
    {action === 'rest' && <g className="pet-sleep-sign" fill="#7c79b8" fontFamily="sans-serif" fontWeight="800"><text x="172" y="61" fontSize="22">z</text><text x="192" y="40" fontSize="30">Z</text></g>}
    {action === 'pet' && <g className="pet-heart-float" transform="translate(171 38)"><path d="M15 29C-12 10 7-4 15 8 23-4 42 10 15 29Z" fill="#ef8ab6" stroke="#b65f86" strokeWidth="2" /></g>}
  </svg>;
}

function PetEyes({action,look}: {action: CareAction | null; look: {x:number;y:number}}) {
  return <g className="pet-eyes">{action === 'rest' ? <path d="M83 113q10 10 20 0m34 0q10 10 20 0" fill="none" />
    : action === 'pet' ? <path d="M83 115q10-14 20 0m34 0q10-14 20 0" fill="none" />
    : <g className="pet-look" transform={`translate(${Math.max(-4,Math.min(4,look.x))} ${Math.max(-3,Math.min(3,look.y))})`}>
      <ellipse cx="93" cy="112" rx="7" ry="11" fill="#354365" stroke="none" /><ellipse cx="147" cy="112" rx="7" ry="11" fill="#354365" stroke="none" />
      <circle cx="91" cy="108" r="2.4" fill="white" stroke="none" /><circle cx="145" cy="108" r="2.4" fill="white" stroke="none" />
    </g>}</g>;
}

export function CareIcon({action, size=30}: {action: CareAction; size?: number}) {
  let art: ReactNode;
  switch(action) {
    case 'eat': art=<><path d="M7 20h34l-4 17H11Z" fill="#f4a5b8"/><ellipse cx="24" cy="20" rx="17" ry="5" fill="#fff2d9"/><circle cx="17" cy="18" r="3" fill="#b77c4c" stroke="none"/><circle cx="25" cy="18" r="3" fill="#b77c4c" stroke="none"/><circle cx="32" cy="19" r="3" fill="#b77c4c" stroke="none"/><path d="M19 29h10" stroke="white"/></>;break;
    case 'play':art=<><circle cx="24" cy="24" r="17" fill="#ffe18c"/><path d="M14 10q18 9 22 27M8 28q17-10 32-9" fill="none" stroke="#de8c8e" strokeWidth="4"/></>;break;
    case 'bath':art=<><circle cx="20" cy="28" r="13" fill="#c1edff"/><circle cx="33" cy="15" r="9" fill="#dff8ff"/><circle cx="10" cy="9" r="4" fill="#e3f8ff"/><path d="m14 24 3-3m14-9 2-1" stroke="white" strokeWidth="4"/></>;break;
    case 'rest':art=<><path d="M31 7C8 1 0 33 21 40c10 3 19-2 22-12-17 7-26-10-12-21Z" fill="#c2b6f2"/><path d="m34 7 2 4 5 1-4 3v5l-4-3-4 1 1-5-3-3 5-1Z" fill="#ffe18c" strokeWidth="1.5"/></>;break;
    default:art=<path d="M24 40C-5 20 10 0 24 13 38 0 53 20 24 40Z" fill="#f4a5b8"/>;
  }
  return <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" focusable="false" fill="none" stroke="#435779" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">{art}</svg>;
}

/** Vector versions of the eighteen existing accessories, preserving their inventory IDs. */
export function AccessoryArt({id,size=52}: {id:string;size?:number}) {
  return <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false"><AccessoryShape id={id} /></svg>;
}

/** Fragment used in the pet and shop, with no nested viewport or CSS-positioned overlay. */
function AccessoryShape({id}: {id:string}) {
  let art:ReactNode;
  switch(id) {
    case 'acc-corona':art=<><path d="m8 20 14 10 10-20 10 20 14-10-7 29H15Z" fill="#ffe085"/><path d="M16 42h32"/><circle cx="32" cy="35" r="4" fill="#c9acf2" stroke="none"/></>;break;
    case 'acc-estrella':art=<><path d="M12 50q0-32 40 0" stroke="#af8bd7" strokeWidth="8"/><path d="m32 6 7 13 15 2-11 11 3 15-14-7-14 7 3-15L10 21l15-2Z" fill="#ffe18c"/></>;break;
    case 'acc-arcoiris':art=<><path d="M8 24q0 37 48 0" fill="none" stroke="#ee9cc1" strokeWidth="8"/><path d="M15 25q0 26 34 0" fill="none" stroke="#ffd46c" strokeWidth="7"/><path d="M22 25q0 16 20 0" fill="none" stroke="#8fc8c5" strokeWidth="6"/><circle cx="32" cy="46" r="6" fill="#c1b1f0"/></>;break;
    case 'acc-corazon':art=<><path d="m12 10 20 27 20-27" fill="none" stroke="#8fc8c5" strokeWidth="7"/><path d="M32 57C-2 33 18 16 32 30 46 16 66 33 32 57Z" fill="#eea0bb"/></>;break;
    case 'acc-futbol':art=<><circle cx="32" cy="32" r="25" fill="#fff"/><path d="m32 20 12 8-5 14H25l-5-14Z" fill="#566888"/><path d="m32 20 0-13m12 21 12-5m-17 19 9 9m-23-9-9 9m4-23-12-5"/></>;break;
    case 'acc-trofeo':art=<><path d="M18 11h28v15c0 18-28 18-28 0Z" fill="#ffe085"/><path d="M18 14H9v8q0 12 14 12m23-20h9v8q0 12-14 12M32 39v13m-13 4h26" fill="none"/><path d="m32 17 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#e3a64d" stroke="none"/></>;break;
    case 'acc-microfono':art=<><path d="m29 30-17 23q-3 5 3 7l24-23" fill="#baace8"/><ellipse cx="39" cy="23" rx="15" ry="17" transform="rotate(40 39 23)" fill="#c9e7ef"/><path d="m30 11 21 19m-25-8 17 15m-9-28-9 24m18-21-9 25" stroke="#94b5c5" strokeWidth="2"/></>;break;
    case 'acc-pop':art=<><path d="M28 30 8 13Q2 32 8 49l20-15m8-4 20-17q6 19 0 36L36 34" fill="#eea0bb"/><circle cx="32" cy="32" r="9" fill="#d38ab6"/><path d="m25 39-6 16 11-5m10-11 6 16-11-5" fill="#eea0bb"/></>;break;
    case 'acc-cubos':art=<><path d="m32 5 25 14v29L32 61 7 48V19Z" fill="#9ed1bd"/><path d="m7 19 25 15 25-15M32 34v27"/><path d="m32 12 15 9-15 9-15-9Z" fill="#ccebd0" stroke="none"/><path d="m11 29 8 5v9l-8-4m25 2 8-5v10l-8 4" fill="#649b8b" stroke="none"/></>;break;
    case 'acc-autos':art=<><path d="M5 32h11l8-13h18l9 13h8v16H5Z" fill="#89bfdc"/><path d="m27 23-6 9h23l-6-9Z" fill="#e7f9ff" stroke="none"/><circle cx="17" cy="47" r="8" fill="#536583"/><circle cx="48" cy="47" r="8" fill="#536583"/><path d="M8 36h7m37 0h6" stroke="#fff1b3"/></>;break;
    case 'acc-casco':art=<><path d="M11 41V29q0-23 25-21 22 1 22 26v7Z" fill="#93c9ca"/><path d="M10 34h45v12H8q-7-7 2-12Z" fill="#e1f4f7"/><path d="M38 10q-8 13-3 23" fill="none"/><path d="M12 48h42"/></>;break;
    case 'acc-gema':art=<><path d="m10 9 22 32L54 9" fill="none" stroke="#b99ad9" strokeWidth="7"/><path d="m22 30-9 12 19 18 19-18-9-12Z" fill="#a5d5ee"/><path d="m13 42 19 0 19 0m-29-12 10 30 10-30" fill="none" stroke="#7196c0" strokeWidth="2"/></>;break;
    case 'acc-luna':art=<><path d="M37 7C9 0 1 43 28 54c13 5 27-3 30-16C35 49 20 25 37 7Z" fill="#c5b6ed"/><path d="m48 9 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#ffe085" strokeWidth="2"/></>;break;
    case 'acc-robot':art=<><path d="M15 9q17 13 34 0" fill="none" stroke="#91c5ca" strokeWidth="6"/><path d="M33 17 15 41h15l-2 18 22-29H35l7-13Z" fill="#ffe085"/></>;break;
    case 'acc-cohete':art=<><path d="m19 39-8 16 16-8m17-20 11-4-5 18" fill="#eca7c5"/><path d="M20 38C19 22 38 6 54 9c3 16-13 35-29 34Z" fill="#d5e7f5"/><circle cx="40" cy="23" r="7" fill="#9cbad9"/><path d="m18 46-9 10m17-10-7 11" stroke="#eab664" strokeWidth="5"/></>;break;
    case 'acc-flor':art=<><path d="M32 36v23m0-9q17 0 19-12-14-4-19 8" fill="#a8d8b7"/><path d="M32 18C15-3 2 16 18 28-3 40 15 57 32 40c17 17 35 0 14-12C62 16 49-3 32 18Z" fill="#eea0bb"/><circle cx="32" cy="29" r="10" fill="#ffe085"/></>;break;
    case 'acc-oso':art=<><circle cx="17" cy="15" r="10" fill="#d3a883"/><circle cx="47" cy="15" r="10" fill="#d3a883"/><ellipse cx="32" cy="44" rx="18" ry="16" fill="#d3a883"/><circle cx="32" cy="27" r="20" fill="#e5bd95"/><ellipse cx="32" cy="34" rx="10" ry="8" fill="#fff0d9" stroke="none"/><path d="M23 25v1m18-1v1m-12 6 3 3 3-3"/><circle cx="17" cy="52" r="8" fill="#e5bd95"/><circle cx="47" cy="52" r="8" fill="#e5bd95"/></>;break;
    case 'acc-helado':art=<><path d="m17 32 15 29 15-29Z" fill="#e5bd95"/><path d="M14 32C5 20 21 22 20 13c8 3 13-9 14-9 3 11 10 11 10 18 13 0 12 14 2 14H17Z" fill="#f5c3db"/><path d="m22 40 17 9m-12-16 16 9" stroke="#bb936f" strokeWidth="2"/></>;break;
    default:art=<circle cx="32" cy="32" r="21" fill="#d4dff7"/>;
  }
  return <g fill="none" stroke="#435779" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">{art}</g>;
}

export function RoomIcon({kind,size=24}: {kind:'pet'|'board'|'shop'|'sound';size?:number}) {
  const art:Record<typeof kind,ReactNode>={
    pet:<><ellipse cx="12" cy="16" rx="6" ry="5" fill="#bfdccf"/><circle cx="5" cy="9" r="2.5" fill="#bfdccf"/><circle cx="10" cy="5" r="2.5" fill="#bfdccf"/><circle cx="16" cy="5" r="2.5" fill="#bfdccf"/><circle cx="20" cy="10" r="2.5" fill="#bfdccf"/></>,
    board:<><rect x="3" y="3" width="18" height="17" rx="3" fill="#e7e0f6"/><path d="m7 16 4-9 4 9m-6-3h4m4-4h1m-1 4h1"/></>,
    shop:<><path d="M4 9h16v12H4Z" fill="#ffe0ad"/><path d="m4 3-2 6q2 4 5 0 3 4 5 0 3 4 5 0 3 4 5 0l-2-6Z" fill="#f3b6c7"/><path d="M10 21v-7h6v7"/></>,
    sound:<><path d="M4 9h4l6-5v16l-6-5H4Z" fill="#c6e1f3"/><path d="M17 8q5 4 0 8m3-11q7 7 0 14" fill="none"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" stroke="#435779" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{art[kind]}</svg>;
}
