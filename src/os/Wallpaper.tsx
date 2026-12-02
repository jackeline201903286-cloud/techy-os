import { useId } from 'react';
import type { WallpaperId } from '../core/catalog';
import { usePictureUrl } from '../core/pictures';
import { emojiUrl, type EmojiName } from '../core/emoji';
import { seeded } from '../core/random';

/*
 * Hintergrundbilder als SVG: scharf auf jedem Bildschirm, ohne Bilddateien.
 */

const NIGHT_STARS = (() => {
  const r = seeded(42);
  return Array.from({ length: 110 }, () => ({ x: r() * 1600, y: r() * 680, s: 0.8 + r() * 2.4, o: 0.35 + r() * 0.65 }));
})();

const SPACE_STARS = (() => {
  const r = seeded(7);
  return Array.from({ length: 170 }, () => ({ x: r() * 1600, y: r() * 1000, s: 0.6 + r() * 2.2, o: 0.3 + r() * 0.7 }));
})();

const BUBBLES = (() => {
  const r = seeded(3);
  return Array.from({ length: 26 }, () => ({ x: r() * 1600, y: 120 + r() * 760, s: 6 + r() * 22 }));
})();

const FLOWERS = (() => {
  const r = seeded(11);
  const colors = ['#ff6fae', '#ffffff', '#ffd43b', '#b28dff', '#ff8a3d'];
  return Array.from({ length: 34 }, (_, i) => ({
    x: (i / 34) * 1600 + r() * 40,
    y: 912 + r() * 70,
    s: 0.55 + r() * 0.6,
    c: colors[Math.floor(r() * colors.length)],
  }));
})();

const FIREFLIES = (() => {
  const r = seeded(5);
  return Array.from({ length: 14 }, () => ({ x: r() * 1600, y: 760 + r() * 200, s: 2 + r() * 3 }));
})();

/** Ein gemaltes Bild als Hintergrund. Liegt über dem eingebauten – bis es geladen ist, sieht man den. */
export function PictureWallpaper({ picture, className }: { picture: string; className?: string }) {
  const url = usePictureUrl(picture);
  if (!url) return null;
  return <img className={className ? `wallpaper-picture ${className}` : 'wallpaper-picture'} src={url} alt="" draggable={false} />;
}

export function Wallpaper({ id, className }: { id: WallpaperId; className?: string }) {
  const u = `wp${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg
      className={className ? `wallpaper ${className}` : 'wallpaper'}
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {id === 'wiese' && <Wiese u={u} />}
      {id === 'nacht' && <Nacht u={u} />}
      {id === 'meer' && <Meer u={u} />}
      {id === 'weltall' && <Weltall u={u} />}
      {id === 'berge' && <Berge u={u} />}
      {id === 'bonbon' && <Bonbon u={u} />}
      {id === 'regenbogen' && <Regenbogen u={u} />}
      {id === 'polarlicht' && <Polarlicht u={u} />}
      {id === 'kirschbluete' && <Kirschbluete u={u} />}
      {id === 'pixel' && <Pixel />}
      {(id==='dinos'||id==='galaxia'||id==='bosque')&&<TechyTheme id={id} u={u}/>}
      {isNewTheme(id) && <NewTheme id={id} u={u} />}
      {isPrizeTheme(id) && <PrizeTheme id={id} u={u}/>}
    </svg>
  );
}

const RAINBOW = ['#ff4d5e', '#ff8a3d', '#ffd23f', '#3cc46b', '#3aa3ff', '#5b6cff', '#9b7bff'];

function Regenbogen({ u }: { u: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${u}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fd0ff" />
          <stop offset=".7" stopColor="#d4f0ff" />
          <stop offset="1" stopColor="#f2fbff" />
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill={`url(#${u}s)`} />
      <g fill="none" strokeWidth="38" opacity=".92">
        {RAINBOW.map((c, i) => {
          const r = 540 - i * 38;
          return <path key={c} d={`M${800 - r} 840A${r} ${r} 0 0 1 ${800 + r} 840`} stroke={c} />;
        })}
      </g>
      <g fill="#fff">
        <Cloud x={290} y={820} s={1.15} />
        <Cloud x={1320} y={820} s={1.15} />
        <Cloud x={760} y={150} s={0.6} />
      </g>
      <path d="M0 820c240-70 480-50 760 10s560-50 840-20V1000H0Z" fill="#8be38f" />
      <path d="M0 900c300-50 640 10 960-10 250-15 450-30 640-10V1000H0Z" fill="#4cc36a" />
    </>
  );
}

