/*
 * Programming acceptance checks against the Vite development server.
 * npm run dev -- --host 127.0.0.1
 * CHROME_PATH=/path/to/chrome node tests/e2e/programacion-024.mjs
 * Requires a Chromium executable; never downloads one or changes dependencies.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const base = process.env.TECHY_URL ?? 'http://127.0.0.1:5173';
const out = path.resolve('test-results/programacion-024');
fs.mkdirSync(out, { recursive: true });
const candidates = [process.env.CHROME_PATH, '/usr/lib/chromium/chromium', '/usr/bin/google-chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', chromium.executablePath()].filter(Boolean);
const executablePath = candidates.find(file => fs.existsSync(file));
if (!executablePath) throw new Error('No Chromium executable. Set CHROME_PATH to a real Chrome/Chromium binary.');
const browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.setDefaultTimeout(12000);

async function profile() {
  return await page.evaluate(() => JSON.parse(localStorage.getItem('computerfuchs.save')).profiles[0]);
}
async function boot() {
  await page.goto(base);
  await page.evaluate(async () => {
    const { createProfile } = await import('/src/core/profile.ts');
    const p = createProfile({ name: 'Prueba código', avatar: 'techy', age: 5 }, 'code-e2e', new Date().toISOString());
    p.allOpen = true; p.features = []; p.bytesEarned = 3000; p.seen = ['welcome'];
    p.settings.sound = false; p.settings.voice = false;
    localStorage.setItem('computerfuchs.save', JSON.stringify({ format: 'computerfuchs', version: 1, profiles: [p], lastProfileId: p.id }));
  });
  await page.reload();
  await page.locator('.power-btn').click();
  await page.locator('.profile-card').first().click();
  await page.locator('.desk-icon[data-app="programacion"]').click();
  await page.locator('.practice-hub').waitFor();
}
const add = async label => page.getByRole('button', { name: `Añadir ${label}`, exact: true }).click();
async function addSequence(labels) { for (const label of labels) await add(label); }
async function startMap() {
  await page.getByRole('button', { name: 'Iniciar', exact: true }).click();
  await page.locator('.code-feedback.is-success').waitFor();
}
async function nextMap() { await page.getByRole('button', { name: 'Siguiente mapa', exact: true }).click(); }
async function saveResult(id) {
  await page.getByRole('button', { name: 'Guardar mis estrellas', exact: true }).click();
  await page.locator('.practice-result').waitFor();
  await page.waitForFunction(id => JSON.parse(localStorage.getItem('computerfuchs.save')).profiles[0].progress.programacion?.[id]?.stars === 3, id);
  assert.equal((await profile()).progress.programacion[id].plays, 1);
  await page.getByRole('button', { name: 'Elegir otro reto', exact: true }).click();
}
async function selectGame(id) { await page.locator(`.techy-tile[data-game="${id}"]`).click(); }
async function noOverflow() {
  assert.equal(await page.locator('.code-game').evaluate(element => element.scrollWidth <= element.clientWidth + 2), true, 'Programming content must fit its container');
}

try {
  await boot();
  await selectGame('flechas');
  await page.screenshot({ path: path.join(out, 'desktop-map.png') });
  await noOverflow();
  // A palette block can really be dragged; stop cancels the pending execution.
  await page.getByRole('button', { name: 'Añadir Derecha', exact: true }).dragTo(page.locator('.code-program'));
  assert.equal(await page.locator('.code-block').count(), 1);
  await page.getByRole('button', { name: 'Iniciar', exact: true }).click();
  await page.getByRole('button', { name: 'Detener', exact: true }).click();
  const stopped = await page.locator('.code-stage').getAttribute('aria-label');
  await page.waitForTimeout(800);
  assert.equal(await page.locator('.code-stage').getAttribute('aria-label'), stopped);
  await add('Derecha'); await startMap(); await nextMap();
  await addSequence(['Arriba', 'Arriba', 'Arriba']); await startMap(); await nextMap();
  await addSequence(['Derecha', 'Derecha', 'Arriba', 'Arriba']); await startMap(); await saveResult('flechas');

  await selectGame('caminos');
  await addSequence(['Arriba', 'Derecha', 'Derecha', 'Derecha', 'Abajo']); await startMap(); await nextMap();
  await addSequence(['Arriba', 'Derecha', 'Derecha', 'Derecha', 'Derecha', 'Abajo']); await startMap(); await nextMap();
  await addSequence(['Derecha', 'Derecha', 'Derecha', 'Arriba', 'Arriba', 'Arriba', 'Derecha']); await startMap(); await saveResult('caminos');

  await selectGame('repetir');
  // A non-goal run must never say "¡Llegaste!" simply because a repeat is missing.
  await add('Derecha');
  await page.getByRole('button', { name: 'Iniciar', exact: true }).click();
  await page.getByRole('button', { name: 'Iniciar', exact: true }).waitFor({ state: 'visible' });
  await page.waitForFunction(() => document.querySelector('.code-feedback')?.textContent.includes('Usa un bloque Repetir'));
  assert.equal((await page.locator('.code-feedback').innerText()).includes('¡Llegaste!'), false);
  await page.getByRole('button', { name: 'Quitar bloque 1', exact: true }).click();
  await add('Repetir');
  await page.getByRole('button', { name: '3 veces', exact: true }).click();
  await startMap(); await nextMap();
  await add('Repetir');
  await page.getByRole('button', { name: 'Añadir Arriba dentro de Repetir', exact: true }).click();
  await page.getByRole('button', { name: 'Añadir Arriba dentro de Repetir', exact: true }).click();
  await page.getByRole('button', { name: 'Quitar Derecha del grupo', exact: true }).click();
  await startMap(); await nextMap();
  await add('Repetir');
  await page.getByRole('button', { name: '3 veces', exact: true }).click();
  await page.getByRole('button', { name: 'Añadir Arriba dentro de Repetir', exact: true }).click();
  await startMap(); await saveResult('repetir');

  await selectGame('depurar');
  await page.getByRole('button', { name: 'Editar bloque 2: Abajo', exact: true }).click();
  await page.getByRole('button', { name: 'Cambiar por Arriba', exact: true }).click();
  await startMap(); await nextMap();
  await page.locator('.code-block').nth(1).dragTo(page.locator('.code-block').nth(0));
  assert.match(await page.locator('.code-block').first().innerText(), /Derecha/);
  await startMap(); await nextMap();
  // Use the accessible reorder controls, too.
  await page.getByRole('button', { name: 'Mover bloque 3 antes', exact: true }).click();
  await page.getByRole('button', { name: 'Mover bloque 2 antes', exact: true }).click();
  await page.getByRole('button', { name: 'Mover bloque 4 antes', exact: true }).click();
  await page.getByRole('button', { name: 'Mover bloque 3 antes', exact: true }).click();
  await page.getByRole('button', { name: 'Mover bloque 2 antes', exact: true }).click();
  await startMap(); await saveResult('depurar');

  const earned = (await profile()).bytes;
  assert.equal(earned, 4 * 112, 'All four challenges should award the initial three-star reward once');
  await selectGame('taller');
  await add('Cambiar color');
  await page.getByRole('button', { name: 'Iniciar', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('.code-feedback')?.textContent.includes('Tu programa terminó'));
  assert.equal((await profile()).bytes, earned, 'The creative workshop never awards Bytes');
  assert.equal((await profile()).progress.programacion.taller, undefined);
  await page.setViewportSize({ width: 520, height: 760 });
  await page.waitForTimeout(250);
  await noOverflow();
  const layout = await page.locator('.code-workspace').evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length);
  assert.equal(layout, 1, 'Compact windows stack the stage and editor');
  await page.screenshot({ path: path.join(out, 'compact-workshop.png'), fullPage: true });
  await page.getByRole('button', { name: 'Juegos', exact: true }).click();
  await selectGame('flechas');
  await addSequence(['Derecha', 'Derecha', 'Abajo', 'Izquierda']);
  await page.getByRole('button', { name: 'Iniciar', exact: true }).click();
  await page.getByRole('button', { name: 'Juegos', exact: true }).click();
  await page.waitForTimeout(2600);
  assert.equal((await profile()).bytes, earned, 'Leaving a running activity cancels it without rewarding completion');
  assert.deepEqual(errors, [], 'No browser runtime exceptions');
  console.log('PASS programming E2E: 12 maps, real drag/reorder, repeat groups, stop/unmount cancellation, stars/Bytes, free workshop, 1024px and 520px.');
} catch (error) {
  await page.screenshot({ path: path.join(out, 'failure.png'), fullPage: true });
  throw error;
} finally {
  await browser.close();
}
