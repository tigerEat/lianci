import { ref } from 'vue';
import { ensureDatabase, type HistoryEntry } from '../db/database';
import {
  clearHistory as clearHistoryRows,
  insertHistory,
  listHistory,
  removeHistory,
} from '../db/repository';

const entries = ref<HistoryEntry[]>([]);
const ready = ref(false);
const storageError = ref(false);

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
      entries.value = await listHistory();
    } catch {
      storageError.value = true;
      memoryOnly = true;
    } finally {
      ready.value = true;
    }
  })();
  return loadPromise;
}

async function add(entry: HistoryEntry): Promise<boolean> {
  entries.value = [entry, ...entries.value];
  if (memoryOnly) return false;
  try {
    await insertHistory(entry);
    return true;
  } catch {
    storageError.value = true;
    memoryOnly = true;
    return false;
  }
}

async function remove(id: string): Promise<void> {
  entries.value = entries.value.filter((entry) => entry.id !== id);
  if (memoryOnly) return;
  try {
    await removeHistory(id);
  } catch {
    storageError.value = true;
  }
}

async function clear(): Promise<void> {
  entries.value = [];
  if (memoryOnly) return;
  try {
    await clearHistoryRows();
  } catch {
    storageError.value = true;
  }
}

export function useHistory() {
  return {
    entries,
    ready,
    storageError,
    load,
    add,
    remove,
    clear,
  };
}
