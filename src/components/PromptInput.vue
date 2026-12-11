<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { PromptMode } from '../prompts/optimizer';

const props = defineProps<{
  modelValue: string;
  canOptimize: boolean;
  optimizing: boolean;
  keyMissing: boolean;
  mode: PromptMode;
  taskAvailable: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
  'update:mode': [value: PromptMode];
  optimize: [];
  example: [];
  clear: [];
  'open-settings': [];
}>();

const { t } = useI18n();

const charCount = computed(() => Array.from(props.modelValue).length);
const countLabel = computed(() =>
  charCount.value === 1
    ? t('input.countOne', { n: 1 })
    : t('input.count', { n: charCount.value }),
);

function onInput(event: Event): void {
  emit('update:modelValue', (event.target as HTMLTextAreaElement).value);
}

function selectMode(next: PromptMode): void {
  if (next === 'task' && !props.taskAvailable) return;
  if (next !== props.mode) emit('update:mode', next);
}

function onKeydown(event: KeyboardEvent): void {
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault();
    if (props.canOptimize && !props.optimizing) emit('optimize');
  }
}
</script>

<template>
  <section class="pane prompt-pane" data-testid="prompt-pane">
    <div class="pane-head">
      <label class="pane-title" for="prompt-input">{{ t('input.title') }}</label>
      <div class="head-tools">
        <div class="mode-switch" role="group" :aria-label="t('mode.label')" data-testid="mode-switch">
          <button
            type="button"
            data-testid="mode-expression"
            :class="{ selected: mode === 'expression' }"
            :aria-pressed="mode === 'expression'"
            :title="t('mode.expressionHint')"
            @click="selectMode('expression')"
          >
            {{ t('mode.expression') }}
          </button>
          <button
            type="button"
            data-testid="mode-task"
            :class="{ selected: mode === 'task' }"
            :aria-pressed="mode === 'task'"
            :disabled="!taskAvailable"
            :title="taskAvailable ? t('mode.taskHint') : t('mode.taskPending')"
            @click="selectMode('task')"
          >
            {{ t('mode.task') }}
          </button>
        </div>
        <span id="prompt-count" class="count" data-testid="char-count">{{ countLabel }}</span>
      </div>
    </div>

    <div class="prompt-field">
      <textarea
        id="prompt-input"
        data-testid="prompt-input"
        :value="modelValue"
        :placeholder="t('input.placeholder')"
        spellcheck="false"
        aria-describedby="prompt-count"
        @input="onInput"
        @keydown="onKeydown"
      ></textarea>
    </div>

    <div class="pane-foot">
      <div class="foot-links">
        <button v-if="!modelValue" type="button" class="link-btn" data-testid="input-reset" @click="emit('example')">
          {{ t('input.example') }}
        </button>
        <button v-else type="button" class="link-btn" data-testid="input-reset" @click="emit('clear')">
          {{ t('input.clear') }}
        </button>
      </div>

      <div class="optimize-group">
        <template v-if="keyMissing && !optimizing">
          <span class="hint" data-testid="key-hint">{{ t('input.keyHint') }}</span>
          <button type="button" class="link-btn" @click="emit('open-settings')">
            {{ t('input.openSettings') }}
          </button>
        </template>
        <span v-else-if="canOptimize && !optimizing" class="shortcut">{{ t('input.shortcut') }}</span>
        <button
          type="button"
          class="btn btn-primary btn-lg"
          data-testid="optimize-button"
          :disabled="!canOptimize || optimizing"
          @click="emit('optimize')"
        >
          {{ optimizing ? t('input.optimizing') : t('input.optimize') }}
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.prompt-pane {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 24px;
}

.pane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 26px;
}

.head-tools {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.mode-switch {
  display: flex;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.mode-switch button {
  height: 24px;
  padding: 0 9px;
  border: 0;
  background: transparent;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1;
  white-space: nowrap;
  transition: background-color var(--dur-fast) var(--ease), color var(--dur-fast) var(--ease);
}

.mode-switch button + button {
  border-left: 1px solid var(--border);
}

.mode-switch button:hover:not(:disabled):not(.selected) {
  background: var(--interactive-hover);
  color: var(--text-secondary);
}

.mode-switch button.selected {
  background: var(--brand);
  color: var(--on-brand);
}

.mode-switch button:disabled {
  color: var(--text-disabled);
  cursor: not-allowed;
}

.pane-title {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.count {
  color: var(--text-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.prompt-field {
  display: flex;
  flex: 1;
  min-height: 0;
  margin-top: 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-inset);
  transition: border-color var(--dur-fast) var(--ease), box-shadow var(--dur-fast) var(--ease);
}

.prompt-field:focus-within {
  border-color: var(--border-strong);
  box-shadow: inset 0 0 0 1px var(--border-strong);
}

textarea {
  flex: 1;
  width: 100%;
  min-height: 0;
  padding: 16px;
  border: 0;
  outline: 0;
  resize: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 15px;
  line-height: 1.65;
  caret-color: var(--brand-text);
}

textarea::placeholder {
  color: var(--text-muted);
}

.pane-foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding-top: 12px;
}

.foot-links {
  display: flex;
  align-items: center;
  gap: 12px;
}

.optimize-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.hint {
  color: var(--text-muted);
  font-size: 11px;
}

.shortcut {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 11px;
}

@media (max-width: 767px) {
  .prompt-pane {
    padding: 16px;
  }

  .prompt-field {
    flex: none;
    min-height: 176px;
  }

  .optimize-group {
    display: none;
  }

  .pane-foot {
    align-items: center;
  }
}
</style>
