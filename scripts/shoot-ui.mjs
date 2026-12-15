/**
 * One-off visual evidence capture for the design-system round.
 * Not part of the product; writes PNGs into docs/screenshots/<system>/.
 *
 * Usage: node scripts/shoot-ui.mjs <folk|uncanny> [outDir]
 * Requires a running dev server (pnpm dev, 127.0.0.1:5176).
 */
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.SHOOT_BASE ?? 'http://127.0.0.1:5176';
const system = process.argv[2] ?? 'folk';
const outDir = process.argv[3] ?? `docs/screenshots/${system}`;

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const consoleErrors = [];

async function newContext(mode, viewport = { width: 1440, height: 900 }) {
  const context = await browser.newContext({
    viewport,
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    colorScheme: 'dark',
  });
  await context.addInitScript(
    ([system, mode]) => {
      localStorage.setItem('proof.system', system);
      localStorage.setItem('proof.theme', mode);
    },
    [system, mode],
  );
  return context;
}

function watch(page, label) {
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(`[${label}] ${message.text()}`);
  });
  page.on('pageerror', (error) => consoleErrors.push(`[${label}] pageerror ${error.message}`));
}

async function shot(page, name) {
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: true });
  console.log('shot', `${outDir}/${name}.png`);
}

async function configureMock(page) {
  await page.getByTestId('settings-toggle').click();
  await page.getByTestId('settings-model-mock').click();
  await page.getByTestId('settings-save').click();
  await page.waitForTimeout(500);
}

async function runOptimize(page) {
  await page.getByTestId('prompt-input').fill(
    '帮我写一段给新同事的欢迎邮件，语气克制、专业，不超过 120 字。',
  );
  await page.getByTestId('optimize-button').click();
  await page.waitForSelector('[data-testid="result-success"]', { timeout: 20000 });
  await page.waitForTimeout(700);
}

for (const mode of ['dark', 'light']) {
  const context = await newContext(mode);
  const page = await context.newPage();
  watch(page, `${system}/${mode}`);

  await page.goto(base, { waitUntil: 'networkidle' });
  await shot(page, `app-${mode}-empty`);

  await page.getByTestId('prompt-input').click();
  await shot(page, `app-${mode}-focus`);

  await page.getByTestId('settings-toggle').click();
  await page.waitForTimeout(350);
  await shot(page, `app-${mode}-settings`);
  await page.getByTestId('settings-close').click();
  await page.waitForTimeout(250);

  await configureMock(page);
  await runOptimize(page);
  await shot(page, `app-${mode}-result`);

  await page.getByTestId('copy-button').hover();
  await shot(page, `app-${mode}-hover`);

  await page.getByTestId('history-clear').first().click();
  await page.waitForTimeout(300);
  const confirm = page.getByTestId('confirm-dialog');
  if (await confirm.isVisible().catch(() => false)) {
    await shot(page, `app-${mode}-confirm`);
    await page.getByTestId('confirm-cancel').click();
    await page.waitForTimeout(250);
  }

  // Design-system showcase: it reads the same theme keys.
  const ds = await context.newPage();
  watch(ds, `ds ${system}/${mode}`);
  await ds.goto(`${base}/design-system.html`, { waitUntil: 'networkidle' });
  await ds.waitForTimeout(500);
  await shot(ds, `design-system-${mode}`);
  await ds.close();

  await context.close();
}

// Mobile 390px: single column + bottom action bar + settings sheet.
for (const mode of ['dark', 'light']) {
  const context = await newContext(mode, { width: 390, height: 844 });
  const page = await context.newPage();
  watch(page, `mobile ${system}/${mode}`);
  await page.goto(base, { waitUntil: 'networkidle' });
  await shot(page, `mobile-${mode}-empty`);
  await page.getByTestId('settings-toggle').click();
  await page.waitForTimeout(350);
  await shot(page, `mobile-${mode}-settings`);
  await context.close();
}

await browser.close();
console.log(consoleErrors.length ? consoleErrors.join('\n') : 'no console errors');
