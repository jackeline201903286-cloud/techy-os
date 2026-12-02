import {DEFAULT_RUNNER_SKIN,runnerSkin} from '../../core/runner';

/** An original friendly dinosaur; each purchased style stays purely cosmetic. */
export function RunnerArt({skinId=DEFAULT_RUNNER_SKIN,size=88,running=false,airborne=false}:{skinId?:string;size?:number;running?:boolean;airborne?:boolean}) {
  const skin=runnerSkin(skinId)??runnerSkin(DEFAULT_RUNNER_SKIN)!;
  return <svg className={`runner-art${running?' is-running':''}${airborne?' is-airborne':''}`} data-runner-skin={skin.id} viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" focusable="false">
    <g stroke="#3e4e6d" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M43 82C26 91 13 83 8 71c0 26 21 34 41 25" fill={skin.coat}/>
      <path d="m39 52-11 1 7 10-10 6 11 8-8 6 12 6" fill={skin.accent}/>
      <path d="M45 55c-14 12-13 39-2 46 11 8 38 6 43-7 4-11-4-19-13-25V54Z" fill={skin.coat}/>
      <path d="M57 73c-9 6-10 20-4 26 7 7 22 3 22-6 0-9-12-9-18-20Z" fill={skin.belly} stroke="none"/>
      <g className="runner-leg runner-leg-back"><path d="M43 96v16h22v-7H54V94" fill={skin.coat}/></g>
      <g className="runner-leg runner-leg-front"><path d="M66 96v16h22v-7H77V94" fill={skin.coat}/></g>
      <path d="M46 60c-10-13-7-31 8-37 9-4 20-3 27-1l19 4q11 2 10 12l-1 21c0 11-12 17-31 13l-14-4-9 8Z" fill={skin.coat}/>
      <path d="M77 60q13 4 23-1" fill="none"/>
      <ellipse cx="79" cy="42" rx="5" ry="7" fill="#3e4e6d" stroke="none"/><circle cx="78" cy="39" r="1.7" fill="white" stroke="none"/>
      <circle cx="102" cy="43" r="2" fill="#3e4e6d" stroke="none"/>
      <ellipse cx="69" cy="55" rx="7" ry="4" fill="#eca9bc" stroke="none"/>
      <path d="m74 80 10 2 6-4" fill="none"/>
      {skin.detail==='leaf'&&<path d="M50 22q-7-14-17-9 0 14 17 9Z" fill={skin.accent} strokeWidth="2"/>}
      {skin.detail==='cloud'&&<path d="M44 23c-9-2-7-13 0-13 1-9 14-10 16-1 10-3 16 10 6 14Z" fill="#f9fdff" strokeWidth="2"/>}
      {skin.detail==='sun'&&<><circle cx="51" cy="15" r="8" fill="#ffdc80" strokeWidth="2"/><path d="M51 2v3m0 20v3M38 15h3m20 0h3m-22-9 2 2m14 14 2 2m-18 0 2-2M58 8l2-2" stroke="#d9a35d" strokeWidth="2"/></>}
      {skin.detail==='bow'&&<><path d="m53 17-13-7v17l13-6 13 6V10Z" fill="#f6d7e9" strokeWidth="2"/><circle cx="53" cy="19" r="4" fill={skin.accent} strokeWidth="2"/></>}
      {skin.detail==='star'&&<path d="m53 4 5 9 10 2-7 7 1 10-9-5-9 5 1-10-7-7 10-2Z" fill="#ffe6a5" strokeWidth="2"/>}
    </g>
  </svg>;
}
