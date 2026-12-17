import type { Page } from '@playwright/test';

export type SeedModelId =
  | 'deepseek-flash'
  | 'openai'
  | 'anthropic'
  | 'qwen'
  | 'kimi'
  | 'mock';
export type SeedPromptMode = 'expression' | 'task';

export interface SeedSettings {
  modelId?: SeedModelId;
  thinking?: boolean;
  apiKey?: string;
  mode?: SeedPromptMode;
}

export interface SeedHistoryEntry {
  id: string;
  createdAt: number;
  modelId: SeedModelId;
  model?: string;
  mode?: SeedPromptMode;
  original: string;
  optimized: string;
  reasoning?: string;
}

export interface SeedAppStateOptions {
  settings?: SeedSettings;
  history?: SeedHistoryEntry[];
  /** localStorage keys written before the reload, e.g. `proof.theme`. */
  localStorage?: Record<string, string>;
}

/**
 * Replaces the app's IndexedDB state and reloads the page.
 *
 * Dexie multiplies its declared schema version (2) by 10, so the native
 * IndexedDB version is 20. The native stores mirror `src/db/database.ts`
 * version 2. If the Dexie schema changes, update this helper (and the native
 * version) in the same PR.
 */
export async function seedAppState(page: Page, options: SeedAppStateOptions): Promise<void> {
  await page.goto('/');
  await page.evaluate(async (seed) => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('tiny-prompt-stove', 20);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('history')) {
          const history = db.createObjectStore('history', { keyPath: 'id' });
          history.createIndex('createdAt', 'createdAt');
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };
      request.onerror = () => reject(request.error ?? new Error('Could not open the app database'));
      request.onsuccess = () => resolve(request.result);
    });

    try {
      await new Promise<void>((resolve, reject) => {
        const tx = database.transaction(['settings', 'history'], 'readwrite');
        const settings = tx.objectStore('settings');
        const history = tx.objectStore('history');
        settings.clear();
        history.clear();

        if (seed.localStorage) {
          for (const [key, value] of Object.entries(seed.localStorage)) {
            localStorage.setItem(key, value);
          }
        }

        for (const [key, value] of Object.entries(seed.settings ?? {})) {
          if (value !== undefined) settings.put({ key, value });
        }

        for (const entry of seed.history ?? []) {
          history.put({ mode: 'expression', ...entry });
        }

        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('Seeding transaction failed'));
        tx.onabort = () => reject(tx.error ?? new Error('Seeding transaction aborted'));
      });
    } finally {
      database.close();
    }
  }, options);

  await page.reload();
}

/** Reads history rows straight from IndexedDB for persistence assertions. */
export async function readHistoryEntries(page: Page): Promise<SeedHistoryEntry[]> {
  return page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('tiny-prompt-stove');
      request.onerror = () => reject(request.error ?? new Error('Could not open the app database'));
      request.onsuccess = () => resolve(request.result);
    });

    try {
      return await new Promise<SeedHistoryEntry[]>((resolve, reject) => {
        const tx = database.transaction('history', 'readonly');
        const request = tx.objectStore('history').getAll();
        request.onsuccess = () => resolve(request.result as SeedHistoryEntry[]);
        request.onerror = () => reject(request.error ?? new Error('Reading history failed'));
      });
    } finally {
      database.close();
    }
  });
}
