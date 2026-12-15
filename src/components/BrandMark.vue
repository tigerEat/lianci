<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number;
    dot?: boolean;
  }>(),
  { size: 16, dot: false },
);
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    stroke-width="1.15"
    stroke-linecap="square"
    aria-hidden="true"
  >
    <!-- A broken seal border, not a religious glyph: four corner strokes. -->
    <path d="M5.6 2.2H2.2v3.4M10.4 2.2h3.4v3.4M13.8 10.4v3.4h-3.4M5.6 13.8H2.2v-3.4" />
    <path d="M6.1 5.2v5.6M9.9 5.2v5.6" opacity="0.72" />
    <circle
      v-if="dot"
      cx="8"
      cy="8"
      r="1.15"
      fill="var(--mark-dot, var(--sig-dot))"
      stroke="none"
    />
  </svg>
</template>
