/* Real pointer/keyboard regression for the four 0.2.4 mouse activities.
 * Start Vite, then: node tests/e2e/page-drag-024.mjs [http://127.0.0.1:5173]
 */
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const base = process.argv[2] ?? 'http://127.0.0.1:5173';
const out = path.resolve('test-results/page-drag');
fs.mkdirSync(out, { recursive: true });
const executablePath = [process.env.CHROME_PATH, '/usr/bin/chromium', '/usr/bin/google-chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(file => file && fs.existsSync(file));
if (!executablePath) throw new Error('Set CHROME_PATH to an installed Chromium-based browser.');
const browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1024, height: 768 } });
const page = await context.newPage();
page.setDefaultTimeout(12000);
const failures = [];
page.on('pageerror', error => failures.push(error.message));
const box = async locator => { const result = await locator.boundingBox(); assert.ok(result); return result; };
async function pointerMove(from, to) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 18 });
  await page.mouse.up();
}
async function waitPassed() { await page.getByText('¡Lo hiciste! Mantener, mover y soltar.', { exact: true }).waitFor(); }
async function nextRound(last = false) {
  await waitPassed();
  const next = page.getByRole('button', { name: last ? 'Ver mis estrellas' : 'Siguiente reto', exact: true });
  if (last) {
    // Two activation attempts in one task must still reward exactly one play.
    await next.evaluate(button => { button.click(); button.click(); });
    await page.getByRole('heading', { name: '¡Lo lograste!' }).waitFor();
  } else await next.click();
}
async function result() {
  return page.evaluate(() => JSON.parse(localStorage.getItem('computerfuchs.save')).profiles[0]);
}
async function menu() { await page.getByRole('button', { name: 'Elegir otro reto', exact: true }).click(); }

