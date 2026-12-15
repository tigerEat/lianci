import { computed, onBeforeUnmount, ref, watch, type ComputedRef, type Ref } from 'vue';

/**
 * Windowed rendering for a single-height list.
 *
 * The list renders only the rows around the viewport, so history size stops
 * driving DOM size, first paint, and re-render cost. Rows keep one height
 * (`--history-row-height` floor in HistoryPanel.vue); the first visible row
 * calibrates the math, so fonts or a CSS change need no second constant.
 */
const OVERSCAN_ROWS = 4;
const DEFAULT_ROW_HEIGHT = 84;

export interface VirtualWindow {
  /** First rendered row index. */
  start: number;
  /** One past the last rendered row index. */
  end: number;
  /** Height kept above the window so scroll offsets stay truthful. */
  topPad: number;
  /** Height kept below the window. */
  bottomPad: number;
}

export function useVirtualList(
  scroller: Ref<HTMLElement | null>,
  count: () => number,
): {
  virtualWindow: ComputedRef<VirtualWindow>;
  measureRow: (el: Element | null) => void;
} {
  const scrollTop = ref(0);
  const viewportHeight = ref(0);
  const rowHeight = ref(DEFAULT_ROW_HEIGHT);

  let observer: ResizeObserver | null = null;
  let attached: HTMLElement | null = null;
  let calibrated = false;
  let pendingRow: Element | null = null;

  function syncScroll(): void {
    if (attached) scrollTop.value = attached.scrollTop;
  }

  function syncViewport(): void {
    if (!attached) return;
    viewportHeight.value = attached.clientHeight;
    // A hidden panel measures 0-height rows; calibrate once it becomes visible.
    if (!calibrated && pendingRow?.isConnected) calibrateFrom(pendingRow);
  }

  function calibrateFrom(el: Element): void {
    if (calibrated) return;
    const height = (el as HTMLElement).offsetHeight;
    if (height > 0) {
      rowHeight.value = height;
      calibrated = true;
    }
  }

  function attach(el: HTMLElement | null): void {
    if (attached === el) return;
    if (attached) attached.removeEventListener('scroll', syncScroll);
    attached = el;
    calibrated = false;
    if (!attached) {
      observer?.disconnect();
      return;
    }
    attached.addEventListener('scroll', syncScroll, { passive: true });
    observer?.disconnect();
    observer = new ResizeObserver(syncViewport);
    observer.observe(attached);
    syncScroll();
    syncViewport();
  }

  watch(scroller, attach, { immediate: true });
  onBeforeUnmount(() => attach(null));

  const virtualWindow = computed<VirtualWindow>(() => {
    const total = count();
    const height = Math.max(rowHeight.value, 1);
    const start = Math.min(
      total,
      Math.max(0, Math.floor(scrollTop.value / height) - OVERSCAN_ROWS),
    );
    const needed = Math.ceil(viewportHeight.value / height) + 2 * OVERSCAN_ROWS + 1;
    const end = Math.min(total, start + needed);
    return {
      start,
      end,
      topPad: start * height,
      bottomPad: Math.max(0, (total - end) * height),
    };
  });

  /** Calibrates the row height once from the first visible row. */
  function measureRow(el: Element | null): void {
    if (!el) return;
    pendingRow = el;
    calibrateFrom(el);
  }

  return { virtualWindow, measureRow };
}
