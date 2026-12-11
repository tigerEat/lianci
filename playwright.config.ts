import { defineConfig, devices, type ReporterDescription } from '@playwright/test';

/**
 * E2E configuration.
 *
 * Local default: Vite dev server on 127.0.0.1:5176 (started automatically).
 * Preview mode: `E2E_SERVER=preview pnpm test:e2e` (build first, then serve dist
 * on 127.0.0.1:4173). Set `E2E_BASE_URL` to test an already-running deployment;
 * the managed web server is then disabled.
 */
const serverMode = process.env.E2E_SERVER === 'preview' ? 'preview' : 'dev';
const port = Number(process.env.E2E_PORT ?? (serverMode === 'preview' ? 4173 : 5176));
const baseURL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${port}`;

const reporters: ReporterDescription[] = process.env.CI
  ? [
      ['github'],
      ['html', { outputFolder: 'playwright-report', open: 'never' }],
      ['junit', { outputFile: 'test-results/junit.xml' }],
    ]
  : [
      ['list'],
      ['html', { outputFolder: 'playwright-report', open: 'never' }],
      ['junit', { outputFile: 'test-results/junit.xml' }],
    ];

export default defineConfig({
  testDir: './tests/e2e/specs',
  outputDir: './test-results/artifacts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  timeout: 30_000,
  globalTimeout: 15 * 60_000,
  expect: { timeout: 7_000 },
  reporter: reporters,
  use: {
    baseURL,
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    colorScheme: 'dark',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    testIdAttribute: 'data-testid',
  },
  projects: [
    {
      name: 'desktop-chromium',
      testIgnore: /mobile\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'mobile-chromium',
      testMatch: /mobile\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command:
          serverMode === 'preview'
            ? `pnpm exec vite preview --host 127.0.0.1 --port ${port} --strictPort`
            : `pnpm exec vite --host 127.0.0.1 --port ${port} --strictPort`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        stdout: 'ignore',
        stderr: 'pipe',
      },
});
