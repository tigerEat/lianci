import { db, type HistoryEntry } from './database';
import type { ProviderId } from '../providers/types';
import type { PromptMode } from '../prompts/optimizer';

export interface StoredSettings {
  modelId?: ProviderId;
  thinking?: boolean;
  apiKey?: string;
  location?: string;
  mode?: PromptMode;
}

export interface SettingsWrite {
  modelId: ProviderId;
  thinking: boolean;
  apiKey: string | null;
  location: string;
}

export async function readSettings(): Promise<StoredSettings> {
  const rows = await db.settings.toArray();
  const result: StoredSettings = {};
  for (const row of rows) {
    if (row.key === 'modelId' && (row.value === 'deepseek-flash' || row.value === 'mock')) {
      result.modelId = row.value;
    } else if (row.key === 'thinking' && typeof row.value === 'boolean') {
      result.thinking = row.value;
    } else if (row.key === 'apiKey' && typeof row.value === 'string' && row.value.trim()) {
      result.apiKey = row.value;
    } else if (row.key === 'location' && typeof row.value === 'string' && row.value.trim()) {
      result.location = row.value.trim();
    } else if (row.key === 'mode' && (row.value === 'expression' || row.value === 'task')) {
      result.mode = row.value;
    }
  }
  return result;
}

export async function writeSettings(input: SettingsWrite): Promise<void> {
  await db.transaction('rw', db.settings, async () => {
    await db.settings.put({ key: 'modelId', value: input.modelId });
    await db.settings.put({ key: 'thinking', value: input.thinking });
    if (input.apiKey) {
      await db.settings.put({ key: 'apiKey', value: input.apiKey });
    } else {
      await db.settings.delete('apiKey');
    }
    const location = input.location.trim();
    if (location) {
      await db.settings.put({ key: 'location', value: location });
    } else {
      await db.settings.delete('location');
    }
  });
}

export async function deleteApiKey(): Promise<void> {
  await db.settings.delete('apiKey');
}

export async function writeMode(mode: PromptMode): Promise<void> {
  await db.settings.put({ key: 'mode', value: mode });
}

export async function listHistory(): Promise<HistoryEntry[]> {
  return db.history.orderBy('createdAt').reverse().toArray();
}

export async function insertHistory(entry: HistoryEntry): Promise<void> {
  await db.history.add(entry);
}

export async function removeHistory(id: string): Promise<void> {
  await db.history.delete(id);
}

export async function clearHistory(): Promise<void> {
  await db.history.clear();
}
