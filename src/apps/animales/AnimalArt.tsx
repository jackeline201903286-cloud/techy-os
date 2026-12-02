import { useId, type ReactNode } from 'react';
import { NatureArt } from '../naturales/NatureArt';
import { PetArt } from '../techy/PetArt';
import type { AnimalEntry } from './model';

const ink = '#354761';
const backdrops: Record<string, string> = {
  capibara: '#dff1de', conejo: '#f2e9f7', serpiente: '#ffedd7', gallo: '#fff1d4',
  leon: '#fce9cd', oso: '#e5ece5', mariposa: '#ffefdf', caracol: '#e7f1df',
  pulpo: '#e6eafb', lombriz: '#f4e6db', pez: '#ddf2f5', rana: '#e0f1dd',
  gato: '#fce7ef', perro: '#fcebd9', tortuga: '#def2ee', delfin: '#e0effb',
  pinguino: '#e8eff8', abeja: '#fff2d1', elefante: '#e9e9f5',
};

function Eye({ x, y, r = 4 }: { x: number; y: number; r?: number }) {
  return <g><circle cx={x} cy={y} r={r} fill={ink} stroke="none" /><circle cx={x - r / 3} cy={y - r / 3} r={r / 3} fill="#fff" stroke="none" /></g>;
}

/** Original simplified species illustrations, with existing Techy vectors reused for companions. */
export function AnimalArt({ id, animal, size = 160 }: { id?: string; animal?: Pick<AnimalEntry, 'id'>; size?: number }) {
  const animalId = animal?.id ?? id ?? 'capibara';
  const clipId = `animal-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  let drawing: ReactNode;
  if (animalId === 'capibara' || animalId === 'gato' || animalId === 'perro' || animalId === 'gallo') {
    const kind = animalId === 'capibara' ? 'capybara' : animalId === 'gato' ? 'cat' : animalId === 'perro' ? 'dog' : 'rooster';
    drawing = <g transform="translate(10 3)"><PetArt kind={kind} size={180} animated={false} /></g>;
  } else if (animalId === 'conejo' || animalId === 'leon' || animalId === 'lombriz') {
    drawing = <g transform="translate(11 12)"><NatureArt kind={animalId === 'conejo' ? 'rabbit' : animalId === 'leon' ? 'lion' : 'worm'} size={178} /></g>;
  } else if (animalId === 'serpiente') {
    const coil = 'M43 159c-38-26 14-39 48-23 50 23 75 3 58-20-12-18-47-6-51 10-2 8 17 12 29 7 29-13 31-39 11-51';
    drawing = <g strokeLinecap="round" strokeLinejoin="round">
      <path d={coil} fill="none" stroke={ink} strokeWidth="26" />
      <path d={coil} fill="none" stroke="#e8a360" strokeWidth="20" />
      <path d={coil} fill="none" stroke="#b95443" strokeWidth="13" strokeDasharray="8 17" />
      <path d="M119 78c-10-17 2-36 21-36 25 0 36 29 16 43-11 9-29 4-37-7Z" fill="#eaa668" stroke={ink} strokeWidth="3" />
      <path d="M131 48q13-8 23 3l-7 10-14-1Z" fill="#bc5b46" />
      <Eye x={132} y={69} /><Eye x={153} y={68} />
      <path d="M144 80h20m0 0 6-5m-6 5 6 5" fill="none" stroke="#c06a80" strokeWidth="2.5" />
    </g>;
  } else if (animalId === 'oso') {
    drawing = <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
      <ellipse cx="100" cy="139" rx="48" ry="34" fill="#4f5960" />
      <ellipse cx="64" cy="168" rx="22" ry="12" fill="#424a54" /><ellipse cx="136" cy="168" rx="22" ry="12" fill="#424a54" />
      <circle cx="64" cy="49" r="21" fill="#424a54" /><circle cx="137" cy="49" r="21" fill="#424a54" />
      <circle cx="64" cy="49" r="11" fill="#877f78" stroke="none" /><circle cx="137" cy="49" r="11" fill="#877f78" stroke="none" />
      <path d="M100 45c-41 0-56 26-56 54 0 38 27 54 56 54s56-16 56-54c0-28-15-54-56-54Z" fill="#4f5960" />
      <ellipse cx="100" cy="119" rx="31" ry="23" fill="#c8b39c" stroke="none" />
      <Eye x={77} y={91} r={5} /><Eye x={123} y={91} r={5} />
      <path d="M90 109q10-7 20 0l-10 9Z" fill={ink} /><path d="M100 118v7m-12 0q12 11 24 0" fill="none" strokeLinecap="round" />
    </g>;
  } else if (animalId === 'mariposa') {
    drawing = <g stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M94 98C75 39 28 18 25 58 21 87 48 111 86 110 53 100 29 125 44 153c14 23 40 6 52-35m10-20c19-59 66-80 69-40 4 29-23 53-61 52 33-10 57 15 42 43-14 23-40 6-52-35" fill="#f5a35d" />
      <path d="m90 98-47-43m46 49L34 82m54 27-40 31m65-43 46-42m-45 49 52-22m-51 28 37 30" fill="none" strokeWidth="2.5" />
      <path d="M39 42q-15 31 15 49m-2 58q19 10 29-17m80-90q15 31-15 49m2 58q-19 10-29-17" fill="none" strokeWidth="11" />
      {[[35,55],[35,69],[44,82],[56,147],[69,143],[165,55],[165,69],[156,82],[144,147],[131,143]].map(([x,y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.7" fill="#fff4d7" stroke="none" />)}
      <path d="m94 87-10-7m10 21-12 5m13 11-10 11m21-41 10-7m-10 21 12 5m-13 11 10 11" fill="none" strokeWidth="2" />
      <ellipse cx="100" cy="105" rx="7" ry="32" fill={ink} /><circle cx="100" cy="73" r="10" fill={ink} />
      <path d="m96 65-9-18m17 18 9-18" fill="none" strokeWidth="2.5" /><circle cx="87" cy="47" r="3" fill={ink} /><circle cx="113" cy="47" r="3" fill={ink} />
    </g>;
  } else if (animalId === 'caracol') {
    drawing = <g stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M28 149c22-11 45-6 83-9 9-11 12-36 28-42 19-7 35 5 32 22-3 17-15 26-28 32-29 17-71 7-109 7Z" fill="#b9c3a7" />
      <circle cx="80" cy="112" r="43" fill="#b98b60" /><path d="M77 145c-36-9-32-53-3-58 32-6 47 31 20 43-18 8-31-9-19-18 10-8 21 3 14 9" fill="none" stroke="#73594b" strokeWidth="6" />
      <path d="m140 102-6-27m23 30 9-29" fill="none" stroke="#99a38e" strokeWidth="7" />
      <Eye x={134} y={74} r={5} /><Eye x={167} y={75} r={5} />
      <path d="m141 124-9 4m29-4 12 3" fill="none" strokeWidth="2" /><path d="M146 118q7 5 13-1" fill="none" strokeWidth="2" />
    </g>;
  } else if (animalId === 'pulpo') {
    const arms = [
      'M67 108Q40 112 25 96Q15 79 27 72', 'M61 117Q24 127 24 150Q25 163 36 159',
      'M73 126Q44 157 56 174Q65 184 72 170', 'M89 129Q76 168 91 179Q103 184 104 169',
      'M111 129Q124 168 112 179Q101 184 100 169', 'M128 125Q153 158 142 173Q132 184 128 170',
      'M139 116Q177 127 177 149Q176 161 165 159', 'M133 108Q163 111 178 96Q188 80 176 72',
    ];
    drawing = <g stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {arms.map((d,i) => <g key={i} data-arm={i+1}><path d={d} fill="none" stroke={ink} strokeWidth="17" /><path d={d} fill="none" stroke={i<4?'#bd93cb':'#cfa3d8'} strokeWidth="12" /></g>)}
      <path d="M58 111V79c0-59 84-59 84 0v32c-18 25-64 25-84 0Z" fill="#d7aee0" />
      <ellipse cx="78" cy="99" rx="12" ry="6" fill="#efc3df" stroke="none" /><ellipse cx="122" cy="99" rx="12" ry="6" fill="#efc3df" stroke="none" />
      <Eye x={82} y={86} r={5} /><Eye x={118} y={86} r={5} /><path d="M89 105q11 10 22 0" fill="none" />
      {[[43,126],[58,158],[85,158],[116,155],[146,143],[161,121]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="3" fill="#f5d8ed" stroke="none" />)}
    </g>;
  } else if (animalId === 'pez') {
    drawing = <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <defs><clipPath id={clipId}><ellipse cx="89" cy="104" rx="62" ry="42" /><path d="m138 96 39-27v70l-39-25Z" /></clipPath></defs>
      <path d="M70 68q25-33 51-12l14 26M72 139q23 30 47 12l8-23" fill="#e69048" />
      <g clipPath={`url(#${clipId})`}>
        <path d="m138 96 39-27v70l-39-25Z" fill="#f4a14f" /><ellipse cx="89" cy="104" rx="62" ry="42" fill="#f5a456" />
        <path d="M55 60q22 40 0 88M98 58q-9 45 10 91M153 72v62" fill="none" stroke={ink} strokeWidth="20" />
        <path d="M55 60q22 40 0 88M98 58q-9 45 10 91M153 72v62" fill="none" stroke="#fff5df" strokeWidth="14" />
      </g>
      <path d="M139 83q-52-48-99-3c-18 17-17 41 2 55 30 23 67 16 97-9l38 13V69Z" fill="none" />
      <path d="M86 105q24-13 28 6-15 13-28-6Z" fill="#f7bc74" strokeWidth="2" />
      <Eye x={43} y={96} r={5} /><path d="m28 110 7 1" fill="none" strokeWidth="2" />
      <circle cx="23" cy="56" r="6" fill="none" stroke="#9fcdda" strokeWidth="2" /><circle cx="37" cy="39" r="3" fill="#b4dce6" stroke="none" />
    </g>;
  } else if (animalId === 'rana') {
    drawing = <g stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M36 151q54-52 134-35-30 54-134 35Z" fill="#a9d2a6" stroke="#78aa83" />
      <path d="M69 116q-35 1-39 31l24 4m77-35q35 1 39 31l-24 4" fill="none" stroke="#76bd73" strokeWidth="17" />
      <ellipse cx="100" cy="117" rx="34" ry="29" fill="#7dc586" /><path d="M70 114v17m8-20v24m44-24v24m8-21v17" stroke="#6db7cd" strokeWidth="5" />
      <path d="m73 114-7 40m61-40 7 40" stroke="#8dce77" strokeWidth="12" /><path d="m66 151-13 11m13-9 0 13m1-14 12 10m55-11 13 11m-13-9v13m-1-14-12 10" stroke="#e9a461" strokeWidth="6" />
      <path d="M100 57c-34 0-49 16-49 36 0 22 23 35 49 35s49-13 49-35c0-20-15-36-49-36Z" fill="#9ad67f" />
      <circle cx="69" cy="64" r="21" fill="#9ad67f" /><circle cx="131" cy="64" r="21" fill="#9ad67f" />
      {[69,131].map(x => <g key={x}><circle cx={x} cy="64" r="14" fill="#dc7460" strokeWidth="2" /><ellipse cx={x} cy="64" rx="4" ry="10" fill={ink} stroke="none" /><circle cx={x-4} cy="59" r="3" fill="#fff8df" stroke="none" /></g>)}
      <path d="M81 100q19 14 38 0" fill="none" /><circle cx="92" cy="86" r="1.5" fill={ink} stroke="none" /><circle cx="108" cy="86" r="1.5" fill={ink} stroke="none" />
    </g>;
  } else if (animalId === 'tortuga') {
    drawing = <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M66 83C37 49 17 53 21 68c3 14 26 39 43 40m70-25c29-34 49-30 45-15-3 14-26 39-43 40M68 132c-36 9-41 28-31 32 11 4 34-9 44-22m51-10c36 9 41 28 31 32-11 4-34-9-44-22" fill="#9cb799" />
      <path d="m95 145 5 22 6-22" fill="#a9bf99" /><ellipse cx="100" cy="50" rx="23" ry="27" fill="#b4c796" />
      <Eye x={90} y={47} /><Eye x={110} y={47} /><path d="M94 60q6 5 12 0" fill="none" strokeWidth="2" />
      <ellipse cx="100" cy="109" rx="47" ry="50" fill="#9eaa77" /><ellipse cx="100" cy="107" rx="37" ry="40" fill="#b0b987" />
      <path d="m100 69 19 20-7 23H87l-6-23Zm-13 43-17 16m42-16 18 16M81 89l-16-6m54 6 16-6m-35 31v29" fill="none" stroke="#78865c" />
      <path d="m88 78 12-9 13 10m-30 48 17 17 18-16" fill="none" stroke="#d4d4a8" strokeWidth="2" />
    </g>;
  } else if (animalId === 'delfin') {
    drawing = <g stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M78 83q4-32 20-35l2 33" fill="#8faebf" /><path d="M129 114q24 14 30 35l-22-8-13-18" fill="#8faebf" />
      <path d="M27 104c5-10 17-15 33-15 27-36 68-20 89 17l12 18c7-3 17-13 24-11-2 11-8 21-18 22-6 12-16 17-25 17 0-11 7-18 12-22-24-3-45-21-58-21-17 1-23 21-45 12-15 2-27-3-24-9l22-9Z" fill="#9fbacb" />
      <path d="M48 111c25 16 36-6 49-6 20-1 26 16 48 18" fill="none" stroke="#d7e5eb" strokeWidth="8" />
      <path d="M90 106q-11 30 10 30l11-24" fill="#86a5bb" /><Eye x={61} y={98} r={4} /><path d="M38 115q13 5 23 1m20-35 6-2" fill="none" strokeWidth="2" />
      <path d="M29 164q19 9 36 0m13 3q20 8 39-1" fill="none" stroke="#9ccfdf" />
    </g>;
  } else if (animalId === 'pinguino') {
    drawing = <g stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M66 90c-24 14-31 50-23 52 10-2 20-19 26-31m65-21c24 14 31 50 23 52-10-2-20-19-26-31" fill="#4f5c70" />
      <path d="M82 163q-28 4-26 15h36l5-12m21-3q28 4 26 15h-36l-5-12" fill="#6c6974" />
      <path d="M100 34c-27 0-39 21-39 48-5 33-13 77 11 88 13 9 43 9 56 0 24-11 16-55 11-88 0-27-12-48-39-48Z" fill="#4a566a" />
      <path d="M71 81c-3-14 3-34 16-35 11-1 9 14 13 16 4-2 2-17 13-16 13 1 19 21 16 35-5 20 10 29 8 57-1 23-14 29-37 29s-36-6-37-29c-2-28 13-37 8-57Z" fill="#fff9e9" stroke="none" />
      <path d="M70 117q30-24 60 0" fill="none" stroke="#4a566a" strokeWidth="8" />
      <path d="M79 71q4-5 9-2m24 0q5-3 9 2" fill="none" stroke="#dfb3be" strokeWidth="6" />
      <Eye x={84} y={77} r={4} /><Eye x={116} y={77} r={4} /><path d="m91 86 9 12 9-12q-9-5-18 0Z" fill="#585665" strokeWidth="2" />
      {[[86,137],[109,148],[116,130],[93,155]].map(([x,y])=><circle key={x} cx={x} cy={y} r="2.7" fill="#4a566a" stroke="none" />)}
    </g>;
  } else if (animalId === 'abeja') {
    drawing = <g stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M93 80C45 25 25 60 55 88c11 10 25 9 39 5m12-13c48-55 68-20 38 8-11 10-25 9-39 5" fill="#e5f4f6" />
      <path d="M91 93c-38-1-45 31-24 34 17 2 27-18 31-27m11-7c38-1 45 31 24 34-17 2-27-18-31-27" fill="#d2ebef" />
      <path d="m87 101-16 13m14 3-20 13m22 3-13 17m39-49 16 13m-14 3 20 13m-22 3 13 17" fill="none" strokeWidth="3.5" />
      <ellipse cx="100" cy="119" rx="25" ry="39" fill="#f3cc68" />
      <path d="M78 108q22 10 44 0m-43 22q21 10 42 0" fill="none" stroke="#65534c" strokeWidth="9" />
      <circle cx="100" cy="80" r="23" fill="#e7bd62" /><path d="m90 60-8-15m28 15 8-15" fill="none" /><circle cx="82" cy="44" r="3" fill={ink} /><circle cx="118" cy="44" r="3" fill={ink} />
      <Eye x={91} y={80} /><Eye x={109} y={80} /><path d="M95 91q5 4 10 0" fill="none" strokeWidth="2" />
    </g>;
  } else if (animalId === 'elefante') {
    drawing = <g stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M69 113q-21 18-16 51l1 15h28l4-22h28l4 22h28l1-15c5-33-16-51-16-51Z" fill="#a1a8bc" />
      <path d="M58 79C19 38 9 70 20 106s27 31 45 6m77-33c39-41 49-9 38 27s-27 31-45 6" fill="#b9bfd0" />
      <path d="M55 81c-23-20-28-3-20 18s17 17 25 7m85-25c23-20 28-3 20 18s-17 17-25 7" fill="#d9becd" stroke="none" />
      <path d="M100 38c-34 0-51 20-51 50 0 25 13 47 36 50h30c23-3 36-25 36-50 0-30-17-50-51-50Z" fill="#aeb5c8" />
      <path d="M77 117q-13 21-20 15 7-14 9-24m57 9q13 21 20 15-7-14-9-24" fill="#fff7df" />
      <Eye x={76} y={91} r={5} /><Eye x={124} y={91} r={5} />
      <path d="M87 109v31c0 33 32 42 41 16 3-9-9-14-13-6-3 8-3-10-2-15v-26" fill="#aeb5c8" />
      <path d="M90 124h19m-17 10h17m-13 11 13-2" fill="none" stroke="#8792aa" strokeWidth="2" />
      <path d="M61 169h16m46 0h16" stroke="#d7dbe6" strokeWidth="5" />
    </g>;
  } else {
    drawing = <g stroke={ink} strokeWidth="3"><path d="M38 58q31-15 62 3 31-18 62-3v89q-31-15-62 3-31-18-62-3Z" fill="#fff9e9" /><path d="M100 62v87" /><circle cx="74" cy="94" r="8" fill="#b3d9c4" /><path d="M62 118h24m30-27h26m-26 18h26m-26 18h20" strokeLinecap="round" /></g>;
  }
  return <svg xmlns="http://www.w3.org/2000/svg" className="animal-art" data-animal={animalId} aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 200 200">
    <circle cx="100" cy="98" r="89" fill={backdrops[animalId] ?? '#e6f0ed'} />
    <ellipse cx="100" cy="180" rx="65" ry="8" fill={ink} opacity=".08" />
    {drawing}
  </svg>;
}
