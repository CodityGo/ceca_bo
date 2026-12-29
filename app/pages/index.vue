<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useDashboardStore } from '@/stores/dashboard.store'
import { activityData, billedData, chartOptions } from '@/utils/charts'
import {
  formatCop,
  formatDecimal,
  formatNumber,
  formatShare,
  shortDay,
  toDay,
} from '@/utils/format'
import { CANCELLED_BY } from '@/utils/labels'

useHead({ title: 'Tablero' })

const store = useDashboardStore()
const { getData, getIsLoading } = storeToRefs(store)

const PRESETS = [
  { label: '7 días', value: 7 },
  { label: '30 días', value: 30 },
  { label: '90 días', value: 90 },
]
const preset = ref<number | null>(30)
const daysAgo = (days: number) => new Date(Date.now() - (days - 1) * 86_400_000)
const range = ref<(Date | null)[]>([daysAgo(30), new Date()])
const showTable = ref(false)

const load = () => {
  const [from, to] = range.value
  if (from && to) store.load(toDay(from), toDay(to)).catch(() => null)
}
const usePreset = (days: number | null) => {
  if (!days) return
  range.value = [daysAgo(days), new Date()]
  load()
}
const onRange = () => {
  if (range.value[1]) {
    preset.value = null
    load()
  }
}

const kpis = computed(() => {
  const data = getData.value
  if (!data) return []
  const { totals, previous } = data
  const metric = (
    key:
      | 'requests'
      | 'completed'
      | 'billed'
      | 'commission'
      | 'newUsers'
      | 'newProfessionals',
    label: string,
    format: (value: number) => string = formatNumber,
  ) => ({
    label,
    value: format(totals[key]),
    current: totals[key],
    previous: previous[key],
  })
  return [
    metric('billed', 'Facturado en servicios', formatCop),
    metric('commission', 'Comisión de la plataforma', formatCop),
    metric('requests', 'Solicitudes'),
    metric('completed', 'Servicios completados'),
    metric('newUsers', 'Cuentas nuevas'),
    metric('newProfessionals', 'Profesionales nuevos'),
  ]
})

const quality = computed(() => {
  const totals = getData.value?.totals
  if (!totals) return []
  return [
    {
      label: 'Valor promedio por servicio',
      value: totals.completed
        ? formatCop(totals.billed / totals.completed)
        : '—',
    },
    {
      label: 'Solicitudes con al menos una postulación',
      value: formatShare(totals.withOffers, totals.requests),
    },
    {
      label: 'Solicitudes que encontraron profesional',
      value: formatShare(totals.accepted, totals.requests),
    },
    {
      label: 'Espera hasta la primera postulación',
      value:
        totals.minutesToFirstOffer === null
          ? '—'
          : `${formatDecimal(totals.minutesToFirstOffer)} min`,
    },
    {
      label: 'Calificación promedio',
      value: formatDecimal(totals.averageRating),
    },
    { label: 'Servicios cancelados', value: formatNumber(totals.cancelled) },
  ]
})

const todo = computed(() => {
  const now = getData.value?.now
  if (!now) return []
  return [
    {
      label: 'Profesionales por revisar',
      count: now.enrollmentsToReview,
      to: '/profesionales?status=review',
    },
    {
      label: 'Liquidaciones por pagar',
      count: now.payoutsPending,
      hint: formatCop(now.payoutsPendingAmount),
      to: '/liquidaciones?status=pending',
    },
    {
      label: 'Devoluciones pendientes',
      count: now.refundsPending,
      to: '/pagos?status=refund_pending',
    },
    {
      label: 'Mensajes sin leer',
      count: now.newMessages,
      to: '/contacto?status=new',
    },
  ]
})

const maxRequests = computed(() =>
  Math.max(1, ...(getData.value?.byService ?? []).map((row) => row.requests)),
)

