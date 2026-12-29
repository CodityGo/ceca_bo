<script setup lang="ts">
import type { RequestRow } from '@/types'
import { PAGE_SIZE } from '@/utils/constants'
import { formatCop, formatDateTime } from '@/utils/format'

defineProps<{
  items: RequestRow[]
  total?: number
  page?: number
  loading?: boolean
  paginated?: boolean
}>()
defineEmits<{ page: [page: number] }>()
</script>
<template>
  <AppTable
    :items="items"
    :total="total"
    :page="page"
    :rows="PAGE_SIZE"
    :loading="loading"
    :paginated="paginated"
    empty="No hay solicitudes."
    @page="$emit('page', $event)"
  >
    <Column header="Solicitud">
      <template #body="{ data }">
        <NuxtLink
          :to="`/solicitudes/${data.id}`"
          class="no-underline text-text"
        >
          <strong class="block">{{ data.title }}</strong>
          <small class="text-text-body">{{ data.area || 'Sin barrio' }}</small>
        </NuxtLink>
      </template>
    </Column>
    <Column header="Servicio">
      <template #body="{ data }"
        ><AppServiceBadge
          :icon="data.serviceIcon"
          :color="data.serviceColor"
          :name="data.service"
      /></template>
    </Column>
    <Column field="customer" header="Cliente" />
    <Column header="Profesional">
      <template #body="{ data }">{{ data.professional || '—' }}</template>
    </Column>
    <Column header="Cuándo">
      <template #body="{ data }">
        {{ formatDateTime(data.startsAt) }}
      </template>
    </Column>
    <Column header="Valor">
      <template #body="{ data }"
        ><span class="amount">{{
          formatCop(data.agreedPrice || data.offeredPrice)
        }}</span></template
      >
    </Column>
    <Column header="Estado">
      <template #body="{ data }"
        ><AppStatusTag group="request" :value="data.status"
      /></template>
    </Column>
  </AppTable>
</template>
