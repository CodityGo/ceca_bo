<script setup lang="ts">
/// Cuánto cambió frente al período anterior. Sin con qué comparar, lo dice: un
/// "+100 %" contra cero no significa nada.
const props = defineProps<{ current: number; previous: number }>()
const change = computed(() =>
  props.previous > 0
    ? Math.round(((props.current - props.previous) / props.previous) * 100)
    : null,
)
</script>
<template>
  <span v-if="change === null" class="text-xs text-text-body"
    >Sin datos del período anterior</span
  >
  <span v-else class="text-xs text-text-body">
    <strong class="text-brand-ink"
      >{{ change > 0 ? '▲ +' : change < 0 ? '▼ ' : '' }}{{ change }} %</strong
    >
    vs. período anterior
  </span>
</template>
