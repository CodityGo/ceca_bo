import { defineStore } from 'pinia'
import type { LoginData, LoginInput, RefreshData, SessionUser } from '@/types'
import { ENDPOINTS } from '@/utils/constants'

interface State {
  accessToken: string
  authToken: string
  refreshToken: string
  user: SessionUser | null
}

/// La sesión del administrador. Se guarda en el navegador: la sesión del
/// backend no vence, así que el panel sigue abierto hasta cerrar sesión o entrar
/// desde otro lugar.
export const useSessionStore = defineStore('session', {
  state: (): State => ({
    accessToken: '',
    authToken: '',
    refreshToken: '',
    user: null,
  }),
  actions: {
    async ensureAccessToken(): Promise<string> {
      if (this.accessToken) return this.accessToken
      const response = await useApiService<{ accessToken: string }>({
        method: 'get',
        url: ENDPOINTS.ACCESS_TOKEN,
        typeHeader: 'none',
        notifyError: false,
      })
      this.accessToken =
        (useSearchItemJson('data.accessToken', response) as string) || ''
      return this.accessToken
    },
    clearAccessToken() {
      this.accessToken = ''
    },
    /// Solo entra un administrador: el mismo login sirve a los usuarios del
    /// app, y a ellos el panel no les sirve de nada.
    async login(input: Omit<LoginInput, 'platform'>): Promise<boolean> {
      const response = await useApiService<LoginData, LoginInput>({
        method: 'post',
        url: ENDPOINTS.LOGIN,
        typeHeader: 'access',
        data: { ...input, platform: 'admin_web' },
      })
      const data = response.data
      if (!data?.authToken || data.user.role !== 'admin') {
        notifyToast({
          type: 'error',
          detail: 'Esta cuenta no tiene acceso al back office.',
        })
        return false
      }
      this.authToken = data.authToken
      this.refreshToken = data.refreshToken ?? ''
      this.user = data.user
      return true
    },
    /// Pide un token de sesión nuevo con el de refresco. `false` si la sesión
    /// ya no se puede renovar.
    async refresh(): Promise<boolean> {
      if (!this.refreshToken) return false
      const response = await useApiService<RefreshData>({
        method: 'post',
        url: ENDPOINTS.REFRESH,
        typeHeader: 'access',
        data: { refreshToken: this.refreshToken },
        notifyError: false,
        skipRefresh: true,
      }).catch(() => null)
      const data = response?.data
      if (!data?.authToken) return false
      this.authToken = data.authToken
      this.refreshToken = data.refreshToken
      return true
    },
    async logout() {
      if (this.authToken) {
        await useApiService({
          method: 'post',
          url: ENDPOINTS.LOGOUT,
          typeHeader: 'auth',
          notifyError: false,
          skipRefresh: true,
        }).catch(() => null)
      }
      this.clear()
    },
    clear() {
      this.authToken = ''
      this.refreshToken = ''
      this.user = null
    },
  },
  getters: {
    getUser: (state) => state.user,
    getIsLoggedIn: (state) =>
      Boolean(state.authToken && state.user?.role === 'admin'),
  },
  persist: {
    pick: ['accessToken', 'authToken', 'refreshToken', 'user'],
  },
})
