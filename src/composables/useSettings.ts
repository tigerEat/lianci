import { computed, reactive, ref } from 'vue';
import type { ProviderId } from '../providers/types';
import { PROVIDER_IDS } from '../providers/types';
import { getProvider } from '../providers/registry';
import type { PromptMode } from '../prompts/optimizer';
import { ensureDatabase } from '../db/database';
import { deleteApiKey, readSettings, writeMode, writeSettings } from '../db/repository';

const state = reactive({
  modelId: 'deepseek-flash' as ProviderId,
  thinking: false,
  mode: 'expression' as PromptMode,
});

/** Session API keys by provider; a remembered key is also written to IndexedDB. */
const credentials = reactive<Partial<Record<ProviderId, string>>>({});
const storedKeys = reactive<Partial<Record<ProviderId, boolean>>>({});
/** User overrides for the API model of providers that allow choosing one. */
const models = reactive<Partial<Record<ProviderId, string>>>({});

const ready = ref(false);
const storageError = ref(false);

function apiKeyFor(providerId: ProviderId): string {
  return credentials[providerId] ?? '';
}

function modelFor(providerId: ProviderId): string {
  const provider = getProvider(providerId);
  if (!provider.defaultModel) return '';
  return models[providerId]?.trim() || provider.defaultModel;
}

function hasStoredKeyFor(providerId: ProviderId): boolean {
  return storedKeys[providerId] === true;
}

const isKeyReady = computed(() => {
  const provider = getProvider(state.modelId);
  return !provider.requiresApiKey || apiKeyFor(state.modelId).trim().length > 0;
});

let memoryOnly = false;
let loadPromise: Promise<void> | null = null;

async function load(): Promise<void> {
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    const ok = await ensureDatabase();
    if (!ok) {
      storageError.value = true;
      memoryOnly = true;
      ready.value = true;
      return;
    }
    try {
      const stored = await readSettings();
      if (stored.modelId) state.modelId = stored.modelId;
      if (typeof stored.thinking === 'boolean') state.thinking = stored.thinking;
      if (stored.mode) state.mode = stored.mode;
      for (const providerId of PROVIDER_IDS) {
        const key = stored.apiKeys?.[providerId];
        if (key) {
          credentials[providerId] = key;
          storedKeys[providerId] = true;
        }
        const model = stored.models?.[providerId];
        if (model) models[providerId] = model;
      }
    } catch {
      storageError.value = true;
      memoryOnly = true;
    } finally {
      ready.value = true;
    }
  })();
  return loadPromise;
}

async function save(draft: {
  modelId: ProviderId;
  thinking: boolean;
  key: string;
  remember: boolean;
  model?: string;
}): Promise<void> {
  const provider = getProvider(draft.modelId);
  const key = draft.key.trim();
  const model = provider.defaultModel ? (draft.model ?? '').trim() : null;
  const remembered = provider.requiresApiKey && draft.remember && key.length > 0;

  state.modelId = draft.modelId;
  state.thinking = draft.thinking;
  credentials[draft.modelId] = key;
  if (model) models[draft.modelId] = model;

  if (memoryOnly) {
    storedKeys[draft.modelId] = remembered;
    return;
  }

  try {
    await writeSettings({
      modelId: draft.modelId,
      thinking: draft.thinking,
      apiKey: provider.requiresApiKey && draft.remember && key ? key : null,
      model,
    });
    storedKeys[draft.modelId] = remembered;
  } catch (error) {
    storageError.value = true;
    throw error;
  }
}

async function clearStoredKey(providerId: ProviderId): Promise<void> {
  storedKeys[providerId] = false;
  credentials[providerId] = '';
  if (memoryOnly) return;
  try {
    await deleteApiKey(providerId);
  } catch {
    storageError.value = true;
  }
}

/** Persists the selected prompt mode; the UI stays usable if storage fails. */
async function setMode(mode: PromptMode): Promise<void> {
  state.mode = mode;
  if (memoryOnly) return;
  try {
    await writeMode(mode);
  } catch {
    storageError.value = true;
  }
}

export function useSettings() {
  return {
    state,
    ready,
    storageError,
    isKeyReady,
    apiKeyFor,
    modelFor,
    hasStoredKeyFor,
    load,
    save,
    clearStoredKey,
    setMode,
  };
}
