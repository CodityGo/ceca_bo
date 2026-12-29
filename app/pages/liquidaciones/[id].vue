<script setup lang="ts">
import type { BankAccount, PayoutDetail } from '@/types'
import { formatCop, formatDate, formatDateTime } from '@/utils/format'

useHead({ title: 'Liquidación' })
const route = useRoute()
const id = String(route.params.id)
const payout = ref<PayoutDetail | null>(null)
const bank = ref<BankAccount | null>(null)
const isPaying = ref(false)

const deductions = computed(() =>
  payout.value
    ? [
        ['Comisión de la plataforma', payout.value.commission],
        ['IVA sobre la comisión', payout.value.commissionTax],
        ['Retención en la fuente', payout.value.incomeWithholding],
        ['Retención de ICA', payout.value.icaWithholding],
        ['Multas', payout.value.fines],
      ].filter(([, amount]) => Number(amount) > 0)
    : [],
)

const load = async () => {
  payout.value = await fetchData<PayoutDetail>(`/admin/payouts/${id}`)
  if (payout.value) {
    bank.value = await fetchData<BankAccount>(
      `/admin/accounts/${payout.value.accountId}/bank-account`,
    )
  }
}
const pay = async (reference: string) => {
  await sendData('post', `/admin/payouts/${id}/pay`, { reference })
  await load()
}
onMounted(() => load().catch(() => null))
</script>
<template>
  <div v-if="payout">
    <AppPageHeader
      :title="formatCop(payout.net)"
      :subtitle="`Servicios terminados antes del ${formatDate(payout.periodEnd)}`"
      back="/liquidaciones"
    >
      <AppStatusTag group="payout" :value="payout.status" />
      <button
        v-if="payout.status === 'pending'"
        class="app-button primary"
        data-cy="payout-pay"
        @click="isPaying = true"
      >
        Registrar pago
      </button>
    </AppPageHeader>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
      <section class="panel-card xl:col-span-2">
        <header><h2>Servicios</h2></header>
        <AppTable :items="payout.items" data-key="requestId" :paginated="false">
          <Column header="Servicio">
            <template #body="{ data }">
              <NuxtLink :to="`/solicitudes/${data.requestId}`">{{
                data.title
              }}</NuxtLink>
            </template>
          </Column>
          <Column header="Terminó">
            <template #body="{ data }">{{
              formatDateTime(data.completedAt)
            }}</template>
          </Column>
          <Column header="Valor">
            <template #body="{ data }"
              ><span class="amount">{{
                formatCop(data.amount)
              }}</span></template
            >
          </Column>
        </AppTable>
      </section>
      <div class="flex flex-col gap-5">
        <section class="panel-card">
          <header><h2>Resumen</h2></header>
          <dl class="m-0 flex flex-col gap-2">
            <div class="flex justify-between">
              <dt>Pagado por los clientes</dt>
              <dd class="m-0 amount">{{ formatCop(payout.gross) }}</dd>
            </div>
            <div
              v-for="[label, amount] in deductions"
              :key="label"
              class="flex justify-between text-text-body"
            >
              <dt>{{ label }}</dt>
              <dd class="m-0 amount">− {{ formatCop(Number(amount)) }}</dd>
            </div>
            <div class="flex justify-between font-bold pt-2">
              <dt>A pagar</dt>
              <dd class="m-0 amount">{{ formatCop(payout.net) }}</dd>
            </div>
          </dl>
          <p v-if="payout.paidAt" class="mb-0 text-text-body">
            Pagado el {{ formatDateTime(payout.paidAt) }}. Referencia
            {{ payout.reference }}.
          </p>
        </section>
        <section class="panel-card">
          <header><h2>A dónde pagar</h2></header>
          <BankAccountCard :account="bank" />
        </section>
      </div>
    </div>

    <AppReasonDialog
      v-model="isPaying"
      title="Registrar pago"
      :text="`Hazlo después de transferir ${formatCop(payout.net)}. El profesional recibe el aviso con la referencia.`"
      label="Referencia de la transferencia"
      action="Marcar como pagada"
      :submit="pay"
    />
  </div>
  <div v-else class="page-loader"><ProgressSpinner /></div>
</template>
