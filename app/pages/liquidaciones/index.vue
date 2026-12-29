<script setup lang="ts">
import type { PayoutRow } from '@/types'
import { PAGE_SIZE } from '@/utils/constants'
import { formatCop, formatDate, formatNumber } from '@/utils/format'
import { optionsOf } from '@/utils/labels'

useHead({ title: 'Liquidaciones' })

const { list, isLoading, page, search, filters, reload, onSearch, onPage } =
  usePagedList<PayoutRow>('/admin/payouts', ['status'])
</script>
<template>
  <div>
    <AppPageHeader
      title="Liquidaciones"
      subtitle="Se crean solas cada semana, el día de pago. Haz la transferencia y registra la referencia."
    />
    <AppListFilters
      v-model="search"
      placeholder="Profesional o referencia"
      @search="onSearch"
    >
      <Select
        v-model="filters.status"
        :options="optionsOf('payout')"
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
      empty="Todavía no hay liquidaciones."
      @page="onPage"
    >
      <Column header="Profesional">
        <template #body="{ data }">
          <NuxtLink
            :to="`/liquidaciones/${data.id}`"
            class="no-underline text-text"
          >
            <strong>{{ data.professional }}</strong>
          </NuxtLink>
        </template>
      </Column>
      <Column header="Corte">
        <template #body="{ data }">{{ formatDate(data.periodEnd) }}</template>
      </Column>
      <Column header="Servicios">
        <template #body="{ data }">{{ formatNumber(data.jobs) }}</template>
      </Column>
      <Column header="Cobrado">
        <template #body="{ data }"
          ><span class="amount">{{ formatCop(data.gross) }}</span></template
        >
      </Column>
      <Column header="Comisión">
        <template #body="{ data }"
          ><span class="amount">{{
            formatCop(data.commission)
          }}</span></template
        >
      </Column>
      <Column header="A pagar">
        <template #body="{ data }"
          ><strong class="amount">{{ formatCop(data.net) }}</strong></template
        >
      </Column>
      <Column header="Estado">
        <template #body="{ data }"
          ><AppStatusTag group="payout" :value="data.status"
        /></template>
      </Column>
    </AppTable>
  </div>
</template>
