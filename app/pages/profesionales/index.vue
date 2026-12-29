<script setup lang="ts">
import { storeToRefs } from 'pinia'
import type { EnrollmentRow } from '@/types'
import { useCatalogStore } from '@/stores/catalog.store'
import { PAGE_SIZE } from '@/utils/constants'
import { formatDate } from '@/utils/format'
import { optionsOf } from '@/utils/labels'

useHead({ title: 'Profesionales' })

const catalog = useCatalogStore()
const { getServiceOptions } = storeToRefs(catalog)
const { list, isLoading, page, search, filters, reload, onSearch, onPage } =
  usePagedList<EnrollmentRow>('/admin/professionals', ['status', 'serviceId'])
onMounted(() => catalog.loadServices().catch(() => null))
</script>
<template>
  <div>
    <AppPageHeader
      title="Profesionales"
      subtitle="Cada servicio se aprueba por separado. Primero salen los que esperan respuesta."
    />
    <AppListFilters
      v-model="search"
      placeholder="Nombre, correo o documento"
      @search="onSearch"
    >
      <Select
        v-model="filters.status"
        :options="optionsOf('enrollment')"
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
    <AppTable
      :items="
        (list?.results ?? []).map((row) => ({
          ...row,
          rowKey: row.id + row.serviceId,
        }))
      "
      :total="list?.rows"
      :page="page"
      :rows="PAGE_SIZE"
      :loading="isLoading"
      data-key="rowKey"
      empty="No hay inscripciones con ese filtro."
      @page="onPage"
    >
      <Column header="Persona">
        <template #body="{ data }">
          <NuxtLink
            :to="`/profesionales/${data.id}`"
            class="no-underline text-text"
          >
            <strong class="block">{{ data.name }}</strong>
            <small class="text-text-body">{{ data.email }}</small>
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
      <Column header="Estado">
        <template #body="{ data }"
          ><AppStatusTag group="enrollment" :value="data.status"
        /></template>
      </Column>
      <Column header="Envió documentos">
        <template #body="{ data }">{{ formatDate(data.submittedAt) }}</template>
      </Column>
      <Column header="">
        <template #body="{ data }">
          <NuxtLink
            :to="`/profesionales/${data.id}`"
            class="app-button transparent is-small"
          >
            {{ data.status === 'review' ? 'Revisar' : 'Ver' }}
            <i class="pi pi-angle-right" />
          </NuxtLink>
        </template>
      </Column>
    </AppTable>
  </div>
</template>