function Polarlicht({ u }: { u: string }) {
  const bands = [
    { d: 'M0 260C260 160 480 360 800 250s560-160 800-40v120c-240-90-480 40-800 130S260 280 0 380Z', c: '#3cf0a0', o: 0.55 },
    { d: 'M0 360C300 280 560 460 860 360s520-120 740-30v90c-260-70-460 60-760 140S280 380 0 450Z', c: '#2fd1ff', o: 0.4 },
    { d: 'M200 160C460 90 700 220 960 150s420-90 640-10v70c-220-60-400 40-660 90S420 200 200 230Z', c: '#b98bff', o: 0.35 },
  ];
  return (
    <>
      <defs>
        <linearGradient id={`${u}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050f24" />
          <stop offset=".6" stopColor="#0b2747" />
          <stop offset="1" stopColor="#143e5e" />
        </linearGradient>
        {bands.map((b, i) => (
          <linearGradient key={i} id={`${u}a${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={b.c} stopOpacity="0" />
            <stop offset=".5" stopColor={b.c} stopOpacity="1" />
            <stop offset="1" stopColor={b.c} stopOpacity="0" />
          </linearGradient>
        ))}
      </defs>
      <rect width="1600" height="1000" fill={`url(#${u}s)`} />
      {SPACE_STARS.slice(0, 120).map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y * 0.7} r={s.s * 0.8} fill="#fff" opacity={s.o * 0.8} />
      ))}
      {bands.map((b, i) => (
        <path key={i} d={b.d} fill={`url(#${u}a${i})`} opacity={b.o} />
      ))}
      <path d="M0 760 200 600l140 100 180-180 180 170 200-130 180 140 180-160 180 140 160-80V1000H0Z" fill="#1d3557" />
      <path d="m520 520 50 52-26-6-24 22-22-20-30 6ZM1260 540l46 48-24-4-22 18-22-18-26 6ZM900 560l40 40-20-4-20 16-18-14-22 4Z" fill="#eef6ff" opacity=".9" />
      <path d="M0 860c300-40 640 20 960 0 260-16 460-36 640-20V1000H0Z" fill="#0c1d31" />
    </>
  );
}

const BLOSSOMS = (() => {
  const r = seeded(21);
  const branch = (x0: number, y0: number, x1: number, y1: number, n: number) =>
    Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1);
      return { x: x0 + (x1 - x0) * t + (r() - 0.5) * 70, y: y0 + (y1 - y0) * t + (r() - 0.5) * 60, s: 0.7 + r() * 0.6 };
    });
  return [...branch(40, 120, 980, 230, 16), ...branch(420, 170, 620, 360, 5), ...branch(760, 220, 980, 420, 5), ...branch(1600, 90, 1180, 200, 8)];
})();

const PETALS = (() => {
  const r = seeded(33);
  return Array.from({ length: 30 }, () => ({ x: r() * 1600, y: 300 + r() * 600, rot: r() * 180 }));
})();

function Kirschbluete({ u }: { u: string }) {
  const pinks = ['#ffb7d0', '#ff8fb8', '#ffd1e0'];
  return (
    <>
      <defs>
        <linearGradient id={`${u}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe1ee" />
          <stop offset=".6" stopColor="#fff5f9" />
          <stop offset="1" stopColor="#e3f3ff" />
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill={`url(#${u}s)`} />
      <g fill="none" stroke="#6b4a3a" strokeLinecap="round">
        <path d="M-20 110c220 40 360 0 540 80s300 70 460 30" strokeWidth="26" />
        <path d="M430 170c60 60 120 110 190 190" strokeWidth="12" />
        <path d="M760 230c70 50 140 110 220 190" strokeWidth="12" />
        <path d="M1620 80c-140 20-280 60-440 120" strokeWidth="20" />
      </g>
      {BLOSSOMS.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) scale(${b.s})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-16" rx="12" ry="17" fill={pinks[i % 3]} transform={`rotate(${a})`} />
          ))}
          <circle r="6" fill="#ffd23f" />
        </g>
      ))}
      {PETALS.map((p, i) => (
        <ellipse key={i} cx={p.x} cy={p.y} rx="9" ry="5" fill="#ffb7d0" opacity=".8" transform={`rotate(${p.rot} ${p.x} ${p.y})`} />
      ))}
      <path d="M0 880c300-40 700 20 1000 0 300-20 450-10 600 5V1000H0Z" fill="#cdeccf" />
    </>
  );
}

