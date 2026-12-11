<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import type { OptimizePhase } from '../composables/useOptimizer';
import type { PromptMode } from '../prompts/optimizer';
import type { OptimizeResult, ProviderId } from '../providers/types';
import type { AppError } from '../utils/errors';
import { copyText } from '../utils/clipboard';
import { formatTime } from '../utils/format';
import BrandMark from './BrandMark.vue';
import Icon from './Icon.vue';

const props = defineProps<{
  phase: OptimizePhase;
  result: OptimizeResult | null;
  error: AppError | null;
  original: string;
  input: string;
  keyMissing: boolean;
  modelId: ProviderId;
  resultModelId: ProviderId;
  resultMode: PromptMode;
  resultAt: number | null;
  saveStatus: 'none' | 'saved' | 'failed' | 'fromHistory';
}>();

const emit = defineEmits<{
  retry: [];
  cancel: [];
  'open-settings': [];
}>();

const { t, locale } = useI18n();

const copyState = ref<'idle' | 'copied' | 'failed'>('idle');
let copyTimer: number | null = null;

watch(
  () => props.result,
  () => {
    copyState.value = 'idle';
    if (copyTimer !== null) {
      window.clearTimeout(copyTimer);
      copyTimer = null;
    }
  },
);

const modelLabel = computed(() => t('models.' + props.resultModelId));

const displayTime = computed(() =>
  props.resultAt !== null ? formatTime(props.resultAt, locale.value) : '',
);

const metaText = computed(() => {
  if (props.phase === 'loading') return t('result.metaLoading');
  if (props.phase === 'error') {
    return props.error?.status ? `HTTP ${props.error.status}` : t('result.metaError');
  }
  if (props.phase === 'success') {
    if (props.input.trim() !== props.original.trim()) return t('result.changed');
    const parts = [modelLabel.value];
    if (displayTime.value) parts.push(displayTime.value);
    if (props.saveStatus === 'fromHistory') parts.push(t('result.fromHistory'));
    return parts.join(' · ');
  }
  return t('result.metaEmpty');
});

const errorMessage = computed(() => (props.error ? t('errors.' + props.error.code) : ''));

const errorDetails = computed(() => {
  const parts: string[] = [];
  if (props.error?.status) parts.push(`HTTP ${props.error.status}`);
  if (props.error?.detail) parts.push(props.error.detail);
  return parts.join('\n');
});

const showSettingsAction = computed(
  () => props.phase === 'error' && (props.error?.code === 'auth' || props.error?.code === 'balance'),
);

const canRetry = computed(() => props.input.trim().length > 0 && !props.keyMissing);

const copyLabel = computed(() => {
  if (copyState.value === 'copied') return t('result.copied');
  if (copyState.value === 'failed') return t('result.copyFailed');
  return t('result.copy');
});

const copyIcon = computed(() => {
  if (copyState.value === 'copied') return 'check';
  if (copyState.value === 'failed') return 'alert';
  return 'copy';
});

async function onCopy(): Promise<void> {
  if (!props.result || props.phase !== 'success') return;
  const ok = await copyText(props.result.text);
  copyState.value = ok ? 'copied' : 'failed';
  if (copyTimer !== null) window.clearTimeout(copyTimer);
  copyTimer = window.setTimeout(() => {
    copyState.value = 'idle';
    copyTimer = null;
  }, 1500);
}
</script>

