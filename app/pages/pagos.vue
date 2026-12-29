<script setup lang="ts">
import type { PaymentRow } from '@/types'
import { PAGE_SIZE } from '@/utils/constants'
import { formatCop, formatDateTime } from '@/utils/format'
import { optionsOf } from '@/utils/labels'

useHead({ title: 'Pagos de clientes' })

const { list, isLoading, page, search, filters, reload, onSearch, onPage } =
  usePagedList<PaymentRow>('/admin/payments', ['status'])
const statusOf = (row: PaymentRow) =>
  row.status === 'paid' && row.requestStatus === 'cancelled'
    ? 'refund_pending'
    : row.status
</script>
<template>
  <div>
    <AppPageHeader
      title="Pagos de clientes"
      subtitle="Lo que entró por la plataforma y lo que se devolvió. Una devolución pendiente se reintenta desde la solicitud."
    />
    <AppListFilters
      v-model="search"
      placeholder="Referencia, servicio o cliente"
      @search="onSearch"
    >
      <Select
        v-model="filters.status"
        :options="optionsOf('payment')"
        option-label="label"
        option-value="value"
        placeholder="Todos los estados"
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
      empty="No hay pagos con ese filtro."
      @page="onPage"
    >
      <Column header="Servicio">
        <template #body="{ data }">
          <NuxtLink
            :to="`/solicitudes/${data.id}`"
            class="no-underline text-text"
          >
            <strong class="block">{{ data.title }}</strong>
            <small class="text-text-body">{{ data.reference }}</small>
          </NuxtLink>
        </template>
      </Column>
      <Column field="customer" header="Cliente" />
      <Column field="method" header="Medio" />
      <Column header="Pagó">
        <template #body="{ data }"
          ><span class="amount">{{ formatCop(data.amount) }}</span></template
        >
      </Column>
      <Column header="Devuelto">
        <template #body="{ data }"
          ><span class="amount">{{
            data.refunded ? formatCop(data.refunded) : '—'
          }}</span></template
        >
      </Column>
      <Column header="Estado">
        <template #body="{ data }"
          ><AppStatusTag group="payment" :value="statusOf(data)"
        /></template>
      </Column>
      <Column header="Fecha">
        <template #body="{ data }">{{
          formatDateTime(data.createdAt)
        }}</template>
      </Column>
    </AppTable>
  </div>
</template>
