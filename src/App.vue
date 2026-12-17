<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import AppHeader from './components/AppHeader.vue';
import ConfirmDialog from './components/ConfirmDialog.vue';
import HistoryPanel from './components/HistoryPanel.vue';
import PromptInput from './components/PromptInput.vue';
import ResultPane from './components/ResultPane.vue';
import SettingsDialog from './components/SettingsDialog.vue';
import { useHistory } from './composables/useHistory';
import { useOptimizer } from './composables/useOptimizer';
import { usePaneResize } from './composables/usePaneResize';
import { useSettings } from './composables/useSettings';
import type { HistoryEntry } from './db/database';
import { PROMPT_VARIANTS, isPromptVariantReady, type PromptMode } from './prompts/optimizer';
import { getProvider } from './providers/registry';
import type { ProviderId } from './providers/types';

const { t, locale } = useI18n();

const {
  state: settings,
  isKeyReady,
  storageError: settingsStorageError,
  load: loadSettings,
  apiKeyFor,
  modelFor,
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

const { phase, result, error, original, liveReasoning, liveText, run, cancel, reset, setFromHistory } =
  useOptimizer();

const input = ref('');
const settingsOpen = ref(false);
const confirmOpen = ref(false);
const historyDialogRef = ref<HTMLDialogElement | null>(null);
const splitEl = ref<HTMLElement | null>(null);

const {
  style: splitStyle,
  isDragging: isResizing,
  aria: splitAria,
  onPointerDown: onResizePointerDown,
  onPointerMove: onResizePointerMove,
  onPointerEnd: onResizePointerEnd,
  onLostPointerCapture: onResizeLostCapture,
  onKeydown: onResizeKeydown,
  reset: resetSplit,
} = usePaneResize(splitEl);

const activeHistoryId = ref<string | null>(null);
const resultAt = ref<number | null>(null);
const resultModelId = ref<ProviderId>('deepseek-flash');
const resultModelName = ref('');
const resultMode = ref<PromptMode>('expression');
const resultPromptVersion = ref<string | undefined>(undefined);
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
  window.addEventListener('keydown', onWindowKeydown);
  await Promise.all([loadSettings(), loadHistory()]);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onWindowKeydown);
});

/** Esc stops an in-flight request; dialogs keep priority over the shortcut. */
function onWindowKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || event.defaultPrevented) return;
  if (phase.value !== 'loading') return;
  if (document.querySelector('dialog[open]')) return;
  event.preventDefault();
  cancel();
}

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
  const modelName = modelFor(modelId);
  const mode = settings.mode;
  const promptVersion = PROMPT_VARIANTS[mode];
  const provider = getProvider(modelId);
  const response = await run({
    provider,
    prompt,
    apiKey: apiKeyFor(modelId),
    model: modelName || undefined,
    thinking: settings.thinking,
    mode,
    timeoutMs: settings.thinking ? 300000 : 60000,
  });

  if (!response) return;

  const entry: HistoryEntry = {
    id: newId(),
    createdAt: Date.now(),
    modelId,
    model: modelName || undefined,
    mode,
    promptId: promptVersion.promptId,
    promptVersion: promptVersion.version,
    original: prompt,
    optimized: response.text,
    reasoning: response.reasoning,
  };

  const saved = await addHistory(entry);
  resultAt.value = entry.createdAt;
  resultModelId.value = modelId;
  resultModelName.value = modelName;
  resultMode.value = mode;
  resultPromptVersion.value = promptVersion.version;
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
  resultPromptVersion.value = undefined;
  saveStatus.value = 'none';
}

function loadFromHistory(entry: HistoryEntry): void {
  input.value = entry.original;
  setFromHistory(entry);
  resultAt.value = entry.createdAt;
  resultModelId.value = entry.modelId;
  resultModelName.value = entry.model ?? '';
  resultMode.value = entry.mode ?? 'expression';
  resultPromptVersion.value = entry.promptVersion;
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
    <div class="atmos-overlay" aria-hidden="true"></div>
    <AppHeader @open-settings="openSettings" @open-history="openHistory" />

    <p v-if="storageWarning" class="storage-banner" role="status" data-testid="storage-banner">
      {{ t('storage.warning') }}
    </p>

    <main class="workspace" :class="{ 'is-resizing': isResizing }" data-testid="workspace">
      <div ref="splitEl" class="split-panes" :style="splitStyle">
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

        <div
          class="pane-resizer"
          :class="{ 'is-active': isResizing }"
          role="separator"
          tabindex="0"
          aria-orientation="vertical"
          :aria-label="t('layout.resizeHandle')"
          :aria-valuemin="splitAria.min"
          :aria-valuemax="splitAria.max"
          :aria-valuenow="splitAria.now"
          :aria-valuetext="
            t('layout.resizeValue', {
              input: splitAria.now,
              result: 100 - splitAria.now,
            })
          "
          data-testid="pane-resizer"
          @pointerdown="onResizePointerDown"
          @pointermove="onResizePointerMove"
          @pointerup="onResizePointerEnd"
          @pointercancel="onResizePointerEnd"
          @lostpointercapture="onResizeLostCapture"
          @keydown="onResizeKeydown"
          @dblclick.prevent="resetSplit"
        ></div>

        <ResultPane
          :phase="phase"
          :result="result"
          :error="error"
          :original="original"
          :input="input"
          :key-missing="keyMissing"
          :model-id="settings.modelId"
          :model-name="modelFor(settings.modelId)"
          :result-model-id="resultModelId"
          :result-model-name="resultModelName"
          :result-mode="resultMode"
          :result-prompt-version="resultPromptVersion"
          :result-at="resultAt"
          :save-status="saveStatus"
          :stream-reasoning="liveReasoning"
          :stream-text="liveText"
          @retry="retry"
          @cancel="cancelOptimize"
          @open-settings="openSettings"
        />
      </div>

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
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) var(--layout-rail-w);
  flex: 1;
  min-height: 0;
  background-color: var(--surface);
  background-image: var(--atmos-wash), var(--atmos-grain);
  background-size: cover, 192px 192px;
  background-blend-mode: normal, soft-light;
}

