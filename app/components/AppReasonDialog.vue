<script setup lang="ts">
/// Pide un texto antes de hacer algo que afecta a alguien: motivo o referencia.
const props = defineProps<{
  title: string
  text: string
  label: string
  action: string
  danger?: boolean
  submit: (value: string) => Promise<unknown>
}>()
const isOpen = defineModel<boolean>({ required: true })
const value = ref('')
const isSaving = ref(false)

watch(isOpen, (open) => {
  if (open) value.value = ''
})

const send = async () => {
  isSaving.value = true
  try {
    await props.submit(value.value.trim())
    isOpen.value = false
  } catch {
    // El toast muestra el motivo.
  } finally {
    isSaving.value = false
  }
}
</script>
<template>
  <Dialog v-model:visible="isOpen" modal :header="title" class="app-dialog">
    <form class="flex flex-col gap-4" @submit.prevent="send">
      <p class="m-0 text-text-body">{{ text }}</p>
      <AppField :label="label" for="reason">
        <Textarea
          id="reason"
          v-model="value"
          rows="3"
          auto-resize
          data-cy="reason"
        />
      </AppField>
      <div class="dialog-actions">
        <button
          type="button"
          class="app-button secondary"
          @click="isOpen = false"
        >
          Volver
        </button>
        <button
          type="submit"
          class="app-button"
          :class="danger ? 'danger' : 'primary'"
          :disabled="isSaving || value.trim().length < 3"
          data-cy="reason-submit"
        >
          {{ action }}
        </button>
      </div>
    </form>
  </Dialog>
</template>
