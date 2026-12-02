import { useRef, useState, type MouseEvent, type PointerEvent, type ReactNode, type SVGProps } from 'react';
import { useTimeouts } from '../../core/hooks';
import { defaultRng, pick } from '../../core/random';
import { sfx } from '../../core/sound';
import { Icon } from '../../os/Icon';
import { FloatingMenu } from '../../os/FloatingMenu';
import type { LevelProps, Tier } from '../shared/levelTypes';
import { LevelHint } from '../shared/LevelUi';
import { useHint } from '../shared/useHint';
import './color-menu.css';

type ColorId = 'rot' | 'orange' | 'gelb' | 'gruen' | 'blau' | 'lila' | 'rosa' | 'braun' | 'blanco';
type PartId = 'sonne' | 'dach' | 'haus' | 'tuer' | 'baum' | 'blume' | 'fenster' | 'nube' | 'cerca';

const PALETTE: { id: ColorId; name: string; c: string }[] = [
  { id: 'rot', name: 'Rojo', c: '#ff4d5e' },
  { id: 'orange', name: 'Naranja', c: '#ff8a3d' },
  { id: 'gelb', name: 'Amarillo', c: '#ffd23f' },
  { id: 'gruen', name: 'Verde', c: '#3cc46b' },
  { id: 'blau', name: 'Azul', c: '#3aa3ff' },
  { id: 'lila', name: 'Lila', c: '#9b7bff' },
  { id: 'rosa', name: 'Rosa', c: '#ff8fc8' },
  { id: 'braun', name: 'Café', c: '#a8683a' },
  { id: 'blanco', name: 'Blanco', c: '#ffffff' },
];

const colorOf = (id: ColorId) => PALETTE.find((p) => p.id === id)?.c ?? '#fff';

const PART_NAMES: Record<PartId, string> = {
  sonne: 'el sol',
  dach: 'el techo',
  haus: 'la casa',
  tuer: 'la puerta',
  baum: 'el árbol',
  blume: 'la flor',
  fenster: 'la ventana', nube: 'la nube', cerca: 'la cerca',
};

/** Sinnvolle Farben für die Vorlage – eine grüne Sonne wäre gemein. */
const TEMPLATE_CHOICES: Record<PartId, ColorId[]> = {
  sonne: ['gelb', 'orange'],
  dach: ['rot', 'braun', 'blau', 'lila'],
  haus: ['blau', 'gelb', 'rosa', 'orange', 'lila', 'gruen'],
  tuer: ['braun', 'rot', 'gruen', 'blau'],
  baum: ['gruen'],
  blume: ['rosa', 'lila', 'rot', 'gelb', 'blau'],
  fenster: ['blau', 'gelb'], nube: ['blanco','rosa'], cerca: ['blanco','braun','lila'],
};

const PARTS_BY_TIER: Record<Tier, PartId[]> = {
  1: ['sonne', 'dach', 'haus', 'baum'],
  2: ['sonne', 'dach', 'haus', 'tuer', 'baum', 'blume'],
  3: ['sonne', 'dach', 'haus', 'tuer', 'fenster', 'baum', 'blume'],
  4: ['sonne','dach','haus','tuer','baum','blume'],
  5: ['sonne','dach','haus','tuer','fenster','baum','blume','nube'],
  6: ['sonne','dach','haus','tuer','fenster','baum','blume','nube','cerca'],
};

const BLANK = '#eef0f6';

/** Teile, die auf dieser Stufe nicht ausgemalt werden, sind schon bunt. */
const FIXED: Record<PartId, string> = {
  sonne: '#ffd23f',
  dach: '#ff4d5e',
  haus: '#ffe3b3',
  tuer: '#a8683a',
  baum: '#3cc46b',
  blume: '#ff8fc8',
  fenster: '#bfe3ff', nube: '#ffffff', cerca: '#fff5dc',
};

function makeTemplate(parts: PartId[]): Partial<Record<PartId, ColorId>> {
  const t: Partial<Record<PartId, ColorId>> = {};
  for (const part of parts) {
    let choices = TEMPLATE_CHOICES[part];
    // Tür und Fenster sollen sich vom Haus abheben.
    if ((part === 'tuer' || part === 'fenster') && t.haus) choices = choices.filter((c) => c !== t.haus);
    t[part] = pick(defaultRng, choices);
  }
  return t;
}

