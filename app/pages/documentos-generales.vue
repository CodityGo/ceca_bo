<script setup lang="ts">
import { fieldResource } from '@/utils/resources'

useHead({ title: 'Documentos generales' })

const definition = {
  ...fieldResource('professional'),
  title: 'Documentos generales',
  subtitle:
    'Lo que se le pide a todo profesional, una sola vez y sin importar el servicio.',
}
</script>
<template>
  <CatalogManager
    :definition="definition"
    :scope="{ serviceId: null, form: 'professional' }"
  />
</template>
