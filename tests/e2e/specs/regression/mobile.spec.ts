import { expect, test } from '../../fixtures/test';
import { HISTORY_SEED, PROMPTS, UI } from '../../data/test-data';
import { seedAppState } from '../../support/storage';

test.describe('[REG] 移动端布局与抽屉', { tag: ['@regression', '@p1'] }, () => {
  test('[REG-50] <768px 单列布局、底部优化与历史抽屉', async ({ app }) => {
    await app.goto();

    await expect(app.historyRailRoot).toBeHidden();
    await expect(app.paneResizer).toBeHidden();
    await expect(app.historyToggle).toBeVisible();
    await expect(app.themeToggle).toBeHidden();
    await expect(app.localeToggle).toBeHidden();
    await expect(app.statusPill).toBeHidden();
    await expect(app.mobileActionbar).toBeVisible();
    await expect(app.mobileOptimize).toBeDisabled();

    const settings = await app.openSettings();
    await settings.chooseModel('mock');
    await settings.save();

    await app.setPrompt(PROMPTS.expression);
    await expect(app.mobileOptimize).toBeEnabled();
    await app.mobileOptimize.click();
    await app.expectSuccess();
    await app.historyRail.expectCount(1);

    await app.openHistorySheet();
    await app.historySheet.expectCount(1);
    await app.closeHistorySheet();
  });

  test('[REG-51] 移动端设置中的主题与语言可持久化', async ({ app, page }) => {
    await app.goto();
    const settings = await app.openSettings();

    await expect(settings.root.getByTestId('settings-theme-light')).toBeVisible();
    await settings.root.getByTestId('settings-theme-light').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await settings.root.getByTestId('settings-locale-en').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await settings.cancel();

    await expect(page.getByLabel(UI.en.inputTitle)).toBeVisible();
    await page.reload();
    await expect(page).toHaveTitle(UI.en.documentTitle);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('[REG-52] 移动端历史回放关闭抽屉并回填工作区', async ({ app }) => {
    await seedAppState(app.page, {
      settings: { modelId: 'mock' },
      history: [HISTORY_SEED.expression, HISTORY_SEED.task],
    });

    await app.openHistorySheet();
    await app.historySheet.expectCount(2);
    await app.historySheet.openEntry(0);
    await expect(app.historyDialogRoot).toBeHidden();
    await expect(app.promptInput).toHaveValue(PROMPTS.historyOriginal);
    await expect(app.resultText).toHaveText(PROMPTS.historyOptimized);

    await app.openHistorySheet();
    await app.closeHistorySheet();
  });
});
