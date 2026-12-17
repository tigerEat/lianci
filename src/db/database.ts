import Dexie, { type Table } from 'dexie';
import type { ProviderId } from '../providers/types';
import type { PromptMode } from '../prompts/optimizer';

export interface HistoryEntry {
  id: string;
  createdAt: number;
  modelId: ProviderId;
  /** API model ID when the provider lets the user choose one. */
  model?: string;
  /** Prompt mode used for this result; older rows are treated as expression. */
  mode?: PromptMode;
  original: string;
  optimized: string;
  reasoning?: string;
}

export type SettingKey =
  | 'apiKey'
  | 'apiKey:openai'
  | 'apiKey:anthropic'
  | 'apiKey:qwen'
  | 'apiKey:kimi'
  | 'model:openai'
  | 'model:anthropic'
  | 'model:qwen'
  | 'model:kimi'
  | 'modelId'
  | 'thinking'
  | 'mode';

export interface SettingRecord {
  key: SettingKey;
  value: string | boolean;
}

export class AppDatabase extends Dexie {
  history!: Table<HistoryEntry, string>;
  settings!: Table<SettingRecord, string>;

  constructor() {
    super('tiny-prompt-stove');
    this.version(1).stores({
      history: 'id, createdAt',
      settings: 'key',
    });
    // Adds HistoryEntry.mode without an index; existing rows become expression.
    this.version(2)
      .stores({
        history: 'id, createdAt',
        settings: 'key',
      })
      .upgrade((tx) =>
        tx
          .table<HistoryEntry, string>('history')
          .toCollection()
          .modify((entry) => {
            if (!entry.mode) entry.mode = 'expression';
          }),
      );
  }
}

export const db = new AppDatabase();

export async function ensureDatabase(): Promise<boolean> {
  try {
    if (!db.isOpen()) await db.open();
    return true;
  } catch {
    return false;
  }
}
