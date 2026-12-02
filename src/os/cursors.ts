import type { CursorSkinId } from '../core/files';
import type { CursorSize } from '../core/profile';

/*
 * Mauszeiger als SVG: in drei Größen und mehreren Farben. Über klickbaren
 * Dingen wird der Zeiger heller – so sehen Kinder, wo etwas passiert.
 */

export interface CursorSkin {
  id: CursorSkinId;
  name: string;
  /** Füllung und Füllung über Klickbarem; zwei Farben ergeben einen Verlauf */
  fill: [string, string?];
  hover: [string, string?];
  motif?: string;
}

export const CURSOR_SKINS: CursorSkin[] = [
  { id: 'standard', name: 'Blanco', fill: ['#ffffff'], hover: ['#ffb347'] },
  { id: 'orange', name: 'Naranja', fill: ['#ff8a3d', '#ffb366'], hover: ['#ffc533', '#ffe38a'] },
  { id: 'regenbogen', name: 'Arcoíris', fill: ['#ff4d5e', '#2f9bff'], hover: ['#ffc533', '#2fbf62'] },
  { id: 'lila', name: 'Morado galáctico', fill: ['#7b5cff', '#c79bff'], hover: ['#ff8fc8', '#ffd0ea'] },
  { id: 'gruen', name: 'Verde dino', fill: ['#2fbf62', '#8be38f'], hover: ['#b6f25a', '#e6ff9e'] },
  { id: 'celeste', name: 'Cielo azul', fill: ['#32a8f0', '#b6edff'], hover: ['#b6edff', '#ffffff'], motif: 'cloud' },
  { id: 'rosa', name: 'Corazón rosa', fill: ['#ee68a3', '#ffd4e8'], hover: ['#ffd4e8', '#ffffff'], motif: 'heart' },
  { id: 'dorado', name: 'Estrella dorada', fill: ['#f3b51e', '#fff2a0'], hover: ['#fff2a0', '#ffffff'], motif: 'star' },
  { id: 'menta', name: 'Menta', fill: ['#27b8a2', '#c2f8d8'], hover: ['#c2f8d8', '#ffffff'], motif: 'spark' },
  { id: 'rojo', name: 'Cohete rojo', fill: ['#e7515c', '#ffba9c'], hover: ['#ffba9c', '#ffffff'], motif: 'rocket' },
  { id: 'oceano', name: 'Océano', fill: ['#2563b9', '#7bdbf5'], hover: ['#7bdbf5', '#ffffff'], motif: 'bubble' },
  { id: 'noche', name: 'Luna violeta', fill: ['#41358d', '#ac9af1'], hover: ['#ac9af1', '#ffffff'], motif: 'moon' },
  { id: 'techy', name: 'Techy', fill: ['#9be7e3', '#ffffff'], hover: ['#ffffff', '#ffffff'], motif: 'robot' },
];

const SIZES: Record<CursorSize, { px: number; hot: [number, number]; stroke: number }> = {
  normal: { px: 32, hot: [3, 2], stroke: 2 },
  gross: { px: 48, hot: [4, 3], stroke: 1.8 },
  riesig: { px: 72, hot: [6, 5], stroke: 1.6 },
};

const ARROW = 'M3 2.5v21.5l5.6-5.3 3.9 9.2 4.1-1.7-3.9-9h8z';

const MOTIFS: Record<string, string> = {
  star: '<path d="M24 3l2 4 4.5.7-3.2 3.1.8 4.4-4.1-2.1-4 2.1.8-4.4-3.3-3.1 4.5-.7z" fill="#ffd447" stroke="#ad7012" stroke-width=".8"/>',
  heart: '<path d="M24 13C13 6 21 0 24 5c4-5 11 1 0 8Z" fill="#fa73a8" stroke="#a73b65"/>',
  cloud: '<path d="M19 11a4 4 0 0 1 2-7 5 5 0 0 1 9 2q4 5-2 6z" fill="#fff" stroke="#659acf"/>',
  spark: '<path d="M24 1l2.6 6.4L33 10l-6.4 2.6L24 19l-2.6-6.4L15 10l6.4-2.6Z" fill="#b9f3d2" stroke="#257f73"/>',
  rocket: '<path d="M22 13Q17 7 29 2q1 11-5 13Z" fill="#ff7a8d" stroke="#9e3449"/><circle cx="25" cy="8" r="2" fill="#b3e9ff"/><path d="M21 14l-3 5 5-3" fill="#ffd04b"/>',
  bubble: '<circle cx="25" cy="8" r="6" fill="#a6eaff" fill-opacity=".8" stroke="#3472b4"/><ellipse cx="23" cy="5" rx="1.5" ry="1" fill="white"/>',
  moon: '<path d="M27 2a7 7 0 1 0 3 12 7 7 0 0 1-3-12" fill="#fff1a0" stroke="#8d76ac"/>',
  robot: '<rect x="18" y="4" width="13" height="12" rx="5" fill="#fff" stroke="#304e84"/><rect x="20" y="7" width="9" height="7" rx="3" fill="#203e79"/><circle cx="22.5" cy="10" r="1" fill="#fff"/><circle cx="26.5" cy="10" r="1" fill="#fff"/><path d="M24 4V2" stroke="#304e84"/><circle cx="24" cy="2" r="1.5" fill="#8adccb"/>',
};
function svgUrl(px: number, stroke: number, [a, b]: [string, string?], motif?: string): string {
  const fill = b ? 'url(#g)' : a;
  const defs = b
    ? `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`
    : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 32 32">${defs}<path d="${ARROW}" fill="${fill}" stroke="#23263b" stroke-width="${stroke}" stroke-linejoin="round"/>${motif ? MOTIFS[motif] ?? "" : ""}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** CSS für den Desktop. Leer bei normaler Größe und weißem Zeiger – dann bleibt der des Systems. */
export function cursorCss(size: CursorSize, skinId: CursorSkinId, scope = '.desktop'): string {
  if (size === 'normal' && skinId === 'standard') return '';
  const skin = CURSOR_SKINS.find((s) => s.id === skinId) ?? CURSOR_SKINS[0];
  const s = SIZES[size];
  const hot = `${s.hot[0]} ${s.hot[1]}`;
  const base = `${svgUrl(s.px, s.stroke, skin.fill, skin.motif)} ${hot}, auto`;
  const hover = `${svgUrl(s.px, s.stroke, skin.hover, skin.motif)} ${hot}, pointer`;
  const clickable = `:is(button, a, label, [role='button'], .can-move .win-title)`;
  return [
    // Die Griffe zum Größerziehen behalten ihre Pfeile – die zeigen, in welche Richtung es geht.
    `${scope}, ${scope} *:not(.win-resize) { cursor: ${base} !important; }`,
    `${scope} ${clickable}, ${scope} ${clickable} * { cursor: ${hover} !important; }`,
    `${scope} input, ${scope} textarea { cursor: text !important; }`,
  ].join('\n');
}

/** Vorschau-Bild eines Zeigers, z. B. im App-Laden. */
export function cursorPreview(skinId: CursorSkinId, px = 48): string {
  const skin = CURSOR_SKINS.find((s) => s.id === skinId) ?? CURSOR_SKINS[0];
  return svgUrl(px, 1.8, skin.fill, skin.motif).slice(5, -2);
}
