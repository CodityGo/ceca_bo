<script setup lang="ts">
import { useConfirm } from 'primevue/useconfirm'
import type {
  Campaign,
  CampaignChannel,
  CampaignInput,
  ChannelStatus,
} from '@/types'
import { PAGE_SIZE } from '@/utils/constants'
import { formatDateTime, formatNumber } from '@/utils/format'
import { labelOf, optionsOf } from '@/utils/labels'

useHead({ title: 'Notificaciones y correo' })

const LIMITS: Record<CampaignChannel, number> = { push: 240, email: 5000 }

const confirm = useConfirm()
const { list, isLoading, page, filters, reload, onPage } =
  usePagedList<Campaign>('/admin/notifications', ['channel'])
filters.channel ??= 'push'

const channel = computed<CampaignChannel>({
  get: () => (filters.channel === 'email' ? 'email' : 'push'),
  set: (value) => {
    filters.channel = value
    void reload()
  },
})
const isEmail = computed(() => channel.value === 'email')
const limit = computed(() => LIMITS[channel.value])

const empty = { audience: 'all' as const, title: '', message: '' }
const form = reactive<Omit<CampaignInput, 'channel'>>({ ...empty })
const testEmail = ref('')
const isSending = ref(false)
const status = ref<ChannelStatus | null>(null)

const isReady = computed(() =>
  isEmail.value ? status.value?.isMailReady : status.value?.isPushReady,
)
const statusText = computed(() => {
  if (!status.value) return ''
  if (isEmail.value) {
    return status.value.isMailReady
      ? `Los correos salen desde ${status.value.mailFrom}.`
      : 'El servidor no tiene una cuenta de correo configurada: no se puede enviar.'
  }
  const { android = 0, ios = 0 } = status.value.devices
  return status.value.isPushReady
    ? `Teléfonos registrados: ${formatNumber(android)} Android y ${formatNumber(ios)} iPhone.`
    : 'Firebase no está configurado en el servidor: el mensaje queda en la campana del app, pero no suena el teléfono.'
})
const isComplete = computed(
  () =>
    form.title.trim().length >= 3 &&
    form.message.trim().length >= 3 &&
    form.message.length <= limit.value,
)

const run = async (task: () => Promise<unknown>) => {
  isSending.value = true
  try {
    await task()
  } catch {
    // El toast muestra el motivo.
  } finally {
    isSending.value = false
  }
}

const sendTest = () =>
  run(() =>
    sendData('post', '/admin/notifications/test-email', {
      email: testEmail.value,
      title: form.title,
      message: form.message,
    }),
  )

const send = () =>
  confirm.require({
    header: isEmail.value ? 'Enviar correo' : 'Enviar notificación',
    message: `Le llega a: ${labelOf('audience', form.audience).label.toLowerCase()}. No se puede deshacer.`,
    acceptLabel: 'Enviar',
    rejectLabel: 'Volver',
    acceptClass: 'app-button primary',
    rejectClass: 'app-button secondary',
    accept: () =>
      run(async () => {
        await sendData('post', '/admin/notifications', {
          ...form,
          channel: channel.value,
        })
        Object.assign(form, empty)
        await reload()
      }),
  })

onMounted(async () => {
  status.value = await fetchData<ChannelStatus>(
    '/admin/notifications/status',
  ).catch(() => null)
})
</script>
<template>
  <div>
    <AppPageHeader
      title="Notificaciones y correo"
      subtitle="Un mensaje a muchas personas. La notificación queda en la campana del app y suena en el teléfono; el correo llega a su bandeja."
    />
    <SelectButton
      v-model="channel"
      :options="[
        { label: 'Notificación push', value: 'push' },
        { label: 'Correo', value: 'email' },
      ]"
      option-label="label"
      option-value="value"
      :allow-empty="false"
      class="mb-4"
      data-cy="campaign-channel"
    />
    <form class="panel-card mb-5 flex flex-col gap-4" @submit.prevent="send">
      <p
        v-if="status"
        class="flex items-center gap-2 text-sm font-semibold"
        :class="isReady ? 'text-text-body' : 'text-red-600'"
        data-cy="channel-status"
      >
        <AppIcon :name="isReady ? 'check_circle' : 'error'" />
        {{ statusText }}
      </p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AppField label="Para quién" for="audience">
          <Select
            v-model="form.audience"
            input-id="audience"
            :options="optionsOf('audience')"
            option-label="label"
            option-value="value"
          />
        </AppField>
        <AppField :label="isEmail ? 'Asunto' : 'Título'" for="title">
          <InputText id="title" v-model="form.title" :maxlength="80" />
        </AppField>
      </div>
      <AppField
        label="Mensaje"
        for="message"
        :hint="`${form.message.length} de ${limit}`"
        :error="
          form.message.length > limit
            ? `La notificación admite máximo ${limit} letras`
            : ''
        "
      >
        <Textarea
          id="message"
          v-model="form.message"
          :rows="isEmail ? 6 : 2"
          :maxlength="limit"
          auto-resize
        />
      </AppField>
      <div class="flex flex-wrap items-end justify-end gap-3">
        <template v-if="isEmail">
          <AppField label="Probar en" for="test-email" class="mr-auto">
            <InputText
              id="test-email"
              v-model="testEmail"
              type="email"
              placeholder="tu@correo.com"
            />
          </AppField>
          <button
            type="button"
            class="app-button secondary"
            :disabled="isSending || !isComplete || !isReady || !testEmail"
            data-cy="campaign-test"
            @click="sendTest"
          >
            Enviar prueba
          </button>
        </template>
        <button
          type="submit"
          class="app-button primary"
          :disabled="isSending || !isComplete || (isEmail && !isReady)"
          data-cy="campaign-send"
        >
          Enviar
        </button>
      </div>
    </form>
    <AppTable
      :items="list?.results ?? []"
      :total="list?.rows"
      :page="page"
      :rows="PAGE_SIZE"
      :loading="isLoading"
      empty="Todavía no has enviado ninguna."
      @page="onPage"
    >
      <Column header="Mensaje">
        <template #body="{ data }">
          <strong class="block">{{ data.title }}</strong>
          <small class="line-clamp-2 text-text-body">{{ data.message }}</small>
        </template>
      </Column>
      <Column header="Para">
        <template #body="{ data }"
          ><AppStatusTag group="audience" :value="data.audience"
        /></template>
      </Column>
      <Column header="Personas">
        <template #body="{ data }">
          {{ formatNumber(data.recipients) }}
          <small v-if="data.failed" class="block text-red-600"
            >{{ formatNumber(data.failed) }} sin entregar</small
          >
        </template>
      </Column>
      <Column header="Enviada">
        <template #body="{ data }">{{
          formatDateTime(data.createdAt)
        }}</template>
      </Column>
    </AppTable>
  </div>
</template>
