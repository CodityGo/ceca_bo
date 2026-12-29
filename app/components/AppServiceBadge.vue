<script setup lang="ts">
defineProps<{ icon: string; color: string; name: string }>()
</script>
<template>
  <span class="inline-flex items-center gap-2 whitespace-nowrap">
    <AppIcon :name="icon" :color="color" class="text-xl" />
    {{ name }}
  </span>
</template>
