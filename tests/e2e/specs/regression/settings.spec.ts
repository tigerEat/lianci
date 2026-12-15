import { expect, test } from '../../fixtures/test';
import { HISTORY_SEED, UI } from '../../data/test-data';
import { seedAppState } from '../../support/storage';

test.describe('[REG] 设置与全局外观', { tag: ['@regression', '@p1'] }, () => {
  test('[REG-20] 取消设置不落盘', async ({ app }) => {
    await app.goto();
    let settings = await app.openSettings();
    await settings.chooseModel('mock');
    await settings.setThinking(true);
    await settings.fillLocation('上海');
    await settings.cancel();
    await app.expectStatus(UI.zh.statusNoKey);

    settings = await app.openSettings();
    await expect(settings.root.getByTestId('settings-model-deepseek')).toHaveClass(/selected/);
    await expect(settings.root.getByTestId('settings-model-mock')).not.toHaveClass(/selected/);
    await expect(settings.root.getByTestId('settings-thinking')).not.toBeChecked();
    await expect(settings.root.getByTestId('settings-location')).toHaveValue('');
    await settings.cancel();
  });

  test('[REG-21] Key 可见性、reminder 预览与系统提示词只读预览', async ({ app }) => {
    await app.goto();
    const settings = await app.openSettings();
    const keyInput = settings.root.getByTestId('settings-api-key');

    await expect(keyInput).toHaveAttribute('type', 'password');
    await keyInput.fill('sk-e2e-visibility');
    await settings.toggleKeyVisibility();
    await expect(keyInput).toHaveAttribute('type', 'text');

    await expect(settings.root.getByTestId('settings-reminder-preview')).toContainText(',,Web,中文');
    await settings.fillLocation('上海');
    await expect(settings.root.getByTestId('settings-reminder-preview')).toContainText(',上海,Web,中文');

    const prompts = settings.root.getByTestId('settings-prompt-preview');
    await expect(prompts).toHaveCount(2);
    await prompts.nth(0).locator('summary').click();
    await expect(prompts.nth(0).locator('pre')).toBeVisible();
    await expect(prompts.nth(0).locator('pre')).toContainText('提示词精简优化助手');
    await prompts.nth(1).locator('summary').click();
    await expect(prompts.nth(1).locator('pre')).toBeVisible();
    await expect(prompts.nth(1).locator('pre')).toContainText('认清问题本质与重塑表达助手');
    await settings.cancel();
  });

  test('[REG-22] 主题切换、跟随系统与刷新保持', async ({ app, page }) => {
    await app.goto();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await app.themeToggle.click(); // dark -> system
    expect(await page.evaluate(() => localStorage.getItem('proof.theme'))).toBe('system');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await app.themeToggle.click(); // system -> light
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect(await page.evaluate(() => localStorage.getItem('proof.theme'))).toBe('light');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('[REG-23] 英文界面与历史数量单复数，刷新后保持', async ({ app, page }) => {
    await app.goto();
    await app.localeToggle.click();
    await expect(page).toHaveTitle(UI.en.documentTitle);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByLabel(UI.en.inputTitle)).toBeVisible();

    await seedAppState(app.page, { history: [HISTORY_SEED.expression, HISTORY_SEED.task] });
    await app.historyRail.expectCount(2);
    await expect(app.historyRail.count).toHaveText(UI.en.historyMany);

    await app.historyRail.deleteEntry(0);
    await app.historyRail.expectCount(1);
    await expect(app.historyRail.count).toHaveText(UI.en.historyOne);

    await app.historyRail.deleteEntry(0);
    await app.historyRail.expectEmpty();
    await expect(app.historyRail.empty).toContainText(UI.en.noHistory);

    await page.reload();
    await expect(page).toHaveTitle(UI.en.documentTitle);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});

test('[REG-24] 设计系统切换、与明暗主题独立、刷新后保持', { tag: ['@regression', '@p1'] }, async ({ app, page }) => {
  await app.goto();
  await expect(page.locator('html')).toHaveAttribute('data-system', 'folk');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await app.systemToggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-system', 'uncanny');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => localStorage.getItem('proof.system'))).toBe('uncanny');

  // Switching the mode must not reset the design system.
  await app.themeToggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-system', 'uncanny');
  expect(await page.evaluate(() => localStorage.getItem('proof.theme'))).toBe('system');
  await app.themeToggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-system', 'uncanny');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  const settings = await app.openSettings();
  await expect(settings.root.getByTestId('settings-system-uncanny')).toHaveClass(/selected/);
  await settings.chooseSystem('folk');
  await expect(page.locator('html')).toHaveAttribute('data-system', 'folk');
  await settings.cancel();
});
