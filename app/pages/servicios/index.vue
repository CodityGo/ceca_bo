<script setup lang="ts">
import { formatCop } from '@/utils/format'
import { SERVICE_RESOURCE } from '@/utils/resources'

useHead({ title: 'Servicios' })
</script>
<template>
  <CatalogManager
    :definition="SERVICE_RESOURCE"
    :detail="(item) => `/servicios/${item.id}`"
  >
    <template #meta="{ item }">
      <small>Desde {{ formatCop(Number(item.minPrice)) }}</small>
    </template>
  </CatalogManager>
</template>