<template>
  <section class="pane result-pane" aria-labelledby="result-title" data-testid="result-pane">
    <div class="pane-head result-head">
      <div class="result-title-wrap">
        <h2 id="result-title" class="pane-title">{{ t('result.title') }}</h2>
        <span
          v-if="phase === 'success'"
          class="mode-chip"
          data-testid="result-mode-chip"
          :class="{ 'is-task': resultMode === 'task' }"
        >
          {{ t('mode.' + resultMode) }}
        </span>
        <span class="result-meta" data-testid="result-meta">{{ metaText }}</span>
      </div>

      <button
        type="button"
        class="btn btn-ghost btn-sm copy-btn"
        data-testid="copy-button"
        :class="{ 'is-copied': copyState === 'copied', 'is-failed': copyState === 'failed' }"
        :disabled="phase !== 'success' || !result"
        @click="onCopy"
      >
        <Icon :name="copyIcon" :size="15" />
        <span>{{ copyLabel }}</span>
      </button>
    </div>

    <div class="result-body" :class="{ 'is-success': phase === 'success' }">
      <div class="proof-margin" aria-hidden="true">
        <span class="proof-mark"><BrandMark :size="14" dot /></span>
      </div>

      <div class="result-scroll" aria-live="polite">
        <div v-if="phase === 'idle'" class="state state-empty" data-testid="result-empty">
          <h3>{{ t('result.emptyTitle') }}</h3>
          <p>{{ t('result.emptyBody') }}</p>
          <button
            v-if="keyMissing"
            type="button"
            class="btn btn-secondary btn-sm empty-link"
            data-testid="result-open-settings"
            @click="emit('open-settings')"
          >
            {{ t('result.openSettings') }}
          </button>
        </div>

        <div v-else-if="phase === 'loading'" class="state state-loading" aria-busy="true" data-testid="result-loading">
          <div class="loading-row">
            <span class="spinner" aria-hidden="true"></span>
            <span>{{ t('result.metaLoading') }}</span>
          </div>
          <div class="skeleton-lines" aria-hidden="true">
            <span class="skel w92"></span>
            <span class="skel w86"></span>
            <span class="skel w96"></span>
            <span class="skel w72"></span>
            <span class="skel w82"></span>
            <span class="skel w40"></span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm loading-cancel" data-testid="cancel-button" @click="emit('cancel')">
            {{ t('result.cancel') }}
          </button>
        </div>

        <div v-else-if="phase === 'success' && result" class="state state-success" data-testid="result-success">
          <pre class="result-text" data-testid="result-text">{{ result.text }}</pre>

          <p v-if="result.truncated" class="warning-line" role="status" data-testid="truncated-warning">
            <Icon name="alert" :size="14" />
            <span>{{ t('result.truncated') }}</span>
          </p>

          <p v-if="saveStatus === 'saved'" class="save-note" data-testid="save-status" data-status="saved">
            <Icon name="check" :size="14" />
            <span>{{ t('result.saved') }}</span>
          </p>
          <p v-else-if="saveStatus === 'failed'" class="save-note is-warning" role="status" data-testid="save-status" data-status="failed">
            <Icon name="alert" :size="14" />
            <span>{{ t('result.saveFailed') }}</span>
          </p>

          <details v-if="result.reasoning" class="reasoning" data-testid="reasoning">
            <summary>
              <span>{{ t('result.reasoning') }}</span>
              <Icon name="chevron" :size="15" />
            </summary>
            <pre class="reasoning-text" data-testid="reasoning-text">{{ result.reasoning }}</pre>
          </details>
        </div>

        <div v-else-if="phase === 'error' && error" class="state state-error" data-testid="result-error">
          <h3 class="error-title">
            <Icon name="alert" :size="17" />
            <span>{{ t('result.errorTitle') }}</span>
          </h3>
          <p class="error-message" data-testid="error-message">{{ errorMessage }}</p>

          <details v-if="errorDetails" class="error-details" data-testid="error-details">
            <summary>{{ t('result.details') }}</summary>
            <pre>{{ errorDetails }}</pre>
          </details>

          <div class="error-actions">
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              data-testid="retry-button"
              :disabled="!canRetry"
              @click="emit('retry')"
            >
              {{ t('result.retry') }}
            </button>
            <button
              v-if="showSettingsAction"
              type="button"
              class="btn btn-primary btn-sm"
              data-testid="result-open-settings"
              @click="emit('open-settings')"
            >
              {{ t('result.openSettings') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.result-pane {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 24px 24px 24px 20px;
  border-left: 1px solid var(--border);
}

.pane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 26px;
}

.result-title-wrap {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
  min-width: 0;
}

.pane-title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.result-meta {
  color: var(--text-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.mode-chip {
  padding: 0 5px;
  border: 1px solid var(--border);
  border-radius: 3px;
  color: var(--text-muted);
  font-size: 10px;
  line-height: 1.5;
  white-space: nowrap;
}

.mode-chip.is-task {
  border-color: var(--border-brand);
  color: var(--brand-text);
}

.copy-btn {
  flex: 0 0 auto;
}

.copy-btn.is-copied {
  color: var(--success);
}

.copy-btn.is-failed {
  color: var(--danger);
}

.result-body {
  display: flex;
  flex: 1;
  min-height: 0;
  margin-top: 16px;
}

.proof-margin {
  position: relative;
  flex: 0 0 28px;
  width: 28px;
}

.proof-margin::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 0;
  height: 100%;
  border-right: 1px dashed var(--seam);
  transform-origin: top;
}

.proof-mark {
  position: absolute;
  top: 0;
  left: 0;
  display: block;
  color: var(--text-muted);
  --mark-dot: var(--text-muted);
  background: var(--surface);
}

.is-success .proof-mark {
  color: var(--brand-text);
  --mark-dot: var(--seal-dot);
  animation: stamp var(--dur-base) var(--ease) both;
}

.is-success .proof-margin::after {
  border-right-color: var(--seam-active);
  animation: drawline var(--dur-slow) var(--ease) both;
}

.result-scroll {
  flex: 1;
  min-width: 0;
  padding-left: 20px;
  overflow: auto;
}

.state-empty h3,
.state-error h3 {
  margin: 0 0 6px;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.state-empty p,
.state-error p {
  margin: 0;
  max-width: 42ch;
  color: var(--text-muted);
  font-size: 13px;
  line-height: 1.6;
}

.empty-link {
  margin-top: 16px;
}

.loading-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
  color: var(--text-muted);
  font-size: 12px;
}

.skeleton-lines {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 18px;
}

.skel {
  display: block;
  height: 12px;
  border-radius: 2px;
  background: var(--interactive-active);
  animation: pulse 1.4s ease-in-out infinite;
}

.skel.w92 {
  width: 92%;
}

.skel.w86 {
  width: 86%;
}

.skel.w96 {
  width: 96%;
}

.skel.w72 {
  width: 72%;
}

.skel.w82 {
  width: 82%;
}

.skel.w40 {
  width: 40%;
}

.result-text {
  margin: 0;
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.warning-line,
.save-note {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
  font-size: 11px;
}

.warning-line {
  color: var(--warning);
}

.save-note {
  color: var(--success);
  margin-top: 18px;
}

.save-note.is-warning {
  color: var(--warning);
}

.reasoning {
  margin-top: 20px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.reasoning summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  list-style: none;
  color: var(--text-secondary);
  font-size: 12px;
}

.reasoning summary::-webkit-details-marker {
  display: none;
}

.reasoning summary :deep(svg) {
  transition: transform var(--dur-base) var(--ease);
}

.reasoning[open] summary :deep(svg) {
  transform: rotate(180deg);
}

.reasoning-text {
  margin: 10px 0 0;
  max-height: 240px;
  overflow: auto;
  color: var(--text-muted);
  font-family: var(--font-sans);
  font-size: 12px;
  line-height: 1.7;
  white-space: pre-wrap;
}

.error-title {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--danger);
}

.error-message {
  color: var(--text-secondary) !important;
}

.error-details {
  margin-top: 14px;
}

.error-details summary {
  cursor: pointer;
  color: var(--text-muted);
  font-size: 12px;
}

.error-details pre {
  margin: 8px 0 0;
  padding: 8px;
  max-height: 140px;
  overflow: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-inset);
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.error-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}

@keyframes stamp {
  from {
    opacity: 0.2;
    transform: scale(0.82);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes drawline {
  from {
    transform: scaleY(0);
  }
  to {
    transform: scaleY(1);
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.5;
  }
  50% {
    opacity: 1;
  }
}

@media (max-width: 767px) {
  .result-pane {
    padding: 16px;
    border-left: 0;
    border-top: 1px solid var(--border);
  }

  .result-body {
    display: block;
    margin-top: 12px;
  }

  .proof-margin {
    width: auto;
    height: 16px;
    flex: none;
    margin-bottom: 10px;
    border-top: 1px dashed var(--seam);
  }

  .is-success .proof-margin {
    border-top-color: var(--seam-active);
  }

  .proof-margin::after {
    display: none;
  }

  .proof-mark {
    position: static;
    display: block;
    margin-top: -7px;
    width: 14px;
  }

  .result-scroll {
    padding-left: 0;
    overflow: visible;
  }

  .result-text {
    font-size: 15px;
  }
}
</style>
