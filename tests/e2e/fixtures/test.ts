import { expect, test as base } from '@playwright/test';
import { AppPage } from '../pages/app.page';
import { DeepSeekMock } from '../support/deepseek-mock';

interface Fixtures {
  app: AppPage;
  api: DeepSeekMock;
  /** Uncaught exceptions collected for the whole test; teardown fails if any. */
  pageErrors: string[];
  /** External requests blocked by the network guard; teardown fails if any. */
  externalRequests: string[];
}

/**
 * Shared fixtures:
 * - `app` exposes the page objects.
 * - `api` mocks DeepSeek without touching the real service.
 * - A network guard aborts every non-local request, so a forgotten mock can
 *   never leak a test prompt or key to a third party.
 */
export const test = base.extend<Fixtures>({
  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await use(errors);
      expect(errors, 'Uncaught page errors').toEqual([]);
    },
    { auto: true },
  ],

  externalRequests: [
    async ({ page, baseURL }, use) => {
      const allowedHosts = new Set(['127.0.0.1', 'localhost', '::1']);
      if (baseURL) {
        try {
          allowedHosts.add(new URL(baseURL).hostname);
        } catch {
          /* keep the localhost allowlist */
        }
      }

      const blocked: string[] = [];
      await page.route(
        (url) => !allowedHosts.has(url.hostname),
        (route) => {
          blocked.push(route.request().url());
          return route.abort('blockedbyclient');
        },
      );

      await use(blocked);
      expect(blocked, 'Unmocked external requests; mock them with the `api` fixture').toEqual([]);
    },
    { auto: true },
  ],

  app: async ({ page }, use) => {
    await use(new AppPage(page));
  },

  api: async ({ page, externalRequests }, use) => {
    // Depending on externalRequests guarantees that the fallback abort route
    // is registered first; the DeepSeek route then takes precedence (LIFO).
    void externalRequests;
    await use(new DeepSeekMock(page));
  },
});

export { expect } from '@playwright/test';
