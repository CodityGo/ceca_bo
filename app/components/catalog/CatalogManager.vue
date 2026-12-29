<script setup lang="ts">
import { useConfirm } from 'primevue/useconfirm'
import type { CatalogItem, ResourceDefinition } from '@/types'
import { useCatalogStore } from '@/stores/catalog.store'

/// Alta, edición, orden y visibilidad de cualquier listado parametrizable.
///
/// [scope] son las columnas que fija la pantalla (el servicio de una pregunta, la
/// pestaña de un banner): filtran la lista y se guardan en cada registro nuevo.
const props = defineProps<{
  definition: ResourceDefinition
  scope?: Record<string, string | null>
  detail?: (item: CatalogItem) => string
  embedded?: boolean
}>()

const store = useCatalogStore()
const confirm = useConfirm()
const items = shallowRef<CatalogItem[]>([])
const isLoading = ref(true)
const isSaving = ref(false)
const isOpen = ref(false)
const editing = shallowRef<CatalogItem | null>(null)
const form = reactive<Record<string, unknown>>({})
const tab = ref(props.definition.tabs?.choices[0]?.value ?? '')

const fullScope = computed<Record<string, string | null>>(() => ({
  ...(props.scope ?? {}),
  ...(props.definition.tabs ? { [props.definition.tabs.key]: tab.value } : {}),
}))
const shownFields = computed(() =>
  props.definition.fields.filter((field) => !field.when || field.when(form)),
)
const nameOf = (item: CatalogItem) =>
  String(item[props.definition.nameKey] ?? '')
const textOf = (item: CatalogItem) =>
  props.definition.textKey ? String(item[props.definition.textKey] ?? '') : ''

const load = async () => {
  isLoading.value = true
  try {
    items.value = await store.list(
      props.definition.resource,
      Object.fromEntries(
        Object.entries(fullScope.value).map(([key, value]) => [
          key,
          value ?? 'null',
        ]),
      ),
    )
  } catch {
    // El toast ya mostró el mensaje del backend.
  } finally {
    isLoading.value = false
  }
}

/// Solo las columnas del formulario: el backend rechazaría `createdAt` y demás.
const valuesOf = (item: CatalogItem | null): Record<string, unknown> =>
  Object.fromEntries(
    props.definition.fields.map((field) => {
      const empty = ['image', 'datetime'].includes(field.type) ? null : ''
      const fallback = ['number', 'money'].includes(field.type) ? 0 : empty
      return [field.key, item?.[field.key] ?? field.default ?? fallback]
    }),
  )

const open = (item: CatalogItem | null) => {
  editing.value = item
  for (const key of Object.keys(form)) delete form[key]
  Object.assign(form, structuredClone(valuesOf(item)))
  isOpen.value = true
}

const persist = async (
  item: CatalogItem | null,
  values: Record<string, unknown>,
) => {
  await store.save(props.definition.resource, item?.id ?? null, {
    ...values,
    ...fullScope.value,
  })
  await load()
}

const save = async () => {
  isSaving.value = true
  try {
    await persist(editing.value, toRaw(form))
    isOpen.value = false
  } catch {
    // El toast muestra qué falta.
  } finally {
    isSaving.value = false
  }
}

/// Se marca antes de guardar para que, si el backend lo rechaza, recargar
/// devuelva el interruptor a su lugar.
const toggle = (item: CatalogItem, isActive: boolean) => {
  items.value = items.value.map((row) =>
    row.id === item.id ? { ...row, isActive } : row,
  )
  return persist(item, { ...valuesOf(item), isActive }).catch(load)
}

const move = async (index: number, delta: number) => {
  const ids = items.value.map((item) => item.id)
  const [id] = ids.splice(index, 1)
  if (!id) return
  ids.splice(index + delta, 0, id)
  await store.reorder(props.definition.resource, ids).catch(() => null)
  await load()
}

const remove = (item: CatalogItem) =>
  confirm.require({
    header: `Eliminar ${props.definition.singular}`,
    message: `¿Eliminar “${nameOf(item)}”? Si ya está en uso, ocúltalo en vez de eliminarlo.`,
    acceptLabel: 'Eliminar',
    rejectLabel: 'Volver',
    acceptClass: 'app-button danger',
    rejectClass: 'app-button secondary',
    accept: () =>
      store
        .remove(props.definition.resource, item.id)
        .then(load)
        .catch(() => null),
  })

