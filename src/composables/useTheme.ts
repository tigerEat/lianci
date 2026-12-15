import { computed, ref } from 'vue';

export type ThemeMode = 'light' | 'dark' | 'system';
/** The design system family; `data-system` on <html> switches the token set. */
export type ThemeSystem = 'folk' | 'uncanny';

const THEME_KEY = 'proof.theme';
const SYSTEM_KEY = 'proof.system';

const THEME_COLOR: Record<ThemeSystem, Record<'light' | 'dark', string>> = {
  folk: { dark: '#151210', light: '#ded2bd' },
  uncanny: { dark: '#090c0b', light: '#e5e9e1' },
};

function readMode(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  } catch {
    /* storage can be unavailable */
  }
  return 'dark';
}

function readSystem(): ThemeSystem {
  try {
    const stored = localStorage.getItem(SYSTEM_KEY);
    if (stored === 'folk' || stored === 'uncanny') return stored;
  } catch {
    /* storage can be unavailable */
  }
  return 'folk';
}

const mode = ref<ThemeMode>(readMode());
const system = ref<ThemeSystem>(readSystem());
const media = window.matchMedia('(prefers-color-scheme: dark)');
const effective = computed<'light' | 'dark'>(() => {
  if (mode.value === 'system') return media.matches ? 'dark' : 'light';
  return mode.value;
});

function apply(): void {
  const root = document.documentElement;
  root.dataset.system = system.value;
  root.dataset.theme = effective.value;
  root.style.colorScheme = effective.value;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLOR[system.value][effective.value]);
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

function setSystem(next: ThemeSystem): void {
  system.value = next;
  try {
    localStorage.setItem(SYSTEM_KEY, next);
  } catch {
    /* ignore */
  }
  apply();
}

function toggleSystem(): void {
  setSystem(system.value === 'folk' ? 'uncanny' : 'folk');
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
  return { mode, effective, system, setTheme, setSystem, toggleSystem, cycle, apply };
}
