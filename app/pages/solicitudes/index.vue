<script setup lang="ts">
import { storeToRefs } from 'pinia'
import type { RequestRow } from '@/types'
import { useCatalogStore } from '@/stores/catalog.store'
import { optionsOf } from '@/utils/labels'

useHead({ title: 'Solicitudes' })

const catalog = useCatalogStore()
const { getServiceOptions } = storeToRefs(catalog)
const { list, isLoading, page, search, filters, reload, onSearch, onPage } =
  usePagedList<RequestRow>('/admin/requests', ['status', 'serviceId'])
onMounted(() => catalog.loadServices().catch(() => null))
</script>
<template>
  <div>
    <AppPageHeader
      title="Solicitudes"
      subtitle="Todo lo que se ha pedido, de la publicación a la calificación."
    />
    <AppListFilters
      v-model="search"
      placeholder="Título, barrio, cliente o profesional"
      @search="onSearch"
    >
      <Select
        v-model="filters.status"
        :options="optionsOf('request')"
        option-label="label"
        option-value="value"
        placeholder="Todos los estados"
        show-clear
        class="general-select solo-filter"
        @change="reload()"
      />
      <Select
        v-model="filters.serviceId"
        :options="getServiceOptions"
        option-label="label"
        option-value="value"
        placeholder="Todos los servicios"
        show-clear
        class="general-select solo-filter"
        @change="reload()"
      />
    </AppListFilters>
    <RequestsTable
      :items="list?.results ?? []"
      :total="list?.rows"
      :page="page"
      :loading="isLoading"
      paginated
      @page="onPage"
    />
  </div>
</template>
