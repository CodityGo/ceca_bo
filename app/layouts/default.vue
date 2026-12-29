<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useDashboardStore } from '@/stores/dashboard.store'
import { toDay } from '@/utils/format'
import { useSessionStore } from '@/stores/session.store'

const session = useSessionStore()
const dashboard = useDashboardStore()
const { getUser } = storeToRefs(session)
const isMenuOpen = ref(false)
const route = useRoute()

// Los contadores del menú (por revisar, por pagar, mensajes) se refrescan
// al cambiar de pantalla: así, al aprobar a alguien, el número baja sin recargar.
watch(
  () => route.path,
  () => {
    dashboard.loadPending(toDay(new Date())).catch(() => null)
  },
)

onMounted(async () => {
  await nextTick()
  dashboard.loadPending(toDay(new Date())).catch(() => null)
})

const logout = async () => {
  await session.logout()
  await navigateTo('/login')
}
</script>
<template>
  <div class="panel-layout">
    <aside class="panel-sidebar">
      <NuxtLink to="/" class="sidebar-brand no-underline text-white">
        <img src="/favicon.svg" alt="" width="48" height="48" />
        <div>
          <span>cerca</span>
          <small>Back office</small>
        </div>
      </NuxtLink>
      <AppSidebarNav />
    </aside>

    <Drawer
      v-model:visible="isMenuOpen"
      class="general-drawer panel-menu"
      :show-close-icon="true"
    >
      <template #header>
        <div class="sidebar-brand flex items-center gap-3">
          <img src="/favicon.svg" alt="" class="h-10 w-auto" />
          <span class="font-display text-xl font-extrabold">cerca</span>
        </div>
      </template>
      <AppSidebarNav @navigate="isMenuOpen = false" />
    </Drawer>

    <div class="panel-main">
      <header class="panel-topbar">
        <button
          class="topbar-menu"
          aria-label="Abrir el menú"
          @click="isMenuOpen = true"
        >
          <i class="pi pi-bars" />
        </button>
        <div class="topbar-user">
          <div class="text-right">
            <strong>{{ getUser?.firstName }} {{ getUser?.lastName }}</strong>
            <small>{{ getUser?.email }}</small>
          </div>
          <button class="app-button secondary is-small" @click="logout">
            <i class="pi pi-sign-out" /> Salir
          </button>
        </div>
      </header>
      <main class="panel-content">
        <slot />
      </main>
    </div>
    <ConfirmDialog />
  </div>
</template>
