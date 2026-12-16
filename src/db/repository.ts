import { db, type HistoryEntry, type SettingKey } from './database';
import { isProviderId, type ProviderId } from '../providers/types';
import type { PromptMode } from '../prompts/optimizer';

export interface StoredSettings {
  modelId?: ProviderId;
  thinking?: boolean;
  mode?: PromptMode;
  /** Stored API keys by provider; DeepSeek keeps the legacy `apiKey` key. */
  apiKeys?: Partial<Record<ProviderId, string>>;
  /** Model overrides by provider for providers with user-selectable models. */
  models?: Partial<Record<ProviderId, string>>;
}

export interface SettingsWrite {
  modelId: ProviderId;
  thinking: boolean;
  apiKey: string | null;
  model?: string | null;
}

const API_KEY_KEYS: Partial<Record<ProviderId, SettingKey>> = {
  'deepseek-flash': 'apiKey',
  openai: 'apiKey:openai',
  anthropic: 'apiKey:anthropic',
  qwen: 'apiKey:qwen',
  kimi: 'apiKey:kimi',
};

const MODEL_KEYS: Partial<Record<ProviderId, SettingKey>> = {
  openai: 'model:openai',
  anthropic: 'model:anthropic',
  qwen: 'model:qwen',
  kimi: 'model:kimi',
};

const API_KEY_PROVIDERS: Partial<Record<SettingKey, ProviderId>> = {
  apiKey: 'deepseek-flash',
  'apiKey:openai': 'openai',
  'apiKey:anthropic': 'anthropic',
  'apiKey:qwen': 'qwen',
  'apiKey:kimi': 'kimi',
};

const MODEL_PROVIDERS: Partial<Record<SettingKey, ProviderId>> = {
  'model:openai': 'openai',
  'model:anthropic': 'anthropic',
  'model:qwen': 'qwen',
  'model:kimi': 'kimi',
};

export async function readSettings(): Promise<StoredSettings> {
  const rows = await db.settings.toArray();
  const apiKeys: Partial<Record<ProviderId, string>> = {};
  const models: Partial<Record<ProviderId, string>> = {};
  const result: StoredSettings = { apiKeys, models };
  for (const row of rows) {
    if (row.key === 'modelId' && isProviderId(row.value)) {
      result.modelId = row.value;
    } else if (row.key === 'thinking' && typeof row.value === 'boolean') {
      result.thinking = row.value;
    } else if (
      typeof row.value === 'string' &&
      row.value.trim() &&
      API_KEY_PROVIDERS[row.key]
    ) {
      apiKeys[API_KEY_PROVIDERS[row.key]!] = row.value;
    } else if (
      typeof row.value === 'string' &&
      row.value.trim() &&
      MODEL_PROVIDERS[row.key]
    ) {
      models[MODEL_PROVIDERS[row.key]!] = row.value.trim();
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
    const apiKeySetting = API_KEY_KEYS[input.modelId];
    if (apiKeySetting) {
      if (input.apiKey) {
        await db.settings.put({ key: apiKeySetting, value: input.apiKey });
      } else {
        await db.settings.delete(apiKeySetting);
      }
    }
    const modelSetting = MODEL_KEYS[input.modelId];
    if (modelSetting) {
      const model = input.model?.trim();
      if (model) {
        await db.settings.put({ key: modelSetting, value: model });
      } else {
        await db.settings.delete(modelSetting);
      }
    }
  });
}

export async function deleteApiKey(providerId: ProviderId): Promise<void> {
  const setting = API_KEY_KEYS[providerId];
  if (setting) await db.settings.delete(setting);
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
