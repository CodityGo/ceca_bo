<script setup lang="ts">
import type { LoadedFile } from '@/composables/usePrivateFile'

/// Un documento, foto o video privado: se baja al abrirlo, no al pintar la lista.
const props = defineProps<{ fileId: string; label: string }>()

const isOpen = ref(false)
const isLoading = ref(false)
const file = shallowRef<LoadedFile | null>(null)

const open = async () => {
  isOpen.value = true
  if (file.value) return
  isLoading.value = true
  try {
    file.value = await fetchPrivateFile(props.fileId)
  } catch {
    isOpen.value = false
    notifyToast({ type: 'error', detail: 'No pudimos abrir el archivo.' })
  } finally {
    isLoading.value = false
  }
}

onBeforeUnmount(() => {
  if (file.value) URL.revokeObjectURL(file.value.url)
})
</script>
<template>
  <button type="button" class="app-button secondary is-small" @click="open">
    <AppIcon name="visibility" /> {{ label }}
  </button>
  <Dialog
    v-model:visible="isOpen"
    modal
    :header="label"
    class="app-dialog is-wide"
  >
    <div v-if="isLoading" class="page-loader"><ProgressSpinner /></div>
    <template v-else-if="file">
      <img
        v-if="file.mimeType.startsWith('image/')"
        :src="file.url"
        :alt="label"
        class="w-full rounded-xl"
      />
      <video
        v-else-if="file.mimeType.startsWith('video/')"
        :src="file.url"
        controls
        class="w-full rounded-xl"
      />
      <iframe
        v-else
        :src="file.url"
        :title="label"
        class="w-full h-document border-none"
      />
    </template>
  </Dialog>
</template>
