<script setup lang="ts">
/// Un ícono de Material Symbols, el mismo juego que usa el app.
defineProps<{ name: string; color?: string }>()
</script>
<template>
  <span
    class="material-symbols-rounded"
    :style="color ? { color } : undefined"
    aria-hidden="true"
    >{{ name }}</span
  >
</template>
