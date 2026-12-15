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
  position: relative;
  width: 412px;
  max-width: calc(100vw - 32px);
  margin: auto;
  padding: 0;
  border: 1px solid var(--dialog-border);
  border-top-color: var(--brand);
  border-radius: var(--radius-xs);
  background-color: var(--dialog-bg);
  background-image: var(--atmos-grain);
  background-size: 192px 192px;
  background-blend-mode: soft-light;
  color: var(--text-primary);
  box-shadow: var(--dialog-shadow);
  animation: confirm-in var(--dur-panel) var(--ease);
}

.confirm-dialog::backdrop {
  background: var(--dialog-scrim);
  animation: confirm-fade var(--dur-base) var(--ease);
}

.confirm-dialog::before {
  content: '';
  position: absolute;
  top: 6px;
  right: 6px;
  width: 16px;
  height: 16px;
  border-top: 1px solid var(--sig-border);
  border-right: 1px solid var(--sig-border);
  transform: translate(var(--sig-frame-shift), calc(var(--sig-frame-shift) * -1));
  pointer-events: none;
}

@keyframes confirm-in {
  from {
    opacity: 0;
    transform: translateY(7px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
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
  padding: 25px 24px 21px;
}

.confirm-body h2 {
  margin: 0 0 10px;
  font-family: var(--font-heading);
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0.045em;
}

.confirm-body p {
  margin: 0;
  max-width: 42ch;
  color: var(--text-muted);
  font-size: var(--text-sm);
  line-height: 1.72;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
  padding-top: 15px;
  border-top: 1px solid var(--border-hairline);
}

@media (max-width: 767px) {
  .confirm-dialog {
    width: calc(100vw - 28px);
  }

  .confirm-body {
    padding: 22px 20px 18px;
  }

  .confirm-actions .btn {
    flex: 1;
  }
}
</style>
