import { expect, test } from '../../fixtures/test';
import { DEEPSEEK, PROMPTS, UI } from '../../data/test-data';

test.describe('[FLOW] 设置与持久化', { tag: ['@business', '@p0'] }, () => {
  test('[FLOW-08] API Key 保存、记住与删除的完整生命周期', async ({ app, page }) => {
    await app.goto();
    await app.expectStatus(UI.zh.statusNoKey);

    let settings = await app.openSettings();
    await settings.chooseModel('mock');
    await settings.save();
    await app.expectStatus(UI.zh.statusMock);

    settings = await app.openSettings();
    await settings.chooseModel('deepseek');
    await settings.saveButton.click();
    await settings.expectError(UI.zh.settingsKeyRequired);
    await expect(settings.root).toBeVisible();

    await settings.fillKey(DEEPSEEK.apiKey);
    await settings.setRemember(true);
    await settings.save();
    await app.expectStatus(UI.zh.statusReady);

    await page.reload();
    await app.expectStatus(UI.zh.statusReady);
    settings = await app.openSettings();
    await expect(settings.root.getByTestId('settings-api-key')).toHaveValue(DEEPSEEK.apiKey);
    await expect(settings.root.getByTestId('settings-remember')).toBeChecked();
    await settings.deleteStoredKey();
    await settings.cancel();
    await app.expectStatus(UI.zh.statusNoKey);

    await page.reload();
    await app.expectStatus(UI.zh.statusNoKey);
  });

  test('[FLOW-09] 深度思考与所在地从界面保存并影响结果', async ({ app, page }) => {
    await app.goto();
    let settings = await app.openSettings();
    await settings.chooseModel('mock');
    await settings.setThinking(true);
    await settings.fillLocation('上海');
    await expect(settings.root.getByTestId('settings-reminder-preview')).toContainText(',上海,Web,中文');
    await settings.save();
    await app.expectStatus(UI.zh.statusMock);

    await app.optimize(PROMPTS.expression);
    await app.expectSuccess();
    await expect(app.reasoning).toBeVisible();
    await expect(app.historyRail.items.first()).toContainText('思考');

    await page.reload();
    await app.expectStatus(UI.zh.statusMock);
    settings = await app.openSettings();
    await expect(settings.root.getByTestId('settings-thinking')).toBeChecked();
    await expect(settings.root.getByTestId('settings-location')).toHaveValue('上海');
    await settings.cancel();
  });
});
