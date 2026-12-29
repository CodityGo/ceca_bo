<script setup lang="ts">
/// Campo de contraseña con el ojito para verla. Todo campo de contraseña del
/// panel va con este componente.
defineOptions({ inheritAttrs: false })
const password = defineModel<string>()
const isVisible = ref(false)
</script>
<template>
  <div class="relative">
    <InputText
      v-bind="$attrs"
      v-model="password"
      :type="isVisible ? 'text' : 'password'"
      class="!pr-12"
    />
    <button
      type="button"
      class="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-text-body"
      :aria-label="isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
      :aria-pressed="isVisible"
      data-cy="password-toggle"
      @click="isVisible = !isVisible"
    >
      <AppIcon :name="isVisible ? 'visibility_off' : 'visibility'" />
    </button>
  </div>
</template>
