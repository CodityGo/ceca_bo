<script setup lang="ts">
import { storeToRefs } from 'pinia'
import type { Setting } from '@/types'
import { useCatalogStore } from '@/stores/catalog.store'

useHead({ title: 'Parámetros' })

const GROUPS: Record<string, [title: string, subtitle: string]> = {
  requests: [
    'Solicitudes y cancelaciones',
    'Cómo se reparten y se cancelan los servicios.',
  ],
  payments: [
    'Comisión y pagos',
    'Cambian lo que se liquide de ahora en adelante. Lo ya liquidado no se mueve.',
  ],
  app: ['App', 'Versión, mantenimiento y frecuencia de actualización.'],
  contact: ['Contacto', 'Lo que está vacío no se muestra.'],
  stores: [
    'Tiendas y accesos',
    'Los botones de descarga y de entrada de la landing.',
  ],
  social: ['Redes sociales', 'Lo que está vacío no se muestra.'],
  legal: ['Empresa', 'Sale en el pie de la landing.'],
}
const WEEKDAYS = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
].map((label, index) => ({ label, value: String(index) }))

const store = useCatalogStore()
const { getSettings } = storeToRefs(store)
const draft = reactive<Record<string, string>>({})
const savingGroup = ref('')

const sections = computed(() =>
  Object.entries(GROUPS).map(([key, [title, subtitle]]) => ({
    key,
    title,
    subtitle,
    settings: getSettings.value.filter((setting) => setting.group === key),
  })),
)
const changesOf = (settings: Setting[]) =>
  Object.fromEntries(
    settings
      .filter((setting) => draft[setting.key] !== setting.value)
      .map((setting) => [setting.key, draft[setting.key] ?? '']),
  )

watch(
  getSettings,
  (settings) => {
    for (const setting of settings) draft[setting.key] = setting.value
  },
  { immediate: true },
)

const save = async (group: string, settings: Setting[]) => {
  savingGroup.value = group
  try {
    await store.saveSettings(changesOf(settings))
  } catch {
    // El toast muestra el motivo.
  } finally {
    savingGroup.value = ''
  }
}

/// Los porcentajes se guardan en puntos básicos (1500) y se editan como 15,00.
const setPercent = (key: string, value: number | null) =>
  (draft[key] = String(Math.round((value ?? 0) * 100)))

onMounted(() => store.loadSettings().catch(() => null))
</script>
<template>
  <div>
    <AppPageHeader
      title="Parámetros"
      subtitle="Las reglas de la plataforma. Se aplican en el app y en la landing sin publicar una versión nueva."
    />
    <div class="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
      <form
        v-for="section in sections"
        :key="section.key"
        class="panel-card"
        @submit.prevent="save(section.key, section.settings)"
      >
        <header>
          <div>
            <h2>{{ section.title }}</h2>
            <p>{{ section.subtitle }}</p>
          </div>
        </header>
        <div class="flex flex-col gap-4">
          <template v-for="setting in section.settings" :key="setting.key">
            <label
              v-if="setting.type === 'bool'"
              class="flex items-start gap-3 font-semibold text-brand-ink"
            >
              <ToggleSwitch
                :model-value="draft[setting.key] === 'true'"
                @update:model-value="
                  (value: boolean) => (draft[setting.key] = String(value))
                "
              />
              <span>
                {{ setting.label }}
                <small class="block font-normal text-text-body">{{
                  setting.help
                }}</small>
              </span>
            </label>
            <AppField
              v-else
              :label="setting.label"
              :hint="setting.help"
              :for="setting.key"
            >
              <InputNumber
                v-if="setting.type === 'bp'"
                :input-id="setting.key"
                :model-value="Number(draft[setting.key]) / 100"
                suffix=" %"
                locale="es-CO"
                :min="0"
                :max="100"
                :max-fraction-digits="2"
                @update:model-value="
                  (value: number) => setPercent(setting.key, value)
                "
              />
              <InputNumber
                v-else-if="setting.type === 'int' || setting.type === 'money'"
                :input-id="setting.key"
                :model-value="Number(draft[setting.key])"
                :prefix="setting.type === 'money' ? '$ ' : undefined"
                locale="es-CO"
                :min="0"
                @update:model-value="
                  (value: number) => (draft[setting.key] = String(value ?? 0))
                "
              />
              <Select
                v-else-if="setting.type === 'weekday'"
                v-model="draft[setting.key]"
                :input-id="setting.key"
                :options="WEEKDAYS"
                option-label="label"
                option-value="value"
                class="w-full"
              />
              <InputText
                v-else
                :id="setting.key"
                v-model="draft[setting.key]"
                :placeholder="setting.type === 'url' ? 'https://' : ''"
              />
            </AppField>
          </template>
        </div>
        <div class="flex justify-end pt-5">
          <button
            type="submit"
            class="app-button primary"
            :data-cy="`save-${section.key}`"
            :disabled="
              savingGroup === section.key ||
              !Object.keys(changesOf(section.settings)).length
            "
          >
            Guardar
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
