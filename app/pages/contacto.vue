<script setup lang="ts">
import type { ContactMessage } from '@/types'
import { PAGE_SIZE } from '@/utils/constants'
import { formatDateTime } from '@/utils/format'
import { optionsOf } from '@/utils/labels'

useHead({ title: 'Contacto' })

const { list, isLoading, page, filters, reload, onPage } =
  usePagedList<ContactMessage>('/admin/contact-messages', ['status'])
const setStatus = async (row: ContactMessage, status: string) => {
  await sendData('put', `/admin/contact-messages/${row.id}`, { status }).catch(
    () => null,
  )
  await reload(false)
}
</script>
<template>
  <div>
    <AppPageHeader
      title="Contacto"
      subtitle="Lo que escriben en el formulario de la landing. Respóndeles por correo."
    >
      <Select
        v-model="filters.status"
        :options="optionsOf('contact')"
        option-label="label"
        option-value="value"
        placeholder="Todos"
        show-clear
        class="general-select solo-filter"
        @change="reload()"
      />
    </AppPageHeader>
    <AppTable
      :items="list?.results ?? []"
      :total="list?.rows"
      :page="page"
      :rows="PAGE_SIZE"
      :loading="isLoading"
      empty="No hay mensajes."
      @page="onPage"
    >
      <Column header="De">
        <template #body="{ data }">
          <strong class="block">{{ data.name }}</strong>
          <a :href="`mailto:${data.email}`">{{ data.email }}</a>
        </template>
      </Column>
      <Column header="Mensaje">
        <template #body="{ data }"
          ><span class="whitespace-pre-line">{{ data.message }}</span></template
        >
      </Column>
      <Column header="Recibido">
        <template #body="{ data }">{{
          formatDateTime(data.createdAt)
        }}</template>
      </Column>
      <Column header="Estado">
        <template #body="{ data }">
          <Select
            :model-value="data.status"
            :options="optionsOf('contact')"
            option-label="label"
            option-value="value"
            @update:model-value="(status: string) => setStatus(data, status)"
          />
        </template>
      </Column>
    </AppTable>
  </div>
</template>