/** Höhen in Klötzchen je Spalte – berechnet, nicht zufällig, damit das Bild immer gleich aussieht. */
const PIXEL_HILLS = Array.from({ length: 40 }, (_, i) => ({
  back: 6 + Math.round(2.4 * Math.sin(i / 3.2) + 1.5 * Math.sin(i / 1.7)),
  front: 3 + Math.round(1.6 * Math.sin(i / 2.3 + 1) + Math.sin(i / 1.1)),
}));

const PIXEL_SUN = (() => {
  const out: { x: number; y: number }[] = [];
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (dx * dx + dy * dy <= 18) out.push({ x: 32 + dx, y: 5 + dy });
  return out;
})();

const PIXEL_CLOUDS = [
  { x: 5, y: 4, w: [3, 5, 6] },
  { x: 18, y: 7, w: [2, 4, 5] },
];

function Pixel() {
  const B = 40;
  return (
    <>
      <rect width="1600" height="1000" fill="#6ec6ff" />
      <rect y="440" width="1600" height="560" fill="#9fdcff" />
      {PIXEL_SUN.map((p, i) => (
        <rect key={i} x={p.x * B} y={p.y * B} width={B} height={B} fill={(p.x + p.y) % 2 ? '#ffd23f' : '#ffc533'} />
      ))}
      {PIXEL_CLOUDS.map((c, i) => (
        <g key={i} fill="#fff">
          {c.w.map((w, row) => (
            <rect key={row} x={(c.x - Math.floor(w / 2)) * B} y={(c.y + row - 2) * B} width={w * B} height={B} />
          ))}
        </g>
      ))}
      {PIXEL_HILLS.map((h, i) => (
        <g key={i}>
          <rect x={i * B} y={1000 - h.back * B} width={B} height={h.back * B} fill={i % 2 ? '#3cc46b' : '#36b562'} />
          <rect x={i * B} y={1000 - h.front * B} width={B} height={h.front * B} fill={i % 2 ? '#2a9d55' : '#27924f'} />
          <rect x={i * B} y={1000 - h.front * B} width={B} height={B / 2} fill="#7be08f" />
        </g>
      ))}
      <g>
        <rect x={9 * B} y={1000 - 9 * B} width={B} height={4 * B} fill="#8a5a3c" />
        <rect x={8 * B} y={1000 - 12 * B} width={3 * B} height={3 * B} fill="#1f8a4c" />
        <rect x={7 * B} y={1000 - 11 * B} width={5 * B} height={B} fill="#1f8a4c" />
      </g>
    </>
  );
}

function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse rx="125" ry="46" />
      <ellipse cx="58" cy="-28" rx="78" ry="56" />
      <ellipse cx="-52" cy="-16" rx="64" ry="44" />
    </g>
  );
}

