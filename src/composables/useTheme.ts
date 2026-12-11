import { computed, ref } from 'vue';

export type ThemeMode = 'light' | 'dark' | 'system';

const THEME_KEY = 'proof.theme';

function readTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  } catch {
    /* storage can be unavailable */
  }
  return 'dark';
}

const mode = ref<ThemeMode>(readTheme());
const media = window.matchMedia('(prefers-color-scheme: dark)');
const effective = computed<'light' | 'dark'>(() => {
  if (mode.value === 'system') return media.matches ? 'dark' : 'light';
  return mode.value;
});

function apply(): void {
  document.documentElement.dataset.theme = effective.value;
  document.documentElement.style.colorScheme = effective.value;
}

function setTheme(next: ThemeMode): void {
  mode.value = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* ignore */
  }
  apply();
}

function cycle(): void {
  const modes: ThemeMode[] = ['light', 'dark', 'system'];
  const index = modes.indexOf(mode.value);
  setTheme(modes[(index + 1) % modes.length]);
}

media.addEventListener('change', () => {
  if (mode.value === 'system') apply();
});

apply();

export function useTheme() {
  return { mode, effective, setTheme, cycle, apply };
}
