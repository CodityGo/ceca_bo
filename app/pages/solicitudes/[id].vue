<script setup lang="ts">
import type { RequestDetail } from '@/types'
import { formatCop, formatDateTime } from '@/utils/format'
import { CANCELLED_BY } from '@/utils/labels'

const route = useRoute()
const id = String(route.params.id)
const request = ref<RequestDetail | null>(null)
const isCancelling = ref(false)
useHead({ title: () => request.value?.title ?? 'Solicitud' })

const canCancel = computed(() =>
  ['published', 'quoted', 'accepted', 'in_progress'].includes(
    request.value?.status ?? '',
  ),
)
const needsRefund = computed(
  () =>
    request.value?.status === 'cancelled' &&
    request.value.payment?.status === 'paid',
)
const fileIdOf = (url: string) => url.split('/').pop() ?? ''

const load = async () => {
  request.value = await fetchData<RequestDetail>(`/admin/requests/${id}`)
}
const cancel = async (reason: string) => {
  await sendData('post', `/admin/requests/${id}/cancel`, { reason })
  await load()
}
const refund = async () => {
  await sendData('post', `/admin/requests/${id}/refund`).catch(() => null)
  await load()
}
onMounted(() => load().catch(() => null))
</script>
<template>
  <div v-if="request">
    <AppPageHeader
      :title="request.title"
      :subtitle="request.service.name"
      back="/solicitudes"
    >
      <AppStatusTag group="request" :value="request.status" />
      <button v-if="needsRefund" class="app-button primary" @click="refund">
        Reintentar devolución
      </button>
      <button
        v-if="canCancel"
        class="app-button danger"
        data-cy="request-cancel"
        @click="isCancelling = true"
      >
        Cancelar servicio
      </button>
    </AppPageHeader>

    <p
      v-if="request.cancelledAt"
      class="panel-card !bg-red-50 text-red-700 font-semibold mb-5"
    >
      {{ CANCELLED_BY[request.cancelledBy] ?? 'Cancelada' }} ·
      {{ formatDateTime(request.cancelledAt) }}
      <template v-if="request.cancelReason">
        · {{ request.cancelReason }}</template
      >
    </p>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
      <div class="xl:col-span-2 flex flex-col gap-5">
        <section class="panel-card">
          <header><h2>Lo que se pidió</h2></header>
          <dl class="detail-grid m-0">
            <div v-for="row in request.details" :key="row.key">
              <dt>
                {{ row.label }}<template v-if="row.isPrivate"> 🔒</template>
              </dt>
              <dd>
                {{ row.text }}
                <span
                  v-for="(item, index) in row.items"
                  :key="index"
                  class="block"
                  >{{ item.title
                  }}<template v-if="item.subtitle">
                    · {{ item.subtitle }}</template
                  ></span
                >
                <span class="flex flex-wrap gap-2">
                  <AppPrivateFile
                    v-for="(file, index) in row.files"
                    :key="file.id"
                    :file-id="file.id"
                    :label="`Archivo ${index + 1}`"
                  />
                </span>
              </dd>
            </div>
          </dl>
        </section>

        <section class="panel-card">
          <header>
            <h2>Evidencias</h2>
            <p>{{ request.feed.done }} de {{ request.feed.total }} puntos</p>
          </header>
          <p v-if="!request.feed.evidences.length" class="m-0 text-text-body">
            Todavía no hay evidencias.
          </p>
          <ul class="m-0 p-0 list-none flex flex-col gap-3">
            <li
              v-for="evidence in request.feed.evidences"
              :key="evidence.id"
              class="flex flex-wrap items-center gap-3"
            >
              <span class="flex-1 min-w-48">
                <strong class="block">{{ evidence.name }}</strong>
                <small class="text-text-body"
                  >{{ evidence.category }} ·
                  {{ formatDateTime(evidence.createdAt) }}</small
                >
                <span v-if="evidence.detail" class="block">{{
                  evidence.detail
                }}</span>
              </span>
              <AppPrivateFile
                v-if="evidence.fileUrl"
                :file-id="fileIdOf(evidence.fileUrl)"
                :label="evidence.kind === 'video' ? 'Ver video' : 'Ver foto'"
              />
            </li>
          </ul>
        </section>

        <section v-if="request.messages.length" class="panel-card">
          <header><h2>Conversación</h2></header>
          <ul class="m-0 p-0 list-none flex flex-col gap-2">
            <li v-for="message in request.messages" :key="message.id">
              <strong>{{
                message.senderId === request.customer?.id
                  ? 'Cliente'
                  : 'Profesional'
              }}</strong>
              <small class="text-text-body">
                · {{ formatDateTime(message.createdAt) }}</small
              >
              <span class="block">{{ message.text }}</span>
            </li>
          </ul>
        </section>
      </div>

      <div class="flex flex-col gap-5">
        <section class="panel-card">
          <header><h2>Servicio</h2></header>
          <dl class="m-0 flex flex-col gap-3">
            <div v-if="request.customer">
              <dt class="text-sm text-text-body">Cliente</dt>
              <dd class="m-0">
                <NuxtLink :to="`/usuarios/${request.customer.id}`">{{
                  request.customer.name
                }}</NuxtLink>
                · {{ request.customer.phone }}
              </dd>
            </div>
            <div v-if="request.professional">
              <dt class="text-sm text-text-body">Profesional</dt>
              <dd class="m-0">
                <NuxtLink :to="`/profesionales/${request.professional.id}`">{{
                  request.professional.name
                }}</NuxtLink>
                · {{ request.professional.phone }}
              </dd>
              <AppPrivateFile
                v-if="request.selfieUrl"
                :file-id="fileIdOf(request.selfieUrl)"
                label="Selfie de llegada"
                class="mt-2"
              />
            </div>
            <div>
              <dt class="text-sm text-text-body">Dirección</dt>
              <dd class="m-0">
                {{ request.address }}
                <template v-if="request.dropAddress">
                  → {{ request.dropAddress }}</template
                >
              </dd>
            </div>
            <div>
              <dt class="text-sm text-text-body">Fechas</dt>
              <dd class="m-0">
                <span class="block"
                  >Pedido: {{ formatDateTime(request.createdAt) }}</span
                >
                <span class="block"
                  >Para: {{ formatDateTime(request.startsAt) }}</span
                >
                <span v-if="request.startedAt" class="block"
                  >Inició: {{ formatDateTime(request.startedAt) }}</span
                >
                <span v-if="request.completedAt" class="block"
                  >Terminó: {{ formatDateTime(request.completedAt) }}</span
                >
              </dd>
            </div>
          </dl>
        </section>

        <section class="panel-card">
          <header><h2>Dinero</h2></header>
          <dl class="m-0 flex flex-col gap-2">
            <div class="flex justify-between">
              <dt>Ofrecido</dt>
              <dd class="m-0 amount">{{ formatCop(request.offeredPrice) }}</dd>
            </div>
            <div v-if="request.agreedPrice" class="flex justify-between">
              <dt>Acordado</dt>
              <dd class="m-0 amount font-bold">
                {{ formatCop(request.agreedPrice) }}
              </dd>
            </div>
            <template v-if="request.payment">
              <div class="flex justify-between items-center">
                <dt>Pago</dt>
                <dd class="m-0">
                  <AppStatusTag
                    group="payment"
                    :value="
                      needsRefund ? 'refund_pending' : request.payment.status
                    "
                  />
                </dd>
              </div>
              <div v-if="request.payment.refunded" class="flex justify-between">
                <dt>Devuelto</dt>
                <dd class="m-0 amount">
                  {{ formatCop(request.payment.refunded) }}
                </dd>
              </div>
              <small class="text-text-body"
                >Referencia {{ request.payment.reference }}</small
              >
            </template>
            <small v-else class="text-text-body">Sin pago registrado.</small>
          </dl>
        </section>

        <section v-if="request.review" class="panel-card">
          <header>
            <h2>Calificación: {{ request.review.rating }} de 5</h2>
          </header>
          <p class="m-0">{{ request.review.comment || 'Sin comentario.' }}</p>
        </section>
      </div>
    </div>

    <AppReasonDialog
      v-model="isCancelling"
      title="Cancelar servicio"
      text="Les avisamos a las dos partes con este motivo. Si el cliente ya pagó, se le devuelve todo."
      label="Motivo"
      action="Cancelar servicio"
      danger
      :submit="cancel"
    />
  </div>
  <div v-else class="page-loader"><ProgressSpinner /></div>
</template>