interface Menu {
  part: PartId;
  x: number;
  y: number;
  sub: boolean;
}

/** Level 6: Rechtsklick. Ein Kontextmenü färbt das Bild ein. */
export function Farbenzauber({ tier, onDone, onMistake }: LevelProps) {
  const parts = PARTS_BY_TIER[tier];
  const field = useRef<HTMLDivElement>(null);
  const [template] = useState(() => makeTemplate(parts));
  const [colors, setColors] = useState<Partial<Record<PartId, ColorId>>>({});
  const [menu, setMenu] = useState<Menu | null>(null);
  const [splash, setSplash] = useState<PartId | null>(null);
  const finished = useRef(false);
  const later = useTimeouts();
  const [hint, showHint] = useHint(2600);
  const withTemplate = tier > 1;

  const openMenu = (part: PartId, e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (finished.current) return;
    sfx.tap();
    setMenu({
      part,
      x: e.clientX,
      y: e.clientY,
      sub: false,
    });
  };

  const leftClick = (e: PointerEvent) => {
    if (finished.current || e.button !== 0) return;
    e.stopPropagation();
    setMenu(null);
    onMistake?.();
    showHint('Ese fue el botón izquierdo. ¡Usa el derecho!');
  };

  const paint = (part: PartId, color: ColorId | null) => {
    if (finished.current) return;
    setMenu(null);
    const next = { ...colors };
    if (color) next[part] = color;
    else delete next[part];
    setColors(next);
    if (!color) return;
    sfx.paint();
    setSplash(part);
    later(() => setSplash((s) => (s === part ? null : s)), 450);
    const done = withTemplate
      ? parts.every((p) => next[p] === template[p])
      : parts.every((p) => next[p] !== undefined);
    if (done && !finished.current) {
      finished.current = true;
      sfx.success();
      later(onDone, 1200);
    } else if (withTemplate && next[part] !== template[part]) {
      onMistake?.();
      showHint('Mira el modelo. ¿De qué color es?');
    }
  };

  const fill = (part: PartId) => {
    const c = colors[part];
    return c ? colorOf(c) : BLANK;
  };

  const partProps = (part: PartId): SVGProps<SVGGElement> => ({
    className: [
      'paint-part',
      parts.includes(part) ? 'is-paintable' : '',
      splash === part ? 'is-splash' : '',
      menu?.part === part ? 'is-menu' : '',
    ]
      .filter(Boolean)
      .join(' '),
    onContextMenu: parts.includes(part) ? (e: MouseEvent) => openMenu(part, e) : undefined,
    onPointerDown: parts.includes(part) ? leftClick : undefined,
  });

  return (
    <div ref={field} className="paint-field" onPointerDown={() => setMenu(null)}>
      <Scene variant={tier >= 4 ? 1 : 0} fill={fill} partProps={partProps} parts={parts} />

      {withTemplate && (
        <figure className="paint-template" aria-label="Modelo">
          <Scene variant={tier >= 4 ? 1 : 0} fill={(p) => (template[p] ? colorOf(template[p]!) : BLANK)} parts={parts} />
          <figcaption>Modelo</figcaption>
        </figure>
      )}

      {menu && (
        <FloatingMenu className="paint-menu" x={menu.x} y={menu.y} boundary={field}
          contentKey={`${tier}:${menu.part}:${menu.sub}`} onClose={() => setMenu(null)}>
          {tier < 3 ? (
            <>
              <div className="paint-menu-title">Color para {PART_NAMES[menu.part]}</div>
              <div className="paint-swatches">
                {PALETTE.map((p) => (
                  <button key={p.id} type="button" className="paint-swatch" onClick={() => paint(menu.part, p.id)} role="menuitem">
                    <span style={{ background: p.c }} />
                    {p.name}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="paint-menu-row">
              <div className="paint-menu-col">
                <button
                  type="button"
                  className={menu.sub ? 'ctx-item is-open' : 'ctx-item'}
                  role="menuitem"
                  aria-haspopup="menu"
                  aria-expanded={menu.sub}
                  onPointerEnter={() => setMenu({ ...menu, sub: true })}
                  onClick={() => setMenu({ ...menu, sub: true })}
                >
                  <span className="paint-dot" style={{ background: 'conic-gradient(#ff4d5e, #ffd23f, #3cc46b, #3aa3ff, #9b7bff, #ff4d5e)' }} />
                  Color
                  <Icon name="next" size={18} className="ctx-arrow" />
                </button>
                <button type="button" className="ctx-item" role="menuitem" onClick={() => paint(menu.part, null)} onPointerEnter={() => setMenu({ ...menu, sub: false })}>
                  <span className="paint-dot" style={{ background: BLANK }} />
                  Quitar color
                </button>
                <button type="button" className="ctx-item" role="menuitem" onClick={() => setMenu(null)} onPointerEnter={() => setMenu({ ...menu, sub: false })}>
                  <Icon name="close" size={22} />
                  Cancelar
                </button>
              </div>
              {menu.sub && (
                <div className="paint-menu-col paint-submenu" role="menu">
                  {PALETTE.map((p) => (
                    <button key={p.id} type="button" className="ctx-item" role="menuitem" onClick={() => paint(menu.part, p.id)}>
                      <span className="paint-dot" style={{ background: p.c }} />
                      {p.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </FloatingMenu>
      )}
      <LevelHint text={hint} />
    </div>
  );
}

interface SceneProps {
  variant?: number;
  fill: (part: PartId) => string;
  parts: PartId[];
  partProps?: (part: PartId) => SVGProps<SVGGElement>;
}

/** Ein Haus mit Garten zum Ausmalen. */
function Scene({ fill, parts, partProps, variant = 0 }: SceneProps) {
  const has = (p: PartId) => parts.includes(p);
  const color = (p: PartId) => (has(p) ? fill(p) : FIXED[p]);
  const g = (part: PartId, children: ReactNode) => (
    <g {...(has(part) ? partProps?.(part) : undefined)} fill={color(part)}>
      {children}
    </g>
  );
  return (
    <svg className="paint-scene" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <rect width="800" height="500" fill={variant ? "#f4e9ff" : "#d9f0ff"} />
      <g transform={variant ? "translate(800 0) scale(-1 1)" : undefined}>
      {g('nube',<>
        <ellipse cx="160" cy="90" rx="70" ry="28" />
        <ellipse cx="200" cy="72" rx="44" ry="30" />
        <ellipse cx="470" cy="70" rx="56" ry="22" />
      </>)}
      <rect y="425" width="800" height="75" fill="#7ed37f" />
      <g stroke="#5d6380" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        {g(
          'sonne',
          <>
            <circle cx="680" cy="100" r="52" />
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i * Math.PI) / 4;
              return (
                <path
                  key={i}
                  d={`M${680 + Math.cos(a) * 66} ${100 + Math.sin(a) * 66}L${680 + Math.cos(a) * 92} ${100 + Math.sin(a) * 92}`}
                  strokeWidth="14"
                  stroke={color('sonne')}
                />
              );
            })}
          </>,
        )}
        {g('haus', <rect x="200" y="250" width="240" height="176" rx="6" />)}
        {g('dach', <path d="M176 254 320 138l144 116Z" />)}
        {g('tuer', <rect x="292" y="330" width="58" height="96" rx="8" />)}
        {g('fenster', <rect x="226" y="282" width="52" height="48" rx="6" />)}
        <rect x="364" y="282" width="52" height="48" rx="6" fill="#bfe3ff" />
        <rect x="594" y="330" width="30" height="96" rx="6" fill="#a8683a" />
        {g(
          'baum',
          <>
            <circle cx="609" cy="270" r="74" />
            <circle cx="560" cy="300" r="40" />
            <circle cx="660" cy="300" r="40" />
          </>,
        )}
        <path d="M110 426v-60" stroke="#3a9a4a" strokeWidth="8" fill="none" />
        {g(
          'blume',
          <>
            {Array.from({ length: 6 }, (_, i) => {
              const a = (i * Math.PI) / 3;
              return <circle key={i} cx={110 + Math.cos(a) * 26} cy={350 + Math.sin(a) * 26} r="18" />;
            })}
          </>,
        )}
        <circle cx="110" cy="350" r="14" fill="#ffd23f" />
        {parts.includes('cerca') && g('cerca',<>{[480,515,550,585,620,655,690].map(x=><path key={x} d={`M${x} 465v-38l9-9 9 9v38Z`}/>)}<rect x="478" y="438" width="235" height="12" rx="3"/></>)}
      </g>
      </g>
    </svg>
  );
}
