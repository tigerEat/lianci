import { expect, type Locator, type Page } from '@playwright/test';
import { HistoryPanel } from './history.panel';
import { SettingsDialog } from './settings.dialog';

/**
 * The single-screen app. Component page objects are exposed as getters so
 * specs read like user journeys and selectors stay in one place.
 */
export class AppPage {
  readonly page: Page;

  readonly shell: Locator;
  readonly workspace: Locator;
  readonly storageBanner: Locator;

  readonly statusPill: Locator;
  readonly historyToggle: Locator;
  readonly themeToggle: Locator;
  readonly localeToggle: Locator;
  readonly settingsToggle: Locator;

  readonly promptPane: Locator;
  readonly promptInput: Locator;
  readonly charCount: Locator;
  readonly modeExpression: Locator;
  readonly modeTask: Locator;
  readonly inputReset: Locator;
  readonly optimizeButton: Locator;
  readonly keyHint: Locator;

  readonly resultPane: Locator;
  readonly resultEmpty: Locator;
  readonly resultLoading: Locator;
  readonly resultSuccess: Locator;
  readonly resultError: Locator;
  readonly resultText: Locator;
  readonly resultMeta: Locator;
  readonly resultModeChip: Locator;
  readonly copyButton: Locator;
  readonly saveStatus: Locator;
  readonly truncatedWarning: Locator;
  readonly reasoning: Locator;
  readonly reasoningText: Locator;
  readonly errorMessage: Locator;
  readonly errorDetails: Locator;
  readonly retryButton: Locator;
  readonly cancelButton: Locator;
  readonly resultOpenSettings: Locator;

  readonly historyRailRoot: Locator;
  readonly historyDialogRoot: Locator;
  readonly mobileActionbar: Locator;
  readonly mobileOptimize: Locator;

  readonly confirmDialog: Locator;
  readonly confirmAccept: Locator;
  readonly confirmCancel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.shell = page.getByTestId('app-shell');
    this.workspace = page.getByTestId('workspace');
    this.storageBanner = page.getByTestId('storage-banner');

    this.statusPill = page.getByTestId('status-pill');
    this.historyToggle = page.getByTestId('history-toggle');
    this.themeToggle = page.getByTestId('theme-toggle');
    this.localeToggle = page.getByTestId('locale-toggle');
    this.settingsToggle = page.getByTestId('settings-toggle');

    this.promptPane = page.getByTestId('prompt-pane');
    this.promptInput = page.getByTestId('prompt-input');
    this.charCount = page.getByTestId('char-count');
    this.modeExpression = page.getByTestId('mode-expression');
    this.modeTask = page.getByTestId('mode-task');
    this.inputReset = page.getByTestId('input-reset');
    this.optimizeButton = page.getByTestId('optimize-button');
    this.keyHint = page.getByTestId('key-hint');

    this.resultPane = page.getByTestId('result-pane');
    this.resultEmpty = page.getByTestId('result-empty');
    this.resultLoading = page.getByTestId('result-loading');
    this.resultSuccess = page.getByTestId('result-success');
    this.resultError = page.getByTestId('result-error');
    this.resultText = page.getByTestId('result-text');
    this.resultMeta = page.getByTestId('result-meta');
    this.resultModeChip = page.getByTestId('result-mode-chip');
    this.copyButton = page.getByTestId('copy-button');
    this.saveStatus = page.getByTestId('save-status');
    this.truncatedWarning = page.getByTestId('truncated-warning');
    this.reasoning = page.getByTestId('reasoning');
    this.reasoningText = page.getByTestId('reasoning-text');
    this.errorMessage = page.getByTestId('error-message');
    this.errorDetails = page.getByTestId('error-details');
    this.retryButton = page.getByTestId('retry-button');
    this.cancelButton = page.getByTestId('cancel-button');
    this.resultOpenSettings = page.getByTestId('result-open-settings');

    this.historyRailRoot = page.getByTestId('history-rail');
    this.historyDialogRoot = page.getByTestId('history-dialog');
    this.mobileActionbar = page.getByTestId('mobile-actionbar');
    this.mobileOptimize = page.getByTestId('mobile-optimize');

    this.confirmDialog = page.getByTestId('confirm-dialog');
    this.confirmAccept = page.getByTestId('confirm-accept');
    this.confirmCancel = page.getByTestId('confirm-cancel');
  }

  get historyRail(): HistoryPanel {
    return new HistoryPanel(this.historyRailRoot);
  }

  get historySheet(): HistoryPanel {
    return new HistoryPanel(this.historyDialogRoot);
  }

  async goto(path = '/'): Promise<void> {
    await this.page.goto(path);
    await expect(this.shell).toBeVisible();
    await expect(this.promptInput).toBeVisible();
  }

  async openSettings(): Promise<SettingsDialog> {
    await this.settingsToggle.click();
    const dialog = new SettingsDialog(this.page);
    await dialog.expectOpen();
    return dialog;
  }

  async openHistorySheet(): Promise<void> {
    await this.historyToggle.click();
    await expect(this.historyDialogRoot).toBeVisible();
  }

  async closeHistorySheet(): Promise<void> {
    await this.historyDialogRoot.getByTestId('history-close').click();
    await expect(this.historyDialogRoot).toBeHidden();
  }

  async setPrompt(value: string): Promise<void> {
    await this.promptInput.fill(value);
  }

  async optimize(prompt?: string): Promise<void> {
    if (prompt !== undefined) await this.setPrompt(prompt);
    await this.optimizeButton.click();
  }

  async expectStatus(text: string): Promise<void> {
    await expect(this.statusPill).toContainText(text);
  }

  async expectSuccess(): Promise<void> {
    await expect(this.resultSuccess).toBeVisible();
  }

  async expectError(): Promise<void> {
    await expect(this.resultError).toBeVisible();
  }

  async expectResultEmpty(): Promise<void> {
    await expect(this.resultEmpty).toBeVisible();
  }

  async acceptConfirm(): Promise<void> {
    await this.confirmAccept.click();
    await expect(this.confirmDialog).toBeHidden();
  }

  async cancelConfirm(): Promise<void> {
    await this.confirmCancel.click();
    await expect(this.confirmDialog).toBeHidden();
  }
}
