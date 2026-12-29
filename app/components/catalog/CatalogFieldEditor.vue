<script setup lang="ts">
import type { EditorField, FieldOption, TagColumn } from '@/types'

/// Un campo del formulario de un recurso, pintado según su tipo.
const props = defineProps<{ field: EditorField; preview?: string }>()
const value = defineModel<unknown>({ required: true })

const text = computed({
  get: () => String(value.value ?? ''),
  set: (next: string) => (value.value = next),
})
const number = computed({
  get: () => Number(value.value ?? 0),
  set: (next: number | null) => (value.value = next ?? 0),
})
const flag = computed({
  get: () => Boolean(value.value),
  set: (next: boolean) => (value.value = next),
})
const choice = computed({
  get: () => value.value as string | number,
  set: (next: string | number) => (value.value = next),
})
const date = computed({
  get: () => (value.value ? new Date(String(value.value)) : null),
  set: (next: Date | null) => (value.value = next ? next.toISOString() : null),
})
const options = computed(() => (value.value as FieldOption[] | null) ?? [])
const columns = computed(() => (value.value as TagColumn[] | null) ?? [])
const id = computed(() => `field-${props.field.key}`)

const patch = <T extends object>(
  rows: T[],
  index: number,
  change: Partial<T>,
) =>
  (value.value = rows.map((row, i) =>
    i === index ? { ...row, ...change } : row,
  ))
const drop = (rows: object[], index: number) =>
  (value.value = rows.filter((_, i) => i !== index))
const addColumn = () =>
  (value.value = [
    ...columns.value,
    { key: `dato${columns.value.length + 1}`, placeholder: '', type: 'text' },
  ])
</script>
<template>
  <label
    v-if="field.type === 'switch'"
    class="flex items-center gap-3 font-semibold text-brand-ink"
  >
    <ToggleSwitch v-model="flag" :data-cy="field.key" /> {{ field.label }}
  </label>
  <AppImageUpload
    v-else-if="field.type === 'image'"
    kind="content_image"
    :label="field.label"
    :hint="field.hint"
    :preview="preview"
    @uploaded="(fileId: string) => (value = fileId)"
  />
  <AppField v-else :label="field.label" :hint="field.hint" :for="id">
    <InputText v-if="field.type === 'text'" :id="id" v-model="text" />
    <Textarea
      v-else-if="field.type === 'textarea'"
      :id="id"
      v-model="text"
      rows="3"
      auto-resize
    />
    <Textarea
      v-else-if="field.type === 'document'"
      :id="id"
      v-model="text"
      rows="16"
    />
    <InputNumber
      v-else-if="field.type === 'number'"
      v-model="number"
      :input-id="id"
      :min="0"
    />
    <InputNumber
      v-else-if="field.type === 'money'"
      v-model="number"
      :input-id="id"
      :min="0"
      prefix="$ "
      locale="es-CO"
    />
    <div v-else-if="field.type === 'color'" class="flex items-center gap-3">
      <input
        :value="text"
        type="color"
        class="w-12 h-11 rounded-xl border-none bg-transparent p-0 cursor-pointer"
        :aria-label="field.label"
        @input="text = ($event.target as HTMLInputElement).value"
      />
      <InputText :id="id" v-model="text" class="flex-1" />
    </div>
    <div v-else-if="field.type === 'icon'" class="flex items-center gap-3">
      <span class="catalog-icon w-11 text-center text-2xl text-brand">
        <AppIcon :name="text || 'image'" />
      </span>
      <InputText :id="id" v-model="text" class="flex-1" />
    </div>
    <Select
      v-else-if="field.type === 'select'"
      v-model="choice"
      :input-id="id"
      :options="field.choices"
      option-label="label"
      option-value="value"
      class="w-full"
    />
    <DatePicker
      v-else-if="field.type === 'datetime'"
      v-model="date"
      :input-id="id"
      show-time
      hour-format="12"
      show-button-bar
      fluid
    />
    <div v-else-if="field.type === 'options'" class="flex flex-col gap-2">
      <div v-for="(option, index) in options" :key="index" class="repeat-row">
        <InputText
          :model-value="option.label"
          placeholder="Opción"
          class="flex-1 min-w-32"
          @update:model-value="
            (next) => patch(options, index, { label: next ?? '' })
          "
        />
        <InputText
          :model-value="option.description"
          placeholder="Descripción (opcional)"
          class="flex-1 min-w-32"
          @update:model-value="
            (next) => patch(options, index, { description: next ?? '' })
          "
        />
        <InputText
          :model-value="option.icon"
          placeholder="Ícono"
          class="!w-32"
          @update:model-value="
            (next) => patch(options, index, { icon: next ?? '' })
          "
        />
        <button
          type="button"
          class="app-button transparent is-small"
          aria-label="Quitar opción"
          @click="drop(options, index)"
        >
          <i class="pi pi-times" />
        </button>
      </div>
      <button
        type="button"
        class="app-button secondary is-small self-start"
        @click="value = [...options, { label: '', description: '', icon: '' }]"
      >
        <i class="pi pi-plus" /> Agregar opción
      </button>
    </div>
    <div v-else-if="field.type === 'columns'" class="flex flex-col gap-2">
      <div v-for="(column, index) in columns" :key="index" class="repeat-row">
        <InputText
          :model-value="column.key"
          placeholder="Código"
          class="!w-28"
          @update:model-value="
            (next) => patch(columns, index, { key: next ?? '' })
          "
        />
        <InputText
          :model-value="column.placeholder"
          placeholder="Texto que ve la persona"
          class="flex-1 min-w-32"
          @update:model-value="
            (next) => patch(columns, index, { placeholder: next ?? '' })
          "
        />
        <Select
          :model-value="column.type"
          :options="[
            { label: 'Texto', value: 'text' },
            { label: 'Hora', value: 'time' },
          ]"
          option-label="label"
          option-value="value"
          @update:model-value="(next) => patch(columns, index, { type: next })"
        />
        <button
          type="button"
          class="app-button transparent is-small"
          aria-label="Quitar dato"
          @click="drop(columns, index)"
        >
          <i class="pi pi-times" />
        </button>
      </div>
      <button
        type="button"
        class="app-button secondary is-small self-start"
        @click="addColumn"
      >
        <i class="pi pi-plus" /> Agregar dato
      </button>
    </div>
  </AppField>
</template>
