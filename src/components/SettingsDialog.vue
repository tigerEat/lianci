<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useSettings } from '../composables/useSettings';
import { useTheme, type ThemeMode } from '../composables/useTheme';
import { setLocale, type Locale } from '../i18n';
import { buildLatestReminder, toReminderLocale } from '../prompts/latest-reminder';
import { PROMPT_MODES, PROMPT_VARIANTS } from '../prompts/optimizer';
import type { ProviderId } from '../providers/types';
import Icon from './Icon.vue';

const emit = defineEmits<{
  close: [];
}>();

const { t, locale } = useI18n();
const { state, hasStoredKey, storageError, save, clearStoredKey } = useSettings();
const { mode, setTheme } = useTheme();

const dialogRef = ref<HTMLDialogElement | null>(null);
const showKey = ref(false);
const saving = ref(false);
const error = ref('');

const draft = reactive<{
  modelId: ProviderId;
  thinking: boolean;
  key: string;
  remember: boolean;
  location: string;
}>({
  modelId: state.modelId,
  thinking: state.thinking,
  key: state.apiKey,
  remember: hasStoredKey.value && state.apiKey.trim().length > 0,
  location: state.location,
});

const reminderPreview = computed(() =>
  buildLatestReminder({
    locale: toReminderLocale(locale.value),
    location: draft.location,
  }),
);

const promptVariants = PROMPT_MODES.map((promptMode) => PROMPT_VARIANTS[promptMode]);

watch(
  () => draft.modelId,
  () => {
    error.value = '';
  },
);

onMounted(() => {
  dialogRef.value?.showModal();
});

function close(): void {
  if (dialogRef.value?.open) dialogRef.value.close();
}

function onBackdrop(event: MouseEvent): void {
  if (event.target === dialogRef.value) close();
}

async function onSave(): Promise<void> {
  const key = draft.key.trim();
  if (draft.modelId === 'deepseek-flash' && !key) {
    error.value = t('settings.keyRequired');
    return;
  }

  saving.value = true;
  error.value = '';
  try {
    await save({
      modelId: draft.modelId,
      thinking: draft.thinking,
      key,
      remember: draft.remember,
      location: draft.location,
    });
    close();
  } catch {
    error.value = t('settings.saveFailed');
  } finally {
    saving.value = false;
  }
}

async function onDeleteKey(): Promise<void> {
  await clearStoredKey();
  draft.key = '';
  draft.remember = false;
}

function chooseModel(modelId: ProviderId): void {
  draft.modelId = modelId;
}

function chooseTheme(theme: ThemeMode): void {
  setTheme(theme);
}

function chooseLocale(next: Locale): void {
  setLocale(next);
}
</script>

