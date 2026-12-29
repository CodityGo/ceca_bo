<script setup lang="ts">
import { CATALOG_PAGES } from '@/utils/resources'

const route = useRoute()
const definition = computed(() => CATALOG_PAGES[String(route.params.lista)])
if (!definition.value) {
  throw createError({ statusCode: 404, statusMessage: 'No existe esa lista' })
}
useHead({ title: () => definition.value?.title ?? '' })
</script>
<template>
  <CatalogManager
    v-if="definition"
    :key="definition.resource"
    :definition="definition"
  />
</template>
