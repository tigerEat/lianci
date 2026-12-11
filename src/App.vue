<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import AppHeader from './components/AppHeader.vue';
import ConfirmDialog from './components/ConfirmDialog.vue';
import HistoryPanel from './components/HistoryPanel.vue';
import PromptInput from './components/PromptInput.vue';
import ResultPane from './components/ResultPane.vue';
import SettingsDialog from './components/SettingsDialog.vue';
import { useHistory } from './composables/useHistory';
import { useOptimizer } from './composables/useOptimizer';
import { useSettings } from './composables/useSettings';
import type { HistoryEntry } from './db/database';
import { isPromptVariantReady, type PromptMode } from './prompts/optimizer';
import { toReminderLocale } from './prompts/latest-reminder';
import { getProvider } from './providers/registry';
import type { ProviderId } from './providers/types';

const { t, locale } = useI18n();

const {
  state: settings,
  isKeyReady,
  storageError: settingsStorageError,
  load: loadSettings,
  setMode: persistMode,
} = useSettings();

const {
  entries,
  storageError: historyStorageError,
  load: loadHistory,
  add: addHistory,
  remove: removeHistory,
  clear: clearAllHistory,
} = useHistory();

const { phase, result, error, original, run, cancel, reset, setFromHistory } = useOptimizer();

const input = ref('');
const settingsOpen = ref(false);
const confirmOpen = ref(false);
const historyDialogRef = ref<HTMLDialogElement | null>(null);

const activeHistoryId = ref<string | null>(null);
const resultAt = ref<number | null>(null);
const resultModelId = ref<ProviderId>('deepseek-flash');
const resultMode = ref<PromptMode>('expression');
const saveStatus = ref<'none' | 'saved' | 'failed' | 'fromHistory'>('none');

const taskAvailable = computed(() => isPromptVariantReady('task'));

const storageWarning = computed(
  () => settingsStorageError.value || historyStorageError.value,
);

const canOptimize = computed(
  () =>
    input.value.trim().length > 0 &&
    isKeyReady.value &&
    phase.value !== 'loading' &&
    (settings.mode === 'expression' || taskAvailable.value),
);

const optimizing = computed(() => phase.value === 'loading');
const keyMissing = computed(() => !isKeyReady.value);

onMounted(async () => {
  await Promise.all([loadSettings(), loadHistory()]);
});

watch(
  locale,
  () => {
    document.title = t('app.documentTitle');
  },
  { immediate: true },
);

async function openSettings(): Promise<void> {
  await loadSettings();
  settingsOpen.value = true;
}

async function openHistory(): Promise<void> {
  await loadHistory();
  if (historyDialogRef.value && !historyDialogRef.value.open) {
    historyDialogRef.value.showModal();
  }
}

function closeHistory(): void {
  if (historyDialogRef.value?.open) historyDialogRef.value.close();
}

function onHistoryBackdrop(event: MouseEvent): void {
  if (event.target === historyDialogRef.value) closeHistory();
}

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

async function optimize(): Promise<void> {
  if (!canOptimize.value) return;

  const prompt = input.value.trim();
  const modelId = settings.modelId;
  const mode = settings.mode;
  const provider = getProvider(modelId);
  const response = await run({
    provider,
    prompt,
    apiKey: settings.apiKey,
    thinking: settings.thinking,
    mode,
    locale: toReminderLocale(locale.value),
    location: settings.location,
    timeoutMs: settings.thinking ? 300000 : 60000,
  });

  if (!response) return;

  const entry: HistoryEntry = {
    id: newId(),
    createdAt: Date.now(),
    modelId,
    mode,
    original: prompt,
    optimized: response.text,
    reasoning: response.reasoning,
  };

  const saved = await addHistory(entry);
  resultAt.value = entry.createdAt;
  resultModelId.value = modelId;
  resultMode.value = mode;
  saveStatus.value = saved ? 'saved' : 'failed';
  activeHistoryId.value = saved ? entry.id : null;
}

function cancelOptimize(): void {
  cancel();
}

function retry(): void {
  void optimize();
}

function updateInput(value: string): void {
  input.value = value;
}

function changeMode(mode: PromptMode): void {
  if (mode === 'task' && !taskAvailable.value) return;
  void persistMode(mode);
}

function fillExample(): void {
  input.value = t('input.examplePrompt');
}

function clearWorkspace(): void {
  cancel();
  reset();
  input.value = '';
  activeHistoryId.value = null;
  resultAt.value = null;
  resultMode.value = settings.mode;
  saveStatus.value = 'none';
}

function loadFromHistory(entry: HistoryEntry): void {
  input.value = entry.original;
  setFromHistory(entry);
  resultAt.value = entry.createdAt;
  resultModelId.value = entry.modelId;
  resultMode.value = entry.mode ?? 'expression';
  saveStatus.value = 'fromHistory';
  activeHistoryId.value = entry.id;
  closeHistory();
}

async function deleteEntry(id: string): Promise<void> {
  await removeHistory(id);
  if (activeHistoryId.value === id) {
    activeHistoryId.value = null;
    if (saveStatus.value === 'saved' || saveStatus.value === 'fromHistory') {
      saveStatus.value = 'none';
    }
  }
}

function requestClearHistory(): void {
  closeHistory();
  confirmOpen.value = true;
}

async function confirmClearHistory(): Promise<void> {
  await clearAllHistory();
  activeHistoryId.value = null;
  if (saveStatus.value === 'saved' || saveStatus.value === 'fromHistory') {
    saveStatus.value = 'none';
  }
  confirmOpen.value = false;
}
</script>

