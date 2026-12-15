import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

const STORAGE_KEY = 'proof.pane-split';
const DEFAULT_RATIO = 0.4;
const MIN_PROMPT_WIDTH = 340;
const MIN_RESULT_WIDTH = 360;
const KEYBOARD_STEP = 24;
const KEYBOARD_STEP_LARGE = 96;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Width bounds mirror the `clamp()` track used by `.split-panes` in App.vue. */
function allowedWidths(available: number): { min: number; max: number } {
  const max = Math.max(MIN_PROMPT_WIDTH, available - MIN_RESULT_WIDTH);
  return { min: MIN_PROMPT_WIDTH, max };
}

function readRatio(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const stored = Number(raw);
      if (Number.isFinite(stored) && stored > 0 && stored < 1) return stored;
    }
  } catch {
    /* storage can be unavailable */
  }
  return DEFAULT_RATIO;
}

/**
 * Resizable split between the prompt and result panes.
 *
 * The ratio feeds the CSS track; `clamp()` and ARIA values share the same
 * pixel minimums so dragging, keyboard nudges and narrow viewports agree.
 */
export function usePaneResize(splitEl: Ref<HTMLElement | null>) {
  const ratio = ref(readRatio());
  const available = ref(0);
  const isDragging = ref(false);
  let dragPointerId: number | null = null;
  let dragOffset = 0;
  let observer: ResizeObserver | null = null;

  const style = computed(() => ({
    '--pane-prompt-ratio': `${(ratio.value * 100).toFixed(4)}%`,
    '--pane-prompt-min': `${MIN_PROMPT_WIDTH}px`,
    '--pane-result-min': `${MIN_RESULT_WIDTH}px`,
  }));

  function availableWidth(): number {
    return available.value || splitEl.value?.clientWidth || 0;
  }

  function effectivePromptWidth(): number {
    const total = availableWidth();
    if (total <= 0) return 0;
    const { min, max } = allowedWidths(total);
    return clamp(ratio.value * total, min, max);
  }

  const aria = computed(() => {
    const total = availableWidth();
    if (total <= 0) {
      return { now: Math.round(ratio.value * 100), min: 0, max: 100 };
    }
    const limits = allowedWidths(total);
    const min = clamp(Math.round((limits.min / total) * 100), 0, 100);
    const max = clamp(Math.round((limits.max / total) * 100), min, 100);
    const now = clamp(
      Math.round((effectivePromptWidth() / total) * 100),
      min,
      max,
    );
    return { now, min, max };
  });

  function persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, String(ratio.value));
    } catch {
      /* ignore unavailable storage */
    }
  }

  function resizeTo(width: number): void {
    const total = splitEl.value?.clientWidth ?? availableWidth();
    if (total <= 0) return;
    const { min, max } = allowedWidths(total);
    ratio.value = clamp(width, min, max) / total;
  }

  function onPointerDown(event: PointerEvent): void {
    if (event.button !== 0 || !splitEl.value) return;
    const target = event.currentTarget as HTMLElement;
    isDragging.value = true;
    dragPointerId = event.pointerId;
    dragOffset =
      event.clientX - (splitEl.value.getBoundingClientRect().left + effectivePromptWidth());
    target.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event: PointerEvent): void {
    const container = splitEl.value;
    if (!isDragging.value || !container || event.pointerId !== dragPointerId) return;
    const rect = container.getBoundingClientRect();
    resizeTo(event.clientX - rect.left - dragOffset);
    event.preventDefault();
  }

  function finishDrag(target?: EventTarget | null): void {
    const pointerId = dragPointerId;
    dragPointerId = null;
    isDragging.value = false;
    if (
      pointerId !== null &&
      target instanceof HTMLElement &&
      target.hasPointerCapture?.(pointerId)
    ) {
      target.releasePointerCapture(pointerId);
    }
    persist();
  }

  function onPointerEnd(event: PointerEvent): void {
    if (event.pointerId !== dragPointerId) return;
    finishDrag(event.currentTarget);
  }

  function onLostPointerCapture(event: PointerEvent): void {
    if (event.pointerId !== dragPointerId) return;
    finishDrag();
  }

  function onKeydown(event: KeyboardEvent): void {
    const total = availableWidth();
    if (total <= 0) return;
    const { min, max } = allowedWidths(total);
    const current = effectivePromptWidth();
    const step = event.shiftKey ? KEYBOARD_STEP_LARGE : KEYBOARD_STEP;
    let next: number | null = null;

    if (event.key === 'ArrowLeft') next = current - step;
    else if (event.key === 'ArrowRight') next = current + step;
    else if (event.key === 'Home') next = min;
    else if (event.key === 'End') next = max;
    if (next === null) return;

    event.preventDefault();
    ratio.value = clamp(next, min, max) / total;
    persist();
  }

  function reset(): void {
    ratio.value = DEFAULT_RATIO;
    persist();
  }

  onMounted(() => {
    const element = splitEl.value;
    if (!element) return;
    available.value = element.clientWidth;
    if (typeof ResizeObserver === 'undefined') return;
    observer = new ResizeObserver(([entry]) => {
      if (entry) available.value = entry.contentRect.width;
    });
    observer.observe(element);
  });

  onBeforeUnmount(() => {
    observer?.disconnect();
    observer = null;
  });

  return {
    style,
    isDragging,
    aria,
    onPointerDown,
    onPointerMove,
    onPointerEnd,
    onLostPointerCapture,
    onKeydown,
    reset,
  };
}
