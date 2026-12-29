import { useSessionStore } from '@/stores/session.store'

/// Todo el panel pide sesión de administrador, menos el login.
export default defineNuxtRouteMiddleware((to) => {
  const session = useSessionStore()
  if (to.path === '/login') {
    if (session.getIsLoggedIn) return navigateTo('/')
    return
  }
  if (!session.getIsLoggedIn) return navigateTo('/login')
})
