<script setup lang="ts">
import type { AccountDetail, Paginated, RequestRow } from '@/types'
import { formatCop, formatDate, formatNumber } from '@/utils/format'

const route = useRoute()
const id = String(route.params.id)
const account = ref<AccountDetail | null>(null)
const requests = ref<Paginated<RequestRow> | null>(null)
const isDisabling = ref(false)
useHead({ title: () => account.value?.firstName ?? 'Usuario' })

const load = async () => {
  const [detail, rows] = await Promise.all([
    fetchData<AccountDetail>(`/admin/accounts/${id}`),
    fetchPage<RequestRow>('/admin/requests', { customerId: id, limit: 10 }),
  ])
  account.value = detail
  requests.value = rows
}
const setAccess = async (enabled: boolean, reason = '') => {
  await sendData('put', `/admin/accounts/${id}/access`, { enabled, reason })
  await load()
}
onMounted(() => load().catch(() => null))
</script>
<template>
  <div v-if="account">
    <AppPageHeader
      :title="`${account.firstName} ${account.lastName}`"
      :subtitle="account.email"
      back="/usuarios"
    >
      <NuxtLink
        v-if="account.isProfessional"
        :to="`/profesionales/${id}`"
        class="app-button secondary"
      >
        Ver como profesional
      </NuxtLink>
      <button
        v-if="account.disabledAt"
        class="app-button primary"
        @click="setAccess(true).catch(() => null)"
      >
        Reactivar cuenta
      </button>
      <button v-else class="app-button danger" @click="isDisabling = true">
        Inhabilitar cuenta
      </button>
    </AppPageHeader>

    <p
      v-if="account.disabledAt"
      class="panel-card !bg-red-50 text-red-700 font-semibold mb-5"
    >
      Inhabilitada el {{ formatDate(account.disabledAt) }}:
      {{ account.disabledReason }}
    </p>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
      <AppStatCard
        label="Solicitudes"
        :value="formatNumber(account.requests)"
      />
      <AppStatCard
        label="Completadas"
        :value="formatNumber(account.completed)"
      />
      <AppStatCard
        label="Canceladas por él o ella"
        :value="formatNumber(account.cancelled)"
      />
      <AppStatCard label="Ha pagado" :value="formatCop(account.spent)" />
    </div>

    <section class="panel-card mb-5">
      <header><h2>Datos</h2></header>
      <dl class="detail-grid m-0">
        <div>
          <dt>Documento</dt>
          <dd>{{ account.documentType }} {{ account.documentNumber }}</dd>
        </div>
        <div>
          <dt>Teléfono</dt>
          <dd>{{ account.phone || '—' }}</dd>
        </div>
        <div>
          <dt>Registro</dt>
          <dd>{{ formatDate(account.createdAt) }}</dd>
        </div>
      </dl>
    </section>

    <h2 class="text-xl font-extrabold mb-3">Últimas solicitudes</h2>
    <RequestsTable :items="requests?.results ?? []" :paginated="false" />

    <AppReasonDialog
      v-model="isDisabling"
      title="Inhabilitar cuenta"
      text="Se cierra su sesión y no podrá volver a entrar hasta que la reactives."
      label="Motivo"
      action="Inhabilitar"
      danger
      :submit="(reason) => setAccess(false, reason)"
    />
  </div>
  <div v-else class="page-loader"><ProgressSpinner /></div>
</template>