<template>
  <dialog
    ref="dialogRef"
    class="settings-dialog"
    data-testid="settings-dialog"
    aria-labelledby="settings-title"
    @click="onBackdrop"
    @close="emit('close')"
  >
    <div class="settings-shell">
      <header class="settings-head">
        <h2 id="settings-title">{{ t('settings.title') }}</h2>
        <button type="button" class="icon-btn" data-testid="settings-close" :aria-label="t('settings.close')" @click="close">
          <Icon name="close" :size="16" />
        </button>
      </header>

      <div class="settings-body">
        <section class="setting">
          <span class="setting-label">{{ t('settings.model') }}</span>
          <div class="segmented" role="group" :aria-label="t('settings.model')">
            <button
              type="button"
              data-testid="settings-model-deepseek"
              :class="{ selected: draft.modelId === 'deepseek-flash' }"
              @click="chooseModel('deepseek-flash')"
            >
              DeepSeek-Flash
            </button>
            <button
              type="button"
              data-testid="settings-model-mock"
              :class="{ selected: draft.modelId === 'mock' }"
              @click="chooseModel('mock')"
            >
              {{ t('models.mock') }}
            </button>
          </div>
          <p v-if="draft.modelId === 'mock'" class="note">{{ t('settings.mockNote') }}</p>
        </section>

        <section v-if="draft.modelId === 'deepseek-flash'" class="setting">
          <label class="setting-label" for="api-key">{{ t('settings.apiKey') }}</label>
          <div class="key-field">
            <input
              id="api-key"
              data-testid="settings-api-key"
              v-model="draft.key"
              :type="showKey ? 'text' : 'password'"
              :placeholder="t('settings.keyPlaceholder')"
              autocomplete="off"
              spellcheck="false"
              autofocus
            />
            <button
              type="button"
              class="icon-btn"
              data-testid="settings-toggle-key-visibility"
              :aria-label="showKey ? t('settings.hideKey') : t('settings.showKey')"
              :title="showKey ? t('settings.hideKey') : t('settings.showKey')"
              @click="showKey = !showKey"
            >
              <Icon :name="showKey ? 'eye-off' : 'eye'" :size="16" />
            </button>
          </div>

          <label class="check-row">
            <input v-model="draft.remember" data-testid="settings-remember" type="checkbox" />
            <span>{{ t('settings.remember') }}</span>
          </label>
          <p class="note">{{ t('settings.keyNote') }}</p>
          <button v-if="hasStoredKey" type="button" class="link-btn danger-link" data-testid="settings-delete-key" @click="onDeleteKey">
            {{ t('settings.deleteKey') }}
          </button>
        </section>

        <section class="setting">
          <div class="switch-row">
            <span>{{ t('settings.thinking') }}</span>
            <input
              v-model="draft.thinking"
              data-testid="settings-thinking"
              type="checkbox"
              class="switch"
              :aria-label="t('settings.thinking')"
            />
          </div>
          <p class="note">{{ t('settings.thinkingNote') }}</p>
        </section>

        <section class="setting">
          <label class="setting-label" for="location">{{ t('settings.location') }}</label>
          <input
            id="location"
            data-testid="settings-location"
            v-model="draft.location"
            class="text-field"
            type="text"
            maxlength="80"
            autocomplete="off"
            spellcheck="false"
            :placeholder="t('settings.locationPlaceholder')"
          />
          <p class="note">{{ t('settings.locationNote') }}</p>
          <p class="note reminder-preview" data-testid="settings-reminder-preview">
            {{ t('settings.reminderPreview') }} <code>{{ reminderPreview }}</code>
          </p>
        </section>

        <section class="setting">
          <details v-for="variant in promptVariants" :key="variant.mode" class="prompt-preview" data-testid="settings-prompt-preview">
            <summary>
              <span>{{ t('settings.prompt') }} · {{ t('mode.' + variant.mode) }}</span>
              <span class="readonly">{{ t('settings.promptReadOnly') }}</span>
            </summary>
            <p class="note">{{ t('settings.promptNote') }}</p>
            <pre v-if="variant.systemPrompt.trim()">{{ variant.systemPrompt }}</pre>
            <p v-else class="note">
              {{ t('settings.promptPending', { mode: t('mode.' + variant.mode) }) }}
            </p>
          </details>
        </section>

        <section class="setting appearance-section">
          <span class="setting-label">{{ t('settings.appearance') }}</span>
          <div class="segmented" role="group" :aria-label="t('settings.appearance')" data-testid="settings-theme">
            <button type="button" data-testid="settings-theme-light" :class="{ selected: mode === 'light' }" @click="chooseTheme('light')">
              {{ t('settings.themeLight') }}
            </button>
            <button type="button" data-testid="settings-theme-dark" :class="{ selected: mode === 'dark' }" @click="chooseTheme('dark')">
              {{ t('settings.themeDark') }}
            </button>
            <button type="button" data-testid="settings-theme-system" :class="{ selected: mode === 'system' }" @click="chooseTheme('system')">
              {{ t('settings.themeSystem') }}
            </button>
          </div>

          <span class="setting-label language-label">{{ t('settings.language') }}</span>
          <div class="segmented" role="group" :aria-label="t('settings.language')" data-testid="settings-locale">
            <button type="button" data-testid="settings-locale-zh" :class="{ selected: locale === 'zh-CN' }" @click="chooseLocale('zh-CN')">
              中文
            </button>
            <button type="button" data-testid="settings-locale-en" :class="{ selected: locale === 'en' }" @click="chooseLocale('en')">
              English
            </button>
          </div>
        </section>

        <p v-if="error" class="form-error" role="alert" data-testid="settings-error">{{ error }}</p>
        <p v-if="storageError" class="form-note" role="status">{{ t('storage.warning') }}</p>
      </div>

      <footer class="settings-foot">
        <button type="button" class="btn btn-secondary" data-testid="settings-cancel" @click="close">
          {{ t('settings.cancel') }}
        </button>
        <button type="button" class="btn btn-primary" data-testid="settings-save" :disabled="saving" @click="onSave">
          {{ saving ? t('settings.save') + '…' : t('settings.save') }}
        </button>
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
.settings-dialog {
  position: fixed;
  inset: 0 0 0 auto;
  width: 400px;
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
  animation: settings-in var(--dur-slow) var(--ease);
}