function Wiese({ u }: { u: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${u}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#57b9ff" />
          <stop offset=".55" stopColor="#a6dcff" />
          <stop offset="1" stopColor="#e6f7ff" />
        </linearGradient>
        <radialGradient id={`${u}g`}>
          <stop offset="0" stopColor="#fff7c2" />
          <stop offset=".5" stopColor="#ffe066" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffe066" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="1000" fill={`url(#${u}s)`} />
      <circle cx="1290" cy="190" r="220" fill={`url(#${u}g)`} />
      <circle cx="1290" cy="190" r="92" fill="#ffd43b" />
      <g fill="#fff" opacity=".96">
        <Cloud x={300} y={210} s={1} />
        <Cloud x={820} y={300} s={0.72} />
        <Cloud x={1480} y={430} s={0.55} />
      </g>
      <path d="M0 690C260 590 470 610 720 670s520-80 880-30V1000H0Z" fill="#9be38f" />
      <path d="M0 790c300-90 600-30 900 10 250 30 450-60 700-40V1000H0Z" fill="#62cf70" />
      <path d="M0 885c350-60 700 20 1000 0 250-15 450-50 600-30V1000H0Z" fill="#3db85d" />
      {FLOWERS.map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${f.y}) scale(${f.s})`}>
          <circle r="9" cy="-9" fill={f.c} />
          <circle r="9" cx="9" fill={f.c} />
          <circle r="9" cy="9" fill={f.c} />
          <circle r="9" cx="-9" fill={f.c} />
          <circle r="6.5" fill="#ffc533" />
        </g>
      ))}
    </>
  );
}

function Nacht({ u }: { u: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${u}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#10143d" />
          <stop offset=".6" stopColor="#251f66" />
          <stop offset="1" stopColor="#3f3589" />
        </linearGradient>
        <radialGradient id={`${u}g`}>
          <stop offset="0" stopColor="#fff5c8" stopOpacity=".7" />
          <stop offset="1" stopColor="#fff5c8" stopOpacity="0" />
        </radialGradient>
        <mask id={`${u}m`}>
          <circle cx="1250" cy="210" r="78" fill="#fff" />
          <circle cx="1286" cy="184" r="70" fill="#000" />
        </mask>
      </defs>
      <rect width="1600" height="1000" fill={`url(#${u}s)`} />
      {NIGHT_STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff" opacity={s.o} />
      ))}
      <circle cx="1250" cy="210" r="180" fill={`url(#${u}g)`} opacity=".55" />
      <circle cx="1250" cy="210" r="78" fill="#fff1b8" mask={`url(#${u}m)`} />
      <path d="M0 760c300-80 520-60 800 0s560-40 800-20V1000H0Z" fill="#262a6e" />
      <path d="M0 860c320-60 640 10 960 0 260-8 440-50 640-40V1000H0Z" fill="#1a1d4f" />
      {FIREFLIES.map((f, i) => (
        <circle key={i} cx={f.x} cy={f.y} r={f.s} fill="#ffe77a" opacity=".85" />
      ))}
    </>
  );
}

function Meer({ u }: { u: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${u}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fd6ff" />
          <stop offset=".35" stopColor="#1f9be6" />
          <stop offset=".7" stopColor="#0b5fae" />
          <stop offset="1" stopColor="#073a78" />
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill={`url(#${u}s)`} />
      <g fill="#fff" opacity=".09">
        <path d="M300 0h120L260 1000H80Z" />
        <path d="M720 0h90L770 1000H570Z" />
        <path d="M1100 0h140l120 1000h-200Z" />
      </g>
      {BUBBLES.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.s} fill="#fff" fillOpacity=".08" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
      ))}
      <g transform="translate(1150 380)">
        <ellipse rx="46" ry="26" fill="#ffb84d" />
        <path d="m40 0 34-22v44Z" fill="#ffb84d" />
        <circle cx="-24" cy="-6" r="5" fill="#23263b" />
      </g>
      <g transform="translate(430 560) scale(-.8 .8)">
        <ellipse rx="46" ry="26" fill="#ff7aa8" />
        <path d="m40 0 34-22v44Z" fill="#ff7aa8" />
        <circle cx="-24" cy="-6" r="5" fill="#23263b" />
      </g>
      <g fill="none" stroke="#1fc48d" strokeWidth="22" strokeLinecap="round">
        <path d="M180 1000c-30-90 40-150 0-240s30-150 10-200" />
        <path d="M260 1000c30-80-30-130 10-210" />
        <path d="M1380 1000c-30-90 40-150 0-240s30-120 10-170" />
        <path d="M1460 1000c25-70-25-110 5-180" />
      </g>
      <path d="M0 940c220-30 500 10 800-10s560-30 800-5V1000H0Z" fill="#f0cf86" />
    </>
  );
}