onMounted(load)
</script>
<template>
  <div>
    <AppPageHeader title="Tablero" subtitle="Cómo va la plataforma." />
    <div class="filters-bar">
      <SelectButton
        v-model="preset"
        :options="PRESETS"
        option-label="label"
        option-value="value"
        @update:model-value="usePreset"
      />
      <DatePicker
        v-model="range"
        selection-mode="range"
        :max-date="new Date()"
        date-format="d M yy"
        show-icon
        class="w-72"
        aria-label="Período"
        @update:model-value="onRange"
      />
    </div>

    <div v-if="!getData && getIsLoading" class="page-loader">
      <ProgressSpinner />
    </div>
    <div v-if="getData" class="flex flex-col gap-5">
      <section
        class="grid grid-cols-2 xl:grid-cols-4 gap-4"
        aria-label="Pendientes"
      >
        <AppStatCard
          v-for="item in todo"
          :key="item.label"
          :label="item.label"
          :value="formatNumber(item.count)"
          :hint="item.hint"
          :to="item.to"
        />
      </section>

      <section
        class="grid grid-cols-2 xl:grid-cols-3 gap-4"
        aria-label="Resultados del período"
      >
        <div v-for="kpi in kpis" :key="kpi.label" class="stat-card">
          <span class="stat-label">{{ kpi.label }}</span>
          <span class="stat-value">{{ kpi.value }}</span>
          <MetricDelta :current="kpi.current" :previous="kpi.previous" />
        </div>
      </section>

      <div class="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section class="panel-card">
          <header>
            <div>
              <h2>Solicitudes por día</h2>
              <p>Las que se publicaron y las que se terminaron.</p>
            </div>
          </header>
          <Chart
            type="line"
            :data="activityData(getData.daily)"
            :options="chartOptions(false, true)"
            class="chart-box"
            role="img"
            aria-label="Solicitudes publicadas y completadas por día"
          />
        </section>
        <section class="panel-card">
          <header>
            <div>
              <h2>Facturado por día</h2>
              <p>Valor acordado de los servicios terminados.</p>
            </div>
          </header>
          <Chart
            type="bar"
            :data="billedData(getData.daily)"
            :options="chartOptions(true)"
            class="chart-box"
            role="img"
            aria-label="Facturado por día"
          />
        </section>
      </div>
      <button
        class="app-button secondary is-small self-start"
        @click="showTable = !showTable"
      >
        {{ showTable ? 'Ocultar' : 'Ver' }} los datos por día
      </button>
      <AppTable
        v-if="showTable"
        :items="[...getData.daily].reverse()"
        data-key="day"
        :paginated="false"
      >
        <Column header="Día">
          <template #body="{ data }">{{ shortDay(data.day) }}</template>
        </Column>
        <Column field="requests" header="Solicitudes" />
        <Column field="completed" header="Completadas" />
        <Column header="Facturado">
          <template #body="{ data }">{{ formatCop(data.billed) }}</template>
        </Column>
      </AppTable>

      <div class="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
        <section class="panel-card xl:col-span-2">
          <header><h2>Por servicio</h2></header>
          <table class="w-full text-left">
            <thead>
              <tr class="text-sm text-text-body">
                <th class="font-semibold pb-2">Servicio</th>
                <th class="font-semibold pb-2 w-1/3">Solicitudes</th>
                <th class="font-semibold pb-2 text-right">Completadas</th>
                <th class="font-semibold pb-2 text-right">Facturado</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in getData.byService" :key="row.name">
                <td class="py-2 pr-3">{{ row.name }}</td>
                <td class="py-2 pr-3">
                  <div class="flex items-center gap-2">
                    <div class="flex-1">
                      <div
                        class="magnitude"
                        :style="{
                          width: `${(row.requests / maxRequests) * 100}%`,
                        }"
                      />
                    </div>
                    <span class="amount w-8 text-right">{{
                      row.requests
                    }}</span>
                  </div>
                </td>
                <td class="py-2 text-right amount">{{ row.completed }}</td>
                <td class="py-2 pl-3 text-right amount">
                  {{ formatCop(row.billed) }}
                </td>
              </tr>
            </tbody>
          </table>
        </section>
        <section class="panel-card">
          <header><h2>Calidad del servicio</h2></header>
          <dl class="m-0 flex flex-col gap-3">
            <div
              v-for="item in quality"
              :key="item.label"
              class="flex justify-between gap-3"
            >
              <dt class="text-text-body">{{ item.label }}</dt>
              <dd class="m-0 amount font-bold">{{ item.value }}</dd>
            </div>
            <div
              v-for="item in getData.cancellations"
              :key="item.by"
              class="flex justify-between gap-3 pl-4 text-sm text-text-body"
            >
              <dt>{{ CANCELLED_BY[item.by] ?? item.by }}</dt>
              <dd class="m-0 amount">{{ item.count }}</dd>
            </div>
          </dl>
        </section>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
        <section class="panel-card xl:col-span-2">
          <header><h2>Profesionales con más servicios</h2></header>
          <AppTable
            :items="getData.topProfessionals"
            data-key="accountId"
            :paginated="false"
            empty="Nadie terminó servicios en este período."
          >
            <Column header="Profesional">
              <template #body="{ data }"
                ><NuxtLink :to="`/profesionales/${data.accountId}`">{{
                  data.name
                }}</NuxtLink></template
              >
            </Column>
            <Column field="completed" header="Servicios" />
            <Column header="Facturado">
              <template #body="{ data }">{{ formatCop(data.billed) }}</template>
            </Column>
            <Column header="Calificación">
              <template #body="{ data }">{{
                formatDecimal(data.rating)
              }}</template>
            </Column>
          </AppTable>
        </section>
        <section class="panel-card">
          <header><h2>Ahora mismo</h2></header>
          <dl class="m-0 flex flex-col gap-3">
            <div class="flex justify-between">
              <dt class="text-text-body">Servicios en progreso</dt>
              <dd class="m-0 font-bold">{{ getData.now.inProgress }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-text-body">Buscando profesional</dt>
              <dd class="m-0 font-bold">{{ getData.now.searching }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-text-body">Profesionales aprobados</dt>
              <dd class="m-0 font-bold">
                {{ getData.now.approvedProfessionals }}
              </dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-text-body">Cuentas activas</dt>
              <dd class="m-0 font-bold">{{ getData.now.activeUsers }}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  </div>
</template>
