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
    stroke-width="1.2"
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="4.6" />
    <path d="M8 1.2v13.6M1.2 8h13.6" />
    <circle
      v-if="dot"
      cx="8"
      cy="8"
      r="1.2"
      fill="var(--mark-dot, var(--seal-dot))"
      stroke="none"
    />
  </svg>
</template>
