<script setup lang="ts">
import type { AuditRow } from '@/types'
import { PAGE_SIZE } from '@/utils/constants'
import { formatDateTime } from '@/utils/format'
import { AUDIT_ENTITIES } from '@/utils/labels'

useHead({ title: 'Actividad' })

const { list, isLoading, page, search, filters, reload, onSearch, onPage } =
  usePagedList<AuditRow>('/admin/audit', ['entity'])
const entities = Object.entries(AUDIT_ENTITIES).map(([value, label]) => ({
  value,
  label,
}))
const VERBS: Record<string, string> = {
  POST: 'Creó o ejecutó',
  PUT: 'Cambió',
  DELETE: 'Eliminó',
}
const verbOf = (action: string) => VERBS[action.split(' ')[0] ?? ''] ?? action
</script>
<template>
  <div>
    <AppPageHeader
      title="Actividad"
      subtitle="Cada cambio hecho desde el back office: quién, cuándo y con qué datos."
    />
    <AppListFilters
      v-model="search"
      placeholder="Administrador o registro"
      @search="onSearch"
    >
      <Select
        v-model="filters.entity"
        :options="entities"
        option-label="label"
        option-value="value"
        placeholder="Todos los módulos"
        show-clear
        class="general-select solo-filter"
        @change="reload()"
      />
    </AppListFilters>
    <AppTable
      :items="list?.results ?? []"
      :total="list?.rows"
      :page="page"
      :rows="PAGE_SIZE"
      :loading="isLoading"
      @page="onPage"
    >
      <Column header="Cuándo">
        <template #body="{ data }">{{
          formatDateTime(data.createdAt)
        }}</template>
      </Column>
      <Column field="admin" header="Quién" />
      <Column header="Qué">
        <template #body="{ data }">
          <strong class="block"
            >{{ verbOf(data.action) }} ·
            {{ AUDIT_ENTITIES[data.entity] ?? data.entity }}</strong
          >
          <small class="text-text-body">{{ data.action }}</small>
        </template>
      </Column>
      <Column header="Datos">
        <template #body="{ data }">
          <details v-if="data.payload && Object.keys(data.payload).length">
            <summary class="cursor-pointer">Ver</summary>
            <pre class="text-xs whitespace-pre-wrap break-words m-0">{{
              JSON.stringify(data.payload, null, 2)
            }}</pre>
          </details>
        </template>
      </Column>
    </AppTable>
  </div>
</template>