.split-panes {
  /* usePaneResize supplies all three custom properties inline so JS bounds
     and the CSS track share the same minimums. */
  --pane-prompt-track: clamp(
    var(--pane-prompt-min),
    var(--pane-prompt-ratio),
    calc(100% - var(--pane-result-min))
  );

  position: relative;
  display: grid;
  grid-template-columns: var(--pane-prompt-track) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  min-width: 0;
  min-height: 0;
}

.split-panes > .result-pane,
.history-rail {
  border-left: 1px solid var(--border-hairline);
}

/* UNCANNY: each pane divider is echoed one pixel inside the seam, so the
   grid never quite closes. Purely decorative, never on the content layer. */
[data-system='uncanny'] .split-panes > .result-pane,
[data-system='uncanny'] .history-rail {
  box-shadow: inset 1px 0 0 var(--sig-rule);
}

.pane-resizer {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--pane-prompt-track);
  z-index: 4;
  width: 18px;
  transform: translateX(-50%);
  cursor: col-resize;
  touch-action: none;
  user-select: none;
}

.workspace.is-resizing,
.workspace.is-resizing * {
  cursor: col-resize !important;
  user-select: none !important;
}

.history-rail {
  min-height: 0;
  overflow: hidden;
  background: var(--atmos-rail-veil);
}

.storage-banner {
  padding: 7px 24px;
  border-top: 1px solid var(--border-hairline);
  border-bottom: 1px solid var(--border);
  background: var(--warning-soft);
  color: var(--warning);
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  letter-spacing: 0.03em;
  text-align: center;
}

.mobile-actionbar {
  display: none;
}

.history-dialog {
  position: fixed;
  inset: 0 0 0 auto;
  width: 388px;
  max-width: 100%;
  height: 100dvh;
  max-height: 100dvh;
  margin: 0;
  padding: 0;
  border: 0;
  border-left: 1px solid var(--dialog-border);
  background-color: var(--dialog-bg);
  background-image:
    var(--sig-spine),
    var(--atmos-grain);
  background-size: 1px 100%, 192px 192px;
  background-blend-mode: normal, soft-light;
  color: var(--text-primary);
  box-shadow: var(--dialog-shadow);
  overflow: hidden;
  animation: history-slide-in var(--dur-panel) var(--ease);
}

.history-dialog::backdrop {
  background: var(--dialog-scrim);
  animation: history-fade-in var(--dur-base) var(--ease);
}

@keyframes history-slide-in {
  from {
    opacity: 0.4;
    transform: translateX(22px);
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

@media (max-width: 1279px) {
  .workspace {
    grid-template-columns: minmax(0, 1fr);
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
    padding-bottom: 104px;
    background-size: cover, 160px 160px;
  }

  .split-panes {
    display: flex;
    flex-direction: column;
  }

  .split-panes > .result-pane {
    border-left: 0;
    border-top: 1px solid var(--border);
  }

  .pane-resizer {
    display: none;
  }

  .history-rail {
    display: none;
  }

  .storage-banner {
    padding: 7px 16px;
  }

  .mobile-actionbar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 15;
    display: flex;
    flex-direction: column;
    gap: 7px;
    padding: 9px 16px calc(9px + env(safe-area-inset-bottom));
    border-top: 1px solid var(--border-strong);
    background-color: var(--surface-overlay);
    background-image: var(--atmos-grain);
    background-size: 192px 192px;
    background-blend-mode: soft-light;
    box-shadow: var(--shadow-mobile-bar);
  }

  .mobile-actionbar::before {
    content: '';
    position: absolute;
    top: -1px;
    left: 16px;
    width: 42px;
    height: 1px;
    background: var(--brand);
  }

  .mobile-hint {
    display: flex;
    align-items: baseline;
    gap: 6px;
    color: var(--text-muted);
    font-size: var(--text-xs);
  }

  .mobile-optimize {
    width: 100%;
    height: 44px;
  }

  .history-dialog {
    inset: auto 0 0 0;
    width: 100%;
    height: 82dvh;
    border-left: 0;
    border-top: 1px solid var(--dialog-border);
    border-radius: 4px 4px 0 0;
    animation: history-sheet-in var(--dur-panel) var(--ease);
  }

  @keyframes history-sheet-in {
    from {
      opacity: 0.4;
      transform: translateY(22px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}
</style>
