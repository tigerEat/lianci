<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { HistoryEntry } from '../db/database';
import { formatTime } from '../utils/format';
import BrandMark from './BrandMark.vue';
import Icon from './Icon.vue';

const props = withDefaults(
  defineProps<{
    entries: HistoryEntry[];
    activeId: string | null;
    variant?: 'rail' | 'sheet';
    dismissible?: boolean;
  }>(),
  { variant: 'rail', dismissible: false },
);

defineEmits<{
  select: [entry: HistoryEntry];
  delete: [id: string];
  clear: [];
  close: [];
}>();

const { t, locale } = useI18n();

const countLabel = computed(() =>
  props.entries.length === 1
    ? t('history.countOne', { n: 1 })
    : t('history.count', { n: props.entries.length }),
);

function format(createdAt: number): string {
  return formatTime(createdAt, locale.value);
}
</script>

<template>
  <div class="history-panel" :class="variant" data-testid="history-panel" :data-variant="variant">
    <div class="history-head">
      <div class="history-title-row">
        <h2>{{ t('history.title') }}</h2>
        <span class="history-count" data-testid="history-count">{{ countLabel }}</span>
      </div>
      <button
        v-if="dismissible"
        type="button"
        class="icon-btn"
        data-testid="history-close"
        :aria-label="t('history.close')"
        @click="$emit('close')"
      >
        <Icon name="close" :size="16" />
      </button>
    </div>

    <div v-if="entries.length" class="history-list" role="list">
      <div
        v-for="entry in entries"
        :key="entry.id"
        class="history-item"
        data-testid="history-item"
        :data-history-id="entry.id"
        :data-active="entry.id === activeId ? 'true' : 'false'"
        :class="{ 'is-active': entry.id === activeId }"
        role="listitem"
      >
        <button type="button" class="history-open" data-testid="history-item-open" @click="$emit('select', entry)">
          <span class="history-mark" aria-hidden="true"><BrandMark :size="9" /></span>
          <span class="history-main">
            <span class="history-meta">
              <time :datetime="new Date(entry.createdAt).toISOString()">{{ format(entry.createdAt) }}</time>
              <span aria-hidden="true">·</span>
              <span>{{ t('models.' + entry.modelId) }}</span>
              <span
                class="mode-badge"
                :class="{ 'is-task': (entry.mode ?? 'expression') === 'task' }"
                :title="t('mode.' + (entry.mode ?? 'expression'))"
              >
                {{ t('mode.short.' + (entry.mode ?? 'expression')) }}
              </span>
              <span v-if="entry.reasoning" class="reason-badge">{{ t('history.reasoningBadge') }}</span>
            </span>
            <span class="history-text">{{ entry.original }}</span>
          </span>
        </button>
        <button
          type="button"
          class="history-delete"
          data-testid="history-delete"
          :aria-label="t('history.delete')"
          :title="t('history.delete')"
          @click.stop="$emit('delete', entry.id)"
        >
          <Icon name="trash" :size="15" />
        </button>
      </div>
    </div>

    <div v-else class="history-empty" data-testid="history-empty">
      <h3>{{ t('history.emptyTitle') }}</h3>
      <p>{{ t('history.emptyBody') }}</p>
    </div>

    <div v-if="entries.length" class="history-foot">
      <button type="button" class="link-btn" data-testid="history-clear" @click="$emit('clear')">
        {{ t('history.clearAll') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.history-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.history-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
}

.history-title-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}

h2 {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.history-count {
  color: var(--text-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.history-list {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.history-item {
  display: flex;
  align-items: stretch;
  border-bottom: 1px solid var(--border);
  transition: background-color var(--dur-fast) var(--ease);
}

.history-item:hover {
  background: var(--interactive-hover);
}

.history-item.is-active {
  background: var(--interactive-selected);
}

.history-open {
  display: flex;
  flex: 1;
  gap: 9px;
  min-width: 0;
  padding: 12px 4px 12px 16px;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
}

.history-mark {
  flex: 0 0 9px;
  width: 9px;
  margin-top: 3px;
  color: var(--border-strong);
}

.history-item.is-active .history-mark {
  color: var(--brand-text);
}

.history-main {
  display: block;
  min-width: 0;
}

.history-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  color: var(--text-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.reason-badge {
  padding: 0 4px;
  border: 1px solid var(--border-strong);
  border-radius: 3px;
  font-size: 9.5px;
  line-height: 1.4;
}

.mode-badge {
  padding: 0 4px;
  border: 1px solid var(--border);
  border-radius: 3px;
  color: var(--text-muted);
  font-size: 9.5px;
  line-height: 1.4;
}

.mode-badge.is-task {
  border-color: var(--border-brand);
  color: var(--brand-text);
}

.history-text {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin-top: 4px;
  font-size: 13px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.history-delete {
  display: grid;
  place-items: center;
  width: 34px;
  flex: 0 0 34px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text-muted);
  transition: color var(--dur-fast) var(--ease), background-color var(--dur-fast) var(--ease);
}

.history-delete:hover {
  background: var(--interactive-hover);
  color: var(--danger);
}

.history-empty {
  padding: 28px 16px;
}

.history-empty h3 {
  margin: 0 0 6px;
  font-size: 14px;
  font-weight: 600;
}

.history-empty p {
  margin: 0;
  max-width: 34ch;
  color: var(--text-muted);
  font-size: 12px;
  line-height: 1.6;
}

.history-foot {
  padding: 10px 16px;
  border-top: 1px solid var(--border);
}

.sheet .history-head {
  padding: 14px 16px 10px;
}

.sheet .history-item:last-child {
  border-bottom: 0;
}
</style>
