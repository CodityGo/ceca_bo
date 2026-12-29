import { defineStore } from 'pinia'
import type { DashboardData } from '@/types'

interface State {
  data: DashboardData | null
  pending: DashboardData['now'] | null
  isLoading: boolean
}

export const useDashboardStore = defineStore('dashboard', {
  state: (): State => ({ data: null, pending: null, isLoading: false }),
  actions: {
    async load(from: string, to: string) {
      this.isLoading = true
      try {
        this.data = await fetchData<DashboardData>('/admin/dashboard', {
          from,
          to,
        })
        this.pending = this.data?.now ?? null
      } finally {
        this.isLoading = false
      }
    },
    /// Solo los contadores del menú: un día alcanza, porque no dependen del período.
    async loadPending(today: string) {
      const data = await fetchData<DashboardData>('/admin/dashboard', {
        from: today,
        to: today,
      })
      this.pending = data?.now ?? null
    },
  },
  getters: {
    getData: (state) => state.data,
    getPending: (state) => state.pending,
    getIsLoading: (state) => state.isLoading,
  },
})
