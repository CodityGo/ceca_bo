<script setup lang="ts">
defineProps<{
  label: string
  value: string
  hint?: string
  variant?: 'accent' | 'gold'
  to?: string
}>()
</script>
<template>
  <component
    :is="to ? resolveComponent('NuxtLink') : 'div'"
    :to="to"
    class="stat-card no-underline"
    :class="variant ? `is-${variant}` : ''"
  >
    <span class="stat-label">{{ label }}</span>
    <span class="stat-value">{{ value }}</span>
    <span v-if="hint" class="stat-hint">{{ hint }}</span>
  </component>
</template>
