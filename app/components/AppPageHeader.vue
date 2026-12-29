<script setup lang="ts">
defineProps<{ title: string; subtitle?: string; back?: string }>()
</script>
<template>
  <header class="page-header">
    <div>
      <NuxtLink
        v-if="back"
        :to="back"
        class="app-button transparent is-small !px-0 mb-1"
      >
        <i class="pi pi-arrow-left" /> Volver
      </NuxtLink>
      <h1>{{ title }}</h1>
      <p v-if="subtitle">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.default" class="page-actions">
      <slot />
    </div>
  </header>
</template>