watch(fullScope, load)
onMounted(load)
</script>
<template>
  <section>
    <AppPageHeader
      v-if="!embedded"
      :title="definition.title"
      :subtitle="definition.subtitle"
    >
      <button
        class="app-button primary"
        data-cy="catalog-new"
        @click="open(null)"
      >
        <i class="pi pi-plus" /> Agregar {{ definition.singular }}
      </button>
    </AppPageHeader>
    <header v-else class="flex flex-wrap items-center gap-3 mb-4">
      <p class="m-0 flex-1 text-text-body">{{ definition.subtitle }}</p>
      <button
        class="app-button primary is-small"
        data-cy="catalog-new"
        @click="open(null)"
      >
        <i class="pi pi-plus" /> Agregar {{ definition.singular }}
      </button>
    </header>

    <SelectButton
      v-if="definition.tabs"
      v-model="tab"
      :options="definition.tabs.choices"
      option-label="label"
      option-value="value"
      :allow-empty="false"
      class="mb-4 flex-wrap"
    />

    <div v-if="isLoading && !items.length" class="page-loader">
      <ProgressSpinner />
    </div>
    <p v-else-if="!items.length" class="panel-card text-text-body">
      Todavía no hay nada acá.
    </p>
    <div class="flex flex-col gap-2">
      <article
        v-for="(item, index) in items"
        :key="item.id"
        class="catalog-row"
        :class="{ 'is-hidden': !item.isActive }"
        data-cy="catalog-row"
      >
        <div class="flex flex-col">
          <button
            class="app-button transparent is-small !py-0"
            :disabled="index === 0"
            aria-label="Subir"
            @click="move(index, -1)"
          >
            <i class="pi pi-chevron-up" />
          </button>
          <button
            class="app-button transparent is-small !py-0"
            :disabled="index === items.length - 1"
            aria-label="Bajar"
            @click="move(index, 1)"
          >
            <i class="pi pi-chevron-down" />
          </button>
        </div>
        <img
          v-if="item.imageUrl"
          :src="item.imageUrl"
          alt=""
          class="image-thumb"
        />
        <span
          v-else-if="item.icon"
          class="catalog-icon"
          :style="
            item.color
              ? { color: String(item.color), background: `${item.color}1A` }
              : undefined
          "
        >
          <AppIcon :name="String(item.icon)" />
        </span>
        <div class="flex-1 min-w-48">
          <strong>{{ nameOf(item) }}</strong>
          <small v-if="textOf(item)" class="line-clamp-2">{{
            textOf(item)
          }}</small>
          <slot name="meta" :item="item" />
        </div>
        <ToggleSwitch
          :model-value="item.isActive"
          :aria-label="`Mostrar ${nameOf(item)}`"
          @update:model-value="(value: boolean) => toggle(item, value)"
        />
        <NuxtLink
          v-if="detail"
          :to="detail(item)"
          class="app-button secondary is-small"
        >
          Formularios
        </NuxtLink>
        <button
          class="app-button transparent is-small"
          aria-label="Editar"
          data-cy="catalog-edit"
          @click="open(item)"
        >
          <i class="pi pi-pencil" />
        </button>
        <button
          class="app-button transparent is-small !text-red-600"
          aria-label="Eliminar"
          @click="remove(item)"
        >
          <i class="pi pi-trash" />
        </button>
      </article>
    </div>

    <Dialog
      v-model:visible="isOpen"
      modal
      :header="
        editing
          ? `Editar ${definition.singular}`
          : `Nuevo: ${definition.singular}`
      "
      class="app-dialog"
    >
      <form class="flex flex-col gap-4" novalidate @submit.prevent="save">
        <CatalogFieldEditor
          v-for="field in shownFields"
          :key="field.key"
          v-model="form[field.key]"
          :field="field"
          :preview="editing?.imageUrl"
        />
        <div class="dialog-actions">
          <button
            type="button"
            class="app-button secondary"
            @click="isOpen = false"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="app-button primary"
            :disabled="isSaving"
            data-cy="catalog-save"
          >
            Guardar
          </button>
        </div>
      </form>
    </Dialog>
  </section>
</template>
