<script setup lang="ts">
defineProps<{ placeholder: string }>()
const search = defineModel<string>({ required: true })
defineEmits<{ search: [] }>()
</script>
<template>
  <div class="filters-bar">
    <IconField class="flex-1 min-w-64">
      <InputIcon class="pi pi-search" />
      <InputText
        v-model="search"
        :placeholder="placeholder"
        class="w-full"
        @input="$emit('search')"
      />
    </IconField>
    <slot />
  </div>
</template>
