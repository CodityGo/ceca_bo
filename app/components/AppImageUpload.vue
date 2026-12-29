<script setup lang="ts">
import type { UploadedFile } from '@/types'
import { ENDPOINTS } from '@/utils/constants'

/// Sube la imagen a `POST /CER/files` en cuanto se elige y devuelve su id: los
/// endpoints del admin reciben el id, nunca el archivo.
const props = defineProps<{
  kind: string
  preview?: string
  label?: string
  hint?: string
}>()
const emit = defineEmits<{ uploaded: [id: string] }>()

const input = ref<HTMLInputElement | null>(null)
const localPreview = ref('')
const isUploading = ref(false)

const shown = computed(() => localPreview.value || props.preview || '')

const onChange = async (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  const form = new FormData()
  form.append('kind', props.kind)
  form.append('file', file)
  isUploading.value = true
  try {
    const response = await useApiService<UploadedFile, FormData>({
      method: 'post',
      url: ENDPOINTS.FILES,
      data: form,
    })
    if (response.data?.id) {
      localPreview.value = URL.createObjectURL(file)
      emit('uploaded', response.data.id)
    }
  } finally {
    isUploading.value = false
    if (input.value) input.value.value = ''
  }
}
</script>
<template>
  <div class="general-input general-form">
    <label>{{ label ?? 'Imagen' }}</label>
    <div class="flex items-center gap-4">
      <img v-if="shown" :src="shown" alt="" class="image-thumb !w-24 !h-24" />
      <div
        v-else
        class="image-thumb !w-24 !h-24 flex items-center justify-center text-brand"
      >
        <i class="pi pi-image text-2xl" />
      </div>
      <button
        type="button"
        class="app-button secondary is-small"
        :disabled="isUploading"
        @click="input?.click()"
      >
        <i :class="isUploading ? 'pi pi-spin pi-spinner' : 'pi pi-upload'" />
        {{ shown ? 'Cambiar imagen' : 'Subir imagen' }}
      </button>
      <input
        ref="input"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        class="hidden"
        @change="onChange"
      />
    </div>
    <small class="field-hint"
      >{{ hint ? `${hint} ` : '' }}PNG, JPG o WebP, hasta 4 MB.</small
    >
  </div>
</template>
