<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useCatalogStore } from '@/stores/catalog.store'

useHead({ title: 'Versiones del app' })

const STORES = [
  {
    title: 'Android',
    version: 'android_app_version',
    url: 'android_store_url',
    urlLabel: 'Enlace en Google Play',
  },
  {
    title: 'iPhone',
    version: 'ios_app_version',
    url: 'ios_store_url',
    urlLabel: 'Enlace en App Store',
  },
]
const KEYS = [
  ...STORES.flatMap((store) => [store.version, store.url]),
  'app_update_title',
  'app_update_text',
  'app_update_force',
]

const store = useCatalogStore()
const { getSettings } = storeToRefs(store)
const draft = reactive<Record<string, string>>({})
const isSaving = ref(false)

const settings = computed(() =>
  getSettings.value.filter((setting) => KEYS.includes(setting.key)),
)
const changes = computed(() =>
  Object.fromEntries(
    settings.value
      .filter((setting) => draft[setting.key] !== setting.value)
      .map((setting) => [setting.key, draft[setting.key] ?? '']),
  ),
)
const isForced = computed({
  get: () => draft.app_update_force === 'true',
  set: (value: boolean) => (draft.app_update_force = String(value)),
})

watch(
  settings,
  (list) => {
    for (const setting of list) draft[setting.key] = setting.value
  },
  { immediate: true },
)

const save = async () => {
  isSaving.value = true
  try {
    await store.saveSettings(changes.value)
  } catch {
    // El toast muestra el motivo.
  } finally {
    isSaving.value = false
  }
}

onMounted(() => store.loadSettings().catch(() => null))
</script>
<template>
  <form @submit.prevent="save">
    <AppPageHeader
      title="Versiones del app"
      subtitle="Quien tenga instalada una versión anterior a la disponible ve un aviso para actualizar al abrir el app."
    >
      <button
        type="submit"
        class="app-button primary"
        :disabled="isSaving || !Object.keys(changes).length"
        data-cy="versions-save"
      >
        Guardar
      </button>
    </AppPageHeader>
    <div class="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
      <section v-for="item in STORES" :key="item.title" class="panel-card">
        <header>
          <div>
            <h2>{{ item.title }}</h2>
            <p>Cámbiala cuando la versión ya se pueda descargar.</p>
          </div>
        </header>
        <div class="flex flex-col gap-4">
          <AppField
            label="Versión disponible"
            :for="item.version"
            hint="Tres números, como 1.2.0."
          >
            <InputText
              :id="item.version"
              v-model="draft[item.version]"
              placeholder="1.0.0"
            />
          </AppField>
          <AppField
            :label="item.urlLabel"
            :for="item.url"
            hint="A donde lleva el botón “Actualizar”."
          >
            <InputText
              :id="item.url"
              v-model="draft[item.url]"
              placeholder="https://"
            />
          </AppField>
        </div>
      </section>
      <section class="panel-card">
        <header>
          <div>
            <h2>Aviso</h2>
            <p>Sale en el inicio sin sesión, en el login y en el inicio.</p>
          </div>
        </header>
        <div class="flex flex-col gap-4">
          <AppField label="Título" for="app_update_title">
            <InputText id="app_update_title" v-model="draft.app_update_title" />
          </AppField>
          <AppField label="Descripción" for="app_update_text">
            <Textarea
              id="app_update_text"
              v-model="draft.app_update_text"
              rows="3"
              auto-resize
            />
          </AppField>
          <label
            class="flex items-start gap-3 font-semibold text-brand-ink"
            data-cy="versions-force"
          >
            <ToggleSwitch v-model="isForced" />
            <span>
              Obligar a actualizar
              <small class="block font-normal text-text-body"
                >Prendido, el aviso no se puede cerrar y no deja usar el app
                hasta actualizar.</small
              >
            </span>
          </label>
        </div>
      </section>
      <section class="panel-card">
        <header>
          <div>
            <h2>Así se ve</h2>
          </div>
        </header>
        <div
          class="mx-auto flex max-w-sm flex-col items-center gap-3 rounded-2xl border border-solid border-brand-haze p-6 text-center"
        >
          <AppIcon name="system_update" class="text-brand" />
          <strong class="text-lg text-brand-ink">{{
            draft.app_update_title
          }}</strong>
          <p class="whitespace-pre-line text-text-body">
            {{ draft.app_update_text }}
          </p>
          <span class="app-button primary w-full">Actualizar</span>
          <span v-if="!isForced" class="text-sm font-bold text-text-body"
            >Ahora no</span
          >
        </div>
      </section>
    </div>
  </form>
</template>
