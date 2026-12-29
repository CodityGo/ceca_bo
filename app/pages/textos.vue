<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useCatalogStore } from '@/stores/catalog.store'

useHead({ title: 'Textos' })

const store = useCatalogStore()
const { getTexts } = storeToRefs(store)
const channel = ref<'app' | 'landing'>('app')
const draft = reactive<Record<string, string>>({})
const isSaving = ref(false)

const sections = computed(() => {
  const groups = new Map<string, typeof getTexts.value>()
  for (const text of getTexts.value) {
    if (text.channel !== channel.value) continue
    groups.set(text.section, [...(groups.get(text.section) ?? []), text])
  }
  return [...groups.entries()].map(([title, texts]) => ({ title, texts }))
})
const changes = computed(() =>
  Object.fromEntries(
    getTexts.value
      .filter((text) => (draft[text.key] ?? text.value) !== text.value)
      .map((text) => [text.key, draft[text.key] ?? '']),
  ),
)
const pending = computed(() => Object.keys(changes.value).length)

watch(getTexts, (texts) => {
  for (const text of texts) draft[text.key] = text.value
})

const save = async () => {
  isSaving.value = true
  try {
    await store.saveTexts(changes.value)
  } catch {
    // El toast muestra el motivo.
  } finally {
    isSaving.value = false
  }
}

onMounted(async () => {
  await store.loadTexts().catch(() => null)
  for (const text of getTexts.value) draft[text.key] = text.value
})
</script>
<template>
  <div>
    <AppPageHeader
      title="Textos"
      subtitle="Lo que se lee en el app y en la landing. El app los toma al abrirse."
    >
      <button
        class="app-button primary"
        :disabled="!pending || isSaving"
        data-cy="texts-save"
        @click="save"
      >
        {{ pending ? `Guardar ${pending} cambios` : 'Sin cambios' }}
      </button>
    </AppPageHeader>
    <SelectButton
      v-model="channel"
      :options="[
        { label: 'App', value: 'app' },
        { label: 'Landing', value: 'landing' },
      ]"
      option-label="label"
      option-value="value"
      :allow-empty="false"
      class="mb-4"
    />
    <div class="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
      <section
        v-for="section in sections"
        :key="section.title"
        class="panel-card"
      >
        <header>
          <h2>{{ section.title }}</h2>
        </header>
        <div class="flex flex-col gap-4">
          <AppField
            v-for="text in section.texts"
            :key="text.key"
            :label="text.label"
            :for="text.key"
          >
            <Textarea
              :id="text.key"
              v-model="draft[text.key]"
              rows="1"
              auto-resize
              class="!min-h-0"
            />
          </AppField>
        </div>
      </section>
    </div>
  </div>
</template>