try {
  await page.goto(base);
  await page.evaluate(async () => {
    const { createProfile } = await import('/src/core/profile.ts');
    const profile = createProfile({ name: 'Prueba páginas', age: 5, avatar: 'techy' }, 'page-drag-test', new Date().toISOString());
    profile.settings.voice = false;
    profile.settings.sound = false;
    profile.seen = ['welcome'];
    profile.allOpen = true;
    profile.features = ['moveWindows', 'doubleClick', 'rightClick', 'windowControls'];
    profile.bytes = 3000;
    profile.bytesEarned = 3000;
    localStorage.setItem('computerfuchs.save', JSON.stringify({ format: 'computerfuchs', version: 1, profiles: [profile], lastProfileId: profile.id }));
  });
  await page.reload();
  await page.locator('.power-btn').click();
  await page.locator('.profile-card').click();
  await page.locator('.desk-icon[data-app="maus"]').dblclick();
  await page.getByRole('button', { name: 'Más retos de mouse', exact: true }).click();
  await page.locator('.techy-tile').filter({ hasText: 'Ventanas viajeras' }).click();
  await page.locator('.pd-window-field').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(out, '01-window-1024.png') });

  // A stationary click on the title bar is insufficient.
  await page.locator('.pd-titlebar').click();
  assert.equal(await page.getByRole('button', { name: 'Siguiente reto', exact: true }).count(), 0);
  for (let round = 0; round < 3; round++) {
    await page.locator('.pd-window-field').scrollIntoViewIfNeeded();
    const title = await box(page.locator('.pd-titlebar'));
    const current = await box(page.locator('.pd-miniwindow'));
    const target = await box(page.locator('.pd-window-target'));
    const from = { x: title.x + title.width / 2, y: title.y + title.height / 2 };
    await pointerMove(from, { x: from.x + target.x - current.x, y: from.y + target.y - current.y });
    await nextRound(round === 2);
  }
  let save = await result();
  assert.equal(save.progress.maus['practica-ventanas-arrastrar'].plays, 1);
  assert.equal(save.progress.maus['practica-ventanas-arrastrar'].stars, 3);
  assert.equal(save.bytes, 3112);
  await menu();

  await page.locator('.techy-tile').filter({ hasText: 'Encuentra la página' }).click();
  for (let round = 0; round < 4; round++) {
    await page.locator('.pd-scroll-layout').scrollIntoViewIfNeeded();
    const target = [3, 1, 4, 0][round] / 4;
    const track = await box(page.locator('.pd-scroll-track'));
    const thumb = await box(page.locator('.pd-scroll-thumb'));
    await pointerMove({ x: thumb.x + thumb.width / 2, y: thumb.y + thumb.height / 2 },
      { x: thumb.x + thumb.width / 2, y: track.y + 1 + (track.height - 2) * .78 * target + thumb.height / 2 });
    await nextRound(round === 3);
  }
  save = await result();
  assert.equal(save.progress.maus['practica-barra-desplazamiento'].stars, 3);
  assert.equal(save.progress.maus['practica-barra-desplazamiento'].plays, 1);
  await menu();

  await page.locator('.techy-tile').filter({ hasText: 'El mapa de Techy' }).click();
  for (let round = 0; round < 3; round++) {
    const target = [1, 0, 2][round] / 2;
    for (let stroke = 0; stroke < 6; stroke++) {
      if (await page.getByRole('button', { name: round === 2 ? 'Ver mis estrellas' : 'Siguiente reto', exact: true }).count()) break;
      await page.locator('.pd-map-viewport').scrollIntoViewIfNeeded();
      const viewport = await box(page.locator('.pd-map-viewport'));
      const progress = await page.locator('.pd-map-world').evaluate(world => Math.abs(parseFloat(world.style.transform.match(/[-\d.]+(?=%)/)[0])) * 3 / 200);
      const difference = target - progress;
      const pixels = Math.max(-viewport.width * .7, Math.min(viewport.width * .7, -difference * (viewport.width - 6) * 2));
      const startX = viewport.x + viewport.width * (pixels < 0 ? .85 : .15);
      await pointerMove({ x: startX, y: viewport.y + viewport.height * .6 }, { x: startX + pixels, y: viewport.y + viewport.height * .6 });
    }
    await nextRound(round === 2);
  }
  save = await result();
  assert.equal(save.progress.maus['practica-pagina-grande'].stars, 3);
  await menu();

  await page.locator('.techy-tile').filter({ hasText: 'Mi libro en orden' }).click();
  for (let round = 0; round < 3; round++) {
    const count = round === 2 ? 4 : 3;
    for (let number = 1; number <= count; number++) {
      const card = page.getByRole('button', { name: `Tomar página ${number}`, exact: true });
      await card.scrollIntoViewIfNeeded();
      const start = await box(card);
      const target = await box(page.locator('.pd-page-slot').nth(number - 1));
      await pointerMove({ x: start.x + start.width / 2, y: start.y + start.height / 2 }, { x: target.x + target.width / 2, y: target.y + target.height / 2 });
      await page.locator('.pd-page-slot.filled').nth(number - 1).waitFor();
    }
    await nextRound(round === 2);
  }
  save = await result();
  assert.equal(save.progress.maus['practica-ordenar-paginas'].stars, 3);
  assert.equal(save.bytes, 3448);
  await menu();

  // Explicit keyboard alternative on a narrow display, then persisted replay.
  await page.setViewportSize({ width: 520, height: 780 });
  await page.locator('.techy-tile').filter({ hasText: 'Ventanas viajeras' }).click();
  await page.locator('.pd-window-field').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(out, '02-window-520.png') });
  assert.equal(await page.locator('.pd-game').evaluate(game => game.scrollWidth > game.clientWidth + 2), false);
  for (let round = 0; round < 3; round++) {
    const handle = page.locator('.pd-titlebar');
    await handle.focus();
    await handle.press('Space');
    const horizontal = round === 1 ? 'ArrowLeft' : 'ArrowRight';
    const vertical = round === 0 ? 'ArrowUp' : 'ArrowDown';
    for (let step = 0; step < 20; step++) await handle.press(horizontal);
    for (let step = 0; step < 20; step++) await handle.press(vertical);
    await handle.press('Enter');
    await nextRound(round === 2);
  }
  save = await result();
  assert.equal(save.progress.maus['practica-ventanas-arrastrar'].plays, 2);
  assert.equal(save.bytes, 3452);
  await page.reload();
  save = await result();
  assert.equal(save.progress.maus['practica-ventanas-arrastrar'].plays, 2);
  assert.equal(save.bytes, 3452);
  assert.deepEqual(failures, []);
  console.log('PASS: 4 mouse activities by real pointer; no click-only completion; one reward per result; keyboard replay at 520px; saved progress survives reload.');
} catch (error) {
  await page.screenshot({ path: path.join(out, 'failure.png'), fullPage: true });
  console.error(error);
  console.error({ browserErrors: failures });
  process.exitCode = 1;
} finally {
  await browser.close();
}
