import { expect, test } from '../../fixtures/test';

test.describe('[REG] 双栏宽度调整', { tag: ['@regression', '@p1'] }, () => {
  test('[REG-53] 前两栏默认输入区更窄，拖拽调宽后刷新保持且历史栏不变', async ({ app, page }) => {
    await app.goto();
    await expect(app.paneResizer).toBeVisible();
    await expect(app.paneResizer).toHaveAttribute('role', 'separator');
    await expect(app.paneResizer).toHaveAttribute('aria-valuenow', /^\d+$/);
    await app.paneResizer.hover();
    await expect(app.paneResizer).toHaveCSS('cursor', 'col-resize');

    const initial = await app.paneWidths();
    expect(initial.prompt).toBeLessThan(initial.result);
    expect(initial.prompt / (initial.prompt + initial.result)).toBeLessThan(0.45);
    const historyWidth = await app.historyRailWidth();

    await app.dragPaneResizer(120);
    await expect
      .poll(async () => (await app.paneWidths()).prompt)
      .toBeGreaterThan(initial.prompt + 80);
    const dragged = await app.paneWidths();
    expect(dragged.result).toBeLessThan(initial.result - 80);
    expect(await app.historyRailWidth()).toBeCloseTo(historyWidth, 0);

    await page.reload();
    await expect(app.shell).toBeVisible();
    await expect
      .poll(async () => (await app.paneWidths()).prompt)
      .toBeCloseTo(dragged.prompt, 0);
  });

  test('[REG-54] 键盘可微调宽度，双击可还原默认', async ({ app }) => {
    await app.goto();
    const initial = await app.paneWidths();

    await app.paneResizer.focus();
    await app.paneResizer.press('ArrowRight');
    await expect
      .poll(async () => (await app.paneWidths()).prompt)
      .toBeGreaterThan(initial.prompt + 12);

    await app.paneResizer.press('ArrowLeft');
    await expect
      .poll(async () => (await app.paneWidths()).prompt)
      .toBeCloseTo(initial.prompt, 0);

    await app.paneResizer.press('Shift+ArrowRight');
    await expect
      .poll(async () => (await app.paneWidths()).prompt)
      .toBeGreaterThan(initial.prompt + 60);

    await app.paneResizer.dblclick();
    await expect
      .poll(async () => (await app.paneWidths()).prompt)
      .toBeCloseTo(initial.prompt, 0);
  });
});
