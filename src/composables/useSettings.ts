import { computed, reactive, ref } from 'vue';
import type { ProviderId } from '../providers/types';
import type { PromptMode } from '../prompts/optimizer';
import { ensureDatabase } from '../db/database';
import { deleteApiKey, readSettings, writeMode, writeSettings } from '../db/repository';

const state = reactive({
  modelId: 'deepseek-flash' as ProviderId,
  thinking: false,
  apiKey: '',
  location: '',
  mode: 'expression' as PromptMode,
});

const ready = ref(false);
const hasStoredKey = ref(false);
const storageError = ref(false);
const isKeyReady = computed(() => state.modelId === 'mock' || state.apiKey.trim().length > 0);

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
      if (stored.location) state.location = stored.location;
      if (stored.mode) state.mode = stored.mode;
      if (stored.apiKey) {
        state.apiKey = stored.apiKey;
        hasStoredKey.value = true;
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
  location: string;
}): Promise<void> {
  const key = draft.key.trim();
  state.modelId = draft.modelId;
  state.thinking = draft.thinking;
  state.apiKey = key;
  state.location = draft.location.trim();

  if (memoryOnly) {
    hasStoredKey.value = draft.remember && key.length > 0;
    return;
  }

  try {
    await writeSettings({
      modelId: state.modelId,
      thinking: state.thinking,
      apiKey: draft.remember && key ? key : null,
      location: state.location,
    });
    hasStoredKey.value = draft.remember && key.length > 0;
  } catch (error) {
    storageError.value = true;
    throw error;
  }
}

async function clearStoredKey(): Promise<void> {
  hasStoredKey.value = false;
  state.apiKey = '';
  if (memoryOnly) return;
  try {
    await deleteApiKey();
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
    hasStoredKey,
    storageError,
    isKeyReady,
    load,
    save,
    clearStoredKey,
    setMode,
  };
}