function Weltall({ u }: { u: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${u}s`} cx=".3" cy=".25" r=".9">
          <stop offset="0" stopColor="#3b2a86" />
          <stop offset=".55" stopColor="#17113f" />
          <stop offset="1" stopColor="#0a0822" />
        </radialGradient>
        <radialGradient id={`${u}p`} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#ffd27a" />
          <stop offset=".6" stopColor="#ff8a3d" />
          <stop offset="1" stopColor="#d9501a" />
        </radialGradient>
        <radialGradient id={`${u}q`} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#7fe0ff" />
          <stop offset="1" stopColor="#2f6bff" />
        </radialGradient>
        <linearGradient id={`${u}t`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill={`url(#${u}s)`} />
      {SPACE_STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff" opacity={s.o} />
      ))}
      <path d="M250 150 500 235" stroke={`url(#${u}t)`} strokeWidth="5" strokeLinecap="round" />
      <g transform="translate(1180 330) rotate(-16)">
        <ellipse rx="270" ry="62" fill="none" stroke="#ffd9a0" strokeWidth="18" opacity=".45" />
        <circle r="150" fill={`url(#${u}p)`} transform="rotate(16)" />
        <path d="M-270 0a270 62 0 0 0 540 0" fill="none" stroke="#ffd9a0" strokeWidth="18" opacity=".9" />
      </g>
      <circle cx="360" cy="720" r="70" fill={`url(#${u}q)`} />
      <ellipse cx="340" cy="700" rx="16" ry="10" fill="#fff" opacity=".25" />
      <ellipse cx="385" cy="745" rx="10" ry="7" fill="#fff" opacity=".2" />
      <circle cx="505" cy="615" r="20" fill="#c9c3ff" />
    </>
  );
}

function Berge({ u }: { u: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${u}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff7d8c" />
          <stop offset=".45" stopColor="#ffa27a" />
          <stop offset=".75" stopColor="#ffd29a" />
          <stop offset="1" stopColor="#ffe8c2" />
        </linearGradient>
        <radialGradient id={`${u}g`}>
          <stop offset="0" stopColor="#fff6d6" stopOpacity=".9" />
          <stop offset="1" stopColor="#fff6d6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="1000" fill={`url(#${u}s)`} />
      <circle cx="800" cy="640" r="280" fill={`url(#${u}g)`} />
      <circle cx="800" cy="640" r="150" fill="#fff3c9" />
      <path d="M0 700 180 520l150 120 190-210 180 190 180-150 180 170 190-220 170 180 180-100V1000H0Z" fill="#c77fb0" />
      <path d="m520 430 40 48-20-8-20 16-20-18-18 8ZM1250 420l40 48-20-8-20 16-20-18-18 8Z" fill="#fff" opacity=".85" />
      <path d="M0 800 220 610l200 150 220-200 220 220 220-180 220 190 300-170V1000H0Z" fill="#8f5ea8" />
      <path d="M0 900c200-50 400-10 600-30s500-60 1000-10V1000H0Z" fill="#5a3f86" />
      <g fill="none" stroke="#5a3f86" strokeWidth="5" strokeLinecap="round">
        <path d="M300 260q15-14 30 0 15-14 30 0" />
        <path d="M380 220q11-10 22 0 11-10 22 0" />
        <path d="M1180 280q13-12 26 0 13-12 26 0" />
      </g>
    </>
  );
}