.settings-dialog::backdrop {
  background: var(--scrim);
  animation: settings-fade var(--dur-base) var(--ease);
}

@keyframes settings-in {
  from {
    opacity: 0.4;
    transform: translateX(24px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes settings-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.settings-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.settings-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 56px;
  padding: 0 20px;
  border-bottom: 1px solid var(--border);
}

.settings-head h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.settings-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 0 20px;
}

.setting {
  padding: 16px 0;
  border-bottom: 1px solid var(--border);
}

.setting-label {
  display: block;
  margin-bottom: 8px;
  color: var(--text-muted);
  font-size: 11px;
}

.segmented {
  display: flex;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.segmented button {
  flex: 1;
  height: 34px;
  border: 0;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12px;
  transition: background-color var(--dur-fast) var(--ease), color var(--dur-fast) var(--ease);
}

.segmented button:hover {
  background: var(--interactive-hover);
}

.segmented button.selected {
  background: var(--brand);
  color: var(--on-brand);
}

.key-field {
  display: flex;
  align-items: center;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-inset);
  overflow: hidden;
}

.key-field:focus-within {
  border-color: var(--border-strong);
  box-shadow: inset 0 0 0 1px var(--border-strong);
}

.key-field input {
  flex: 1;
  min-width: 0;
  padding: 9px 10px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 12px;
  caret-color: var(--brand-text);
}

.key-field .icon-btn {
  width: 34px;
  height: 34px;
  border-radius: 0;
}

.text-field {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-inset);
  color: var(--text-primary);
  font-size: 12px;
  caret-color: var(--brand-text);
}

.text-field:focus {
  outline: none;
  border-color: var(--border-strong);
  box-shadow: inset 0 0 0 1px var(--border-strong);
}

.reminder-preview code {
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 11px;
  overflow-wrap: anywhere;
}

.check-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  color: var(--text-secondary);
  font-size: 12px;
}

.check-row input {
  accent-color: var(--brand);
}

.note {
  margin: 6px 0 0;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.5;
}

.danger-link {
  margin-top: 8px;
  color: var(--danger);
}

.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  color: var(--text-secondary);
  font-size: 12px;
}

.switch {
  appearance: none;
  position: relative;
  width: 34px;
  height: 18px;
  border-radius: 9px;
  background: var(--border-strong);
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease);
}

.switch::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--on-brand);
  transition: transform var(--dur-fast) var(--ease);
}

.switch:checked {
  background: var(--brand);
}

.switch:checked::after {
  transform: translateX(16px);
}

.prompt-preview + .prompt-preview {
  margin-top: 10px;
}

.prompt-preview summary {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  color: var(--text-secondary);
  font-size: 12px;
}

.readonly {
  color: var(--text-muted);
  font-size: 10px;
}

.prompt-preview pre {
  margin: 10px 0 0;
  padding: 8px;
  max-height: 160px;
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

.form-error,
.form-note {
  margin: 12px 0;
  font-size: 11px;
  line-height: 1.5;
}

.form-error {
  color: var(--danger);
}

.form-note {
  color: var(--warning);
}

.settings-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 20px;
  border-top: 1px solid var(--border);
}

.language-label {
  margin-top: 14px;
}

.appearance-section {
  display: none;
}

@media (max-width: 767px) {
  .settings-dialog {
    inset: 0;
    width: 100%;
    height: 100dvh;
    max-height: 100dvh;
    border-left: 0;
    animation: settings-up var(--dur-slow) var(--ease);
  }

  @keyframes settings-up {
    from {
      opacity: 0.4;
      transform: translateY(24px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .appearance-section {
    display: block;
  }
}
</style>
