import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { copyText } from '../utils/clipboard';

export type CopyState = 'idle' | 'copied' | 'failed';

export interface CopyFeedbackOptions {
  /** Returns the exact string to place on the clipboard. */
  text: () => string;
  /** i18n keys for the idle, copied and failed labels. */
  keys: Record<CopyState, string>;
  /** Optional source watcher; changing it resets the feedback state. */
  resetOn?: () => unknown;
}

/** Shared copy-button feedback: Clipboard API call, label, icon and timeout. */
export function useCopyFeedback(options: CopyFeedbackOptions) {
  const { t } = useI18n();
  const copyState = ref<CopyState>('idle');
  let copyTimer: number | null = null;

  function clearTimer(): void {
    if (copyTimer !== null) {
      window.clearTimeout(copyTimer);
      copyTimer = null;
    }
  }

  function reset(): void {
    copyState.value = 'idle';
    clearTimer();
  }

  if (options.resetOn) {
    watch(options.resetOn, reset);
  }

  async function copy(): Promise<void> {
    const ok = await copyText(options.text());
    copyState.value = ok ? 'copied' : 'failed';
    clearTimer();
    copyTimer = window.setTimeout(() => {
      copyState.value = 'idle';
      copyTimer = null;
    }, 1500);
  }

  onBeforeUnmount(clearTimer);

  const copyLabel = computed(() => t(options.keys[copyState.value]));
  const copyIcon = computed(() => {
    if (copyState.value === 'copied') return 'check';
    if (copyState.value === 'failed') return 'alert';
    return 'copy';
  });

  return { copyState, copyLabel, copyIcon, copy, reset };
}
