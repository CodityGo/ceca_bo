<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import { useSessionStore } from '@/stores/session.store'

definePageMeta({ layout: 'auth' })
useHead({ title: 'Entrar' })

const session = useSessionStore()
const isSending = ref(false)

const { defineField, handleSubmit, errors } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      email: z
        .string()
        .trim()
        .min(1, 'Escribe tu correo')
        .email('Escribe un correo válido'),
      password: z.string().min(1, 'Escribe tu contraseña'),
    }),
  ),
})
const [email, emailAttrs] = defineField('email')
const [password, passwordAttrs] = defineField('password')

const submit = handleSubmit(async (values) => {
  isSending.value = true
  try {
    if (await session.login(values)) await navigateTo('/')
  } catch {
    // El toast ya mostró el mensaje del backend.
  } finally {
    isSending.value = false
  }
})
</script>
<template>
  <form class="auth-card" novalidate @submit.prevent="submit">
    <div class="auth-brand">
      <img src="/favicon.svg" alt="Cerca" width="96" height="96" />
      <h1>Back office</h1>
      <p>Entra con tu cuenta de administrador.</p>
    </div>
    <AppField label="Correo" for="email" :error="errors.email">
      <InputText
        id="email"
        v-model="email"
        v-bind="emailAttrs"
        type="email"
        autocomplete="username"
        :invalid="Boolean(errors.email)"
      />
    </AppField>
    <AppField label="Contraseña" for="password" :error="errors.password">
      <AppPasswordInput
        id="password"
        v-model="password"
        v-bind="passwordAttrs"
        autocomplete="current-password"
        :invalid="Boolean(errors.password)"
      />
    </AppField>
    <button
      type="submit"
      class="app-button primary w-full"
      :disabled="isSending"
      data-cy="login-submit"
    >
      <i v-if="isSending" class="pi pi-spin pi-spinner" />
      Entrar
    </button>
  </form>
</template>