<template>
  <div class="app-shell" data-testid="app-shell">
    <AppHeader @open-settings="openSettings" @open-history="openHistory" />

    <p v-if="storageWarning" class="storage-banner" role="status" data-testid="storage-banner">
      {{ t('storage.warning') }}
    </p>

    <main class="workspace" data-testid="workspace">
      <PromptInput
        :model-value="input"
        :can-optimize="canOptimize"
        :optimizing="optimizing"
        :key-missing="keyMissing"
        :mode="settings.mode"
        :task-available="taskAvailable"
        @update:model-value="updateInput"
        @update:mode="changeMode"
        @optimize="optimize"
        @example="fillExample"
        @clear="clearWorkspace"
        @open-settings="openSettings"
      />

      <ResultPane
        :phase="phase"
        :result="result"
        :error="error"
        :original="original"
        :input="input"
        :key-missing="keyMissing"
        :model-id="settings.modelId"
        :result-model-id="resultModelId"
        :result-mode="resultMode"
        :result-at="resultAt"
        :save-status="saveStatus"
        @retry="retry"
        @cancel="cancelOptimize"
        @open-settings="openSettings"
      />

      <aside class="history-rail" :aria-label="t('history.title')" data-testid="history-rail">
        <HistoryPanel
          :entries="entries"
          :active-id="activeHistoryId"
          variant="rail"
          @select="loadFromHistory"
          @delete="deleteEntry"
          @clear="requestClearHistory"
        />
      </aside>
    </main>

    <div class="mobile-actionbar" data-testid="mobile-actionbar">
      <div v-if="keyMissing" class="mobile-hint">
        <span>{{ t('input.keyHint') }}</span>
        <button type="button" class="link-btn" @click="openSettings">
          {{ t('input.openSettings') }}
        </button>
      </div>
      <button
        type="button"
        class="btn btn-primary mobile-optimize"
        data-testid="mobile-optimize"
        :disabled="!canOptimize || optimizing"
        @click="optimize"
      >
        {{ optimizing ? t('input.optimizing') : t('input.optimize') }}
      </button>
    </div>
  </div>

  <dialog
    ref="historyDialogRef"
    class="history-dialog"
    data-testid="history-dialog"
    :aria-label="t('history.title')"
    @click="onHistoryBackdrop"
  >
    <HistoryPanel
      :entries="entries"
      :active-id="activeHistoryId"
      variant="sheet"
      dismissible
      @select="loadFromHistory"
      @delete="deleteEntry"
      @clear="requestClearHistory"
      @close="closeHistory"
    />
  </dialog>

  <SettingsDialog v-if="settingsOpen" @close="settingsOpen = false" />

  <ConfirmDialog
    v-if="confirmOpen"
    :title="t('history.confirmTitle')"
    :body="t('history.confirmBody')"
    :confirm-label="t('history.confirmClear')"
    :cancel-label="t('common.cancel')"
    @confirm="confirmClearHistory"
    @close="confirmOpen = false"
  />
</template>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  height: 100dvh;
  min-height: 0;
  overflow: hidden;
  background: var(--bg);
}

.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 300px;
  flex: 1;
  min-height: 0;
  background: var(--surface);
}

.workspace > * + * {
  border-left: 1px solid var(--border);
}

.history-rail {
  min-height: 0;
  overflow: hidden;
  border-left: 1px solid var(--border);
}

.storage-banner {
  padding: 6px 24px;
  border-bottom: 1px solid var(--border);
  background: var(--surface-raised);
  color: var(--warning);
  font-size: 12px;
  text-align: center;
}

.mobile-actionbar {
  display: none;
}

.history-dialog {
  position: fixed;
  inset: 0 0 0 auto;
  width: 380px;
  max-width: 100%;
  height: 100dvh;
  max-height: 100dvh;
  margin: 0;
  padding: 0;
  border: 0;
  border-left: 1px solid var(--border-strong);
  background: var(--surface-raised);
  color: var(--text-primary);
  box-shadow: var(--shadow);
  overflow: hidden;
  animation: history-slide-in var(--dur-slow) var(--ease);
}

.history-dialog::backdrop {
  background: var(--scrim);
  animation: history-fade-in var(--dur-base) var(--ease);
}

@keyframes history-slide-in {
  from {
    opacity: 0.4;
    transform: translateX(24px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes history-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (min-width: 1280px) {
  .history-rail {
    border-left: 1px solid var(--border);
  }
}

@media (max-width: 1279px) {
  .workspace {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }

  .history-rail {
    display: none;
  }
}

@media (max-width: 767px) {
  .app-shell {
    height: auto;
    min-height: 100dvh;
    overflow: visible;
  }

  .workspace {
    display: flex;
    flex-direction: column;
    flex: none;
    padding-bottom: 96px;
  }

  .workspace > * + * {
    border-left: 0;
    border-top: 1px solid var(--border);
  }

  .history-rail {
    display: none;
  }

  .storage-banner {
    padding: 6px 16px;
  }

  .mobile-actionbar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 15;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px 16px calc(8px + env(safe-area-inset-bottom));
    border-top: 1px solid var(--border);
    background: var(--surface-raised);
  }

  .mobile-hint {
    display: flex;
    align-items: baseline;
    gap: 6px;
    color: var(--text-muted);
    font-size: 11px;
  }

  .mobile-optimize {
    width: 100%;
    height: 44px;
  }

  .history-dialog {
    inset: auto 0 0 0;
    width: 100%;
    height: 80dvh;
    border-left: 0;
    border-top: 1px solid var(--border-strong);
    border-radius: 12px 12px 0 0;
    animation: history-sheet-in var(--dur-slow) var(--ease);
  }

  @keyframes history-sheet-in {
    from {
      opacity: 0.4;
      transform: translateY(24px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}
</style>
