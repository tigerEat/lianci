import { expect, test } from '../../fixtures/test';
import { DEEPSEEK, PROMPTS, UI } from '../../data/test-data';
import { seedAppState } from '../../support/storage';

test.describe('[REG] 结果区状态', { tag: ['@regression', '@p2'] }, () => {
  test('[REG-10] 截断结果给出警告', async ({ app, api }) => {
    await seedAppState(app.page, {
      settings: {
        modelId: 'deepseek-flash',
        apiKey: DEEPSEEK.apiKey,
        location: DEEPSEEK.location,
      },
    });
    await app.expectStatus(UI.zh.statusReady);
    await api.success({ text: DEEPSEEK.truncatedText, truncated: true });

    await app.optimize(PROMPTS.expression);
    await app.expectSuccess();
    await expect(app.truncatedWarning).toBeVisible();
    await expect(app.truncatedWarning).toHaveText('结果可能被截断（达到输出上限）。');
    await expect(app.reasoning).toHaveCount(0);
  });

  test('[REG-11] 关闭深度思考时不展示思考过程', async ({ app }) => {
    await seedAppState(app.page, { settings: { modelId: 'mock', thinking: false } });

    await app.optimize(PROMPTS.expression);
    await app.expectSuccess();
    await expect(app.reasoning).toHaveCount(0);
    await expect(app.historyRail.items.first()).not.toContainText('思考');
    await expect(app.saveStatus).toHaveAttribute('data-status', 'saved');
  });
});
