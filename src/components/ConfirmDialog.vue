<script setup lang="ts">
import { onMounted, ref } from 'vue';

defineProps<{
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
}>();

const emit = defineEmits<{
  confirm: [];
  close: [];
}>();

const dialogRef = ref<HTMLDialogElement | null>(null);

onMounted(() => {
  dialogRef.value?.showModal();
});

function close(): void {
  if (dialogRef.value?.open) dialogRef.value.close();
}

function onBackdrop(event: MouseEvent): void {
  if (event.target === dialogRef.value) close();
}

function onConfirm(): void {
  emit('confirm');
  close();
}
</script>

<template>
  <dialog
    ref="dialogRef"
    class="confirm-dialog"
    data-testid="confirm-dialog"
    role="alertdialog"
    aria-labelledby="confirm-title"
    @click="onBackdrop"
    @close="emit('close')"
  >
    <div class="confirm-body">
      <h2 id="confirm-title" data-testid="confirm-title">{{ title }}</h2>
      <p data-testid="confirm-body">{{ body }}</p>
      <div class="confirm-actions">
        <button type="button" class="btn btn-secondary" data-testid="confirm-cancel" @click="close">{{ cancelLabel }}</button>
        <button type="button" class="btn btn-danger" data-testid="confirm-accept" @click="onConfirm">{{ confirmLabel }}</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.confirm-dialog {
  width: 400px;
  max-width: calc(100vw - 32px);
  margin: auto;
  padding: 0;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  background: var(--surface-raised);
  color: var(--text-primary);
  box-shadow: var(--shadow);
  animation: confirm-in var(--dur-base) var(--ease);
}

.confirm-dialog::backdrop {
  background: var(--scrim);
  animation: confirm-fade var(--dur-base) var(--ease);
}

@keyframes confirm-in {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes confirm-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.confirm-body {
  padding: 22px;
}

.confirm-body h2 {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.confirm-body p {
  margin: 0;
  color: var(--text-muted);
  font-size: 13px;
  line-height: 1.6;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}
</style>
