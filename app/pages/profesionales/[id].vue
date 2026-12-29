<script setup lang="ts">
import type { ProfessionalAnswer, ProfessionalDetail } from '@/types'
import { useDashboardStore } from '@/stores/dashboard.store'
import {
  formatCop,
  formatDate,
  formatDecimal,
  formatNumber,
  toDay,
} from '@/utils/format'

const route = useRoute()
const id = String(route.params.id)
const professional = ref<ProfessionalDetail | null>(null)
const rejecting = ref('')
const isRejecting = computed({
  get: () => Boolean(rejecting.value),
  set: (open: boolean) => {
    if (!open) rejecting.value = ''
  },
})
useHead({ title: () => professional.value?.firstName ?? 'Profesional' })

const generalAnswers = computed(() =>
  (professional.value?.answers ?? []).filter((answer) => !answer.serviceId),
)
const answersOf = (serviceId: string) =>
  (professional.value?.answers ?? []).filter(
    (answer) => answer.serviceId === serviceId,
  )
const filesOf = (answer: ProfessionalAnswer) =>
  ['file', 'photos'].includes(answer.type) && Array.isArray(answer.value)
    ? (answer.value as string[])
    : []
const textOf = (answer: ProfessionalAnswer) => {
  if (answer.value === null || answer.value === undefined)
    return 'Sin responder'
  if (answer.type === 'check') return answer.value ? 'Aceptó' : 'No aceptó'
  return String(answer.value)
}

const load = async () => {
  professional.value = await fetchData<ProfessionalDetail>(
    `/admin/professionals/${id}`,
  )
}
const review = async (serviceId: string, approve: boolean, reason = '') => {
  await sendData(
    'post',
    `/admin/professionals/${id}/services/${serviceId}/review`,
    { approve, reason },
  )
  await load()
  await useDashboardStore()
    .loadPending(toDay(new Date()))
    .catch(() => null)
}
onMounted(() => load().catch(() => null))
</script>
<template>
  <div v-if="professional">
    <AppPageHeader
      :title="`${professional.firstName} ${professional.lastName}`"
      :subtitle="`${professional.email} · ${professional.phone}`"
      back="/profesionales"
    >
      <NuxtLink :to="`/usuarios/${id}`" class="app-button secondary"
        >Ver cuenta</NuxtLink
      >
      <NuxtLink
        :to="`/solicitudes?buscar=${encodeURIComponent(professional.firstName + ' ' + professional.lastName)}`"
        class="app-button secondary"
        >Ver trabajos</NuxtLink
      >
    </AppPageHeader>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
      <AppStatCard
        label="Calificación"
        :value="formatDecimal(professional.rating)"
        hint="Con penalizaciones descontadas"
      />
      <AppStatCard
        label="Servicios terminados"
        :value="formatNumber(professional.jobs)"
      />
      <AppStatCard
        label="Años de experiencia"
        :value="formatNumber(professional.yearsExperience)"
      />
      <AppStatCard
        label="Multas acumuladas"
        :value="formatCop(professional.fines)"
      />
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
      <div class="xl:col-span-2 flex flex-col gap-5">
        <section
          v-for="enrollment in professional.enrollments"
          :key="enrollment.serviceId"
          class="panel-card"
        >
          <header>
            <div>
              <h2>
                <AppServiceBadge
                  :icon="enrollment.icon"
                  :color="enrollment.color"
                  :name="enrollment.name"
                />
              </h2>
              <p v-if="enrollment.submittedAt">
                Enviado el {{ formatDate(enrollment.submittedAt) }}
              </p>
            </div>
            <AppStatusTag group="enrollment" :value="enrollment.status" />
          </header>
          <p
            v-if="enrollment.rejectionReason"
            class="mt-0 text-red-700 font-semibold"
          >
            Se le pidió corregir: {{ enrollment.rejectionReason }}
          </p>
          <dl class="m-0 flex flex-col gap-3">
            <div
              v-for="answer in answersOf(enrollment.serviceId)"
              :key="answer.fieldId"
            >
              <dt class="text-sm text-text-body">{{ answer.label }}</dt>
              <dd class="m-0 flex flex-wrap gap-2">
                <AppPrivateFile
                  v-for="(fileId, index) in filesOf(answer)"
                  :key="fileId"
                  :file-id="fileId"
                  :label="
                    filesOf(answer).length > 1 ? `Archivo ${index + 1}` : 'Ver'
                  "
                />
                <span v-if="!filesOf(answer).length">{{ textOf(answer) }}</span>
              </dd>
            </div>
          </dl>
          <div class="flex flex-wrap justify-end gap-3 pt-5">
            <button
              v-if="enrollment.status !== 'rejected'"
              class="app-button secondary"
              data-cy="enrollment-reject"
              @click="rejecting = enrollment.serviceId"
            >
              {{
                enrollment.status === 'approved'
                  ? 'Retirar aprobación'
                  : 'Pedir correcciones'
              }}
            </button>
            <button
              v-if="
                enrollment.status === 'review' ||
                enrollment.status === 'rejected'
              "
              class="app-button primary"
              data-cy="enrollment-approve"
              @click="review(enrollment.serviceId, true).catch(() => null)"
            >
              Aprobar en {{ enrollment.name }}
            </button>
          </div>
        </section>
      </div>

      <div class="flex flex-col gap-5">
        <section class="panel-card">
          <header><h2>Documentos generales</h2></header>
          <dl class="m-0 flex flex-col gap-3">
            <div v-for="answer in generalAnswers" :key="answer.fieldId">
              <dt class="text-sm text-text-body">{{ answer.label }}</dt>
              <dd class="m-0 flex flex-wrap gap-2">
                <AppPrivateFile
                  v-for="(fileId, index) in filesOf(answer)"
                  :key="fileId"
                  :file-id="fileId"
                  :label="
                    filesOf(answer).length > 1 ? `Archivo ${index + 1}` : 'Ver'
                  "
                />
                <span v-if="!filesOf(answer).length">{{ textOf(answer) }}</span>
              </dd>
            </div>
          </dl>
        </section>
        <section class="panel-card">
          <header><h2>Perfil</h2></header>
          <p class="mt-0">{{ professional.bio || 'Sin presentación.' }}</p>
          <p class="m-0 text-text-body">
            {{ professional.documentType }} {{ professional.documentNumber }}
            <br />
            Trabaja cerca de {{ professional.workAddress || 'su ubicación' }}
            {{ professional.workArea }}
            <br />
            {{
              professional.isAvailable
                ? 'Recibiendo solicitudes'
                : 'No está recibiendo solicitudes'
            }}
          </p>
        </section>
        <section class="panel-card">
          <header><h2>Cuenta de pago</h2></header>
          <BankAccountCard :account="professional.bankAccount" />
        </section>
      </div>
    </div>

    <AppReasonDialog
      v-model="isRejecting"
      title="Pedir correcciones"
      text="El profesional ve este texto tal cual, y deja de recibir solicitudes de este servicio hasta que lo corrija y lo apruebes."
      label="Qué tiene que corregir"
      action="Enviar"
      :submit="(reason) => review(rejecting, false, reason)"
    />
  </div>
  <div v-else class="page-loader"><ProgressSpinner /></div>
</template>
