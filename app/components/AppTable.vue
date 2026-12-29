<script setup lang="ts" generic="T">
import type { DataTablePageEvent } from 'primevue/datatable'

/// Tabla paginada por el servidor: `page` empieza en 0, como el `offset` del
/// backend.
const props = withDefaults(
  defineProps<{
    items: T[]
    total?: number
    page?: number
    rows?: number
    loading?: boolean
    paginated?: boolean
    empty?: string
    dataKey?: string
  }>(),
  {
    total: 0,
    page: 0,
    rows: 20,
    loading: false,
    paginated: true,
    empty: 'No hay nada para mostrar.',
    dataKey: 'id',
  },
)

const emit = defineEmits<{ page: [page: number] }>()

const onPage = (event: DataTablePageEvent) => emit('page', event.page)
</script>
<template>
  <DataTable
    class="app-table"
    :value="items"
    :loading="loading"
    :lazy="paginated"
    :paginator="paginated && total > rows"
    :rows="rows"
    :total-records="total"
    :first="props.page * rows"
    :data-key="dataKey"
    scrollable
    @page="onPage"
  >
    <template #empty>
      <p class="text-center text-text-body py-6 m-0">{{ empty }}</p>
    </template>
    <slot />
  </DataTable>
</template>
