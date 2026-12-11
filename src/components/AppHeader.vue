<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useSettings } from '../composables/useSettings';
import { useTheme } from '../composables/useTheme';
import { toggleLocale } from '../i18n';
import BrandMark from './BrandMark.vue';
import Icon from './Icon.vue';

defineEmits<{
  'open-settings': [];
  'open-history': [];
}>();

const { t } = useI18n();
const { state, isKeyReady } = useSettings();
const { mode, cycle } = useTheme();

const statusText = computed(() => {
  if (state.modelId === 'mock') return t('header.modelMock');
  return isKeyReady.value ? t('header.modelReady') : t('header.modelNoKey');
});

const statusClass = computed(() => {
  if (state.modelId === 'mock') return 'is-mock';
  return isKeyReady.value ? 'is-ready' : 'is-muted';
});

const themeIcon = computed(() => {
  if (mode.value === 'light') return 'sun';
  if (mode.value === 'dark') return 'moon';
  return 'monitor';
});

const themeLabel = computed(() => `${t('header.theme')} · ${t('header.themeMode.' + mode.value)}`);
</script>

<template>
  <header class="app-header">
    <div class="brand">
      <BrandMark class="brand-mark" :size="17" dot />
      <span class="brand-name">{{ t('app.brand') }}</span>
      <span class="brand-descriptor">{{ t('app.descriptor') }}</span>
    </div>

    <div class="header-actions">
      <button type="button" class="status-pill" data-testid="status-pill" @click="$emit('open-settings')">
        <span class="status-dot" :class="statusClass" aria-hidden="true"></span>
        <span class="status-text">{{ statusText }}</span>
      </button>

      <button
        type="button"
        class="icon-btn history-toggle"
        data-testid="history-toggle"
        :aria-label="t('header.history')"
        :title="t('header.history')"
        @click="$emit('open-history')"
      >
        <Icon name="history" />
      </button>

      <button
        type="button"
        class="icon-btn theme-toggle"
        data-testid="theme-toggle"
        :aria-label="themeLabel"
        :title="themeLabel"
        @click="cycle"
      >
        <Icon :name="themeIcon" />
      </button>

      <button
        type="button"
        class="text-btn locale-toggle"
        data-testid="locale-toggle"
        :aria-label="t('header.language')"
        :title="t('header.language')"
        @click="toggleLocale"
      >
        中 / EN
      </button>

      <button
        type="button"
        class="icon-btn"
        data-testid="settings-toggle"
        :aria-label="t('header.settings')"
        :title="t('header.settings')"
        @click="$emit('open-settings')"
      >
        <Icon name="settings" />
      </button>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 56px;
  padding: 0 24px;
  background: var(--surface-raised);
  border-bottom: 1px solid var(--border);
}

.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.brand-mark {
  color: var(--brand-text);
}

.brand-name {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.brand-descriptor {
  margin-left: 3px;
  padding-left: 9px;
  border-left: 1px solid var(--border-strong);
  color: var(--text-muted);
  font-size: 11px;
  white-space: nowrap;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 11px;
  white-space: nowrap;
  transition: border-color var(--dur-fast) var(--ease), color var(--dur-fast) var(--ease);
}

.status-pill:hover {
  border-color: var(--border-strong);
  color: var(--text-primary);
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--text-muted);
}

.status-dot.is-ready {
  background: var(--success);
}

.status-dot.is-mock {
  background: var(--warning);
}

.history-toggle {
  display: none;
}

@media (max-width: 1279px) {
  .history-toggle {
    display: inline-grid;
  }
}

@media (max-width: 899px) {
  .brand-descriptor {
    display: none;
  }
}

@media (max-width: 767px) {
  .app-header {
    height: 52px;
    padding: 0 16px;
    gap: 10px;
  }

  .brand-descriptor,
  .status-pill,
  .theme-toggle,
  .locale-toggle {
    display: none;
  }

  .brand-name {
    font-size: 13px;
  }
}
</style>
