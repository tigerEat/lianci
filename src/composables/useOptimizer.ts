import { ref } from 'vue';
import type { HistoryEntry } from '../db/database';
import type { ModelProvider, OptimizeResult } from '../providers/types';
import type { PromptMode } from '../prompts/optimizer';
import type { ReminderLocale } from '../prompts/latest-reminder';
import { AppError } from '../utils/errors';

export type OptimizePhase = 'idle' | 'loading' | 'success' | 'error';

interface Snapshot {
  phase: OptimizePhase;
  result: OptimizeResult | null;
  error: AppError | null;
  original: string;
}

interface RunOptions {
  provider: ModelProvider;
  prompt: string;
  apiKey?: string;
  thinking: boolean;
  mode?: PromptMode;
  locale: ReminderLocale;
  location?: string;
  timeoutMs: number;
}

const phase = ref<OptimizePhase>('idle');
const result = ref<OptimizeResult | null>(null);
const error = ref<AppError | null>(null);
const original = ref('');
/** Reasoning accumulated while the request is still streaming. */
const liveReasoning = ref('');
/** Answer accumulated while the request is still streaming. */
const liveText = ref('');

let activeController: AbortController | null = null;
let activeTimer: number | null = null;
let generation = 0;
let cancelled = false;
let timedOut = false;
let previous: Snapshot | null = null;

function clearLive(): void {
  liveReasoning.value = '';
  liveText.value = '';
}

function restorePrevious(): void {
  if (!previous) {
    phase.value = 'idle';
    result.value = null;
    error.value = null;
    original.value = '';
    clearLive();
    return;
  }
  phase.value = previous.phase === 'loading' ? 'idle' : previous.phase;
  result.value = previous.result;
  error.value = previous.error;
  original.value = previous.original;
  clearLive();
}

function clearTimer(): void {
  if (activeTimer !== null) {
    window.clearTimeout(activeTimer);
    activeTimer = null;
  }
}

async function run(options: RunOptions): Promise<OptimizeResult | null> {
  if (phase.value === 'loading') return null;

  const token = ++generation;
  previous = {
    phase: phase.value,
    result: result.value,
    error: error.value,
    original: original.value,
  };
  phase.value = 'loading';
  error.value = null;
  original.value = options.prompt;
  cancelled = false;
  timedOut = false;
  clearLive();

  const controller = new AbortController();
  activeController = controller;
  activeTimer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, options.timeoutMs);

  try {
    const response = await options.provider.optimize(
      {
        prompt: options.prompt,
        apiKey: options.apiKey,
        thinking: options.thinking,
        mode: options.mode,
        locale: options.locale,
        location: options.location,
        onDelta: (delta) => {
          if (token !== generation) return;
          if (delta.reasoning) liveReasoning.value += delta.reasoning;
          if (delta.text) liveText.value += delta.text;
        },
      },
      controller.signal,
    );
    if (token !== generation) return null;
    result.value = response;
    phase.value = 'success';
    return response;
  } catch (caught) {
    if (token !== generation) return null;

    if (cancelled) {
      restorePrevious();
      return null;
    }
    if (timedOut) {
      error.value = new AppError('timeout');
      phase.value = 'error';
      return null;
    }
    if (caught instanceof AppError) {
      error.value = caught;
      phase.value = 'error';
      return null;
    }
    if (caught instanceof Error && caught.name === 'AbortError') {
      restorePrevious();
      return null;
    }
    error.value = new AppError('unknown', caught instanceof Error ? caught.message : '');
    phase.value = 'error';
    return null;
  } finally {
    if (token === generation) {
      clearTimer();
      activeController = null;
      clearLive();
    }
  }
}

function cancel(): void {
  if (phase.value !== 'loading' || !activeController) return;
  cancelled = true;
  activeController.abort();
}

function reset(): void {
  generation += 1;
  activeController?.abort();
  activeController = null;
  clearTimer();
  phase.value = 'idle';
  result.value = null;
  error.value = null;
  original.value = '';
  liveReasoning.value = '';
  liveText.value = '';
  previous = null;
}

function setFromHistory(entry: HistoryEntry): void {
  generation += 1;
  activeController?.abort();
  activeController = null;
  clearTimer();
  phase.value = 'success';
  result.value = {
    text: entry.optimized,
    reasoning: entry.reasoning,
  };
  error.value = null;
  original.value = entry.original;
  liveReasoning.value = '';
  liveText.value = '';
  previous = null;
}

export function useOptimizer() {
  return {
    phase,
    result,
    error,
    original,
    liveReasoning,
    liveText,
    run,
    cancel,
    reset,
    setFromHistory,
  };
}
