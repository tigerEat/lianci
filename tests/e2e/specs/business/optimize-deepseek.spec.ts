import { expect, test } from '../../fixtures/test';
import { DEEPSEEK, PROMPTS, UI } from '../../data/test-data';
import type { AppPage } from '../../pages/app.page';
import { seedAppState } from '../../support/storage';

async function seedDeepSeek(app: AppPage, thinking = false): Promise<void> {
  await seedAppState(app.page, {
    settings: {
      modelId: 'deepseek-flash',
      apiKey: DEEPSEEK.apiKey,
      thinking,
      location: DEEPSEEK.location,
      mode: 'expression',
    },
  });
  await app.expectStatus(UI.zh.statusReady);
}

test.describe('[FLOW] 关键业务流程', { tag: ['@business', '@p0'] }, () => {
  test('[FLOW-01] DeepSeek 请求契约、成功结果与思考过程', async ({ app, api }) => {
    await seedDeepSeek(app, true);
    await api.success({ text: DEEPSEEK.resultText, reasoning: DEEPSEEK.reasoning });

    await app.optimize(PROMPTS.expression);
    await app.expectSuccess();
    await expect(app.resultText).toHaveText(DEEPSEEK.resultText);
    await expect(app.resultMeta).toContainText('DeepSeek-Flash');
    await api.waitForCalls(1);

    const call = api.calls[0];
    expect(call.method).toBe('POST');
    expect(call.headers.authorization).toBe(`Bearer ${DEEPSEEK.apiKey}`);

    const body = call.body as {
      model: string;
      stream: boolean;
      thinking: { type: string };
      messages: Array<{ role: string; content: string }>;
    };
    expect(body.model).toBe(DEEPSEEK.model);
    expect(body.stream).toBe(true);
    expect(body.thinking).toEqual({ type: 'enabled' });
    expect(body.messages.map((message) => message.role)).toEqual(['system', 'latest_reminder', 'user']);
    expect(body.messages[0].content).toContain('提示词精简优化助手');
    expect(body.messages[1].content).toMatch(
      /^\d{4}-\d{2}-\d{2},星期[一二三四五六日],上海,Web,中文$/,
    );
    expect(body.messages[2].content).toContain('<task_data>');
    expect(body.messages[2].content).toContain(PROMPTS.expression);
    expect(body.messages[2].content).not.toContain(DEEPSEEK.apiKey);

    await expect(app.reasoning).toBeVisible();
    await expect(app.reasoningText).toBeHidden();
    await app.reasoning.locator('summary').click();
    await expect(app.reasoningText).toBeVisible();
    await expect(app.reasoningText).toHaveText(DEEPSEEK.reasoning);

    await expect(app.saveStatus).toHaveAttribute('data-status', 'saved');
    await app.historyRail.expectCount(1);
    await expect(app.historyRail.items.first()).toContainText('思考');
  });

  test('[FLOW-02] 请求失败不写历史，重试成功后写入', async ({ app, api }) => {
    await seedDeepSeek(app);
    await api.sequence([
      { status: 500, errorMessage: DEEPSEEK.errorMessage },
      { text: DEEPSEEK.retryText },
    ]);

    await app.optimize(PROMPTS.expression);
    await app.expectError();
    await expect(app.errorMessage).toHaveText(UI.zh.errorServer);
    await expect(app.errorDetails).toBeVisible();
    await app.errorDetails.locator('summary').click();
    await expect(app.errorDetails.locator('pre')).toContainText('HTTP 500');
    await expect(app.errorDetails.locator('pre')).toContainText(DEEPSEEK.errorMessage);
    await expect(app.retryButton).toBeEnabled();
    await app.historyRail.expectCount(0);

    await app.retryButton.click();
    await app.expectSuccess();
    await expect(app.resultText).toHaveText(DEEPSEEK.retryText);
    await expect(app.saveStatus).toHaveAttribute('data-status', 'saved');
    await app.historyRail.expectCount(1);
    await api.waitForCalls(2);
  });

  test('[FLOW-03] 取消请求恢复原状态且不写历史', async ({ app }) => {
    await seedAppState(app.page, { settings: { modelId: 'mock' } });
    await app.expectStatus(UI.zh.statusMock);

    await app.optimize(PROMPTS.expression);
    await expect(app.resultLoading).toBeVisible();
    await app.cancelButton.click();
    await app.expectResultEmpty();
    await expect(app.resultMeta).toHaveText('尚未优化');
    await app.historyRail.expectCount(0);

    await app.optimize();
    await app.expectSuccess();
    await app.historyRail.expectCount(1);

    await app.optimizeButton.click();
    await expect(app.resultLoading).toBeVisible();
    await app.cancelButton.click();
    await expect(app.resultSuccess).toBeVisible();
    await expect(app.resultText).toContainText(PROMPTS.expression);
    await app.historyRail.expectCount(1);
  });

  test('[FLOW-04] 任务优化模式影响结果、历史标注并持久化', async ({ app, page }) => {
    await seedAppState(app.page, { settings: { modelId: 'mock' } });
    await app.expectStatus(UI.zh.statusMock);

    await app.modeTask.click();
    await expect(app.modeTask).toHaveAttribute('aria-pressed', 'true');

    await app.optimize(PROMPTS.task);
    await app.expectSuccess();
    await expect(app.resultModeChip).toHaveText('任务优化');
    await expect(app.resultText).toContainText('专业的内容顾问');
    await expect(app.historyRail.items.first()).toContainText('任务');

    await page.reload();
    await app.expectStatus(UI.zh.statusMock);
    await expect(app.modeTask).toHaveAttribute('aria-pressed', 'true');
    await app.historyRail.expectCount(1);
  });
});
