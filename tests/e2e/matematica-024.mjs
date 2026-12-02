/**
 * Prueba local de Matemática 0.2.4 con un perfil aislado y Chromium instalado.
 * Iniciar npm run dev y ejecutar: node tests/e2e/matematica-024.mjs
 * No modifica perfiles del navegador del usuario. Requiere servidor Vite de desarrollo
 * para importar createProfile al preparar el perfil, nunca para obtener respuestas.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const base = process.argv[2] ?? 'http://127.0.0.1:5173/';
const out = path.resolve(process.argv[3] ?? 'test-results/matematica-024');
fs.mkdirSync(out, { recursive: true });
const executablePath = [process.env.CHROME_PATH, chromium.executablePath(), '/usr/bin/chromium', '/usr/bin/google-chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].filter(Boolean).find(p => fs.existsSync(p));
assert.ok(executablePath, 'Instala Chromium o indica CHROME_PATH.');
const browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
const page = await context.newPage();
const errors = [];
const results = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
page.setDefaultTimeout(12000);

async function shot(name) { await page.screenshot({ path: path.join(out, `${name}.png`) }); }
async function record(name, fn) { await fn(); results.push(name); console.log(`PASS ${name}`); }
async function readProfile() { return page.evaluate(() => JSON.parse(localStorage.getItem('computerfuchs.save')).profiles[0]); }
async function signIn() {
  if (await page.locator('.power-btn').isVisible()) await page.locator('.power-btn').click();
  await page.locator('.profile-card:not(.profile-new)').click();
  await page.locator('.desk-icon[data-app="matematica"]').waitFor();
}
async function openMath() {
  await page.locator('.desk-icon[data-app="matematica"]').click();
  await page.getByRole('heading', { name: 'Matemática con Techy', exact: true }).waitFor();
}
async function chooseGame(title) { await page.locator('.techy-tile').filter({ has: page.getByText(title, { exact: true }) }).click(); }
async function currentRound() { return page.locator('.math-progress .current').textContent(); }
async function nextRound() {
  const button = page.locator('.math-next');
  const label = await button.textContent();
  if (label.includes('Ver mis estrellas')) {
    await button.dblclick({ delay: 30 });
    await page.getByRole('heading', { name: '¡Lo lograste!' }).waitFor();
  } else await button.click();
}
async function numericAnswer(kind) {
  if (kind === 'sequence') {
    const values = await page.locator('.math-path-step').allTextContents();
    const missing = values.indexOf('?');
    const known = values.findIndex(v => v !== '?');
    return Number(values[known]) + missing - known;
  }
  return page.locator('.math-scene .math-count-object:not(:disabled)').count();
}
async function playNumbers(kind, wrongFirst = false) {
  for (let round = 0; round < 5; round++) {
    assert.equal(await currentRound(), String(round + 1));
    const answer = await numericAnswer(kind);
    if (wrongFirst && round === 0) {
      for (const value of await page.locator('.math-answer').allTextContents()) {
        if (Number(value) === answer) continue;
        await page.locator('.math-answer').filter({ hasText: new RegExp(`^${value}$`) }).click();
      }
    }
    if (round === 0 && kind !== 'sequence') {
      const object = page.locator('.math-count-object:not(:disabled)').first();
      if (await object.count()) {
        await object.click();
        assert.equal(await object.getAttribute('aria-pressed'), 'true');
      }
    }
    const correct = page.locator('.math-answer').filter({ hasText: new RegExp(`^${answer}$`) });
    await correct.click();
    assert.equal(await page.locator('.math-answer.correct').textContent(), String(answer));
    assert.equal(await currentRound(), String(round + 1), 'Una respuesta correcta no salta de ronda por sí sola.');
    await nextRound();
  }
}
async function playCompare() {
  for (let round = 0; round < 5; round++) {
    const groups = page.locator('.math-comparison .math-group');
    const left = await groups.nth(0).locator('.math-count-object').count();
    const right = await groups.nth(1).locator('.math-count-object').count();
    const less = (await page.locator('.math-instruction h3').textContent()).includes('menos');
    const label = left === right ? 'Hay igual' : (less ? left < right : left > right) ? 'Grupo A' : 'Grupo B';
    await page.locator('.math-answer.comparison').filter({ hasText: label }).click();
    assert.equal(await page.locator('.math-answer.correct').count(), 1);
    await nextRound();
  }
}
async function playSort() {
  for (let round = 0; round < 4; round++) {
    const prompt = await page.locator('.math-instruction h3').textContent();
    const part = prompt.includes('forma') ? 0 : prompt.includes('color') ? 1 : 2;
    let item = 0;
    while (await page.locator('.math-sort-piece').count()) {
      const before = await page.locator('.math-sort-piece').count();
      const piece = page.locator('.math-sort-piece').first();
      const parts = (await piece.getAttribute('aria-label')).split(',').map(x => x.trim());
      const target = parts[part][0].toUpperCase() + parts[part].slice(1);
      const bin = page.getByRole('button', { name: `Caja: ${target}`, exact: true });
      if (item === 0) {
        await piece.focus(); await page.keyboard.press('Space');
        await bin.focus(); await page.keyboard.press('Enter');
      } else await piece.dragTo(bin);
      assert.equal(await page.locator('.math-sort-piece').count(), before - 1, 'Una figura correcta entra a su caja.');
      item++;
    }
    await nextRound();
  }
}
async function checkNoOverflow() {
  const overflow = await page.locator('.math-activity').evaluate(el => {
    const root = el.closest('.app-scroll');
    const r = root.getBoundingClientRect();
    return { scrollWidth: root.scrollWidth, clientWidth: root.clientWidth, outside: Array.from(el.querySelectorAll('button')).filter(button => { const b = button.getBoundingClientRect(); return b.width > 0 && (b.left < r.left - 1 || b.right > r.right + 1); }).map(button => button.textContent.trim()) };
  });
  assert.ok(overflow.scrollWidth <= overflow.clientWidth + 1, JSON.stringify(overflow));
  assert.deepEqual(overflow.outside, [], JSON.stringify(overflow));
}

try {
  await page.goto(base);
  await page.evaluate(async () => {
    const { createProfile } = await import('/src/core/profile.ts');
    const profile = createProfile({ name: 'Prueba Mate', age: 5, avatar: 'techy' }, 'e2e-matematica', '2026-12-02T00:00:00Z');
    profile.allOpen = true;
    profile.seen = ['welcome'];
    profile.settings.sound = false;
    profile.settings.voice = false;
    profile.bytesEarned = 3000;
    localStorage.setItem('computerfuchs.save', JSON.stringify({ format: 'computerfuchs', version: 1, profiles: [profile], lastProfileId: profile.id }));
  });
  await page.reload();
  await signIn();
  await openMath();
  await record('Seis actividades visibles con iconos SVG', async () => {
    assert.equal(await page.locator('.techy-tile').count(), 6);
    assert.equal(await page.locator('.techy-tile .practice-art > svg').count(), 6);
    await shot('01-menu-1024');
  });
  const games = [
    ['contar', 'Cuenta conmigo', () => playNumbers('count')],
    ['secuencia', 'El número escondido', () => playNumbers('sequence')],
    ['comparar', '¿Más, menos o igual?', playCompare],
    ['clasificar', 'Figuras a su caja', playSort],
    ['juntar', 'Vamos a juntar', () => playNumbers('add')],
    ['quitar', '¿Cuántos quedan?', () => playNumbers('take')],
  ];
  for (const [id, title, play] of games) {
    await record(`Completar ${title}: tres estrellas y un solo premio`, async () => {
      await chooseGame(title);
      await checkNoOverflow();
      await shot(`02-${id}-1024`);
      await play();
      const profile = await readProfile();
      assert.equal(profile.progress.matematica[id].stars, 3);
      assert.equal(profile.progress.matematica[id].plays, 1);
      assert.equal(profile.bytes, (games.findIndex(g => g[0] === id) + 1) * 112);
      await page.getByRole('button', { name: 'Elegir otro reto', exact: true }).click();
    });
  }
  await record('Repetir con dos errores conserva récord y añade solo cuatro Bytes', async () => {
    await chooseGame('Cuenta conmigo');
    await playNumbers('count', true);
    const profile = await readProfile();
    assert.equal(profile.progress.matematica.contar.stars, 3);
    assert.equal(profile.progress.matematica.contar.plays, 2);
    assert.equal(profile.bytes, 676);
    assert.equal(await page.locator('.practice-result .practice-stars').getAttribute('aria-label'), '2 de 3 estrellas');
    await shot('03-repeticion-dos-estrellas');
  });
  await record('Recarga conserva puntos y avance de los seis juegos', async () => {
    await page.reload(); await signIn(); await openMath();
    const profile = await readProfile();
    assert.equal(profile.bytes, 676);
    assert.equal(Object.keys(profile.progress.matematica).length, 6);
    await shot('04-progreso-guardado');
  });
  await record('Ventana estrecha: contar, comparar, secuencia y clasificar sin recortes horizontales', async () => {
    await page.setViewportSize({ width: 520, height: 740 });
    for (const title of ['Cuenta conmigo', '¿Más, menos o igual?', 'El número escondido', 'Figuras a su caja', 'Vamos a juntar', '¿Cuántos quedan?']) {
      await chooseGame(title); await checkNoOverflow();
      if (title === 'Figuras a su caja') await shot('05-clasificar-520');
      if (title === 'Vamos a juntar') await shot('06-sumar-520');
      await page.getByRole('button', { name: 'Juegos', exact: true }).click();
    }
  });
  assert.deepEqual(errors, [], 'No debe haber errores de JavaScript ni consola.');
  fs.writeFileSync(path.join(out, 'resultados.json'), JSON.stringify({ passed: results, browserErrors: errors }, null, 2));
} catch (error) {
  await shot('FAIL');
  fs.writeFileSync(path.join(out, 'resultados.json'), JSON.stringify({ passed: results, browserErrors: errors, error: error.stack }, null, 2));
  console.error(error);
  process.exitCode = 1;
} finally { await browser.close(); }
