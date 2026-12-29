<script setup lang="ts">
/// Etiqueta, ayuda y error alrededor de cualquier campo de PrimeVue.
defineProps<{ label: string; error?: string; hint?: string; for?: string }>()
</script>
<template>
  <div class="general-input general-form">
    <label :for="$props.for">{{ label }}</label>
    <slot />
    <small v-if="hint && !error" class="field-hint">{{ hint }}</small>
    <small v-if="error" class="field-error">{{ error }}</small>
  </div>
</template>
