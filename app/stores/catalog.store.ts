import { defineStore } from 'pinia'
import type { CatalogItem, ContentText, Setting } from '@/types'

interface State {
  services: CatalogItem[]
  settings: Setting[]
  texts: ContentText[]
}

/// Todo lo parametrizable. Las listas no quedan en el store: cada pantalla pide
/// la suya, porque varias comparten recurso con filtros distintos.
export const useCatalogStore = defineStore('catalog', {
  state: (): State => ({ services: [], settings: [], texts: [] }),
  actions: {
    async list(
      resource: string,
      filters: Record<string, string> = {},
    ): Promise<CatalogItem[]> {
      return (
        (await fetchData<CatalogItem[]>(
          `/admin/catalog/${resource}`,
          filters,
        )) ?? []
      )
    },
    async loadServices() {
      this.services = await this.list('services')
    },
    save(resource: string, id: string | null, values: Record<string, unknown>) {
      return sendData<CatalogItem>(
        id ? 'put' : 'post',
        `/admin/catalog/${resource}${id ? `/${id}` : ''}`,
        values,
      )
    },
    remove(resource: string, id: string) {
      return sendData('delete', `/admin/catalog/${resource}/${id}`)
    },
    reorder(resource: string, ids: string[]) {
      return sendData('put', `/admin/catalog/${resource}/order`, { ids })
    },
    async loadSettings() {
      this.settings = (await fetchData<Setting[]>('/admin/settings')) ?? []
    },
    async saveSettings(changes: Record<string, string>) {
      this.settings =
        (await sendData<Setting[]>('put', '/admin/settings', { changes })) ?? []
    },
    async loadTexts() {
      this.texts = (await fetchData<ContentText[]>('/admin/texts')) ?? []
    },
    async saveTexts(changes: Record<string, string>) {
      this.texts =
        (await sendData<ContentText[]>('put', '/admin/texts', { changes })) ??
        []
    },
  },
  getters: {
    getServices: (state) => state.services,
    getSettings: (state) => state.settings,
    getTexts: (state) => state.texts,
    getServiceOptions: (state) =>
      state.services.map((service) => ({
        value: service.id,
        label: String(service.name),
      })),
  },
})