function Bonbon({ u }: { u: string }) {
  const blobs = [
    { x: 250, y: 200, r: 520, c: '#ff8cc6' },
    { x: 1350, y: 180, r: 560, c: '#a98bff' },
    { x: 1200, y: 880, r: 600, c: '#66ccff' },
    { x: 300, y: 900, r: 520, c: '#ffd66b' },
    { x: 820, y: 520, r: 420, c: '#7ee8d0' },
  ];
  return (
    <>
      <defs>
        {blobs.map((b, i) => (
          <radialGradient key={i} id={`${u}b${i}`}>
            <stop offset="0" stopColor={b.c} stopOpacity=".95" />
            <stop offset="1" stopColor={b.c} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <rect width="1600" height="1000" fill="#fff1f7" />
      {blobs.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={`url(#${u}b${i})`} />
      ))}
      <g fill="#fff" opacity=".9">
        <path d="M520 300l10 26 26 10-26 10-10 26-10-26-26-10 26-10Z" />
        <path d="M1120 640l7 18 18 7-18 7-7 18-7-18-18-7 18-7Z" />
        <path d="M1380 380l6 15 15 6-15 6-6 15-6-15-15-6 15-6Z" />
      </g>
    </>
  );
}

function TechyTheme({id,u}:{id:'dinos'|'galaxia'|'bosque';u:string}) {
  const space=id==='galaxia';
  const icons: [EmojiName,number,number,number][] = space ? [['ringed-planet',1100,190,240],['rocket',250,250,210],['crescent-moon',850,530,140],['glowing-star',1300,700,130]] : id==='dinos' ? [['t-rex',1000,620,280],['sauropod',240,565,300],['seedling',650,760,110],['sun-behind-small-cloud',1250,65,180]] : [['bear',250,650,200],['rabbit-face',1100,680,160],['butterfly',1020,300,150],['sunflower',680,750,140],['tulip',450,785,90]];
  return <><defs><linearGradient id={`${u}techy`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={space?'#222057':id==='dinos'?'#82cce7':'#a6deef'}/><stop offset="1" stopColor={space?'#6a46a4':'#f8f4ce'}/></linearGradient></defs><rect width="1600" height="1000" fill={`url(#${u}techy)`}/>{space?SPACE_STARS.map((s,i)=><circle key={i} cx={s.x} cy={s.y} r={s.s*1.5} fill="#fff" opacity={s.o}/>):<><path d="M0 740Q380 400 800 760T1600 660V1000H0Z" fill={id==='dinos'?'#8ac39e':'#75bd91'}/><path d="M0 850Q450 680 850 835T1600 770V1000H0Z" fill="#4ba66e"/>{[80,470,1350,1500].map((x,i)=><g key={x} transform={`translate(${x} ${530+(i%2)*30})`}><rect x="-20" y="0" width="40" height="270" rx="16" fill="#926b51"/><circle cx="0" cy="-35" r="115" fill="#3b9a68"/><circle cx="-65" cy="15" r="78" fill="#69b875"/><circle cx="55" cy="10" r="85" fill="#56ad73"/></g>)}</>}{icons.map(([icon,x,y,size])=><image key={icon} href={emojiUrl(icon)} x={x} y={y} width={size} height={size}/>)}</>;
}


const NEW_THEMES = ['granja','ocemar','nubes','ciudad','dulceria','teclab','jardin','luna'] as const;
type NewThemeId = typeof NEW_THEMES[number];
function isNewTheme(id: WallpaperId): id is NewThemeId { return (NEW_THEMES as readonly string[]).includes(id); }
const SCENES: Record<NewThemeId, { sky: string; bottom: string; ground?: string; icons: [EmojiName, number, number, number][] }> = {
  granja: {sky:'#91d9ff',bottom:'#fff0b6',ground:'#8ccc7d',icons:[['tractor',1000,650,300],['house-with-garden',180,530,260],['duck',720,790,120],['sunflower',1320,790,100],['sun-behind-small-cloud',1200,100,170]]},
  ocemar: {sky:'#8ce8f2',bottom:'#2377b5',icons:[['tropical-fish',220,350,190],['dolphin',960,200,260],['turtle',650,630,200],['octopus',1120,700,180],['coral',130,785,200],['spiral-shell',1410,830,120]]},
  nubes: {sky:'#8ecaff',bottom:'#f1d5f8',icons:[['cloud',140,170,320],['cloud',1000,240,360],['rainbow',470,470,340],['glowing-star',1250,680,135],['crescent-moon',750,80,130]]},
  ciudad: {sky:'#92daf5',bottom:'#fff4cf',ground:'#b3dba0',icons:[['house',180,510,250],['office-building',570,380,280],['school',1030,500,290],['kite',1200,130,130],['sun-behind-small-cloud',130,110,160]]},
  dulceria: {sky:'#ffd4ed',bottom:'#fff2c7',ground:'#dec9ff',icons:[['cupcake',170,600,250],['soft-ice-cream',1130,500,280],['lollipop',770,570,200],['doughnut',410,760,180],['sparkles',1350,150,120],['strawberry',350,190,140]]},
  teclab: {sky:'#172e63',bottom:'#4776a9',icons:[['desktop-computer',180,380,310],['keyboard',660,760,280],['robot',1100,420,300],['high-voltage',780,150,150],['gear',1300,180,120],['joystick',400,110,120]]},
  jardin: {sky:'#b7e8f6',bottom:'#fff3df',ground:'#8dd5a8',icons:[['butterfly',290,220,210],['butterfly',1120,280,170],['sunflower',180,690,200],['tulip',700,740,170],['hibiscus',1150,690,210],['honeybee',800,310,110]]},
  luna: {sky:'#17254e',bottom:'#5752a1',ground:'#c2c7e4',icons:[['ringed-planet',1100,110,270],['rocket',230,300,230],['crescent-moon',740,130,160],['robot',1120,690,180],['glowing-star',350,95,95]]},
};
function NewTheme({id,u}:{id:NewThemeId;u:string}) {
  const s=SCENES[id], dark=id==='teclab'||id==='luna';
  return <><defs><linearGradient id={`${u}new`} x2="0" y2="1"><stop stopColor={s.sky}/><stop offset="1" stopColor={s.bottom}/></linearGradient></defs>
    <rect width="1600" height="1000" fill={`url(#${u}new)`}/>
    {dark&&SPACE_STARS.map((a,i)=><circle key={i} cx={a.x} cy={a.y} r={a.s*1.5} fill="#fff" opacity={a.o}/>)}
    {id==='teclab'&&<g opacity=".18" stroke="#c6fbff" strokeWidth="3" fill="none">{Array.from({length:15},(_,i)=><path key={i} d={`M${i*130-80} 0v${170+(i%4)*90}h90v${280+(i%3)*120}h-60v300`}/>)}</g>}
    {id==='ocemar'&&BUBBLES.map((b,i)=><circle key={i} cx={b.x} cy={b.y} r={b.s} fill="none" stroke="#fff" strokeWidth="3" opacity=".42"/>)}
    {s.ground&&<><path d="M0 730Q360 600 800 730T1600 680V1000H0Z" fill={s.ground}/><path d="M0 870Q400 750 900 860T1600 810V1000H0Z" fill={s.ground} stroke="#fff" strokeOpacity=".3" strokeWidth="10"/></>}
    {id==='luna'&&[160,520,950,1440].map((x,i)=><ellipse key={x} cx={x} cy={850+i%2*75} rx={65+i*8} ry={22} fill="#8f96bf" opacity=".55"/>)}
    {s.icons.map(([e,x,y,z],i)=><image key={`${e}-${i}`} href={emojiUrl(e)} x={x} y={y} width={z} height={z}/>)}
  </>;
}

const PRIZE_THEMES=['cubos','pop','futbol','castillo','carrera'] as const;
type PrizeThemeId=typeof PRIZE_THEMES[number];
function isPrizeTheme(id:WallpaperId):id is PrizeThemeId{return (PRIZE_THEMES as readonly string[]).includes(id);}
function PrizeTheme({id,u}:{id:PrizeThemeId;u:string}){
 const palettes:Record<PrizeThemeId,[string,string]>={cubos:['#a1e5fb','#e9f7bd'],pop:['#30275e','#cb77ce'],futbol:['#b8e5ff','#fef4d6'],castillo:['#f5d4ff','#fff1c6'],carrera:['#99dff6','#f8d9b7']};
 const [a,b]=palettes[id];return <><defs><linearGradient id={`${u}prize`} x2="0" y2="1"><stop stopColor={a}/><stop offset="1" stopColor={b}/></linearGradient></defs><rect width="1600" height="1000" fill={`url(#${u}prize)`}/>
 {id==='cubos'&&<><rect y="750" width="1600" height="250" fill="#70bd75"/>{[0,1,2,3,4,5,6,7].map((n)=><g key={n} transform={`translate(${n*225-30} ${640-(n%3)*85})`}><rect width="160" height="140" rx="8" fill="#bc916e"/><path d="M0 0h160v42H0Z" fill="#72cb83"/><path d="M160 0l45-30v140l-45 30Z" fill="#84975b"/><path d="M0 0l45-30h160l-45 30Z" fill="#aff0a2"/><rect x="28" y="65" width="24" height="25" fill="#e1bc8d"/><rect x="85" y="96" width="33" height="20" fill="#96714d"/></g>)}<image href={emojiUrl('gem-stone')} x="1040" y="340" width="160" height="160"/><image href={emojiUrl('seedling')} x="270" y="390" width="170" height="170"/></>}
 {id==='pop'&&<><g opacity=".18" fill="#e4b5ff"><path d="M130 0h140l480 800H0Z"/><path d="M1250 0h140l210 800H700Z"/></g>{SPACE_STARS.slice(0,90).map((s,i)=><circle key={i} cx={s.x} cy={s.y*.7} r={s.s*1.8} fill="#fff" opacity={s.o}/>)}<ellipse cx="800" cy="820" rx="630" ry="125" fill="#574582"/><ellipse cx="800" cy="790" rx="550" ry="95" fill="#f1a8dc"/><image href={emojiUrl('musical-notes')} x="620" y="275" width="360" height="360"/><image href={emojiUrl('glowing-star')} x="260" y="420" width="160" height="160"/><image href={emojiUrl('sparkles')} x="1200" y="210" width="160" height="160"/></>}
 {id==='futbol'&&<><rect y="360" width="1600" height="235" fill="#8195cf"/>{Array.from({length:32},(_,i)=><circle key={i} cx={i*55} cy={430+(i%3)*40} r="18" fill={['#f8bb66','#ffe9af','#a3dded','#f9b2ca'][i%4]}/>)}<rect y="580" width="1600" height="420" fill="#67c47f"/>{[0,1,2,3,4,5].map(i=><rect key={i} x={i*300} y="580" width="150" height="420" fill="#94df95"/>)}<g stroke="#fff" strokeWidth="10" fill="none"><rect x="140" y="620" width="1320" height="340" rx="4"/><path d="M800 620v340"/><ellipse cx="800" cy="790" rx="130" ry="82"/></g><image href={emojiUrl('soccer-ball')} x="710" y="670" width="180" height="180"/><image href={emojiUrl('trophy')} x="1250" y="160" width="180" height="180"/></>}
 {id==='castillo'&&<><path d="M0 780Q450 540 820 760T1600 690V1000H0Z" fill="#b1dcb9"/><g stroke="#d59ac9" strokeWidth="8" fill="#fff1f8"><rect x="490" y="480" width="620" height="355" rx="20"/><rect x="420" y="400" width="170" height="435" rx="15"/><rect x="1010" y="400" width="170" height="435" rx="15"/><rect x="695" y="300" width="210" height="535" rx="15"/><path d="M395 410l110-170 110 170ZM985 410l110-170 110 170ZM665 310l135-210 135 210Z" fill="#bb90e0"/><path d="M750 835v-115a50 50 0 0 1 100 0v115" fill="#bd95da"/></g><image href={emojiUrl('crown')} x="1150" y="120" width="150" height="150"/><image href={emojiUrl('sparkles')} x="220" y="220" width="200" height="200"/></>}
 {id==='carrera'&&<><path d="M0 720Q400 580 800 700T1600 620V1000H0Z" fill="#90d39e"/><rect y="720" width="1600" height="250" rx="30" fill="#6e7e99"/><path d="M0 845h1600" stroke="#fff" strokeWidth="12" strokeDasharray="55 38"/>{[0,1,2].map(i=><g key={i} transform={`translate(${160+i*500} ${690+i%2*100})`}><rect x="0" y="55" width="260" height="110" rx="40" fill={['#ff809f','#68bbe9','#f5be61'][i]}/><path d="M45 60l60-65h92l48 65Z" fill="#ecf7ff" stroke="#5078a4" strokeWidth="8"/><circle cx="55" cy="160" r="34" fill="#334761"/><circle cx="210" cy="160" r="34" fill="#334761"/><circle cx="55" cy="160" r="14" fill="#dfe7ff"/><circle cx="210" cy="160" r="14" fill="#dfe7ff"/></g>)}<image href={emojiUrl('trophy')} x="1210" y="200" width="180" height="180"/></>}
 </>;
}
