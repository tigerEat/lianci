import { expect, test } from '../../fixtures/test';
import { PROMPTS, UI } from '../../data/test-data';

test.describe('[SMK] 冒烟测试', { tag: ['@smoke', '@p0'] }, () => {
  test('[SMK-01] 首屏加载并展示核心工作区', async ({ app, page }) => {
    await app.goto();

    await expect(page).toHaveTitle(UI.zh.documentTitle);
    await expect(app.documentRoot).toHaveAttribute('data-theme', 'dark');
    await expect(app.statusPill).toContainText(UI.zh.statusNoKey);
    await expect(app.keyHint).toHaveText(UI.zh.keyHint);

    await expect(app.promptInput).toBeEditable();
    await expect(app.optimizeButton).toBeDisabled();
    await expect(app.resultEmpty).toContainText(UI.zh.resultEmptyTitle);

    await expect(app.historyRailRoot).toBeVisible();
    await expect(app.historyRail.empty).toBeVisible();
    await expect(app.historyRail.items).toHaveCount(0);
    await expect(app.historyToggle).toBeHidden();
  });

  test('[SMK-02] 离线 Mock 跑通输入→优化→结果→历史→刷新留存', async ({ app, page }) => {
    await app.goto();

    const settings = await app.openSettings();
    await settings.chooseModel('mock');
    await settings.save();
    await app.expectStatus(UI.zh.statusMock);

    await app.optimize(PROMPTS.expression);
    await app.expectSuccess();
    await expect(app.resultText).toContainText(PROMPTS.expression);
    await expect(app.resultModeChip).toHaveText('表达优化');
    await expect(app.resultMeta).toContainText(UI.zh.promptVersion);
    await expect(app.saveStatus).toHaveAttribute('data-status', 'saved');
    await expect(app.saveStatus).toContainText(UI.zh.saved);
    await app.historyRail.expectCount(1);
    await expect(app.historyRail.promptVersion()).toHaveText('v1.0.0');

    await page.reload();
    await app.expectStatus(UI.zh.statusMock);
    await expect(app.historyRail.items).toHaveCount(1);
    await app.expectResultEmpty();
  });

  test('[SMK-03] 语言与主题切换可用且刷新后保持', async ({ app, page }) => {
    await app.goto();

    await app.localeToggle.click();
    await expect(page).toHaveTitle(UI.en.documentTitle);
    await expect(app.promptInput).toHaveAccessibleName(UI.en.inputTitle);
    await expect(app.documentRoot).toHaveAttribute('lang', 'en');

    // dark -> system -> light
    await app.themeToggle.click();
    await app.themeToggle.click();
    await expect(app.documentRoot).toHaveAttribute('data-theme', 'light');

    await page.reload();
    await expect(page).toHaveTitle(UI.en.documentTitle);
    await expect(app.documentRoot).toHaveAttribute('lang', 'en');
    await expect(app.documentRoot).toHaveAttribute('data-theme', 'light');
  });
});
